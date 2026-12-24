CREATE OR REPLACE FUNCTION public.collaboration_event_score(_metadata jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
DECLARE
  nota        integer := 0;
  tem_sinal   boolean := false;
  r           text;
  tom         text;
  interacoes  integer;
BEGIN
  IF _metadata IS NULL OR jsonb_typeof(_metadata) <> 'object' THEN
    RETURN NULL;
  END IF;

  -- Reacoes: +1/thumbsup/like/heart/clap/done/approved => +2
  --           -1/thumbsdown/dislike/angry/confused/failed/rejected/blocked => -2
  --           qualquer outra (ex.: "eyes") nao carrega tom.
  IF jsonb_typeof(_metadata -> 'reacoes') = 'array' THEN
    FOR r IN SELECT lower(trim(value)) FROM jsonb_array_elements_text(_metadata -> 'reacoes') AS value
    LOOP
      IF r IN ('1', '+1', 'thumbsup', 'like', 'heart', 'clap', 'done', 'approved', 'check', 'ok') THEN
        nota := nota + 2;
        tem_sinal := true;
      ELSIF r IN ('-1', 'thumbsdown', 'dislike', 'angry', 'confused', 'x', 'failed', 'rejected', 'blocked') THEN
        nota := nota - 2;
        tem_sinal := true;
      END IF;
    END LOOP;
  END IF;

  -- Tom declarado pelo autor. Pesa 3, mais que uma reacao isolada.
  IF jsonb_typeof(_metadata -> 'tom_declarado') = 'string' THEN
    tom := lower(trim(_metadata ->> 'tom_declarado'));
    IF tom IN ('positivo', 'bom', 'otimo', 'ótimo', 'satisfeito', 'happy', 'positive', 'good') THEN
      nota := nota + 3;
      tem_sinal := true;
    ELSIF tom IN ('negativo', 'ruim', 'insatisfeito', 'frustrado', 'angry', 'negative', 'bad', 'tenso') THEN
      nota := nota - 3;
      tem_sinal := true;
    END IF;
  END IF;

  IF jsonb_typeof(_metadata -> 'prazo_estourado') = 'boolean'
     AND (_metadata ->> 'prazo_estourado')::boolean IS TRUE THEN
    nota := nota - 2;
    tem_sinal := true;
  END IF;

  IF jsonb_typeof(_metadata -> 'bloqueio') = 'boolean'
     AND (_metadata ->> 'bloqueio')::boolean IS TRUE THEN
    nota := nota - 3;
    tem_sinal := true;
  END IF;

  IF jsonb_typeof(_metadata -> 'interacoes') = 'number' THEN
    interacoes := (_metadata ->> 'interacoes')::integer;
    IF interacoes > 8 THEN
      nota := nota - 1;
      tem_sinal := true;
    END IF;
  END IF;

  IF NOT tem_sinal THEN
    RETURN NULL;
  END IF;

  RETURN GREATEST(-10, LEAST(10, nota));
END
$function$
