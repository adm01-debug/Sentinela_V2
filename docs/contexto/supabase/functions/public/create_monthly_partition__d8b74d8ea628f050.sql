CREATE OR REPLACE FUNCTION public.create_monthly_partition(p_table_name text, p_partition_date date)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_partition_name TEXT;
  v_start_date DATE;
  v_end_date DATE;
  v_sql TEXT;
BEGIN
  v_start_date := date_trunc('month', p_partition_date)::DATE;
  v_end_date := (v_start_date + INTERVAL '1 month')::DATE;
  v_partition_name := p_table_name || '_' || to_char(v_start_date, 'YYYY_MM');
  
  -- Check if partition exists
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE schemaname = 'public' AND tablename = v_partition_name
  ) THEN
    v_sql := format(
      'CREATE TABLE IF NOT EXISTS public.%I PARTITION OF public.%I FOR VALUES FROM (%L) TO (%L)',
      v_partition_name,
      p_table_name,
      v_start_date,
      v_end_date
    );
    EXECUTE v_sql;
    
    -- NEW: Auto-enable RLS on the new partition
    v_sql := format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_partition_name);
    EXECUTE v_sql;
    
    RETURN v_partition_name;
  END IF;
  
  RETURN NULL;
END;
$function$
