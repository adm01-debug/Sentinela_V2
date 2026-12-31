/**
 * Regras do convite de usuario (`admin-invite-user`).
 *
 * Defeitos encontrados na execucao:
 *
 * - **Cota por IP.** `x-forwarded-for.split(",")[0]` e o valor que o proprio
 *   cliente manda; trocando o header o convite furava o limite. Pior: na mesma
 *   janela todo usuario atras do mesmo NAT dividia a cota.
 * - **Dois vocabularios de papel.** A edge aceitava `Analyst`, `Manager`,
 *   `User`, `Admin` (valores que existem so em `app_role`), mas o app autoriza
 *   por `user_roles.role` e o `AuthProvider` compara com `admin`. Convidar com
 *   papel invalido criava login que **nunca** vira admin.
 * - **Escalada de privilegio.** O admin de uma empresa podia convidar como
 *   `admin` — o convidado entrava como administrador de outra conta.
 * - **Mensagem do Auth vazando.** `inviteError.message` iam cruas para a tela,
 *   inclusive textos como "Error sending invite email".
 */

export const MAX_CONVITES_POR_MINUTO = 5;

/**
 * Limite efetivo: o padrao pode ser ajustado por `INVITE_RATE_LIMIT` sem novo
 * deploy. Valor invalido ou fora de 1..100 cai no padrao.
 */
export function limiteDeConvites(valor: string | undefined): number {
  const n = Number(valor);
  if (!Number.isInteger(n) || n < 1 || n > 100) return MAX_CONVITES_POR_MINUTO;
  return n;
}

/** Papeis aceitos, do enum global `app_role` que a RLS e o AuthProvider leem. */
export const PAPEIS_CONVIDIAVEIS = ["user", "admin", "Admin"] as const;
export type PapelConvite = (typeof PAPEIS_CONVIDIAVEIS)[number];

/** Papeis de administracao (as duas grafias que o app aceita). */
export const PAPEIS_DE_ADMIN = ["admin", "Admin"] as const;

export function ehAdmin(papeis: readonly string[]): boolean {
  return papeis.some((p) => (PAPEIS_DE_ADMIN as readonly string[]).includes(p));
}

/** Normaliza o papel pedido; devolve null para valor fora da lista. */
export function papelNormalizado(pedido: unknown): PapelConvite | null {
  if (pedido === undefined || pedido === null || pedido === "") return "user";
  if (typeof pedido !== "string") return null;
  const alvo = pedido.trim().toLowerCase();
  if (alvo === "user") return "user";
  // Sempre minusculo: o gatilho handle_new_user ja criou a linha 'user' e o
  // upsert seguinte escreve este valor na mesma linha.
  if (alvo === "admin") return "admin";
  return null;
}

/**
 * Um admin comum nao promove ninguem acima do proprio nivel: so quem ja e admin
 * pode convidar admin, e o convidado nasce como `user` em qualquer outro caso.
 */
export function papelPermitido(
  pedido: PapelConvite,
  papeisDoChamador: readonly string[]
): { ok: true; role: PapelConvite } | { ok: false; reason: string } {
  if (!(PAPEIS_CONVIDIAVEIS as readonly string[]).includes(pedido)) {
    return { ok: false, reason: "invalid_role" };
  }
  if ((PAPEIS_DE_ADMIN as readonly string[]).includes(pedido) && !ehAdmin(papeisDoChamador)) {
    return { ok: false, reason: "not_allowed_to_grant_admin" };
  }
  return { ok: true, role: pedido };
}

/** E-mail de convite: minusculo e sem espacos, para nao duplicar login. */
export function emailNormalizado(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const email = valor.trim().toLowerCase();
  if (email.length > 254) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null;
}

/** Nome de exibicao: colapsa espacos e corta no limite da coluna. */
export function nomeNormalizado(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const nome = valor.replace(/\s+/g, " ").trim();
  if (!nome) return null;
  return nome.slice(0, 120);
}

/**
 * Traducao do erro do Supabase Auth. Devolve status e codigo estavel — o texto
 * cru do provedor (`inviteError.message`) nao vai para a tela.
 */
export function motivoDoConvite(mensagem: string): { status: number; error: string } {
  const texto = mensagem.toLowerCase();
  if (/already|registered|exists|duplicate/.test(texto)) {
    return { status: 409, error: "email_already_registered" };
  }
  if (/rate limit|too many/.test(texto)) {
    return { status: 429, error: "invite_rate_limited" };
  }
  // Antes de "falha de e-mail": a mensagem de duplicidade tambem cita e-mail, e
  // um `/email/` generico classificava conta existente como SMTP fora do ar.
  if (/invalid|malformed/.test(texto)) {
    return { status: 400, error: "invalid_email" };
  }
  if (/smtp|sending|mailer|error sending/.test(texto)) {
    return { status: 503, error: "email_delivery_unavailable" };
  }
  return { status: 500, error: "invite_failed" };
}

/**
 * Resposta do convite: o sucesso so e anunciado quando login, papel e vinculo
 * existem. Antes o rollback do login respondia 500 com a mensagem do banco e
 * deixa o operador sem saber se podia tentar de novo.
 */
export function respostaDoConvite(etapa: { ok: boolean; falhou?: "role" | "company" }): {
  status: number;
  body: Record<string, unknown>;
} {
  if (etapa.ok) return { status: 200, body: { success: true } };
  if (etapa.falhou === "role") {
    return {
      status: 500,
      body: { success: false, error: "role_assign_failed", rolled_back: true },
    };
  }
  return {
    status: 500,
    body: { success: false, error: "company_link_failed", rolled_back: true },
  };
}
