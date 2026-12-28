import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { BrandedSplash } from "@/components/ui/LoadingSpinner";
import { usePermissions } from "@/hooks/usePermissions";
import type { Permission } from "@/constants/permissions";

interface GuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: GuardProps) {
  const { isAuthenticated, isLoading, isRoleLoading } = useAuth();
  const location = useLocation();

  if (isLoading || isRoleLoading) {
    return <BrandedSplash />;
  }

  if (!isAuthenticated) {
    // pathname-only avoids a new state object on every render (would trigger Navigate loops)
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}

export function GuestGuard({ children }: GuardProps) {
  const { isAuthenticated, isLoading, isRoleLoading } = useAuth();

  if (isLoading || isRoleLoading) {
    return <BrandedSplash />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

const ACESSO_NEGADO_ID = "acesso-negado";
const ACESSO_NEGADO_MSG = "Seu perfil não tem acesso a esta tela. Fale com o administrador.";

/**
 * O redirecionamento silencioso fazia a pessoa achar que o sistema tinha
 * falhado. O id fixo evita empilhar avisos quando a mesma tela e recarregada.
 */
function RedirecionarSemAcesso() {
  useEffect(() => {
    toast.error(ACESSO_NEGADO_MSG, { id: ACESSO_NEGADO_ID });
  }, []);
  return <Navigate to="/dashboard" replace />;
}

export function AdminGuard({ children }: GuardProps) {
  const { user, isLoading, isRoleLoading } = useAuth();

  if (isLoading || isRoleLoading) {
    return <BrandedSplash />;
  }

  const isAdmin = user?.role === "admin" || user?.isAdmin === true;

  if (!isAdmin) {
    return <RedirecionarSemAcesso />;
  }

  return <>{children}</>;
}

/**
 * Exige uma permissao da matriz granular (role_permissions -> permissions).
 * O AdminGuard so olha o papel bruto; este cobre o que foi configurado em
 * /admin/roles, que e o que o negocio realmente controla.
 */
export function PermissionGuard({ permission, children }: GuardProps & { permission: Permission }) {
  const { hasPermission, isLoading } = usePermissions();

  if (isLoading) {
    return <BrandedSplash />;
  }

  if (!hasPermission(permission)) {
    return <RedirecionarSemAcesso />;
  }

  return <>{children}</>;
}
export function SupervisorGuard({ children }: GuardProps) {
  const { user, isLoading, isRoleLoading } = useAuth();

  if (isLoading || isRoleLoading) {
    return <BrandedSplash />;
  }

  // `user.role` pode vir de user_metadata (editavel pelo proprio usuario via
  // updateUser). Por isso o guard nao confia no papel solto: exige isAdmin
  // resolvido por user_roles, ou roleFromDb — que so e true quando user_roles
  // tem papel elevado (admin/Admin/Manager). Usuario comum fica false; quando
  // a flag era sempre true, qualquer conta entrava na area de gestor.
  const hasAccess = user?.isAdmin === true || user?.roleFromDb === true || user?.role === "admin";

  if (!hasAccess) {
    return <RedirecionarSemAcesso />;
  }

  return <>{children}</>;
}
