import DOMPurify from "dompurify";

/**
 * Limpa HTML vindo do banco antes de ir para `dangerouslySetInnerHTML`.
 * Scripts, eventos e links `javascript:` saem, e tambem formularios e `<style>`.
 * `style` e `class` ficam: quem exibe precisa de `contain: paint` para o
 * conteudo nao cobrir a aplicacao.
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "input", "button", "textarea", "select"],
  });
}
