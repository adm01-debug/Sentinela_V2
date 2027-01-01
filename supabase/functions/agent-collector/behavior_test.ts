import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { resetState, state, storage } from "./test_stubs/db.ts";
import type { Row } from "./test_stubs/db.ts";
import { handleRequest } from "./index.ts";

const CHAVE = "chave-coletor-123456";

function bancoCom(
  opcoes: {
    ativa?: boolean;
    funcionarios?: Row[];
    // E112: por padrao a empresa tem politica publicada e aceite vigente;
    // semPolitica / semAceite / rpcErro simulam os bloqueios.
    semPolitica?: boolean;
    semAceite?: boolean;
    rpcErro?: string;
    versaoPolitica?: string;
  } = {}
) {
  storage.uploads = [];
  const versao = opcoes.versaoPolitica ?? "2026-12";
  const politicas: Row[] = opcoes.semPolitica
    ? []
    : [
        {
          id: "pol-1",
          company_id: "c1",
          version: versao,
          collected_items: ["screenshot"],
          published: true,
        },
      ];
  const aceites: Row[] =
    opcoes.semAceite || opcoes.semPolitica
      ? []
      : [
          {
            id: "ace-1",
            company_id: "c1",
            policy_id: "pol-1",
            policy_version: versao,
            employee_name: "Ana Silva",
            signer_name: "Ana Silva",
            accepted_at: "2027-01-01T12:00:00.000Z",
            revoked_at: null,
          },
        ];
  resetState({
    monitoring_policies: politicas,
    monitoring_policy_consents: aceites,
    agent_keys: [
      {
        id: "k1",
        company_id: "c1",
        employee_name: "Ana Silva",
        is_active: opcoes.ativa !== false,
        agent_key: CHAVE,
      },
    ],
    employees: opcoes.funcionarios ?? [{ id: "emp-1", name: "Ana Silva", company_id: "c1" }],
    keystroke_logs: [],
    productivity_logs: [],
    screen_captures: [],
    security_violations: [],
    dlp_incidents: [],
  });
  if (opcoes.rpcErro) state.aceiteRpcErro = opcoes.rpcErro;
  if (opcoes.semAceite) state.tables.monitoring_policy_consents = [];
  if (opcoes.semPolitica) state.tables.monitoring_policies = [];
}

function req(corpo: unknown, chave: string | null = CHAVE): Request {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (chave) headers["x-agent-key"] = chave;
  return new Request("http://localhost/agent-collector", {
    method: "POST",
    headers,
    body: typeof corpo === "string" ? corpo : JSON.stringify(corpo),
  });
}

Deno.env.set("SUPABASE_URL", "https://exemplo.supabase.co");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role-de-teste");

Deno.test("sem cabecalho x-agent-key devolve 401", async () => {
  bancoCom();
  const res = await handleRequest(req({ data_type: "activity", data: {} }, null));
  assertEquals(res.status, 401);
  assertEquals((await res.json()).code, "AUTH_REQUIRED");
});

Deno.test("chave so com espacos nao e aceita (evita 400 do PostgREST)", async () => {
  bancoCom();
  const res = await handleRequest(req({ data_type: "activity", data: {} }, "     "));
  assertEquals(res.status, 401);
});

Deno.test("chave com espaco colado volta a autenticar", async () => {
  bancoCom();
  const res = await handleRequest(req({ data_type: "activity", data: {} }, `  ${CHAVE}  `));
  assertEquals(res.status, 200);
});

Deno.test("chave revogada devolve 403", async () => {
  bancoCom({ ativa: false });
  const res = await handleRequest(req({ data_type: "activity", data: {} }));
  assertEquals(res.status, 403);
});

Deno.test("corpo nao-JSON devolve 400 e nao 500", async () => {
  bancoCom();
  const res = await handleRequest(req("{ nao e json"));
  assertEquals(res.status, 400);
  assertEquals((await res.json()).code, "INVALID_JSON");
});

Deno.test("captura PNG e gravada com o MIME correto e pasta do funcionario", async () => {
  bancoCom();
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3];
  const res = await handleRequest(
    req({
      data_type: "screenshot",
      data: { image_base64: btoa(String.fromCharCode(...png)) },
    })
  );
  assertEquals(res.status, 200);
  const gravadas = state.tables.screen_captures ?? [];
  assertEquals(gravadas.length, 1);
  assertEquals(String(gravadas[0].capture_url).startsWith("emp-1/k1/"), true);
  assertEquals(String(gravadas[0].capture_url).endsWith(".png"), true);
  assertEquals(storage.uploads.length, 1);
  assertEquals(storage.uploads[0].contentType, "image/png");
});

Deno.test("captura acima do teto devolve 413 sem gravar", async () => {
  bancoCom();
  const gigante = "A".repeat(11 * 1024 * 1024);
  const res = await handleRequest(
    req({ data_type: "screenshot", data: { image_base64: gigante } })
  );
  assertEquals(res.status, 413);
  assertEquals((await res.json()).motivo, "grande_demais");
  assertEquals((state.tables.screen_captures ?? []).length, 0);
});

Deno.test("base64 invalido devolve 422", async () => {
  bancoCom();
  const res = await handleRequest(
    req({ data_type: "screenshot", data: { image_base64: "nao-e-base64!!!" } })
  );
  assertEquals(res.status, 422);
});

Deno.test("estacao sem funcionario vinculado usa a pasta da chave", async () => {
  bancoCom({ funcionarios: [] });
  const png = [0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4];
  const res = await handleRequest(
    req({ data_type: "screenshot", data: { image_base64: btoa(String.fromCharCode(...png)) } })
  );
  assertEquals(res.status, 200);
  const gravadas = state.tables.screen_captures ?? [];
  assertEquals(String(gravadas[0].capture_url).startsWith("chave-k1/k1/"), true);
});

Deno.test("homonimo na empresa nao deixa a estacao sem vinculo", async () => {
  bancoCom({
    funcionarios: [
      { id: "emp-1", name: "Ana Silva", company_id: "c1" },
      { id: "emp-2", name: "Ana Silva", company_id: "c1" },
    ],
  });
  const res = await handleRequest(req({ data_type: "keystroke", data: { total_keystrokes: 40 } }));
  assertEquals(res.status, 200);
  const gravados = state.tables.keystroke_logs ?? [];
  assertEquals(gravados.length, 1);
});

Deno.test("evento sem heartbeat obrigatorio ainda grava o dado", async () => {
  bancoCom();
  const res = await handleRequest(
    req({ data_type: "activity", data: { keystrokes: 10, idle_time: 5 } })
  );
  assertEquals(res.status, 200);
  assertEquals((state.tables.keystroke_logs ?? []).length, 1);
});

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3];
const captura = (extra: Record<string, unknown> = {}) =>
  req({
    data_type: "screenshot",
    data: { image_base64: btoa(String.fromCharCode(...PNG)) },
    ...extra,
  });

Deno.test("E112: sem politica publicada a captura e recusada sem gravar", async () => {
  bancoCom({ semPolitica: true });
  const res = await handleRequest(captura());
  assertEquals(res.status, 403);
  assertEquals((await res.json()).code, "POLICY_NOT_PUBLISHED");
  assertEquals(storage.uploads.length, 0);
  assertEquals((state.tables.screen_captures ?? []).length, 0);
});

Deno.test("E112: sem aceite vigente a captura e recusada sem gravar", async () => {
  bancoCom({ semAceite: true });
  const res = await handleRequest(captura());
  assertEquals(res.status, 403);
  assertEquals((await res.json()).code, "CONSENT_REQUIRED");
  assertEquals(storage.uploads.length, 0);
  assertEquals((state.tables.screen_captures ?? []).length, 0);
});

Deno.test("E112: aceite revogado volta a bloquear", async () => {
  bancoCom();
  state.tables.monitoring_policy_consents![0].revoked_at = "2027-01-01T13:00:00.000Z";
  const res = await handleRequest(captura());
  assertEquals(res.status, 403);
  assertEquals((await res.json()).code, "CONSENT_REQUIRED");
  assertEquals(storage.uploads.length, 0);
});

Deno.test("E112: aceite de versao antiga nao vale para a politica nova", async () => {
  bancoCom({ versaoPolitica: "2027-01" });
  state.tables.monitoring_policy_consents![0].policy_version = "2026-12";
  const res = await handleRequest(captura());
  assertEquals(res.status, 403);
  assertEquals((await res.json()).code, "CONSENT_REQUIRED");
  assertEquals(storage.uploads.length, 0);
});

Deno.test("E112: falha ao consultar o aceite nao grava", async () => {
  bancoCom({ rpcErro: "connection reset" });
  const res = await handleRequest(captura());
  assertEquals(res.status, 403);
  assertEquals((await res.json()).code, "CONSENT_CHECK_FAILED");
  assertEquals(storage.uploads.length, 0);
});

Deno.test("E112: com aceite vigente grava quem, quando e versao", async () => {
  bancoCom();
  const res = await handleRequest(captura());
  assertEquals(res.status, 200);
  const gravada = (state.tables.screen_captures ?? [])[0];
  assertEquals(gravada.consent_id, "ace-1");
  assertEquals(gravada.policy_version, "2026-12");
  assertEquals(storage.uploads.length, 1);
  assertEquals(state.tables.monitoring_policy_consents![0].accepted_at, "2027-01-01T12:00:00.000Z");
  assertEquals(state.tables.monitoring_policy_consents![0].signer_name, "Ana Silva");
});

Deno.test("E112: consent_check responde o aceite vigente ou lista vazia", async () => {
  bancoCom();
  const ok = await handleRequest(req({ data_type: "consent_check", data: {} }));
  assertEquals(ok.status, 200);
  const corpo = await ok.json();
  assertEquals(corpo.aceite[0].consent_id, "ace-1");
  assertEquals(corpo.aceite[0].policy_version, "2026-12");
  // sem aceite vigente o servidor devolve erro (o agente trata como "nao
  // capturar"): consent_check nao devolve lista com aceite de outra versao.
  bancoCom({ semAceite: true });
  const vazio = await handleRequest(req({ data_type: "consent_check", data: {} }));
  assertEquals(vazio.status, 200);
  assertEquals((await vazio.json()).aceite, []);
  bancoCom({ semPolitica: true });
  const semPol = await handleRequest(req({ data_type: "consent_check", data: {} }));
  assertEquals(semPol.status, 200);
  assertEquals((await semPol.json()).aceite, []);
});

// ---------------------------------------------------------------------------
// E302: desligamento do DP encerra o monitoramento.
// O evento `colaborador.desligado` (formato do contrato do kit) chega pela
// funcao `eventos_receber_desligamento`: acha a pessoa por employees.origem_id
// (nunca por nome), desativa employees/agent_keys e a coleta passa a recusar.
// A rpc do stub espelha a migration 20270102150000_e302_desligamento_e_alerta.
// ---------------------------------------------------------------------------
const E302_EVENTO = "11111111-2222-4333-8444-555555555555";
const E302_DP_ID = "aaaaaaaa-1111-4111-8111-111111111111";

function bancoE302() {
  bancoCom({
    funcionarios: [
      { id: "emp-1", name: "Ana Silva", company_id: "c1", status: "active", origem_id: E302_DP_ID },
      // homonimo nao vinculado ao DP: nunca pode ser desativado pelo evento
      { id: "emp-hom", name: "Ana Silva", company_id: "c2", status: "active", origem_id: null },
    ],
  });
  state.tables.agent_keys!.push({
    id: "k-hom",
    company_id: "c2",
    employee_name: "Ana Silva",
    is_active: true,
    agent_key: "outra-chave",
  });
}

Deno.test(
  "E302: evento do DP desativa o monitorado e a estacao dele passa a receber 403",
  async () => {
    bancoE302();
    const antes = await handleRequest(
      req({ data_type: "activity", data: { keystrokes: 3, idle_time: 1 } })
    );
    assertEquals(antes.status, 200);

    const evento = {
      p_evento_id: E302_EVENTO,
      p_tipo: "colaborador.desligado",
      p_origem: "dp",
      p_ocorrido_em: "2027-01-01T12:00:00Z",
      p_ids: {
        dp_colaborador_id: E302_DP_ID,
        dp_empresa_id: "bbbbbbbb-1111-4111-8111-111111111111",
      },
      p_dados: { colaborador_id: E302_DP_ID, status: "desligado", ativo: false },
    };
    // estado vai para o stub antes do desligamento
    assertEquals(state.tables.employees![0].status, "active");

    // a rpc e chamada como o recebedor faria (service_role)
    const { createClient: cc } = await import("https://esm.sh/@supabase/supabase-js@2");
    const cli = cc("https://exemplo.supabase.co", "service-role");
    const r1 = await cli.rpc("eventos_receber_desligamento", evento);
    assertEquals(r1.data.ok, true);
    assertEquals(r1.data.resultado, "processado");
    assertEquals(state.tables.employees![0].status, "inactive");
    assertEquals(state.tables.employees![0].origem_id, E302_DP_ID);
    assertEquals(state.tables.agent_keys![0].is_active, false);
    // homonimo na outra empresa e a chave dele ficam como estavam
    assertEquals(state.tables.employees![1].status, "active");
    assertEquals(state.tables.agent_keys![1].is_active, true);

    const depois = await handleRequest(
      req({ data_type: "activity", data: { keystrokes: 3, idle_time: 1 } })
    );
    assertEquals(depois.status, 403);
    assertEquals((await depois.json()).code, "AUTH_FAILED");
    // sem a chave desativada (base inclinada a soltar), a trava por status recusa
    state.tables.agent_keys![0].is_active = true;
    const status = await handleRequest(
      req({ data_type: "activity", data: { keystrokes: 3, idle_time: 1 } })
    );
    assertEquals(status.status, 403);
    assertEquals((await status.json()).code, "EMPLOYEE_INACTIVE");
    assertEquals((state.tables.keystroke_logs ?? []).length, 1);
  }
);

Deno.test("E302: evento repetido nao tem segundo efeito", async () => {
  bancoE302();
  const { createClient: cc } = await import("https://esm.sh/@supabase/supabase-js@2");
  const cli = cc("https://exemplo.supabase.co", "service-role");
  const ev = {
    p_evento_id: E302_EVENTO,
    p_tipo: "colaborador.desligado",
    p_origem: "dp",
    p_ocorrido_em: null,
    p_ids: { dp_colaborador_id: E302_DP_ID },
    p_dados: {},
  };
  await cli.rpc("eventos_receber_desligamento", ev);
  const r2 = await cli.rpc("eventos_receber_desligamento", ev);
  assertEquals(r2.data.resultado, "repetido");
  assertEquals(state.tables.e302_eventos_recebidos!.length, 1);
});

Deno.test(
  "E302: evento sem identificador ou de origem nao autorizada e recusado sem desativar",
  async () => {
    bancoE302();
    const { createClient: cc } = await import("https://esm.sh/@supabase/supabase-js@2");
    const cli = cc("https://exemplo.supabase.co", "service-role");
    const base = {
      p_evento_id: "22222222-2222-4222-8222-222222222222",
      p_tipo: "colaborador.desligado",
      p_origem: "dp",
      p_ocorrido_em: null,
      p_dados: {},
    };
    const semId = await cli.rpc("eventos_receber_desligamento", { ...base, p_ids: {} });
    assertEquals(semId.data.motivo, "sem_identificador");
    const outraOrigem = await cli.rpc("eventos_receber_desligamento", {
      ...base,
      p_evento_id: "33333333-2222-4222-8222-222222222222",
      p_origem: "outro",
      p_ids: { dp_colaborador_id: E302_DP_ID },
    });
    assertEquals(outraOrigem.data.motivo, "origem_nao_autorizada");
    assertEquals(state.tables.employees![0].status, "active");
    assertEquals(state.tables.agent_keys![0].is_active, true);
  }
);

Deno.test(
  "E302: estacao cuja pessoa ficou inativa recebe EMPLOYEE_INACTIVE sem gravar",
  async () => {
    // Funcionario sem vinculo com o DP (ex.: desativado pela tela) e chave ativa:
    // a coleta para na trava por status, sem chamar o banco de eventos.
    bancoCom({
      funcionarios: [{ id: "emp-1", name: "Ana Silva", company_id: "c1", status: "inactive" }],
    });
    const r = await handleRequest(
      req({ data_type: "activity", data: { keystrokes: 3, idle_time: 1 } })
    );
    assertEquals(r.status, 403);
    const corpo = await r.json();
    assertEquals(corpo.code, "EMPLOYEE_INACTIVE");
    assertEquals((state.tables.keystroke_logs ?? []).length, 0);
  }
);
