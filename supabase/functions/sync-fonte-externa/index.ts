import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, handleCors } from "../_shared/cors.ts";
import { requireCronOrServiceRole } from "../_shared/auth.ts";
import {
  FONTES_VALIDAS,
  cpfPlausivel,
  fonteValida,
  mascararCpf,
  nomeDasVariaveis,
  nomeDoContato,
  paraTexto,
  situacaoDoColaborador,
  type Fonte,
} from "./syncRules.ts";

/**
 * Forma minima do client que precisamos. Tipar como `SupabaseClient` de uma
 * versao fixa conflita com o tipo generico que cada edge function monta, e as
 * tabelas de espelho nascem nesta mesma migration (sem tipos gerados ainda).
 */
/** Resposta do PostgREST que usamos: `{ data, error }`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Retorno = { data?: any; error?: { code?: string; message?: string } | null };
/** Consulta ja encadeada (filtros/ordenacao/paginacao) antes de ser aguardada. */
type Filtro = PromiseLike<Retorno> & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  eq: (...args: any[]) => Filtro;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  is: (...args: any[]) => Filtro;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  gt: (...args: any[]) => Filtro;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  order: (...args: any[]) => Filtro;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  limit: (...args: any[]) => Filtro;
  maybeSingle: () => PromiseLike<Retorno>;
  single: () => PromiseLike<Retorno>;
};
type Cliente = {
  from: (tabela: string) => {
    select: (colunas?: string) => Filtro;
    insert: (valores: Record<string, unknown>) => {
      select: (colunas?: string) => { single: () => PromiseLike<Retorno> };
    };
    update: (valores: Record<string, unknown>) => Filtro;
    upsert: (
      valores: Record<string, unknown>[],
      opcoes?: { onConflict?: string; defaultToNull?: boolean }
    ) => PromiseLike<Retorno>;
  };
  rpc: (funcao: string, args?: Record<string, unknown>) => PromiseLike<Retorno>;
};

interface Resultado {
  lidos: number;
  gravados: number;
  ignorados: number;
  detalhes: Record<string, number>;
  /** Primeira mensagem de erro de escrita, quando algum lote falhou. */
  erro?: string | null;
}

/** Credenciais da fonte: URL e chave de servico do projeto de origem. */
function envDaFonte(fonte: Fonte): { url?: string; key?: string } {
  const nomes = nomeDasVariaveis(fonte);
  return { url: Deno.env.get(nomes.url), key: Deno.env.get(nomes.key) };
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export async function handleRequest(req: Request): Promise<Response> {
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
  if (!fonteValida(fonte)) {
    return json({ error: "fonte invalida", aceitas: FONTES_VALIDAS }, 400);
  }

  const destino = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  ) as unknown as Cliente;

  let run: { id: string } | null;
  try {
    run = await abrirExecucao(destino, fonte);
  } catch {
    return json({ error: "ledger_open_failed" }, 500);
  }
  if (!run) {
    // Ja existe execucao em andamento desta fonte: nao grava nada e nao conta
    // como falha (a outra execucao e que registra o resultado).
    return json({ error: "sincronizacao em andamento", fonte }, 409);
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
    const origem = createClient(url, key) as unknown as Cliente;
    const resultado = await sincronizar(fonte, origem, destino);

    await destino
      .from("fonte_sync_runs")
      .update({
        // Descartar por design (empresa sem razao social, contato sem empresa) nao e
        // falha: so vira "parcial" quando algum lote foi rejeitado ou houve erro.
        status:
          resultado.erro || (resultado.detalhes.lotes_falhos ?? 0) > 0 ? "parcial" : "sucesso",
        finalizado_em: new Date().toISOString(),
        registros_lidos: resultado.lidos,
        registros_gravados: resultado.gravados,
        registros_ignorados: resultado.ignorados,
        watermark: new Date().toISOString(),
        detalhes: resultado.detalhes,
        erro: resultado.erro ?? null,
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
}

// `serve` fora do caminho dos testes: o behavior_test importa o modulo para
// exercitar `handleRequest` e nao pode abrir porta nenhuma.
if (!(globalThis as Record<string, unknown>).__syncFonteExternaSemServir) {
  serve(handleRequest);
}

/**
 * Abre a execucao no ledger e devolve a linha, ou `null` quando outra execucao
 * da mesma fonte ainda esta `em_andamento`.
 *
 * O indice unico parcial `fonte_sync_runs_uma_em_andamento` (migration
 * 20270102140000) recusa uma segunda linha `em_andamento` para a mesma fonte
 * com `23505` (unique_violation), mesmo que as duas chamadas cheguem no mesmo
 * instante: quem perde a corrida recebe `null` e responde 409 sem gravar nada.
 */
async function abrirExecucao(destino: Cliente, fonte: Fonte): Promise<{ id: string } | null> {
  const { data, error } = await destino
    .from("fonte_sync_runs")
    .insert({ fonte, entidade: "execucao", status: "em_andamento" })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") return null;
    throw new Error(`ledger_open_failed: ${String(error.code ?? "erro")}`);
  }
  return (data as { id: string } | null) ?? null;
}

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

/**
 * Le uma tabela da fonte inteira, em paginas de PAGINA_FONTE.
 *
 * `ordenarPor` e obrigatorio: paginar por OFFSET sem ORDER BY e indefinido no
 * Postgres (a mesma linha pode vir duas vezes ou nunca), e pular 57 mil linhas
 * com OFFSET profundo derrubava o PostgREST da fonte. Aqui a pagina seguinte e
 * buscada por keyset (`> ultimo valor`), entao cada pagina e um index scan de
 * PAGINA_FONTE linhas, independente do tamanho da tabela.
 */
async function lerPaginado<T>(
  origem: Cliente,
  tabela: string,
  colunas: string,
  ordenarPor: string,
  soAtivos = false
): Promise<T[]> {
  const acumulado: T[] = [];
  let ultimo: string | null = null;
  for (;;) {
    let consulta = origem
      .from(tabela)
      .select(colunas)
      .order(ordenarPor, { ascending: true })
      .limit(PAGINA_FONTE);
    // As duas tabelas do Singu usam soft delete (`deleted_at`).
    if (soAtivos) consulta = consulta.is("deleted_at", null);
    if (ultimo !== null) consulta = consulta.gt(ordenarPor, ultimo);
    const { data, error } = await consulta;
    if (error) throw new Error(`${tabela}: ${error.message}`);
    const pagina = (data ?? []) as T[];
    acumulado.push(...pagina);
    if (pagina.length < PAGINA_FONTE) break;
    const proximo = (pagina[pagina.length - 1] as Record<string, unknown>)[ordenarPor];
    // Chave de ordenacao nao textual (ou sem progresso) encerra em vez de repetir.
    if (typeof proximo !== "string" || proximo === ultimo) break;
    ultimo = proximo;
  }
  return acumulado;
}

/**
 * Grava um array em lotes de LOTE_ESCRITA. Devolve quantas linhas passaram.
 *
 * O erro do `upsert` NAO pode ser engolido: um lote inteiro de 500 linhas cai
 * por causa de uma unica linha invalida (foi assim que 10.238 contatos do Singu
 * sumiram sem nenhum log). A primeira mensagem de erro vai para `erro`, que a
 * execucao grava em `fonte_sync_runs`, e cada falha vai para o console.
 */
async function gravarEmLotes(
  destino: Cliente,
  tabela: string,
  linhas: Array<Record<string, unknown>>
): Promise<{ gravados: number; ignorados: number; erro: string | null; lotesFalhos: number }> {
  let gravados = 0;
  let ignorados = 0;
  let erro: string | null = null;
  let lotesFalhos = 0;
  for (let i = 0; i < linhas.length; i += LOTE_ESCRITA) {
    const lote: Record<string, unknown>[] = linhas.slice(i, i + LOTE_ESCRITA);
    const { error } = await destino.from(tabela).upsert(lote, { onConflict: "fonte,origem_id" });
    if (error) {
      ignorados += lote.length;
      lotesFalhos += 1;
      erro ??= `${tabela}: ${error.message}`;
      console.error(
        `upsert em ${tabela} falhou (lote ${i / LOTE_ESCRITA}, ${lote.length} linhas): ${error.message}`
      );
    } else gravados += lote.length;
  }
  return { gravados, ignorados, erro, lotesFalhos };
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
    "id",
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
    "id",
    true
  );

  const linhasContato: Array<Record<string, unknown>> = [];
  let contatosIgnorados = 0;
  for (const c of contatos) {
    const id = c.id as string | undefined;
    const nome = nomeDoContato(c);
    // Contato sem nome nao tem como aparecer em tela nenhuma. Contato sem
    // empresa continua valendo: 14.867 dos 25.105 contatos do Singu (59%) sao
    // pessoas criadas pelo CRM ou por conversa de WhatsApp, sem vinculo de
    // empresa, e descarta-las apagava quase 60% da base de relacionamento.
    if (!id || !nome) {
      contatosIgnorados++;
      continue;
    }
    linhasContato.push({
      fonte: "singu",
      origem_id: id,
      empresa_origem_id: (c.company_id as string | null) ?? null,
      nome,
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
      lotes_falhos: gravEmpresas.lotesFalhos + gravContatos.lotesFalhos,
    },
    erro: gravEmpresas.erro ?? gravContatos.erro,
  };
}

/** Departamento_Pessoal_V3: colaboradores com cargo e departamento resolvidos. */
async function sincronizarDepartamentoPessoal(
  origem: Cliente,
  destino: Cliente
): Promise<Resultado> {
  // Paginado como as outras fontes: o Supabase corta a resposta em 1.000 linhas
  // e a view nao tem `deleted_at` para filtrar. Sem isso, a partir do 1.001o
  // colaborador o resto do DP sumiria do espelho sem nenhum erro. Ordena por
  // `id` (unico): pela chave nao-unica `nome_completo` o `gt` da pagina seguinte
  // pularia nomes repetidos na fronteira.
  const colaboradores = await lerPaginado<Record<string, unknown>>(
    origem,
    "vw_colaboradores_completo",
    "*",
    "id"
  );

  // A view tem 11 colunas: nao existe telefone, foto nem data de desligamento.
  // Cargo e departamento chegam como cargo_nome e departamento_nome.
  const sincronizadoEm = new Date().toISOString();
  const linhas: Array<Record<string, unknown>> = [];
  let ignorados = 0;
  for (const c of colaboradores) {
    const origemId = c.id as string | undefined;
    const nome = c.nome_completo as string | undefined;
    if (!origemId || !nome) {
      ignorados++;
      continue;
    }
    linhas.push({
      fonte: "departamento_pessoal",
      origem_id: origemId,
      nome,
      email_corporativo: c.email_corporativo ?? null,
      cpf_mascarado: cpfPlausivel(c.cpf as string | undefined)
        ? mascararCpf(c.cpf as string | undefined)
        : null,
      cargo: c.cargo_nome ?? null,
      departamento: c.departamento_nome ?? null,
      data_admissao: c.data_admissao ?? null,
      status: c.status ?? null,
      sincronizado_em: sincronizadoEm,
      ativo: c.status !== "desligado",
    });
  }
  const escrita = await gravarEmLotes(destino, "colaboradores_espelho", linhas);

  // Liga o DP a tabela de funcionarios do Sentinela (`employees`) pelo
  // `origem_id`. O desligamento no DP vira status "inactive"; quem nao aparece
  // na origem nao e tocado (ausencia nao desliga nem apaga) e o vinculo do
  // agente (E302) nao e alterado aqui.
  const funcionarios = await ligarFuncionarios(destino, linhas);

  return {
    lidos: colaboradores.length,
    gravados: escrita.gravados,
    ignorados: ignorados + escrita.ignorados + funcionarios.ignorados,
    detalhes: {
      colaboradores: escrita.gravados,
      origem_vazia: colaboradores.length === 0 ? 1 : 0,
      funcionarios: funcionarios.gravados,
      funcionarios_desligados: funcionarios.desligados,
      funcionarios_ignorados: funcionarios.ignorados,
      lotes_falhos: escrita.lotesFalhos + funcionarios.lotesFalhos,
    },
    erro: escrita.erro ?? funcionarios.erro,
  };
}

/**
 * Grava em `employees` os colaboradores do DP, casando por `origem_id`.
 *
 * So os campos que o DP e dono: nome, e-mail, cargo, departamento, admissao e
 * situacao. Telefone, `notes`, `team_id`, `company_id` e o vinculo com o agente
 * sao do Sentinela e ficam como estao no update. Colaborador que sumiu da
 * origem continua no destino (nada e apagado).
 */
async function ligarFuncionarios(
  destino: Cliente,
  colaboradores: Array<Record<string, unknown>>
): Promise<{
  gravados: number;
  desligados: number;
  ignorados: number;
  erro: string | null;
  lotesFalhos: number;
}> {
  const linhas: Array<Record<string, unknown>> = [];
  let desligados = 0;
  for (const d of colaboradores) {
    const origemId = d.origem_id as string | undefined;
    if (!origemId) continue;
    const situacao = situacaoDoColaborador(d.status);
    if (situacao === "inactive") desligados++;
    linhas.push({
      origem_id: origemId,
      name: d.nome,
      email: d.email_corporativo ?? null,
      position: d.cargo ?? null,
      department: d.departamento ?? null,
      hire_date: d.data_admissao ?? null,
      status: situacao,
    });
  }

  const escrita = await gravarFuncionarios(destino, linhas);
  return {
    gravados: escrita.gravados,
    desligados,
    ignorados: escrita.ignorados,
    erro: escrita.erro,
    lotesFalhos: escrita.lotesFalhos,
  };
}

/**
 * Upsert em `employees` por `origem_id`, em lotes.
 *
 * `ignoreDuplicates: false` faz o update; `defaultToNull: false` mantem o valor
 * atual das colunas que nao vieram no lote (o PostgREST zera coluna ausente no
 * upsert por padrao). Linha sem `origem_id` e recusada antes daqui.
 */
async function gravarFuncionarios(
  destino: Cliente,
  linhas: Array<Record<string, unknown>>
): Promise<{ gravados: number; ignorados: number; erro: string | null; lotesFalhos: number }> {
  let gravados = 0;
  let ignorados = 0;
  let erro: string | null = null;
  let lotesFalhos = 0;
  for (let i = 0; i < linhas.length; i += LOTE_ESCRITA) {
    const lote: Record<string, unknown>[] = linhas.slice(i, i + LOTE_ESCRITA);
    const { error } = await destino
      .from("employees")
      .upsert(lote, { onConflict: "origem_id", defaultToNull: false });
    if (error) {
      ignorados += lote.length;
      lotesFalhos += 1;
      erro ??= `employees: ${error.message}`;
      // Sem nome nem documento no log: so a quantidade do lote.
      console.error(`upsert em employees falhou (lote ${i / LOTE_ESCRITA}, ${lote.length} linhas)`);
    } else gravados += lote.length;
  }
  return { gravados, ignorados, erro, lotesFalhos };
}

/** Promo_Gifts_V4: catalogo de produtos e tecnicas de personalizacao. */
async function sincronizarPromoGifts(origem: Cliente, destino: Cliente): Promise<Resultado> {
  // v_products_complete ja entrega categoria e materiais resolvidos pelo Promo
  // Gifts. A tabela products crua devolveria category_id (uuid) e materials
  // (JSONB array), obrigando o Sentinela a reimplementar a regra de negocio
  // deles — e a view e a mesma que o site do Promo usa.
  const produtos = await lerPaginado<Record<string, unknown>>(
    origem,
    "v_products_complete",
    "product_id, product_name, sku, category_name, materials_list, product_active, updated_at",
    "product_id"
  );

  const sincronizadoEm = new Date().toISOString();
  const linhasProduto: Array<Record<string, unknown>> = [];
  let produtosIgnorados = 0;
  for (const p of produtos) {
    if (!p.product_id) {
      produtosIgnorados++;
      continue;
    }
    linhasProduto.push({
      fonte: "promo_gifts",
      origem_id: p.product_id,
      sku: p.sku ?? null,
      nome: p.product_name ?? null,
      categoria: p.category_name ?? null,
      material: p.materials_list ?? null,
      ativo: p.product_active !== false,
      origem_atualizada_em: p.updated_at ?? null,
      sincronizado_em: sincronizadoEm,
    });
  }
  const gravProdutos = await gravarEmLotes(destino, "produtos_espelho", linhasProduto);

  // Como cada produto pode ser personalizado: posicao, area e tecnicas.
  // technique_list e max_colors sao TEXT[] no Promo (ex.: ["Transfer"]),
  // por isso viram texto no espelho — o Sentinela nao faz join nem parse.
  const posicoes = await lerPaginado<Record<string, unknown>>(
    origem,
    "product_print_positions",
    "id, product_id, location, area_label, technique_list, max_colors",
    "id"
  );

  const linhasTecnica: Array<Record<string, unknown>> = [];
  let posicoesIgnoradas = 0;
  for (const o of posicoes) {
    if (!o.id || !o.product_id) {
      posicoesIgnoradas++;
      continue;
    }
    linhasTecnica.push({
      fonte: "promo_gifts",
      origem_id: o.id,
      produto_origem_id: o.product_id,
      tecnica: paraTexto(o.technique_list) ?? "nao informada",
      max_cores: paraTexto(o.max_colors),
      local_aplicacao: o.location ?? null,
      area_maxima: o.area_label ?? null,
      sincronizado_em: sincronizadoEm,
    });
  }
  const gravTecnicas = await gravarEmLotes(destino, "produto_tecnicas_espelho", linhasTecnica);

  // Resolve a FK produto_tecnicas_espelho -> produtos_espelho em lote.
  await destino.rpc("fn_vincular_tecnicas_espelho", { p_fonte: "promo_gifts" });

  return {
    lidos: produtos.length + posicoes.length,
    gravados: gravProdutos.gravados + gravTecnicas.gravados,
    ignorados:
      produtosIgnorados + posicoesIgnoradas + gravProdutos.ignorados + gravTecnicas.ignorados,
    detalhes: {
      produtos: gravProdutos.gravados,
      posicoes: gravTecnicas.gravados,
      lotes_falhos: gravProdutos.lotesFalhos + gravTecnicas.lotesFalhos,
    },
    erro: gravProdutos.erro ?? gravTecnicas.erro,
  };
}
