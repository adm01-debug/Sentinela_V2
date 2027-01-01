import { Navigate, useLocation } from "react-router-dom";

import { ROUTES } from "@/constants/routes";

/**
 * Os links de e-mail antigos apontam para `/auth?mode=reset#access_token=...`.
 * Esta ponte leva a rota oficial e preserva a query (token, type) e o
 * fragmento, que o Supabase Auth le para abrir a sessao de recuperacao.
 */
export function AuthModeRedirect() {
  const { search, hash } = useLocation();
  const modo = new URLSearchParams(search).get("mode");
  // reset antes de forgot: e o unico que traz o token no fragmento.
  const destino = modo === "reset" ? ROUTES.RESET_PASSWORD : ROUTES.FORGOT_PASSWORD;
  const busca = search.replace(/([?&])mode=[^&]*&?/, "$1").replace(/[?&]$/, "");
  return <Navigate to={`${destino}${busca}${hash}`} replace />;
}
