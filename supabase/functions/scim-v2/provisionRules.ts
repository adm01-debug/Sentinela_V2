// Regras de escopo do provisionamento SCIM.
//
// `profiles` nao tem `company_id` e `user_roles` e uma tabela global: a
// pertinencia de um usuario a uma empresa vive em `user_companies`. Todas as
// consultas desta edge usam service_role (a RLS nao protege nada), entao o
// escopo por empresa e responsabilidade exclusiva das funcoes abaixo.

export type PapelApp = "admin" | "user";

export const PAPEL_MEMBRO_INATIVO = "inactive";

/**
 * `app_role` no banco e o enum ('admin','user'), mas os mapeamentos de grupo
 * guardam texto livre ('Admin', 'Manager', 'Analyst', 'User'). Inserir
 * 'Manager' em `user_roles` falha no enum e o erro era descartado: o usuario
 * ficava sem papel nenhum. Aqui todo papel que nao e admin vira 'user'.
 */
export function normalizarPapel(valor: unknown): PapelApp {
  return String(valor ?? "")
    .trim()
    .toLowerCase() === "admin"
    ? "admin"
    : "user";
}

const RANK: Record<string, number> = { admin: 2, user: 1 };

export interface MembroEmpresa {
  company_id: string;
  role?: string | null;
}

/** O usuario pertence a empresa do token (e nao esta desativado nela). */
export function pertenceAEmpresa(membros: readonly MembroEmpresa[], companyId: string): boolean {
  return membros.some((m) => m.company_id === companyId && m.role !== PAPEL_MEMBRO_INATIVO);
}

/** O usuario existe em alguma outra empresa ativa. */
export function pertenceAOutraEmpresa(
  membros: readonly MembroEmpresa[],
  companyId: string
): boolean {
  return membros.some((m) => m.company_id !== companyId && m.role !== PAPEL_MEMBRO_INATIVO);
}

/**
 * Papel que deve persistir em `user_roles` (tabela global).
 * `user_roles` e unica para o usuario inteiro: um grupo removido na empresa A
 * nao pode rebaixar o admin que ele tem na empresa B. O papel final e o maior
 * entre o que a empresa atual pede e o que as outras empresas ainda concedem.
 */
export function papelGlobal(
  papeisDasOutrasEmpresas: readonly (string | null | undefined)[],
  papelPedido: string
): PapelApp {
  const outros = papeisDasOutrasEmpresas.filter((p) => p && p !== PAPEL_MEMBRO_INATIVO);
  const maior = outros.reduce(
    (acc, p) => Math.max(acc, RANK[normalizarPapel(p)] ?? 0),
    RANK[normalizarPapel(papelPedido)] ?? 0
  );
  return maior >= RANK.admin ? "admin" : "user";
}

/** Ainda existe outra empresa ativa concedendo acesso ao usuario? */
export function mantemAcesso(
  papeisDasOutrasEmpresas: readonly (string | null | undefined)[]
): boolean {
  return papeisDasOutrasEmpresas.some((p) => p && p !== PAPEL_MEMBRO_INATIVO);
}

/**
 * Como tratar um POST de usuario cujo e-mail ja existe na plataforma.
 * `atualizar` quando ele ja pertence a empresa do token; `adicionar` quando a
 * pessoa existe em outra empresa (o mesmo profissional pode atender duas);
 * `criar` quando o e-mail nao existe.
 */
export function acaoDoVinculo(
  membros: readonly MembroEmpresa[],
  companyId: string
): "atualizar" | "adicionar" | "criar" {
  if (pertenceAEmpresa(membros, companyId)) return "atualizar";
  if (membros.length > 0) return "adicionar";
  return "criar";
}

/**
 * Campos que podem ser sobrescritos no perfil.
 * `external_id` e `idp_id` pertencem ao IdP que provisionou o usuario: se
 * outra empresa ja gravou os dela, sobrescrever quebra a busca do SCIM daquele
 * cliente e sequestra o vinculo. So preenche quando estao vazios.
 */
export function camposPermitidos(
  atual: { external_id?: string | null; idp_id?: string | null },
  novo: { external_id?: string | null; idp_id?: string | null }
): { external_id?: string | null; idp_id?: string | null } {
  const saida: { external_id?: string | null; idp_id?: string | null } = {};
  if (!atual.external_id) saida.external_id = novo.external_id ?? null;
  if (!atual.idp_id) saida.idp_id = novo.idp_id ?? null;
  return saida;
}

/** `startIndex`/`count` do RFC 7644, resistentes a valor nao numerico. */
export function normalizarPaginacao(
  startIndex: unknown,
  count: unknown,
  teto = 200
): { startIndex: number; count: number } {
  const indice = Number(startIndex);
  const tamanho = Number(count);
  return {
    startIndex: Number.isFinite(indice) && indice >= 1 ? Math.floor(indice) : 1,
    count: Number.isFinite(tamanho) && tamanho >= 1 ? Math.min(teto, Math.floor(tamanho)) : 100,
  };
}

/**
 * Valor do filtro SCIM usado na query do PostgREST.
 * `parseSimpleFilter` devolve o texto cru; um valor com `,` ou `.` injeta
 * clausula extra no `.or()` e alarga o resultado — inclusive trazendo usuario
 * de outra empresa. Devolve `null` para o que nao for seguro.
 */
export function valorFiltroSeguro(valor: string, max = 120): string | null {
  const texto = String(valor ?? "").trim();
  if (!texto || texto.length > max) return null;
  if (/[,()*%\\'"\n\r]/.test(texto)) return null;
  return texto;
}

/** Limitacao de membros lidos para escopar a listagem por empresa. */
export const TETO_MEMBROS_EMPRESA = 5000;

/** Documento de descoberta do SCIM. Nao e o mesmo corpo para os tres recursos. */
export function documentoScim(
  recurso: "ServiceProviderConfig" | "ResourceTypes" | "Schemas"
): Record<string, unknown> {
  if (recurso === "ResourceTypes") {
    return {
      schemas: ["urn:ietf:params:scim:api:messages:2.0:ListResponse"],
      totalResults: 2,
      Resources: [
        {
          schemas: ["urn:ietf:params:scim:schemas:core:2.0:ResourceType"],
          id: "User",
          name: "User",
          endpoint: "/Users",
          schema: "urn:ietf:params:scim:schemas:core:2.0:User",
        },
        {
          schemas: ["urn:ietf:params:scim:schemas:core:2.0:ResourceType"],
          id: "Group",
          name: "Group",
          endpoint: "/Groups",
          schema: "urn:ietf:params:scim:schemas:core:2.0:Group",
        },
      ],
    };
  }
  if (recurso === "Schemas") {
    return {
      schemas: ["urn:ietf:params:scim:api:messages:2.0:ListResponse"],
      totalResults: 2,
      Resources: [
        { id: "urn:ietf:params:scim:schemas:core:2.0:User", name: "User" },
        { id: "urn:ietf:params:scim:schemas:core:2.0:Group", name: "Group" },
      ],
    };
  }
  return {
    schemas: ["urn:ietf:params:scim:schemas:core:2.0:ServiceProviderConfig"],
    patch: { supported: true },
    bulk: { supported: false, maxOperations: 0, maxPayloadSize: 0 },
    filter: { supported: true, maxResults: 200 },
    changePassword: { supported: false },
    sort: { supported: false },
    etag: { supported: false },
    authenticationSchemes: [
      {
        type: "oauthbearertoken",
        name: "OAuth Bearer Token",
        description: "Token criado em Configura\u00e7\u00f5es de SSO > SCIM.",
      },
    ],
  };
}
