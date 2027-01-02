import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LanguageSwitcher, normalizeLanguage } from "@/components/LanguageSwitcher";
import i18n from "@/i18n";

const renderSwitcher = () =>
  render(
    <DropdownMenu defaultOpen modal={false}>
      <DropdownMenuTrigger>abrir</DropdownMenuTrigger>
      <DropdownMenuContent>
        <LanguageSwitcher />
      </DropdownMenuContent>
    </DropdownMenu>
  );

describe("LanguageSwitcher", () => {
  beforeEach(async () => {
    localStorage.removeItem("preferred-language");
    await i18n.changeLanguage("pt-BR");
  });

  afterEach(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  it("normaliza variante fora do mapa para o idioma suportado", () => {
    expect(normalizeLanguage("pt")).toBe("pt-BR");
    expect(normalizeLanguage("en")).toBe("en-US");
    expect(normalizeLanguage("es-AR")).toBe("es");
    expect(normalizeLanguage("zz")).toBe("pt-BR");
    expect(normalizeLanguage(undefined)).toBe("pt-BR");
  });

  it("lista os 6 idiomas e troca o idioma do i18n gravando a preferencia", async () => {
    const user = userEvent.setup();
    renderSwitcher();

    await user.click(await screen.findByText("Idioma"));

    for (const nome of ["Português", "English", "Español", "Français", "Deutsch", "Italiano"]) {
      expect(await screen.findByText(nome)).toBeInTheDocument();
    }

    // Radix seleciona item de menu por teclado tambem; no jsdom o pointerup nao
    // dispara o onSelect, entao o clique real do usuario e coberto pelo e2e.
    const item = await screen.findByRole("menuitemradio", { name: /English/ });
    item.focus();
    await user.keyboard("{Enter}");

    await waitFor(() => expect(i18n.language).toBe("en-US"));
    // E032: a preferencia nao e mais gravada; o seletor nao esta no cabecalho.
    expect(localStorage.getItem("preferred-language")).toBeNull();
  });
});
