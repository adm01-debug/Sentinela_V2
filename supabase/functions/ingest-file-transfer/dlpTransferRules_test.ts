import {
  FILE_SCOPES,
  maisSevera,
  normalizarExtensao,
  noEscopoDeArquivo,
  politicaVencedora,
  regraCasou,
  severidadePeso,
  textoAvaliado,
  vereditoFinal,
  type DlpPolicyLike,
} from "./dlpTransferRules.ts";

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}
function eq<T>(actual: T, esperado: T, msg: string) {
  if (JSON.stringify(actual) !== JSON.stringify(esperado)) {
    throw new Error(`${msg}: esperado ${JSON.stringify(esperado)}, veio ${JSON.stringify(actual)}`);
  }
}

function pol(over: Partial<DlpPolicyLike> & { id: string }): DlpPolicyLike {
  return {
    name: over.id,
    keywords: null,
    custom_pattern: null,
    severity: "medium",
    action: "alert",
    scope: ["file"],
    ...over,
  };
}

const restritiva = pol({
  id: "restritiva",
  keywords: ["receita"],
  severity: "critical",
  action: "block",
});
const branda = pol({ id: "branda", keywords: ["receita"], severity: "low", action: "alert" });
const arquivo = { file_name: "receita-federal-2026.pdf", destination_domain: "gmail.com" };

Deno.test("o bug: mesma politica, ordem do banco invertida, veredito igual", () => {
  const a = politicaVencedora(arquivo, [restritiva, branda]);
  const b = politicaVencedora(arquivo, [branda, restritiva]);
  eq(a?.id, "restritiva", "ordem 1 vence a restritiva");
  eq(b?.id, "restritiva", "ordem 2 vence a restritiva");
  eq(vereditoFinal("allowed", a), vereditoFinal("allowed", b), "mesmo veredito");
});

Deno.test("politica branda cadastrada antes nao esconde a restritiva", () => {
  const v = politicaVencedora(arquivo, [branda, restritiva]);
  eq(vereditoFinal("allowed", v), "flagged", "arquivo restrito sinalizado");
});

Deno.test("empate de severidade vence a acao mais restritiva", () => {
  const alerta = pol({ id: "alerta", keywords: ["cpf"], severity: "high", action: "alert" });
  const bloqueio = pol({ id: "bloqueio", keywords: ["cpf"], severity: "high", action: "block" });
  eq(
    politicaVencedora({ file_name: "cpf.csv" }, [alerta, bloqueio])?.id,
    "bloqueio",
    "alerta->block"
  );
  eq(
    politicaVencedora({ file_name: "cpf.csv" }, [bloqueio, alerta])?.id,
    "bloqueio",
    "block->alerta"
  );
});

Deno.test("sem politica que case devolve null", () => {
  eq(politicaVencedora({ file_name: "planilha.xlsx" }, [restritiva, branda]), null, "nada casa");
});

Deno.test("politica fora do escopo de arquivo e ignorada", () => {
  const clipboard = pol({
    id: "clip",
    keywords: ["receita"],
    severity: "critical",
    action: "block",
    scope: ["clipboard"],
  });
  eq(politicaVencedora(arquivo, [clipboard]), null, "clipboard nao se aplica a arquivo");
});

Deno.test("scope vazio ou null nao casa", () => {
  eq(noEscopoDeArquivo([]), false, "vazio");
  eq(noEscopoDeArquivo(null), false, "null");
  eq(noEscopoDeArquivo(["print"]), true, "print");
});

Deno.test("FILE_SCOPES cobre os seis escopos da ingestao", () => {
  eq(FILE_SCOPES.size, 6, "tamanho");
  for (const s of ["file", "upload", "usb", "file_transfer", "print", "email"]) {
    assert(FILE_SCOPES.has(s), s);
  }
});

Deno.test("keyword vazia nao casa com tudo", () => {
  const vazia = pol({ id: "vazia", keywords: ["", "   "], severity: "critical", action: "block" });
  eq(regraCasou(vazia, "qualquer texto"), false, "keyword em branco");
});

Deno.test("custom_pattern invalido nao derruba a ingestao", () => {
  const quebrada = pol({
    id: "quebrada",
    custom_pattern: "([a-z",
    severity: "critical",
    action: "block",
  });
  eq(regraCasou(quebrada, "receita.pdf"), false, "regex invalida ignorada");
});

Deno.test("custom_pattern valido casa", () => {
  const cpf = pol({ id: "cpf", custom_pattern: "\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}" });
  eq(regraCasou(cpf, "arquivo 123.456.789-00.pdf"), true, "cpf");
  eq(regraCasou(cpf, "arquivo comum.pdf"), false, "sem cpf");
});

Deno.test("texto avaliado inclui nome, caminhos e destino", () => {
  const t = textoAvaliado({
    file_name: "Relatorio.PDF",
    source_path: "C:/Restrito",
    destination_path: "D:/Backup",
    destination_domain: "Dropbox.COM",
  });
  assert(t.includes("relatorio.pdf"), "lowercase do nome");
  assert(t.includes("restrito"), "caminho origem");
  assert(t.includes("backup"), "caminho destino");
  assert(t.includes("dropbox.com"), "dominio");
});

Deno.test("normalizarExtensao aceita ponto e caixa alta", () => {
  eq(normalizarExtensao({ file_name: "a.txt", file_extension: ".PDF" }), "pdf", "ponto removido");
  eq(normalizarExtensao({ file_name: "a.PDF" }), "pdf", "do nome");
  eq(normalizarExtensao({ file_name: "sem-extensao" }), null, "sem extensao");
  eq(normalizarExtensao({ file_name: "a.", file_extension: "." }), null, "ponto solto");
});

Deno.test("veredito: politica block sinaliza quando o agente deixou passar", () => {
  eq(vereditoFinal("allowed", restritiva), "flagged", "allowed->flagged");
  eq(vereditoFinal("flagged", restritiva), "flagged", "flagged fica");
});

Deno.test("veredito: blocked so existe quando o agente informou blocked", () => {
  eq(vereditoFinal("blocked", restritiva), "blocked", "blocked do agente fica");
  eq(vereditoFinal("blocked", branda), "blocked", "politica branda nao rebaixa");
  eq(vereditoFinal("blocked", null), "blocked", "sem politica fica");
});

Deno.test("veredito: acao branda so promove allowed para flagged", () => {
  eq(vereditoFinal("allowed", branda), "flagged", "allowed->flagged");
  eq(vereditoFinal("flagged", branda), "flagged", "flagged fica");
  eq(vereditoFinal("blocked", branda), "blocked", "blocked nao e rebaixado");
});

Deno.test("veredito sem politica preserva o do agente", () => {
  eq(vereditoFinal("allowed", null), "allowed", "allowed");
  eq(vereditoFinal("blocked", null), "blocked", "blocked");
});

Deno.test("severidade desconhecida pesa zero, nao estoura", () => {
  eq(severidadePeso("critical"), 4, "critical");
  eq(severidadePeso("CRITICAL"), 4, "caixa alta");
  eq(severidadePeso("urgente"), 0, "desconhecida");
  eq(severidadePeso(null), 0, "null");
});

Deno.test("maisSevera escolhe o maior peso", () => {
  eq(maisSevera(restritiva, branda).id, "restritiva", "restritiva primeiro");
  eq(maisSevera(branda, restritiva).id, "restritiva", "branda primeiro");
});
