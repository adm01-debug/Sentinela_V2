import { describe, expect, it } from "vitest";
import { configuracaoDoAgente } from "../../supabase/functions/validate-agent-key/agentKeyRules";

const linha = (setting_key: string, setting_value: unknown) => ({ setting_key, setting_value });

describe("E014 - politicas de monitoramento so com o que o agente respeita", () => {
  it("o agente le exatamente screen_capture e keystroke_monitoring", () => {
    const cfg = configuracaoDoAgente([
      linha("screen_capture", { enabled: true, interval_minutes: 5 }),
      linha("keystroke_monitoring", { enabled: true }),
      linha("location_tracking", { enabled: true }),
    ]);
    expect(cfg).toEqual({ screenshotInterval: 300, keystrokeLogging: true });
  });

  it("captura desligada zera o intervalo e teclado desligado nao coleta", () => {
    expect(
      configuracaoDoAgente([
        linha("screen_capture", { enabled: false, interval_minutes: 1 }),
        linha("keystroke_monitoring", { enabled: false }),
      ])
    ).toEqual({ screenshotInterval: 0, keystrokeLogging: false });
  });
});
