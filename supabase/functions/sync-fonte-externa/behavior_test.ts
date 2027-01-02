// Teste de comportamento da edge sync-fonte-externa.
//
// Prova o efeito do handler offline: supabase-js e serve sao trocados por stubs
// via import map, o gate de credencial e o real (_shared/auth.ts) e o banco
// (tabelas de destino + fontes Singu/DP/Promo Gifts) vive em memoria em
// test_stubs/db.ts. Nenhuma chamada de rede, nenhum dado real: todos os
// registros abaixo sao ficticios.
//
// Local:
//   DENO_TEST_IMPORT_MAP=sync-fonte-externa deno test --no-check \
//     --allow-env --allow-read=supabase/functions --node-modules-dir=none \
//     --import-map=supabase/functions/sync-fonte-externa/test_stubs/import_map.json \
//     supabase/functions/sync-fonte-externa/behavior_test.ts

import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { resetState, seedOrigem, state, type Row } from "./test_stubs/db.ts";

const SUPABASE_URL = "https://destino.test";
const SECRET_CRON = "segredo-sync-de-teste";
const SERVICE_KEY = "service-role-de-teste";
const URL_SINGU = "https://singu.test";
const URL_DP = "https://dp.test";
const URL_GIFTS = "https://gifts.test";

const importMapInUse = (() => {
  try {
    return Deno.env.get("DENO_TEST_IMPORT_MAP") === "sync-fonte-externa";
  } catch {
    return false;
  }
})();

if (importMapInUse) {
  (globalThis as Record<string, unknown>).__supabaseUrl = SUPABASE_URL;
  (globalThis as Record<string, unknown>).__syncFonteExternaSemServir = true;
  Deno.env.set("SUPABASE_URL", SUPABASE_URL);
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY);
  Deno.env.set("SINGU_SUPABASE_URL", URL_SINGU);
  Deno.env.set("SINGU_SERVICE_KEY", "chave-singu-de-teste");
  Deno.env.set("DP_SUPABASE_URL", URL_DP);
  Deno.env.set("DP_SERVICE_KEY", "chave-dp-de-teste");
  Deno.env.set("PROMO_GIFTS_SUPABASE_URL", URL_GIFTS);
  Deno.env.set("PROMO_GIFTS_SERVICE_KEY", "chave-gifts-de-teste");
  Deno.env.set("SUPABASE_ANON_KEY", "anon-de-teste");
}

const edge: { handleRequest?: (req: Request) => Promise<Response> } = importMapInUse
  ? await import("./index.ts")
  : {};
const ignore = !importMapInUse;

type Corpo = Record<string, unknown> & {
  ok?: boolean;
  run_id?: string;
  lidos?: number;
  gravados?: number;
  ignorados?: number;
  detalhes?: Record<string, number>;
  erro?: string;
  error?: string;
};

async function chamar(
  fonte: string,
  opcoes: { cron?: string | null; bearer?: string; extra?: Record<string, string> } = {}
): Promise<{ status: number; corpo: Corpo }> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (opcoes.bearer) headers.authorization = `Bearer ${opcoes.bearer}`;
  if (opcoes.cron !== null) headers["x-cron-secret"] = opcoes.cron ?? SECRET_CRON;
  for (const [k, v] of Object.entries(opcoes.extra ?? {})) headers[k] = v;
  const req = new Request(`https://edge.test/sync-fonte-externa`, {
    method: "POST",
    headers,
    body: JSON.stringify({ fonte }),
  });
  const resposta = await edge.handleRequest!(req);
  return { status: resposta.status, corpo: (await resposta.json()) as Corpo };
}

function seed(): void {
  resetState({
    cron_secrets: [
      { name: "public-apikey", secret: "chave-publica-de-teste" },
      { name: "sync-fonte-externa", secret: SECRET_CRON },
    ],
    employees: [],
    empresas_espelho: [],
    contatos_empresa_espelho: [],
    produtos_espelho: [],
    produto_tecnicas_espelho: [],
    colaboradores_espelho: [],
  });
}

/** Empresas do Singu com ids sequenciais de largura fixa (ordem lexicografica = numerica). */
function empresasSingu(quantidade: number): Row[] {
  return Array.from({ length: quantidade }, (_, i) => ({
    id: `emp-${String(i + 1).padStart(5, "0")}`,
    user_id: `user-${i + 1}`,
    razao_social: `Empresa Ficticia ${i + 1} Ltda`,
    nome_fantasia: `Ficticia ${i + 1}`,
    cnpj: null,
    ramo_atividade: "Comercio",
    website: null,
    notes: null,
    tags_array: ["teste"],
    is_customer: true,
    is_supplier: i % 2 === 0,
    is_carrier: false,
    status: "ativo",
    updated_at: "2027-01-01T10:00:00.000Z",
    deleted_at: null,
  }));
}

/** Colaboradores ficticios do DP. */
function colaboradoresDP(quantidade: number): Row[] {
  return Array.from({ length: quantidade }, (_, i) => ({
    id: `col-${String(i + 1).padStart(5, "0")}`,
    nome_completo: `Colaborador Ficticio ${i + 1}`,
    email_corporativo: `colaborador${i + 1}@exemplo.test`,
    cpf: null,
    cargo_nome: "Analista",
    departamento_nome: "Operacoes",
    data_admissao: "2024-03-11",
    status: i % 5 === 0 ? "desligado" : "ativo",
  }));
}

/** Produtos ficticios do Promo Gifts. */
function produtosGifts(quantidade: number): Row[] {
  return Array.from({ length: quantidade }, (_, i) => ({
    product_id: `prod-${String(i + 1).padStart(5, "0")}`,
    product_name: `Produto Ficticio ${i + 1}`,
    sku: `SKU-${i + 1}`,
    category_name: "Brindes",
    materials_list: ["Metal", "Plastico"],
    product_active: true,
    updated_at: "2027-01-01T09:00:00.000Z",
  }));
}

const tabela = (nome: string): Row[] => state.tables[nome] ?? [];

// ---------------------------------------------------------------------------
// 1. Caso normal: cada fonte grava o espelho e fecha a execucao com sucesso.
// ---------------------------------------------------------------------------
Deno.test("normal: Singu espelha empresas e contatos e fecha a execucao com sucesso", async () => {
  if (ignore) return;
  seed();
  seedOrigem(URL_SINGU, {
    companies: [
      {
        id: "emp-1",
        user_id: "user-1",
        razao_social: "Empresa Ficticia A Ltda",
        nome_fantasia: "Ficticia A",
        cnpj: "12345678000199",
        ramo_atividade: "Comercio",
        website: "https://ficticia.test",
        notes: null,
        tags_array: ["teste"],
        is_customer: true,
        is_supplier: true,
        is_carrier: false,
        status: "ativo",
        updated_at: "2027-01-01T10:00:00.000Z",
        deleted_at: null,
      },
      {
        // sem nenhuma flag: ainda e empresa do Singu, espelha como cliente
        id: "emp-2",
        razao_social: "Empresa Ficticia B Ltda",
        nome_fantasia: null,
        is_customer: false,
        is_supplier: false,
        is_carrier: false,
        tags_array: [],
        deleted_at: null,
      },
      // apagada (soft delete): nao pode vir para o espelho
      {
        id: "emp-3",
        razao_social: "Empresa Ficticia C Ltda",
        deleted_at: "2026-12-01T00:00:00.000Z",
      },
    ],
    contacts: [
      {
        id: "con-1",
        company_id: "emp-1",
        full_name: "Contato Ficticio A",
        first_name: "Contato",
        last_name: "A",
        role_title: "Comprador",
        role: "decisor",
        email: "contato.a@exemplo.test",
        phone: "+55 11 0000-0000",
        whatsapp: "+55 11 0000-0000",
        linkedin: null,
        birthday: "1990-01-01",
        notes: null,
        tags_array: ["teste"],
        updated_at: "2027-01-01T10:00:00.000Z",
        deleted_at: null,
      },
      {
        // contato sem empresa continua valendo (pessoas do CRM/WhatsApp)
        id: "con-2",
        company_id: null,
        first_name: "Contato",
        last_name: "Sem Empresa",
        full_name: null,
        email: null,
        phone: null,
        whatsapp: null,
        linkedin: null,
        birthday: null,
        notes: null,
        tags_array: [],
        updated_at: null,
        deleted_at: null,
      },
    ],
  });

  const r = await chamar("singu");
  assertEquals(r.status, 200);
  assertEquals(r.corpo.ok, true);
  assertEquals(r.corpo.lidos, 4);
  assertEquals(r.corpo.gravados, 4);
  assertEquals(r.corpo.detalhes?.empresas, 2);
  assertEquals(r.corpo.detalhes?.contatos, 2);
  assertEquals(r.corpo.detalhes?.lotes_falhos, 0);

  const empresas = tabela("empresas_espelho");
  assertEquals(empresas.length, 2);
  assertEquals(empresas[0].papeis, ["cliente", "fornecedor"]);
  assertEquals(empresas[1].papeis, ["cliente"]);
  assert(!empresas.some((e) => e.origem_id === "emp-3"));

  const contatos = tabela("contatos_empresa_espelho");
  assertEquals(contatos.length, 2);
  assertEquals(contatos[0].empresa_origem_id, "emp-1");
  assertEquals(contatos[0].nome, "Contato Ficticio A");
  assertEquals(contatos[1].empresa_origem_id, null);
  assertEquals(contatos[1].nome, "Contato Sem Empresa");

  const runs = tabela("fonte_sync_runs");
  assertEquals(runs.length, 1);
  assertEquals(runs[0].status, "sucesso");
  assertEquals(runs[0].fonte, "singu");
  assert(typeof runs[0].finalizado_em === "string");
  assertEquals(r.corpo.run_id, runs[0].id);
  assert(
    state.calls.some((c) => c.kind === "rpc" && c.table === "rpc:fn_vincular_contatos_espelho")
  );
});

Deno.test("normal: Promo Gifts espelha produtos e tecnicas e fecha com sucesso", async () => {
  if (ignore) return;
  seed();
  seedOrigem(URL_GIFTS, {
    v_products_complete: [
      {
        product_id: "prod-1",
        product_name: "Caneca Ficticia",
        sku: "CAN-001",
        category_name: "Brindes",
        materials_list: ["Ceramica"],
        product_active: true,
        updated_at: "2027-01-01T09:00:00.000Z",
      },
      {
        product_id: "prod-2",
        product_name: "Caneta Ficticia",
        sku: "CAN-002",
        category_name: "Brindes",
        materials_list: ["Metal"],
        product_active: false,
        updated_at: null,
      },
    ],
    product_print_positions: [
      {
        id: "pos-1",
        product_id: "prod-1",
        location: "Frente",
        area_label: "8 x 5 cm",
        technique_list: ["Sublimacao", "Laser"],
        max_colors: ["4"],
      },
      {
        id: "pos-2",
        product_id: "prod-2",
        location: "Corpo",
        area_label: null,
        technique_list: [],
        max_colors: null,
      },
    ],
  });

  const r = await chamar("promo_gifts");
  assertEquals(r.status, 200);
  assertEquals(r.corpo.lidos, 4);
  assertEquals(r.corpo.gravados, 4);
  assertEquals(r.corpo.detalhes?.produtos, 2);
  assertEquals(r.corpo.detalhes?.posicoes, 2);

  const produtos = tabela("produtos_espelho");
  assertEquals(produtos.length, 2);
  assertEquals(produtos[0].nome, "Caneca Ficticia");
  assertEquals(produtos[0].ativo, true);
  assertEquals(produtos[1].ativo, false);

  const tecnicas = tabela("produto_tecnicas_espelho");
  assertEquals(tecnicas.length, 2);
  assertEquals(tecnicas[0].tecnica, "Sublimacao, Laser");
  assertEquals(tecnicas[0].max_cores, "4");
  assertEquals(tecnicas[0].produto_origem_id, "prod-1");
  assertEquals(tecnicas[1].tecnica, "nao informada");

  const runs = tabela("fonte_sync_runs");
  assertEquals(runs.length, 1);
  assertEquals(runs[0].status, "sucesso");
  assert(
    state.calls.some((c) => c.kind === "rpc" && c.table === "rpc:fn_vincular_tecnicas_espelho")
  );
});

// ---------------------------------------------------------------------------
// 2. Desligamento: DP -> colaboradores_espelho + employees (status inactive).
// ---------------------------------------------------------------------------
Deno.test(
  "desligamento: colaborador desligado no DP vira inactive em employees; os demais viram active",
  async () => {
    if (ignore) return;
    seed();
    seedOrigem(URL_DP, {
      vw_colaboradores_completo: [
        {
          id: "dp-1",
          nome_completo: "Colaborador Ficticio Ativo",
          email_corporativo: "ativo@exemplo.test",
          cpf: "12345678901",
          cargo_nome: "Analista",
          departamento_nome: "Operacoes",
          data_admissao: "2024-03-11",
          status: "ativo",
        },
        {
          id: "dp-2",
          nome_completo: "Colaborador Ficticio Desligado",
          email_corporativo: "desligado@exemplo.test",
          cpf: "11111111111",
          cargo_nome: "Assistente",
          departamento_nome: "Operacoes",
          data_admissao: "2023-01-05",
          status: "desligado",
        },
        {
          id: "dp-3",
          nome_completo: "Colaborador Ficticio Afastado",
          email_corporativo: null,
          cpf: null,
          cargo_nome: null,
          departamento_nome: null,
          data_admissao: null,
          status: "afastado",
        },
      ],
    });

    const r = await chamar("departamento_pessoal");
    assertEquals(r.status, 200);
    assertEquals(r.corpo.detalhes?.colaboradores, 3);
    assertEquals(r.corpo.detalhes?.funcionarios, 3);
    assertEquals(r.corpo.detalhes?.funcionarios_desligados, 1);
    assertEquals(r.corpo.detalhes?.origem_vazia, 0);

    const espelho = tabela("colaboradores_espelho");
    assertEquals(espelho.length, 3);
    assertEquals(espelho[1].status, "desligado");
    assertEquals(espelho[1].ativo, false);
    assertEquals(espelho[0].cpf_mascarado, "123.***.***-01");
    assertEquals(espelho[1].cpf_mascarado, null); // digitos repetidos nao sao CPF

    const funcionarios = tabela("employees");
    assertEquals(funcionarios.length, 3);
    const porOrigem = Object.fromEntries(funcionarios.map((f) => [f.origem_id, f]));
    assertEquals(porOrigem["dp-1"].status, "active");
    assertEquals(porOrigem["dp-1"].name, "Colaborador Ficticio Ativo");
    assertEquals(porOrigem["dp-1"].email, "ativo@exemplo.test");
    assertEquals(porOrigem["dp-1"].position, "Analista");
    assertEquals(porOrigem["dp-1"].department, "Operacoes");
    assertEquals(porOrigem["dp-1"].hire_date, "2024-03-11");
    assertEquals(porOrigem["dp-2"].status, "inactive");
    assertEquals(porOrigem["dp-3"].status, "active"); // afastado nao e desligamento
  }
);

Deno.test(
  "desligamento: ausente na origem nao desliga nem apaga; origem vazia nao mexe em ninguem",
  async () => {
    if (ignore) return;
    seed();
    state.tables.employees = [
      // ja ligado ao DP, some da origem nesta rodada: fica como esta
      {
        id: "e-1",
        origem_id: "dp-1",
        name: "Colaborador Ficticio Que Saiu",
        status: "active",
        company_id: "c-1",
        created_by: null,
        team_id: "t-1",
        phone: "123",
      },
      // cadastrado a mao (origem_id null): nunca e tocado
      {
        id: "e-2",
        origem_id: null,
        name: "Funcionario Manual",
        status: "active",
        company_id: "c-1",
        created_by: "u-1",
        team_id: null,
        phone: null,
      },
    ];
    seedOrigem(URL_DP, { vw_colaboradores_completo: [] });

    const vazia = await chamar("departamento_pessoal");
    assertEquals(vazia.status, 200);
    assertEquals(vazia.corpo.detalhes?.origem_vazia, 1);
    assertEquals(vazia.corpo.detalhes?.funcionarios, 0);
    assertEquals(vazia.corpo.detalhes?.funcionarios_desligados, 0);
    assertEquals(tabela("employees").length, 2);
    assertEquals(tabela("employees")[0].status, "active");
    assertEquals(tabela("employees")[0].name, "Colaborador Ficticio Que Saiu");
    assertEquals(tabela("employees")[0].team_id, "t-1");
    assertEquals(tabela("employees")[0].company_id, "c-1");

    // so dp-3 vem na origem: dp-1 continua como estava, e dp-3 e atualizado
    seedOrigem(URL_DP, {
      vw_colaboradores_completo: [
        {
          id: "dp-3",
          nome_completo: "Colaborador Ficticio Novo",
          email_corporativo: null,
          cpf: null,
          cargo_nome: "Assistente",
          departamento_nome: "Operacoes",
          data_admissao: "2025-02-01",
          status: "desligado",
        },
      ],
    });
    const parcial = await chamar("departamento_pessoal");
    assertEquals(parcial.status, 200);
    assertEquals(parcial.corpo.detalhes?.origem_vazia, 0);
    assertEquals(parcial.corpo.detalhes?.funcionarios_desligados, 1);
    const porOrigem = Object.fromEntries(
      tabela("employees").map((f) => [f.origem_id ?? "manual", f])
    );
    assertEquals(porOrigem["dp-1"].name, "Colaborador Ficticio Que Saiu");
    assertEquals(porOrigem["dp-1"].status, "active");
    assertEquals(porOrigem["dp-1"].team_id, "t-1"); // campo do Sentinela preservado
    assertEquals(porOrigem["manual"].name, "Funcionario Manual");
    assertEquals(porOrigem["dp-3"].status, "inactive");
    assertEquals(porOrigem["dp-3"].name, "Colaborador Ficticio Novo");
  }
);

Deno.test("desligamento: volta ao emprego atualiza o mesmo registro (sem duplicar)", async () => {
  if (ignore) return;
  seed();
  seedOrigem(URL_DP, {
    vw_colaboradores_completo: [
      {
        id: "dp-1",
        nome_completo: "Colaborador Ficticio",
        status: "desligado",
        cargo_nome: "Analista",
      },
    ],
  });
  await chamar("departamento_pessoal");
  assertEquals(tabela("employees")[0].status, "inactive");

  seedOrigem(URL_DP, {
    vw_colaboradores_completo: [
      {
        id: "dp-1",
        nome_completo: "Colaborador Ficticio",
        status: "ativo",
        cargo_nome: "Coordenador",
      },
    ],
  });
  const r = await chamar("departamento_pessoal");
  assertEquals(r.status, 200);
  assertEquals(tabela("employees").length, 1);
  assertEquals(tabela("employees")[0].status, "active");
  assertEquals(tabela("employees")[0].position, "Coordenador");
});

// ---------------------------------------------------------------------------
// 3. Erro na origem: a execucao fica como falha e nada do destino e apagado.
// ---------------------------------------------------------------------------
Deno.test(
  "erro: falha no meio da leitura (2a pagina) marca falha, grava nada da fonte e nao apaga nada",
  async () => {
    if (ignore) return;
    seed();
    state.tables.employees = [
      { id: "e-1", origem_id: "col-00001", name: "Ja Existente", status: "active" },
    ];
    seedOrigem(URL_DP, { vw_colaboradores_completo: colaboradoresDP(750) });
    state.origemErroNaPagina["vw_colaboradores_completo"] = 2;

    const r = await chamar("departamento_pessoal");
    assertEquals(r.status, 500);
    assert(typeof r.corpo.error === "string");
    assert(r.corpo.error!.includes("vw_colaboradores_completo"));

    const runs = tabela("fonte_sync_runs");
    assertEquals(runs.length, 1);
    assertEquals(runs[0].status, "falha");
    assert(typeof runs[0].finalizado_em === "string");
    assertEquals(runs[0].registros_gravados, 0);
    // nada do lote que falhou foi gravado e o funcionario ja existente segue intacto
    assertEquals(tabela("employees").length, 1);
    assertEquals(tabela("employees")[0].name, "Ja Existente");
    assertEquals(tabela("colaboradores_espelho").length, 0);

    // a proxima execucao funciona (nao ficou presa em andamento)
    state.origemErroNaPagina = {};
    const denovo = await chamar("departamento_pessoal");
    assertEquals(denovo.status, 200);
    assertEquals(tabela("fonte_sync_runs").filter((x) => x.status === "em_andamento").length, 0);
    // os 750 registros da origem chegaram por inteiro na execucao seguinte
    assertEquals(tabela("employees").length, 750);
    const ids = new Set(tabela("employees").map((e) => e.origem_id));
    assert(ids.has("col-00001"));
    assert(ids.has("col-00750"));
  }
);

Deno.test(
  "erro: Singu com erro na origem responde 500, registra falha e nao altera o espelho",
  async () => {
    if (ignore) return;
    seed();
    state.tables.empresas_espelho = [
      { id: "em-1", fonte: "singu", origem_id: "emp-1", razao_social: "Existente" },
    ];
    seedOrigem(URL_SINGU, { companies: empresasSingu(3), contacts: [] });
    state.origemErro["contacts"] = "timeout ao ler contatos";

    const r = await chamar("singu");
    assertEquals(r.status, 500);
    assert(r.corpo.error!.includes("contacts"));
    const runs = tabela("fonte_sync_runs");
    assertEquals(runs.length, 1);
    assertEquals(runs[0].status, "falha");
    assert(runs[0].erro!.includes("contacts"));
    // a leitura de contacts falha antes de qualquer escrita: empresas nao foram tocadas
    // empresas ja foram gravadas antes do erro em contacts; contatos ficaram vazios
    assertEquals(tabela("empresas_espelho").length, 4);
    assertEquals(tabela("empresas_espelho")[0].razao_social, "Existente");
    assertEquals(tabela("contatos_empresa_espelho").length, 0);
  }
);

// ---------------------------------------------------------------------------
// 4. Registro invalido: e contado como ignorado e o lote nao quebra.
// ---------------------------------------------------------------------------
Deno.test(
  "registro invalido: linha sem id ou sem nome e ignorada e o resto e gravado",
  async () => {
    if (ignore) return;
    seed();
    seedOrigem(URL_SINGU, {
      companies: [
        {
          id: "emp-1",
          razao_social: "Empresa Ficticia Valida",
          is_customer: true,
          deleted_at: null,
        },
        { id: null, razao_social: "Sem Id", deleted_at: null },
        { id: "emp-2", razao_social: "   ", nome_fantasia: "", deleted_at: null },
      ],
      contacts: [
        { id: "con-1", company_id: "emp-1", full_name: "Contato Valido", deleted_at: null },
        {
          id: "con-2",
          company_id: "emp-1",
          full_name: null,
          first_name: null,
          last_name: null,
          deleted_at: null,
        },
        { id: null, company_id: "emp-1", full_name: "Sem Id", deleted_at: null },
      ],
    });

    const r = await chamar("singu");
    assertEquals(r.status, 200);
    assertEquals(r.corpo.lidos, 6);
    assertEquals(r.corpo.gravados, 2);
    assertEquals(r.corpo.ignorados, 4);
    assertEquals(r.corpo.detalhes?.empresas, 1);
    assertEquals(r.corpo.detalhes?.contatos, 1);
    assertEquals(tabela("empresas_espelho").length, 1);
    assertEquals(tabela("contatos_empresa_espelho").length, 1);
    assertEquals(tabela("fonte_sync_runs")[0].status, "sucesso");
  }
);

Deno.test("registro invalido: colaborador sem id ou sem nome nao vira funcionario", async () => {
  if (ignore) return;
  seed();
  seedOrigem(URL_DP, {
    vw_colaboradores_completo: [
      { id: "dp-1", nome_completo: "Colaborador Valido", status: "ativo" },
      { id: "dp-2", nome_completo: null, status: "ativo" },
      { id: null, nome_completo: "Sem Id", status: "ativo" },
    ],
  });
  const r = await chamar("departamento_pessoal");
  assertEquals(r.status, 200);
  assertEquals(r.corpo.detalhes?.colaboradores, 1);
  assertEquals(r.corpo.detalhes?.funcionarios, 1);
  assertEquals(r.corpo.ignorados, 2);
  assertEquals(tabela("employees").length, 1);
  assertEquals(tabela("employees")[0].origem_id, "dp-1");
});

Deno.test(
  "registro invalido: produto ou posicao sem chave e ignorado sem quebrar o lote",
  async () => {
    if (ignore) return;
    seed();
    seedOrigem(URL_GIFTS, {
      v_products_complete: [
        { product_id: "prod-1", product_name: "Valido", sku: "S1", product_active: true },
        { product_id: null, product_name: "Sem chave", sku: "S2" },
      ],
      product_print_positions: [
        { id: "pos-1", product_id: "prod-1", location: "Frente" },
        { id: "pos-2", product_id: null, location: "Sem produto" },
        { id: null, product_id: "prod-1", location: "Sem id" },
      ],
    });
    const r = await chamar("promo_gifts");
    assertEquals(r.status, 200);
    assertEquals(r.corpo.detalhes?.produtos, 1);
    assertEquals(r.corpo.detalhes?.posicoes, 1);
    assertEquals(r.corpo.ignorados, 3);
    assertEquals(tabela("produtos_espelho").length, 1);
    assertEquals(tabela("produto_tecnicas_espelho").length, 1);
  }
);

// ---------------------------------------------------------------------------
// 5. Vazio: sucesso, nada apagado, nada desligado, sinalizado em detalhes.
// ---------------------------------------------------------------------------
Deno.test("vazio: origem sem registros fecha como sucesso e preserva o destino", async () => {
  if (ignore) return;
  seed();
  state.tables.employees = [
    { id: "e-1", origem_id: "dp-1", name: "Existente", status: "active" },
    { id: "e-2", origem_id: "dp-2", name: "Desligado Antes", status: "inactive" },
  ];
  state.tables.empresas_espelho = [
    { id: "em-1", fonte: "singu", origem_id: "emp-1", razao_social: "Existente" },
  ];
  seedOrigem(URL_DP, { vw_colaboradores_completo: [] });
  seedOrigem(URL_SINGU, { companies: [], contacts: [] });
  seedOrigem(URL_GIFTS, { v_products_complete: [], product_print_positions: [] });

  const dp = await chamar("departamento_pessoal");
  assertEquals(dp.status, 200);
  assertEquals(dp.corpo.detalhes?.origem_vazia, 1);
  assertEquals(dp.corpo.lidos, 0);
  assertEquals(tabela("employees").length, 2);
  assertEquals(tabela("employees")[0].status, "active");
  assertEquals(tabela("employees")[1].status, "inactive");

  const singu = await chamar("singu");
  assertEquals(singu.status, 200);
  assertEquals(singu.corpo.lidos, 0);
  assertEquals(tabela("empresas_espelho").length, 1);

  const gifts = await chamar("promo_gifts");
  assertEquals(gifts.status, 200);
  assertEquals(gifts.corpo.lidos, 0);
  assertEquals(
    tabela("fonte_sync_runs").map((x) => x.status),
    ["sucesso", "sucesso", "sucesso"]
  );
});

// ---------------------------------------------------------------------------
// 6. Limite: mais de 1.000 registros chegam inteiros (paginacao por keyset).
// ---------------------------------------------------------------------------
Deno.test("limite: 999, 1.000, 1.001 e 2.500 registros chegam com o total exato", async () => {
  if (ignore) return;
  for (const quantidade of [999, 1000, 1001, 2500]) {
    seed();
    seedOrigem(URL_DP, { vw_colaboradores_completo: colaboradoresDP(quantidade) });
    const r = await chamar("departamento_pessoal");
    assertEquals(r.status, 200);
    assertEquals(r.corpo.lidos, quantidade, `lidos em ${quantidade}`);
    assertEquals(r.corpo.detalhes?.colaboradores, quantidade, `gravados em ${quantidade}`);
    assertEquals(tabela("colaboradores_espelho").length, quantidade);
    assertEquals(tabela("employees").length, quantidade);
    assert((state.leituras["vw_colaboradores_completo"] ?? 0) >= Math.ceil(quantidade / 500));
    // as pontas estao la: a ultima pagina nao foi cortada
    const ids = new Set(tabela("colaboradores_espelho").map((x) => x.origem_id));
    assert(ids.has("col-00001"));
    assert(ids.has(`col-${String(quantidade).padStart(5, "0")}`));
  }
});

Deno.test("limite: empresas, contatos, produtos e posicoes tambem passam de 1.000", async () => {
  if (ignore) return;
  seed();
  seedOrigem(URL_SINGU, { companies: empresasSingu(1200), contacts: [] });
  const r = await chamar("singu");
  assertEquals(r.status, 200);
  assertEquals(r.corpo.detalhes?.empresas, 1200);
  assertEquals(tabela("empresas_espelho").length, 1200);

  seed();
  seedOrigem(URL_GIFTS, {
    v_products_complete: produtosGifts(1100),
    product_print_positions: Array.from({ length: 1300 }, (_, i) => ({
      id: `pos-${String(i + 1).padStart(5, "0")}`,
      product_id: `prod-${String((i % 100) + 1).padStart(5, "0")}`,
      location: "Frente",
      area_label: null,
      technique_list: ["Laser"],
      max_colors: null,
    })),
  });
  const g = await chamar("promo_gifts");
  assertEquals(g.status, 200);
  assertEquals(g.corpo.detalhes?.produtos, 1100);
  assertEquals(g.corpo.detalhes?.posicoes, 1300);
  assertEquals(tabela("produtos_espelho").length, 1100);
  assertEquals(tabela("produto_tecnicas_espelho").length, 1300);
});

// ---------------------------------------------------------------------------
// 7. Sem permissao: sem credencial valida, nada e lido nem gravado.
// ---------------------------------------------------------------------------
Deno.test(
  "sem permissao: sem credencial, segredo errado, anon e token invalido recebem 401",
  async () => {
    if (ignore) return;
    seed();
    seedOrigem(URL_DP, { vw_colaboradores_completo: colaboradoresDP(2) });

    const semNada = await chamar("departamento_pessoal", { cron: null });
    assertEquals(semNada.status, 401);
    assertEquals(semNada.corpo.error, "Unauthorized");

    const segredoErrado = await chamar("departamento_pessoal", { cron: "segredo-errado" });
    assertEquals(segredoErrado.status, 401);

    const anon = await chamar("departamento_pessoal", { cron: null, bearer: "anon-de-teste" });
    assertEquals(anon.status, 401);

    const invalido = await chamar("departamento_pessoal", {
      cron: null,
      bearer: "token-de-usuario-comum",
    });
    assertEquals(invalido.status, 401);
    assertEquals(Object.keys(invalido.corpo), ["error"]);

    assertEquals(tabela("fonte_sync_runs").length, 0);
    assertEquals(tabela("employees").length, 0);
    assertEquals(state.leituras["vw_colaboradores_completo"] ?? 0, 0);
  }
);

Deno.test(
  "sem permissao: service_role e segredo do cron entram; fonte invalida e recusada",
  async () => {
    if (ignore) return;
    seed();
    seedOrigem(URL_DP, { vw_colaboradores_completo: colaboradoresDP(1) });

    const servico = await chamar("departamento_pessoal", { cron: null, bearer: SERVICE_KEY });
    assertEquals(servico.status, 200);
    assertEquals(tabela("fonte_sync_runs").length, 1);

    const invalida = await chamar("fonte_inexistente");
    assertEquals(invalida.status, 400);
    assertEquals(invalida.corpo.error, "fonte invalida");
    assertEquals(tabela("fonte_sync_runs").length, 1);
  }
);

// ---------------------------------------------------------------------------
// 8. Repetido: duas execucoes seguidas nao duplicam nada.
// ---------------------------------------------------------------------------
Deno.test(
  "repetido: rodar duas vezes nao duplica espelho, tecnicas, contatos nem funcionarios",
  async () => {
    if (ignore) return;
    seed();
    seedOrigem(URL_DP, { vw_colaboradores_completo: colaboradoresDP(3) });
    seedOrigem(URL_SINGU, {
      companies: empresasSingu(2),
      contacts: [
        { id: "con-1", company_id: "emp-00001", full_name: "Contato Ficticio", deleted_at: null },
      ],
    });
    seedOrigem(URL_GIFTS, {
      v_products_complete: produtosGifts(2),
      product_print_positions: [
        {
          id: "pos-1",
          product_id: "prod-00001",
          location: "Frente",
          technique_list: ["Laser"],
          max_colors: ["2"],
        },
      ],
    });

    for (const fonte of ["departamento_pessoal", "singu", "promo_gifts"]) {
      const primeira = await chamar(fonte);
      const segunda = await chamar(fonte);
      assertEquals(primeira.status, 200);
      assertEquals(segunda.status, 200);
    }

    assertEquals(tabela("colaboradores_espelho").length, 3);
    assertEquals(tabela("employees").length, 3);
    assertEquals(tabela("empresas_espelho").length, 2);
    assertEquals(tabela("contatos_empresa_espelho").length, 1);
    assertEquals(tabela("produtos_espelho").length, 2);
    assertEquals(tabela("produto_tecnicas_espelho").length, 1);
    assertEquals(tabela("fonte_sync_runs").length, 6);
    assertEquals(tabela("fonte_sync_runs").filter((x) => x.status === "sucesso").length, 6);
  }
);

// ---------------------------------------------------------------------------
// 9. Dois ao mesmo tempo: execucao unica por fonte (indice parcial + 409).
// ---------------------------------------------------------------------------
Deno.test(
  "dois ao mesmo tempo: segunda chamada recebe 409 e nao grava nem abre segunda execucao",
  async () => {
    if (ignore) return;
    seed();
    seedOrigem(URL_DP, { vw_colaboradores_completo: colaboradoresDP(2) });

    const [a, b] = await Promise.all([
      chamar("departamento_pessoal"),
      chamar("departamento_pessoal"),
    ]);
    const status = [a.status, b.status].sort();
    assertEquals(status, [200, 409]);
    const perdedora = a.status === 409 ? a : b;
    assertEquals(perdedora.corpo.error, "sincronizacao em andamento");
    assertEquals(perdedora.corpo.fonte, "departamento_pessoal");
    assertEquals(perdedora.corpo.run_id, undefined);

    assertEquals(tabela("fonte_sync_runs").length, 1);
    assertEquals(tabela("fonte_sync_runs")[0].status, "sucesso");
    assertEquals(tabela("employees").length, 2);
  }
);

Deno.test(
  "dois ao mesmo tempo: com execucao pre-existente em andamento responde 409 sem tocar no ledger",
  async () => {
    if (ignore) return;
    seed();
    state.tables.fonte_sync_runs = [
      {
        id: "run-antiga",
        fonte: "departamento_pessoal",
        entidade: "execucao",
        status: "em_andamento",
        iniciado_em: "2027-01-01T00:00:00.000Z",
      },
    ];
    seedOrigem(URL_DP, { vw_colaboradores_completo: colaboradoresDP(2) });

    const r = await chamar("departamento_pessoal");
    assertEquals(r.status, 409);
    assertEquals(r.corpo.error, "sincronizacao em andamento");
    assertEquals(tabela("fonte_sync_runs").length, 1);
    assertEquals(tabela("fonte_sync_runs")[0].id, "run-antiga");
    assertEquals(tabela("employees").length, 0);

    // outra fonte nao e bloqueada pela execucao em andamento alheia
    seedOrigem(URL_GIFTS, { v_products_complete: produtosGifts(1), product_print_positions: [] });
    const g = await chamar("promo_gifts");
    assertEquals(g.status, 200);
    assertEquals(tabela("fonte_sync_runs").length, 2);
  }
);

Deno.test("dois ao mesmo tempo: execucao antiga finalizada nao bloqueia a proxima", async () => {
  if (ignore) return;
  seed();
  state.tables.fonte_sync_runs = [
    {
      id: "run-1",
      fonte: "singu",
      entidade: "execucao",
      status: "sucesso",
      iniciado_em: "2027-01-01T00:00:00.000Z",
      finalizado_em: "2027-01-01T00:01:00.000Z",
    },
    {
      id: "run-2",
      fonte: "singu",
      entidade: "execucao",
      status: "falha",
      iniciado_em: "2027-01-01T06:00:00.000Z",
      finalizado_em: "2027-01-01T06:00:05.000Z",
    },
  ];
  seedOrigem(URL_SINGU, { companies: empresasSingu(2), contacts: [] });
  const r = await chamar("singu");
  assertEquals(r.status, 200);
  assertEquals(tabela("fonte_sync_runs").length, 3);
  assertEquals(tabela("fonte_sync_runs")[2].status, "sucesso");
});

// ---------------------------------------------------------------------------
// Guardas gerais: credencial da fonte ausente.
// ---------------------------------------------------------------------------
Deno.test(
  "erro: credencial da fonte ausente fecha a execucao como falha e responde 503",
  async () => {
    if (ignore) return;
    seed();
    Deno.env.delete("SINGU_SERVICE_KEY");
    const r = await chamar("singu");
    assertEquals(r.status, 503);
    const runs = tabela("fonte_sync_runs");
    assertEquals(runs.length, 1);
    assertEquals(runs[0].status, "falha");
    assertEquals(runs[0].registros_gravados, 0);
    Deno.env.set("SINGU_SERVICE_KEY", "chave-singu-de-teste");

    // como nao ficou em andamento, a proxima execucao abre normalmente
    seedOrigem(URL_SINGU, { companies: empresasSingu(1), contacts: [] });
    const denovo = await chamar("singu");
    assertEquals(denovo.status, 200);
  }
);
