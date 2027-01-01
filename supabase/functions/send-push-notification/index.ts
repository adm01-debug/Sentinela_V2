import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { lerCredencial } from "../_shared/env.ts";
import { callerTenant, mayActOnCompany, requireUserOrServiceRole } from "../_shared/auth.ts";
import {
  createWebPushServer,
  isGoneSubscription,
  parseStoredSubscription,
  sendWebPush,
  type WebPushPayload,
} from "../_shared/webPush.ts";
import {
  AUTH_USERS_PER_PAGE,
  alcancaTerceiros,
  emailsProcurados,
  fimDaPaginacao,
  identificadorDeLimite,
  MAX_AUTH_USERS_PAGES,
  podeDisparar,
  tagValida,
} from "./pushRules.ts";
import {
  ACK_LINK_TTL_DAYS,
  assinarLink,
  canalDoAviso,
  contarCanais,
  type CanalDoAviso,
  type DestinoDoAviso,
} from "../_shared/ackLink.ts";

// Copia local da lista de `pushRules.ts`: a guarda de papel
// (`scripts/ci/role-enum-guard`) so prova constantes declaradas no proprio
// arquivo, e `app_role` de producao lista exatamente estes valores.
const PAPEIS_ELEVADOS = ["admin", "Admin", "Manager"] as const;

/**
 * Entrega de push para o navegador (Web Push/VAPID) e, quando existir token
 * FCM, para dispositivos moveis.
 *
 * Historico desta funcao: ela so falava FCM legado (`to`/`Authorization: key=`)
 * recebendo `device_tokens[]`, mas nenhum chamador do repo mandava esse campo —
 * os tres chamadores vivos mandavam `device_id` ou `employee_ids` e recebiam
 * 400. O unico inscritor do front gravava subscription Web Push (VAPID) em
 * `push_subscriptions`, protocolo que a FCM legada nao aceita. Resultado: push
 * do navegador nunca chegou a ninguem.
 *
 * Contrato agora (superset, sem quebrar quem manda `device_tokens`):
 *   destino: user_ids[] | employee_ids[] | device_id | device_tokens[]
 *   conteudo: title, body, type, url, tag, data, priority
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Papeis que podem disparar push para outra pessoa. Valores conforme o enum
// public.app_role (o enum tem variantes em maiuscula, por isso os dois).
const TTL_SECONDS = 3600;

// Mensagens prontas para os chamadores que mandam so o `type` (ex.: o hook de
// ciencia de politica, que nunca envia title/body).
const TYPE_TEMPLATES: Record<string, { title: string; body: string; url?: string }> = {
  policy_acknowledgment: {
    title: "Politica aguardando ciencia",
    body: "Voce tem uma politica pendente de confirmacao.",
  },
  location_request: {
    title: "Atualizacao de localizacao",
    body: "Abra o app para enviar sua localizacao.",
  },
};

const PushNotificationSchema = z
  .object({
    user_ids: z.array(z.string().min(1)).max(200).optional(),
    employee_ids: z.array(z.string().min(1)).max(200).optional(),
    device_id: z.string().min(1).optional(),
    device_tokens: z.array(z.string().min(1)).max(100).optional(),
    title: z.string().min(1).max(120).optional(),
    body: z.string().min(1).max(500).optional(),
    type: z.string().min(1).max(60).optional(),
    url: z.string().max(500).optional(),
    tag: z.string().max(60).optional(),
    data: z.record(z.unknown()).optional(),
    priority: z.enum(["high", "normal"]).default("normal"),
  })
  .superRefine((value, ctx) => {
    const hasTarget =
      (value.user_ids?.length ?? 0) > 0 ||
      (value.employee_ids?.length ?? 0) > 0 ||
      Boolean(value.device_id) ||
      (value.device_tokens?.length ?? 0) > 0;
    if (!hasTarget) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "informe user_ids, employee_ids, device_id ou device_tokens",
      });
    }
  });

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function adminClient(): SupabaseClient {
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !serviceRoleKey) throw new Error("SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY ausentes");
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}


// ---------------------------------------------------------------------------
// E059: pedido de aceite de politica por e-mail
// ---------------------------------------------------------------------------

interface CanalDeEmail {
  /** links individuais que sairam por e-mail */
  enviados: number;
  /** funcionarios sem login e sem e-mail: so papel */
  sem_email: number;
  /** tem e-mail valido mas o provedor nao esta configurado ou recusou */
  falhas: number;
  /** motivo legivel quando nada saiu */
  motivo: string | null;
  /** contagem por canal, para a tela trocar o aviso generico */
  canais: { push: number; email: number; sem_canal: number; sem_email: number };
}

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function siteDoApp(): string {
  return (Deno.env.get("SITE_URL") || "https://sentinela-v2.vercel.app").replace(/\/+$/, "");
}

/**
 * Monta e envia um link individual por funcionario. Recebe os dados ja
 * buscados para ficar testavel; nao le banco.
 */
export async function enviarLinkDeAceite(dados: {
  funcionarioId: string;
  funcionarioNome: string;
  email: string;
  politicaId: string;
  politicaNome: string;
  validadeSegundos: number;
  segredo: string;
  baseUrl: string;
}): Promise<string> {
  const expira = Math.floor(Date.now() / 1000) + dados.validadeSegundos;
  const token = await assinarLink(
    { funcionario: dados.funcionarioId, politica: dados.politicaId, expira },
    dados.segredo
  );
  const link = `${dados.baseUrl}/aceite-politica?t=${encodeURIComponent(token)}`;
  const nome = escaparHtml(dados.funcionarioNome);
  const politica = escaparHtml(dados.politicaNome);

  const resendKey = lerCredencial("RESEND_API_KEY");
  if (!resendKey) throw new Error("resend_not_configured");

  const resposta = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Sentinela <noreply@sentinela.app>",
      to: [dados.email],
      subject: `Ciencia da politica: ${dados.politicaNome}`,
      html:
        `<p>Ola, ${nome}.</p>` +
        `<p>A empresa precisa da sua ciencia da politica <strong>${politica}</strong>. ` +
        `Abra o link abaixo, leia o texto e clique em "Li e estou ciente".</p>` +
        `<p><a href="${link}">Abrir a politica e confirmar</a></p>` +
        `<p>O link vale ate ${new Date(expira * 1000).toLocaleDateString("pt-BR")}. ` +
        `Se ele expirar, peca um novo ao administrador.</p>`,
      text:
        `Ola, ${dados.funcionarioNome}. A empresa precisa da sua ciencia da politica ` +
        `${dados.politicaNome}. Abra ${link} e clique em "Li e estou ciente". ` +
        `O link vale ate ${new Date(expira * 1000).toLocaleDateString("pt-BR")}.`,
    }),
  });
  const corpo = await resposta.text();
  if (!resposta.ok) {
    throw new Error(`resend_${resposta.status}: ${corpo.slice(0, 200)}`);
  }
  return link;
}

async function usuariosComPush(
  admin: SupabaseClient,
  userIds: string[]
): Promise<Set<string>> {
  if (userIds.length === 0) return new Set();
  const { data, error } = await admin
    .from("push_subscriptions")
    .select("user_id")
    .in("user_id", userIds);
  if (error) throw error;
  return new Set(
    ((data ?? []) as Array<{ user_id: string | null }>)
      .map((row) => row.user_id)
      .filter((id): id is string => Boolean(id))
  );
}

/**
 * Para cada funcionario selecionado: push quando tem assinatura, senao e-mail
 * com link individual. Sem e-mail, fica contado para a tela mandar colher em
 * papel. Nada aqui envia push: essa parte segue no corpo principal.
 */
export async function avisarPorEmail(
  admin: SupabaseClient,
  funcionarioIds: string[]
): Promise<CanalDeEmail> {
  const vazio: CanalDeEmail = {
    enviados: 0,
    sem_email: 0,
    falhas: 0,
    motivo: null,
    canais: { push: 0, email: 0, sem_canal: 0, sem_email: 0 },
  };

  const { data: funcionarios, error: erroFuncionarios } = await admin
    .from("employees")
    .select("id, name, email")
    .in("id", funcionarioIds);
  if (erroFuncionarios) throw erroFuncionarios;
  const lista = ((funcionarios ?? []) as Array<{
    id: string;
    name: string | null;
    email: string | null;
  }>).filter((row) => row.id);

  const { data: politicas, error: erroPoliticas } = await admin
    .from("security_policies")
    .select("id, name")
    .eq("enabled", true)
    .order("name");
  if (erroPoliticas) throw erroPoliticas;
  const vigentes = (politicas ?? []) as Array<{ id: string; name: string }>;
  // Sem politica vigente nao ha o que assinar: o e-mail sairia com link para
  // um id que a rota publica nao reconhece.
  if (vigentes.length === 0) return { ...vazio, motivo: "sem_politica_ativa" };

  const loginPorEmail = new Map<string, string>();
  for (const [email, userId] of await emailsProcuradosNoAuth(admin, lista)) {
    loginPorEmail.set(email, userId);
  }
  const loginsComPush = await usuariosComPush(admin, [...loginPorEmail.values()]);

  const canais: CanalDoAviso[] = [];
  let enviados = 0;
  let falhas = 0;
  let primeiroMotivo: string | null = null;
  const segredo = lerCredencial("ACK_LINK_SECRET");
  const baseUrl = siteDoApp();
  const validadeSegundos = ACK_LINK_TTL_DAYS * 86_400;

  for (const funcionario of lista) {
    const email = (funcionario.email ?? "").trim().toLowerCase();
    const login = email ? loginPorEmail.get(email) : undefined;
    const destino: DestinoDoAviso = {
      email: EMAIL_VALIDO.test(email) ? email : null,
      temLogin: Boolean(login),
      temPush: Boolean(login && loginsComPush.has(login)),
    };
    const canal = canalDoAviso(destino);
    canais.push(canal);
    if (canal !== "email") continue;

    if (!segredo) {
      falhas += 1;
      primeiroMotivo ??= "ack_link_secret_ausente";
      continue;
    }
    try {
      // Um e-mail por politica vigente: "Solicitar aceite" cobra todas, e o
      // link assinado prova exatamente uma.
      for (const politica of vigentes) {
        await enviarLinkDeAceite({
          funcionarioId: funcionario.id,
          funcionarioNome: funcionario.name ?? email,
          email: destino.email as string,
          politicaId: politica.id,
          politicaNome: politica.name,
          validadeSegundos,
          segredo,
          baseUrl,
        });
        enviados += 1;
      }
    } catch (erro) {
      falhas += 1;
      const mensagem = erro instanceof Error ? erro.message : String(erro);
      primeiroMotivo ??= mensagem;
      console.error("aceite por e-mail falhou:", mensagem);
    }
  }

  const contagem = contarCanais(canais);
  return {
    enviados,
    sem_email: contagem.sem_email,
    falhas,
    motivo: primeiroMotivo,
    canais: contagem,
  };
}

async function canTargetOthers(admin: SupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .in("role", PAPEIS_ELEVADOS)
    .limit(1);
  if (error) return false;
  return (data?.length ?? 0) > 0;
}

/** employees guarda email, nao user_id; o vinculo com quem loga e pelo email. */
async function resolveUserIdsByEmployeeIds(
  admin: SupabaseClient,
  employeeIds: string[]
): Promise<{ userIds: string[]; unresolved: number }> {
  if (employeeIds.length === 0) return { userIds: [], unresolved: 0 };

  const { data: employees, error } = await admin
    .from("employees")
    .select("email")
    .in("id", employeeIds);
  if (error) throw error;

  const wantedEmails = emailsProcurados(employees as Array<{ email?: unknown }> | null);
  if (wantedEmails.size === 0) return { userIds: [], unresolved: employeeIds.length };

  const found = new Map<string, string>();
  for (let page = 1; page <= MAX_AUTH_USERS_PAGES; page++) {
    const { data, error: usersError } = await admin.auth.admin.listUsers({
      page,
      perPage: AUTH_USERS_PER_PAGE,
    });
    if (usersError) throw usersError;
    const users = data?.users ?? [];
    for (const user of users) {
      const email = user.email?.toLowerCase();
      if (email && wantedEmails.has(email) && !found.has(email)) found.set(email, user.id);
    }
    if (users.length < AUTH_USERS_PER_PAGE || fimDaPaginacao(page, found.size, wantedEmails.size))
      break;
  }

  return { userIds: [...new Set(found.values())], unresolved: wantedEmails.size - found.size };
}

/**
 * E059: mesmo varredura de `resolveUserIdsByEmployeeIds`, mas devolve o par
 * email -> user_id. O canal do aviso depende de saber QUAL login pertence ao
 * funcionario (para checar `push_subscriptions`), nao so o id solto.
 */
async function emailsProcuradosNoAuth(
  admin: SupabaseClient,
  employees: Array<{ email?: unknown }>
): Promise<Map<string, string>> {
  const procurados = emailsProcurados(employees);
  const encontrados = new Map<string, string>();
  if (procurados.size === 0) return encontrados;

  for (let page = 1; page <= MAX_AUTH_USERS_PAGES; page++) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: AUTH_USERS_PER_PAGE,
    });
    if (error) throw error;
    const users = data?.users ?? [];
    for (const user of users) {
      const email = user.email?.toLowerCase();
      if (email && procurados.has(email) && !encontrados.has(email)) {
        encontrados.set(email, user.id);
      }
    }
    if (
      users.length < AUTH_USERS_PER_PAGE ||
      fimDaPaginacao(page, encontrados.size, procurados.size)
    )
      break;
  }
  return encontrados;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // verify_jwt = true aceita a chave publicavel no gateway; o gate real
    // acontece aqui (ver _shared/auth.ts).
    let caller: { user: { id: string } | null; isServiceRole: boolean };
    try {
      caller = (await requireUserOrServiceRole(req)) as {
        user: { id: string } | null;
        isServiceRole: boolean;
      };
    } catch {
      return json({ error: "Unauthorized" }, 401);
    }

    const limiteId = identificadorDeLimite(caller.user?.id, req.headers.get("x-forwarded-for"));
    const rateLimitResult = await checkRateLimit(limiteId, "send-push", 30, 60);
    if (!rateLimitResult.allowed) {
      return json({ error: "Rate limit exceeded" }, 429);
    }

    const body = await req.json();
    const validationResult = PushNotificationSchema.safeParse(body);
    if (!validationResult.success) {
      return json({ error: "Validation failed", details: validationResult.error.flatten() }, 400);
    }

    const {
      user_ids: requestedUserIds = [],
      employee_ids: requestedEmployeeIds = [],
      device_id: requestedDeviceId,
      device_tokens: legacyDeviceTokens = [],
      type,
      data,
      priority,
    } = validationResult.data;

    const template = type ? TYPE_TEMPLATES[type] : undefined;
    const title = validationResult.data.title ?? template?.title;
    const messageBody = validationResult.data.body ?? template?.body;
    if (!title || !messageBody) {
      return json({ error: "title e body sao obrigatorios (ou use um type com template)" }, 400);
    }

    const admin = adminClient();

    const employeeResolution = await resolveUserIdsByEmployeeIds(admin, requestedEmployeeIds);
    const targetUserIds = [...new Set([...requestedUserIds, ...employeeResolution.userIds])];

    if (!caller.isServiceRole) {
      const callerId = caller.user?.id ?? "";
      // device_tokens e device_id sao caminho para APARELHO, nao para pessoa:
      // sem contar os dois aqui, `user_ids: []` + `device_tokens: [token alheio]`
      // nao era "so ele mesmo" nem passava pelo papel -- chegava ao FCM.
      const temAlvoFora = alcancaTerceiros({
        targetUserIds,
        callerId,
        deviceTokens: legacyDeviceTokens,
        deviceId: requestedDeviceId,
      });
      const decidir = (temPapelElevado: boolean) =>
        podeDisparar({ alvoEhSoEleMesmo: false, temPapelElevado }, temAlvoFora);
      if (!decidir(await canTargetOthers(admin, callerId))) {
        return json({ error: "Forbidden: apenas admin/gerente envia push para outra pessoa" }, 403);
      }
    }

    let deviceTokens = [...legacyDeviceTokens];
    if (requestedDeviceId) {
      // Escopo de empresa: o aparelho e buscado por id com service_role, que
      // ignora RLS. Sem isto, admin/gerente da empresa A mandava push para o
      // aparelho de alguem da B. `mobile_devices.company_id` existe desde a
      // migration 20261125193000.
      const { data: device, error: deviceError } = await admin
        .from("mobile_devices")
        .select("push_token, company_id")
        .eq("id", requestedDeviceId)
        .maybeSingle();
      if (deviceError) throw deviceError;

      const tenant = await callerTenant(admin, caller);
      if (
        device &&
        !mayActOnCompany(tenant, (device as { company_id: string | null }).company_id)
      ) {
        return json({ error: "Forbidden: aparelho de outra empresa" }, 403);
      }
      if (device?.push_token) deviceTokens.push(device.push_token);
    }
    deviceTokens = [...new Set(deviceTokens)];

    // E059: quem nao tem push recebe por e-mail um link individual para ler e
    // aceitar. Hoje a unica chamada com `type` e o pedido de aceite de politica;
    // a tela sempre manda `employee_ids`, e cada funcionario precisa de um link
    // proprio (o e-mail vai para todos os selecionados).
    const canalPorEmail =
      type === "policy_acknowledgment" && requestedEmployeeIds.length > 0
        ? await avisarPorEmail(admin, requestedEmployeeIds)
        : null;

    const webPushRequested = targetUserIds.length > 0;
    const fcmRequested = deviceTokens.length > 0;
    const pushServer = webPushRequested ? await createWebPushServer() : null;
    const fcmKey = Deno.env.get("FCM_SERVER_KEY") ?? "";

    if (webPushRequested && !pushServer) {
      return json(
        {
          error: "Web Push nao configurado no servidor",
          code: "web_push_not_configured",
          hint: "defina os secrets VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY nas edge functions",
        },
        503
      );
    }
    if (fcmRequested && !fcmKey) {
      return json(
        {
          error: "FCM nao configurado no servidor",
          code: "fcm_not_configured",
          hint: "defina o secret FCM_SERVER_KEY ou use user_ids para push no navegador",
        },
        503
      );
    }

    const cleanTag = tagValida(validationResult.data.tag);
    const payload: WebPushPayload = {
      title,
      body: messageBody,
      ...(validationResult.data.url ? { url: validationResult.data.url } : {}),
      ...(cleanTag ? { tag: cleanTag } : {}),
      ...(type ? { type } : {}),
      ...(data ? { data } : {}),
    };

    let sent = 0;
    let failed = 0;
    let removed = 0;
    let noSubscription = 0;
    const staleIds: string[] = [];

    if (pushServer && webPushRequested) {
      const { data: rows, error: subscriptionsError } = await admin
        .from("push_subscriptions")
        .select("id, subscription")
        .in("user_id", targetUserIds);
      if (subscriptionsError) throw subscriptionsError;

      const deliveries = (rows ?? []).map((row) => ({
        id: row.id as string,
        subscription: parseStoredSubscription(row.subscription),
      }));
      noSubscription = Math.max(0, targetUserIds.length - deliveries.length);

      for (const delivery of deliveries) {
        if (!delivery.subscription) {
          failed++;
          continue;
        }
        try {
          await sendWebPush(pushServer, delivery.subscription, payload, {
            ttlSeconds: TTL_SECONDS,
            urgency: priority,
            topic: cleanTag,
          });
          sent++;
        } catch (error) {
          failed++;
          if (isGoneSubscription(error)) staleIds.push(delivery.id);
          console.error("web push falhou:", error instanceof Error ? error.message : String(error));
        }
      }

      if (staleIds.length > 0) {
        const { error: deleteError } = await admin
          .from("push_subscriptions")
          .delete()
          .in("id", staleIds);
        if (deleteError) console.error("falha ao limpar inscricoes mortas:", deleteError.message);
        else removed = staleIds.length;
      }
    }

    let fcmSent = 0;
    let fcmFailed = 0;
    if (fcmKey && deviceTokens.length > 0) {
      const fcmResults = await Promise.allSettled(
        deviceTokens.map(async (token) => {
          const response = await fetch("https://fcm.googleapis.com/fcm/send", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `key=${fcmKey}`,
            },
            body: JSON.stringify({
              to: token,
              notification: { title, body: messageBody },
              data: {
                ...(data ?? {}),
                ...(validationResult.data.url ? { url: validationResult.data.url } : {}),
              },
              priority,
            }),
          });
          if (!response.ok) throw new Error(`FCM ${response.status}`);
          return response.json();
        })
      );
      fcmSent = fcmResults.filter((result) => result.status === "fulfilled").length;
      fcmFailed = fcmResults.filter((result) => result.status === "rejected").length;
    }

    sent += fcmSent;
    failed += fcmFailed;

    return json({
      success: sent > 0,
      sent,
      failed,
      web_push: {
        requested: pushServer !== null,
        deliveries: sent - fcmSent,
        removed,
        subscribers_without_subscription: noSubscription,
      },
      fcm: { requested: fcmRequested, sent: fcmSent, failed: fcmFailed },
      unresolved_employees: employeeResolution.unresolved,
      email: canalPorEmail,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("send-push-notification falhou:", message);
    return json({ error: message }, 500);
  }
});
