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
