/**
 * Detector de regioes com PII numa captura de tela.
 *
 * O OCR que poderia achar "123.456.789-00" na imagem roda no servidor, depois
 * do upload — tarde demais para redigir. Este modulo faz a parte que NAO
 * depende de ler texto: redige a janela inteira quando o titulo/URL da janela
 * ativa bate num classificador DLP (ex.: aba aberta em um internet banking, ou
 * titulo "Clientes - planilha de CPFs").
 *
 * Regra de honestidade: quando nao da para identificar nada, devolve lista
 * vazia e a imagem segue sem redacao, com `privacy_mode` gravado como o modo
 * que estava ligado. Nunca marca `redacted` sem ter pintado nada.
 */

import type { RedactionRegion } from "./imagePrivacy";

export interface ScreenRegionInput {
  /** Titulo da janela ativa. */
  windowTitle: string;
  /** URL da aba, quando o app expoe (navegadores). */
  url?: string;
}

export interface SensitiveScreenMatch {
  /** Codigo do classificador que casou (`pii_cpf`, `secret_aws_key`, ...). */
  classifierCode: string;
  /** Motivo legivel, exibido no incidente. */
  reason: string;
}

/**
 * Aplica os classificadores DLP sobre o texto da janela.
 *
 * `scan` vem do `DLPEngine` do agente (o mesmo do clipboard), entao a lista de
 * regras e a mesma que o admin cadastra no painel. Recebe a funcao em vez do
 * engine para o modulo continuar testavel sem carregar policy nenhuma.
 */
export function findSensitiveScreenMatches(
  input: ScreenRegionInput,
  scan: (
    text: string,
    scope: "screenshot"
  ) => {
    matched: boolean;
    matches: Array<{ classifier_code: string }>;
  }
): SensitiveScreenMatch[] {
  const alvo = [input.windowTitle, input.url].filter(Boolean).join(" ");
  if (!alvo.trim()) return [];

  const result = scan(alvo, "screenshot");
  if (!result.matched) return [];

  const vistos = new Set<string>();
  const saida: SensitiveScreenMatch[] = [];
  for (const match of result.matches) {
    if (vistos.has(match.classifier_code)) continue;
    vistos.add(match.classifier_code);
    saida.push({
      classifierCode: match.classifier_code,
      reason: `Janela ativa casou com o classificador ${match.classifier_code}`,
    });
  }
  return saida;
}

/**
 * Regiao de redacao para o caso "janela sensivel": a tela toda, porque o dado
 * pode estar em qualquer ponto e recortar metade deixa metade vazando.
 *
 * `bandHeight` reserva o rodape da marca d'agua: pintar a marca de preto
 * anularia a prova de procedencia.
 */
export function fullScreenRegion(
  size: { width: number; height: number },
  bandHeight = 0
): RedactionRegion[] {
  const altura = Math.max(0, size.height - bandHeight);
  if (size.width <= 0 || altura <= 0) return [];
  return [{ x: 0, y: 0, width: size.width, height: altura }];
}
