import { assert, assertEquals, assertFalse } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  FONTES_DO_COMPLETO,
  RECURSOS_PERMITIDOS,
  colunaDeData,
  fontesDoPacote,
  nomeDoArquivoDaFonte,
  COLUNAS_FILTRAVEIS,
  portaoDoPedido,
  recorteDoTitular,
  csvEscape,
  contentTypeDe,
  filtrosPermitidos,
  formatoValido,
  recursoValido,
  toCsv,
} from "./exportRules.ts";

Deno.test("recurso fora da whitelist e recusado", () => {
  for (const r of ["users", "auth", "companies", "profiles", "", null, 12, {}]) {
    assertFalse(recursoValido(r), `deveria recusar ${JSON.stringify(r)}`);
  }
});

Deno.test("recursos da whitelist passam", () => {
  for (const r of [
    "employees",
    "devices",
    "security_violations",
    "screen_captures",
    "recording_sessions",
    "keystroke_logs",
    "click_logs",
    "time_entries",
    "policy_acknowledgments",
  ]) {
    assert(recursoValido(r), `deveria aceitar ${r}`);
  }
});

Deno.test("formato: so json e csv", () => {
  assert(formatoValido("csv"));
  assert(formatoValido("json"));
  assertFalse(formatoValido("xlsx"));
  assertFalse(formatoValido("pdf"));
  assertFalse(formatoValido(undefined));
});

Deno.test("company_id no filtro NAO vira filtro: escopo de tenant fica de pe", () => {
  // O ataque: mandar filters.company_id da empresa alvo para anular o escopo.
  const f = filtrosPermitidos({ company_id: "empresa-alvo", device_id: "dev-1" });
  assertEquals(f, [{ coluna: "device_id", valor: "dev-1" }]);
  assertFalse(COLUNAS_FILTRAVEIS.includes("company_id" as never));
});

Deno.test("colunas fora da whitelist sao ignoradas sem quebrar o resto", () => {
  const f = filtrosPermitidos({ id: "a", agent_id: "b", password: "x", token: "y" });
  assertEquals(
    f.map((x) => x.coluna),
    ["id", "agent_id"]
  );
});

Deno.test("valor nao escalar e descartado", () => {
  const f = filtrosPermitidos({
    id: { $ne: "x" },
    agent_id: ["a", "b"],
    device_id: "ok",
    status: null,
  });
  assertEquals(f, [{ coluna: "device_id", valor: "ok" }]);
});

Deno.test("filtros ausentes ou invalidos devolvem lista vazia", () => {
  for (const v of [undefined, null, "texto", 42, []]) {
    assertEquals(filtrosPermitidos(v), []);
  }
});

Deno.test("csvEscape nao deixa virgula deslocar coluna", () => {
  assertEquals(csvEscape("Silva, Joao"), '"Silva, Joao"');
});

Deno.test("csvEscape dobra aspas", () => {
  assertEquals(csvEscape('ele disse "oi"'), '"ele disse ""oi"""');
});

Deno.test("csvEscape protege quebra de linha", () => {
  assertEquals(csvEscape("linha1\nlinha2"), '"linha1\nlinha2"');
  assertEquals(csvEscape("a\r\nb"), '"a\r\nb"');
});

Deno.test("csvEscape cobre o separador ; usado no Excel pt-BR", () => {
  assertEquals(csvEscape("a;b"), '"a;b"');
});

Deno.test("csvEscape: nulo vira vazio, objeto vira JSON", () => {
  assertEquals(csvEscape(null), "");
  assertEquals(csvEscape(undefined), "");
  assertEquals(csvEscape({ a: 1 }), '"{""a"":1}"');
  assertEquals(csvEscape(0), "0");
  assertEquals(csvEscape(false), "false");
});

Deno.test("toCsv usa colunas do primeiro registro e respeita a ordem", () => {
  const csv = toCsv([
    { b: 1, a: 2 },
    { a: 3, b: 4 },
  ]);
  assertEquals(csv, "b,a\n1,2\n4,3");
});

Deno.test("toCsv nao perde coluna ausente no meio", () => {
  assertEquals(toCsv([{ a: "x", b: "y" }, { a: "z" }]), "a,b\nx,y\nz,");
});

Deno.test("toCsv com lista vazia nao inventa cabecalho", () => {
  assertEquals(toCsv([]), "");
  assertEquals(toCsv(null), "");
  assertEquals(toCsv(undefined), "");
});

Deno.test("toCsv aplica o escape em cada celula", () => {
  assertEquals(
    toCsv([{ nome: "Silva, Joao", obs: 'diz "ok"' }]),
    'nome,obs\n"Silva, Joao","diz ""ok"""'
  );
});

Deno.test("contentType diz o charset para o download nao sair com acento trocado", () => {
  assertEquals(contentTypeDe("csv"), "text/csv; charset=utf-8");
  assertEquals(contentTypeDe("json"), "application/json");
});

// ---------------------------------------------------------------- portao
// A extracao deixou de ser "quem esta logado baixa tudo": so passa com pedido
// do titular aberto, do mesmo tipo que autoriza, na empresa de quem pede.

const EMPRESA = "11111111-1111-1111-1111-111111111111";

function pedidoAberto(extra: Record<string, unknown> = {}) {
  return {
    id: "p1",
    request_type: "portability",
    status: "pending",
    subject_email: "fulano@empresa.com",
    subject_name: "Fulano",
    employee_id: "e1",
    company_id: EMPRESA,
    ...extra,
  };
}

function portao(
  pedido: unknown,
  ehAdminDaEmpresa = true,
  empresaDoChamador: string | null = EMPRESA,
  pedidoId: unknown = "p1"
) {
  return portaoDoPedido({
    pedidoId,
    pedido: pedido as never,
    ehAdminDaEmpresa,
    empresaDoChamador,
  });
}

Deno.test("quem nao e admin da empresa nao extrai", () => {
  const r = portao(pedidoAberto(), false);
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.status, 403);
});

Deno.test("admin sem pedido do titular nao extrai", () => {
  const r = portao(null, true, EMPRESA, "");
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.status, 409);
});

Deno.test("id de pedido inexistente nao extrai", () => {
  const r = portao(null);
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.status, 409);
});

Deno.test("pedido de outra empresa e tratado como inexistente", () => {
  const r = portao(pedidoAberto({ company_id: "outra" }));
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.status, 409);
});

Deno.test("pedido de eliminacao nao autoriza copia de dado", () => {
  const r = portao(pedidoAberto({ request_type: "erasure" }));
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.status, 409);
});

Deno.test("pedido ja encerrado nao extrai de novo", () => {
  const r = portao(pedidoAberto({ status: "fulfilled" }));
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.status, 409);
});

Deno.test("pedido aberto de acesso ou portabilidade passa", () => {
  assertEquals(portao(pedidoAberto()).ok, true);
  assertEquals(portao(pedidoAberto({ request_type: "access", status: "in_progress" })).ok, true);
});

// --------------------------------------------------------------- recorte
// Cada tabela amarra o titular por coluna propria; com a coluna errada a
// consulta quebraria em SQL ou, pior, traria a base inteira da empresa.

Deno.test("telemetria e recortada pela coluna real de cada tabela", () => {
  assertEquals(recorteDoTitular(pedidoAberto(), "devices"), { coluna: "employee_id", valor: "e1" });
  assertEquals(recorteDoTitular(pedidoAberto(), "security_violations"), { coluna: "employee_name", valor: "Fulano" });
  assertEquals(recorteDoTitular(pedidoAberto(), "screen_captures"), { coluna: "employee_name", valor: "Fulano" });
  assertEquals(recorteDoTitular(pedidoAberto(), "recording_sessions"), { coluna: "employee_id", valor: "e1" });
  assertEquals(recorteDoTitular(pedidoAberto(), "time_entries"), { coluna: "employee_id", valor: "e1" });
  assertEquals(recorteDoTitular(pedidoAberto(), "policy_acknowledgments"), { coluna: "employee_name", valor: "Fulano" });
});

Deno.test("cadastro e recortado pelo e-mail do titular", () => {
  assertEquals(recorteDoTitular(pedidoAberto(), "employees"), {
    coluna: "email",
    valor: "fulano@empresa.com",
  });
});

Deno.test("captura de teclado e clique usam o nome, como estao na tabela", () => {
  assertEquals(recorteDoTitular(pedidoAberto(), "keystroke_logs"), {
    coluna: "employee_name",
    valor: "Fulano",
  });
  assertEquals(recorteDoTitular(pedidoAberto(), "click_logs"), {
    coluna: "employee_name",
    valor: "Fulano",
  });
});

Deno.test("sem o dado que amarra o titular o recorte falha fechado", () => {
  assertEquals(recorteDoTitular(pedidoAberto({ subject_name: null }), "keystroke_logs"), null);
  assertEquals(recorteDoTitular(pedidoAberto({ subject_email: null }), "employees"), null);
  assertEquals(recorteDoTitular(pedidoAberto({ employee_id: null }), "recording_sessions"), null);
  assertEquals(recorteDoTitular(pedidoAberto({ employee_id: null }), "time_entries"), null);
  // Violacao e captura usam o nome; sem nome nao ha como recortar.
  assertEquals(recorteDoTitular(pedidoAberto({ subject_name: null }), "security_violations"), null);
  assertEquals(recorteDoTitular(pedidoAberto({ subject_name: null }), "screen_captures"), null);
  assertEquals(recorteDoTitular(pedidoAberto({ subject_name: null }), "policy_acknowledgments"), null);
  assertEquals(recorteDoTitular(pedidoAberto({ subject_name: null }), "click_logs"), null);
});

Deno.test("recursos antigos que nao existem como tabela sao recusados", () => {
  for (const r of ["activities", "violations"]) {
    assertFalse(recursoValido(r), `deveria recusar ${r}`);
  }
});

Deno.test("pacote completo entrega todas as fontes permitidas", () => {
  assertEquals(fontesDoPacote("completo"), FONTES_DO_COMPLETO);
  assertEquals(fontesDoPacote("access"), null);
  assertEquals(fontesDoPacote(null), null);
  assert(RECURSOS_PERMITIDOS.includes("security_violations"));
  assert(RECURSOS_PERMITIDOS.includes("screen_captures"));
  assert(RECURSOS_PERMITIDOS.includes("recording_sessions"));
  assert(RECURSOS_PERMITIDOS.includes("time_entries"));
  assert(RECURSOS_PERMITIDOS.includes("policy_acknowledgments"));
});

Deno.test("coluna de data respeita captured_at em screen_captures", () => {
  assertEquals(colunaDeData("screen_captures"), "captured_at");
  assertEquals(colunaDeData("employees"), "created_at");
  assertEquals(colunaDeData("security_violations"), "created_at");
});

Deno.test("nome do arquivo da fonte nao tem barra nem acento", () => {
  for (const r of RECURSOS_PERMITIDOS) {
    const nome = nomeDoArquivoDaFonte(r, "json");
    assertEquals(nome, `${r}.json`);
    assert(!/[^a-z_.]/.test(nome), `nome invalido: ${nome}`);
  }
});
