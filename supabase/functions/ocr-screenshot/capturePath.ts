/**
 * Caminho de `capture_url` dentro do bucket `violation-screenshots`.
 *
 * `capture_url` guarda duas coisas diferentes em produção (mesma causa raiz
 * do defeito corrigido no front em `useScreenshots.ts`/PR #451):
 *
 * - linha antiga: URL completa
 *   (`https://<projeto>.supabase.co/storage/v1/object/public/violation-screenshots/<caminho>`);
 * - linha do `agent-collector` (a maioria hoje, `agent-collector/index.ts`:
 *   `const fileName = \`${employeeId}/${agentKeyId}/${Date.now()}.jpg\`;`):
 *   caminho relativo ao bucket, com TRÊS segmentos.
 *
 * O código anterior fazia `capture_url.split('/').slice(-2).join('/')` —
 * pega sempre os ÚLTIMOS DOIS segmentos. Para a linha do agente isso descarta
 * o primeiro segmento (`employeeId/`), e `.download()` procura
 * `<agentKeyId>/<timestamp>.jpg` num caminho que não existe: o OCR falhava
 * silenciosamente ("Could not retrieve image data") para toda captura
 * coletada pelo agente — ou seja, a maioria das capturas em produção.
 */
export function resolveStoragePath(capturaUrl: string): string {
  const bruto = capturaUrl.trim();

  if (/^https?:\/\//i.test(bruto)) {
    const marcador = "/violation-screenshots/";
    const indice = bruto.indexOf(marcador);
    // `?` corta querystring de URL assinada (`?token=...`): nao faz parte do
    // caminho dentro do bucket, e `.download()` nao a aceita.
    if (indice >= 0) {
      return bruto.slice(indice + marcador.length).split("?")[0];
    }
    // URL que não tem o bucket no caminho (formato desconhecido): mantém o
    // comportamento antigo como último recurso, em vez de falhar na hora.
    return bruto.split("?")[0].split("/").slice(-2).join("/");
  }

  // Já é o caminho relativo ao bucket (linha do agent-collector): usar como
  // veio, sem cortar segmento nenhum.
  return bruto;
}
