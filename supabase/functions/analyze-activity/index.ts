import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts';
import { checkRateLimit } from '../_shared/rateLimiting.ts';
import { requireUserOrServiceRole } from '../_shared/auth.ts';
import { callerCompanyScope, withCompanyScope } from '../_shared/auth.ts';
import { identificadorDeLimite } from '../send-push-notification/pushRules.ts';
import {
  dataParaFiltro,
  detectarAnomalias,
  ehPeriodoValido,
  precisaDeProdutividade,
  resumoDeProdutividade,
  resumoDeTeclado,
  type LinhaProdutividade,
  topAppsPorClique,
  topAppsPorTempo,
} from './analysisRules.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const AnalyzeActivitySchema = z.object({
  employee_name: z.string().trim().min(1),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
  analysis_type: z.enum(['productivity', 'patterns', 'anomalies', 'summary', 'all']).default('summary'),
  include_apps: z.boolean().default(true),
  include_keystrokes: z.boolean().default(true),
  include_clicks: z.boolean().default(true),
});

const JSON_HEADERS = { ...corsHeaders, 'Content-Type': 'application/json' };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

export async function handleRequest(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // verify_jwt = true aceita a chave publicavel no gateway; o gate real
  // acontece aqui (ver _shared/auth.ts).
  let auth: Awaited<ReturnType<typeof requireUserOrServiceRole>>;
  try {
    auth = await requireUserOrServiceRole(req);
  } catch {
    return json({ error: 'Unauthorized' }, 401);
  }

  // A cota era por `x-forwarded-for` cru: cabecalho forjavel e compartilhado
  // por todo mundo atras do mesmo proxy. Usuario autenticado conta por usuario.
  const limite = await checkRateLimit(
    identificadorDeLimite(auth.user?.id, req.headers),
    'analyze-activity',
    20,
    60,
  );
  if (!limite.allowed) {
    return json({ error: 'Rate limit exceeded' }, 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const validation = AnalyzeActivitySchema.safeParse(body);
  if (!validation.success) {
    return json({ error: 'Validation failed', details: validation.error.flatten() }, 400);
  }

  const { employee_name, analysis_type, include_apps, include_keystrokes, include_clicks } = validation.data;

  const agora = new Date();
  const de = dataParaFiltro(validation.data.date_from ?? new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString());
  const ate = dataParaFiltro(validation.data.date_to ?? agora.toISOString());

  if (!de || !ate) {
    return json({ error: 'Invalid period', details: 'date_from e date_to precisam ser datas ISO' }, 400);
  }
  if (!ehPeriodoValido(de, ate)) {
    return json({ error: 'Invalid period', details: 'date_from precisa ser anterior a date_to' }, 400);
  }

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  // service_role ignora RLS: sem este escopo as analises leem logs de todas as empresas
  const scope = await callerCompanyScope(supabase, auth);

  const analysis: Record<string, unknown> = {
    employee_name,
    analysis_type,
    period: { from: de, to: ate },
    generated_at: agora.toISOString(),
  };

  const consultar = async <T>(tabela: string, colunas: string, colunaData: string): Promise<T[]> => {
    const { data, error } = await withCompanyScope(
      supabase
        .from(tabela)
        .select(colunas)
        .eq('employee_name', employee_name)
        .gte(colunaData, de)
        .lte(colunaData, ate),
      scope,
    );

    // Erro de banco lido como "nenhum registro" produzia relatorio zerado e
    // confiante. Agora sobe para o 500 com codigo estavel.
    if (error) throw new Error(`consulta ${tabela} falhou`);
    return (data ?? []) as T[];
  };

  let produtividade;
  if (precisaDeProdutividade(analysis_type)) {
    const logsProdutividade = await consultar<LinhaProdutividade>(
      'productivity_logs',
      'productive_time_seconds,unproductive_time_seconds,neutral_time_seconds,apps_used',
      'recorded_date',
    );
    produtividade = resumoDeProdutividade(logsProdutividade);
    analysis.productivity = produtividade;

    if (include_apps) {
      analysis.applications = { top_apps: topAppsPorTempo(logsProdutividade) };
    }
  }

  let teclado;
  if (include_keystrokes && (analysis_type === 'summary' || analysis_type === 'all' || analysis_type === 'patterns')) {
    teclado = resumoDeTeclado(
      await consultar('keystroke_logs', 'keystrokes_count,active_time_seconds,idle_time_seconds', 'recorded_at'),
    );
    analysis.keystrokes = teclado;
  }

  if (include_clicks && (analysis_type === 'summary' || analysis_type === 'all' || analysis_type === 'patterns')) {
    const cliques = await consultar<{ app_name?: string | null }>('click_logs', 'app_name', 'recorded_at');
    analysis.clicks = {
      total_clicks: cliques.length,
      top_apps: topAppsPorClique(cliques),
    };
  }

  if (analysis_type === 'anomalies' || analysis_type === 'all') {
    analysis.anomalies = detectarAnomalias({ produtividade, teclado });
  }

  return json({ success: true, analysis });
}

serve(handleRequest);
