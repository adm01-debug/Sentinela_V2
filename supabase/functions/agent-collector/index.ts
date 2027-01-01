import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { ipBloqueado } from "../_shared/ipGuard.ts";
import { Logger } from "../_shared/logger.ts";
import {
  validateInput,
  createValidationErrorResponse,
  getApiVersion,
} from "../_shared/validation.ts";
import {
  attendanceDate,
  attendancePatch,
  idleRow,
  keystrokeRow,
  violationFromActiveWindow,
} from "../_shared/agentEvents.ts";
import { consultarAceite } from "./consentRules.ts";
import {
  caminhoDaCaptura,
  chaveDoAgente,
  decodificarCaptura,
  extensaoDoMime,
  identificadorDeCota,
  ipDoGateway,
  mimeDaCaptura,
  nomeDoFuncionario,
  statusDaRecusa,
} from "./collectorRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key",
};

// ============================================================
// VALIDATION SCHEMAS
// ============================================================

const ScreenshotDataSchema = z.object({
  image_base64: z.string().min(1),
  window_title: z.string().optional(),
  active_app: z.string().optional(),
  url: z.string().url().optional(),
  // Privacidade/procedencia (agente >= 1.0.0 com privacy-first). Todos
  // opcionais: agente antigo continua enviando so os 4 campos acima.
  privacy_mode: z.enum(["off", "blur"]).optional(),
  redacted: z.boolean().optional(),
  redaction_classifiers: z.array(z.string()).max(50).optional(),
  redaction_regions: z.number().int().min(0).optional(),
  watermark_id: z.string().uuid().optional(),
  content_hash: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  // Hash da imagem antes da redacao (US-F2-03): prova qual tela foi capturada.
  original_hash: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  // Telemetria do OCR (US-F2-01 / US-F3-03). O agente ja enviava e o schema
  // descartava: sem estes campos a metrica de latencia morria aqui.
  dlp_unverified: z.boolean().optional(),
  ocr_ms: z.number().int().min(0).max(600_000).optional(),
  ocr_cloud_ms: z.number().int().min(0).max(600_000).optional(),
  ocr_cloud_reason: z.enum(["sem_motor_local", "imagem_grande", "confianca_baixa"]).optional(),
});

const DlpIncidentDataSchema = z.object({
  source_type: z.enum(["clipboard", "screenshot", "file", "email", "upload"]),
  action_taken: z.enum(["alert", "redact", "block"]),
  severity: z.enum(["low", "medium", "high", "critical"]),
  classifiers: z.array(z.string()).min(1).max(50),
  match_count: z.number().int().min(0).optional(),
  match_summary: z.string().max(2000).optional(),
  window_title: z.string().max(1000).optional(),
  active_app: z.string().max(500).optional(),
  metadata: z.record(z.any()).optional(),
});

const ActivityDataSchema = z.object({
  mouse_clicks: z.number().int().min(0).optional(),
  keystrokes: z.number().int().min(0).optional(),
  scroll_events: z.number().int().min(0).optional(),
  active_window: z.string().optional(),
  idle_time: z.number().min(0).optional(),
});

const IdleDataSchema = z.object({
  duration_seconds: z.number().min(0),
});

/** `local_date` e opcional: o agente instalado hoje nao envia. */
const SessionDataSchema = z.object({
  timestamp: z.string().optional(),
  local_date: z.string().optional(),
});

const SystemInfoDataSchema = z.object({
  os: z.string().optional(),
  os_version: z.string().optional(),
  hostname: z.string().optional(),
  agent_version: z.string().optional(),
});

const ApplicationDataSchema = z.object({
  app_name: z.string().min(1),
  window_title: z.string().optional(),
  start_time: z.string().datetime().optional(),
  end_time: z.string().datetime().optional(),
  duration_seconds: z.number().int().min(0).optional(),
  is_productive: z.boolean().optional(),
  category: z.string().optional(),
});

const UrlDataSchema = z.object({
  url: z.string().url(),
  title: z.string().optional(),
  visit_time: z.string().datetime().optional(),
  duration_seconds: z.number().int().min(0).optional(),
  is_productive: z.boolean().optional(),
});

const KeystrokeDataSchema = z.object({
  total_keystrokes: z.number().int().min(0),
  words_typed: z.number().int().min(0).optional(),
  special_keys: z.number().int().min(0).optional(),
  window_title: z.string().optional(),
  app_name: z.string().optional(),
});

const AgentDataSchema = z.object({
  data_type: z.enum([
    "screenshot",
    "activity",
    "application",
    "url",
    "keystroke",
    "system_info",
    "idle",
    "login",
    "logout",
    "dlp_incident",
    // E112: consulta de aceite feita pelo agente antes de cada captura.
    "consent_check",
  ]),
  data: z.record(z.unknown()),
  timestamp: z.string().datetime().optional(),
  session_id: z.string().uuid().optional(),
  agent_version: z.string().optional(),
});

// ============================================================
// MAIN HANDLER
// ============================================================

// Exportado para o teste de comportamento exercitar sem subir a edge.
export async function handleRequest(
  req: Request,
  clienteExterno?: SupabaseClient
): Promise<Response> {
  const logger = new Logger("agent-collector");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase: SupabaseClient = clienteExterno ?? createClient(supabaseUrl, supabaseKey);

  let agentKeyId: string | undefined;
  let employeeId: string | undefined;
  let companyId: string | undefined;

  try {
    // 1. Authenticate via Agent Key
    const agentKey = chaveDoAgente(req.headers.get("x-agent-key"));

    if (!agentKey) {
      await logger.log(supabase, {
        status: 401,
        method: req.method,
        error_message: "Agent key required",
      });
      return new Response(JSON.stringify({ error: "Agent key required", code: "AUTH_REQUIRED" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: authData, error: authError } = await supabase
      .from("agent_keys")
      .select("id, company_id, employee_name, is_active")
      .eq("agent_key", agentKey)
      .eq("is_active", true)
      .single();

    if (authError || !authData) {
      await logger.log(supabase, {
        status: 403,
        method: req.method,
        error_message: "Invalid or inactive agent key",
      });
      return new Response(
        JSON.stringify({ error: "Invalid or inactive agent key", code: "AUTH_FAILED" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    agentKeyId = authData.id;
    companyId = authData.company_id;

    // 2. Resolve Employee
    const nomeFuncionario = nomeDoFuncionario(authData.employee_name);
    if (nomeFuncionario) {
      // `limit(1)` em vez de `.single()`: homonimo na mesma empresa devolvia
      // erro PGRST116 e a estacao ficava sem `employee_id` em silencio, o que
      // zerava o vinculo de presenca e de produtividade desse funcionario.
      const { data: funcionarios } = await supabase
        .from("employees")
        .select("id")
        .eq("name", nomeFuncionario)
        .eq("company_id", companyId)
        .limit(1);

      if (funcionarios && funcionarios.length > 0) {
        employeeId = funcionarios[0].id;
      }
    }

    // 2b. IP bloqueado pelo painel de seguranca nao passa daqui: `blocked_ips`
    // existia sem nenhuma edge consultando, entao o bloqueio nao tinha efeito.
    const ipOrigem = ipDoGateway(req);
    if (await ipBloqueado(supabase, ipOrigem)) {
      await logger.log(supabase, {
        status: 403,
        method: req.method,
        agent_key_id: agentKeyId,
        company_id: companyId,
        error_message: "IP blocked",
      });
      return new Response(JSON.stringify({ error: "IP blocked", code: "IP_BLOCKED" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // E302: funcionario desligado no DP nao continua monitorado. O evento
    // `colaborador.desligado` grava `employees.status = 'inactive'`; a chave do
    // agente e desativada junto, mas se a estacao ainda a apresentar (ou a base
    // inclinada a soltar a chave) a coleta para aqui e nada e gravado.
    if (employeeId) {
      const { data: funcionario, error: funcionarioErr } = await supabase
        .from("employees")
        .select("id, status")
        .eq("id", employeeId)
        .eq("company_id", companyId)
        .maybeSingle();
      if (funcionarioErr) throw new Error(`Database error: ${funcionarioErr.message}`);
      if (funcionario && funcionario.status === "inactive") {
        await logger.log(supabase, {
          status: 403,
          method: req.method,
          agent_key_id: agentKeyId,
          employee_id: employeeId,
          company_id: companyId,
          error_message: "Employee inactive",
        });
        return new Response(
          JSON.stringify({ error: "Employee inactive", code: "EMPLOYEE_INACTIVE" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // 3. Rate Limiting. O balde e por estacao + tipo de evento + origem: antes
    // era um balde unico por estacao, e teclado + atividade + captura dividiam
    // os mesmos 100 req/60 s, resultando em 429 em rajada e evento perdido.
    const tipoDoEvento = req.headers.get("x-data-type") ?? "";
    const rateLimitResult = await checkRateLimit(
      identificadorDeCota(agentKeyId as string, tipoDoEvento || "geral", ipOrigem),
      "agent-collector",
      100,
      60
    );
    if (!rateLimitResult.allowed) {
      await logger.log(supabase, {
        status: 429,
        method: req.method,
        agent_key_id: agentKeyId,
        company_id: companyId,
        error_message: "Rate limit exceeded",
      });
      return new Response(
        JSON.stringify({ error: "Rate limit exceeded", retry_after: rateLimitResult.retryAfter }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 4. Validate Input & Version
    const apiVersion = getApiVersion(req);
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Request body is not valid JSON", code: "INVALID_JSON" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const validation = validateInput(AgentDataSchema, body);

    if (!validation.success) {
      await logger.log(supabase, {
        status: 422,
        method: req.method,
        agent_key_id: agentKeyId,
        company_id: companyId,
        error_message: validation.error,
        payload_summary: { issues: validation.details, version: apiVersion },
      });
      return createValidationErrorResponse(validation.error, validation.details, corsHeaders);
    }

    const { data_type, data, timestamp } = validation.data;
    const now = timestamp || new Date().toISOString();

    // E112: o agente pergunta se pode capturar; resposta = politica publicada
    // mais recente + aceite vigente (null quando nao ha).
    if (data_type === "consent_check") {
      const decisao = await consultarAceite(supabase, companyId as string);
      if (!decisao.ok) {
        // Falha de consulta e "nao posso confirmar" (503); falta de politica
        // ou de aceite e ausencia confirmada (200 com lista vazia) ? o agente
        // nao captura em nenhum dos dois casos.
        const semAceite =
          decisao.code === "POLICY_NOT_PUBLISHED" || decisao.code === "CONSENT_REQUIRED";
        return new Response(JSON.stringify({ aceite: [], code: decisao.code }), {
          status: semAceite ? 200 : 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ aceite: [decisao.aceite] }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 5. Type-specific processing
    let result: { error: any } | null = null;

    switch (data_type) {
      case "screenshot": {
        // E112: sem politica publicada e aceite vigente (quem, quando, versao)
        // a captura nao e guardada ? nem o arquivo nem a linha. Vale tambem para
        // o envio direto de um agente que ignore a trava local.
        const decisao = await consultarAceite(supabase, companyId as string);
        if (!decisao.ok) {
          await logger.log(supabase, {
            status: 403,
            method: req.method,
            agent_key_id: agentKeyId,
            company_id: companyId,
            error_message: `Captura recusada: ${decisao.code} (${decisao.motivo})`,
          });
          return new Response(
            JSON.stringify({
              error: "Captura recusada: aceite de captura ausente ou revogado",
              code: decisao.code,
            }),
            { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const sValidation = ScreenshotDataSchema.safeParse(data);
        if (!sValidation.success) throw new Error("Invalid screenshot data");
        const sData = sValidation.data;

        // Teto e decodificacao: o `atob` cru estourava memoria com captura 4K
        // e respondia 500 para o agente, perdendo a evidencia daquele ciclo.
        const decodificada = decodificarCaptura(sData.image_base64);
        if (!decodificada.ok) {
          const status = statusDaRecusa(decodificada.motivo);
          await logger.log(supabase, {
            status,
            method: req.method,
            agent_key_id: agentKeyId,
            company_id: companyId,
            error_message: `image_base64 recusado: ${decodificada.motivo}`,
          });
          return new Response(
            JSON.stringify({
              error: "Invalid screenshot payload",
              code: "INVALID_SCREENSHOT",
              motivo: decodificada.motivo,
            }),
            { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // O agente envia JPEG, mas a redacao da tela pode produzir PNG; o MIME
        // era fixo em `image/jpeg` e o visualizador do painel nao abria.
        const mime = mimeDaCaptura(decodificada.bytes);
        const fileName = caminhoDaCaptura(
          employeeId,
          agentKeyId as string,
          Date.now(),
          extensaoDoMime(mime)
        );

        const { error: uploadError } = await supabase.storage
          .from("violation-screenshots")
          .upload(fileName, decodificada.bytes, { contentType: mime });

        if (!uploadError) {
          result = await supabase.from("screen_captures").insert({
            employee_name: nomeFuncionario || "Unknown",
            device: agentKeyId,
            capture_url: fileName,
            window_title: sData.window_title,
            app_name: sData.active_app,
            captured_at: now,
            company_id: companyId, // Ensuring company_id context
            privacy_mode: sData.privacy_mode ?? "off",
            redacted: sData.redacted ?? false,
            redaction_classifiers: sData.redaction_classifiers ?? [],
            redaction_regions: sData.redaction_regions ?? 0,
            watermark_id: sData.watermark_id ?? null,
            content_hash: sData.content_hash ?? null,
            original_hash: sData.original_hash ?? null,
            // Default `true`: agente antigo nao manda o campo e nao roda OCR,
            // entao a captura dele realmente nao foi verificada.
            dlp_unverified: sData.dlp_unverified ?? true,
            ocr_ms: sData.ocr_ms ?? null,
            ocr_cloud_ms: sData.ocr_cloud_ms ?? null,
            ocr_cloud_reason: sData.ocr_cloud_reason ?? null,
            consent_id: decisao.aceite.consent_id,
            policy_version: decisao.aceite.policy_version,
          });
        } else {
          result = { error: uploadError };
        }
        break;
      }

      // Incidente de DLP gerado no proprio agente (captura de tela redigida).
      // Vai para `dlp_incidents` — a mesma tabela que a edge
      // `dlp-incident-report` usa e que o painel lê — para nao existir um
      // caminho paralelo de incidente que ninguem enxerga.
      case "dlp_incident": {
        const iData = DlpIncidentDataSchema.parse(data);
        const { error: incidentError } = await supabase.from("dlp_incidents").insert({
          company_id: companyId,
          agent_key_id: agentKeyId,
          employee_name: nomeFuncionario,
          source_type: iData.source_type,
          action_taken: iData.action_taken,
          severity: iData.severity,
          classifier_code: iData.classifiers[0] ?? null,
          app_name: iData.active_app ?? null,
          window_title: iData.window_title ?? null,
          match_count: iData.match_count ?? iData.classifiers.length,
          match_summary: iData.match_summary ?? null,
          metadata: iData.metadata ?? {},
          detected_at: now,
        });
        result = { error: incidentError };
        break;
      }

      case "activity": {
        const aData = ActivityDataSchema.parse(data);

        // Violacao de USB e bloqueio de PrintScreen chegam como `activity` com
        // o motivo em `active_window` (usbBlocker.ts:82,
        // printScreenBlocker.ts:35,74), campo que o insert abaixo nao grava: a
        // evidencia desaparecia. Vira violacao de seguranca de verdade, sem
        // depender de atualizar o agente que ja esta instalado.
        const violacao = violationFromActiveWindow(aData.active_window);
        if (violacao) {
          const { error: violErr } = await supabase.from("security_violations").insert({
            employee_name: nomeFuncionario || "Unknown",
            violation_type: violacao.violation_type,
            severity: violacao.severity,
            policy_name: violacao.policy_name,
            description: violacao.description,
            device: agentKeyId,
            company_id: companyId,
            read: false,
            notified_admin: false,
            notified_employee: false,
          });
          if (violErr) throw new Error(`Database error: ${violErr.message}`);
        }

        result = await supabase.from("keystroke_logs").insert({
          employee_name: nomeFuncionario || "Unknown",
          device: agentKeyId,
          keystrokes_count: aData.keystrokes || 0,
          active_time_seconds: 60 - (aData.idle_time || 0),
          idle_time_seconds: aData.idle_time || 0,
          recorded_at: now,
          company_id: companyId,
        });
        break;
      }

      case "application": {
        const appData = ApplicationDataSchema.parse(data);
        result = await supabase.from("productivity_logs").insert({
          employee_name: nomeFuncionario || "Unknown",
          device: agentKeyId,
          productive_time_seconds: appData.is_productive ? appData.duration_seconds || 0 : 0,
          unproductive_time_seconds:
            appData.is_productive === false ? appData.duration_seconds || 0 : 0,
          neutral_time_seconds:
            appData.is_productive === undefined ? appData.duration_seconds || 0 : 0,
          apps_used: [
            {
              app_name: appData.app_name,
              category: appData.category,
              duration: appData.duration_seconds,
            },
          ],
          recorded_date: now.split("T")[0],
          company_id: companyId,
        });
        break;
      }

      case "url": {
        const urlData = UrlDataSchema.parse(data);
        result = await supabase.from("click_logs").insert({
          employee_name: nomeFuncionario || "Unknown",
          device: agentKeyId,
          url: urlData.url,
          window_title: urlData.title,
          click_type: "navigation",
          recorded_at: now,
          company_id: companyId,
        });
        break;
      }

      case "keystroke": {
        // `KeystrokeDataSchema` existia no arquivo desde sempre e nunca era
        // usado: a digitacao relatada pelo agente (keystroke.ts:87) caia no
        // `default` e a funcao respondia 200.
        const kData = KeystrokeDataSchema.parse(data);
        result = await supabase.from("keystroke_logs").insert(
          keystrokeRow(kData, {
            employeeName: nomeFuncionario || "Unknown",
            device: agentKeyId ?? null,
            companyId: companyId ?? null,
            at: now,
          })
        );
        break;
      }

      case "idle": {
        const iData = IdleDataSchema.parse(data);
        result = await supabase.from("keystroke_logs").insert(
          idleRow(iData.duration_seconds, {
            employeeName: nomeFuncionario || "Unknown",
            device: agentKeyId ?? null,
            companyId: companyId ?? null,
            at: now,
          })
        );
        break;
      }

      case "login":
      case "logout": {
        const sData = SessionDataSchema.parse(data);
        // `attendance_records` e a tabela de jornada (UNIQUE(employee_id, date))
        // e e o que `employeeService.ts:80` le para a metrica de presenca.
        // Sem employee_id nao ha onde gravar: a chave do agente nao esta
        // vinculada a um funcionario.
        if (!employeeId) {
          result = { error: null };
          break;
        }

        const quando = sData.timestamp || now;
        const dia = attendanceDate(quando, sData.local_date);

        const { data: existente, error: leituraErr } = await supabase
          .from("attendance_records")
          .select("actual_start, actual_end, total_worked_minutes")
          .eq("employee_id", employeeId)
          .eq("date", dia)
          .maybeSingle();
        if (leituraErr) throw new Error(`Database error: ${leituraErr.message}`);

        const patch = attendancePatch(data_type, quando, existente);
        // Patch vazio = login repetido no mesmo dia: nada a mudar.
        result =
          Object.keys(patch).length === 0
            ? { error: null }
            : await supabase
                .from("attendance_records")
                .upsert(
                  { employee_id: employeeId, date: dia, ...patch },
                  { onConflict: "employee_id,date" }
                );
        break;
      }

      case "system_info": {
        // Sem produtor no agente hoje. O que ha para guardar e o sinal de vida,
        // que a atualizacao de `last_seen_at` abaixo ja cobre para TODO tipo de
        // evento; o conteudo fica no log da funcao.
        SystemInfoDataSchema.parse(data);
        result = { error: null };
        break;
      }
    }

    if (result?.error) {
      throw new Error(`Database error: ${result.error.message}`);
    }

    // Sinal de vida da estacao. `agent_keys.last_seen_at` so era gravado no
    // registro da chave, entao congelava no primeiro contato e nao dava para
    // distinguir estacao desligada de estacao rodando. O erro aqui nao derruba
    // a coleta: o dado do evento ja esta gravado.
    if (agentKeyId) {
      const { error: heartbeatErr } = await supabase
        .from("agent_keys")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("id", agentKeyId);
      if (heartbeatErr) {
        console.error("agent-collector last_seen_at:", heartbeatErr.message);
      }
    }

    await logger.log(supabase, {
      status: 200,
      method: req.method,
      agent_key_id: agentKeyId,
      employee_id: employeeId,
      company_id: companyId,
      payload_summary: { data_type },
    });

    return new Response(JSON.stringify({ success: true, timestamp: now }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    await logger.log(supabase, {
      status: 500,
      method: req.method,
      agent_key_id: agentKeyId,
      company_id: companyId,
      error_message: error instanceof Error ? error.message : String(error),
    });
    // O detalhe ja vai para o logger (persistido e auditavel); devolver a
    // mensagem crua ao cliente expoe schema e caminho interno.
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
}

serve((req) => handleRequest(req));
