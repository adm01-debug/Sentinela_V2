import log from "electron-log";
import { CONFIG } from "../../config";
import { dlpEngine, DLPClassifier, DLPPolicy } from "./dlpEngine";
import { setFingerprints, Fingerprint } from "./fingerprintMatcher";

// ============================================================
// Policy Sync — pulls active policies + classifiers periodically
// ============================================================

const REFRESH_INTERVAL_MS = 15 * 60 * 1000; // 15 min

/**
 * Politica de captura de tela vinda do servidor
 * (`monitoring_settings.setting_key = 'screen_capture'`).
 */
export interface ScreenCapturePolicy {
  /**
   * `enabled` de `screen_capture`. Ate agora a edge nao mandava o campo e o
   * interruptor do painel nao tinha efeito nenhum no endpoint; o agente passa
   * a parar de capturar quando o admin desliga.
   */
  enabled: boolean;
  blurSensitive: boolean;
  /** `interval_minutes` efetivo do servidor; `null` mantem o intervalo do build. */
  intervalMinutes: number | null;
  companyName: string | null;
  employeeName: string | null;
}

export class PolicySync {
  private agentKey: string;
  private timer: NodeJS.Timeout | null = null;
  private screenCapturePolicy: ScreenCapturePolicy = {
    // Fecha sozinho ate o servidor responder: captura ligada por engano e mais
    // caro que captura atrasada - o servidor responde antes da primeira captura.
    enabled: false,
    blurSensitive: false,
    intervalMinutes: null,
    companyName: null,
    employeeName: null,
  };
  private listeners: Array<(policy: ScreenCapturePolicy) => void> = [];

  constructor(agentKey: string) {
    this.agentKey = agentKey;
  }

  /**
   * Ultima politica de captura recebida. `blurSensitive` comeca em FALSE:
   * sem resposta do servidor o agente nao inventa modo privacy-first, e o
   * comportamento continua o de antes (imagem crua, mas marcada).
   */
  getScreenCapturePolicy(): ScreenCapturePolicy {
    return this.screenCapturePolicy;
  }

  /** Notifica a cada sincronizacao, para o ScreenshotService atualizar o modo. */
  onScreenCapturePolicy(listener: (policy: ScreenCapturePolicy) => void): void {
    this.listeners.push(listener);
    listener(this.screenCapturePolicy);
  }

  async start(): Promise<void> {
    await this.refresh();
    this.timer = setInterval(() => {
      this.refresh().catch((err) => log.warn("DLP policy refresh failed", err));
    }, REFRESH_INTERVAL_MS);
    log.info("DLP policy sync started");
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async refresh(): Promise<void> {
    try {
      const res = await fetch(`${CONFIG.API_URL}/dlp-policy-sync`, {
        method: "GET",
        headers: {
          "x-agent-key": this.agentKey,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) {
        log.warn(`DLP policy sync HTTP ${res.status}`);
        return;
      }
      const json = (await res.json()) as {
        classifiers: DLPClassifier[];
        policies: DLPPolicy[];
        fingerprints?: Fingerprint[];
        screen_capture?: {
          enabled?: boolean;
          blur_sensitive?: boolean;
          interval_minutes?: number | null;
        };
        company_name?: string | null;
        employee_name?: string | null;
      };
      dlpEngine.loadClassifiers(json.classifiers || []);
      dlpEngine.loadPolicies(json.policies || []);
      setFingerprints(json.fingerprints || []);
      log.info(
        `DLP loaded: ${json.classifiers?.length || 0} classifiers, ${json.policies?.length || 0} policies, ${json.fingerprints?.length || 0} fingerprint chunks`
      );

      this.screenCapturePolicy = {
        enabled: json.screen_capture?.enabled === true,
        blurSensitive: json.screen_capture?.blur_sensitive === true,
        intervalMinutes:
          typeof json.screen_capture?.interval_minutes === "number"
            ? json.screen_capture.interval_minutes
            : null,
        companyName: json.company_name ?? this.screenCapturePolicy.companyName,
        employeeName: json.employee_name ?? this.screenCapturePolicy.employeeName,
      };
      for (const listener of this.listeners) listener(this.screenCapturePolicy);
    } catch (err) {
      log.warn("DLP policy sync error", err);
    }
  }
}
