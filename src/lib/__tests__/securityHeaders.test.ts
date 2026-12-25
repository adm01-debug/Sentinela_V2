import { describe, it, expect, beforeEach } from "vitest";
import { applySecurityHeaders } from "@/lib/securityHeaders";

describe("applySecurityHeaders", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
  });

  it("aplica a CSP e nao autoriza scripts de terceiros", () => {
    applySecurityHeaders();
    const meta = document.head.querySelector('meta[http-equiv="Content-Security-Policy"]');
    expect(meta).not.toBeNull();
    const csp = meta!.getAttribute("content") ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).not.toMatch(/gpteng|cdnjs|unpkg/);
  });

  it("libera o envio de erros para o Sentry da organizacao", () => {
    applySecurityHeaders();
    const csp = document.head
      .querySelector('meta[http-equiv="Content-Security-Policy"]')!
      .getAttribute("content")!;
    expect(csp).toMatch(/connect-src [^;]*https:\/\/o4511422295179264\.ingest\.de\.sentry\.io/);
  });

  it("nao duplica a meta ao ser chamado duas vezes", () => {
    applySecurityHeaders();
    applySecurityHeaders();
    expect(
      document.head.querySelectorAll('meta[http-equiv="Content-Security-Policy"]').length
    ).toBe(1);
  });
});
