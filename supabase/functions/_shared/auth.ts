import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export async function verifyAuth(req: Request) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Missing authorization header');
  }
  
  const token = authHeader.replace('Bearer ', '');
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  );
  
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) {
    throw new Error('Invalid token');
  }
  
  return user;
}

/**
 * Gate para funcoes publicadas com verify_jwt = false.
 *
 * O gateway do Supabase aceita a chave publicavel (apikey) no header
 * Authorization, entao verify_jwt = true nao prova que existe um usuario
 * logado. Aqui so passam:
 *  - a service_role key (invocacao server-to-server, cron/pg_net); ou
 *  - um JWT de usuario valido (front com sessao).
 * Qualquer outro token, incluindo a chave publicavel, lanca erro.
 *
 * A service_role nao pode ser reconhecida so por comparacao com
 * SUPABASE_SERVICE_ROLE_KEY: em projeto com o novo sistema de API keys o
 * runtime recebe a secret key (`sb_secret_...`), que nao e o JWT legacy
 * devolvido pela Management API. Por isso o token desconhecido e validado
 * contra a API admin do GoTrue, que so aceita service_role.
 */
export async function requireUserOrServiceRole(req: Request) {
  const authHeader = req.headers.get('Authorization') ?? req.headers.get('authorization') ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const apiKey = req.headers.get('apikey') ?? '';
  // Caminho rapido: o chamador server-to-server le o mesmo env, entao o valor
  // bate sem roundtrip extra.
  if (serviceRoleKey && (token === serviceRoleKey || apiKey === serviceRoleKey)) {
    return { user: null, isServiceRole: true };
  }

  if (!token) {
    throw new Error('Missing authorization header');
  }

  const url = Deno.env.get('SUPABASE_URL') ?? '';

  const userClient = createClient(url, apiKey || (Deno.env.get('SUPABASE_ANON_KEY') ?? ''), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user } } = await userClient.auth.getUser(token);
  if (user) {
    return { user, isServiceRole: false };
  }

  // A API admin do GoTrue so responde com service_role (JWT legacy ou secret
  // key): sucesso aqui prova a credencial, sem depender do formato da chave.
  const adminProbe = createClient(url, token, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: adminError } = await adminProbe.auth.admin.listUsers({ page: 1, perPage: 1 });
  if (!adminError) {
    return { user: null, isServiceRole: true };
  }

  throw new Error('Invalid token');
}

/**
 * Gate estrito para funcoes sem chamador no produto (nem front, nem cron, nem
 * workflow).
 *
 * Só passa service_role. Um JWT de usuario logado tambem e recusado de
 * proposito: nada menos que a credencial de servidor deve alcancar funcoes
 * que escrevem com service_role (ex.: UPDATE em tabela arbitraria), e a chave
 * publicavel embutida no bundle do front nao pode servir de credencial.
 */
export async function requireServiceRole(req: Request) {
  const authHeader = req.headers.get('Authorization') ?? req.headers.get('authorization') ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const apiKey = req.headers.get('apikey') ?? '';

  if (serviceRoleKey && (token === serviceRoleKey || apiKey === serviceRoleKey)) {
    return { isServiceRole: true };
  }

  if (token) {
    // Em projeto com o novo sistema de API keys o runtime recebe a secret key
    // (`sb_secret_...`), que nao bate com o JWT legacy lido do env: a prova tem
    // de ser a API admin do GoTrue, que so responde a service_role.
    const adminProbe = createClient(Deno.env.get('SUPABASE_URL') ?? '', token, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await adminProbe.auth.admin.listUsers({ page: 1, perPage: 1 });
    if (!error) {
      return { isServiceRole: true };
    }
  }

  throw new Error('Service role required');
}

/**
 * Gate para funcoes que o pg_cron chama diretamente.
 *
 * O job criado no painel chama a funcao com a anon key e o gateway aceita por
 * verify_jwt, entao a prova de identidade e o header x-cron-secret, cujo valor
 * mora em public.cron_secrets (RLS sem policy: so service_role le). O job
 * recebe o header pela migration que re-agenda o cron.
 *
 * FALHA FECHADA. Antes, linha ausente em cron_secrets ou erro na consulta
 * devolviam `{ cron: false, isServiceRole: false }` em vez de lancar — e os 7
 * chamadores confiam na excecao, descartando o retorno. Com `verify_jwt = false`
 * no config.toml e a chave publicavel embutida no bundle do front, isso
 * transformava cada funcao de cron em endpoint ABERTO enquanto a migration do
 * segredo nao tivesse rodado. Foi o caso de `data-retention-enforcer`, cujo
 * segredo ficou preso atras da migration 20261202060000 que abortou: qualquer
 * pessoa com a anon key podia disparar DELETE em massa em screen_captures,
 * keystroke_logs, activities e security_violations. Agora, sem segredo valido,
 * a credencial de servidor e exigida.
 *
 * `allowUser` existe porque tres funcoes tambem tem botao "executar agora" na
 * tela de admin (slack-mttr-monitor, slack-weekly-digest e escalate-dispute-sla,
 * invocadas com o JWT do usuario). As demais sao so cron/servidor: usuario
 * logado nao dispara expurgo, recalculo de baseline nem drenagem da fila SIEM.
 */
export async function requireCronOrServiceRole(
  req: Request,
  cronName: string,
  opts: { allowUser?: boolean } = {},
) {
  const provided = req.headers.get('x-cron-secret') ?? '';
  const admin = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data } = await admin
    .from('cron_secrets')
    .select('secret')
    .eq('name', cronName)
    .maybeSingle();

  const expected = typeof data?.secret === 'string' ? data.secret : '';
  if (expected && provided && provided === expected) {
    return { cron: true, isServiceRole: false };
  }

  const ctx = opts.allowUser
    ? await requireUserOrServiceRole(req)
    : await requireServiceRole(req);
  return { cron: false, isServiceRole: ctx.isServiceRole };
}

/**
 * Filtro PostgREST que reproduz a policy de tenant das tabelas com company_id:
 * `company_id IS NULL OR company_id = get_user_company_id(auth.uid())`.
 *
 * Consulta feita com service_role ignora RLS, entao sem este filtro uma edge de
 * analise devolve dados de todas as empresas.
 */
export function companyScope(companyId: string | null | undefined): string {
  return companyId ? `company_id.is.null,company_id.eq.${companyId}` : 'company_id.is.null';
}

/**
 * Company do chamador, ou null quando o chamador e a service_role
 * (interno/cron, que ja e confiavel e pode varrer todas).
 */
export async function callerCompanyId(
  admin: {
    rpc: (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data?: unknown }>;
  },
  ctx: { user: { id: string } | null; isServiceRole: boolean },
): Promise<string | null> {
  if (ctx.isServiceRole || !ctx.user) return null;

  const { data } = await admin.rpc('get_user_company_id', { _user_id: ctx.user.id });

  return typeof data === 'string' && data ? data : null;
}

/**
 * Escopo de tenant do chamador: a company dele, ou null quando o chamador e a
 * service_role (interno/cron, que ja e confiavel e pode varrer todas).
 */
export async function callerCompanyScope(
  admin: {
    rpc: (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data?: unknown }>;
  },
  ctx: { user: { id: string } | null; isServiceRole: boolean },
): Promise<string | null> {
  if (ctx.isServiceRole || !ctx.user) return null;

  return companyScope(await callerCompanyId(admin, ctx));
}

/**
 * Aplica o escopo de tenant em consultas feitas com service_role. Sem escopo
 * (chamador interno) devolve a consulta intacta.
 */
export function withCompanyScope<T>(query: T, scope: string | null): T {
  if (!scope) return query;

  return (query as unknown as { or: (filter: string) => T }).or(scope);
}

/**
 * Dono do recurso, para decidir se o chamador pode AGIR sobre uma linha.
 *
 * `callerCompanyId` devolve `null` em dois casos diferentes — service_role e
 * usuario sem empresa — e confundir os dois numa decisao de autorizacao daria
 * acesso de interno a quem nao tem empresa. Aqui os dois casos ficam
 * separados: `internal` e credencial de servidor, `companyId` e a empresa do
 * usuario (pode ser null).
 */
export async function callerTenant(
  admin: {
    rpc: (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data?: unknown }>;
  },
  ctx: { user: { id: string } | null; isServiceRole: boolean },
): Promise<{ internal: boolean; companyId: string | null }> {
  if (ctx.isServiceRole) return { internal: true, companyId: null };
  if (!ctx.user) return { internal: false, companyId: null };

  return {
    internal: false,
    companyId: await callerCompanyId(admin, { user: ctx.user, isServiceRole: false }),
  };
}

/**
 * `true` quando o chamador pode agir sobre um recurso dessa empresa.
 *
 * Regras, nesta ordem: credencial de servidor pode tudo; recurso sem empresa
 * (`company_id IS NULL`) e global e segue acessivel, como nas policies do
 * banco; fora disso, so a propria empresa.
 *
 * Por que importa: webhook, device e integracao do Slack eram buscados por id
 * com service_role (que ignora RLS) depois de um `has_role('admin')` GLOBAL —
 * entao o admin da empresa A disparava o webhook da B, mandava push para o
 * aparelho da B e reenviava a notificacao da B.
 */
export function mayActOnCompany(
  tenant: { internal: boolean; companyId: string | null },
  rowCompanyId: string | null | undefined,
): boolean {
  if (tenant.internal) return true;
  if (!rowCompanyId) return true;

  return tenant.companyId === rowCompanyId;
}

/**
 * Client que fala como o chamador (token dele), entao as policies (RLS) valem
 * exatamente como valem para o front. Usar service_role ignora RLS; usar este
 * client e o caminho certo em tabela sem company_id, cuja policy escopa por
 * join (ex.: attendance_records via employees).
 */
export function callerClient(req: Request) {
  const authHeader = req.headers.get('Authorization') ?? req.headers.get('authorization') ?? '';
  const apiKey = req.headers.get('apikey') ?? Deno.env.get('SUPABASE_ANON_KEY') ?? '';

  return createClient(Deno.env.get('SUPABASE_URL') ?? '', apiKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: authHeader ? { headers: { Authorization: authHeader } } : {},
  });
}
