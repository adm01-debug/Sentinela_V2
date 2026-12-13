import { describe, it, expect } from "vitest";
import {
  describePending,
  getPermissionStep,
  pendingPermissionSteps,
  settingsUrl,
} from "./onboarding";
import type { PermissionReport } from "./permissions";

const relatorio = (over: Partial<PermissionReport> = {}): PermissionReport => ({
  platform: "darwin",
  screen: "denied",
  accessibility: "denied",
  ready: false,
  ...over,
});

describe("pendingPermissionSteps", () => {
  it("nao pede nada fora do macOS", () => {
    expect(pendingPermissionSteps(relatorio({ platform: "win32" }))).toEqual([]);
    expect(pendingPermissionSteps(relatorio({ platform: "linux" }))).toEqual([]);
  });

  it("nao pede nada quando ja esta pronto", () => {
    expect(
      pendingPermissionSteps(
        relatorio({ screen: "granted", accessibility: "granted", ready: true })
      )
    ).toEqual([]);
  });

  it("lista tela antes de acessibilidade", () => {
    const kinds = pendingPermissionSteps(relatorio()).map((s) => s.kind);
    expect(kinds).toEqual(["screen", "accessibility"]);
  });

  it("lista so o que falta", () => {
    const r = pendingPermissionSteps(relatorio({ screen: "granted" }));
    expect(r).toHaveLength(1);
    expect(r[0].kind).toBe("accessibility");
  });
});

describe("settingsUrl", () => {
  it("aponta para o painel certo de cada permissao", () => {
    expect(settingsUrl("screen")).toContain("Privacy_ScreenCapture");
    expect(settingsUrl("accessibility")).toContain("Privacy_Accessibility");
    expect(settingsUrl("screen").startsWith("x-apple.systempreferences:")).toBe(true);
  });
});

describe("getPermissionStep", () => {
  it("traz o caminho exato no painel e o motivo", () => {
    const s = getPermissionStep("screen");
    expect(s.path).toContain("Ajustes do Sistema");
    expect(s.path).toContain("Gravação de Tela");
    expect(s.why.length).toBeGreaterThan(20);
    expect(s.canRequestFromApp).toBe(true);
  });
});

describe("describePending", () => {
  it("diz que esta tudo concedido quando nao falta nada", () => {
    expect(describePending(relatorio({ ready: true }))).toBe("permissoes do macOS concedidas");
  });

  it("nomeia as permissoes que faltam", () => {
    expect(describePending(relatorio())).toBe(
      "faltam 2 permissao(oes) no macOS: Gravação de Tela, Acessibilidade"
    );
  });
});
