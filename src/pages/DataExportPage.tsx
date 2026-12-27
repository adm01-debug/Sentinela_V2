import { useState } from "react";
import { Download, FileDown, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

// A edge `export-data` responde com o arquivo no corpo e
// `Content-Disposition: attachment`. `functions.invoke` descarta esse corpo,
// por isso a chamada usa fetch direto e converte a resposta em download.
async function downloadExport(body: Record<string, string | undefined>) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sessão expirada. Faça login novamente.");

  const url = `${import.meta.env.VITE_SUPABASE_URL as string}/functions/v1/export-data`;
  const anonKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ?? "";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: anonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let message = `Falha ao exportar (HTTP ${res.status})`;
    try {
      const payload = await res.json();
      if (payload?.error) message = String(payload.error);
    } catch {
      // resposta sem JSON: mantém a mensagem do status
    }
    throw new Error(message);
  }

  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") ?? "";
  const match = /filename="?([^";]+)"?/.exec(disposition);
  const filename = match?.[1] ?? `${body.type}_export.${body.format}`;

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);

  return filename;
}

const EXPORT_TYPES = [
  { value: "employees", label: "Funcionários", icon: FileText },
  { value: "activities", label: "Atividades", icon: FileSpreadsheet },
  { value: "violations", label: "Violações", icon: FileDown },
  { value: "devices", label: "Dispositivos", icon: FileDown },
  { value: "keystroke_logs", label: "Logs de Teclas", icon: FileDown },
  { value: "click_logs", label: "Logs de Cliques", icon: FileDown },
];

export default function DataExportPage() {
  const { toast } = useToast();
  const [dataType, setDataType] = useState("employees");
  const [format, setFormat] = useState("csv");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const filename = await downloadExport({
        type: dataType,
        format,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      });
      toast({
        title: "Exportação concluída!",
        description: `Arquivo ${filename} baixado (${EXPORT_TYPES.find((t) => t.value === dataType)?.label}).`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Falha ao exportar dados";
      toast({ title: "Erro na exportação", description: message, variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exportação de Dados"
        description="Exporte relatórios e dados do sistema"
        showBackButton={false}
      />

      <Card>
        <CardHeader>
          <CardTitle>Configurar Exportação</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Tipo de Dados</Label>
            <Select value={dataType} onValueChange={setDataType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EXPORT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Formato</Label>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV</SelectItem>
                <SelectItem value="json">JSON</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Data Início</Label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div>
              <Label>Data Fim</Label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
          </div>
          <Button onClick={handleExport} disabled={isExporting} className="w-full">
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            {isExporting ? "Exportando..." : "Exportar"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export { DataExportPage };
