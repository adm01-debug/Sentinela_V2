/**
 * Troca o idioma da interface.
 *
 * `src/i18n/index.ts` ja carregava os 6 bundles de `src/i18n/locales/` e expunha
 * `SUPPORTED_LANGUAGES`, `changeLanguage` e `getCurrentLanguage`, mas nenhum
 * componente chamava: o app ficava preso no idioma inicial (`pt-BR`, ou o que
 * estivesse em `localStorage`), sem como trocar pela interface.
 */
import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/lib/logger";
import { SUPPORTED_LANGUAGES, changeLanguage, getCurrentLanguage } from "@/i18n";
import type { SupportedLanguage } from "@/i18n";

const CODIGOS = Object.keys(SUPPORTED_LANGUAGES) as SupportedLanguage[];

/**
 * `i18n.language` pode vir com variante que nao esta no mapa (`pt`, `en`,
 * `es-AR`); sem normalizar, o radio nao marcaria nenhuma opcao.
 */
export function normalizeLanguage(bruto: string | undefined): SupportedLanguage {
  if (!bruto) return "pt-BR";
  if (CODIGOS.includes(bruto as SupportedLanguage)) return bruto as SupportedLanguage;
  const base = bruto.split("-")[0].toLowerCase();
  return CODIGOS.find((c) => c.split("-")[0].toLowerCase() === base) ?? "pt-BR";
}

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  // `i18n` e opcional no retorno tipado do react-i18next em testes que mockam
  // o modulo; cair em getCurrentLanguage() mantem o radio marcado.
  const atual = normalizeLanguage(i18n?.language || getCurrentLanguage());

  const trocar = async (valor: string) => {
    const idioma = normalizeLanguage(valor);
    if (idioma === atual) return;
    try {
      await changeLanguage(idioma);
    } catch (erro) {
      logger.error("Falha ao trocar o idioma da interface", erro);
      toast({
        title: t("common.error", "Erro"),
        description: t("settings.language", "Idioma"),
        variant: "destructive",
      });
    }
  };

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="cursor-pointer gap-2 text-xs">
        <Globe className="h-3.5 w-3.5" />
        {t("settings.language")}
        <span className="text-muted-foreground ml-auto pl-2">
          {SUPPORTED_LANGUAGES[atual].flag}
        </span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuRadioGroup value={atual} onValueChange={trocar}>
          {CODIGOS.map((codigo) => (
            <DropdownMenuRadioItem
              key={codigo}
              value={codigo}
              className="cursor-pointer gap-2 text-xs"
            >
              <span aria-hidden="true">{SUPPORTED_LANGUAGES[codigo].flag}</span>
              {SUPPORTED_LANGUAGES[codigo].name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
