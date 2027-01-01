import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireCronOrServiceRole } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-cron-secret, apikey, content-type",
};

const DIAS_VIGILIA = 1;
const MINUTOS_DIA = 24 * 60;

export interface LeituraDaPorta {
  lido_em?: string | null;
  ok?: boolean | null;
  consumidor?: string | null;
  erro?: string | null;
}

export interface ParecerDaVigilia {
  dias_vigiados: number;
  horas_de_leitura: number;
  leituras: number;
  falhas: number;
  recusas: number;
  sem_leitura_24h: number;
  ultima_leitura_em: string | null;
  consumidores: string[];
  pausas: string[];
  aprovado_1_dia: boolean;
  motivo: string | null;
}

/**
 * Julga a vigilia da porta `indicadores-360` a partir das leituras gravadas.
 * Aprovar exige vigia de 1 dia (E318): porta aberta e ninguem chamando e
 * falha silenciosa, por isso a ausencia de leitura tambem reprova.
 */
export function julgarVigilia(
  leituras: LeituraDaPorta[],
  agora: Date,
): ParecerDaVigilia {
  const validas = leituras
    .filter((l) => l.lido_em)
    .map((l) => ({ ...l, quando: new Date(l.lido_em as string) }))
    .filter((l) => !Number.isNaN(l.quando.getTime()))
    .sort((a, b) => a.quando.getTime() - b.quando.getTime());

  const primeira = validas[0]?.quando ?? null;
  const ultima = validas[validas.length - 1]?.quando ?? null;
  const horas = primeira
    ? (agora.getTime() - primeira.getTime()) / 3_600_000
    : 0;

  const falhas = validas.filter((l) => l.ok === false).length;
  const recusas = validas.filter((l) => l.erro === "credencial_invalida").length;
  const semLeitura = validas.filter((l) => l.erro === "sem_leitura_24h").length;
  const consumidores = [
    ...new Set(validas.map((l) => l.consumidor).filter((c): c is string => !!c)),
  ];
  const pausas = pausasDeLeitura(validas.map((l) => l.quando));

  let motivo: string | null = null;
  if (!ultima) motivo = "sem_leitura_nenhuma";
  else if ((agora.getTime() - ultima.getTime()) / 60_000 >= MINUTOS_DIA) {
    motivo = "sem_leitura_24h";
  } else if (horas < DIAS_VIGILIA * 24) motivo = "vigilia_curta";
  else if (recusas > 0) motivo = "recusa_de_chave";
  else if (falhas > 0) motivo = "leitura_com_falha";

  return {
    dias_vigiados: Math.round((horas / 24) * 100) / 100,
    horas_de_leitura: Math.round(horas * 100) / 100,
    leituras: validas.length,
    falhas,
    recusas,
    sem_leitura_24h: semLeitura,
    ultima_leitura_em: ultima ? ultima.toISOString() : null,
    consumidores,
    pausas,
    aprovado_1_dia: motivo === null,
    motivo,
  };
}

/** Buraco de mais de uma hora entre leituras seguidas: a porta ficou sem vigia. */
function pausasDeLeitura(quandos: Date[]): string[] {
  const buracos: string[] = [];
  for (let i = 1; i < quandos.length; i++) {
    const intervalo = quandos[i].getTime() - quandos[i - 1].getTime();
    if (intervalo > 60 * 60_000) {
      buracos.push(
        `${quandos[i - 1].toISOString()} -> ${quandos[i].toISOString()}`,
      );
    }
  }
  return buracos;
}

export async function handleRequest(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "GET" && req.method !== "POST") {
    return new Response(JSON.stringify({ error: "metodo_nao_permitido" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    await requireCronOrServiceRole(req, "vigia-360");
  } catch {
    return new Response(JSON.stringify({ error: "nao_autorizado" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
  const desde = new Date(Date.now() - 2 * MINUTOS_DIA * 60_000).toISOString();
  const { data, error } = await supabase
    .from("indicadores_360_leituras")
    .select("lido_em, ok, consumidor, erro")
    .gte("lido_em", desde)
    .order("lido_em", { ascending: true })
    .limit(5000);

  if (error) {
    return new Response(
      JSON.stringify({ error: "leitura_da_vigilia_falhou" }),
      { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  const parecer = julgarVigilia((data ?? []) as LeituraDaPorta[], new Date());
  return new Response(JSON.stringify({ ok: true, ...parecer }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

if (!(globalThis as Record<string, unknown>).__vigia360SemServir) {
  Deno.serve(handleRequest);
}