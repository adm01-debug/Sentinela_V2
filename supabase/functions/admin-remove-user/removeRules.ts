/**
 * Regras da remocao de usuario (`admin-remove-user`).
 *
 * Defeitos encontrados na execucao:
 *
 * - **Cota por IP forjavel** (`x-forwarded-for` do cliente) e compartilhada por
 *   todo mundo atras do mesmo NAT.
 * - **Admin comum removia admin.** Nao havia comparacao de nivel: o admin da
 *   empresa apagava o login de outro administrador, inclusive o unico admin
 *   restante da conta — que ficava sem ninguem capaz de gerenciar usuarios.
 * - **`callerCompany` nulo passava.** `if (callerCompany && ...)` pulava a
 *   checagem de empresa quando quem chamava nao tinha vinculo, entao um admin
 *   sem empresa apagava usuario de qualquer conta.
 * - **`deleteError.message` cru** na tela.
 * - **Auditoria sem garantia.** `audit_logged: !auditError` respondia 200 mesmo
 *   perdendo o registro — remocao de usuario e evento de severidade alta.
 */

/** Limite de remocoes por usuario por minuto. */
export const MAX_REMocoes_POR_MINUTO = 5;

export const PAPEIS_DE_ADMIN = ["admin", "Admin"] as const;

export function ehAdmin(papeis: readonly string[]): boolean {
  return papeis.some((p) => (PAPEIS_DE_ADMIN as readonly string[]).includes(p));
}

/** O proprio usuario nunca remove a si mesmo (evita a conta ficar sem admin). */
export function podeRemover(chamador: string, alvo: string): boolean {
  return Boolean(alvo) && alvo !== chamador;
}

export type DecisaoDeEscopo = "ok" | "no_caller_company" | "other_company";

/**
 * Alvo x empresa do chamador. `callerCompany` nulo NAO libera: antes a
 * condicao `callerCompany && !includes(...)` deixava passar admin sem vinculo.
 */
export function decisaoDeEscopo(
  callerCompany: string | null,
  empresasDoAlvo: readonly string[]
): DecisaoDeEscopo {
  if (!empresasDoAlvo.length) return "other_company";
  if (!callerCompany) return "no_caller_company";
  return empresasDoAlvo.includes(callerCompany) ? "ok" : "other_company";
}

/**
 * Conta quantos admins existem nas empresas do alvo. Remover o ultimo admin
 * deixaria a conta sem ninguem para convidar, remover e premiar.
 */
export function podeEsgotarAdmins(
  adminsNaEmpresa: number,
  alvoEhAdmin: boolean
): boolean {
  return alvoEhAdmin && adminsNaEmpresa <= 1;
}

/** Traducao do erro do Auth: codigo estavel em vez do texto do provedor. */
export function motivoDaRemocao(mensagem: string): { status: number; error: string } {
  const texto = mensagem.toLowerCase();
  if (/not found|does not exist/.test(texto)) return { status: 404, error: "user_not_found" };
  if (/rate limit|too many/.test(texto)) return { status: 429, error: "remove_rate_limited" };
  return { status: 500, error: "delete_failed" };
}

/** Sem o registro de auditoria o 200 seria mentira: responde 207. */
export function respostaDaRemocao(etapa: {
  removeu: boolean;
  auditado: boolean;
}): { status: number; body: Record<string, unknown> } {
  if (!etapa.removeu) return { status: 500, body: { success: false, error: "delete_failed" } };
  if (!etapa.auditado) {
    return {
      status: 207,
      body: { success: true, audit_logged: false, error: "audit_log_failed" },
    };
  }
  return { status: 200, body: { success: true, audit_logged: true } };
}
