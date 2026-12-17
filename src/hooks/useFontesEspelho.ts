import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type PapelEmpresa = "cliente" | "fornecedor" | "transportadora";

export interface EmpresaEspelho {
  id: string;
  origem_id: string;
  razao_social: string;
  cnpj: string | null;
  email: string | null;
  telefone: string | null;
  cidade: string | null;
  uf: string | null;
  papeis: PapelEmpresa[];
  segmento: string | null;
  tags: string[] | null;
  sincronizado_em: string;
  ativo: boolean;
}

export interface ContatoEmpresaEspelho {
  id: string;
  origem_id: string;
  empresa_origem_id: string;
  nome: string;
  sobrenome: string | null;
  cargo: string | null;
  papel: string | null;
  email: string | null;
  telefone: string | null;
  whatsapp: string | null;
  ativo: boolean;
}

export interface ColaboradorEspelho {
  id: string;
  origem_id: string;
  nome: string;
  email_corporativo: string | null;
  celular: string | null;
  matricula: string | null;
  cpf_mascarado: string | null;
  cargo: string | null;
  departamento: string | null;
  gestor_nome: string | null;
  data_admissao: string | null;
  status: string | null;
  ativo: boolean;
}

export interface ProdutoEspelho {
  id: string;
  origem_id: string;
  sku: string | null;
  nome: string;
  categoria: string | null;
  material: string | null;
  imagem_url: string | null;
  ativo: boolean;
}

export interface TecnicaProdutoEspelho {
  id: string;
  origem_id: string;
  produto_origem_id: string;
  tecnica: string;
  local_aplicacao: string | null;
  area_maxima: string | null;
  prazo_dias: number | null;
  quantidade_minima: number | null;
}

export interface FonteSyncRun {
  id: string;
  fonte: "singu" | "departamento_pessoal" | "promo_gifts";
  entidade: string;
  iniciado_em: string;
  finalizado_em: string | null;
  status: "em_andamento" | "sucesso" | "parcial" | "falha";
  registros_lidos: number;
  registros_gravados: number;
  registros_ignorados: number;
  erro: string | null;
}

const fonteKeys = {
  all: ["fontes-espelho"] as const,
  empresas: (filtros: FiltrosEmpresa) => ["fontes-espelho", "empresas", filtros] as const,
  contatos: (empresaOrigemId?: string) =>
    ["fontes-espelho", "contatos", empresaOrigemId ?? "todos"] as const,
  colaboradores: (busca: string) => ["fontes-espelho", "colaboradores", busca] as const,
  produtos: (busca: string) => ["fontes-espelho", "produtos", busca] as const,
  tecnicas: (produtoOrigemId: string) =>
    ["fontes-espelho", "tecnicas", produtoOrigemId] as const,
  runs: ["fontes-espelho", "runs"] as const,
};

export interface FiltrosEmpresa {
  papel?: PapelEmpresa;
  busca?: string;
}

export function useEmpresasEspelho(filtros: FiltrosEmpresa = {}) {
  return useQuery({
    queryKey: fonteKeys.empresas(filtros),
    queryFn: async (): Promise<EmpresaEspelho[]> => {
      let query = supabase
        .from("empresas_espelho")
        .select("*")
        .eq("ativo", true)
        .order("razao_social", { ascending: true })
        .limit(500);

      if (filtros.papel) query = query.contains("papeis", [filtros.papel]);
      if (filtros.busca) query = query.ilike("razao_social", `%${filtros.busca}%`);

      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as EmpresaEspelho[];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useContatosEmpresa(empresaOrigemId?: string) {
  return useQuery({
    queryKey: fonteKeys.contatos(empresaOrigemId),
    enabled: Boolean(empresaOrigemId),
    queryFn: async (): Promise<ContatoEmpresaEspelho[]> => {
      const { data, error } = await supabase
        .from("contatos_empresa_espelho")
        .select("*")
        .eq("empresa_origem_id", empresaOrigemId as string)
        .eq("ativo", true)
        .order("nome", { ascending: true });

      if (error) throw error;
      return (data ?? []) as ContatoEmpresaEspelho[];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useColaboradoresEspelho(busca = "") {
  return useQuery({
    queryKey: fonteKeys.colaboradores(busca),
    queryFn: async (): Promise<ColaboradorEspelho[]> => {
      let query = supabase
        .from("colaboradores_espelho")
        .select("*")
        .order("nome", { ascending: true })
        .limit(1000);

      if (busca) query = query.or(`nome.ilike.%${busca}%,cargo.ilike.%${busca}%`);

      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as ColaboradorEspelho[];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useProdutosEspelho(busca = "") {
  return useQuery({
    queryKey: fonteKeys.produtos(busca),
    queryFn: async (): Promise<ProdutoEspelho[]> => {
      let query = supabase
        .from("produtos_espelho")
        .select("*")
        .eq("ativo", true)
        .order("nome", { ascending: true })
        .limit(500);

      if (busca) query = query.or(`nome.ilike.%${busca}%,sku.ilike.%${busca}%`);

      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as ProdutoEspelho[];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useTecnicasProduto(produtoOrigemId: string) {
  return useQuery({
    queryKey: fonteKeys.tecnicas(produtoOrigemId),
    enabled: Boolean(produtoOrigemId),
    queryFn: async (): Promise<TecnicaProdutoEspelho[]> => {
      const { data, error } = await supabase
        .from("produto_tecnicas_espelho")
        .select("*")
        .eq("produto_origem_id", produtoOrigemId)
        .order("tecnica", { ascending: true })
        .limit(200);

      if (error) throw error;
      return (data ?? []) as TecnicaProdutoEspelho[];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useFontesSyncRuns() {
  return useQuery({
    queryKey: fonteKeys.runs,
    queryFn: async (): Promise<FonteSyncRun[]> => {
      const { data, error } = await supabase
        .from("fonte_sync_runs")
        .select("*")
        .order("iniciado_em", { ascending: false })
        .limit(50);

      if (error) throw error;
      return (data ?? []) as FonteSyncRun[];
    },
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
}
