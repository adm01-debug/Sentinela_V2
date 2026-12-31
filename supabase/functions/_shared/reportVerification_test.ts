import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  buildVerificationResult,
  parseVerificationInput,
  type SignatureRow,
} from "./reportVerification.ts";

const SIG_A = "a".repeat(64);
const SIG_B = "b".repeat(64);

const row = (over: Partial<SignatureRow> = {}): SignatureRow => ({
  report_id: "SNL-20260122140530-A1B2C3",
  report_type: "violacoes",
  signature: SIG_A,
  event_count: 42,
  period_label: "01/01/2026 a 31/01/2026",
  created_at: "2026-01-22T14:05:30.000Z",
  ...over,
});

Deno.test("aceita o identificador no formato impresso no PDF", () => {
  const r = parseVerificationInput({ report_id: " SNL-20260122140530-A1B2C3 " });
  assertEquals(r.ok, true);
  if (r.ok) {
    assertEquals(r.reportId, "SNL-20260122140530-A1B2C3");
    assertEquals(r.signature, null);
  }
});

Deno.test("recusa identificador vazio ou fora do formato", () => {
  for (const id of ["", "   ", "123", "SNL", "SNL-", "' OR 1=1 --", "SNL-ab", "../etc/passwd"]) {
    const r = parseVerificationInput({ report_id: id });
    assertEquals(r.ok, false, `${JSON.stringify(id)} deveria ser recusado`);
  }
});

Deno.test("recusa tipo errado sem explodir", () => {
  for (const id of [undefined, null, 42, {}, []]) {
    assertEquals(parseVerificationInput({ report_id: id }).ok, false);
  }
});

Deno.test("assinatura so e aceita como SHA-256 hexadecimal, e normalizada", () => {
  const ok = parseVerificationInput({ report_id: "SNL-ABCD", signature: SIG_A.toUpperCase() });
  assertEquals(ok.ok, true);
  if (ok.ok) assertEquals(ok.signature, SIG_A);

  for (const sig of ["abc", "z".repeat(64), SIG_A + "a"]) {
    assertEquals(parseVerificationInput({ report_id: "SNL-ABCD", signature: sig }).ok, false);
  }
});

Deno.test("assinatura em branco vale como 'nao informada'", () => {
  const r = parseVerificationInput({ report_id: "SNL-ABCD", signature: "   " });
  assertEquals(r.ok, true);
  if (r.ok) assertEquals(r.signature, null);
});

Deno.test("relatorio inexistente nao devolve metadado nenhum", () => {
  const res = buildVerificationResult("SNL-ABCD", SIG_A, null);
  assertEquals(res, {
    found: false,
    signature_matches: null,
    file_matches: null,
    report_id: "SNL-ABCD",
  });
});

Deno.test("assinatura igual confere; diferente nao confere", () => {
  assertEquals(buildVerificationResult("SNL-X", SIG_A, row()).signature_matches, true);
  assertEquals(buildVerificationResult("SNL-X", SIG_B, row()).signature_matches, false);
});

Deno.test("sem assinatura informada o veredito e null, nao 'confere'", () => {
  const res = buildVerificationResult("SNL-X", null, row());
  assertEquals(res.found, true);
  assertEquals(res.signature_matches, null);
});

// Endpoint publico: quem tem so o identificador nao recebe o hash.
Deno.test("a assinatura armazenada NUNCA sai na resposta", () => {
  for (const provided of [null, SIG_A, SIG_B]) {
    const res = buildVerificationResult("SNL-X", provided, row());
    assertEquals(
      JSON.stringify(res).includes(SIG_A),
      false,
      `assinatura armazenada vazou com provided=${provided}`
    );
  }
});

Deno.test("registro sem assinatura gravada nao conta como confere", () => {
  assertEquals(
    buildVerificationResult("SNL-X", SIG_A, row({ signature: null })).signature_matches,
    false
  );
  assertEquals(
    buildVerificationResult("SNL-X", SIG_A, row({ signature: "" })).signature_matches,
    false
  );
});

Deno.test("metadado ausente vira null em vez de undefined", () => {
  const res = buildVerificationResult(
    "SNL-X",
    null,
    row({ report_type: null, event_count: null, period_label: null, created_at: null })
  );
  assertEquals(res.report_type, null);
  assertEquals(res.event_count, null);
  assertEquals(res.period_label, null);
  assertEquals(res.created_at, null);
});

Deno.test("arquivo: confere, nao confere, e sem impressao guardada nao afirma nada", () => {
  const guardada = row({ payload: { file_sha256: SIG_B } });
  const veredito = (linha: SignatureRow, arquivo: string | null) =>
    buildVerificationResult("SNL-X", null, linha, arquivo).file_matches;
  assertEquals(veredito(guardada, SIG_B), true);
  assertEquals(veredito(guardada, SIG_A), false);
  assertEquals(veredito(guardada, null), null);
  assertEquals(veredito(row(), SIG_B), null);
});

Deno.test("arquivo: impressao fora do formato e recusada antes da consulta", () => {
  assertEquals(parseVerificationInput({ report_id: "SNL-ABCD", file_sha256: "abc" }).ok, false);
});
