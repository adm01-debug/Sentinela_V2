import { describe, it, expect } from "vitest";
import {
  mapMediaAccess,
  buildPermissionReport,
  requestPermissions,
  type SystemPreferencesLike,
} from "./permissions";

function prefs(
  over: Partial<Record<"screen" | "accessibility", string | boolean>> = {}
): SystemPreferencesLike {
  return {
    getMediaAccessStatus: () => (over.screen as string) ?? "not-determined",
    isTrustedAccessibilityClient: () => (over.accessibility as boolean) ?? false,
  };
}

describe("mapMediaAccess", () => {
  it("granted vira granted", () => {
    expect(mapMediaAccess("granted")).toBe("granted");
  });

  it.each(["not-determined", "denied", "restricted"])("%s conta como negado", (s) => {
    expect(mapMediaAccess(s)).toBe("denied");
  });

  it("unknown e preservado para nao mentir", () => {
    expect(mapMediaAccess("unknown")).toBe("unknown");
  });
});

describe("buildPermissionReport", () => {
  it("no Windows nao se aplica e esta pronto", () => {
    const r = buildPermissionReport("win32", prefs({ screen: "denied" }));
    expect(r.screen).toBe("not-applicable");
    expect(r.ready).toBe(true);
  });

  it("no Linux nao se aplica e esta pronto", () => {
    const r = buildPermissionReport("linux", null);
    expect(r.accessibility).toBe("not-applicable");
    expect(r.ready).toBe(true);
  });

  it("no macOS com as duas permissoes esta pronto", () => {
    const r = buildPermissionReport("darwin", prefs({ screen: "granted", accessibility: true }));
    expect(r).toMatchObject({ screen: "granted", accessibility: "granted", ready: true });
  });

  it("no macOS sem captura de tela nao esta pronto", () => {
    const r = buildPermissionReport("darwin", prefs({ screen: "denied", accessibility: true }));
    expect(r.ready).toBe(false);
    expect(r.screen).toBe("denied");
  });

  it("no macOS sem acessibilidade nao esta pronto", () => {
    const r = buildPermissionReport("darwin", prefs({ screen: "granted", accessibility: false }));
    expect(r.ready).toBe(false);
    expect(r.accessibility).toBe("denied");
  });
});

describe("requestPermissions", () => {
  it("consulta a permissao de tela e pede acessibilidade no macOS", () => {
    const chamadas: Array<string | boolean> = [];
    const p: SystemPreferencesLike = {
      getMediaAccessStatus: (t) => {
        chamadas.push(t);
        return "granted";
      },
      isTrustedAccessibilityClient: (prompt) => {
        chamadas.push(prompt);
        return true;
      },
    };
    const r = requestPermissions("darwin", p);
    // Acessibilidade pede dialogo; tela so e consultada dentro do relatorio.
    expect(chamadas[0]).toBe(true);
    expect(r.ready).toBe(true);
  });

  it("em outra plataforma nao toca no sistema", () => {
    const p = prefs();
    const r = requestPermissions("linux", p);
    expect(r.ready).toBe(true);
    expect(r.platform).toBe("linux");
  });

  it("usuario que recusa continua denegado em vez de virar pronto", () => {
    const r = requestPermissions("darwin", prefs({ screen: "denied", accessibility: false }));
    expect(r.ready).toBe(false);
  });
});
