import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const useEmpresasEspelho = vi.fn();
const useColaboradoresEspelho = vi.fn();
const useProdutosEspelho = vi.fn();
const useFontesSyncRuns = vi.fn();
const useContatosEmpresa = vi.fn();
const useTecnicasProduto = vi.fn();

vi.mock("@/hooks/useFontesEspelho", () => ({
  useEmpresasEspelho: (...args: unknown[]) => useEmpresasEspelho(...args),
  useColaboradoresEspelho: (...args: unknown[]) => useColaboradoresEspelho(...args),
  useProdutosEspelho: (...args: unknown[]) => useProdutosEspelho(...args),
  useFontesSyncRuns: (...args: unknown[]) => useFontesSyncRuns(...args),
  useContatosEmpresa: (...args: unknown[]) => useContatosEmpresa(...args),
  useTecnicasProduto: (...args: unknown[]) => useTecnicasProduto(...args),
}));

import FontesSincronizacaoPage from "@/pages/FontesSincronizacaoPage";

const ok = <T,>(data: T[]) => ({ data, isLoading: false, isError: false });

const renderPage = () =>
  render(
    <MemoryRouter>
      <FontesSincronizacaoPage />
    </MemoryRouter>
  );

describe("FontesSincronizacaoPage — contatos e técnicas", () => {
  beforeEach(() => {
    [
      useEmpresasEspelho,
      useColaboradoresEspelho,
      useProdutosEspelho,
      useFontesSyncRuns,
      useContatosEmpresa,
      useTecnicasProduto,
    ].forEach((fn) => fn.mockReset());

    useEmpresasEspelho.mockReturnValue(
      ok([
        {
          id: "e1",
          origem_id: "sing-1",
          razao_social: "Promo Brindes Ltda",
          cnpj: null,
          email: "contato@promo.com",
          telefone: null,
          cidade: "Sao Paulo",
          uf: "SP",
          papeis: ["cliente"],
          segmento: null,
          tags: null,
          sincronizado_em: "2026-12-17T10:00:00.000Z",
          ativo: true,
        },
      ])
    );
    useColaboradoresEspelho.mockReturnValue(ok([]));
    useProdutosEspelho.mockReturnValue(
      ok([
        {
          id: "p1",
          origem_id: "pg-1",
          sku: "SKU-1",
          nome: "Caneca Ceramica",
          categoria: "Casa",
          material: "Ceramica",
          imagem_url: null,
          ativo: true,
        },
      ])
    );
    useFontesSyncRuns.mockReturnValue(ok([]));
    useContatosEmpresa.mockReturnValue(
      ok([
        {
          id: "c1",
          origem_id: "ct-1",
          empresa_origem_id: "sing-1",
          nome: "Ana",
          sobrenome: "Souza",
          cargo: "Compras",
          papel: "comprador",
          email: "ana@promo.com",
          telefone: "11999998888",
          whatsapp: null,
          ativo: true,
        },
      ])
    );
    useTecnicasProduto.mockReturnValue(
      ok([
        {
          id: "t1",
          origem_id: "t-1",
          produto_origem_id: "pg-1",
          tecnica: "Laser",
          local_aplicacao: "Frente",
          area_maxima: "50x50",
          prazo_dias: 7,
          quantidade_minima: 50,
        },
      ])
    );
  });

  it("nao consulta contato nem tecnica antes de o usuario abrir o dialogo", () => {
    renderPage();

    expect(useContatosEmpresa.mock.calls.filter((c) => Boolean(c[0]))).toHaveLength(0);
    expect(useTecnicasProduto.mock.calls.filter((c) => Boolean(c[0]))).toHaveLength(0);
  });

  it("pede os contatos da empresa pelo origem_id do Singu", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /Contatos/i }));

    expect(useContatosEmpresa).toHaveBeenCalledWith("sing-1");
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
    expect(screen.getByText("Compras")).toBeInTheDocument();
  });

  it("pede as tecnicas do produto pelo origem_id do Promo Gifts", () => {
    renderPage();
    fireEvent.mouseDown(screen.getByRole("tab", { name: /Cat\u00e1logo/i }));
    fireEvent.click(screen.getByRole("button", { name: /T\u00e9cnicas/i }));

    expect(useTecnicasProduto).toHaveBeenCalledWith("pg-1");
    expect(screen.getByText("Laser")).toBeInTheDocument();
    expect(screen.getByText("7 dias")).toBeInTheDocument();
  });

  it("avisa quando a empresa nao tem contato sincronizado", () => {
    useContatosEmpresa.mockReturnValue(ok([]));
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /Contatos/i }));

    expect(screen.getByText(/Nenhum contato sincronizado/i)).toBeInTheDocument();
  });

  it("mostra na aba Funcionarios quem esta ativo e quem foi desligado no DP", () => {
    useColaboradoresEspelho.mockReturnValue(
      ok([
        {
          id: "col-1",
          origem_id: "dp-1",
          nome: "Ana Ativa",
          email_corporativo: null,
          celular: null,
          matricula: null,
          cpf_mascarado: null,
          cargo: "Analista",
          departamento: "Operacoes",
          gestor_nome: null,
          data_admissao: "2024-03-11",
          status: "ativo",
          ativo: true,
        },
        {
          id: "col-2",
          origem_id: "dp-2",
          nome: "Bruno Desligado",
          email_corporativo: null,
          celular: null,
          matricula: null,
          cpf_mascarado: null,
          cargo: "Assistente",
          departamento: "Operacoes",
          gestor_nome: null,
          data_admissao: "2023-01-05",
          status: "desligado",
          ativo: false,
        },
      ])
    );
    renderPage();
    fireEvent.mouseDown(screen.getByRole("tab", { name: /Funcion\u00e1rios/i }));

    expect(screen.getByText("Ana Ativa")).toBeInTheDocument();
    expect(screen.getByText("Bruno Desligado")).toBeInTheDocument();
    expect(screen.getByText("Ativo")).toBeInTheDocument();
    expect(screen.getByText("Desligado")).toBeInTheDocument();
  });

  it("avisa quando o produto nao tem tecnica sincronizada", () => {
    useTecnicasProduto.mockReturnValue(ok([]));
    renderPage();
    fireEvent.mouseDown(screen.getByRole("tab", { name: /Cat\u00e1logo/i }));
    fireEvent.click(screen.getByRole("button", { name: /T\u00e9cnicas/i }));

    expect(
      screen.getByText(/Nenhuma t\u00e9cnica de personaliza\u00e7\u00e3o/i)
    ).toBeInTheDocument();
  });
});
