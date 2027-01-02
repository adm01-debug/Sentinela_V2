import { describe, expect, it } from "vitest";
import { ehEnvioRealSlack, ehEnvioRealWhatsApp } from "@/lib/registroDeEnvioReal";

// Medido no banco em 31/12 (copia de 26/12): whatsapp_message_logs tem 483
// linhas e so 306 com id do provedor; slack_delivery_events tem 504, das quais
// 17 voltaram 503 com webhook_timeout. Nenhuma dessas pode contar como envio.
describe("registro de envio real", () => {
  it("linha anterior ao gravador (sem id do provedor) nao aparece", () => {
    expect(ehEnvioRealWhatsApp(null)).toBe(false);
    expect(ehEnvioRealWhatsApp(undefined)).toBe(false);
    expect(ehEnvioRealWhatsApp("")).toBe(false);
  });

  it("so o id devolvido pela Meta conta", () => {
    expect(ehEnvioRealWhatsApp("wamid.178646926827555")).toBe(true);
    expect(ehEnvioRealWhatsApp("wamid.HBgMNTUyMTk5OTk5OTk5FQIAEhIT")).toBe(true);
    expect(ehEnvioRealWhatsApp("teste-123")).toBe(false);
    expect(ehEnvioRealWhatsApp("wamid.")).toBe(false);
  });

  it("Slack so conta 200; 503 com webhook_timeout nao", () => {
    expect(ehEnvioRealSlack(200)).toBe(true);
    expect(ehEnvioRealSlack("200")).toBe(true);
    expect(ehEnvioRealSlack(503)).toBe(false);
    expect(ehEnvioRealSlack(null)).toBe(false);
    expect(ehEnvioRealSlack("")).toBe(false);
  });
});
