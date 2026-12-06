import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, handleCors } from "../_shared/cors.ts";
import { requireCronOrServiceRole } from "../_shared/auth.ts";

type Fonte = "singu" | "departamento_pessoal" | "promo_gifts";

const FONTES_VALIDAS: Fonte[] = ["singu", "departamento_pessoal", "promo_gifts"];

/**
 * Forma minima do client que precisamos. Tipar como `SupabaseClient` de uma
 * versao fixa conflita com o tipo generico que cada edge function monta, e as
 * tabelas de espelho nascem nesta mesma migration (sem tipos gerados ainda).
 */
type Cliente = SupabaseClient;

interface Resultado {
  lidos: number;
  gravados: number;
  ignorados: number;
  detalhes: Record<string, number>;
}

/** Mascara o CPF preservando os 3 primeiros e os 2 ultimos digitos. */
function mascararCpf(cpf: string | null | undefined): string | null {
  if (!cpf) return null;
  const digitos = cpf.replace(/\D/g, "");
  if (digitos.length !== 11) return null;
  return `${digitos.slice(0, 3)}.***.***-${digitos.slice(9)}`;
}

function envDaFonte(fonte: Fonte): { url?: string; key?: string } {
  if (fonte === "singu") {
    return { url: Deno.env.get("SINGU_SUPABASE_URL"), key: Deno.env.get("SINGU_SERVICE_KEY") };
  }
  if (fonte === "departamento_pessoal") {
    return { url: Deno.env.get("DP_SUPABASE_URL"), key: Deno.env.get("DP_SERVICE_KEY") };
  }
  return {
    url: Deno.env.get("PROMO_GIFTS_SUPABASE_URL"),
    key: Deno.env.get("PROMO_GIFTS_SERVICE_KEY"),
  };
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  const cors = handleCors(req);
  if (cors) return cors;

  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  // Só a rotina agendada (secret do cron) ou a service_role podem disparar uma
  // sincronização: é uma operação de sistema, não uma ação de usuário.
  try {
    await requireCronOrServiceRole(req, "sync-fonte-externa");
  } catch {
    return json({ error: "Unauthorized" }, 401);
  }

  let corpo: { fonte?: string };
  try {
    corpo = await req.json();
  } catch {
    return json({ error: "JSON invalido" }, 400);
  }

  const fonte = corpo.fonte as Fonte | undefined;
  if (!fonte || !FONTES_VALIDAS.includes(fonte)) {
    return json({ error: "fonte invalida", aceitas: FONTES_VALIDAS }, 400);
  }

  const destino = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  const { data: run, error: erroRun } = await destino
    .from("fonte_sync_runs")
    .insert({ fonte, entidade: "execucao", status: "em_andamento" })
    .select("id")
    .single();

  if (erroRun || !run) {
    return json({ error: "Falha ao abrir o ledger", detalhe: erroRun?.message }, 500);
  }

  const { url, key } = envDaFonte(fonte);
  if (!url || !key) {
    await destino
      .from("fonte_sync_runs")
      .update({
        status: "falha",
        finalizado_em: new Date().toISOString(),
        erro: `Credenciais da fonte ${fonte} nao configuradas`,
      })
      .eq("id", run.id);
    return json({ error: `Credenciais da fonte ${fonte} nao configuradas`, run_id: run.id }, 503);
  }

  try {
    const origem = createClient(url, key);
    const resultado = await sincronizar(fonte, origem, destino);

    await destino
      .from("fonte_sync_runs")
      .update({
        status: resultado.ignorados > 0 ? "parcial" : "sucesso",
        finalizado_em: new Date().toISOString(),
        registros_lidos: resultado.lidos,
        registros_gravados: resultado.gravados,
        registros_ignorados: resultado.ignorados,
        watermark: new Date().toISOString(),
        detalhes: resultado.detalhes,
      })
      .eq("id", run.id);

    return json({ ok: true, run_id: run.id, ...resultado }, 200);
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : String(erro);
    await destino
      .from("fonte_sync_runs")
      .update({ status: "falha", finalizado_em: new Date().toISOString(), erro: mensagem })
      .eq("id", run.id);
    return json({ error: mensagem, run_id: run.id }, 500);
  }
});

function sincronizar(fonte: Fonte, origem: Cliente, destino: Cliente): Promise<Resultado> {
  if (fonte === "singu") return sincronizarSingu(origem, destino);
  if (fonte === "departamento_pessoal") return sincronizarDepartamentoPessoal(origem, destino);
  return sincronizarPromoGifts(origem, destino);
}

/**
 * Tamanho de cada pagina lida da fonte e de cada lote gravado no destino.
 *
 * A primeira versao lia tudo de uma vez e chamava a RPC `fn_espelhar_empresa`
 * dentro do loop: uma ida ao banco por empresa. Com 56.979 empresas no Singu
 * isso estoura o timeout da edge function e nunca termina. Agora lê paginado e
 * grava em lote com `upsert`.
 */
const PAGINA_FONTE = 500;
const LOTE_ESCRITA = 500;

/** Le uma tabela da fonte inteira, em paginas de PAGINA_FONTE. */
async function lerPaginado<T>(
  origem: Cliente,
  tabela: string,
  colunas: string,
  soAtivos = false
): Promise<T[]> {
  const acumulado: T[] = [];
  for (let inicio = 0; ; inicio += PAGINA_FONTE) {
    let consulta = origem
      .from(tabela)
      .select(colunas)
      .range(inicio, inicio + PAGINA_FONTE - 1);
    // As duas tabelas do Singu usam soft delete (`deleted_at`).
    if (soAtivos) consulta = consulta.is("deleted_at", null);
    const { data, error } = await consulta;
    if (error) throw new Error(`${tabela}: ${error.message}`);
    const pagina = (data ?? []) as T[];
    acumulado.push(...pagina);
    if (pagina.length < PAGINA_FONTE) break;
  }
  return acumulado;
}

/** Grava um array em lotes de LOTE_ESCRITA. Devolve quantas linhas passaram. */
async function gravarEmLotes(
  destino: Cliente,
  tabela: string,
  linhas: Array<Record<string, unknown>>
): Promise<{ gravados: number; ignorados: number }> {
  let gravados = 0;
  let ignorados = 0;
  for (let i = 0; i < linhas.length; i += LOTE_ESCRITA) {
    const lote = linhas.slice(i, i + LOTE_ESCRITA);
    const { error } = await destino.from(tabela).upsert(lote, { onConflict: "fonte,origem_id" });
    if (error) ignorados += lote.length;
    else gravados += lote.length;
  }
  return { gravados, ignorados };
}

/**
 * Singu_V2: a tabela `companies` real nao tem `name`/`phone`/`email`/`address`
 * (a baseline antiga tem; producao migrou para `razao_social`/`nome_fantasia`).
 * Os papeis vem das flags `is_customer`/`is_supplier`/`is_carrier`, nao das
 * tabelas `suppliers`/`carriers` — uma empresa pode ser as tres coisas.
 * `deleted_at` marca soft delete e o espelho so guarda o que esta vivo.
 */
async function sincronizarSingu(origem: Cliente, destino: Cliente): Promise<Resultado> {
  const empresas = await lerPaginado<Record<string, unknown>>(
    origem,
    "companies",
    "id, user_id, razao_social, nome_fantasia, cnpj, ramo_atividade, website, notes, tags_array, is_customer, is_supplier, is_carrier, status, updated_at",
    true
  );

  const sincronizadoEm = new Date().toISOString();
  const linhasEmpresa: Array<Record<string, unknown>> = [];
  let empresasIgnoradas = 0;

  for (const e of empresas) {
    const id = e.id as string | undefined;
    const razao = (e.razao_social as string) || (e.nome_fantasia as string) || "";
    if (!id || !razao.trim()) {
      empresasIgnoradas++;
      continue;
    }
    const papeis: string[] = [];
    if (e.is_customer) papeis.push("cliente");
    if (e.is_supplier) papeis.push("fornecedor");
    if (e.is_carrier) papeis.push("transportadora");
    // Empresa sem nenhuma flag ainda e um cadastro do Singu: espelha como cliente
    // para nao sumir da visao, mas mantem o papel marcado.
    if (papeis.length === 0) papeis.push("cliente");

    linhasEmpresa.push({
      fonte: "singu",
      origem_id: id,
      razao_social: razao.trim(),
      nome_fantasia: e.nome_fantasia ?? null,
      papeis,
      cnpj: e.cnpj ?? null,
      site: e.website ?? null,
      segmento: e.ramo_atividade ?? null,
      tags: e.tags_array ?? [],
      observacoes: e.notes ?? null,
      origem_user_id: e.user_id ?? null,
      metadata_json: { status: e.status ?? null },
      origem_atualizada_em: e.updated_at ?? null,
      sincronizado_em: sincronizadoEm,
      ativo: true,
    });
  }

  const gravEmpresas = await gravarEmLotes(destino, "empresas_espelho", linhasEmpresa);

  const contatos = await lerPaginado<Record<string, unknown>>(
    origem,
    "contacts",
    "id, company_id, first_name, last_name, full_name, role_title, role, email, phone, whatsapp, linkedin, birthday, notes, tags_array, updated_at",
    true
  );

  const linhasContato: Array<Record<string, unknown>> = [];
  let contatosIgnorados = 0;
  for (const c of contatos) {
    const id = c.id as string | undefined;
    if (!id || !c.company_id) {
      contatosIgnorados++;
      continue;
    }
    const nome =
      (c.full_name as string) || [c.first_name, c.last_name].filter(Boolean).join(" ").trim();
    linhasContato.push({
      fonte: "singu",
      origem_id: id,
      empresa_origem_id: c.company_id,
      nome: nome || null,
      sobrenome: c.last_name ?? null,
      cargo: c.role_title ?? null,
      papel: c.role ?? null,
      email: c.email ?? null,
      telefone: c.phone ?? null,
      whatsapp: c.whatsapp ?? null,
      linkedin: c.linkedin ?? null,
      aniversario: c.birthday ?? null,
      observacoes: c.notes ?? null,
      tags: c.tags_array ?? [],
      sincronizado_em: sincronizadoEm,
      ativo: true,
    });
  }

  const gravContatos = await gravarEmLotes(destino, "contatos_empresa_espelho", linhasContato);

  // Liga o contato ao espelho da empresa pela origem_id (FK para id).
  // Feito em SQL no destino: uma consulta, nao uma por contato.
  await destino.rpc("fn_vincular_contatos_espelho", { p_fonte: "singu" });

  const ignorados =
    empresasIgnoradas + contatosIgnorados + gravEmpresas.ignorados + gravContatos.ignorados;

  return {
    lidos: empresas.length + contatos.length,
    gravados: gravEmpresas.gravados + gravContatos.gravados,
    ignorados,
    detalhes: {
      empresas: gravEmpresas.gravados,
      contatos: gravContatos.gravados,
      contatos_sem_empresa: contatosIgnorados,
    },
  };
}

/** Departamento_Pessoal_V3: colaboradores com cargo e departamento resolvidos. */
async function sincronizarDepartamentoPessoal(
  origem: Cliente,
  destino: Cliente
): Promise<Resultado> {
  const { data: colaboradores, error } = await origem.from("vw_colaboradores_completo").select("*");
  if (error) throw new Error(`DP vw_colaboradores_completo: ${error.message}`);

  let gravados = 0;
  let ignorados = 0;
  for (const c of (colaboradores ?? []) as Array<Record<string, unknown>>) {
    const origemId = c.id as string | undefined;
    const nome = c.nome_completo as string | undefined;
    if (!origemId || !nome) {
      ignorados++;
      continue;
    }
    const { error: erro } = await destino.from("colaboradores_espelho").upsert(
      {
        origem_id: origemId,
        nome,
        email_corporativo: c.email,
        celular: c.telefone_celular,
        cpf_mascarado: mascararCpf(c.cpf as string | undefined),
        cargo: c.cargo,
        departamento: c.departamento,
        foto_url: c.foto_url,
        data_admissao: c.data_admissao,
        data_desligamento: c.data_desligamento,
        status: c.status,
        sincronizado_em: new Date().toISOString(),
        ativo: c.status !== "desligado",
      },
      { onConflict: "fonte,origem_id" }
    );
    if (erro) ignorados++;
    else gravados++;
  }

  return {
    lidos: colaboradores?.length ?? 0,
    gravados,
    ignorados,
    detalhes: { colaboradores: gravados },
  };
}

/** Promo_Gifts_V4: catalogo de produtos e tecnicas de personalizacao. */
async function sincronizarPromoGifts(origem: Cliente, destino: Cliente): Promise<Resultado> {
  // v_products_complete ja entrega categoria e materiais resolvidos pelo Promo
  // Gifts. A tabela products crua devolveria category_id (uuid) e materials
  // (JSONB array), obrigando o Sentinela a reimplementar a regra de negocio
  // deles — e a view e a mesma que o site do Promo usa.
  const { data: produtos, error } = await origem
    .from("v_products_complete")
    .select(
      "product_id, product_name, sku, category_name, materials_list, product_active, updated_at"
    )
    .range(0, 9999);
  if (error) throw new Error(`Promo Gifts v_products_complete: ${error.message}`);

  let produtosGravados = 0;
  for (const p of (produtos ?? []) as Array<Record<string, unknown>>) {
    if (!p.product_id) continue;
    const { error: erro } = await destino.from("produtos_espelho").upsert(
      {
        origem_id: p.product_id,
        sku: p.sku,
        nome: p.product_name,
        categoria: p.category_name,
        material: p.materials_list,
        ativo: p.product_active !== false,
        origem_atualizada_em: p.updated_at,
        sincronizado_em: new Date().toISOString(),
      },
      { onConflict: "fonte,origem_id" }
    );
    if (!erro) produtosGravados++;
  }

  const espelhoProdutoPorOrigem = new Map<string, string>();
  if (produtosGravados > 0) {
    const { data: espelhos } = await destino.from("produtos_espelho").select("id, origem_id");
    for (const e of (espelhos ?? []) as Array<{ id: string; origem_id: string }>) {
      espelhoProdutoPorOrigem.set(e.origem_id, e.id);
    }
  }

  // Como cada produto pode ser personalizado: posicao, area e tecnicas.
  // technique_list e max_colors sao TEXT[] no Promo (ex.: ["Transfer"]),
  // por isso viram texto no espelho — o Sentinela nao faz join nem parse.
  const { data: posicoes, error: erroPos } = await origem
    .from("product_print_positions")
    .select("id, product_id, location, area_label, technique_list, max_colors")
    .range(0, 4999);
  if (erroPos) throw new Error(`Promo Gifts product_print_positions: ${erroPos.message}`);

  let tecnicasGravadas = 0;
  for (const o of (posicoes ?? []) as Array<Record<string, unknown>>) {
    if (!o.id || !o.product_id) continue;
    const tecnicas = Array.isArray(o.technique_list)
      ? (o.technique_list as unknown[]).join(", ")
      : null;
    const cores = Array.isArray(o.max_colors) ? (o.max_colors as unknown[]).join(", ") : null;

    const { error: erro } = await destino.from("produto_tecnicas_espelho").upsert(
      {
        origem_id: o.id,
        produto_espelho_id: espelhoProdutoPorOrigem.get(o.product_id as string) ?? null,
        produto_origem_id: o.product_id,
        tecnica: tecnicas ?? "nao informada",
        max_cores: cores,
        local_aplicacao: o.location,
        area_maxima: o.area_label,
        sincronizado_em: new Date().toISOString(),
      },
      { onConflict: "fonte,origem_id" }
    );
    if (!erro) tecnicasGravadas++;
  }

  return {
    lidos: (produtos?.length ?? 0) + (posicoes?.length ?? 0),
    gravados: produtosGravados + tecnicasGravadas,
    ignorados: (produtos?.length ?? 0) - produtosGravados,
    detalhes: { produtos: produtosGravados, posicoes: tecnicasGravadas },
  };
}
