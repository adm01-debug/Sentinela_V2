import React, { useState } from "react";
import { usePasswordResetRequests, PasswordResetRequest } from "@/hooks/usePasswordResetRequests";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  KeyRound,
  Check,
  X,
  Trash2,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Mail,
  User,
  MessageSquare,
  RefreshCw,
  Shield,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { ptBR } from "date-fns/locale";

function getStatusBadge(status: string) {
  switch (status) {
    case "pending":
      return (
        <Badge variant="secondary" className="gap-1">
          <Clock className="h-3 w-3" />
          Pendente
        </Badge>
      );
    case "approved":
      return (
        <Badge variant="default" className="bg-success text-success-foreground gap-1">
          <CheckCircle2 className="h-3 w-3" />
          Aprovado
        </Badge>
      );
    case "rejected":
      return (
        <Badge variant="destructive" className="gap-1">
          <XCircle className="h-3 w-3" />
          Rejeitado
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export function PasswordResetApprovalPanel() {
  const {
    requests,
    pendingRequests,
    approvedRequests,
    rejectedRequests,
    isLoading,
    refetch,
    approveRequest,
    rejectRequest,
    deleteRequest,
    isApproving,
    isRejecting,
    isDeleting,
  } = usePasswordResetRequests();

  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  const [selectedRequest, setSelectedRequest] = useState<PasswordResetRequest | null>(null);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);
  const [notes, setNotes] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const getFilteredRequests = (list: PasswordResetRequest[]) => {
    if (!searchTerm) return list;
    const term = searchTerm.toLowerCase();
    return list.filter(
      (r) => r.user_email.toLowerCase().includes(term) || r.user_name?.toLowerCase().includes(term)
    );
  };

  const handleAction = () => {
    if (!selectedRequest || !actionType) return;

    if (actionType === "approve") {
      approveRequest(
        { id: selectedRequest.id, notes },
        {
          onSuccess: () => {
            setSelectedRequest(null);
            setActionType(null);
            setNotes("");
          },
        }
      );
    } else {
      rejectRequest(
        { id: selectedRequest.id, notes },
        {
          onSuccess: () => {
            setSelectedRequest(null);
            setActionType(null);
            setNotes("");
          },
        }
      );
    }
  };

  const handleDelete = (id: string) => {
    deleteRequest(id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  const renderRequestList = (list: PasswordResetRequest[]) => {
    const filtered = getFilteredRequests(list);

    if (filtered.length === 0) {
      return (
        <div className="text-muted-foreground py-12 text-center">
          <KeyRound className="mx-auto mb-4 h-12 w-12 opacity-50" />
          <p>Nenhuma solicitação encontrada</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {filtered.map((request) => (
          <Card key={request.id} className="hover:bg-muted/50 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <Mail className="text-muted-foreground h-4 w-4" />
                    <span className="truncate font-medium">{request.user_email}</span>
                    {getStatusBadge(request.status)}
                  </div>

                  {request.user_name && (
                    <div className="text-muted-foreground mb-1 flex items-center gap-2 text-sm">
                      <User className="h-3 w-3" />
                      {request.user_name}
                    </div>
                  )}

                  {request.reason && (
                    <div className="text-muted-foreground mb-2 flex items-start gap-2 text-sm">
                      <MessageSquare className="mt-0.5 h-3 w-3" />
                      <span className="line-clamp-2">{request.reason}</span>
                    </div>
                  )}

                  <div className="text-muted-foreground flex items-center gap-4 text-xs">
                    <span>
                      Solicitado{" "}
                      {formatDistanceToNow(new Date(request.requested_at), {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                    {request.reviewed_at && (
                      <span>
                        Revisado{" "}
                        {formatDistanceToNow(new Date(request.reviewed_at), {
                          addSuffix: true,
                          locale: ptBR,
                        })}
                      </span>
                    )}
                  </div>

                  {request.reviewer_notes && (
                    <div className="bg-muted mt-2 rounded-sm p-2 text-sm">
                      <span className="font-medium">Notas: </span>
                      {request.reviewer_notes}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {request.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="default"
                        className="bg-success hover:bg-success-hover text-success-foreground"
                        onClick={() => {
                          setSelectedRequest(request);
                          setActionType("approve");
                        }}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setSelectedRequest(request);
                          setActionType("reject");
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeleteTarget(request.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-primary/20 from-background to-primary/5 bg-gradient-to-br">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 rounded-full p-3">
                <Shield className="text-primary h-6 w-6" />
              </div>
              <div>
                <CardTitle>Aprovação de Reset de Senha</CardTitle>
                <CardDescription>Gerencie solicitações de redefinição de senha</CardDescription>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Atualizar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-warning/10 border-warning/20">
              <CardContent className="p-4 text-center">
                <Clock className="text-warning-text mx-auto mb-2 h-6 w-6" />
                <p className="text-foreground text-2xl font-bold">{pendingRequests.length}</p>
                <p className="text-muted-foreground text-sm">Pendentes</p>
              </CardContent>
            </Card>
            <Card className="bg-success/10 border-success/20">
              <CardContent className="p-4 text-center">
                <CheckCircle2 className="text-success-text mx-auto mb-2 h-6 w-6" />
                <p className="text-foreground text-2xl font-bold">{approvedRequests.length}</p>
                <p className="text-muted-foreground text-sm">Aprovadas</p>
              </CardContent>
            </Card>
            <Card className="bg-destructive/10 border-destructive/20">
              <CardContent className="p-4 text-center">
                <XCircle className="text-destructive mx-auto mb-2 h-6 w-6" />
                <p className="text-foreground text-2xl font-bold">{rejectedRequests.length}</p>
                <p className="text-muted-foreground text-sm">Rejeitadas</p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Search and Tabs */}
      <Card>
        <CardContent className="pt-4">
          <div className="mb-4">
            <div className="relative">
              <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <Input
                placeholder="Buscar por email ou nome..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pending" className="gap-2">
                <Clock className="h-4 w-4" />
                Pendentes
                {pendingRequests.length > 0 && (
                  <Badge variant="secondary">{pendingRequests.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="approved" className="gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Aprovadas
              </TabsTrigger>
              <TabsTrigger value="rejected" className="gap-2">
                <XCircle className="h-4 w-4" />
                Rejeitadas
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="mt-4">
              <ScrollArea className="h-[400px]">{renderRequestList(pendingRequests)}</ScrollArea>
            </TabsContent>

            <TabsContent value="approved" className="mt-4">
              <ScrollArea className="h-[400px]">{renderRequestList(approvedRequests)}</ScrollArea>
            </TabsContent>

            <TabsContent value="rejected" className="mt-4">
              <ScrollArea className="h-[400px]">{renderRequestList(rejectedRequests)}</ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Action Dialog */}
      <Dialog
        open={!!selectedRequest && !!actionType}
        onOpenChange={() => {
          setSelectedRequest(null);
          setActionType(null);
          setNotes("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === "approve" ? "Aprovar Solicitação" : "Rejeitar Solicitação"}
            </DialogTitle>
            <DialogDescription>
              {actionType === "approve"
                ? "Um email com o link de redefinição será enviado ao usuário."
                : "O usuário não será notificado sobre a rejeição."}
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4">
              <div className="bg-muted rounded-lg p-3">
                <p className="font-medium">{selectedRequest.user_email}</p>
                {selectedRequest.user_name && (
                  <p className="text-muted-foreground text-sm">{selectedRequest.user_name}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Notas (opcional)</label>
                <Textarea
                  placeholder="Adicione observações sobre esta decisão..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedRequest(null);
                setActionType(null);
                setNotes("");
              }}
            >
              Cancelar
            </Button>
            <Button
              variant={actionType === "approve" ? "default" : "destructive"}
              onClick={handleAction}
              disabled={isApproving || isRejecting}
            >
              {(isApproving || isRejecting) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {actionType === "approve" ? "Aprovar e Enviar Email" : "Rejeitar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Solicitação?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A solicitação será permanentemente removida.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => deleteTarget && handleDelete(deleteTarget)}
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
