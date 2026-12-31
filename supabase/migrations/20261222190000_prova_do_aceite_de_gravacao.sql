-- Prova do aceite do termo de gravacao continua de tela (LGPD).
--
-- O desktop-agent subia `consent_acknowledged: true` fixo em
-- desktop-agent/src/main.ts, entao `recording_sessions.consent_acknowledged`
-- dizia "consentiu" mesmo quando ninguem tinha sido informado. O agente passou
-- a exigir o aceite assinado na estacao (nome + termo + hash) e agora manda
-- quando e quem aceitou; sem estas colunas a prova se perde e sobra de novo um
-- booleano sem rastro.
alter table public.recording_sessions
  add column if not exists consent_accepted_at timestamptz,
  add column if not exists consent_signer_name text;

comment on column public.recording_sessions.consent_accepted_at is
  'Instante em que o colaborador aceitou o termo de gravacao nesta estacao.';
comment on column public.recording_sessions.consent_signer_name is
  'Nome digitado por quem aceitou o termo de gravacao nesta estacao.';

create index if not exists recording_sessions_sem_aceite_idx
  on public.recording_sessions (started_at desc)
  where consent_acknowledged = false;
