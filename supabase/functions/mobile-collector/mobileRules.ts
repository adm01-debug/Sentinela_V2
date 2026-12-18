// Regras puras da coleta mobile: identidade do aparelho, codificacao da chave e
// montagem dos registros que vao para o banco.
//
// mobile_activity_logs.device_id e UUID com FK para mobile_devices.id, e
// mobile_devices.device_id e UNIQUE global. Os dois pontos foram origem de
// perda de dados: a edge gravava o *nome* do aparelho na coluna UUID (o insert
// falhava silenciosamente) e duas empresas com o mesmo nome de aparelho
// disputavam a mesma linha.

export const MAX_APPS_POR_ENVIO = 200;
export const MAX_DURACAO_SEGUNDOS = 24 * 60 * 60;

/** Chave do agente guardada no banco e o SHA-256 do valor entregue ao app. */
export async function hashAgentKey(chave: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(chave));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Identificador estavel do aparelho dentro da empresa.
 *
 * mobile_devices.device_id e UNIQUE global, entao o nome do aparelho sozinho
 * colidiria entre empresas. O prefixo com o company_id mantem a unicidade e
 * continua legivel na tela de monitoramento.
 */
export function identificadorDoAparelho(
  companyId: string | null,
  deviceName: string | null,
  keyName: string
): string {
  const base = (deviceName || keyName || "").trim() || "aparelho";
  return companyId ? `${companyId}:${base}` : base;
}

/** Nome exibido na tela: o nome do aparelho puro, sem o prefixo da empresa. */
export function nomeDoAparelho(deviceName: string | null, keyName: string): string {
  return (deviceName || keyName || "").trim() || "Aparelho sem nome";
}

/** Duracao vinda do app pode chegar negativa, enorme ou como texto. */
export function duracaoSegura(valor: unknown): number | null {
  const numero = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(numero) || numero <= 0) return null;
  return Math.min(Math.round(numero), MAX_DURACAO_SEGUNDOS);
}

/** Carimbo do app so vale se for data valida e nao futura. */
export function carimboDeColeta(valor: unknown, agora: Date): string {
  if (typeof valor !== "string") return agora.toISOString();
  const quando = new Date(valor);
  if (Number.isNaN(quando.getTime())) return agora.toISOString();
  // 1 min de folga para o relogio do celular adiantado
  if (quando.getTime() > agora.getTime() + 60_000) return agora.toISOString();
  return quando.toISOString();
}

/**
 * Atividade registrada pelo app.
 *
 * `device_id` aqui e o **id** de mobile_devices (UUID), nunca o nome: a FK
 * exige isso e sem o id a atividade fica invisivel na tela de monitoramento.
 */
export function registrosDeAtividade(
  deviceId: string,
  employeeName: string,
  payload: {
    location?: { latitude: number; longitude: number; accuracy?: number; altitude?: number };
    apps?: Array<{ package_name: string; app_name: string; usage_time?: number }>;
  },
  recordedAt: string
): Array<Record<string, unknown>> {
  const linhas: Array<Record<string, unknown>> = [];

  if (payload.location) {
    linhas.push({
      device_id: deviceId,
      employee_name: employeeName,
      activity_type: "location",
      latitude: payload.location.latitude,
      longitude: payload.location.longitude,
      metadata: {
        accuracy: payload.location.accuracy ?? null,
        altitude: payload.location.altitude ?? null,
      },
      recorded_at: recordedAt,
    });
  }

  const apps = (payload.apps ?? []).slice(0, MAX_APPS_POR_ENVIO);
  if (apps.length > 0) {
    for (const app of apps) {
      linhas.push({
        device_id: deviceId,
        employee_name: employeeName,
        activity_type: "app_usage",
        app_name: app.app_name,
        duration_seconds: duracaoSegura(app.usage_time),
        metadata: { package_name: app.package_name },
        recorded_at: recordedAt,
      });
    }
  }

  return linhas;
}

/**
 * Payload que atualiza o aparelho na ultima coleta.
 *
 * Bateria chega no corpo mas mobile_devices nao tem coluna para ela: guardar
 * um campo inexistente faria o PostgREST recusar o update inteiro.
 */
export function payloadDoAparelho(
  deviceId: string,
  employeeName: string,
  payload: {
    location?: { latitude: number; longitude: number };
    // Chega no corpo mas nao e gravado: mobile_devices nao tem essas colunas.
    battery?: { level?: number; is_charging?: boolean };
  },
  now: string
): Record<string, unknown> {
  const corpo: Record<string, unknown> = {
    device_id: deviceId,
    employee_name: employeeName,
    last_seen_at: now,
    os_type: "mobile",
    is_active: true,
  };

  if (payload.location) {
    corpo.last_location_lat = payload.location.latitude;
    corpo.last_location_lng = payload.location.longitude;
  }
  return corpo;
}

/** Resumo por app, usado no retorno e nos testes. */
export function resumoDeApps(apps: Array<{ app_name: string; usage_time?: number }> | undefined): {
  total: number;
  segundos: number;
} {
  const lista = apps ?? [];
  return {
    total: lista.length,
    segundos: lista.reduce((soma, app) => soma + (duracaoSegura(app.usage_time) ?? 0), 0),
  };
}
