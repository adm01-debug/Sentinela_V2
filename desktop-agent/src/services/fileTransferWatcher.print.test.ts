import { describe, expect, it } from "vitest";

import { buildPrintEvent, printTimestamp, type PrintJobRow } from "./fileTransferWatcher";

// O canal `print` existia no tipo e no schema de `ingest-file-transfer`,
// mas o agente nunca o emitia: todo trabalho impresso saia do DLP sem
// registro. Estes testes travam o contrato do evento.
const job: PrintJobRow = {
  Id: 42,
  DocumentName: "C:\\Users\\ana\\Documents\\Contrato Cliente.pdf",
  UserName: "ana.souza",
  PrinterName: "HP LaserJet M404",
  SubmittedTime: "2026-12-16T14:02:11.000Z",
  TotalPages: 7,
  Size: 184320,
};

describe("canal print no fileTransferWatcher", () => {
  it("monta o evento com canal, destino e nome do documento", () => {
    const event = buildPrintEvent(job, job.DocumentName as string);

    expect(event.channel).toBe("print");
    expect(event.direction).toBe("out");
    expect(event.file_name).toBe("Contrato Cliente.pdf");
    expect(event.file_extension).toBe("pdf");
    expect(event.file_size_bytes).toBe(184320);
    expect(event.destination_path).toBe("HP LaserJet M404");
    expect(event.occurred_at).toBe("2026-12-16T14:02:11.000Z");
  });

  it("leva impressora, paginas e dono do trabalho para o metadado", () => {
    const event = buildPrintEvent(job, job.DocumentName as string);

    expect(event.metadata).toMatchObject({
      job_id: "42",
      printer: "HP LaserJet M404",
      total_pages: 7,
      owner: "ana.souza",
      document_name: job.DocumentName,
    });
  });

  it("sem nome de impressora cai no rotulo generico", () => {
    const event = buildPrintEvent({ ...job, PrinterName: null }, "sem_extensao");

    expect(event.destination_path).toBe("impressora desconhecida");
    expect(event.file_extension).toBeUndefined();
  });

  it("interpreta SubmittedTime nos dois formatos e tem fallback", () => {
    expect(printTimestamp("/Date(1734372000000)/")).toBe("2024-12-16T18:00:00.000Z");
    expect(printTimestamp("2026-12-16T14:02:11.000Z")).toBe("2026-12-16T14:02:11.000Z");

    const fallback = printTimestamp("formato desconhecido", new Date("2026-01-02T03:04:05.000Z"));
    expect(fallback).toBe("2026-01-02T03:04:05.000Z");
  });
});
