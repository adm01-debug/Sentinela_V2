import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { resetState } from "./test_stubs/db.ts";
import { handleRequest } from "./index.ts";

const CHAVE = "chave-bandeira-123456";
const AGORA = new Date().toISOString();

function bancoCom(
  opcoes: {
    ativo?: boolean;
    nomeChave?: string | null;
    violacoes?: Record<string, unknown>[];
  } = {}
) {
  resetState({
    agent_keys: [
      {
        id: "k1",
        agent_key: CHAVE,
        company_id: "c1",
        employee_name: opcoes.nomeChave === undefined ? "Jose da Silva" : opcoes.nomeChave,
        is_active: opcoes.ativo !== false,
      },
    ],
    security_violations: opcoes.violacoes ?? [],
  });
}

function req(chave: string | null = CHAVE): Request {
  const headers: Record<string, string> = {};
  if (chave) headers["x-agent-key"] = chave;
  return new Request("http://localhost/pending-employee-violations", { method: "POST", headers });
}

function violacao(extra: Record<string, unknown>) {
  return {
    id: "v1",
    company_id: "c1",
    violation_type: "usb_device",
    severity: "high",
    policy_name: "Politica de USB",
    description: "Pen drive inserido",
    created_at: AGORA,
    employee_notified_at: null,
    employee_acknowledged_at: null,
    employee_name: "JOSE DA SILVA",
    ...extra,
  };
}

Deno.env.set("SUPABASE_URL", "https://exemplo.supabase.co");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role-de-teste");

Deno.test("sem cabecalho devolve 401", async () => {
  bancoCom();
  const res = await handleRequest(req(null));
  assertEquals(res.status, 401);
});

Deno.test("chave inexistente devolve 401", async () => {
  bancoCom();
  const res = await handleRequest(req("chave-que-nao-existe-1"));
  assertEquals(res.status, 401);
});

Deno.test("chave revogada devolve 401", async () => {
  bancoCom({ ativo: false });
  const res = await handleRequest(req());
  assertEquals(res.status, 401);
});

Deno.test("caixa diferente nao esconde a violacao do colaborador", async () => {
  bancoCom({ nomeChave: "Jose da Silva", violacoes: [violacao({})] });
  const res = await handleRequest(req());
  assertEquals(res.status, 200);
  const corpo = await res.json();
  assertEquals(corpo.violations.length, 1);
  assertEquals(corpo.violations[0].id, "v1");
});

Deno.test("acento diferente nao esconde a violacao", async () => {
  bancoCom({
    nomeChave: "José da Silva",
    violacoes: [violacao({ employee_name: "JOSE DA SILVA" })],
  });
  const res = await handleRequest(req());
  const corpo = await res.json();
  assertEquals(corpo.violations.length, 1);
});

Deno.test("homonimo de grafia parecida e descartado", async () => {
  bancoCom({
    nomeChave: "Jose da Silva",
    violacoes: [violacao({}), violacao({ id: "v2", employee_name: "Josa da Silva" })],
  });
  const res = await handleRequest(req());
  const corpo = await res.json();
  assertEquals(corpo.violations.length, 1);
  assertEquals(corpo.violations[0].id, "v1");
});

Deno.test("chave sem funcionario vinculado devolve o lote da empresa", async () => {
  bancoCom({
    nomeChave: null,
    violacoes: [violacao({}), violacao({ id: "v2", employee_name: "Maria Souza" })],
  });
  const res = await handleRequest(req());
  const corpo = await res.json();
  assertEquals(corpo.violations.length, 2);
});

Deno.test("violacao ja reconhecida nao aparece", async () => {
  bancoCom({
    violacoes: [violacao({ employee_acknowledged_at: AGORA }), violacao({ id: "v2" })],
  });
  const res = await handleRequest(req());
  const corpo = await res.json();
  assertEquals(corpo.violations.length, 1);
  assertEquals(corpo.violations[0].id, "v2");
});

Deno.test("violacao de outra empresa nao aparece", async () => {
  bancoCom({ violacoes: [violacao({ company_id: "c2" }), violacao({ id: "v2" })] });
  const res = await handleRequest(req());
  const corpo = await res.json();
  assertEquals(corpo.violations.length, 1);
  assertEquals(corpo.violations[0].id, "v2");
});

Deno.test("resposta nao vaza employee_name nem company_id", async () => {
  bancoCom({ violacoes: [violacao({})] });
  const res = await handleRequest(req());
  const corpo = await res.json();
  assertEquals("employee_name" in corpo.violations[0], false);
  assertEquals("company_id" in corpo.violations[0], false);
});

Deno.test("OPTIONS responde ao preflight", async () => {
  bancoCom();
  const res = await handleRequest(
    new Request("http://localhost/pending-employee-violations", { method: "OPTIONS" })
  );
  assertEquals(res.status, 200);
});
