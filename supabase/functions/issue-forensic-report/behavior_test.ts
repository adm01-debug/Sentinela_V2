// Teste de comportamento da edge issue-forensic-report: handler real, banco em
// memoria via import map. A conferencia usa as regras reais do portal publico
// (_shared/reportVerification.ts), entao prova o caminho emitir -> verificar.

import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  buildVerificationResult,
  parseVerificationInput,
  type SignatureRow,
} from "../_shared/reportVerification.ts";
import { assinar, sha256Hex } from "../_shared/forensicReport.ts";
import { resetState, state, type Row } from "./test_stubs/db.ts";

const importMapInUse = (() => {
  try {
    return Deno.env.get("DENO_TEST_IMPORT_MAP") === "issue-forensic-report";
  } catch {
    return false;
  }
})();
const edge: { handleRequest?: (req: Request) => Promise<Response> } = importMapInUse
  ? await import("./index.ts")
  : {};
const handleRequest = edge.handleRequest!;
const ignore = !importMapInUse;

const EMPRESA_A = "11111111-1111-4111-8111-111111111111";
const EMPRESA_B = "33333333-3333-4333-8333-333333333333";
const CASO = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

let usuario = 0;

function preparar(caso: Row = {}, eventos = 2) {
  usuario += 1; // a cota e por usuario: cada caso de teste usa o seu
  resetState(
    {
      forensic_cases: [
        {
          id: CASO,
          company_id: EMPRESA_A,
          title: "Vazamento de proposta",
          summary: "Resumo sigiloso",
          severity: "high",
          status: "investigating",
          employee_name: "Fulano de Tal",
          due_at: null,
          resolution: null,
          closed_at: null,
          created_at: "2026-12-01T10:00:00Z",
          ...caso,
        },
      ],
      forensic_case_events: Array.from({ length: eventos }, (_, i) => ({
        case_id: CASO,
        company_id: EMPRESA_A,
        source: "dlp_incident",
        source_id: `dlp-${i}`,
        occurred_at: "2026-12-01T09:00:00Z",
        label: null,
        created_at: "2026-12-01T10:00:00Z",
      })),
      forensic_case_activity: [
        {
          case_id: CASO,
          company_id: EMPRESA_A,
          action: "case_opened",
          created_at: "2026-12-01T10:00:00Z",
        },
      ],
      report_signatures: [],
    },
    `admin-${usuario}`
  );
}

const pedir = (corpo: unknown = { case_id: CASO }) =>
  handleRequest(
    new Request("https://edge.local/issue-forensic-report", {
      method: "POST",
      headers: { Authorization: "Bearer token", "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    })
  );

const bytesDe = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

const conferir = (reportId: string, signature: string, arquivo?: string) => {
  const entrada = parseVerificationInput({
    report_id: reportId,
    signature,
    file_sha256: arquivo,
  });
  assert(entrada.ok);
  const linha = state.tables.report_signatures.find((r) => r.report_id === entrada.reportId);
  return buildVerificationResult(
    entrada.reportId,
    entrada.signature,
    (linha ?? null) as SignatureRow | null,
    entrada.fileHash
  );
};

Deno.test({
  name: "emitir grava uma assinatura, registra no caso e o portal confere",
  ignore,
  fn: async () => {
    preparar();
    const res = await pedir();
    const corpo = await res.json();

    assertEquals(res.status, 200);
    assertEquals(state.tables.report_signatures.length, 1);
    assertEquals(state.tables.report_signatures[0].event_count, 2);
    assertEquals(corpo.conteudo.eventos.length, 2);
    assertEquals(corpo.signature, await assinar(corpo.conteudo));

    const trilha = state.tables.forensic_case_activity.at(-1)!;
    assertEquals(trilha.action, "report_issued");
    assertEquals((trilha.detail as Row).report_id, corpo.report_id);

    const veredito = conferir(corpo.report_id, corpo.signature);
    assertEquals([veredito.found, veredito.signature_matches], [true, true]);
  },
});

Deno.test({
  name: "assinatura com um caractere trocado nao confere",
  ignore,
  fn: async () => {
    preparar();
    const { report_id, signature } = await (await pedir()).json();
    const trocada = (signature[0] === "a" ? "b" : "a") + signature.slice(1);
    assertEquals(conferir(report_id, trocada).signature_matches, false);
  },
});

Deno.test({
  name: "conteudo alterado muda a assinatura",
  ignore,
  fn: async () => {
    preparar();
    const { conteudo, signature } = await (await pedir()).json();
    conteudo.caso.employee_name = "Outra Pessoa";
    assert((await assinar(conteudo)) !== signature);
  },
});

Deno.test({
  name: "conteudo do caso nao entra na tabela lida pela empresa toda",
  ignore,
  fn: async () => {
    preparar();
    await pedir();
    const gravado = JSON.stringify(state.tables.report_signatures);
    for (const sigilo of ["Fulano de Tal", "Resumo sigiloso", "Vazamento de proposta"]) {
      assert(!gravado.includes(sigilo), `vazou: ${sigilo}`);
    }
  },
});

Deno.test({
  name: "quem nao pode emitir e recusado sem gravar nada",
  ignore,
  fn: async () => {
    const recusas: Array<[number, () => void, unknown?]> = [
      [401, () => (state.userId = null)],
      [403, () => (state.isAdmin = false)],
      [403, () => (state.companyId = null)],
      [404, () => (state.companyId = EMPRESA_B)],
      [400, () => {}, { case_id: "nao-e-uuid" }],
      [400, () => {}, {}],
    ];
    for (const [status, ajustar, corpo] of recusas) {
      preparar();
      ajustar();
      assertEquals((await pedir(corpo)).status, status);
      assertEquals(state.tables.report_signatures.length, 0);
    }
  },
});

Deno.test({
  name: "sem registro no caso, a assinatura e desfeita",
  ignore,
  fn: async () => {
    preparar();
    state.falhaNoInsert = ["forensic_case_activity"];
    assertEquals((await pedir()).status, 503);
    assertEquals(state.tables.report_signatures.length, 0);
  },
});

Deno.test({
  name: "caso no teto de linhas e recusado em vez de sair incompleto",
  ignore,
  fn: async () => {
    preparar({}, 1000);
    assertEquals((await pedir()).status, 422);
    assertEquals(state.tables.report_signatures.length, 0);
  },
});

Deno.test({
  name: "o PDF emitido confere e qualquer byte alterado nao confere",
  ignore,
  fn: async () => {
    preparar();
    const { report_id, signature, pdf_base64 } = await (await pedir()).json();
    const pdf = bytesDe(pdf_base64);
    assertEquals(new TextDecoder().decode(pdf.slice(0, 5)), "%PDF-");

    const inteiro = await sha256Hex(pdf);
    assertEquals(conferir(report_id, signature, inteiro).file_matches, true);
    pdf[pdf.length - 2] ^= 1;
    const mexido = conferir(report_id, signature, await sha256Hex(pdf));
    assertEquals([mexido.signature_matches, mexido.file_matches], [true, false]);
    assertEquals(conferir(report_id, signature).file_matches, null);
  },
});
