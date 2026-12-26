// ============================================================
// ADMIN SECURITY PAGE - Painel unificado de seguranca
// ============================================================
// As queries do painel (monitoring_settings, security_violations,
// rate_limit_*, blocked_ips, whitelisted_ips, geo_*) exigem role admin
// no banco. Por isso a rota vive em /admin e e cercada por AdminGuard.

import { useState } from "react";
import { Shield, KeyRound } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { UnifiedSecurityPanel } from "@/components/security/UnifiedSecurityPanel";
import { SecurityPostureCard } from "@/components/security/SecurityPostureCard";
import { PasswordResetApprovalPanel } from "@/components/auth/PasswordResetApprovalPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type AdminSecurityTab = "security" | "password-resets";

export default function AdminSecurityPage() {
  const [tab, setTab] = useState<AdminSecurityTab>("security");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Segurança"
        description="Score de segurança, MFA, dispositivos confiáveis, sessões, IPs bloqueados, geolocalização e aprovação de redefinição de senha."
        showBackButton={false}
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as AdminSecurityTab)}>
        <TabsList className="mb-4">
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" aria-hidden="true" />
            Seguranca
          </TabsTrigger>
          <TabsTrigger value="password-resets" className="gap-2">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Resets de senha
          </TabsTrigger>
        </TabsList>

        <TabsContent value="security">
          <div className="space-y-6">
            <UnifiedSecurityPanel />
            <SecurityPostureCard />
          </div>
        </TabsContent>
        <TabsContent value="password-resets">
          <PasswordResetApprovalPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
