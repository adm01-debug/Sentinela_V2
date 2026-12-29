import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, FileText } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SearchInput } from "@/components/ui/SearchInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/PageHeader";
import { AuditTrailPanel } from "@/components/audit/AuditTrailPanel";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getErrorMessage } from "@/utils/error";
import { label, AUDIT_EVENT } from "@/constants/labels";

interface AuditEvent {
  id: string;
  type: string;
  detail: string;
  ip?: string | null;
  created_at: string;
  source: "security" | "settings";
}

export default function AuditLogPage() {
  const [search, setSearch] = useState("");
  const [eventType, setEventType] = useState("all");
  const [tab, setTab] = useState("all");

  const {
    data: events,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["audit-log-combined", eventType],
    queryFn: async (): Promise<AuditEvent[]> => {
      const results: AuditEvent[] = [];

      // Security events (login, logout, failed_login, etc.)
      let secQuery = supabase
        .from("login_security_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (
        eventType !== "all" &&
        ["login", "logout", "failed_login", "password_reset"].includes(eventType)
      ) {
        secQuery = secQuery.eq("event_type", eventType);
      }
      // O erro NAO pode ser descartado: `data: null` com `error` preenchido
      // (falta de permissao na RLS, por exemplo) fazia a tela dizer "Nenhum
      // evento encontrado". Num log de auditoria, "nao houve evento" e "voce
      // nao pode ver os eventos" sao coisas diferentes, e confundir as duas e
      // risco de conformidade.
      const { data: secData, error: secError } = await secQuery;
      if (secError) throw secError;
      for (const e of secData ?? []) {
        results.push({
          id: e.id,
          type: e.event_type,
          detail: e.user_agent?.slice(0, 80) || "N/A",
          ip: e.ip_address,
          created_at: e.created_at,
          source: "security",
        });
      }

      // Settings audit log
      let settingsQuery = supabase
        .from("settings_audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (eventType !== "all" && ["create", "update", "delete"].includes(eventType)) {
        settingsQuery = settingsQuery.eq("action", eventType);
      }
      const { data: settingsData, error: settingsError } = await settingsQuery;
      if (settingsError) throw settingsError;
      for (const e of settingsData ?? []) {
        results.push({
          id: e.id,
          type: `settings.${e.action}`,
          detail: `${e.entity_type}: ${e.entity_name || e.entity_id}`,
          ip: null,
          created_at: e.created_at,
          source: "settings",
        });
      }

      return results.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    },
  });

  const filtered = (events || [])
    .filter((e) => tab === "all" || e.source === tab)
    .filter(
      (e) =>
        !search ||
        e.type.includes(search) ||
        e.detail.toLowerCase().includes(search.toLowerCase()) ||
        e.ip?.includes(search)
    );

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 5,
  });

  if (isLoading && tab !== "data") return <Skeleton className="h-96" />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Logs de Auditoria"
        description="Histórico completo de ações e eventos do sistema"
        showBackButton={false}
      />

      <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap" hidden={tab === "data"}>
        <SearchInput
          placeholder="Buscar por tipo, detalhe ou IP..."
          value={search}
          onChange={setSearch}
          className="min-w-[200px] flex-1 lg:max-w-xs"
        />
        <Select value={eventType} onValueChange={setEventType}>
          <SelectTrigger className="h-9 w-[180px]" aria-label="Tipo de evento">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="login">Login</SelectItem>
            <SelectItem value="logout">Logout</SelectItem>
            <SelectItem value="failed_login">Login Falho</SelectItem>
            <SelectItem value="password_reset">Reset Senha</SelectItem>
            <SelectItem value="create">Criação</SelectItem>
            <SelectItem value="update">Atualização</SelectItem>
            <SelectItem value="delete">Exclusão</SelectItem>
          </SelectContent>
        </Select>
        <div className="lg:ml-auto">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="all">Todos ({events?.length ?? 0})</TabsTrigger>
              <TabsTrigger value="security">
                Segurança ({events?.filter((e) => e.source === "security").length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="settings">
                Configurações ({events?.filter((e) => e.source === "settings").length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="data">Alterações de cadastro</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {tab === "data" && (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="all">Todos ({events?.length ?? 0})</TabsTrigger>
            <TabsTrigger value="security">
              Segurança ({events?.filter((e) => e.source === "security").length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="settings">
              Configurações ({events?.filter((e) => e.source === "settings").length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="data">Alterações de cadastro</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      {tab === "data" ? (
        <AuditTrailPanel />
      ) : isError ? (
        <Card>
          <CardContent className="text-destructive py-12 text-center">
            <AlertTriangle className="mx-auto mb-4 h-12 w-12 opacity-70" aria-hidden />
            <p className="font-medium">Não foi possível carregar a trilha de auditoria.</p>
            <p className="text-muted-foreground mt-1 text-sm">{getErrorMessage(error)}</p>
            <p className="text-muted-foreground mt-3 text-xs">
              Isto não significa que não houve eventos — a consulta falhou.
            </p>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-12 text-center">
            <FileText className="mx-auto mb-4 h-12 w-12 opacity-50" />
            <p>Nenhum evento encontrado.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div
              ref={parentRef}
              className="h-[60dvh] min-h-[320px] overflow-auto lg:h-[calc(100dvh-280px)]"
            >
              <div
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                  width: "100%",
                  position: "relative",
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const event = filtered[virtualRow.index];
                  return (
                    <div
                      key={`${event.source}-${event.id}`}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                      className="hover:bg-accent/50 flex items-center justify-between border-b p-4 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-2">
                          <Badge
                            variant={event.source === "security" ? "destructive" : "outline"}
                            className="min-w-0"
                          >
                            <span className="truncate" title={label(AUDIT_EVENT, event.type)}>
                              {label(AUDIT_EVENT, event.type)}
                            </span>
                          </Badge>
                          {event.ip && (
                            <span className="text-muted-foreground hidden text-xs sm:inline">
                              IP: {event.ip}
                            </span>
                          )}
                          <Badge variant="secondary" className="shrink-0 text-xs">
                            {event.source === "security" ? "Segurança" : "Config"}
                          </Badge>
                        </div>
                        {event.ip && (
                          <span className="text-muted-foreground mt-1 block text-xs sm:hidden">
                            IP: {event.ip}
                          </span>
                        )}
                        <p className="text-muted-foreground mt-1 truncate text-sm">
                          {event.detail}
                        </p>
                      </div>
                      <span className="text-muted-foreground ml-4 text-xs whitespace-nowrap">
                        {format(new Date(event.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export { AuditLogPage };
