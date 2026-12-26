import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  gerarZip,
  montarContainer,
  montarPacotePericial,
  nomeDoPacote,
} from "@/lib/pacotePericial";

export interface EvidenceExport {
  id: string;
  company_id: string | null;
  title: string;
  reason: string;
  scope_from_seq: number;
  scope_to_seq: number;
  filter_module: string | null;
  filter_action: string | null;
  filter_entity_id: string | null;
  item_count: number;
  first_record_hash: string | null;
  last_record_hash: string | null;
  manifest_hash: string | null;
  status: "pendente" | "selado" | "verificado" | "adulterado";
  created_by: string | null;
  created_at: string;
  last_verified_at: string | null;
  last_verification: Record<string, unknown> | null;
}

export interface EvidenceVerification {
  status: string;
  expected_hash: string | null;
  actual_hash: string | null;
  items: number;
  missing: number;
  redacted_after: number;
  checked_at: string;
}

export interface EvidenceRequest {
  title: string;
  reason: string;
  fromSeq: number;
  toSeq: number;
  module?: string;
  action?: string;
  entityId?: string;
}

/**
 * Pacotes de custodia da trilha de auditoria.
 *
 * O selo da cadeia e feito por trigger (`audit_logs_seal`); aqui so se cria o
 * ENVELOPE que prova o que saiu do sistema e se reconfere depois. Toda a
 * autorizacao (so admin) fica nas RPCs, nao aqui.
 */
export function useEvidenceExports() {
  const queryClient = useQueryClient();

  const exportsQuery = useQuery({
    queryKey: ["evidence-exports"],
    queryFn: async (): Promise<EvidenceExport[]> => {
      const { data, error } = await supabase
        .from("evidence_exports")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data ?? []) as EvidenceExport[];
    },
  });

  const createExport = useMutation({
    meta: { silent: true },
    mutationFn: async (req: EvidenceRequest): Promise<string> => {
      const { data, error } = await supabase.rpc("create_evidence_export", {
        p_title: req.title,
        p_reason: req.reason,
        p_from_seq: req.fromSeq,
        p_to_seq: req.toSeq,
        p_company_id: undefined,
        p_filter_module: req.module ?? undefined,
        p_filter_action: req.action ?? undefined,
        p_filter_entity_id: req.entityId ?? undefined,
      });
      if (error) throw error;
      return data as string;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["evidence-exports"] });
    },
  });

  const verifyExport = useMutation({
    meta: { silent: true },
    mutationFn: async (exportId: string): Promise<EvidenceVerification> => {
      const { data, error } = await supabase.rpc("verify_evidence_export", {
        p_export_id: exportId,
      });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      return row as EvidenceVerification;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["evidence-exports"] });
    },
  });

  const downloadManifest = async (item: EvidenceExport) => {
    // Recalcula na hora do download: entregar o manifesto gravado permitiria
    // exportar um recorte ja adulterado.
    const { data, error } = await supabase.rpc("evidence_manifest_for", {
      p_export_id: item.id,
    });
    if (error) throw error;
    const agora = new Date();
    const manifestoTexto = String(data ?? "");

    // Pacote pericial (AFF4-Lite num ZIP): container + manifesto + evidencias +
    // manifest.json com o SHA-256 de cada arquivo. E01 nao se aplica: o
    // export e recorte logico, nao imagem de disco.
    const container = montarContainer({
      exportId: item.id,
      titulo: item.title,
      motivo: item.reason,
      de: item.scope_from_seq,
      ate: item.scope_to_seq,
      registros: item.item_count,
      manifestHash: item.manifest_hash,
      agora,
    });
    const { arquivos } = await montarPacotePericial({
      container,
      manifestoTexto,
      evidencias: JSON.stringify(
        {
          export_id: item.id,
          first_record_hash: item.first_record_hash,
          last_record_hash: item.last_record_hash,
          manifest_hash: item.manifest_hash,
          status: item.status,
          manifest: manifestoTexto,
        },
        null,
        2
      ),
      agora,
    });

    const blob = gerarZip(arquivos);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nomeDoPacote(item.id, agora);
    a.click();
    URL.revokeObjectURL(url);
  };

  return {
    exports: exportsQuery.data ?? [],
    isLoading: exportsQuery.isLoading,
    error: exportsQuery.error,
    createExport,
    verifyExport,
    downloadManifest,
  };
}
