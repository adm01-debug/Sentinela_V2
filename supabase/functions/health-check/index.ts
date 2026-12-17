import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import {
  estadoDaPlataforma,
  estadoDoServico,
  opcoesDoCheck,
  statusHttpDoEstado,
  type EstadoServico,
} from "./healthRules.ts";

/**
 * Saude da plataforma. E fonte do cartao "System Status" do dashboard
 * (`useDashboardWidgets.useSystemStatus`) e do monitor externo (publica,
 * `verify_jwt = false`).
 *
 * Correcoes desta versao (detalhe em `healthRules.ts`): o status HTTP passa a
 * refletir a saude real (503 quando algum servico esta fora, 207 quando
 * degradado), parametro invalido deixou de derrubar o check com 400 e as duas
 * verificacoes rodam em paralelo em vez de somar latencia.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface HealthStatus {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  version: string;
  uptime: number;
  checks?: {
    database?: { status: string; latency_ms?: number; error?: string };
    storage?: { status: string; latency_ms?: number; error?: string };
    functions?: { status: string };
  };
}

const startTime = Date.now();

function json(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      ...extra,
    },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const clientIP = req.headers.get("x-forwarded-for") || "unknown";
    const rateLimitResult = await checkRateLimit(clientIP, "health-check", 60, 60);

    if (!rateLimitResult.allowed) {
      return json(
        { status: "rate_limited", retry_after: rateLimitResult.retryAfter },
        429,
        rateLimitResult.retryAfter ? { "Retry-After": String(rateLimitResult.retryAfter) } : {}
      );
    }

    const url = new URL(req.url);
    const { detailed, includeDb, includeStorage } = opcoesDoCheck(url.searchParams);

    const healthStatus: HealthStatus = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      version: Deno.env.get("FUNCTION_VERSION") || "1.0.0",
      uptime: Math.floor((Date.now() - startTime) / 1000),
    };

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

    if (includeDb || includeStorage) {
      healthStatus.checks = {};
      const estados: EstadoServico[] = [];

      if (!supabase) {
        healthStatus.checks.database = {
          status: "unhealthy",
          error: "supabase_nao_configurado",
        };
        estados.push("unhealthy");
      } else {
        // Em paralelo: antes eram sequenciais e o tempo total era a soma das
        // latencias, encostando no timeout do monitor com tudo saudavel.
        const [db, storage] = await Promise.all([
          includeDb
            ? (async () => {
                const t0 = Date.now();
                try {
                  const { error } = await supabase.from("employees").select("id").limit(1);
                  const latencia = Date.now() - t0;
                  const estado = estadoDoServico(error, latencia);
                  return {
                    status: estado,
                    latency_ms: latencia,
                    ...(error ? { error: error.message } : {}),
                  };
                } catch (e: unknown) {
                  return {
                    status: "unhealthy" as const,
                    latency_ms: Date.now() - t0,
                    error: e instanceof Error ? e.message : "erro_desconhecido",
                  };
                }
              })()
            : null,
          includeStorage
            ? (async () => {
                const t0 = Date.now();
                try {
                  const bucket = Deno.env.get("HEALTH_STORAGE_BUCKET") ?? "violation-screenshots";
                  const { error } = await supabase.storage.from(bucket).list("", { limit: 1 });
                  const latencia = Date.now() - t0;
                  const estado = estadoDoServico(error, latencia);
                  return {
                    status: estado,
                    latency_ms: latencia,
                    ...(error ? { error: error.message } : {}),
                  };
                } catch (e: unknown) {
                  return {
                    status: "unhealthy" as const,
                    latency_ms: Date.now() - t0,
                    error: e instanceof Error ? e.message : "erro_desconhecido",
                  };
                }
              })()
            : null,
        ]);

        if (db) {
          healthStatus.checks.database = db;
          estados.push(db.status as EstadoServico);
        }
        if (storage) {
          healthStatus.checks.storage = storage;
          estados.push(storage.status as EstadoServico);
        }
      }

      healthStatus.status = estadoDaPlataforma(estados);
      // A edge respondendo ja prova o proprio runtime; o campo existe so para o
      // painel de detalhe (`detailed`) e era fixo antes porque nao havia nada
      // melhor para medir aqui.
      if (detailed) healthStatus.checks.functions = { status: "healthy" };
    }

    return json(healthStatus, statusHttpDoEstado(healthStatus.status));
  } catch (error) {
    console.error("Health check error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return json({ status: "unhealthy", error: message, timestamp: new Date().toISOString() }, 503);
  }
});
