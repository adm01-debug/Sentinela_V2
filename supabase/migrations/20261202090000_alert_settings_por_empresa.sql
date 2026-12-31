-- Escopa `alert_notification_settings` por empresa.
--
-- Estado encontrado: a tabela nasceu com `UNIQUE(setting_type)`
-- (`20251218181011_cb0774eb-dc82-4592-b023-eed1681f9360.sql:14`) e NENHUMA
-- coluna de empresa. Como só existe UMA linha por tipo no banco inteiro, a
-- lista de destinatários de alerta é a mesma para todas as empresas:
--
--  * `process-violation-alert/index.ts:97-102` lê a primeira linha com
--    `enabled = true` (sem filtro de `setting_type` nem de empresa) e manda o
--    e-mail da violação para esses endereços. Violação da empresa A vai para o
--    gestor da empresa B.
--  * `slack-notify/index.ts:383-389` e `slack-fallback-test/index.ts:97-101`
--    leem a linha `slack_fallback` global.
--  * As 4 policies (`20251218181011:21-39`) são `has_role(uid,'admin')` puro, e
--    `user_roles` não tem empresa (`20251217201405...:14-20`): papel é global.
--    Qualquer admin lê e escreve a configuração de qualquer empresa.
--
-- O que esta migration faz:
--  1. `company_id` nullable — NULL = linha GLOBAL, que vale como padrão para
--     empresa que não tem a sua. É a mesma semântica que `slack-notify` já
--     assume no resto da função (`:110-113`: `company_id.eq.X,company_id.is.null`).
--  2. Troca `UNIQUE(setting_type)` por `UNIQUE NULLS NOT DISTINCT
--     (company_id, setting_type)`: uma linha por tipo POR empresa, e no máximo
--     uma global. Sem `NULLS NOT DISTINCT` o Postgres aceitaria N linhas
--     globais do mesmo tipo (NULL <> NULL), e os `maybeSingle()` do front
--     voltariam a estourar PGRST116.
--  3. Trigger que preenche `company_id` com a empresa de quem escreve, para
--     que os INSERT do front (`useAlertSettings.ts:48-50`,
--     `NotificationSettingsPage.tsx:57`) nasçam na empresa certa sem precisar
--     que cada tela passe a mandar o campo.
--  4. RLS: admin só vê/escreve a linha da própria empresa; a linha global é
--     legível por todo admin e escrita só por admin sem empresa vinculada
--     (operador da plataforma). Isso é estritamente mais fechado que hoje e não
--     tira acesso de ninguém que já o tinha.

-- ---------------------------------------------------------------------------
-- 0. Pré-requisito: `NULLS NOT DISTINCT` exige PostgreSQL 15+. Falhar aqui, com
--    mensagem, é melhor que criar índice com semântica errada mais abaixo.
-- ---------------------------------------------------------------------------
DO $pre$
BEGIN
  IF current_setting('server_version_num')::int < 150000 THEN
    RAISE EXCEPTION
      'alert_notification_settings por empresa exige PostgreSQL 15+ (NULLS NOT DISTINCT); encontrado %',
      current_setting('server_version');
  END IF;
END $pre$;

-- ---------------------------------------------------------------------------
-- 1. Coluna de empresa.
-- ---------------------------------------------------------------------------
ALTER TABLE public.alert_notification_settings
  ADD COLUMN IF NOT EXISTS company_id uuid;

-- FK como NOT VALID: as linhas que já existem não são revalidadas (uma única
-- aponta para empresa inexistente derrubaria o db push inteiro, e com ele a
-- fila de DDL). Linha nova já é verificada.
DO $fk$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.alert_notification_settings'::regclass
      AND conname = 'alert_notification_settings_company_id_fkey'
  ) THEN
    ALTER TABLE public.alert_notification_settings
      ADD CONSTRAINT alert_notification_settings_company_id_fkey
      FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE CASCADE
      NOT VALID;
  END IF;
END $fk$;

-- ---------------------------------------------------------------------------
-- 2. Unicidade por (empresa, tipo).
--    O `UNIQUE(setting_type)` original nasceu como constraint de nome
--    automático; a varredura cobre também o caso de ter sido criado com outro
--    nome em produção (o ledger de migrations não existe, o repo é aproximação).
-- ---------------------------------------------------------------------------
DO $uq$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT c.conname
    FROM pg_constraint c
    WHERE c.conrelid = 'public.alert_notification_settings'::regclass
      AND c.contype = 'u'
      AND (
        SELECT array_agg(a.attname::text ORDER BY a.attname::text)
        FROM unnest(c.conkey) k
        JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = k
      ) = ARRAY['setting_type']::text[]
  LOOP
    RAISE NOTICE 'removendo unicidade global %', r.conname;
    EXECUTE format('ALTER TABLE public.alert_notification_settings DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $uq$;

-- Índice único com NULLS NOT DISTINCT: é o que o PostgREST consegue inferir no
-- `onConflict: "company_id,setting_type"` usado pelo card de fallback do Slack.
CREATE UNIQUE INDEX IF NOT EXISTS alert_notification_settings_empresa_tipo_uniq
  ON public.alert_notification_settings (company_id, setting_type)
  NULLS NOT DISTINCT;

-- ---------------------------------------------------------------------------
-- 3. Trigger: company_id do CHAMADOR.
--    As funções irmãs já existentes resolvem por `employee_name`
--    (`preenche_company_id_do_funcionario`) ou por `created_by`
--    (`preenche_company_id_do_criador`), ambas em
--    `20261125200000_trigger_company_id_automatico.sql`. Esta tabela não tem
--    funcionário e o front não preenche `created_by`, então a origem correta é
--    o próprio `auth.uid()`.
--    Com service_role `auth.uid()` é NULL e a linha fica global — que é o que
--    uma escrita de servidor significa aqui.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.preenche_company_id_do_chamador()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $function$
BEGIN
  IF NEW.company_id IS NULL AND auth.uid() IS NOT NULL THEN
    NEW.company_id := public.get_user_company_id(auth.uid());
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.preenche_company_id_do_chamador() FROM PUBLIC, anon;

DROP TRIGGER IF EXISTS preenche_company_id ON public.alert_notification_settings;
CREATE TRIGGER preenche_company_id
  BEFORE INSERT ON public.alert_notification_settings
  FOR EACH ROW EXECUTE FUNCTION public.preenche_company_id_do_chamador();

-- ---------------------------------------------------------------------------
-- 4. RLS por empresa.
--    Idioma da casa para "admin preso à própria empresa":
--    `has_role(...) AND user_in_company(...)` — `dlp_policies` em
--    `20260421004523_85140258-4755-48bc-924e-60d5ba90477c.sql:62-71`.
--    `user_in_company` (e não `get_user_company_id`) porque esta última tem
--    `LIMIT 1` e perde o usuário que pertence a mais de uma empresa.
--
--    Varre e remove TODA policy da tabela antes de recriar: 24 das 388 policies
--    vivas não estão em migration nenhuma (`ESTADO_ATUAL.md:512`), e um
--    `DROP POLICY IF EXISTS` por nome não alcançaria uma que o repo não conhece
--    — ela continuaria valendo e manteria o furo aberto. Cada remoção é
--    registrada com o predicado completo no log do deploy, para não se perder.
-- ---------------------------------------------------------------------------
DO $pol$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT p.polname,
           pg_get_expr(p.polqual, p.polrelid)      AS usando,
           pg_get_expr(p.polwithcheck, p.polrelid) AS checando
    FROM pg_policy p
    WHERE p.polrelid = 'public.alert_notification_settings'::regclass
  LOOP
    RAISE NOTICE 'policy removida: % | USING %| WITH CHECK %',
      r.polname, COALESCE(r.usando, '-'), COALESCE(r.checando, '-');
    EXECUTE format('DROP POLICY %I ON public.alert_notification_settings', r.polname);
  END LOOP;
END $pol$;

ALTER TABLE public.alert_notification_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY alert_notification_settings_select_empresa
  ON public.alert_notification_settings
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    AND (
      company_id IS NULL
      OR public.user_in_company(auth.uid(), company_id)
    )
  );

-- Escrita: só na própria empresa. A linha global (company_id NULL) fica para o
-- admin sem empresa vinculada — o operador da plataforma — porque ela é o
-- padrão de TODAS as empresas e não pertence a nenhuma.
CREATE POLICY alert_notification_settings_write_empresa
  ON public.alert_notification_settings
  FOR ALL TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    AND (
      public.user_in_company(auth.uid(), company_id)
      OR (company_id IS NULL AND public.get_user_company_id(auth.uid()) IS NULL)
    )
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    AND (
      public.user_in_company(auth.uid(), company_id)
      OR (company_id IS NULL AND public.get_user_company_id(auth.uid()) IS NULL)
    )
  );

-- Leitura por empresa é sempre com filtro de empresa: índice para não varrer.
CREATE INDEX IF NOT EXISTS idx_alert_notification_settings_empresa
  ON public.alert_notification_settings (company_id);

-- ---------------------------------------------------------------------------
-- Verificação — sai no log do deploy, que é a única janela para o estado real
-- (o MCP de produção responde UNAUTHORIZED e `schema_migrations` não existe).
-- ---------------------------------------------------------------------------
SELECT setting_type,
       count(*)                                    AS linhas,
       count(*) FILTER (WHERE company_id IS NULL)  AS globais,
       count(*) FILTER (WHERE enabled)             AS habilitadas
FROM public.alert_notification_settings
GROUP BY setting_type
ORDER BY setting_type;

SELECT p.polname AS policy, p.polcmd AS comando
FROM pg_policy p
WHERE p.polrelid = 'public.alert_notification_settings'::regclass
ORDER BY p.polname;
