import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Linha do tempo forense unificada.
 *
 * O detalhe do funcionário mostra cada fonte numa aba propria (acoes, infracoes,
 * capturas). Para investigar um incidente o RH/juridico precisa da historia em
 * ordem cronologica, com a origem de cada evento — e o que este hook monta.
 *
 * Cada fonte e consultada com o proprio filtro e limitada em `janela` registros;
 * a ordenacao e a fusao acontecem no cliente porque as tabelas usam nomes de
 * coluna de data diferentes (`created_at`, `captured_at`, `detected_at`,
 * `last_activity`). A RLS de cada tabela continua valendo: fonte sem permissao
 * volta erro e aparece como aviso, nunca como "sem eventos".
 */
export type ForensicSource = "acoes" | "infracoes" | "dlp" | "capturas" | "sessoes";

export interface ForensicEvent {
  id: string;
  fonte: ForensicSource;
  quando: string;
  titulo: string;
  detalhe: string | null;
  severidade: "low" | "medium" | "high" | "critical" | null;
}

export interface ForensicTimeline {
  eventos: ForensicEvent[];
  /** Motivo de cada fonte que nao respondeu, na ordem das fontes consultadas. */
  falhas: string[];
  filtros: { funcionário: string | null };
}

const SEVERIDADES = ["low", "medium", "high", "critical"] as const;

function severidade(valor: string | null | undefined): ForensicEvent["severidade"] {
  return (SEVERIDADES as readonly string[]).includes(valor ?? "")
    ? (valor as ForensicEvent["severidade"])
    : null;
}

function ordenar(a: ForensicEvent, b: ForensicEvent): number {
  return new Date(b.quando).getTime() - new Date(a.quando).getTime();
}

type Fonte = { eventos: ForensicEvent[]; erro: string | null };

async function ações(employeeId: string, janela: number): Promise<Fonte> {
  const { data, error } = await supabase
    .from("settings_audit_log")
    .select("id, created_at, action, entity_type, user_email, entity_name")
    .eq("entity_type", "employees")
    .eq("entity_id", employeeId)
    .order("created_at", { ascending: false })
    .limit(janela);

  if (error) return { eventos: [], erro: error.message };
  return {
    erro: null,
    eventos: (data ?? []).map((row) => ({
      id: `acao:${row.id}`,
      fonte: "acoes" as const,
      quando: row.created_at,
      titulo: `${row.action} em ${row.entity_type}`,
      detalhe: row.user_email,
      severidade: null,
    })),
  };
}

const ROTULO_AUDIT: Record<string, string> = {
  insert: "criou",
  update: "alterou",
  delete: "excluiu",
};

function rotuloAcao(action: string | null | undefined): string {
  const chave = (action ?? "").toLowerCase();
  return ROTULO_AUDIT[chave] ?? (action || "alterou");
}

async function cadastroAuditado(employeeId: string, janela: number): Promise<Fonte> {
  const { data, error } = await supabase
    .from("audit_logs")
    .select("id, created_at, action, user_email, description, changes")
    .eq("entity_type", "employees")
    .eq("entity_id", employeeId)
    .order("created_at", { ascending: false })
    .limit(janela);

  if (error) return { eventos: [], erro: error.message };
  return {
    erro: null,
    eventos: (data ?? []).map((row) => {
      const campos =
        row.changes && typeof row.changes === "object" ? Object.keys(row.changes as object) : [];
      const resumo = campos.length ? `Campos: ${campos.join(", ")}` : null;
      return {
        id: `audit:${row.id}`,
        fonte: "acoes" as const,
        quando: row.created_at,
        titulo: `${rotuloAcao(row.action)} cadastro do funcion\u00e1rio`,
        detalhe: [row.user_email, resumo].filter(Boolean).join(" \u2014 ") || null,
        severidade: null,
      };
    }),
  };
}

async function infracoes(employeeName: string, janela: number): Promise<Fonte> {
  const { data, error } = await supabase
    .from("security_violations")
    .select("id, created_at, policy_name, violation_type, severity, description")
    .eq("employee_name", employeeName)
    .order("created_at", { ascending: false })
    .limit(janela);

  if (error) return { eventos: [], erro: error.message };
  return {
    erro: null,
    eventos: (data ?? []).map((row) => ({
      id: `violacao:${row.id}`,
      fonte: "infracoes" as const,
      quando: row.created_at,
      titulo: row.policy_name,
      detalhe: row.description ?? row.violation_type,
      severidade: severidade(row.severity),
    })),
  };
}

async function dlp(employeeName: string, janela: number): Promise<Fonte> {
  const { data, error } = await supabase
    .from("dlp_incidents")
    .select("id, detected_at, classifier_code, action_taken, severity, match_summary")
    .eq("employee_name", employeeName)
    .order("detected_at", { ascending: false })
    .limit(janela);

  if (error) return { eventos: [], erro: error.message };
  return {
    erro: null,
    eventos: (data ?? []).map((row) => ({
      id: `dlp:${row.id}`,
      fonte: "dlp" as const,
      quando: row.detected_at,
      titulo: row.classifier_code ?? "Classificador não informado",
      detalhe: [row.action_taken, row.match_summary].filter(Boolean).join(" · ") || null,
      severidade: severidade(row.severity),
    })),
  };
}

async function capturas(employeeName: string, janela: number): Promise<Fonte> {
  const { data, error } = await supabase
    .from("screen_captures")
    .select("id, captured_at, app_name, window_title, redacted")
    .eq("employee_name", employeeName)
    .order("captured_at", { ascending: false })
    .limit(janela);

  if (error) return { eventos: [], erro: error.message };
  return {
    erro: null,
    eventos: (data ?? []).map((row) => ({
      id: `captura:${row.id}`,
      fonte: "capturas" as const,
      quando: row.captured_at,
      titulo: row.app_name ?? "Captura de tela",
      detalhe: row.window_title ?? (row.redacted ? "conteúdo mascarado" : null),
      severidade: null,
    })),
  };
}

async function sessoes(employeeName: string, janela: number): Promise<Fonte> {
  const { data: funcionario, error: erroFuncionario } = await supabase
    .from("employees")
    .select("user_id")
    .eq("name", employeeName)
    .maybeSingle();

  if (erroFuncionario) return { eventos: [], erro: erroFuncionario.message };
  if (!funcionario?.user_id) return { eventos: [], erro: null };

  const { data, error } = await supabase
    .from("user_sessions")
    .select("id, device, browser, ip_address, last_activity")
    .eq("user_id", funcionario.user_id)
    .order("last_activity", { ascending: false })
    .limit(janela);

  if (error) return { eventos: [], erro: error.message };
  return {
    erro: null,
    eventos: (data ?? []).map((row) => ({
      id: `sessao:${row.id}`,
      fonte: "sessoes" as const,
      quando: row.last_activity,
      titulo: [row.device, row.browser].filter(Boolean).join(" · ") || "Sessão sem identificação",
      detalhe: row.ip_address,
      severidade: null,
    })),
  };
}

export function useForensicTimeline(
  employeeId: string | undefined,
  employeeName: string | undefined,
  janela = 50
) {
  return useQuery({
    queryKey: ["forensic-timeline", employeeId, employeeName, janela],
    queryFn: async (): Promise<ForensicTimeline> => {
      if (!employeeId) throw new Error("Funcionário sem id");

      const consultas: Promise<Fonte>[] = [
        ações(employeeId, janela),
        cadastroAuditado(employeeId, janela),
      ];
      if (employeeName) {
        consultas.push(
          infracoes(employeeName, janela),
          dlp(employeeName, janela),
          capturas(employeeName, janela),
          sessoes(employeeName, janela)
        );
      }

      const fontes = await Promise.all(consultas);
      const falhas = fontes.map((f) => f.erro).filter((e): e is string => !!e);

      if (falhas.length === fontes.length) {
        throw new Error(falhas[0] ?? "Nenhuma fonte da timeline respondeu");
      }

      return {
        eventos: fontes.flatMap((f) => f.eventos).sort(ordenar),
        falhas,
        filtros: { funcionário: employeeName ?? null },
      };
    },
    enabled: !!employeeId,
  });
}
