import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

/**
 * Contrato estatico: toda leitura da fonte passa por `lerPaginado`.
 *
 * O Supabase corta a resposta em 1.000 linhas sem erro. O Singu ja lia em
 * paginas, mas o Departamento Pessoal chamava `origem.from(...).select("*")`
 * direto: a partir do 1.001o colaborador o espelho ficava incompleto em
 * silencio. O mesmo vale para qualquer fonte nova que esqueca a paginacao.
 */
Deno.test("sync-fonte-externa - nenhuma fonte le direto sem paginar", async () => {
  const fonte = await Deno.readTextFile(new URL("./index.ts", import.meta.url).pathname);
  const helper = fonte.match(/async function lerPaginado<T>[\s\S]*?\n\}/);
  assert(helper, "nao achei lerPaginado no arquivo");
  const todas = [...fonte.matchAll(/origem\s*\.\s*from\(/g)].length;
  const dentroDoHelper = [...helper[0].matchAll(/origem\s*\.\s*from\(/g)].length;
  assertEquals(
    todas,
    dentroDoHelper,
    `leitura direta da origem fora do lerPaginado (corta em 1.000 linhas): ${
      todas - dentroDoHelper
    }`
  );
});

Deno.test("sync-fonte-externa - o DP usa lerPaginado na view de colaboradores", async () => {
  const fonte = await Deno.readTextFile(new URL("./index.ts", import.meta.url).pathname);
  const bloco = fonte.match(
    /async function sincronizarDepartamentoPessoal[\s\S]*?await lerPaginado<Record<string, unknown>>\(([\s\S]*?)\);/
  );
  assert(bloco, "sincronizarDepartamentoPessoal nao usa lerPaginado");
  const args = bloco[1];
  assert(args.includes('"vw_colaboradores_completo"'), "lerPaginado do DP mudou de view");
  // Chave unica: com coluna repetida (nome) o `gt` da pagina seguinte pula linhas.
  assert(
    /,\s*"id"\s*$/.test(args.trim()),
    `DP precisa ordenar por "id" (unico); veio: ${args.trim().split("\n").pop()}`
  );
});
