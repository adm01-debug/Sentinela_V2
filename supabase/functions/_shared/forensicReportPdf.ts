/**
 * PDF do laudo forense, gerado no servidor para que a impressao digital do
 * arquivo (SHA-256 dos bytes) seja calculada por quem o emitiu, e nao por quem
 * o baixa. O portal compara essa impressao com a do arquivo apresentado.
 */
import { jsPDF } from "npm:jspdf@4.2.1";
import { autoTable } from "npm:jspdf-autotable@5.0.7";
import QRCode from "npm:qrcode@1.5.4";
import {
  ROTULO_DA_ACAO,
  ROTULO_DA_FONTE,
  ROTULO_DA_SEVERIDADE,
  ROTULO_DA_SITUACAO,
} from "./forensicLabels.ts";
import type { ConteudoDoLaudo } from "./forensicReport.ts";

const MARGEM = 14;
const ESCURO: [number, number, number] = [15, 23, 42];
const APAGADO: [number, number, number] = [100, 116, 139];

const formato = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const dataHora = (iso: string | null) =>
  iso ? formato.format(new Date(iso)).replace(",", "") : "—";

export function urlDeVerificacao(base: string, reportId: string, signature: string): string {
  const busca = new URLSearchParams({ id: reportId, sig: signature });
  return `${base.replace(/\/$/, "")}/verify-report?${busca}`;
}

/** Falha ao gerar o QR derruba a emissao: laudo sem QR nao e conferivel. */
export async function montarLaudoPdf(
  conteudo: ConteudoDoLaudo,
  signature: string,
  base: string
): Promise<Uint8Array<ArrayBuffer>> {
  const { caso, eventos, atividades, emitido_em, report_id } = conteudo;
  const url = urlDeVerificacao(base, report_id, signature);
  const qr = await QRCode.toDataURL(url, { width: 320, margin: 1, errorCorrectionLevel: "M" });

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const largura = doc.internal.pageSize.getWidth();
  const altura = doc.internal.pageSize.getHeight();
  const tabela = { margin: { left: MARGEM, right: MARGEM, bottom: 18 }, styles: { fontSize: 9 } };
  const fimDaTabela = () =>
    (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  doc
    .setFont("helvetica", "bold")
    .setFontSize(16)
    .setTextColor(...ESCURO);
  doc.text("Laudo de caso forense", MARGEM, 20);
  doc.setFont("helvetica", "normal").setFontSize(9);
  doc.text(`Código: ${report_id}`, MARGEM, 27);
  doc.text(`Emitido em: ${dataHora(emitido_em)} (horário de Brasília)`, MARGEM, 32);
  doc.addImage(qr, "PNG", largura - MARGEM - 32, 10, 32, 32);

  autoTable(doc, {
    ...tabela,
    startY: 46,
    theme: "grid",
    columnStyles: { 0: { cellWidth: 38, fontStyle: "bold" } },
    body: [
      ["Caso", caso.title],
      ["Funcionário", caso.employee_name ?? "—"],
      ["Severidade", ROTULO_DA_SEVERIDADE[caso.severity] ?? caso.severity],
      ["Situação", ROTULO_DA_SITUACAO[caso.status] ?? caso.status],
      ["Aberto em", dataHora(caso.created_at)],
      ["Prazo", dataHora(caso.due_at)],
      ["Encerrado em", dataHora(caso.closed_at)],
      ["Resumo", caso.summary ?? "—"],
      ["Conclusão", caso.resolution ?? "—"],
    ],
  });

  autoTable(doc, {
    ...tabela,
    startY: fimDaTabela() + 8,
    head: [[`Eventos vinculados (${eventos.length})`, "Identificador", "Descrição", "Ocorrido em"]],
    body: eventos.length
      ? eventos.map((e) => [
          ROTULO_DA_FONTE[e.source] ?? e.source,
          e.source_id,
          e.label ?? "—",
          dataHora(e.occurred_at),
        ])
      : [["Nenhum evento vinculado", "", "", ""]],
  });

  autoTable(doc, {
    ...tabela,
    startY: fimDaTabela() + 8,
    head: [["Histórico do caso", "Data"]],
    body: atividades.map((a) => [ROTULO_DA_ACAO[a.action] ?? a.action, dataHora(a.created_at)]),
  });

  autoTable(doc, {
    ...tabela,
    startY: fimDaTabela() + 8,
    head: [["Como conferir este laudo"]],
    body: [
      [
        "Aponte a câmera para o QR code da primeira página ou abra o endereço abaixo. No portal, escolha este arquivo PDF para conferir se ele foi alterado depois da emissão.",
      ],
      [url],
      [`Assinatura SHA-256 do conteúdo: ${signature}`],
    ],
  });

  const paginas = doc.getNumberOfPages();
  for (let i = 1; i <= paginas; i++) {
    doc.setPage(i);
    doc.setFontSize(8).setTextColor(...APAGADO);
    doc.text(`Sentinela · Confidencial · ${report_id}`, MARGEM, altura - 8);
    doc.text(`Página ${i} de ${paginas}`, largura - MARGEM, altura - 8, { align: "right" });
  }
  return new Uint8Array(doc.output("arraybuffer"));
}
