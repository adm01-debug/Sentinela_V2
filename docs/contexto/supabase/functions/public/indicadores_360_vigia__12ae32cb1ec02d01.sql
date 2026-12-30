CREATE OR REPLACE FUNCTION public.indicadores_360_vigia()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH l AS (
    SELECT *
      FROM public.indicadores_360_leituras
     WHERE lido_em >= now() - interval '7 days'
  ),
  janela AS (
    SELECT *
      FROM l
     WHERE lido_em >= now() - interval '24 hours'
  )
  SELECT jsonb_build_object(
    'contrato_versao',   '1',
    'iniciada_em',       (SELECT to_char(min(lido_em) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') || '-03:00' FROM l),
    'ultima_leitura_em', (SELECT to_char(max(lido_em) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') || '-03:00' FROM l),
    'ultima_com_sucesso',(SELECT to_char(max(lido_em) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS') FROM l WHERE ok),
    'leituras_24h',      (SELECT count(*) FROM janela),
    'falhas_24h',        (SELECT count(*) FROM janela WHERE NOT ok),
    'itens_24h',         (SELECT coalesce(sum(itens), 0) FROM janela WHERE ok),
    'consumidores',      (SELECT coalesce(jsonb_agg(DISTINCT consumidor) FILTER (WHERE consumidor IS NOT NULL), '[]'::jsonb) FROM janela),
    'ultimo_erro',       (SELECT erro FROM janela WHERE NOT ok ORDER BY lido_em DESC LIMIT 1),
    'minutos_desde_a_ultima_leitura',
      (SELECT floor(extract(epoch FROM now() - max(lido_em)) / 60)::int FROM l),
    'aprovado_1_dia',    (
      SELECT count(*) > 0 AND count(*) FILTER (WHERE NOT ok) = 0
        FROM janela
    ),
    'explicacao', (
      SELECT CASE
        WHEN count(*) = 0 THEN 'Ninguem chamou a porta nas ultimas 24h. Dia de vigilia com zero leitura nao conta como aprovado.'
        WHEN count(*) FILTER (WHERE NOT ok) > 0 THEN 'Houve recusa de chave nas ultimas 24h: o consumidor esta lendo com a chave errada.'
        ELSE 'A porta respondeu a todas as chamadas das ultimas 24h.'
      END
       FROM janela
    )
  );
$function$
