import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect, beforeEach, vi } from "vitest";
import i18n from "@/i18n";

describe("Internationalization (i18n)", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  describe("Supported Languages", () => {
    it("has pt-BR translations", () => {
      expect(i18n.hasResourceBundle("pt-BR", "translation")).toBe(true);
    });

    it("has en-US translations", () => {
      expect(i18n.hasResourceBundle("en-US", "translation")).toBe(true);
    });

    it("has es translations", () => {
      expect(i18n.hasResourceBundle("es", "translation")).toBe(true);
    });

    it("has fr translations", () => {
      expect(i18n.hasResourceBundle("fr", "translation")).toBe(true);
    });

    it("has de translations", () => {
      expect(i18n.hasResourceBundle("de", "translation")).toBe(true);
    });

    it("has it translations", () => {
      expect(i18n.hasResourceBundle("it", "translation")).toBe(true);
    });
  });

  describe("Translation Keys Consistency", () => {
    const ptBR = i18n.getResourceBundle("pt-BR", "translation");
    const enUS = i18n.getResourceBundle("en-US", "translation");
    const es = i18n.getResourceBundle("es", "translation");
    const fr = i18n.getResourceBundle("fr", "translation");
    const de = i18n.getResourceBundle("de", "translation");
    const itBundle = i18n.getResourceBundle("it", "translation");

    function getKeys(obj: Record<string, unknown>, prefix = ""): string[] {
      const keys: string[] = [];
      for (const [key, value] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (typeof value === "object" && value !== null) {
          keys.push(...getKeys(value as Record<string, unknown>, fullKey));
        } else {
          keys.push(fullKey);
        }
      }
      return keys;
    }

    const ptKeys = getKeys(ptBR);
    const enKeys = getKeys(enUS);
    const esKeys = getKeys(es);

    it("en-US has all keys from pt-BR", () => {
      const missing = ptKeys.filter((k) => !enKeys.includes(k));
      expect(missing).toEqual([]);
    });

    it("es has all keys from pt-BR", () => {
      const missing = ptKeys.filter((k) => !esKeys.includes(k));
      expect(missing).toEqual([]);
    });

    it("pt-BR has all keys from en-US", () => {
      const missing = enKeys.filter((k) => !ptKeys.includes(k));
      expect(missing).toEqual([]);
    });

    // fr/de/it ficaram muito atras das locales principais e passaram despercebidos
    // porque so pt/en/es eram comparados aqui.
    it("fr has all keys from pt-BR", () => {
      expect(ptKeys.filter((k) => !getKeys(fr).includes(k))).toEqual([]);
    });

    it("de has all keys from pt-BR", () => {
      expect(ptKeys.filter((k) => !getKeys(de).includes(k))).toEqual([]);
    });

    it("it has all keys from pt-BR", () => {
      expect(ptKeys.filter((k) => !getKeys(itBundle).includes(k))).toEqual([]);
    });

    it("fr, de and it have no keys absent from pt-BR", () => {
      const extra = [...getKeys(fr), ...getKeys(de), ...getKeys(itBundle)].filter(
        (k) => !ptKeys.includes(k)
      );
      expect([...new Set(extra)]).toEqual([]);
    });
  });

  describe("Language Switching", () => {
    it("switches to en-US correctly", async () => {
      await i18n.changeLanguage("en-US");
      expect(i18n.t("common.save")).toBe("Save");
      expect(i18n.t("nav.dashboard")).toBe("Dashboard");
    });

    it("switches to es correctly", async () => {
      await i18n.changeLanguage("es");
      expect(i18n.t("common.save")).toBe("Guardar");
      expect(i18n.t("nav.employees")).toBe("Empleados");
    });

    it("switches to fr correctly", async () => {
      await i18n.changeLanguage("fr");
      expect(i18n.t("common.save")).toBe("Enregistrer");
      expect(i18n.t("nav.employees")).toBe("Employ\u00e9s");
    });

    it("switches to de correctly", async () => {
      await i18n.changeLanguage("de");
      expect(i18n.t("common.save")).toBe("Speichern");
      expect(i18n.t("nav.employees")).toBe("Mitarbeiter");
    });

    it("switches to it correctly", async () => {
      await i18n.changeLanguage("it");
      expect(i18n.t("common.save")).toBe("Salva");
      expect(i18n.t("nav.employees")).toBe("Dipendenti");
    });

    it("preferred-language=en-US abre em portugu\u00eas", async () => {
      localStorage.setItem("preferred-language", "en-US");
      vi.resetModules();
      const recarregado = (await import("@/i18n")).default;
      expect(recarregado.language).toBe("pt-BR");
      expect(recarregado.t("common.save")).toBe("Salvar");
      localStorage.removeItem("preferred-language");
    });

    it("defaults to pt-BR", () => {
      expect(i18n.t("common.save")).toBe("Salvar");
      expect(i18n.t("nav.employees")).toBe("Funcionários");
    });
  });

  describe("Key Categories Coverage", () => {
    const requiredCategories = [
      "common",
      "nav",
      "sections",
      "header",
      "dashboard",
      "employees",
      "auth",
      "settings",
      "errors",
    ];

    requiredCategories.forEach((category) => {
      it(`has "${category}" category in pt-BR`, () => {
        const bundle = i18n.getResourceBundle("pt-BR", "translation");
        expect(bundle).toHaveProperty(category);
        expect(Object.keys(bundle[category]).length).toBeGreaterThan(0);
      });
    });
  });

  describe("Navigation Keys", () => {
    const navKeys = [
      "nav.dashboard",
      "nav.employees",
      "nav.activities",
      "nav.monitoring",
      "nav.alerts",
      "nav.reports",
      "nav.settings",
      "nav.devices",
      "nav.violations",
      "nav.teams",
      "nav.departments",
    ];

    navKeys.forEach((key) => {
      it(`has translation for "${key}" in all languages`, () => {
        ["pt-BR", "en-US", "es"].forEach(async (lang) => {
          await i18n.changeLanguage(lang);
          const value = i18n.t(key);
          expect(value).not.toBe(key); // Should not return the key itself
          expect(value.length).toBeGreaterThan(0);
        });
      });
    });
  });

  describe("Header Keys", () => {
    const headerKeys = [
      "header.searchPlaceholder",
      "header.notifications",
      "header.logout",
      "header.myProfile",
      "header.themeLight",
      "header.themeDark",
    ];

    headerKeys.forEach((key) => {
      it(`has translation for "${key}"`, () => {
        const value = i18n.t(key);
        expect(value).not.toBe(key);
      });
    });
  });

  describe("Minimum Translation Count", () => {
    it("has at least 30 common keys", () => {
      const bundle = i18n.getResourceBundle("pt-BR", "translation");
      expect(Object.keys(bundle.common).length).toBeGreaterThanOrEqual(30);
    });

    it("has at least 25 nav keys", () => {
      const bundle = i18n.getResourceBundle("pt-BR", "translation");
      expect(Object.keys(bundle.nav).length).toBeGreaterThanOrEqual(25);
    });

    it("has at least 10 header keys", () => {
      const bundle = i18n.getResourceBundle("pt-BR", "translation");
      expect(Object.keys(bundle.header).length).toBeGreaterThanOrEqual(10);
    });
  });
});

describe("E032 - interface so em portugues", () => {
  it("o cabecalho nao oferece seletor de idioma", () => {
    const header = readFileSync(resolve(__dirname, "../components/Header.tsx"), "utf8");
    expect(header).not.toMatch(/LanguageSwitcher/);
  });

  it("o componente e as 6 traducoes continuam no repositorio", () => {
    expect(existsSync(resolve(__dirname, "../components/LanguageSwitcher.tsx"))).toBe(true);
    for (const l of ["pt", "en", "es", "fr", "de", "it"]) {
      expect(existsSync(resolve(__dirname, `../i18n/locales/${l}.json`))).toBe(true);
    }
  });
});
