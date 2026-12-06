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

/** Singu_V2: companies + suppliers/carriers definem o papel da empresa. */
async function sincronizarSingu(origem: Cliente, destino: Cliente): Promise<Resultado> {
  const { data: empresas, error } = await origem
    .from("companies")
    .select(
      "id, user_id, name, industry, website, phone, email, address, city, state, notes, tags, updated_at"
    );
  if (error) throw new Error(`Singu companies: ${error.message}`);

  const { data: fornecedores } = await origem.from("suppliers").select("company_id");
  const { data: transportadoras } = await origem.from("carriers").select("company_id");

  const idsFornecedor = new Set(
    ((fornecedores ?? []) as Array<{ company_id: string }>).map((r) => r.company_id)
  );
  const idsTransportadora = new Set(
    ((transportadoras ?? []) as Array<{ company_id: string }>).map((r) => r.company_id)
  );

  let empresasGravadas = 0;
  const idsEspelhoEmpresa = new Set<string>();
  for (const e of (empresas ?? []) as Array<Record<string, unknown>>) {
    const id = e.id as string;
    const papeis: string[] = ["cliente"];
    if (idsFornecedor.has(id)) papeis.push("fornecedor");
    if (idsTransportadora.has(id)) papeis.push("transportadora");

    const { error: erroEmpresa } = await destino.rpc("fn_espelhar_empresa", {
      p_origem_id: id,
      p_razao_social: e.name,
      p_papeis: papeis,
      p_payload: {
        email: e.email,
        telefone: e.phone,
        site: e.website,
        endereco: e.address,
        cidade: e.city,
        uf: e.state,
        segmento: e.industry,
        tags: e.tags ?? [],
        observacoes: e.notes,
        metadata: { user_id: e.user_id },
      },
      p_origem_atualizada_em: e.updated_at,
    });
    if (!erroEmpresa) {
      empresasGravadas++;
      idsEspelhoEmpresa.add(id);
    }
  }

  const espelhoPorOrigem = new Map<string, string>();
  if (idsEspelhoEmpresa.size > 0) {
    const { data: espelhos } = await destino
      .from("empresas_espelho")
      .select("id, origem_id")
      .in("origem_id", [...idsEspelhoEmpresa]);
    for (const e of (espelhos ?? []) as Array<{ id: string; origem_id: string }>) {
      espelhoPorOrigem.set(e.origem_id, e.id);
    }
  }

  const { data: contatos } = await origem
    .from("contacts")
    .select(
      "id, company_id, first_name, last_name, role_title, role, email, phone, whatsapp, linkedin, birthday, notes, tags"
    );

  let contatosGravados = 0;
  for (const c of (contatos ?? []) as Array<Record<string, unknown>>) {
    if (!c.company_id) continue;
    const { error: erroContato } = await destino.from("contatos_empresa_espelho").upsert(
      {
        origem_id: c.id,
        empresa_espelho_id: espelhoPorOrigem.get(c.company_id as string) ?? null,
        empresa_origem_id: c.company_id,
        nome: c.first_name,
        sobrenome: c.last_name,
        cargo: c.role_title,
        papel: c.role,
        email: c.email,
        telefone: c.phone,
        whatsapp: c.whatsapp,
        linkedin: c.linkedin,
        aniversario: c.birthday,
        observacoes: c.notes,
        tags: c.tags ?? [],
        sincronizado_em: new Date().toISOString(),
        ativo: true,
      },
      { onConflict: "fonte,origem_id" }
    );
    if (!erroContato) contatosGravados++;
  }

  return {
    lidos: (empresas?.length ?? 0) + (contatos?.length ?? 0),
    gravados: empresasGravadas + contatosGravados,
    ignorados: 0,
    detalhes: { empresas: empresasGravadas, contatos: contatosGravados },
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
  const { data: produtos, error } = await origem
    .from("products")
    .select(
      "id, sku, name, description, category_id, materials, primary_image_url, is_active, updated_at"
    );
  if (error) throw new Error(`Promo Gifts products: ${error.message}`);

  const { data: categorias } = await origem.from("categories").select("id, name");
  const nomeCategoria = new Map(
    ((categorias ?? []) as Array<{ id: string; name: string }>).map((c) => [c.id, c.name])
  );

  let produtosGravados = 0;
  const idsEspelhoProduto = new Set<string>();
  for (const p of (produtos ?? []) as Array<Record<string, unknown>>) {
    const materiais = Array.isArray(p.materials) ? (p.materials as string[]).join(", ") : null;

    const { error: erro } = await destino.from("produtos_espelho").upsert(
      {
        origem_id: p.id,
        sku: p.sku,
        nome: p.name,
        categoria: nomeCategoria.get(p.category_id as string) ?? null,
        descricao: p.description,
        material: materiais,
        imagem_url: p.primary_image_url,
        ativo: p.is_active !== false,
        origem_atualizada_em: p.updated_at,
        sincronizado_em: new Date().toISOString(),
      },
      { onConflict: "fonte,origem_id" }
    );
    if (!erro) {
      produtosGravados++;
      idsEspelhoProduto.add(p.id as string);
    }
  }

  const espelhoProdutoPorOrigem = new Map<string, string>();
  if (idsEspelhoProduto.size > 0) {
    const { data: espelhos } = await destino
      .from("produtos_espelho")
      .select("id, origem_id")
      .in("origem_id", [...idsEspelhoProduto]);
    for (const e of (espelhos ?? []) as Array<{ id: string; origem_id: string }>) {
      espelhoProdutoPorOrigem.set(e.origem_id, e.id);
    }
  }

  const { data: opcoes } = await origem
    .from("product_personalization_options")
    .select(
      "id, product_id, technique_id, min_quantity, max_print_area, available_positions, production_days, is_available"
    );

  const { data: tecnicas } = await origem.from("personalization_techniques").select("id, name");
  const nomeTecnica = new Map(
    ((tecnicas ?? []) as Array<{ id: string; name: string }>).map((t) => [t.id, t.name])
  );

  let tecnicasGravadas = 0;
  for (const o of (opcoes ?? []) as Array<Record<string, unknown>>) {
    if (!o.id || !o.product_id) continue;

    const posicoes = Array.isArray(o.available_positions)
      ? (o.available_positions as unknown[]).join(", ")
      : null;
    const areaMaxima =
      o.max_print_area && typeof o.max_print_area === "object"
        ? JSON.stringify(o.max_print_area)
        : null;

    const { error: erro } = await destino.from("produto_tecnicas_espelho").upsert(
      {
        origem_id: o.id,
        produto_espelho_id: espelhoProdutoPorOrigem.get(o.product_id as string) ?? null,
        produto_origem_id: o.product_id,
        tecnica: nomeTecnica.get(o.technique_id as string) ?? "nao informada",
        local_aplicacao: posicoes,
        area_maxima: areaMaxima,
        prazo_dias: o.production_days,
        quantidade_minima: o.min_quantity,
        sincronizado_em: new Date().toISOString(),
      },
      { onConflict: "fonte,origem_id" }
    );
    if (!erro) tecnicasGravadas++;
  }

  return {
    lidos: (produtos?.length ?? 0) + (opcoes?.length ?? 0),
    gravados: produtosGravados + tecnicasGravadas,
    ignorados: 0,
    detalhes: { produtos: produtosGravados, tecnicas: tecnicasGravadas },
  };
}
