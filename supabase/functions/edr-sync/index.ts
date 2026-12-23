// edr-sync — ponte entre o Sentinela e o console de endpoint da empresa.
//
// Tres modos:
//   importar — puxa deteccoes do console, normaliza, correlaciona com
//              security_violations e grava em edr_deteccoes;
//   acionar  — pede ao console isolamento/liberacao/varredura de um host,
//              com trilha em edr_acoes;
//   testar   — valida endpoint e credencial sem gravar nada.
//
// Chamador: admin do painel (JWT) ou cron (service_role). Nunca anonimo.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { callerCompanyId, requireUserOrServiceRole } from "../_shared/auth.ts";
import { corsHeaders } from "../_shared/cors.ts";
import {
  correlacionarDeteccao,
  ehAcaoValida,
  montarPedidoAcao,
  normalizarSeveridade,
  severidadeDoCaso,
  type EdrAcao,
  type EdrDeteccao,
  type EdrFornecedor,
  type ViolacaoParaCorrelacionar,
} from "../_shared/edr.ts";
import {
  acaoPermitida,
  consoleSuspeito,
  ehModoValido,
  janelaImportacao,
  lerDeteccao,
  proximoPausadoEm,
  separarImportaveis,
  validarEndpoint,
} from "./edrRules.ts";

const BodySchema = z.object({
  modo: z.string(),
  console_id: z.string().uuid(),
  dias: z.number().int().optional(),
  acao: z.string().optional(),
  hostname: z.string().optional(),
  host_id: z.string().optional().nullable(),
  motivo: z.string().max(500).optional(),
});

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

interface Console {
  id: string;
  company_id: string;
  fornecedor: EdrFornecedor;
  endpoint: string;
  credenciais_cifradas: string | null;
  config: Record<string, unknown>;
  permite_isolamento: boolean;
  ativo: boolean;
  pausado_ate: string | null;
  falhas_consecutivas: number;
  dias_retroativos: number;
}

// A edge nunca devolve a credencial cifrada ao cliente; aqui ela precisa ler
// para falar com o console, entao a leitura e service_role e fica local.
async function carregarConsole(
  admin: SupabaseClient,
  id: string,
  companyId: string | null
): Promise<Console | null> {
  const { data } = await admin
    .from("edr_consoles")
    .select(
      "id, company_id, fornecedor, endpoint, credenciais_cifradas, config, permite_isolamento, ativo, pausado_ate, falhas_consecutivas, dias_retroativos"
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  // service_role enxerga tudo: o recorte por empresa tem que ser explicito.
  if (companyId && (data as Console).company_id !== companyId) return null;
  return data as Console;
}

function credencialDoConsole(c: Console): string | null {
  // credenciais_cifradas guarda o blob; o formato simples (texto) e aceito
  // porque a cifragem em repouso ja e do Postgres. Se vier JSON com campo
  // `token`, usa ele.
  const bruto = c.credenciais_cifradas;
  if (!bruto) return null;
  try {
    const parsed = JSON.parse(bruto) as Record<string, unknown>;
    const t = parsed.token ?? parsed.api_token ?? parsed.secret;
    if (typeof t === "string" && t.length > 0) return t;
  } catch {
    // Nao e JSON: e o token em texto.
  }
  return bruto;
}

async function chamarConsole(
  c: Console,
  caminho: string,
  init: RequestInit = {},
  timeoutMs = 15000
): Promise<{ ok: boolean; status: number; corpo: unknown; erro: string | null }> {
  const token = credencialDoConsole(c);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(`${c.endpoint}${caminho}`, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers as Record<string, string> | undefined),
      },
    });
    const texto = await resp.text();
    let corpo: unknown = texto;
    try {
      corpo = JSON.parse(texto);
    } catch {
      // Console devolveu HTML (proxy, erro de gateway): mantem como texto.
    }
    return {
      ok: resp.ok,
      status: resp.status,
      corpo,
      erro: resp.ok ? null : `http_${resp.status}`,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, status: 0, corpo: null, erro: controller.signal.aborted ? "timeout" : msg };
  } finally {
    clearTimeout(timer);
  }
}

// Cada console tem seu caminho de listagem de deteccoes. Sem este mapa a
// importacao nao sabe onde bater.
function caminhoDeteccoes(c: Console, de: string, ate: string): string {
  const cfg = c.config ?? {};
  const filtro = encodeURIComponent(`created:>='${de}' created:<='${ate}'`);
  switch (c.fornecedor) {
    case "crowdstrike":
      return `/detects/queries/detect/v1?filter=${filtro}&limit=500`;
    case "sentinelone": {
      const tenant = typeof cfg.tenant === "string" ? cfg.tenant : "";
      return `/web/api/v2.1/${tenant ? `accounts/${tenant}/` : ""}threats?createdAt__gte=${encodeURIComponent(de)}&createdAt__lte=${encodeURIComponent(ate)}&limit=500`;
    }
    case "defender": {
      const filtroD = encodeURIComponent(`createdDateTime ge ${de} and createdDateTime le ${ate}`);
      return `/security/alerts_v2?$filter=${filtroD}&$top=500`;
    }
  }
}

// Extrai a lista de deteccoes do envelope, que muda por fornecedor.
function linhasDoCorpo(fornecedor: EdrFornecedor, corpo: unknown): Array<Record<string, unknown>> {
  if (!corpo || typeof corpo !== "object") return [];
  const obj = corpo as Record<string, unknown>;
  const candidatos: unknown[] = [];
  if (fornecedor === "crowdstrike") {
    const res = (obj.resources ?? []) as unknown;
    if (Array.isArray(res)) candidatos.push(...res);
  } else {
    for (const chave of ["data", "value", "alerts", "items"]) {
      const v = obj[chave];
      if (Array.isArray(v)) candidatos.push(...v);
      else if (v && typeof v === "object" && Array.isArray((v as Record<string, unknown>).alerts)) {
        candidatos.push(...((v as Record<string, unknown>).alerts as unknown[]));
      }
    }
  }
  return candidatos.filter((x): x is Record<string, unknown> => !!x && typeof x === "object");
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  try {
    const ctx = await requireUserOrServiceRole(req);
    const companyId = await callerCompanyId(admin, ctx);

    const parsed = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success)
      return json({ error: "validation_failed", details: parsed.error.flatten() }, 400);
    const body = parsed.data;

    if (!ehModoValido(body.modo)) return json({ error: "modo_invalido" }, 400);

    const console_ = await carregarConsole(admin, body.console_id, companyId);
    if (!console_) return json({ error: "console_nao_encontrado" }, 404);
    if (!console_.ativo) return json({ error: "console_inativo" }, 409);

    if (body.modo !== "testar" && consoleSuspeito(console_.pausado_ate)) {
      return json({ error: "console_pausado", pausado_ate: console_.pausado_ate }, 409);
    }

    const ep = validarEndpoint(console_.endpoint);
    if (!ep.ok) return json({ error: ep.motivo }, 400);

    // ---- testar ---------------------------------------------------------
    if (body.modo === "testar") {
      const r = await chamarConsole(
        console_,
        caminhoDeteccoes(console_, janelaImportacao(1).de, janelaImportacao(1).ate),
        {},
        10000
      );
      await admin
        .from("edr_consoles")
        .update({
          ultimo_sucesso_em: r.ok ? new Date().toISOString() : null,
          ultimo_erro: r.erro,
          ultimo_erro_em: r.ok ? null : new Date().toISOString(),
          falhas_consecutivas: r.ok ? 0 : console_.falhas_consecutivas + 1,
          atualizado_em: new Date().toISOString(),
        })
        .eq("id", console_.id);
      return json({ ok: r.ok, status: r.status, erro: r.erro }, r.ok ? 200 : 502);
    }

    // ---- acionar --------------------------------------------------------
    if (body.modo === "acionar") {
      if (!ehAcaoValida(body.acao)) return json({ error: "acao_invalida" }, 400);
      const acao = body.acao as EdrAcao;
      const permitida = acaoPermitida(acao, console_.permite_isolamento);
      if (!permitida.ok) return json({ error: permitida.motivo }, 409);

      let pedido;
      try {
        pedido = montarPedidoAcao({
          fornecedor: console_.fornecedor,
          acao,
          host_id: body.host_id ?? null,
          hostname: body.hostname ?? "",
          motivo: body.motivo,
          autor: ctx.user?.email ?? "cron",
        });
      } catch {
        return json({ error: "hostname_obrigatorio" }, 400);
      }

      const { data: registro, error: erroRegistro } = await admin
        .from("edr_acoes")
        .insert({
          company_id: console_.company_id,
          console_id: console_.id,
          fornecedor: console_.fornecedor,
          acao,
          hostname: pedido.hostname,
          host_id: pedido.host_id,
          motivo: body.motivo ?? null,
          solicitada_por: ctx.user?.id ?? null,
          status: "pendente",
        })
        .select("id")
        .single();
      if (erroRegistro || !registro)
        return json({ error: "falha_registrar_acao", detalhe: erroRegistro?.message }, 500);

      const alvo = pedido.host_id ?? pedido.hostname;
      const caminho = caminhoAcao(console_.fornecedor, acao, alvo);
      const r = await chamarConsole(console_, caminho, {
        method: "POST",
        body: JSON.stringify({ comment: pedido.comentario }),
      });

      await admin
        .from("edr_acoes")
        .update({
          status: r.ok ? "enviada" : "falhou",
          erro: r.erro,
          respondida_em: new Date().toISOString(),
        })
        .eq("id", registro.id);

      return json(
        { ok: r.ok, acao_id: registro.id, status: r.status, erro: r.erro },
        r.ok ? 200 : 502
      );
    }

    // ---- importar -------------------------------------------------------
    const janela = janelaImportacao(body.dias ?? console_.dias_retroativos);
    const r = await chamarConsole(
      console_,
      caminhoDeteccoes(console_, janela.de, janela.ate),
      {},
      25000
    );

    if (!r.ok) {
      const falhas = console_.falhas_consecutivas + 1;
      await admin
        .from("edr_consoles")
        .update({
          falhas_consecutivas: falhas,
          ultimo_erro: r.erro,
          ultimo_erro_em: new Date().toISOString(),
          pausado_ate: proximoPausadoEm(falhas),
          atualizado_em: new Date().toISOString(),
        })
        .eq("id", console_.id);
      return json({ error: "console_indisponivel", erro: r.erro, status: r.status }, 502);
    }

    const linhas = linhasDoCorpo(console_.fornecedor, r.corpo);
    const { validas, descartadas } = separarImportaveis(
      linhas.map((l) => lerDeteccao(console_.fornecedor, l))
    );

    // Violacoes do periodo, uma vez so: correlacionar alerta a alerta faria
    // N consultas.
    const { data: violacoesData } = await admin.rpc("edr_violacoes_correlacionaveis", {
      p_company_id: console_.company_id,
      p_de: janela.de,
      p_ate: janela.ate,
    });
    const violacoes = (violacoesData ?? []) as ViolacaoParaCorrelacionar[];

    let correlacionadas = 0;
    const registros = validas.map((v) => {
      const deteccao: EdrDeteccao = {
        id_externo: v.id_externo,
        fornecedor: console_.fornecedor,
        hostname: v.hostname!,
        host_id: v.host_id,
        severidade: normalizarSeveridade(console_.fornecedor, v.severidade_bruta),
        titulo: v.titulo,
        tecnica_mitre: v.tecnica_mitre,
        ip_origem: v.ip_origem,
        ip_destino: v.ip_destino,
        ocorrida_em: v.ocorrida_em,
        bruto: v.bruto,
      };
      const correlacao = correlacionarDeteccao(deteccao, violacoes);
      if (correlacao.motivo !== "nenhuma") correlacionadas++;
      return {
        company_id: console_.company_id,
        console_id: console_.id,
        fornecedor: console_.fornecedor,
        id_externo: v.id_externo,
        hostname: deteccao.hostname.toLowerCase().split(".")[0].slice(0, 128),
        host_id: v.host_id,
        severidade: deteccao.severidade,
        titulo: v.titulo.slice(0, 500),
        tecnica_mitre: v.tecnica_mitre,
        ip_origem: v.ip_origem,
        ip_destino: v.ip_destino,
        ocorrida_em: v.ocorrida_em,
        correlacionada: correlacao.motivo !== "nenhuma",
        violacao_ids: correlacao.violacao_ids,
        motivo_correlacao: correlacao.motivo,
        severidade_caso: severidadeDoCaso(correlacao),
        bruto: v.bruto,
      };
    });

    let gravadas = 0;
    for (let i = 0; i < registros.length; i += 100) {
      const lote = registros.slice(i, i + 100);
      const { error } = await admin.from("edr_deteccoes").upsert(lote, {
        onConflict: "company_id,fornecedor,id_externo",
      });
      if (error) {
        // Primeiro lote que falha interrompe: continuar esconderia o erro.
        await admin
          .from("edr_consoles")
          .update({
            ultimo_erro: `gravacao: ${error.message}`,
            ultimo_erro_em: new Date().toISOString(),
          })
          .eq("id", console_.id);
        return json({ error: "falha_gravar_deteccoes", detalhe: error.message, gravadas }, 500);
      }
      gravadas += lote.length;
    }

    await admin
      .from("edr_consoles")
      .update({
        falhas_consecutivas: 0,
        ultimo_sucesso_em: new Date().toISOString(),
        ultimo_erro: null,
        ultimo_erro_em: null,
        pausado_ate: null,
        atualizado_em: new Date().toISOString(),
      })
      .eq("id", console_.id);

    return json({
      ok: true,
      recebidas: linhas.length,
      gravadas,
      descartadas,
      correlacionadas,
      janela,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const status = /authorization|token/i.test(msg) ? 401 : 500;
    return json({ error: msg }, status);
  }
});

// Caminho de acao por console. Isolamento de host e o verbo mais sensivel:
// cada produto chama de um jeito.
function caminhoAcao(fornecedor: EdrFornecedor, acao: EdrAcao, alvo: string): string {
  if (fornecedor === "crowdstrike") {
    switch (acao) {
      case "isolar_host":
        return "/devices/entities/devices-actions/v2?action_name=contain";
      case "liberar_host":
        return "/devices/entities/devices-actions/v2?action_name=lift_containment";
      case "coletar_triagem":
        return "/real-time-response/entities/command/v1";
      case "varrer_host":
        return `/devices/entities/devices-actions/v2?action_name=run_script&id=${encodeURIComponent(alvo)}`;
    }
  }
  if (fornecedor === "sentinelone") {
    switch (acao) {
      case "isolar_host":
        return `/web/api/v2.1/agents/actions/disconnect`;
      case "liberar_host":
        return `/web/api/v2.1/agents/actions/connect`;
      case "coletar_triagem":
        return `/web/api/v2.1/agents/actions/fetch-files`;
      case "varrer_host":
        return `/web/api/v2.1/agents/actions/initiate-scan`;
    }
  }
  switch (acao) {
    case "isolar_host":
      return "/security/deviceManagement/isolate";
    case "liberar_host":
      return "/security/deviceManagement/unisolate";
    case "coletar_triagem":
      return "/security/runAntivirusScan";
    case "varrer_host":
      return "/security/runAntivirusScan";
  }
}
