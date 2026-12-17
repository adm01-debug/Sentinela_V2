import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { callerCompanyId } from "../_shared/auth.ts";
import { identificadorDeLimite } from "../send-push-notification/pushRules.ts";
import {
  decisaoDeEscopo,
  diaDeAtividade,
  ehAdministrador,
  ehSuperAdministrador,
  pontosValidos,
  progressoDaPremiacao,
  respostaDaPremiacao,
  type ProgressoAtual,
} from "./gamificationRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const AwardSchema = z.object({
  employee_id: z.string().uuid(),
  points: z.number().int().positive(),
  reason: z.string().min(1).max(100).default("manual_award"),
  description: z.string().max(500).optional(),
});

/** Tentativas da gravacao otimista antes de devolver conflito. */
const TENTATIVAS = 3;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Missing authorization header" }, 401);

    const token = authHeader.replace("Bearer ", "");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Rejeita credenciais anon/publishable; exige claim de admin
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);
    if (authError || !user) return json({ error: "Unauthorized" }, 401);

    // Cota por usuario: antes era por IP e o header forjado dava cota nova.
    const rateLimitResult = await checkRateLimit(
      identificadorDeLimite(user.id, req.headers.get("x-forwarded-for")),
      "award-gamification-points",
      10,
      60
    );
    if (!rateLimitResult.allowed) {
      return json({ error: "Rate limit exceeded", retry_after: rateLimitResult.retryAfter }, 429);
    }

    // `super_admin` tem de aparecer na consulta: com `.in(["admin"])` a linha
    // dele nunca voltava e o ramo `isSuperAdmin` era morto.
    const { data: roles, error: rolesError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["admin", "super_admin"]);
    if (rolesError) {
      console.error("award-gamification-points papeis:", rolesError.message);
      return json({ error: "role_lookup_failed" }, 503);
    }
    const papeis = (roles ?? []).map((r) => String(r.role));
    if (!ehAdministrador(papeis)) {
      return json({ error: "Forbidden: admin role required" }, 403);
    }
    const isSuperAdmin = ehSuperAdministrador(papeis);

    let payload: z.infer<typeof AwardSchema>;
    try {
      payload = AwardSchema.parse(await req.json());
    } catch (e) {
      // Mensagem do zod nao vai crua: so os campos que falharam.
      const campos =
        e && typeof e === "object" && "issues" in e
          ? (e as { issues: { path: (string | number)[] }[] }).issues.map((i) => i.path.join("."))
          : [];
      return json({ error: "Invalid payload", fields: campos }, 400);
    }

    const pontos = pontosValidos(payload.points);
    if (pontos === null) return json({ error: "invalid_points" }, 400);

    // service_role escreve aqui, entao a RLS nao protege: o recorte por empresa
    // tem de ser explicito.
    const callerCompany = await callerCompanyId(supabase, { user, isServiceRole: false });
    const { data: employee, error: employeeError } = await supabase
      .from("employees")
      .select("id, company_id")
      .eq("id", payload.employee_id)
      .maybeSingle();

    // Erro de banco nao e "funcionario inexistente".
    if (employeeError) {
      console.error("award-gamification-points funcionario:", employeeError.message);
      return json({ error: "employee_lookup_failed" }, 503);
    }
    if (!employee) return json({ error: "Employee not found" }, 404);

    const escopo = decisaoDeEscopo({
      isSuperAdmin,
      callerCompany,
      employeeCompany: (employee.company_id as string | null) ?? null,
    });
    if (escopo === "other_company") {
      return json({ error: "Employee belongs to another company" }, 403);
    }
    if (escopo === "unscoped_employee") {
      return json({ error: "employee_without_company" }, 403);
    }

    const hoje = diaDeAtividade(Date.now());
    const agora = new Date().toISOString();

    // Gravacao otimista: o total era lido e regravado, entao dois admins
    // premiando juntos faziam o segundo apagar os pontos do primeiro.
    let progresso = progressoDaPremiacao(null, pontos);
    let gravado = false;
    for (let tentativa = 0; tentativa < TENTATIVAS && !gravado; tentativa++) {
      const { data: atual, error: atualError } = await supabase
        .from("employee_points")
        .select("total_points, experience, level")
        .eq("employee_id", payload.employee_id)
        .maybeSingle();
      // Erro aqui virava `baseTotal = 0` e o upsert ZERAVA o total acumulado.
      if (atualError) {
        console.error("award-gamification-points pontos:", atualError.message);
        return json({ error: "points_lookup_failed" }, 503);
      }

      progresso = progressoDaPremiacao((atual as ProgressoAtual | null) ?? null, pontos);
      const valores = {
        total_points: progresso.total_points,
        experience: progresso.experience,
        level: progresso.level,
        last_activity_date: hoje,
        updated_at: agora,
      };

      if (atual) {
        const { data: alteradas, error: updateError } = await supabase
          .from("employee_points")
          .update(valores)
          .eq("employee_id", payload.employee_id)
          .eq("total_points", (atual as ProgressoAtual).total_points ?? 0)
          .select("employee_id");
        if (updateError) {
          console.error("award-gamification-points update:", updateError.message);
          return json({ error: "points_write_failed" }, 503);
        }
        gravado = (alteradas ?? []).length === 1;
        continue;
      }

      const { error: insertError } = await supabase
        .from("employee_points")
        .insert({ employee_id: payload.employee_id, ...valores });
      if (!insertError) {
        gravado = true;
        continue;
      }
      // Unique de employee_id: outra requisicao criou a linha entre a leitura e
      // o insert — a proxima tentativa le e faz update.
      if (insertError.code !== "23505") {
        console.error("award-gamification-points insert:", insertError.message);
        return json({ error: "points_write_failed" }, 503);
      }
    }

    if (!gravado) return json({ error: "concurrent_update" }, 409);

    const { error: historyError } = await supabase.from("points_history").insert({
      employee_id: payload.employee_id,
      points: pontos,
      action_type: payload.reason,
      description: payload.description ?? null,
    });
    if (historyError) {
      console.error("award-gamification-points historico:", historyError.message);
    }

    const resposta = respostaDaPremiacao({
      pontos,
      progresso,
      historicoGravado: !historyError,
      registrosAtualizados: 1,
    });
    return json({ employee_id: payload.employee_id, ...resposta.body }, resposta.status);
  } catch (error) {
    console.error("award-gamification-points error:", error);
    return json({ error: "Internal server error" }, 500);
  }
});
