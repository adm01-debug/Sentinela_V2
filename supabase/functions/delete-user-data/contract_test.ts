import {
  assert,
  assertEquals,
  assertStringIncludes,
} from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { alvosDeExpurgo, RETIDAS_POR_LEI } from "../_shared/lgpdPurge.ts";

// Contrato estatico da edge `delete-user-data` (LGPD - direito ao esquecimento).
//
// Esta edge ja foi removida do repo uma vez porque nada provava o que ela fazia
// (e o gate antigo exigia service_role, que o front nunca tem). Os testes abaixo
// leem o fonte da edge e o schema tipado para impedir que ela volte a ser
// inalcancavel, que perca a confirmacao pelo nome ou que passe a apagar tabela
// que nao existe.

const EDGE = new URL("./index.ts", import.meta.url);
const TYPES = new URL("../../../src/integrations/supabase/types.ts", import.meta.url);

async function fonteEdge(): Promise<string> {
  return await Deno.readTextFile(EDGE);
}

Deno.test(
  "delete-user-data - caminho executavel pelo front: autentica sem exigir service_role",
  async () => {
    const fonte = await fonteEdge();
    assertStringIncludes(fonte, "requireUserOrServiceRole(req)");
    assertEquals(
      /requireServiceRole\(/.test(fonte),
      false,
      "o front nunca tem service_role: exigir essa credencial torna a edge morta"
    );
  }
);

Deno.test("delete-user-data - exige admin validado em user_roles", async () => {
  const fonte = await fonteEdge();
  assertStringIncludes(fonte, '.from("user_roles")');
  assertStringIncludes(fonte, '"admin"');
  assertStringIncludes(fonte, "Apenas admin pode excluir dados de titular");
});

Deno.test("delete-user-data - bloqueia funcionario de outra empresa", async () => {
  const fonte = await fonteEdge();
  assertStringIncludes(fonte, "callerCompanyId(admin");
  assertStringIncludes(fonte, "Funcionario de outra empresa");
});

Deno.test("delete-user-data - exclusao so roda com confirmacao do nome", async () => {
  const fonte = await fonteEdge();
  assertEquals(/confirm_name: z\.string\(\)\.min\(1\)/.test(fonte), true);
  assertStringIncludes(fonte, "Confirmacao invalida");
  // A validacao acontece somente fora do dry_run.
  assertEquals(/if \(!dryRun\) \{\s*const typed/.test(fonte), true);
});

Deno.test("delete-user-data - dry_run devolve contagem por tabela e nao apaga", async () => {
  const fonte = await fonteEdge();
  assertStringIncludes(fonte, 'count: "exact"');
  assertStringIncludes(fonte, "total_rows");
  const dryRunBlock = fonte.slice(fonte.indexOf("if (dryRun) {"), fonte.indexOf("const results:"));
  assert(dryRunBlock.includes("counts"), "dry_run precisa devolver counts");
  assertEquals(dryRunBlock.includes(".delete()"), false, "dry_run nao pode apagar");
});

Deno.test("delete-user-data - registra a exclusao em audit_logs", async () => {
  const fonte = await fonteEdge();
  const auditoria = fonte.match(/\.from\("audit_logs"\)\.insert\(([\s\S]*?)\}\);/);
  assert(auditoria, "exclusao sem registro em audit_logs");
  for (const campo of ["entity_id", "entity_name", "module", "severity", "user_id", "new_values"]) {
    assertStringIncludes(auditoria[1], campo);
  }
});

Deno.test("delete-user-data - toda tabela apagada existe no schema tipado", async () => {
  const tipos = await Deno.readTextFile(TYPES);
  // A lista saiu do handler para `_shared/lgpdPurge.ts` (que tem teste proprio):
  // importar o modulo le o valor de verdade, em vez de casar regex no fonte.
  const tabelas = alvosDeExpurgo("Fulano", "11111111-1111-1111-1111-111111111111").map(
    (a) => a.table
  );

  assert(tabelas.length >= 15, `esperava ao menos 15 tabelas, achei ${tabelas.length}`);
  assertEquals(new Set(tabelas).size, tabelas.length, "tabela repetida na lista de exclusao");
  assertEquals(
    tabelas.at(-1),
    "employees",
    "employees precisa ser a ultima: apagar antes quebra as FKs das demais"
  );

  for (const tabela of tabelas) {
    assert(
      tipos.includes(`\n      ${tabela}: {`),
      `tabela ${tabela} nao existe em src/integrations/supabase/types.ts`
    );
  }
});

Deno.test("delete-user-data - nome, coluna e escopo de cada alvo sao coerentes", async () => {
  const fonte = await fonteEdge();
  assertStringIncludes(fonte, 'from "../_shared/lgpdPurge.ts"');
  assertStringIncludes(fonte, "alvosDeExpurgo(String(employeeName), employeeId)");

  const alvos = alvosDeExpurgo("Fulano", "11111111-1111-1111-1111-111111111111");
  for (const alvo of alvos) {
    assertEquals(["employee_name", "employee_id", "id"].includes(alvo.column), true, alvo.table);
    // Nome de funcionario filtra por nome; id filtra por id. `employees` e o
    // unico cujo id esta na coluna `id`, nao em `employee_id`.
    if (alvo.column === "employee_name") {
      assertEquals(alvo.value, "Fulano");
    } else {
      assertEquals(alvo.value, "11111111-1111-1111-1111-111111111111");
      assertEquals(alvo.column, alvo.table === "employees" ? "id" : "employee_id");
    }
  }
  assertEquals(
    alvos.filter((a) => a.column === "id").map((a) => a.table),
    ["employees"]
  );
});

// O expurgo cobria 9 tabelas por nome num banco com 74: a produtividade inteira
// do titular ficava la com o pedido respondendo sucesso.
Deno.test(
  "delete-user-data - a telemetria do titular entra, a jornada de trabalho nao",
  async () => {
    const tabelas = alvosDeExpurgo("Fulano", "11111111-1111-1111-1111-111111111111").map(
      (a) => a.table
    );
    for (const t of ["productivity_logs", "dlp_incidents", "user_risk_scores", "points_history"]) {
      assert(tabelas.includes(t), `faltou ${t} no expurgo`);
    }
    for (const { table, reason } of RETIDAS_POR_LEI) {
      assertEquals(tabelas.includes(table), false, `${table} nao devia ser apagada`);
      assert(reason.trim().length > 10, `retencao de ${table} sem motivo escrito`);
    }
    const fonte = await fonteEdge();
    assertStringIncludes(fonte, "retained: RETIDAS_POR_LEI");
  }
);

Deno.test("delete-user-data - declarada no config.toml com verify_jwt explicito", async () => {
  const config = await Deno.readTextFile(new URL("../../config.toml", import.meta.url));
  assert(
    /\[functions\.delete-user-data\]\s*\nverify_jwt = true/.test(config),
    "entrada [functions.delete-user-data] ausente ou sem verify_jwt"
  );
});

Deno.test(
  "cors permite Authorization (sem isso o preflight bloqueia toda chamada com JWT)",
  async () => {
    const fonte = await Deno.readTextFile(new URL("./index.ts", import.meta.url));
    const cors = fonte.match(/const corsHeaders = \{([\s\S]*?)\};/);
    assertEquals(!!cors, true, "corsHeaders nao encontrado");
    assertEquals(
      cors![1].includes("authorization"),
      true,
      "Access-Control-Allow-Headers precisa aceitar authorization"
    );
  }
);

Deno.test("preflight responde 200 com os cabecalhos de CORS", async () => {
  const fonte = await Deno.readTextFile(new URL("./index.ts", import.meta.url));
  assertEquals(
    /if \(req\.method === "OPTIONS"\) \{\s*return new Response\("ok", \{ headers: corsHeaders \}\)/.test(
      fonte
    ),
    true
  );
});
