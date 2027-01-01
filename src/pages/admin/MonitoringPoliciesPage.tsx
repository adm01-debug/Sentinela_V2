import { Camera, Loader2, Pencil, Power, PowerOff, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { StatCard } from "@/components/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { CapturaConsentCard } from "@/components/monitoring/CapturaConsentCard";
import { useMonitoringPoliciesPage } from "@/hooks/useMonitoringPoliciesPage";

import { SearchInput } from "@/components/ui/SearchInput";
export default function MonitoringPoliciesPage() {
  const {
    searchTerm,
    setSearchTerm,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    deletingPolicy,
    setDeletingPolicy,
    policies,
    stats,
    isLoading,
    isError,
    refetch,
    isDeleting,
    handleOpenEdit,
    handleDelete,
  } = useMonitoringPoliciesPage();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Políticas de monitoramento"
        description="Só o que o agente instalado respeita: captura de tela (intervalo e privacidade) e teclado."
        showBackButton={false}
      />

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Captura de tela</CardTitle>
          <CardDescription>
            Liga/desliga, intervalo e desfoque de dados sensíveis ficam em um só lugar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" variant="outline" asChild>
            <Link to="/admin/screen-capture-privacy">
              <Camera className="mr-2 h-4 w-4" />
              Editar captura de tela
            </Link>
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          compact
          title="Políticas lidas pelo agente"
          value={stats.total}
          icon={ShieldCheck}
        />
        <StatCard compact title="Ativas" value={stats.active} icon={Power} />
        <StatCard compact title="Com captura de tela" value={stats.withScreenshots} icon={Camera} />
      </div>

      <CapturaConsentCard />

      <Card>
        <CardHeader>
          <CardTitle>Configurações cadastradas</CardTitle>
          <CardDescription>
            Só aparecem as duas chaves que o agente instalado recebe: captura de tela e teclado.
          </CardDescription>
          <SearchInput
            className="max-w-sm"
            value={searchTerm}
            onChange={(v) => setSearchTerm(v)}
            aria-label="Buscar por nome"
            placeholder="Buscar por nome"
          />
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-muted-foreground flex items-center justify-center py-12">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Carregando politicas...
            </div>
          ) : isError && policies.length === 0 ? (
            <ErrorEmptyState
              title="Não foi possível carregar as políticas"
              errorMessage="As políticas de monitoramento não puderam ser carregadas agora."
              onRetry={() => void refetch()}
            />
          ) : policies.length === 0 ? (
            <div className="text-muted-foreground py-12 text-center text-sm">
              {searchTerm
                ? "Nenhuma política encontrada para essa busca."
                : "Nenhuma política cadastrada. Crie a primeira para definir o que os aparelhos coletam."}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Política</TableHead>
                  <TableHead>Captura</TableHead>
                  <TableHead>Teclado</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {policies.map((policy) => (
                  <TableRow key={policy.id}>
                    <TableCell>
                      <div className="max-w-[280px] truncate font-medium" title={policy.name}>
                        {policy.name}
                      </div>
                      {policy.description ? (
                        <div
                          className="text-muted-foreground max-w-[280px] truncate text-xs"
                          title={policy.description}
                        >
                          {policy.description}
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell className="py-1 whitespace-nowrap">
                      {policy.screenshot_interval > 0
                        ? `a cada ${policy.screenshot_interval}s`
                        : "desligada"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {policy.keystroke_tracking ? "Ligado" : "Desligado"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={policy.is_active ? "default" : "outline"}>
                        {policy.is_active ? "Ativa" : "Inativa"}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-1 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8"
                          onClick={() => handleOpenEdit(policy)}
                          aria-label={`Editar ${policy.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {policy.is_active ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8"
                            onClick={() => {
                              setDeletingPolicy(policy);
                              setIsDeleteDialogOpen(true);
                            }}
                            aria-label={`Desativar ${policy.name}`}
                          >
                            <PowerOff className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8"
                            onClick={() => {
                              setDeletingPolicy(policy);
                              handleDelete(true);
                            }}
                            aria-label={`Reativar ${policy.name}`}
                          >
                            <Power className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);
          if (!open) setDeletingPolicy(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Desativar política</DialogTitle>
            <DialogDescription>
              A política &quot;{deletingPolicy?.name}&quot; será marcada como inativa e deixa de ser
              aplicada aos aparelhos. A configuração e preservada e pode ser reativada depois.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={() => handleDelete(false)} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Desativar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
