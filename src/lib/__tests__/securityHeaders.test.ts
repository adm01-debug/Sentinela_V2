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

  it("nao duplica a meta ao ser chamado duas vezes", () => {
    applySecurityHeaders();
    applySecurityHeaders();
    expect(
      document.head.querySelectorAll('meta[http-equiv="Content-Security-Policy"]').length
    ).toBe(1);
  });
});
