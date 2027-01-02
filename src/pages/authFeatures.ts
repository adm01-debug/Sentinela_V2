import { Shield, Lock, CheckCircle2 } from "lucide-react";

// Textos do cartao lateral do login: precisam descrever o que o produto faz de fato
// (ver docs/ENCRYPTION.md) -- so o que o produto entrega hoje.
export const featuresDoLogin = [
  {
    icon: Shield,
    title: "Monitoramento da equipe",
    description: "Atividade registrada pelo agente instalado",
  },
  { icon: Lock, title: "Segurança Avançada", description: "Conexão cifrada e acesso por perfil" },
  {
    icon: CheckCircle2,
    title: "LGPD",
    description: "Política de monitoramento aberta para consulta",
  },
];
