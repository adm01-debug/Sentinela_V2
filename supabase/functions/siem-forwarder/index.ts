import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Logger } from "../_shared/logger.ts";
import { requireCronOrServiceRole } from "../_shared/auth.ts";
import {
  CIRCUIT_BREAKER_FAILURES,
  CIRCUIT_BREAKER_PAUSE_MS,
  MAX_ATTEMPTS,
  backoffMs,
  excerpt,
  isRetriableStatus,
  prepareRequest,
  type SiemConnectorLike,
  type SiemEventLike,
} from "../_shared/siemFormat.ts";

/**
 * Drena `siem_event_outbox` para os conectores SIEM cadastrados.
 *
 * Por que: os gatilhos de `enqueue_siem_event` (migration 20260421014222) ja
 * enfileiravam a cada violacao, incidente DLP e risco UEBA alto, a tela
 * `/admin/siem` ja cadastrava conector e lia a fila e o log de entrega — e
 * nenhuma funcao consumia a fila. Todo evento ficava `pending` para sempre.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

/** Teto por execucao: o cron roda a cada 5 min, entao 200 cobre 40 eventos/min. */
const BATCH_SIZE = 200;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

interface OutboxRow {
  id: string;
  connector_id: string;
  company_id: string | null;
  event_type: string;
  source_table: string | null;
  source_id: string | null;
  payload: Record<string, unknown>;
  attempts: number;
  enqueued_at: string;
}

serve(async (req) => {
  const logger = new Logger("siem-forwarder");
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    await requireCronOrServiceRole(req, "siem-forwarder");
  } catch {
    return json({ error: "Unauthorized" }, 401);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const startedAt = Date.now();
  const env = (name: string) => Deno.env.get(name);

  try {
    const nowISO = new Date().toISOString();

    // `pending` e `failed` com retry vencido. O retry continua como `failed` de
    // proposito: e assim que o painel de /admin/siem mostra "em retry" separado
    // de "na fila" (summarizeOutbox em useSIEMPage.ts:155).
    const { data: queue, error: queueErr } = await supabase
      .from("siem_event_outbox")
      .select(
        "id, connector_id, company_id, event_type, source_table, source_id, payload, attempts, enqueued_at"
      )
      .in("status", ["pending", "failed"])
      .lte("next_retry_at", nowISO)
      .order("enqueued_at", { ascending: true })
      .limit(BATCH_SIZE);

    if (queueErr) throw queueErr;

    const rows = (queue ?? []) as OutboxRow[];
    if (rows.length === 0) {
      const result = { success: true, picked: 0, sent: 0, retried: 0, dead_letter: 0, skipped: 0 };
      await logger.log(supabase, { status: 200, method: req.method, payload_summary: result });
      return json({ ...result, duration_ms: Date.now() - startedAt });
    }

    const connectorIds = [...new Set(rows.map((r) => r.connector_id))];
    const { data: connectorRows, error: connErr } = await supabase
      .from("siem_connectors")
      .select(
        "id, name, connector_type, endpoint, timeout_ms, config, is_active, paused_until, consecutive_failures"
      )
      .in("id", connectorIds);

    if (connErr) throw connErr;

    const connectors = new Map<
      string,
      SiemConnectorLike & {
        is_active: boolean;
        paused_until: string | null;
        consecutive_failures: number;
      }
    >();
    for (const c of (connectorRows ?? []) as Array<
      SiemConnectorLike & {
        is_active: boolean;
        paused_until: string | null;
        consecutive_failures: number;
      }
    >) {
      connectors.set(c.id, c);
    }

    let sent = 0;
    let retried = 0;
    let deadLetter = 0;
    let skipped = 0;

    /** Falhas por conector nesta execucao, para o circuito abrir uma vez so. */
    const failuresInRun = new Map<string, number>();

    const recordDelivery = async (
      row: OutboxRow,
      fields: {
        status: "success" | "failure";
        http_code?: number | null;
        latency_ms?: number | null;
        error?: string | null;
        response_excerpt?: string | null;
      }
    ) => {
      await supabase.from("siem_delivery_log").insert({
        connector_id: row.connector_id,
        company_id: row.company_id,
        outbox_id: row.id,
        event_type: row.event_type,
        ...fields,
      });
    };

    const fail = async (row: OutboxRow, reason: string, retriable: boolean, httpCode?: number) => {
      const attempts = row.attempts + 1;
      const exhausted = !retriable || attempts >= MAX_ATTEMPTS;
      await supabase
        .from("siem_event_outbox")
        .update({
          status: exhausted ? "dead_letter" : "failed",
          attempts,
          last_error: excerpt(reason, 1000),
          next_retry_at: new Date(Date.now() + backoffMs(attempts)).toISOString(),
        })
        .eq("id", row.id);

      if (exhausted) deadLetter++;
      else retried++;

      await recordDelivery(row, {
        status: "failure",
        http_code: httpCode ?? null,
        error: excerpt(reason, 1000),
      });

      failuresInRun.set(row.connector_id, (failuresInRun.get(row.connector_id) ?? 0) + 1);
    };

    for (const row of rows) {
      const connector = connectors.get(row.connector_id);

      if (!connector) {
        await fail(row, "conector removido", false);
        continue;
      }
      // Conector desligado ou com circuito aberto: o evento espera, nao queima
      // tentativa. `attempts` fica intacto.
      if (!connector.is_active || (connector.paused_until && connector.paused_until > nowISO)) {
        skipped++;
        continue;
      }

      const prepared = prepareRequest(connector, row as unknown as SiemEventLike, env);
      if (!prepared.ok) {
        await fail(row, prepared.reason, prepared.retriable);
        continue;
      }

      const t0 = Date.now();
      try {
        const response = await fetch(prepared.request.url, {
          method: "POST",
          headers: prepared.request.headers,
          body: prepared.request.body,
          signal: AbortSignal.timeout(Math.max(1000, connector.timeout_ms || 5000)),
        });
        const latency = Date.now() - t0;
        const text = await response.text().catch(() => "");

        if (response.ok) {
          await supabase
            .from("siem_event_outbox")
            .update({
              status: "sent",
              sent_at: new Date().toISOString(),
              attempts: row.attempts + 1,
              last_error: null,
            })
            .eq("id", row.id);

          await recordDelivery(row, {
            status: "success",
            http_code: response.status,
            latency_ms: latency,
            response_excerpt: text ? excerpt(text, 500) : null,
          });

          await supabase
            .from("siem_connectors")
            .update({
              last_success_at: new Date().toISOString(),
              consecutive_failures: 0,
              last_error: null,
            })
            .eq("id", connector.id);

          sent++;
          continue;
        }

        await fail(
          row,
          `HTTP ${response.status}: ${excerpt(text || response.statusText, 300)}`,
          isRetriableStatus(response.status),
          response.status
        );
      } catch (e: unknown) {
        // Timeout e erro de rede valem retry: o destino pode voltar.
        const msg = e instanceof Error ? e.message : "erro de rede";
        await fail(row, msg, true);
      }
    }

    // Estado do conector apos a rodada: contador de falhas e circuito.
    for (const [connectorId, count] of failuresInRun) {
      const connector = connectors.get(connectorId);
      if (!connector) continue;
      const total = (connector.consecutive_failures ?? 0) + count;
      const patch: Record<string, unknown> = {
        consecutive_failures: total,
        last_error_at: new Date().toISOString(),
      };
      if (total >= CIRCUIT_BREAKER_FAILURES) {
        patch.paused_until = new Date(Date.now() + CIRCUIT_BREAKER_PAUSE_MS).toISOString();
      }
      await supabase.from("siem_connectors").update(patch).eq("id", connectorId);
    }

    const result = {
      success: true,
      picked: rows.length,
      sent,
      retried,
      dead_letter: deadLetter,
      skipped,
      connectors: connectors.size,
    };
    await logger.log(supabase, { status: 200, method: req.method, payload_summary: result });
    return json({ ...result, duration_ms: Date.now() - startedAt });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    await logger.log(supabase, { status: 500, method: req.method, error_message: msg });
    return json({ error: msg, duration_ms: Date.now() - startedAt }, 500);
  }
});
