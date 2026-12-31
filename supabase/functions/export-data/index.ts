import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { callerCompanyId, companyScope, withCompanyScope } from '../_shared/auth.ts';
import {
  contentTypeDe,
  filtrosPermitidos,
  formatoValido,
  portaoDoPedido,
  RECURSOS_PERMITIDOS,
  recorteDoTitular,
  recursoValido,
  toCsv,
} from './exportRules.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Whitelist explicita: a edge usa service_role, entao o recurso nunca vem livre do request.
// Fonte unica em exportRules.ts, onde o teste cobre o que fica de fora.
const ALLOWED_RESOURCES = RECURSOS_PERMITIDOS;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userRes = await fetch(`${Deno.env.get('SUPABASE_URL') ?? ''}/auth/v1/user`, {
      headers: {
        Authorization: authHeader,
        apikey: Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      },
    });
    if (!userRes.ok) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const user = await userRes.json();

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body = await req.json();
    // Contrato do front (DataExportPage): type/format/date_from/date_to
    const resource = body.type ?? body.resource;
    const format = body.format ?? 'json';
    const dateFrom = body.date_from;
    const dateTo = body.date_to;
    const filters = body.filters ?? {};

    if (!recursoValido(resource)) {
      return new Response(
        JSON.stringify({
          error: `Recurso invalido. Permitidos: ${ALLOWED_RESOURCES.join(', ')}`,
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (body.format !== undefined && !formatoValido(body.format)) {
      return new Response(
        JSON.stringify({ error: 'Formato invalido. Permitidos: csv, json' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Escopo oficial do tenant (mesma fonte das policies). Todas as tabelas
    // exportaveis tem company_id; quem nao tem empresa ve apenas as linhas
    // globais (company_id IS NULL) - nunca as de terceiros.
    const callerCompany = await callerCompanyId(supabase, {
      user: { id: user.id },
      isServiceRole: false,
    });
    const scope = companyScope(callerCompany);

    // E174: a extracao so acontece para o titular, a pedido aberto e por admin
    // da propria empresa. Sem isso a funcao era um botao de baixar a base.
    const roles: string[] = Array.isArray(user?.app_metadata?.roles)
      ? user.app_metadata.roles
      : [];
    const pedidoId = body.dsar_request_id ?? body.request_id;
    const pedidoRes = typeof pedidoId === 'string' && pedidoId.trim()
      ? await supabase
          .from('dsar_requests')
          .select('id, request_type, status, subject_email, subject_name, employee_id, company_id')
          .eq('id', pedidoId.trim())
          .maybeSingle()
      : { data: null };

    const portao = portaoDoPedido({
      pedidoId,
      pedido: (pedidoRes.data as Record<string, unknown> | null) ?? null,
      ehAdminDaEmpresa: roles.includes('admin') && callerCompany !== null,
      empresaDoChamador: callerCompany,
    });
    if (!portao.ok) {
      return new Response(JSON.stringify({ error: portao.motivo }), {
        status: portao.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // O recorte por titular e obrigatorio: extrato do pedido, nunca a base.
    const recorte = recorteDoTitular(portao.pedido, resource);
    if (!recorte) {
      return new Response(
        JSON.stringify({
          error:
            'Pedido sem o dado que amarra o titular (cadastro, e-mail ou nome): não há como recortar a extração.',
        }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let query = withCompanyScope(supabase.from(resource).select('*'), scope).eq(
      recorte.coluna,
      recorte.valor
    );

    // Só colunas da whitelist viram filtro. Antes, qualquer chave do corpo era
    // aceita — inclusive `company_id`, que anulava o escopo de tenant acima.
    for (const { coluna, valor } of filtrosPermitidos(filters)) {
      query = query.eq(coluna, valor);
    }
    if (dateFrom) query = query.gte('created_at', dateFrom as string);
    if (dateTo) query = query.lte('created_at', dateTo as string);

    const { data, error } = await query;
    if (error) throw error;

    let content: string;
    let contentType: string;

    if (format === 'csv') {
      content = toCsv(data as Record<string, unknown>[] | null);
      contentType = contentTypeDe('csv');
    } else {
      content = JSON.stringify(data, null, 2);
      contentType = contentTypeDe('json');
    }

    return new Response(content, {
      headers: {
        ...corsHeaders,
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${resource}_export.${format}"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
