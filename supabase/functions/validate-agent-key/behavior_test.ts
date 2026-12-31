import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { handleRequest } from "./index.ts";

type Linha = Record<string, unknown>;

function clienteFalso(opts: {
  registro?: Linha | null;
  erroRegistro?: { message: string; code?: string } | null;
  configuracao?: Linha[];
  erroUpdate?: boolean;
}) {
  const chamadas: { tabela: string; op: string; args: unknown[] }[] = [];
  const cliente = {
    from(tabela: string) {
      let op = "select";
      const filtros: Record<string, unknown> = {};
      const b: Record<string, unknown> = {};
      const registrar =
        (_o: string) =>
        (...args: unknown[]) => {
          if (op === "select") chamadas.push({ tabela, op, args });
          return b;
        };
      b.select = registrar("select");
      b.eq = (coluna: string, valor: unknown) => {
        filtros[coluna] = valor;
        return b;
      };
      b.in = () => b;
      b.or = () => b;
      b.update = (valores: Record<string, unknown>) => {
        op = "update";
        filtros.__valores = valores;
        return b;
      };
      b.maybeSingle = () => {
        chamadas.push({ tabela, op, args: [filtros] });
        return Promise.resolve({
          data: opts.registro ?? null,
          error: opts.erroRegistro ?? null,
        });
      };
      b.then = (ok: (v: unknown) => unknown) => {
        chamadas.push({ tabela, op, args: [filtros] });
        if (op === "update") {
          return Promise.resolve({
            data: null,
            error: opts.erroUpdate ? { message: "boom", code: "XX000" } : null,
          }).then(ok);
        }
        return Promise.resolve({ data: opts.configuracao ?? [], error: null }).then(ok);
      };
      return b;
    },
  };
  return { cliente, chamadas };
}

function requisicao(corpo: unknown, ip = "203.0.113.5"): Request {
  return new Request("http://localhost/validate-agent-key", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(corpo),
  });
}

Deno.env.set("SUPABASE_URL", "https://exemplo.supabase.co");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role-de-teste");

Deno.test("corpo nao-JSON devolve 400 e nao consulta o banco", async () => {
  const { cliente, chamadas } = clienteFalso({ registro: null });
  const req = new Request("http://localhost/validate-agent-key", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{ isso nao e json",
  });
  const res = await handleRequest(req, cliente);
  assertEquals(res.status, 400);
  assertEquals(chamadas.length, 0);
});

Deno.test("corpo sem agentKey devolve 400", async () => {
  const { cliente } = clienteFalso({ registro: null });
  const res = await handleRequest(requisicao({ deviceInfo: {} }), cliente);
  assertEquals(res.status, 400);
});

Deno.test("chave malformada recusa 401 sem ir ao banco", async () => {
  const { cliente, chamadas } = clienteFalso({ registro: null });
  const res = await handleRequest(requisicao({ agentKey: "   " }), cliente);
  assertEquals(res.status, 401);
  const corpo = await res.json();
  assertEquals(corpo.code, "agent_key_invalid");
  assertEquals(chamadas.length, 0);
});

Deno.test("chave inexistente devolve 401 agent_key_invalid", async () => {
  const { cliente } = clienteFalso({ registro: null });
  const res = await handleRequest(requisicao({ agentKey: "chave-inexistente-123" }), cliente);
  assertEquals(res.status, 401);
  assertEquals((await res.json()).code, "agent_key_invalid");
});

Deno.test("chave revogada devolve 403 agent_key_inactive, nao 401", async () => {
  const { cliente } = clienteFalso({
    registro: { id: "k1", company_id: null, employee_name: "Ana", is_active: false },
  });
  const res = await handleRequest(requisicao({ agentKey: "chave-revogada-1234" }), cliente);
  assertEquals(res.status, 403);
  assertEquals((await res.json()).code, "agent_key_inactive");
});

Deno.test("chave valida aplica a politica da empresa", async () => {
  const { cliente } = clienteFalso({
    registro: { id: "k1", company_id: "c1", employee_name: "Ana", is_active: true },
    configuracao: [
      { setting_key: "screen_capture", setting_value: { enabled: true, interval_minutes: 2 } },
      { setting_key: "keystroke_monitoring", setting_value: { enabled: false } },
    ],
  });
  const res = await handleRequest(
    requisicao({
      agentKey: "chave-valida-123456",
      deviceInfo: { hostname: "PC-ANA", platform: "win32", arch: "x64" },
    }),
    cliente
  );
  assertEquals(res.status, 200);
  const corpo = await res.json();
  assertEquals(corpo.valid, true);
  assertEquals(corpo.company_id, "c1");
  assertEquals(corpo.config.screenshotInterval, 120);
  assertEquals(corpo.config.keystrokeLogging, false);
});

Deno.test("chave valida sem politica cai no padrao historico", async () => {
  const { cliente } = clienteFalso({
    registro: { id: "k1", company_id: null, employee_name: null, is_active: true },
    configuracao: [],
  });
  const res = await handleRequest(requisicao({ agentKey: "chave-valida-123456" }), cliente);
  assertEquals(res.status, 200);
  const corpo = await res.json();
  assertEquals(corpo.config.screenshotInterval, 300);
  // Sem linha de politica nao ha autorizacao explicita de teclado.
  assertEquals(corpo.config.keystrokeLogging, false);
});

Deno.test("falha ao gravar last_seen_at nao derruba o handshake", async () => {
  const { cliente } = clienteFalso({
    registro: { id: "k1", company_id: null, employee_name: "Ana", is_active: true },
    configuracao: [],
    erroUpdate: true,
  });
  const res = await handleRequest(requisicao({ agentKey: "chave-valida-123456" }), cliente);
  assertEquals(res.status, 200);
});

Deno.test("erro real de query devolve 500 sem vazar a mensagem do banco", async () => {
  const { cliente } = clienteFalso({
    registro: null,
    erroRegistro: { message: "relation public.agent_keys does not exist", code: "42P01" },
  });
  const res = await handleRequest(requisicao({ agentKey: "chave-valida-123456" }), cliente);
  assertEquals(res.status, 500);
  const texto = await res.text();
  assertEquals(texto.includes("relation public"), false);
  assertEquals(texto.includes("db_error"), true);
});

Deno.test("OPTIONS responde ao preflight", async () => {
  const { cliente } = clienteFalso({ registro: null });
  const res = await handleRequest(
    new Request("http://localhost/validate-agent-key", { method: "OPTIONS" }),
    cliente
  );
  assertEquals(res.status, 200);
});
