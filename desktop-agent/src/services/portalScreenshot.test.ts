import { describe, it, expect, vi } from "vitest";
import {
  capturarPeloPortal,
  comandoPortal,
  interpretarRespostaPortal,
  uriParaCaminho,
} from "./portalScreenshot";

describe("comandoPortal", () => {
  it("so monta comando no Wayland", () => {
    expect(comandoPortal("x11")).toBeNull();
    expect(comandoPortal("not-linux")).toBeNull();
  });

  it("chama o metodo certo do portal no Wayland", () => {
    const args = comandoPortal("wayland");
    expect(args).not.toBeNull();
    expect(args!.join(" ")).toContain("org.freedesktop.portal.Screenshot.Screenshot");
    expect(args).toContain("--session");
  });

  it("passa parent_window vazio e interactive=true", () => {
    const args = comandoPortal("wayland")!;
    // o argumento "" e o parent_window; o objeto e o ultimo argumento
    expect(args).toContain("");
    expect(args[args.length - 1]).toContain("'interactive': <true>");
  });
});

describe("interpretarRespostaPortal", () => {
  it("sucesso devolve a uri do arquivo", () => {
    const saida = "(uint32 0, {'uri': <'file:///tmp/captura.png'>})";
    expect(interpretarRespostaPortal(saida)).toEqual({ ok: true, uri: "file:///tmp/captura.png" });
  });

  it("codigo 1 e cancelamento pelo usuario", () => {
    const r = interpretarRespostaPortal("(uint32 1, {})");
    expect(r.ok).toBe(false);
    expect(r.ok === false && r.motivo).toContain("cancelada pelo usuario");
  });

  it("outro codigo e recusa do portal", () => {
    const r = interpretarRespostaPortal("(uint32 2, {})");
    expect(r.ok).toBe(false);
    expect(r.ok === false && r.motivo).toContain("codigo 2");
  });

  it("sucesso sem uri nao vira captura vazia", () => {
    const r = interpretarRespostaPortal("(uint32 0, {})");
    expect(r.ok).toBe(false);
    expect(r.ok === false && r.motivo).toContain("sem informar o arquivo");
  });

  it("saida ilegivel e falha explicita", () => {
    const r = interpretarRespostaPortal("");
    expect(r.ok).toBe(false);
  });
});

describe("uriParaCaminho", () => {
  it("tira o esquema file://", () => {
    expect(uriParaCaminho("file:///tmp/a.png")).toBe("/tmp/a.png");
  });

  it("decodifica espacos escapados", () => {
    expect(uriParaCaminho("file:///tmp/minha%20captura.png")).toBe("/tmp/minha captura.png");
  });

  it("nao quebra com % malformado", () => {
    expect(uriParaCaminho("file:///tmp/100%.png")).toBe("/tmp/100%.png");
  });
});

describe("capturarPeloPortal", () => {
  it("devolve o caminho quando o portal aprova", async () => {
    const executar = vi.fn().mockResolvedValue({
      stdout: "(uint32 0, {'uri': <'file:///run/user/1000/doc/c.png'>})",
      stderr: "",
    });
    const r = await capturarPeloPortal("wayland", executar);
    expect(r).toEqual({ ok: true, uri: "/run/user/1000/doc/c.png" });
  });

  it("nao executa nada fora do Wayland", async () => {
    const executar = vi.fn();
    const r = await capturarPeloPortal("x11", executar);
    expect(executar).not.toHaveBeenCalled();
    expect(r.ok).toBe(false);
  });

  it("gdbus ausente vira motivo explicito, nao excecao", async () => {
    const executar = vi.fn().mockRejectedValue(new Error("spawn gdbus ENOENT"));
    const r = await capturarPeloPortal("wayland", executar);
    expect(r.ok).toBe(false);
    expect(r.ok === false && r.motivo).toContain("portal indisponivel");
    expect(r.ok === false && r.motivo).toContain("ENOENT");
  });
});
