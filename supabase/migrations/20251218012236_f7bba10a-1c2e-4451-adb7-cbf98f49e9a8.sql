-- Recuperado da PR #614 (commit 3bfd8e65f), que entrou na main so com o documento. Vive aqui, e nao
-- em arquivo novo (20251218000000_criar_tabelas_multitenant_ausentes.sql), porque o `db push` sem --include-all recusa versao fora de ordem.
-- Esta migration ja esta registrada em producao e nao roda de novo la: so vale para ambiente novo.

-- Tabelas multitenant que existiam apenas no banco, sem nenhum CREATE TABLE no repo.
--
-- CAUSA: 8 tabelas foram criadas direto no banco (dashboard/Lovable) e as migrations
-- só faziam ALTER/CREATE POLICY nelas. Em produção isso nunca aparece, porque as
-- tabelas já existem; num ambiente novo (CI "Supabase Preview", replay das migrations
-- do zero) a primeira migration que toca a tabela quebra com
--   ERROR: relation "public.policy_acknowledgments" does not exist (SQLSTATE 42P01)
-- em 20251218012236, e todas as PRs ficam com o check vermelho.
--
-- Fonte do DDL abaixo: pg_dump --schema-only do banco de produção, restrito a estas
-- 8 tabelas (colunas, defaults, NOT NULL, CHECK, PK/UNIQUE, FKs e índices reais).
-- Policies ficam fora daqui de propósito: elas já são criadas pelas migrations
-- posteriores (ex.: 20261126120000_habilitar_rls_policies_inertes.sql). RLS é ligada
-- aqui para que o ambiente novo nasça igual a produção.
--
-- Data da migration: 2025-12-18 00:00:00, antes de 20251218012236 (primeiro ALTER) e
-- depois de 20251217201405, que cria update_updated_at_column().

CREATE TABLE IF NOT EXISTS public.achievements (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    icon text,
    points integer DEFAULT 0,
    category text DEFAULT 'achievement'::text,
    unlocked_count integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT achievements_pkey PRIMARY KEY (id),
    CONSTRAINT achievements_name_key UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS public.departments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    manager_id uuid,
    parent_id uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT departments_pkey PRIMARY KEY (id),
    CONSTRAINT departments_name_key UNIQUE (name),
    CONSTRAINT departments_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.departments(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.employee_locations (
    employee_id uuid NOT NULL,
    device_id text NOT NULL,
    latitude double precision NOT NULL,
    longitude double precision NOT NULL,
    accuracy double precision,
    recorded_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT employee_locations_pkey PRIMARY KEY (employee_id, device_id)
);

CREATE TABLE IF NOT EXISTS public.geo_blocking_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    mode text DEFAULT 'blocklist'::text NOT NULL,
    enabled boolean DEFAULT false NOT NULL,
    log_blocked_attempts boolean DEFAULT true NOT NULL,
    block_vpn boolean DEFAULT false NOT NULL,
    block_tor boolean DEFAULT false NOT NULL,
    block_proxy boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT geo_blocking_settings_pkey PRIMARY KEY (id),
    CONSTRAINT geo_blocking_settings_mode_check CHECK ((mode = ANY (ARRAY['blocklist'::text, 'allowlist'::text])))
);

CREATE TABLE IF NOT EXISTS public.geo_blocks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    country_code character(2) NOT NULL,
    country_name text NOT NULL,
    region text,
    block_type text DEFAULT 'block'::text NOT NULL,
    reason text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    expires_at timestamp with time zone,
    CONSTRAINT geo_blocks_pkey PRIMARY KEY (id),
    CONSTRAINT geo_blocks_country_code_region_key UNIQUE (country_code, region),
    CONSTRAINT geo_blocks_block_type_check CHECK ((block_type = ANY (ARRAY['block'::text, 'allow'::text]))),
    CONSTRAINT geo_blocks_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id)
);

CREATE TABLE IF NOT EXISTS public.geofence_events (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    device_id text NOT NULL,
    geofence_id uuid NOT NULL,
    event_type text NOT NULL,
    location jsonb,
    occurred_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT geofence_events_pkey PRIMARY KEY (id),
    CONSTRAINT geofence_events_event_type_check CHECK ((event_type = ANY (ARRAY['enter'::text, 'exit'::text, 'stay'::text])))
);

CREATE TABLE IF NOT EXISTS public.geofence_states (
    employee_id uuid NOT NULL,
    device_id text NOT NULL,
    geofence_id uuid NOT NULL,
    is_inside boolean DEFAULT false NOT NULL,
    last_checked timestamp with time zone DEFAULT now(),
    CONSTRAINT geofence_states_pkey PRIMARY KEY (employee_id, device_id, geofence_id)
);

CREATE TABLE IF NOT EXISTS public.policy_acknowledgments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_name text NOT NULL,
    device_name text,
    acknowledged_at timestamp with time zone DEFAULT now() NOT NULL,
    ip_address text,
    policy_version text DEFAULT '1.0'::text,
    photo_url text,
    latitude double precision,
    longitude double precision,
    location_address text,
    user_id uuid,
    CONSTRAINT policy_acknowledgments_pkey PRIMARY KEY (id),
    CONSTRAINT policy_acknowledgments_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_geo_blocks_country ON public.geo_blocks USING btree (country_code) WHERE (is_active = true);
CREATE INDEX IF NOT EXISTS idx_geofence_events_geofence_occurred ON public.geofence_events USING btree (geofence_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_geofence_events_occurred_at ON public.geofence_events USING btree (occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_geofence_states_geofence_id ON public.geofence_states USING btree (geofence_id);
CREATE INDEX IF NOT EXISTS policy_acknowledgments_user_id_acknowledged_at_idx ON public.policy_acknowledgments USING btree (user_id, acknowledged_at DESC);

ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geo_blocking_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geo_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geofence_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geofence_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_acknowledgments ENABLE ROW LEVEL SECURITY;

-- Triggers de updated_at. O trigger de auditoria de departments não entra aqui:
-- audit_trigger_func() só existe a partir de 20251219190000, e
-- 20261127150000_ligar_triggers_de_auditoria.sql já cria audit_departments.
DROP TRIGGER IF EXISTS update_geo_blocking_settings_updated_at ON public.geo_blocking_settings;
CREATE TRIGGER update_geo_blocking_settings_updated_at BEFORE UPDATE ON public.geo_blocking_settings
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_geo_blocks_updated_at ON public.geo_blocks;
CREATE TRIGGER update_geo_blocks_updated_at BEFORE UPDATE ON public.geo_blocks
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Add photo_url and location columns to policy_acknowledgments table
ALTER TABLE public.policy_acknowledgments 
ADD COLUMN IF NOT EXISTS photo_url TEXT,
ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS location_address TEXT;

-- Create storage bucket for acknowledgment photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('acknowledgment-photos', 'acknowledgment-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for uploading photos
CREATE POLICY "Allow authenticated uploads to acknowledgment-photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'acknowledgment-photos');

-- Create storage policy for public read access
CREATE POLICY "Allow public read access to acknowledgment-photos"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'acknowledgment-photos');