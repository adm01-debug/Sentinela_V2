import { memo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  MessageSquare,
  Send,
  MoreHorizontal,
  Pencil,
  Trash2,
  Loader2,
  CheckCircle,
  Eye,
  Search,
  XCircle,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import {
  useViolationComments,
  useCreateViolationComment,
  useUpdateViolationComment,
  useDeleteViolationComment,
  ViolationComment,
} from "@/hooks/useViolationComments";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

// Action and status configs
const actionConfig = {
  acknowledge: { label: "Reconhecido", icon: "👁️" },
  investigate: { label: "Em investigação", icon: "🔍" },
  escalate: { label: "Escalado", icon: "⚠️" },
  resolve: { label: "Resolvido", icon: "✅" },
  dismiss: { label: "Dispensado", icon: "❌" },
  reopen: { label: "Reaberto", icon: "🔄" },
};

const statusConfig: Record<string, { label: string; color: string }> = {
  open: { label: "Aberto", color: "bg-yellow-500 text-white" },
  acknowledged: { label: "Reconhecido", color: "bg-blue-500 text-white" },
  investigating: { label: "Em Investigação", color: "bg-purple-500 text-white" },
  resolved: { label: "Resolvido", color: "bg-green-500 text-white" },
  dismissed: { label: "Dispensado", color: "bg-gray-500 text-white" },
};

interface ViolationCommentsPanelProps {
  violationId: string;
  currentStatus?: string;
}

function ViolationCommentsPanelBase({
  violationId,
  currentStatus = "open",
}: ViolationCommentsPanelProps) {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [comentarioARemover, setComentarioARemover] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  const { data: comments, isLoading: loadingComments } = useViolationComments(violationId);

  const createComment = useCreateViolationComment();
  const updateComment = useUpdateViolationComment();
  const deleteComment = useDeleteViolationComment();

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    createComment.mutate(
      { violation_id: violationId, content: newComment },
      { onSuccess: () => setNewComment("") }
    );
  };

  const handleEditComment = (commentId: string) => {
    if (!editContent.trim()) return;
    updateComment.mutate(
      { id: commentId, content: editContent },
      {
        onSuccess: () => {
          setEditingId(null);
          setEditContent("");
        },
      }
    );
  };

  const status = statusConfig[currentStatus] || statusConfig.open;

  return (
    <div className="space-y-4">
      {/* Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-sm">Status:</span>
          <Badge className={status.color}>{status.label}</Badge>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              Ações
              <MoreHorizontal className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {currentStatus === "open" && (
              <DropdownMenuItem>
                <Eye className="mr-2 h-4 w-4" />
                Reconhecer
              </DropdownMenuItem>
            )}
            {["open", "acknowledged"].includes(currentStatus) && (
              <DropdownMenuItem>
                <Search className="mr-2 h-4 w-4" />
                Investigar
              </DropdownMenuItem>
            )}
            <DropdownMenuItem>
              <AlertTriangle className="mr-2 h-4 w-4" />
              Escalar
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {!["resolved", "dismissed"].includes(currentStatus) && (
              <>
                <DropdownMenuItem>
                  <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                  Resolver
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <XCircle className="mr-2 h-4 w-4 text-gray-500" />
                  Dispensar
                </DropdownMenuItem>
              </>
            )}
            {["resolved", "dismissed"].includes(currentStatus) && (
              <DropdownMenuItem>
                <RotateCcw className="mr-2 h-4 w-4 text-red-500" />
                Reabrir
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Separator />

      {/* Comments */}
      <div className="space-y-4">
        <h4 className="flex items-center gap-2 text-sm font-medium">
          <MessageSquare className="h-4 w-4" />
          Comentários ({comments?.length || 0})
        </h4>

        {loadingComments ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : (
          <div className="max-h-[300px] space-y-3 overflow-y-auto">
            {comments?.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">
                    {(comment.user?.full_name || comment.user?.email || "?")
                      .substring(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {comment.user?.full_name || comment.user?.email}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {formatDistanceToNow(new Date(comment.created_at), {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                    {comment.updated_at !== comment.created_at && (
                      <span className="text-muted-foreground text-xs">(editado)</span>
                    )}
                    {comment.is_internal && (
                      <Badge variant="outline" className="text-xs">
                        Interno
                      </Badge>
                    )}
                  </div>

                  {editingId === comment.id ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="min-h-[60px]"
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleEditComment(comment.id)}>
                          Salvar
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm">{comment.content}</p>
                  )}
                </div>

                {comment.user_id === user?.id && editingId !== comment.id && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <MoreHorizontal className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setEditingId(comment.id);
                          setEditContent(comment.content);
                        }}
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => setComentarioARemover(comment.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            ))}

            {(!comments || comments.length === 0) && (
              <p className="text-muted-foreground py-4 text-center text-sm">
                Nenhum comentário ainda
              </p>
            )}
          </div>
        )}

        {/* Add comment */}
        <div className="flex gap-2">
          <Textarea
            placeholder="Adicionar comentário..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-[60px]"
          />
          <Button
            onClick={handleAddComment}
            disabled={!newComment.trim() || createComment.isPending}
            className="self-end"
          >
            {createComment.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      <AlertDialog
        open={comentarioARemover !== null}
        onOpenChange={(isOpen) => !isOpen && setComentarioARemover(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir este comentário?</AlertDialogTitle>
            <AlertDialogDescription>
              O comentário sai do histórico da ocorrência e não pode ser recuperado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteComment.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteComment.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (!comentarioARemover) return;
                deleteComment.mutate(
                  { id: comentarioARemover, violationId },
                  { onSettled: () => setComentarioARemover(null) }
                );
              }}
            >
              {deleteComment.isPending ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export const ViolationCommentsPanel = memo(ViolationCommentsPanelBase);
