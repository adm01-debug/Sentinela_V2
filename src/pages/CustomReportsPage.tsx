import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Card, CardContent } from "@/components/ui/card";
import { ButtonLoading } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/PageHeader";
import { label, REPORT_TYPE } from "@/constants/labels";

export default function CustomReportsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("productivity");
  const [description, setDescription] = useState("");

  const {
    data: reports,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["custom-reports"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ai_analysis_reports")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const createReport = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.functions.invoke("generate-report", {
        body: { name, type, description },
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["custom-reports"] });
      toast({ title: "Relatório gerado!" });
      setIsOpen(false);
    },
    onError: (e: Error) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  if (isLoading) return <Skeleton className="h-96" />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Relatórios Personalizados"
        description="Crie e gerencie relatórios customizados"
        showBackButton={false}
        actions={
          <Button onClick={() => setIsOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Relatório
          </Button>
        }
      />
      {isError ? (
        <ErrorEmptyState
          title="Não foi possível carregar os relatórios"
          errorMessage={error instanceof Error ? error.message : undefined}
          onRetry={() => refetch()}
        />
      ) : (reports || []).length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-12 text-center">
            <FileText className="mx-auto mb-4 h-12 w-12 opacity-50" />
            <p>Nenhum relatório encontrado.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reports?.map((r) => (
            <Card key={r.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{label(REPORT_TYPE, r.report_type)}</p>
                  <p className="text-muted-foreground text-sm">
                    {r.summary?.slice(0, 100) || "Sem resumo"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{label(REPORT_TYPE, r.report_type)}</Badge>
                  {r.risk_score != null && (
                    <Badge variant={r.risk_score > 70 ? "destructive" : "default"}>
                      Pontuação: {r.risk_score}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Relatório</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nome</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label>Tipo</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="productivity">Produtividade</SelectItem>
                  <SelectItem value="risk">Risco</SelectItem>
                  <SelectItem value="behavior">Comportamento</SelectItem>
                  <SelectItem value="summary">Resumo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Descrição</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => createReport.mutate()} disabled={createReport.isPending}>
              {createReport.isPending ? <ButtonLoading>Gerando</ButtonLoading> : "Gerar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { CustomReportsPage };
