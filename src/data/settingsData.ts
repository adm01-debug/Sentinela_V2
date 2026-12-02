// ============================================================
// SECURITY POLICIES DATA
// ============================================================

export interface SecurityPolicy {
  id: string;
  name: string;
  description: string;
  category: "device" | "screen" | "network";
  enabled: boolean;
}

// ============================================================
// APPLICATION RULES DATA
// ============================================================

export interface ApplicationRule {
  id: string;
  name: string;
  category: string;
  status: "allowed" | "blocked" | "monitored";
}

// ============================================================
// LABELS
// ============================================================

export const categoryLabels: Record<string, string> = {
  device: "Dispositivos",
  screen: "Captura de Tela",
  network: "Rede",
  productivity: "Produtividade",
  communication: "Comunicação",
  entertainment: "Entretenimento",
  development: "Desenvolvimento",
  other: "Outros",
  all: "Todas",
};

export const statusLabels: Record<string, string> = {
  allowed: "✓ Permitido",
  blocked: "✗ Bloqueado",
  monitored: "◐ Monitorado",
};
