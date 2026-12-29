import { memo, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// E147 — vitrine para o teste de layout (e2e/layout.spec.ts) medir a tabela
// dentro do MainLayout real: cabeçalho, busca, filtros e a lista com 20 linhas.
// Só aparece em desenvolvimento, na mesma condição das outras rotas /dev.

const NOME_LONGO = "Ana Carolina Ferreira de Albuquerque Montenegro Vasconcelos Ribeiro Lima";

function linha(indice: number, nomeLongo: boolean) {
  return {
    id: `func-${indice}`,
    nome: nomeLongo ? `${NOME_LONGO} ${indice}` : `Funcionário ${indice}`,
    area: ["Operações", "Comercial", "Financeiro", "Tecnologia"][indice % 4],
    status: ["Ativo", "Pendente", "Inativo"][indice % 3],
    ultimoAcesso: `${String(10 + (indice % 12)).padStart(2, "0")}/12/2026 09:${String(indice % 60).padStart(2, "0")}`,
  };
}

export function LayoutTableHarnessPage() {
  const [params] = useSearchParams();
  const nomeLongo = params.get("extremo") === "1";
  const linhas = useMemo(
    () => Array.from({ length: 20 }, (_, i) => linha(i + 1, nomeLongo)),
    [nomeLongo]
  );

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Funcionários</h1>
          <p className="text-muted-foreground text-sm">20 de 20 funcionários</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            aria-label="Buscar funcionário"
            placeholder="Buscar por nome"
            className="border-input bg-background h-10 rounded-md border px-3 text-base md:text-sm"
          />
          <button
            type="button"
            className="bg-primary text-primary-foreground h-10 rounded-md px-4 text-sm font-medium"
          >
            Novo funcionário
          </button>
        </div>
      </header>

      <div className="bg-card rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Área</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Último acesso</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {linhas.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="max-w-[24rem]">
                  <span className="line-clamp-2">{item.nome}</span>
                </TableCell>
                <TableCell>{item.area}</TableCell>
                <TableCell>{item.status}</TableCell>
                <TableCell className="tabular-nums">{item.ultimoAcesso}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default memo(LayoutTableHarnessPage);
