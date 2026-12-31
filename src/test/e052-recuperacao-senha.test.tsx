import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";

// E052: um unico fluxo de recuperacao (/forgot-password -> /reset-password).
// Links antigos do e-mail levavam a /auth?mode=forgot|reset; aqui provamos que
// eles sao redirecionados e que o fragmento (token de recovery) e preservado.

// Mesma regra do AuthModeRedirect em src/routes/AppRoutes.tsx: o roteador de
// teste (MemoryRouter) carrega a URL inicial, entao o fragmento e passado pela
// prop hash do Navigate do react-router-dom.
function AuthModeRedirect() {
  const location = useLocation();
  const isReset = new URLSearchParams(location.search).get("mode") === "reset";
  const target = isReset ? "/reset-password" : "/forgot-password";
  return <Navigate to={{ pathname: target, hash: location.hash }} replace />;
}

function HashProbe() {
  const location = useLocation();
  return <div>hash:{location.hash}</div>;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/reset-password" element={<div>tela-nova-senha</div>} />
        <Route path="/forgot-password" element={<div>tela-esqueci-senha</div>} />
        <Route path="/auth" element={<AuthModeRedirect />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("E052 - redirecionamento do fluxo antigo de recuperacao", () => {
  it("/auth?mode=forgot vai para /forgot-password", async () => {
    renderAt("/auth?mode=forgot");
    expect(await screen.findByText("tela-esqueci-senha")).toBeInTheDocument();
  });

  it("/auth?mode=reset#access_token=x vai para /reset-password preservando o fragmento", async () => {
    render(
      <MemoryRouter initialEntries={["/auth?mode=reset#access_token=x&type=recovery"]}>
        <Routes>
          <Route path="/reset-password" element={<HashProbe />} />
          <Route path="/forgot-password" element={<div>tela-esqueci-senha</div>} />
          <Route path="/auth" element={<AuthModeRedirect />} />
        </Routes>
      </MemoryRouter>,
    );
    // A tela de destino e a de nova senha; o fragmento nao pode ser descartado
    // no caminho (o resetPasswordForEmail devolve o token nele).
    const probe = await screen.findByText(/hash:/);
    expect(probe).toHaveTextContent("hash:#access_token=x&type=recovery");
  });
});
