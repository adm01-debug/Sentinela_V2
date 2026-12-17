/**
 * Contrato: credencial de servidor ausente falha EXPLICITAMENTE.
 *
 * Tres dos quatro canais mentiam para o chamador:
 *
 *  - `ocr-screenshot/index.ts:198-202` gravava o texto literal
 *    `[OCR service not configured - LOVABLE_API_KEY missing]` em
 *    `screen_captures.extracted_text`, respondia `success: true` e marcava
 *    `ocr_processed_at` — a captura nunca seria reprocessada;
 *  - `notify-new-device/index.ts:5,175` mandava `Bearer undefined` para a Resend
 *    e nunca checava `response.ok`;
 *  - `notify-dispute-decision/index.ts:95,141` pulava o envio e gravava na
 *    auditoria a acao `dispute_decision_notification_sent` com `delivered: 0`.
 *
 * E `ScreenCapturesCard.tsx:188,195` lia `data.extracted_text`, campo que a edge
 * nunca devolveu (ela devolve `text`): o OCR nunca mostrou texto na tela, com ou
 * sem credencial, e ainda dava `toast.success`.
 *
 * Teste de fonte, nao de execucao: alcanca os quatro de uma vez e pega
 * regressao em funcao NOVA que repita o padrao.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const RAIZ = path.resolve(__dirname, "../../supabase/functions");
const fonte = (rel: string) => readFileSync(path.join(RAIZ, rel), "utf8");

// Funcoes cujo UNICO proposito depende da credencial: sem ela a resposta certa
// e 503, nao um 200 vazio.
const EXIGEM_503 = ["ocr-screenshot", "notify-new-device", "notify-dispute-decision"];

describe("credencial ausente nao vira sucesso", () => {
  it("nenhuma funcao grava o texto de erro do OCR como se fosse texto extraido", () => {
    for (const dir of readdirSync(RAIZ, { withFileTypes: true })) {
      if (!dir.isDirectory()) continue;
      const arq = path.join(RAIZ, dir.name, "index.ts");
      if (!existsSync(arq)) continue;
      expect(readFileSync(arq, "utf8"), dir.name).not.toMatch(
        /extractedText\s*=\s*['"`]\[OCR service not configured/
      );
    }
  });

  it("as funcoes que dependem da credencial consultam o helper", () => {
    for (const f of EXIGEM_503) {
      const src = fonte(`${f}/index.ts`);
      expect(src, f).toMatch(/_shared\/env\.ts/);
      expect(src, f).toMatch(/credencialAusente/);
    }
  });

  // `escalate-dispute-sla` NAO devolve 503 de proposito: ela tambem avisa pelo
  // Slack, e recusar tudo por falta da chave de push cortaria o canal que
  // funciona. O contrato ali e reportar, nao afirmar sucesso.
  it("escalate-dispute-sla reporta a falta da chave em vez de recusar o ciclo", () => {
    const src = fonte("escalate-dispute-sla/index.ts");
    expect(src).toMatch(/fcm_configured/);
    expect(src).not.toMatch(/status:\s*503/);
  });

  it("ocr-screenshot devolve 503 quando falta a chave, antes de baixar imagem", () => {
    const src = fonte("ocr-screenshot/index.ts");
    const aspas = src.includes("credencialAusente('LOVABLE_API_KEY')") ? "'" : '"';
    const posChecagem = src.indexOf(`credencialAusente(${aspas}LOVABLE_API_KEY${aspas})`);
    const posDownload = src.indexOf("storage");
    expect(posChecagem).toBeGreaterThan(-1);
    expect(posChecagem).toBeLessThan(posDownload);
    expect(src).toMatch(/status:\s*503/);
  });

  it("ocr-screenshot nao responde 200 quando o provedor recusa", () => {
    expect(fonte("ocr-screenshot/index.ts")).toMatch(/ocr_upstream_error/);
  });

  it("notify-new-device confere o response.ok da Resend", () => {
    const src = fonte("notify-new-device/index.ts");
    expect(src).toMatch(/if\s*\(!emailResponse\.ok\)/);
    expect(src).toMatch(/resend_upstream_error/);
  });

  it("notify-dispute-decision nao grava 'sent' sem entrega", () => {
    const src = fonte("notify-dispute-decision/index.ts");
    // A acao passa pelo helper, que escolhe `_sent` ou `_not_sent`.
    expect(src).toMatch(/acaoDeEntrega\(["']dispute_decision_notification["']/);
    expect(src).not.toMatch(/action:\s*'dispute_decision_notification_sent'/);
  });

  it("escalate-dispute-sla so dedupe rodada que entregou, senao bloqueia a reescalada", () => {
    const src = fonte("escalate-dispute-sla/index.ts");
    // a rodada so conta como escalada quando houve entrega (push ou Slack)
    expect(src).toMatch(/delivered >= 1|delivered > 0|slackDelivered > 0/);
    expect(src).toMatch(/sem_entrega/);
    // `escalated` nao pode mais ser incrementado sem entrega nenhuma.
    expect(src).not.toMatch(/^\s{4}escalated \+= 1;$/m);
  });
});

describe("a tela do OCR le o campo que a edge devolve", () => {
  const card = readFileSync(
    path.resolve(__dirname, "../components/ScreenCapturesCard.tsx"),
    "utf8"
  );

  it("usa data.text, nao data.extracted_text", () => {
    expect(card).toMatch(/data\.text/);
    expect(card).not.toMatch(/data\.extracted_text/);
  });

  it("nao anuncia sucesso quando nenhum texto foi encontrado", () => {
    expect(card).toMatch(/Nenhum texto foi encontrado/);
    expect(card).toMatch(/NO TEXT DETECTED/);
  });

  it("mostra o hint da edge, que diz qual secret falta", () => {
    expect(card).toMatch(/data\.hint/);
  });
});
