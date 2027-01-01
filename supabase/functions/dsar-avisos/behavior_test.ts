// Teste de comportamento da edge dsar-avisos (E058).
//
// Import map troca o supabase-js por stub; banco, auth e Resend sao fakes em
// memoria. O handler real (handleRequest), requireCronOrServiceRole e
// montarMensagem rodam de verdade.
//
// Local:
//   DENO_TEST_IMPORT_MAP=dsar-avisos deno test --no-check --allow-env \
//     --allow-read=supabase/functions --import-map=supabase/functions/dsar-avisos/test_stubs/import_map.json \
//     supabase/functions/dsar-avisos/behavior_test.ts

import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";

type Row = Record<string, unknown>;
interface Estado {
  dsar_requests: Row[];
  cron_secrets: Row[];
  user_companies: Row[];
  user_roles: Row[];
  users: Array<{ id: string; email: string }>;
  emails: Array<{ to: string; subject: string; text: string | null; html: string }>;
  resendOk: boolean;
}
const S: Estado = {
  dsar_requests: [],
  cron_secrets: [],
  user_companies: [],
  user_roles: [],
  users: [],
  emails: [],
  resendOk: true,
};
const SEGREDO = "segredo-cron-de-teste";
const SERVICE = "service-role-de-teste";
type Filtro = (r: Row) => boolean;

function tabela(nome: keyof Estado) {
  const filtros: Filtro[] = [];
  let acao: "select" | "update" | "maybeSingle" = "select";
  let patch: Row = {};
  const achar = () => (S[nome] as Row[]).filter((r) => filtros.every((f) => f(r)));
  const exec = (): Promise<{ data: unknown; error: null }> => {
    const linhas = achar();
    if (acao === "update") {
      for (const r of linhas) Object.assign(r, patch);
      return Promise.resolve({ data: linhas.map((r) => ({ id: r.id })), error: null });
    }
    if (acao === "maybeSingle") return Promise.resolve({ data: linhas[0] ?? null, error: null });
    return Promise.resolve({ data: linhas, error: null });
  };
  const q = {
    select(_cols?: string) { return q; },
    // O supabase-js chama maybeSingle().single() internamente; devolve a linha direto.
    maybeSingle() { acao = "maybeSingle"; return Object.assign(exec(), { single: () => exec() }); },

    update(p: Row) { acao = "update"; patch = p; return q; },
    eq(col: string, val: unknown) { filtros.push((r) => r[col] === val); return q; },
    in(col: string, vals: unknown[]) { filtros.push((r) => vals.includes(r[col])); return q; },
    is(col: string, val: null) { filtros.push((r) => (val === null ? r[col] === null || r[col] === undefined : r[col] === val)); return q; },
    or(expr: string) {
      // so o formato usado: "col.is.null,col2.is.null"
      const cols = expr.split(",").map((p) => p.split(".")[0]);
      filtros.push((r) => cols.some((c) => r[c] === null || r[c] === undefined));
      return q;
    },
    order(_col: string, _o?: unknown) { return q; },
    // Depois de limit() o await tem de resolver a lista, nao reentrar no thenable.
    limit(n: number) {
      const lista = achar().slice(0, n);
      return { data: lista, error: null, then: (ok: (v: unknown) => unknown) => ok({ data: lista, error: null }) };
    },
    then(resolve: (v: unknown) => unknown) { return exec().then(resolve); },
  };
  return q;
}

function fakeCreateClient(_url: string, _key: string, _opts?: unknown) {
  return {
    from: (nome: string) => tabela(nome as keyof Estado),
    auth: {
      admin: {
        listUsers: () => Promise.resolve({ data: { users: S.users.map((u) => ({ ...u })) }, error: null }),
      },
    },
  };
}
// import map troca "npm:@supabase/supabase-js@2" por este modulo, entao o nome importado tem de existir.
export { fakeCreateClient as createClient };

const emUso = (() => {
  try { return Deno.env.get("DENO_TEST_IMPORT_MAP") === "dsar-avisos"; } catch { return false; }
})();

let handleRequest: ((req: Request) => Promise<Response>) | undefined;
const ignore = !emUso;
if (emUso) {
  (globalThis as Record<string, unknown>).__dsarAvisosDeps = { createClient: fakeCreateClient };
  Deno.env.set("SUPABASE_URL", "https://stub.supabase.co");
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE);
  Deno.env.set("RESEND_API_KEY", "re_teste");
  Deno.env.set("EMAIL_FROM", "Sentinela <noreply@sentinela.app>");
  const realFetch = globalThis.fetch;
  globalThis.fetch = ((input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url === "https://api.resend.com/emails") {
      const body = JSON.parse(String(init?.body ?? "{}"));
      if (S.resendOk) for (const para of (body.to ?? []) as string[]) S.emails.push({ to: para, subject: body.subject, text: body.text ?? null, html: body.html ?? "" });
      return Promise.resolve(new Response(JSON.stringify({ id: "x" }), { status: S.resendOk ? 200 : 500 }));
    }
    return realFetch(input as never, init);
  }) as typeof fetch;
  const mod = await import("./index.ts");
  handleRequest = mod.handleRequest;
}

const AGORA = Date.now();
const EM = (dias: number) => new Date(AGORA + dias * 86400000).toISOString();
function seed() {
  S.dsar_requests = [
    { id: "p1", request_type: "access", status: "pending", due_at: EM(15), subject_name: "Fulano", company_id: "c1", aviso_enviado_em: null, lembrete_vencimento_em: null },
    { id: "p2", request_type: "erasure", status: "in_progress", due_at: EM(2), subject_name: "Beltrana", company_id: "c1", aviso_enviado_em: EM(-10), lembrete_vencimento_em: null },
    { id: "p3", request_type: "access", status: "pending", due_at: EM(15), subject_name: "Longe", company_id: "c1", aviso_enviado_em: EM(-1), lembrete_vencimento_em: null },
    { id: "p4", request_type: "access", status: "rejected", due_at: EM(1), subject_name: "Fechado", company_id: "c1", aviso_enviado_em: null, lembrete_vencimento_em: null },
    { id: "p5", request_type: "access", status: "pending", due_at: EM(15), subject_name: "Sem empresa", company_id: null, aviso_enviado_em: null, lembrete_vencimento_em: null },
    { id: "p6", request_type: "access", status: "fulfilled", due_at: EM(1), subject_name: "Concluido", company_id: "c1", aviso_enviado_em: null, lembrete_vencimento_em: null },
  ];
  S.cron_secrets = [{ name: "dsar-avisos", secret: SEGREDO }];
  S.user_companies = [
    { company_id: "c1", user_id: "u-admin" },
    { company_id: "c1", user_id: "u-comum" },
    { company_id: "c2", user_id: "u-outro" },
  ];
  S.user_roles = [
    { user_id: "u-admin", role: "admin" },
    { user_id: "u-comum", role: "user" },
    { user_id: "u-outro", role: "admin" },
  ];
  S.users = [
    { id: "u-admin", email: "Admin@c1.com" },
    { id: "u-comum", email: "comum@c1.com" },
    { id: "u-outro", email: "outro@c2.com" },
  ];
  S.emails = [];
  S.resendOk = true;
}

const post = (headers: Record<string, string>) =>
  handleRequest!(new Request("https://stub/functions/v1/dsar-avisos", { method: "POST", headers, body: "{}" }));

Deno.test("POST sem segredo devolve 401 e nao envia nem marca", async () => {
  if (ignore) { setup(); return; }
  seed();
  const r = await post({});
  assertEquals(r.status, 401);
  assertEquals(S.emails.length, 0);
  assertEquals(S.dsar_requests[0].aviso_enviado_em, null);
  const r2 = await post({ "x-cron-secret": "errado" });
  assertEquals(r2.status, 401);
});

Deno.test("GET devolve 405", async () => {
  if (ignore) { setup(); return; }
  seed();
  const r = await handleRequest!(new Request("https://stub/functions/v1/dsar-avisos", { method: "GET" }));
  assertEquals(r.status, 405);
});

Deno.test("pedido novo gera 1 aviso so para admin da empresa; mesma execucao repetida nao reenvia", async () => {
  if (ignore) { setup(); return; }
  seed();
  const r = await post({ "x-cron-secret": SEGREDO });
  assertEquals(r.status, 200);
  const j = await r.json();
  assertEquals(j.avisos, 1, "json=" + JSON.stringify(j));
  assertEquals(j.lembretes, 1, "json=" + JSON.stringify(j));
  assertEquals(j.sem_empresa, 1, "json=" + JSON.stringify(j)); // p5 sem company_id
  assertEquals(j.falhas, 0, "json=" + JSON.stringify(j) + " emails=" + JSON.stringify(S.emails));
  assertEquals(S.emails.length, 2, "emails=" + JSON.stringify(S.emails.map((e) => e.to)));
  for (const e of S.emails) {
    assertEquals(e.to, "admin@c1.com");
    assertEquals(e.to.includes("comum@c1.com"), false);
    assertEquals(e.to.includes("outro@c2.com"), false);
    assertEquals(e.text!.includes("comum@c1.com"), false);
  }
  const aviso = S.emails.find((e) => e.subject.includes("novo") || e.subject.includes("Novo"))!;
  assertEquals(aviso.text!.includes("Fulano"), true);
  assertEquals(aviso.text!.includes("p1"), false);
  assertEquals(aviso.text!.includes("15"), true);
  assertEquals(S.dsar_requests.find((r) => r.id === "p1")!.aviso_enviado_em !== null, true);
  const r2 = await post({ "x-cron-secret": SEGREDO });
  const j2 = await r2.json();
  assertEquals(j2.avisos, 0);
  assertEquals(j2.lembretes, 0);
  assertEquals(S.emails.length, 2);
});

Deno.test("falha do Resend solta a marca e a hora seguinte reenvia", async () => {
  if (ignore) { setup(); return; }
  seed();
  S.resendOk = false;
  const j = await (await post({ "x-cron-secret": SEGREDO })).json();
  assertEquals(j.falhas, 2, "json=" + JSON.stringify(j) + " emails=" + JSON.stringify(S.emails));
  assertEquals(j.avisos, 0);
  assertEquals(S.dsar_requests.find((r) => r.id === "p1")!.aviso_enviado_em, null);
  S.resendOk = true;
  const j2 = await (await post({ "x-cron-secret": SEGREDO })).json();
  assertEquals(j2.avisos, 1);
  assertEquals(j2.lembretes, 1);
});

function setup() {
  // sem import map o teste e ignorado (rodar pela CI com DENO_TEST_IMPORT_MAP=dsar-avisos)
}
