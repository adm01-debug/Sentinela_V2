/**
 * Prova o que a porta promete ao Promo 360: sem chave nao entra, chave recusada
 * pela funcao vira 401, so GET, e o corpo e o do contrato.
 */
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { createHandler, type Dependencias, hashChave } from "./index.ts";

const CORPO_DO_CONTRATO = {
  contrato_versao: "1",
  fonte: "sentinela",
  gerado_em: "2027-01-05T16:20:00-03:00",
  sinal_de_vida: "2027-01-05T16:20:00-03:00",
  data_de_estreia: "2027-01-05",
  itens: [],
};

function dublê(resultado: { data: unknown; error: { message?: string; code?: string } | null }) {
  const chamadas: Array<{ fn: string; params: Record<string, unknown> }> = [];
  const deps: Dependencias = {
    clientDeServico: () => ({
      rpc: (fn, params) => {
        chamadas.push({ fn, params });
        return Promise.resolve(resultado);
      },
    }),
  };
  return { deps, chamadas };
}

function pedido(chave?: string, desde?: string, metodo = "GET") {
  const url = new URL("https://exemplo.test/functions/v1/indicadores-360");
  if (desde !== undefined) url.searchParams.set("desde", desde);
  const headers: Record<string, string> = {};
  if (chave !== undefined) headers["x-indicadores-chave"] = chave;
  return new Request(url, { method: metodo, headers });
}

Deno.test("sem o cabecalho da chave responde 401 e nao chama a funcao", async () => {
  const { deps, chamadas } = dublê({ data: CORPO_DO_CONTRATO, error: null });
  const resposta = await createHandler(deps)(pedido());
  assertEquals(resposta.status, 401);
  assertEquals(chamadas.length, 0);
  assertEquals((await resposta.json()).erro, "credencial_ausente");
});

Deno.test("chave em Authorization: Bearer, como manda o contrato, chega na funcao", async () => {
  const { deps, chamadas } = dublê({ data: CORPO_DO_CONTRATO, error: null });
  const req = new Request("https://exemplo.test/functions/v1/indicadores-360", {
    headers: { authorization: "Bearer chave-boa" },
  });
  assertEquals((await createHandler(deps)(req)).status, 200);
  assertEquals(chamadas[0].params, { p_chave: "chave-boa" });
});

Deno.test("chave recusada (credencial_ok false) vira 401 e registra a chamada", async () => {
  const recusa = { credencial_ok: false, erro: "credencial_recusada" };
  const { deps, chamadas } = dublê({ data: recusa, error: null });
  const resposta = await createHandler(deps)(pedido("chave-errada"));
  assertEquals(resposta.status, 401);
  assertEquals((await resposta.json()).erro, "credencial_recusada");
  assertEquals(chamadas.length, 1);
  assertEquals(chamadas[0].params, { p_chave: "chave-errada" });
});

Deno.test("versao antiga da funcao (42501) continua virando 401, nao 500", async () => {
  const { deps, chamadas } = dublê({
    data: null,
    error: { message: "chave invalida para indicadores-360", code: "42501" },
  });
  const resposta = await createHandler(deps)(pedido("chave-errada"));
  assertEquals(resposta.status, 401);
  assertEquals((await resposta.json()).erro, "credencial_recusada");
  assertEquals(chamadas[0].fn, "indicadores_360_sentinela");
  assertEquals(chamadas[0].params, { p_chave: "chave-errada" });
});

Deno.test("chave valida devolve o corpo do contrato e nao guarda em cache", async () => {
  const { deps } = dublê({ data: CORPO_DO_CONTRATO, error: null });
  const resposta = await createHandler(deps)(pedido("chave-boa", "2027-01-05T16:00:00-03:00"));
  assertEquals(resposta.status, 200);
  assertEquals(resposta.headers.get("Cache-Control"), "no-store");
  assertEquals(await resposta.json(), CORPO_DO_CONTRATO);
});

Deno.test("falha inesperada do banco vira 503, nao 200 vazio", async () => {
  const { deps } = dublê({
    data: null,
    error: { message: "connection reset", code: "08006" },
  });
  const resposta = await createHandler(deps)(pedido("chave-boa"));
  assertEquals(resposta.status, 503);
});

Deno.test("so aceita GET", async () => {
  const { deps, chamadas } = dublê({ data: CORPO_DO_CONTRATO, error: null });
  const resposta = await createHandler(deps)(pedido("chave-boa", undefined, "POST"));
  assertEquals(resposta.status, 405);
  assertEquals(chamadas.length, 0);
});

Deno.test("desde invalido responde 400 em vez de estourar", async () => {
  const { deps, chamadas } = dublê({ data: CORPO_DO_CONTRATO, error: null });
  const resposta = await createHandler(deps)(pedido("chave-boa", "ontem"));
  assertEquals(resposta.status, 400);
  assertEquals(chamadas.length, 0);
});

Deno.test("hashChave bate com o formato gravado em indicadores_360_chaves", async () => {
  // sha256("abc") conhecido: confirma que o hex e minusculo e de 64 digitos.
  const h = await hashChave("abc");
  assertEquals(h, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
