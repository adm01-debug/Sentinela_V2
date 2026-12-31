-- O enum public.app_role foi criado no repo apenas com ('admin','user'), mas o
-- banco em producao ja operava com quatro valores em CamelCase. Faltando-os,
-- qualquer policy ou ALTER TYPE que cite 'Admin'/'Analyst'/'Manager'/'User'
-- aborta a migration inteira (era o que derrubava 20251219180000 em diante).
-- Idempotente: em producao os valores ja existem e o comando nao altera nada.
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'Admin'

ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'Analyst'

ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'Manager'

ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'User'
