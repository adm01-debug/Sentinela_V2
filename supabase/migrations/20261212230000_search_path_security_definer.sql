-- Causa: tres funcoes SECURITY DEFINER rodam com o search_path de quem chama.
-- Sem SET search_path, um objeto criado pelo chamador em outro schema (ex.: pg_temp)
-- com o mesmo nome de uma tabela referenciada dentro da funcao pode ser resolvido
-- no lugar do objeto real. Como essas funcoes gravam em activity_logs e audit_logs,
-- isso vira vetor de escrita indevida e de vazamento entre empresas.
--
-- Medicao em producao (2026-12-12): das 71 funcoes SECURITY DEFINER em public,
-- 68 ja declaram search_path; estas 3 ficaram de fora.
--
-- Fix: fixa search_path = public nas tres. Nenhuma delas referencia objeto em
-- outro schema (conferido nas definicoes de 20260102000000_activity_logs.sql e
-- 20261127090000_auditoria_integridade_e_user_roles.sql), entao o comportamento
-- nao muda - apenas deixa de depender do search_path do chamador.

ALTER FUNCTION public.audit_trigger_func() SET search_path = public;
ALTER FUNCTION public.auto_log_activity() SET search_path = public;
ALTER FUNCTION public.log_activity(TEXT, UUID, TEXT, TEXT, JSONB, JSONB) SET search_path = public;

COMMENT ON FUNCTION public.audit_trigger_func() IS 'Trigger de auditoria em audit_logs; SECURITY DEFINER com search_path fixo em public';
COMMENT ON FUNCTION public.auto_log_activity() IS 'Trigger de log automatico de CRUD; SECURITY DEFINER com search_path fixo em public';
COMMENT ON FUNCTION public.log_activity(TEXT, UUID, TEXT, TEXT, JSONB, JSONB) IS 'Registra uma atividade manualmente; SECURITY DEFINER com search_path fixo em public';
