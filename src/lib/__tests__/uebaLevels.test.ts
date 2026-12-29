import { describe, it, expect } from "vitest";
import { getLevelMeta, levelFromScore, RISK_LEVEL_ORDER } from "@/lib/uebaLevels";

describe("uebaLevels - cada nivel de risco tem cor propria", () => {
  it("medium e high nao compartilham a mesma cor (E085: fonte unica de severidade)", () => {
    expect(getLevelMeta("medium").colorClass).not.toBe(getLevelMeta("high").colorClass);
    expect(getLevelMeta("medium").bgClass).not.toBe(getLevelMeta("high").bgClass);
  });

  it("low usa o tom neutro e nao o verde, igual a fonte unica de severidade", () => {
    expect(getLevelMeta("low").colorClass).toBe("text-muted-foreground");
    expect(getLevelMeta("low").bgClass).toBe("bg-muted");
  });

  it("as quatro cores sao distintas entre si", () => {
    const cores = RISK_LEVEL_ORDER.map((n) => getLevelMeta(n).colorClass);
    expect(new Set(cores).size).toBe(4);
  });

  it("levelFromScore respeita as faixas 25/26 e 50/51 e 75/76", () => {
    expect(levelFromScore(25)).toBe("low");
    expect(levelFromScore(26)).toBe("medium");
    expect(levelFromScore(50)).toBe("medium");
    expect(levelFromScore(51)).toBe("high");
    expect(levelFromScore(75)).toBe("high");
    expect(levelFromScore(76)).toBe("critical");
  });
});
