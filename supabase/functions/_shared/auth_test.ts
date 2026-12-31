import { assertEquals, assertRejects } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  callerCompanyId,
  callerCompanyScope,
  companyScope,
  callerTenant,
  mayActOnCompany,
  requireCronOrServiceRole,
  requireServiceRole,
  requireUserOrServiceRole,
  withCompanyScope,
} from "./auth.ts";

const SERVICE_KEY = "service-role-key-de-teste";

function req(headers: Record<string, string>) {
  return new Request("https://example.test/functions/v1/_gate", { method: "POST", headers });
}

Deno.test("requireUserOrServiceRole - sem Authorization lanca", async () => {
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY);
  await assertRejects(() => requireUserOrServiceRole(req({ apikey: "chave-publicavel" })));
});

Deno.test("requireUserOrServiceRole - service_role passa como interno", async () => {
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY);
  const ctx = await requireUserOrServiceRole(req({ Authorization: `Bearer ${SERVICE_KEY}` }));
  assertEquals(ctx.isServiceRole, true);
  assertEquals(ctx.user, null);
});

Deno.test("requireUserOrServiceRole - service_role tambem passa via apikey", async () => {
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY);
  const ctx = await requireUserOrServiceRole(req({ apikey: SERVICE_KEY }));
  assertEquals(ctx.isServiceRole, true);
  assertEquals(ctx.user, null);
});

Deno.test(
  "requireUserOrServiceRole - chave publicavel nao e confundida com service_role",
  async () => {
    Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY);
    Deno.env.set("SUPABASE_URL", "https://project-inexistente.invalid");
    await assertRejects(() =>
      requireUserOrServiceRole(
        req({ apikey: "chave-publicavel", Authorization: "Bearer chave-publicavel" })
      )
    );
  }
);

Deno.test(
  "requireUserOrServiceRole - sem service_role configurada nao aceita token vazio",
  async () => {
    Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "");
    await assertRejects(() => requireUserOrServiceRole(req({ Authorization: "Bearer " })));
  }
);

Deno.test("requireServiceRole - service_role via Authorization passa", async () => {
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY);
  const ctx = await requireServiceRole(req({ Authorization: `Bearer ${SERVICE_KEY}` }));
  assertEquals(ctx.isServiceRole, true);
});

Deno.test("requireServiceRole - service_role via apikey passa", async () => {
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY);
  const ctx = await requireServiceRole(req({ apikey: SERVICE_KEY }));
  assertEquals(ctx.isServiceRole, true);
});

Deno.test("requireServiceRole - chave publicavel do front e recusada", async () => {
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY);
  Deno.env.set("SUPABASE_URL", "https://project-inexistente.invalid");
  await assertRejects(() =>
    requireServiceRole(
      req({ apikey: "sb_publishable_front", Authorization: "Bearer sb_publishable_front" })
    )
  );
});

Deno.test("requireServiceRole - sem credencial nenhuma recusa", async () => {
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "");
  Deno.env.set("SUPABASE_URL", "https://project-inexistente.invalid");
  await assertRejects(() => requireServiceRole(req({})));
});

Deno.test("companyScope - com empresa libera a empresa e as linhas globais", () => {
  assertEquals(companyScope("empresa-1"), "company_id.is.null,company_id.eq.empresa-1");
});

Deno.test("companyScope - sem empresa libera apenas as linhas globais", () => {
  assertEquals(companyScope(null), "company_id.is.null");
  assertEquals(companyScope(undefined), "company_id.is.null");
  assertEquals(companyScope(""), "company_id.is.null");
});

Deno.test("withCompanyScope - chamador interno nao recebe filtro", () => {
  const query = { or: () => "filtrado" };
  assertEquals(withCompanyScope(query, null), query);
});

Deno.test("withCompanyScope - aplica o filtro de empresa no builder", () => {
  const query = { or: (filter: string) => `or(${filter})` };
  const resultado: unknown = withCompanyScope(query, "company_id.is.null,company_id.eq.empresa-1");

  assertEquals(resultado, "or(company_id.is.null,company_id.eq.empresa-1)");
});

Deno.test("callerCompanyScope - service_role varre todas as empresas", async () => {
  const admin = {
    rpc: () => {
      throw new Error("nao deve consultar a empresa do chamador");
    },
  };
  assertEquals(await callerCompanyScope(admin, { user: null, isServiceRole: true }), null);
});

Deno.test("callerCompanyScope - usuario logado filtra pela empresa dele", async () => {
  const chamadas: { fn: string; args?: Record<string, unknown> }[] = [];
  const admin = {
    rpc: (fn: string, args?: Record<string, unknown>) => {
      chamadas.push({ fn, args });
      return Promise.resolve({ data: "empresa-9", error: null });
    },
  };

  assertEquals(
    await callerCompanyScope(admin, { user: { id: "user-1" }, isServiceRole: false }),
    "company_id.is.null,company_id.eq.empresa-9"
  );
  assertEquals(chamadas, [{ fn: "get_user_company_id", args: { _user_id: "user-1" } }]);
});

Deno.test("callerCompanyScope - usuario sem empresa nao ve dados de terceiros", async () => {
  const admin = { rpc: () => Promise.resolve({ data: null, error: null }) };
  assertEquals(
    await callerCompanyScope(admin, { user: { id: "user-2" }, isServiceRole: false }),
    "company_id.is.null"
  );
});

Deno.test("callerCompanyId - service_role nao consulta empresa", async () => {
  const admin = {
    rpc: () => {
      throw new Error("nao deve consultar a empresa do chamador");
    },
  };
  assertEquals(await callerCompanyId(admin, { user: null, isServiceRole: true }), null);
});

Deno.test("callerCompanyId - devolve a empresa do usuario logado", async () => {
  const admin = { rpc: () => Promise.resolve({ data: "empresa-9", error: null }) };
  assertEquals(
    await callerCompanyId(admin, { user: { id: "user-1" }, isServiceRole: false }),
    "empresa-9"
  );
});

Deno.test("callerCompanyId - resposta vazia vira null (usuario sem empresa)", async () => {
  const admin = { rpc: () => Promise.resolve({ data: "", error: null }) };
  assertEquals(
    await callerCompanyId(admin, { user: { id: "user-3" }, isServiceRole: false }),
    null
  );
});
// Contrato: toda consulta feita com service_role nas edges de analise precisa
// aplicar o escopo de empresa (o service_role ignora RLS). Exige --allow-read
// (ver job deno-contract-tests em .github/workflows/ci.yml).
const EDGES_DE_ANALISE = [
  "analyze-activity",
  "behavior-pattern",
  "summarize-activity",
  "smart-recommendations",
  "predict-anomaly",
  "trend-forecasting",
  "natural-language-query",
];

for (const edge of EDGES_DE_ANALISE) {
  Deno.test(`${edge} - toda consulta usa escopo de empresa`, async () => {
    const fonte = await Deno.readTextFile(new URL(`../${edge}/index.ts`, import.meta.url));
    const consultas = fonte.match(/(?<!Array)\.from\(/g)?.length ?? 0;
    const escopos = fonte.match(/withCompanyScope\(/g)?.length ?? 0;

    assertEquals(consultas > 0, true, "edge sem consulta de tabela");
    assertEquals(escopos, consultas, "consulta com service_role sem escopo de empresa");
  });
}

// Contrato: as edges que buscam um recurso POR ID com service_role depois de um
// `has_role('admin')` GLOBAL precisam checar de qual empresa o recurso e. Sem
// isso, o admin da empresa A disparava o webhook da B, mandava push para o
// aparelho da B, reenviava a notificacao da B e, informando
// `target_integration_id`, redirecionava a mensagem da B para o Slack dele.
const EDGES_COM_RECURSO_POR_ID = [
  "send-webhook",
  "send-push-notification",
  "slack-notify",
  "slack-dlq-replay",
  "slack-dlq-bulk-replay",
];

for (const edge of EDGES_COM_RECURSO_POR_ID) {
  Deno.test(`${edge} - confere a empresa do recurso antes de agir`, async () => {
    const fonte = await Deno.readTextFile(new URL(`../${edge}/index.ts`, import.meta.url));
    assertEquals(
      fonte.includes("mayActOnCompany("),
      true,
      "edge age sobre recurso de outra empresa sem checar o dono"
    );
    assertEquals(fonte.includes("callerTenant("), true, "sem resolver a empresa do chamador");
  });
}

// requireCronOrServiceRole precisa FALHAR FECHADA. Antes, linha ausente em
// cron_secrets ou erro de consulta devolviam { cron: false, isServiceRole:
// false } em vez de lancar, e os 7 chamadores confiam na excecao: com
// verify_jwt = false, cada funcao de cron virava endpoint aberto enquanto a
// migration do segredo nao tivesse rodado. Aqui SUPABASE_URL aponta para host
// inexistente, entao a consulta a cron_secrets sempre falha — exatamente o
// cenario de "segredo indisponivel".
function semSegredo() {
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY);
  Deno.env.set("SUPABASE_URL", "https://project-inexistente.invalid");
}

Deno.test("requireCronOrServiceRole - segredo indisponivel e anon key recusa", async () => {
  semSegredo();
  await assertRejects(() =>
    requireCronOrServiceRole(req({ apikey: "chave-publicavel" }), "data-retention-enforcer")
  );
});

Deno.test(
  "requireCronOrServiceRole - segredo indisponivel e x-cron-secret falso recusa",
  async () => {
    semSegredo();
    await assertRejects(() =>
      requireCronOrServiceRole(
        req({ apikey: "chave-publicavel", "x-cron-secret": "chute" }),
        "data-retention-enforcer"
      )
    );
  }
);

Deno.test("requireCronOrServiceRole - service_role passa mesmo sem segredo", async () => {
  semSegredo();
  const ctx = await requireCronOrServiceRole(
    req({ Authorization: `Bearer ${SERVICE_KEY}` }),
    "data-retention-enforcer"
  );
  assertEquals(ctx.isServiceRole, true);
  assertEquals(ctx.cron, false);
});

Deno.test(
  "requireCronOrServiceRole - sem allowUser, JWT de usuario nao passa (expurgo nao e acao de usuario)",
  async () => {
    semSegredo();
    await assertRejects(() =>
      requireCronOrServiceRole(
        req({ Authorization: "Bearer jwt-de-usuario-logado", apikey: "chave-publicavel" }),
        "data-retention-enforcer"
      )
    );
  }
);

Deno.test(
  "requireCronOrServiceRole - allowUser nao afrouxa para quem nao tem credencial",
  async () => {
    semSegredo();
    await assertRejects(() =>
      requireCronOrServiceRole(req({ apikey: "chave-publicavel" }), "slack-weekly-digest", {
        allowUser: true,
      })
    );
  }
);

// `callerCompanyId` devolve null para service_role E para usuario sem empresa.
// Confundir os dois numa decisao de autorizacao daria acesso de interno a quem
// nao tem empresa, e era por esse caminho que o admin da empresa A disparava o
// webhook da B (busca por id com service_role apos `has_role('admin')` global).
const rpcVazio = { rpc: () => Promise.resolve({ data: null }) };
const rpcEmpresa = (id: string) => ({ rpc: () => Promise.resolve({ data: id }) });

Deno.test("callerTenant separa credencial de servidor de usuario sem empresa", async () => {
  assertEquals(await callerTenant(rpcVazio, { user: null, isServiceRole: true }), {
    internal: true,
    companyId: null,
  });
  assertEquals(await callerTenant(rpcVazio, { user: { id: "u1" }, isServiceRole: false }), {
    internal: false,
    companyId: null,
  });
  assertEquals(
    await callerTenant(rpcEmpresa("empresa-A"), { user: { id: "u1" }, isServiceRole: false }),
    { internal: false, companyId: "empresa-A" }
  );
});

Deno.test("mayActOnCompany: servidor pode tudo", () => {
  const interno = { internal: true, companyId: null };
  assertEquals(mayActOnCompany(interno, "empresa-B"), true);
  assertEquals(mayActOnCompany(interno, null), true);
});

Deno.test("mayActOnCompany: usuario age na propria empresa e nos recursos globais", () => {
  const a = { internal: false, companyId: "empresa-A" };
  assertEquals(mayActOnCompany(a, "empresa-A"), true);
  assertEquals(mayActOnCompany(a, null), true);
  assertEquals(mayActOnCompany(a, undefined), true);
  assertEquals(mayActOnCompany(a, "empresa-B"), false);
});

Deno.test("mayActOnCompany: usuario SEM empresa nao vira interno", () => {
  const semEmpresa = { internal: false, companyId: null };
  assertEquals(mayActOnCompany(semEmpresa, "empresa-A"), false);
  assertEquals(mayActOnCompany(semEmpresa, "empresa-B"), false);
  // Recurso global continua acessivel, como nas policies do banco.
  assertEquals(mayActOnCompany(semEmpresa, null), true);
});
