/**
 * Endpoint TAXII 2.1 — o consumidor (SIEM, MISP, CrowdStrike) faz GET e recebe
 * STIX 2.1. Nao existe aqui token de TAXII de proposito: a autenticacao e o
 * JWT do Supabase + company do chamador, igual ao resto do sistema. Habilitar
 * `api_root` publico exigiria API key e e outra decisao.
 *
 * Rotas implementadas (TAXII 2.1):
 *   GET /stix-taxii/                      -> discovery
 *   GET /stix-taxii/collections           -> collections
 *   GET /stix-taxii/collections/:id       -> a collection
 *   GET /stix-taxii/collections/:id/objects          -> bundle
 *   GET /stix-taxii/collections/:id/objects/:objId   -> objeto unico
 *   GET /stix-taxii/collections/:id/manifest         -> so cabecalhos
 *
 * Nao implementado e por que:
 *   POST /objects      — Sentinela so publica; aceitar ingestao externa e
 *                        superficie de ataque sem dono. Fora do escopo.
 *   GET /status/:id    — so faz sentido para ingestao assincrona.
 */
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { callerCompanyId, verifyAuth } from "../_shared/auth.ts";
import { montarBundle, semObservavel, type ViolacaoParaStix } from "../_shared/stix.ts";
import {
  MEDIA_TAXII,
  cabecalhosTaxii,
  collectionDe,
  erroTaxii,
  janelaDe,
  rotaTaxii,
} from "./taxiiRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Expose-Headers": "X-TAXII-Date, X-TAXII-Version, X-TAXII-Spec-Version",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const agora = new Date();
  const agoraIso = agora.toISOString();

  try {
    const user = await verifyAuth(req);

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // A empresa do chamador manda. `company_id` na query so serve para
    // service_role (consumidor server-to-server), que nao tem empresa propria.
    const url = new URL(req.url);
    const daSessao = await callerCompanyId(admin, { user, isServiceRole: false });
    const companyId = daSessao ?? url.searchParams.get("company_id");

    const rota = rotaTaxii(url.pathname);

    if (rota.tipo === "raiz") {
      return json(
        {
          title: "Sentinela TAXII 2.1",
          description: "Publicacao de indicadores derivados das violacoes de compliance.",
          default: companyId ? `/stix-taxii/collections/${collectionDe(companyId)}` : null,
          api_roots: ["/stix-taxii"],
        },
        agora,
        corsHeaders
      );
    }

    if (!companyId) {
      return erroTaxii(
        400,
        "Missing company",
        "informe company_id ou use um usuario vinculado a empresa",
        agora,
        corsHeaders
      );
    }

    // A collection da empresa e derivada do company_id; pedir a collection de
    // outra empresa tem que falhar, nao devolver vazio.
    if ("collectionId" in rota && rota.collectionId !== collectionDe(companyId)) {
      return erroTaxii(404, "Not Found", "collection inexistente", agora, corsHeaders);
    }

    const { data: config } = await admin
      .from("threat_intel_settings")
      .select(
        "company_id, collection_alias, collection_descricao, dias_padrao, compartilhamento_ativo, atualizado_em"
      )
      .eq("company_id", companyId)
      .maybeSingle();

    const collection = {
      id: collectionDe(companyId),
      title: config?.collection_alias ?? "Sentinela",
      description: config?.collection_descricao ?? "Violacoes de compliance em STIX 2.1.",
      can_read: Boolean(config?.compartilhamento_ativo),
      can_write: false,
      media_types: [MEDIA_TAXII],
      updated: config?.atualizado_em ?? null,
    };

    if (rota.tipo === "collections" || rota.tipo === "collection") {
      // `can_read=false` aparece na listagem: o consumidor entende "existe,
      // esta desligado" em vez de achar que o Sentinela nao tem dado.
      return json(
        rota.tipo === "collection" ? collection : { collections: [collection] },
        agora,
        corsHeaders
      );
    }

    if (!config?.compartilhamento_ativo) {
      return erroTaxii(
        403,
        "Forbidden",
        "compartilhamento desativado pelo admin",
        agora,
        corsHeaders
      );
    }

    const janela = janelaDe(url.searchParams, config?.dias_padrao ?? 30, agora);
    if ("erro" in janela) {
      return erroTaxii(400, "Bad Request", janela.erro, agora, corsHeaders);
    }

    const { data: brutos, error } = await admin.rpc("threat_intel_violacoes", {
      p_company_id: companyId,
      p_de: janela.de,
      p_ate: janela.ate,
    });
    if (error) {
      return erroTaxii(500, "Internal Server Error", error.message, agora, corsHeaders);
    }

    const violacoes = (brutos ?? []) as ViolacaoParaStix[];
    const bundle = montarBundle(violacoes, agoraIso);

    if (rota.tipo === "objeto") {
      const alvo = bundle.objects.find((o) => o.id === rota.objectId);
      if (!alvo) {
        return erroTaxii(404, "Not Found", "objeto inexistente na janela", agora, corsHeaders);
      }
      return json(alvo, agora, corsHeaders);
    }

    if (rota.tipo === "manifest") {
      // TAXII manifest devolve metadados sem o corpo: o consumidor decide o
      // que baixar. `sem_observavel` vai no cabecalho para ele saber que o
      // numero de violacoes e maior que o de indicadores.
      const semIndicador = semObservavel(violacoes);
      return new Response(null, {
        status: 200,
        headers: {
          ...cabecalhosTaxii(agora, corsHeaders),
          "X-Sentinela-Violacoes": String(violacoes.length),
          "X-Sentinela-Sem-Observavel": String(semIndicador),
        },
      });
    }

    return new Response(JSON.stringify(bundle, null, 2), {
      status: 200,
      headers: {
        ...cabecalhosTaxii(agora, corsHeaders),
        "Content-Type": MEDIA_TAXII,
        "X-Sentinela-Violacoes": String(violacoes.length),
        "X-Sentinela-Sem-Observavel": String(semObservavel(violacoes)),
        "X-Sentinela-Next": janela.ate,
      },
    });
  } catch (e) {
    return erroTaxii(
      500,
      "Internal Server Error",
      e instanceof Error ? e.message : String(e),
      agora,
      corsHeaders
    );
  }
});

function json(corpo: unknown, agora: Date, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(corpo, null, 2), {
    status: 200,
    headers: {
      ...cabecalhosTaxii(agora, headers),
      "Content-Type": "application/taxii+json;version=2.1",
    },
  });
}
