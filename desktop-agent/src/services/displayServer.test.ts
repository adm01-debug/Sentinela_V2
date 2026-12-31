import { describe, it, expect } from "vitest";
import { detectDisplayServer, canCaptureDirectly, captureDiagnosis } from "./displayServer";

describe("detectDisplayServer", () => {
  it("fora do linux nao se aplica", () => {
    expect(detectDisplayServer("win32", { WAYLAND_DISPLAY: "wayland-0" })).toBe("not-linux");
    expect(detectDisplayServer("darwin", {})).toBe("not-linux");
  });

  it("WAYLAND_DISPLAY indica wayland", () => {
    expect(detectDisplayServer("linux", { WAYLAND_DISPLAY: "wayland-0" })).toBe("wayland");
  });

  it("XDG_SESSION_TYPE=wayland tambem indica wayland", () => {
    expect(detectDisplayServer("linux", { XDG_SESSION_TYPE: "wayland" })).toBe("wayland");
  });

  it("sem nenhuma variavel assume x11, que e o caso funcionante", () => {
    expect(detectDisplayServer("linux", { DISPLAY: ":0" })).toBe("x11");
  });

  it("X11 dentro de Wayland ainda e wayland", () => {
    expect(detectDisplayServer("linux", { WAYLAND_DISPLAY: "wayland-1", DISPLAY: ":0" })).toBe(
      "wayland"
    );
  });
});

describe("canCaptureDirectly", () => {
  it("x11 permite captura direta", () => {
    expect(canCaptureDirectly("x11")).toBe(true);
  });

  it("wayland nao permite", () => {
    expect(canCaptureDirectly("wayland")).toBe(false);
  });
});

describe("captureDiagnosis", () => {
  it("sem problema nao devolve nada", () => {
    expect(captureDiagnosis("x11", true)).toBe("");
    expect(captureDiagnosis("not-linux", false)).toBe("");
  });

  it("wayland sem portal explica o que instalar", () => {
    expect(captureDiagnosis("wayland", false)).toContain("xdg-desktop-portal-gtk");
  });

  it("wayland com portal avisa da autorizacao por dialogo", () => {
    expect(captureDiagnosis("wayland", true)).toContain("autorizacao do usuario");
  });
});
