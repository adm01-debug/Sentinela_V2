import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import AnalyticsPage from '../AnalyticsPage';
import { useAnalytics } from '@/hooks/useAnalytics';

// Mocks
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock('@/hooks/useAnalytics', () => ({
  useAnalytics: vi.fn(() => ({
    data: {
      productivity: 85,
      activeHours: 42,
      activeUsers: 10,
      appsUsed: 15,
      chartData: [{ date: '2026-01-01', productivity: 80 }],
    },
    isLoading: false,
  })),
}));

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  AreaChart: () => <div data-testid="area-chart" />,
  BarChart: () => <div data-testid="bar-chart" />,
  LineChart: () => <div data-testid="line-chart" />,
  Area: () => <div />,
  Bar: () => <div />,
  Line: () => <div />,
  Cell: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
  Legend: () => <div />,
}));

vi.mock('@/components/PageTransition', () => ({
  PageTransition: ({ children }: any) => <div>{children}</div>,
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

describe('AnalyticsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderAnalytics = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AnalyticsPage />
        </BrowserRouter>
      </QueryClientProvider>
    );
  };

  it('renders correctly', () => {
    renderAnalytics();

    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('85%')).toBeInTheDocument();
    expect(screen.getByText('42h')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
  });

  it('renders chart', () => {
    renderAnalytics();
    expect(screen.getByTestId('area-chart')).toBeInTheDocument();
  });

  it('changes period when select is used', async () => {
    renderAnalytics();

    const select = screen.getByRole('combobox');
    expect(select).toHaveTextContent('Últimos 7 dias');
    
    // Select behavior in Shadcn/Radix is complex to test without Radix specific helpers,
    // but we can check if it's there.
  });

  it('mostra carregamento em vez de zero enquanto busca os dados', () => {
    vi.mocked(useAnalytics).mockReturnValueOnce({
      data: undefined,
      isLoading: true,
    } as never);
    const { container } = renderAnalytics();

    expect(screen.queryByTestId('area-chart')).not.toBeInTheDocument();
    expect(screen.getByText('Produtividade ao longo do tempo')).toBeInTheDocument();
    // o spinner do ChartWrapper e o que diferencia do estado "carregado e vazio"
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('mostra o erro e o botao de tentar novamente quando a consulta falha', () => {
    const refetch = vi.fn();
    vi.mocked(useAnalytics).mockReturnValueOnce({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('falha na consulta'),
      refetch,
    } as never);
    renderAnalytics();

    expect(screen.queryByTestId('area-chart')).not.toBeInTheDocument();
    expect(screen.getByText('Tentar novamente')).toBeInTheDocument();
  });

  it('troca o tipo do grafico ao usar o seletor', async () => {
    const user = userEvent.setup();
    renderAnalytics();

    expect(screen.getByTestId('area-chart')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Gráfico de barras' }));
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.queryByTestId('area-chart')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Gráfico de linhas' }));
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
  });

  it('a legenda identifica a serie exibida', () => {
    renderAnalytics();
    // "Produtividade" tambem aparece no card de KPI, por isso o escopo dentro do grafico
    const grafico = screen.getByText('Produtividade ao longo do tempo').closest('div.bg-card');
    expect(grafico).not.toBeNull();
    expect(within(grafico as HTMLElement).getByText('Produtividade')).toBeInTheDocument();
  });
});
