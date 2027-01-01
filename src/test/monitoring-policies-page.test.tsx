import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const basePolicy = {
  id: "p1",
  name: "Comercial",
  description: "Jornada integral",
  screenshot_interval: 300,
  activity_tracking: true,
  app_tracking: true,
  url_tracking: true,
  keystroke_tracking: false,
  location_tracking: false,
  idle_detection: true,
  idle_threshold: 300,
  work_hours_only: true,
  applies_to: "all" as const,
  is_active: true,
  created_at: "2026-01-01T00:00:00Z",
};

const emptyStats = { total: 0, active: 0, withScreenshots: 0, withLocation: 0 };
const noop = () => {};

vi.mock("@/hooks/useMonitoringPolicyConsent", () => ({
  COLLECTED_ITEMS: [],
  useMonitoringPolicyConsent: () => ({
    policy: null,
    consents: [],
    companyId: null,
    isLoading: false,
    isError: false,
    isSaving: false,
    publishPolicy: vi.fn(),
    acceptPolicy: vi.fn(),
    revokeConsent: vi.fn(),
    refetch: vi.fn(),
  }),
}));

vi.mock("@/hooks/useMonitoringPoliciesPage", () => ({
  useMonitoringPoliciesPage: () => ({
    searchTerm: "",
    setSearchTerm: noop,
    isDialogOpen: false,
    isDeleteDialogOpen: false,
    setIsDeleteDialogOpen: noop,
    editingPolicy: null,
    deletingPolicy: null,
    setDeletingPolicy: noop,
    formData: {
      name: "",
      description: "",
      screenshot_interval: 300,
      activity_tracking: true,
      app_tracking: true,
      url_tracking: true,
      keystroke_tracking: false,
      location_tracking: false,
      idle_detection: true,
      idle_threshold: 300,
      work_hours_only: true,
      applies_to: "all",
      is_active: true,
    },
    setFormData: noop,
    policies: mockPolicies,
    stats: mockStats,
    isLoading: mockLoading,
    isCreating: false,
    isUpdating: false,
    isDeleting: false,
    handleOpenCreate: noop,
    handleOpenEdit: noop,
    handleCloseDialog: noop,
    handleSubmit: noop,
    handleDelete: noop,
  }),
}));

let mockPolicies: unknown[] = [];
let mockStats = emptyStats;
let mockLoading = false;

import MonitoringPoliciesPage from "@/pages/admin/MonitoringPoliciesPage";

const renderPage = () =>
  render(
    <MemoryRouter>
      <MonitoringPoliciesPage />
    </MemoryRouter>
  );

describe("MonitoringPoliciesPage", () => {
  it("mostra estado vazio quando nao ha politica cadastrada", () => {
    mockPolicies = [];
    mockStats = emptyStats;
    mockLoading = false;
    renderPage();
    expect(screen.getByText(/Nenhuma política cadastrada/i)).toBeInTheDocument();
  });

  it("lista as politicas com captura, aplicacao e coleta", () => {
    mockPolicies = [basePolicy];
    mockStats = { total: 1, active: 1, withScreenshots: 1, withLocation: 0 };
    mockLoading = false;
    renderPage();
    expect(screen.getByText("Comercial")).toBeInTheDocument();
    expect(screen.getByText("a cada 300s")).toBeInTheDocument();
    expect(screen.getByText("Todos")).toBeInTheDocument();
    expect(screen.getByText("Apps")).toBeInTheDocument();
    expect(screen.queryByText(/Nenhuma política cadastrada/i)).not.toBeInTheDocument();
  });

  it("mostra loading enquanto carrega", () => {
    mockPolicies = [];
    mockStats = emptyStats;
    mockLoading = true;
    renderPage();
    expect(screen.getByText(/Carregando politicas/i)).toBeInTheDocument();
  });
});
