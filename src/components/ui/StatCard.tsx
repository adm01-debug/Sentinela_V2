/**
 * @deprecated Importe de `@/components/StatCard`, que e o componente canonico
 * (count-up com prefers-reduced-motion, skeletons, accentColor, pulse, a11y).
 *
 * Este arquivo era uma segunda implementacao, mais pobre e sem consumidores,
 * mas o barril `@/components/ui` a exportava como `StatCard` - quem importasse
 * de la recebia a versao errada. Agora ele adapta a API antiga (`subtitle`)
 * para a canonica e delega a renderizacao.
 */
import { StatCard as CanonicalStatCard } from "@/components/StatCard";

export interface StatCardProps {
  title: string;
  value: string | number;
  /** Nome antigo de `description` no componente canonico. */
  subtitle?: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  iconColor?: string;
  trend?: { value: number; isPositive?: boolean; label?: string };
  className?: string;
}

export function StatCard({ subtitle, description, icon, ...resto }: StatCardProps) {
  return (
    <CanonicalStatCard {...resto} icon={icon as never} description={description ?? subtitle} />
  );
}
