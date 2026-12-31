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
import { mensagemDePerda, resumoDaDrenagem } from "./forwardRules.ts";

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

/**
 * Arrendamento do lote. `next_retry_at` e empurrado para frente ANTES do POST,
 * o que reserva a linha: o proprio SELECT exige `next_retry_at <= agora`.
 *
 * Sem reserva, duas execucoes concorrentes (o cron de 5 min nao sabe se a
 * anterior terminou) pegavam o mesmo lote e entregavam o mesmo alerta 2-3
 * vezes ao SIEM do cliente. 10 min cobrem com folga um lote de 200.
 */
const LEASE_MS = 10 * 60 * 1000;

/** Colunas do outbox que o laco de entrega usa. */
const OUTBOX_COLS =
  "id, connector_id, company_id, event_type, source_table, source_id, payload, attempts, enqueued_at";

type ConnectorRow = SiemConnectorLike & {
  is_active: boolean;
  paused_until: string | null;
  consecutive_failures: number;
};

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

    // So conector ENTREGAVEL entra na janela. Antes, o SELECT pegava os 200
    // eventos mais antigos sem olhar o conector, e o "pulo" do laco nao gravava
    // coluna nenhuma (attempts, status e next_retry_at ficavam intactos): um
    // unico conector desligado com 200 eventos na fila devolvia as MESMAS 200
    // linhas em toda execucao e a janela nunca avancava — o encaminhamento de
    // todas as violacoes, de todos os conectores, parava indefinidamente, com
    // o painel mostrando `sent: 0, skipped: 200`.
    const { data: deliverableRows, error: deliverableErr } = await supabase
      .from("siem_connectors")
      .select(
        "id, name, connector_type, endpoint, timeout_ms, config, is_active, paused_until, consecutive_failures"
      )
      .eq("is_active", true)
      .or(`paused_until.is.null,paused_until.lte.${nowISO}`);

    if (deliverableErr) throw deliverableErr;

    const connectors = new Map<string, ConnectorRow>();
    for (const c of (deliverableRows ?? []) as ConnectorRow[]) connectors.set(c.id, c);

    if (connectors.size === 0) {
      const result = {
        success: true,
        picked: 0,
        sent: 0,
        retried: 0,
        dead_letter: 0,
        connectors: 0,
        motivo: "nenhum conector ativo e fora de pausa",
      };
      await logger.log(supabase, { status: 200, method: req.method, payload_summary: result });
      return json({ ...result, duration_ms: Date.now() - startedAt });
    }

    // `pending` e `failed` com retry vencido. O retry continua como `failed` de
    // proposito: e assim que o painel de /admin/siem mostra "em retry" separado
    // de "na fila" (summarizeOutbox em useSIEMPage.ts:155).
    const { data: candidatos, error: queueErr } = await supabase
      .from("siem_event_outbox")
      .select("id")
      .in("status", ["pending", "failed"])
      .in("connector_id", [...connectors.keys()])
      .lte("next_retry_at", nowISO)
      .order("enqueued_at", { ascending: true })
      .limit(BATCH_SIZE);

    if (queueErr) throw queueErr;

    const candidateIds = ((candidatos ?? []) as Array<{ id: string }>).map((r) => r.id);

    // Reserva atomica: so as linhas que AINDA satisfazem `next_retry_at <=
    // agora` sao atualizadas e devolvidas, entao duas execucoes concorrentes
    // nunca ficam com a mesma linha.
    let rows: OutboxRow[] = [];
    if (candidateIds.length > 0) {
      const { data: claimed, error: claimErr } = await supabase
        .from("siem_event_outbox")
        .update({ next_retry_at: new Date(Date.now() + LEASE_MS).toISOString() })
        .in("id", candidateIds)
        .in("status", ["pending", "failed"])
        .lte("next_retry_at", nowISO)
        .select(OUTBOX_COLS);
      if (claimErr) throw claimErr;
      rows = (claimed ?? []) as OutboxRow[];
    }

    if (rows.length === 0) {
      const result = { success: true, picked: 0, sent: 0, retried: 0, dead_letter: 0 };
      await logger.log(supabase, { status: 200, method: req.method, payload_summary: result });
      return json(
        { ...result, connectors: connectors.size, duration_ms: Date.now() - startedAt },
        200
      );
    }

    let sent = 0;
    let retried = 0;
    let deadLetter = 0;
    /** Dead letters por conector: e o que explica a perda no log. */
    const perdasPorConector = new Map<string, number>();

    /**
     * Falhas por conector DESDE A ULTIMA ENTREGA bem-sucedida nesta execucao.
     * Antes o circuito somava `consecutive_failures` lido no inicio do lote com
     * todas as falhas da rodada: um conector com 9 falhas antigas que entregou
     * 100 eventos e falhou 1 no fim chegava a 10 e era pausado 15 minutos,
     * apesar de estar entregando. A entrega zera o contador, aqui e no banco.
     */
    const failuresSinceSuccess = new Map<string, number>();
    /** Conectores que entregaram algo nesta execucao. */
    const deliveredInRun = new Set<string>();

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

      if (exhausted) {
        deadLetter++;
        perdasPorConector.set(row.connector_id, (perdasPorConector.get(row.connector_id) ?? 0) + 1);
      } else retried++;

      await recordDelivery(row, {
        status: "failure",
        http_code: httpCode ?? null,
        error: excerpt(reason, 1000),
      });

      failuresSinceSuccess.set(
        row.connector_id,
        (failuresSinceSuccess.get(row.connector_id) ?? 0) + 1
      );
    };

    for (const row of rows) {
      const connector = connectors.get(row.connector_id);

      // Nao deve acontecer: a janela foi montada a partir dos conectores
      // entregaveis e o FK do outbox e ON DELETE CASCADE. Guarda defensiva.
      if (!connector) {
        await fail(row, "conector removido", false);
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
          // O erro deste update NAO pode ser engolido: POST entregue com
          // update falho deixa a linha elegivel de novo e o mesmo alerta sai a
          // cada execucao, indefinidamente. Falhando aqui, vira falha de
          // entrega com retry: reenvio controlado em vez de reenvio eterno.
          const { error: marcarEnviado } = await supabase
            .from("siem_event_outbox")
            .update({
              status: "sent",
              sent_at: new Date().toISOString(),
              attempts: row.attempts + 1,
              last_error: null,
            })
            .eq("id", row.id);

          if (marcarEnviado) {
            await fail(
              row,
              `entregue (HTTP ${response.status}) mas a fila nao foi marcada: ${excerpt(
                marcarEnviado.message,
                300
              )}`,
              true,
              response.status
            );
            continue;
          }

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
          deliveredInRun.add(connector.id);
          failuresSinceSuccess.set(connector.id, 0);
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
    for (const [connectorId, count] of failuresSinceSuccess) {
      if (count === 0) continue;
      const connector = connectors.get(connectorId);
      if (!connector) continue;
      // Quem entregou algo nesta execucao teve o contador zerado pela entrega
      // (aqui e no banco): sobram so as falhas POSTERIORES a ela.
      const anterior = deliveredInRun.has(connectorId) ? 0 : (connector.consecutive_failures ?? 0);
      const total = anterior + count;
      const patch: Record<string, unknown> = {
        consecutive_failures: total,
        last_error_at: new Date().toISOString(),
      };
      if (total >= CIRCUIT_BREAKER_FAILURES) {
        patch.paused_until = new Date(Date.now() + CIRCUIT_BREAKER_PAUSE_MS).toISOString();
      }
      await supabase.from("siem_connectors").update(patch).eq("id", connectorId);
    }

    // Dead letter nao volta sozinho: e alerta de seguranca que nunca chegou ao
    // SIEM do cliente. Antes, isso saia como `success: true` e HTTP 200.
    const resumo = resumoDaDrenagem({
      picked: rows.length,
      sent,
      retried,
      dead_letter: deadLetter,
      connectors: connectors.size,
    });
    await logger.log(supabase, {
      status: resumo.statusHttp,
      method: req.method,
      payload_summary: resumo,
      error_message: mensagemDePerda(perdasPorConector, deadLetter),
    });
    return json({ ...resumo, duration_ms: Date.now() - startedAt }, resumo.statusHttp);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    await logger.log(supabase, { status: 500, method: req.method, error_message: msg });
    return json({ error: msg, duration_ms: Date.now() - startedAt }, 500);
  }
});
