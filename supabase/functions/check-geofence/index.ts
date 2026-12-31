import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { checkGeofenceSchemaV1, checkGeofenceSchemaV2 } from "../_shared/schemas.ts";
import {
  validateInput,
  createValidationErrorResponse,
  getApiVersion,
} from "../_shared/validation.ts";
import { corsHeaders } from "../_shared/cors.ts";
import { Logger } from "../_shared/logger.ts";
import { callerCompanyScope, requireUserOrServiceRole, withCompanyScope } from "../_shared/auth.ts";
import {
  acaoTomada,
  distanciaAteCerca,
  estaDentro,
  umaViolacaoPorPonto,
  violaCerca,
  type CercaCalculavel,
  type Ponto,
} from "./geoRules.ts";

/**
 * `employee_name` de `security_violations` e texto livre, mas aqui so temos o
 * id do funcionario. Resolve o nome real; se nao achar, cai no id para nao
 * perder o alerta (o schema so exige string nao vazia).
 */
async function nomeDoFuncionario(
  supabase: { from: ReturnType<typeof createClient>["from"] },
  employeeId: string
): Promise<string> {
  const { data } = await supabase
    .from("employees")
    .select("name")
    .eq("id", employeeId)
    .maybeSingle();
  const nome = (data as unknown as { name?: string | null } | null)?.name;
  return typeof nome === "string" && nome.trim().length > 0 ? nome.trim() : employeeId;
}

serve(async (req) => {
  const logger = new Logger("check-geofence");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    // verify_jwt = true aceita a chave publicavel no gateway, entao o gate real
    // precisa acontecer aqui: sem ele qualquer visitante grava em
    // geofence_violations e dispara process-violation-alert (service_role).
    let auth: Awaited<ReturnType<typeof requireUserOrServiceRole>>;
    try {
      auth = await requireUserOrServiceRole(req);
    } catch {
      await logger.log(supabase, {
        method: req.method,
        status: 401,
        error_message: "Unauthorized",
      });
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const clientIP = req.headers.get("x-forwarded-for") || "unknown";
    const rateLimitResult = await checkRateLimit(clientIP, "check-geofence", 120, 60);

    if (!rateLimitResult.allowed) {
      await logger.log(supabase, {
        method: req.method,
        status: 429,
        error_message: "Rate limit exceeded",
      });
      return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const version = getApiVersion(req);

    let validatedData;
    if (version === "v2") {
      const validation = validateInput(checkGeofenceSchemaV2, body);
      if (!validation.success) {
        await logger.log(supabase, {
          method: req.method,
          status: 422,
          error_message: validation.error,
          payload_summary: { version, body_keys: Object.keys(body) },
        });
        return createValidationErrorResponse(validation.error, validation.details, corsHeaders);
      }
      validatedData = validation.data;
    } else {
      const validation = validateInput(checkGeofenceSchemaV1, body);
      if (!validation.success) {
        await logger.log(supabase, {
          method: req.method,
          status: 422,
          error_message: validation.error,
          payload_summary: { version, body_keys: Object.keys(body) },
        });
        return createValidationErrorResponse(validation.error, validation.details, corsHeaders);
      }
      // Map v1 to v2 structure for internal processing
      const v1 = validation.data;
      validatedData = {
        employee_id: v1.employee_id,
        device_id: "v1-legacy",
        location: {
          latitude: v1.latitude,
          longitude: v1.longitude,
          accuracy: v1.accuracy,
        },
        timestamp: v1.timestamp,
        check_all: true,
      };
    }

    const { employee_id, device_id, location, timestamp, check_all, geofence_ids } = validatedData;
    const localizacao: Ponto = { latitude: location.latitude, longitude: location.longitude };

    const now = timestamp || new Date().toISOString();

    // Get geofences to check
    // A leitura roda com service_role (ignora RLS): sem escopo de empresa o
    // chamador recebe o nome das cercas de todas as empresas e grava estado
    // nelas (geofence_violations) alem de disparar alerta de violacao.
    const scope = await callerCompanyScope(supabase, auth);
    let query = withCompanyScope(
      supabase.from("geofences").select("*").eq("is_active", true),
      scope
    );

    if (!check_all && geofence_ids?.length) {
      query = query.in("id", geofence_ids);
    }

    const { data: geofences, error: geoError } = await query;

    if (geoError) throw geoError;

    const results: Array<{
      geofence_id: string;
      geofence_name: string;
      is_inside: boolean;
      event_type?: "enter" | "exit" | "stay";
    }> = [];

    // Cercas que o ponto viola; a vencedora e escolhida depois do loop.
    const cercasVioladas: CercaCalculavel[] = [];

    // Estado anterior por cerca vem de geofence_states (uma linha por
    // funcionario/device/cerca); geofence_violations guarda violacao, nao estado.
    const { data: previousState } = await supabase
      .from("geofence_states")
      .select("geofence_id, is_inside")
      .eq("employee_id", employee_id)
      .eq("device_id", device_id);

    const previousStates = new Map(
      (previousState ?? []).map((s) => [s.geofence_id, s.is_inside === true])
    );
    const knownStates = new Set((previousState ?? []).map((s) => s.geofence_id));

    for (const geofence of (geofences ?? []) as CercaCalculavel[]) {
      const isInside = estaDentro(localizacao, geofence);

      const wasInside = previousStates.get(geofence.id);
      let eventType: "enter" | "exit" | "stay" | undefined;

      if (wasInside === undefined) {
        eventType = isInside ? "enter" : undefined;
      } else if (wasInside && !isInside) {
        eventType = "exit";
      } else if (!wasInside && isInside) {
        eventType = "enter";
      } else if (wasInside && isInside) {
        eventType = "stay";
      }

      results.push({
        geofence_id: geofence.id,
        geofence_name: geofence.name,
        is_inside: isInside,
        event_type: eventType,
      });

      // Duas cercas sobrepostas (predio e sala segura) violavam no mesmo
      // evento e o chamador disparava dois alertas identicos; so a mais
      // especifica e reportada.
      if (violaCerca(localizacao, geofence)) cercasVioladas.push(geofence);

      // Estado atual em geofence_states (sobrescreve a linha do par
      // funcionario/device/cerca). Nao grava em geofence_violations: aquela
      // tabela alimenta a tela de violacoes e so recebe violacao de verdade.
      if (knownStates.has(geofence.id)) {
        const { error: stateError } = await supabase
          .from("geofence_states")
          .update({ is_inside: isInside, last_checked: now })
          .eq("employee_id", employee_id)
          .eq("device_id", device_id)
          .eq("geofence_id", geofence.id);
        if (stateError) throw stateError;
      } else {
        const { error: stateError } = await supabase.from("geofence_states").insert({
          employee_id,
          device_id,
          geofence_id: geofence.id,
          is_inside: isInside,
          last_checked: now,
        });
        if (stateError) throw stateError;
        knownStates.add(geofence.id);
      }

      // Historico de entrada/saida: so registra transicao (enter/exit).
      if (eventType === "enter" || eventType === "exit") {
        const { error: eventError } = await supabase.from("geofence_events").insert({
          employee_id,
          device_id,
          geofence_id: geofence.id,
          event_type: eventType,
          location,
          occurred_at: now,
        });
        if (eventError) throw eventError;
      }
    }

    // Estado por cerca fora do loop para que o chamador saiba quais violaram.
    const vencedoras = umaViolacaoPorPonto(
      cercasVioladas.map((c) => ({ id: c.id, radius_meters: c.radius_meters }))
    );
    for (const id of vencedoras) {
      const cerca = cercasVioladas.find((c) => c.id === id)!;
      const dentro = estaDentro(localizacao, cerca);
      const distancia = distanciaAteCerca(localizacao, cerca);
      await supabase.from("geofence_violations").insert({
        // a cerca carrega o dono da empresa; `employee_name` aqui recebe o id do
        // funcionario, ent?o o trigger de preenchimento n?o consegue resolver
        company_id: cerca.company_id ?? scope,
        employee_name: employee_id,
        device: device_id,
        nearest_geofence_id: cerca.id,
        latitude: location.latitude,
        longitude: location.longitude,
        distance_meters: distancia === null ? null : Math.round(distancia),
        action_taken: acaoTomada(dentro),
      });

      // Contrato de `process-violation-alert` (ViolationAlertSchema): exige
      // `employee_name`, `policy_name` e `violation_type` e NAO aceita campos
      // desconhecidos. O payload anterior mandava `employee_id` + `evidence` e
      // omitia `employee_name`/`policy_name`, entao a edge recusava com 400 e,
      // como `invoke` nao lanca em 4xx, a cerca violada ficava so em
      // `geofence_violations` -- nenhum gestor era avisado.
      const { error: alertaError } = await supabase.functions.invoke("process-violation-alert", {
        body: {
          company_id: cerca.company_id ?? scope,
          employee_name: await nomeDoFuncionario(supabase, employee_id),
          violation_type: "geofence_breach",
          severity: "high",
          policy_name: cerca.name,
          device: device_id ?? undefined,
          description:
            `Funcionario saiu da cerca "${cerca.name}" ` +
            `(${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)})`,
          locale: "pt-BR",
        },
      });
      if (alertaError) {
        console.error("process-violation-alert falhou:", alertaError);
        await logger.log(supabase, {
          method: req.method,
          status: 502,
          employee_id,
          error_message: `process-violation-alert: ${alertaError.message ?? JSON.stringify(alertaError)}`,
          payload_summary: { geofence_violation: "alerta_nao_enviado" },
        });
      }
    }

    await logger.log(supabase, {
      method: req.method,
      status: 200,
      employee_id,
      payload_summary: { results_count: results.length, violations_count: vencedoras.length },
    });

    return new Response(
      JSON.stringify({
        success: true,
        results,
        violations_count: vencedoras.length,
        timestamp: now,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Geofence check error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";

    await logger.log(supabase, {
      method: req.method,
      status: 500,
      error_message: message,
    });

    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
