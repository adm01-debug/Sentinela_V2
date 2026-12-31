-- 1) policy_acknowledgments.policy_id
--    O PolicyAcknowledgmentDialog ja grava o aceite por politica, mas com
--    fallback em 42703 porque a coluna nunca foi criada. Sem ela o relatorio
--    de aceites (AcknowledgmentReportPage) nao consegue dizer QUEM assinou
--    QUAL politica -- cai no fallback e a pagina inteira falha na query.
alter table public.policy_acknowledgments
  add column if not exists policy_id uuid references public.security_policies(id) on delete set null;

create index if not exists policy_acknowledgments_policy_id_idx
  on public.policy_acknowledgments (policy_id);

-- 2) security_violations.source
--    O check device_alerts de useComplianceFrameworks seleciona `source` para
--    saber se a violacao veio de um dispositivo. A tabela nunca teve a coluna,
--    entao a query devolvia 400 e o check reportava "indisponivel".
alter table public.security_violations
  add column if not exists source text;

create index if not exists security_violations_source_idx
  on public.security_violations (source);
