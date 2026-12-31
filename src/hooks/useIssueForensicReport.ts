import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { forensicCaseKeys } from "@/hooks/useForensicCases";
import { supabase } from "@/integrations/supabase/client";

/** O servidor gera o PDF; a tela so entrega os bytes, sem redesenhar nada. */
export interface LaudoEmitido {
  report_id: string;
  pdf_base64: string;
}

function baixarPdf({ report_id, pdf_base64 }: LaudoEmitido) {
  const bytes = Uint8Array.from(atob(pdf_base64), (c) => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `laudo_${report_id}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}

/** A edge explica a recusa no corpo; o cliente do Supabase so diz "non-2xx". */
async function motivoDaRecusa(erro: unknown): Promise<string> {
  const resposta = (erro as { context?: unknown }).context;
  if (resposta instanceof Response) {
    const corpo = (await resposta.json().catch(() => null)) as { error?: unknown } | null;
    if (typeof corpo?.error === "string") return corpo.error;
  }
  return "Não foi possível emitir o laudo agora. Tente novamente.";
}

/** Emite o laudo no servidor e baixa o PDF. */
export function useIssueForensicReport() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (caseId: string) => {
      const { data, error } = await supabase.functions.invoke<LaudoEmitido>(
        "issue-forensic-report",
        { body: { case_id: caseId } }
      );
      if (error || !data?.pdf_base64) throw new Error(await motivoDaRecusa(error));
      baixarPdf(data);
      return data;
    },
    onSuccess: (laudo) =>
      toast({ title: "Laudo emitido", description: `Código ${laudo.report_id}` }),
    onError: (erro: Error) =>
      toast({
        title: "Não foi possível emitir o laudo",
        description: erro.message,
        variant: "destructive",
      }),
    // Tambem no erro: a emissao pode ter sido registrada antes de o PDF falhar.
    onSettled: (_laudo, _erro, caseId) =>
      queryClient.invalidateQueries({ queryKey: forensicCaseKeys.detail(caseId) }),
  });
}
