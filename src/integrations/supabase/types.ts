export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      _arquivo_gamification_leaderboard: {
        Row: {
          avatar_url: string | null;
          badges: Json | null;
          employee_id: string | null;
          employee_name: string | null;
          id: string | null;
          level: number | null;
          points: number | null;
          updated_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          badges?: Json | null;
          employee_id?: string | null;
          employee_name?: string | null;
          id?: string | null;
          level?: number | null;
          points?: number | null;
          updated_at?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          badges?: Json | null;
          employee_id?: string | null;
          employee_name?: string | null;
          id?: string | null;
          level?: number | null;
          points?: number | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      _arquivo_productivity_metrics: {
        Row: {
          active_minutes: number | null;
          created_at: string | null;
          date: string | null;
          employee_id: string | null;
          id: string | null;
          idle_minutes: number | null;
          productivity_score: number | null;
          total_minutes: number | null;
        };
        ComputedFields: never;
        Insert: {
          active_minutes?: number | null;
          created_at?: string | null;
          date?: string | null;
          employee_id?: string | null;
          id?: string | null;
          idle_minutes?: number | null;
          productivity_score?: number | null;
          total_minutes?: number | null;
        };
        Update: {
          active_minutes?: number | null;
          created_at?: string | null;
          date?: string | null;
          employee_id?: string | null;
          id?: string | null;
          idle_minutes?: number | null;
          productivity_score?: number | null;
          total_minutes?: number | null;
        };
        Relationships: [];
      };
      achievements: {
        Row: {
          category: string | null;
          created_at: string | null;
          description: string | null;
          icon: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          points: number | null;
          unlocked_count: number | null;
        };
        ComputedFields: never;
        Insert: {
          category?: string | null;
          created_at?: string | null;
          description?: string | null;
          icon?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          points?: number | null;
          unlocked_count?: number | null;
        };
        Update: {
          category?: string | null;
          created_at?: string | null;
          description?: string | null;
          icon?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          points?: number | null;
          unlocked_count?: number | null;
        };
        Relationships: [];
      };
      activity_logs: {
        Row: {
          activity_type: string;
          changes: Json | null;
          created_at: string | null;
          description: string;
          entity_id: string;
          entity_type: string;
          id: string;
          ip_address: unknown;
          metadata: Json | null;
          user_agent: string | null;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          changes?: Json | null;
          created_at?: string | null;
          description: string;
          entity_id: string;
          entity_type: string;
          id?: string;
          ip_address?: unknown;
          metadata?: Json | null;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Update: {
          activity_type?: string;
          changes?: Json | null;
          created_at?: string | null;
          description?: string;
          entity_id?: string;
          entity_type?: string;
          id?: string;
          ip_address?: unknown;
          metadata?: Json | null;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      agent_keys: {
        Row: {
          agent_key: string;
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          device_name: string | null;
          employee_name: string | null;
          id: string;
          is_active: boolean;
          key_name: string;
          last_seen_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          agent_key?: string;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          device_name?: string | null;
          employee_name?: string | null;
          id?: string;
          is_active?: boolean;
          key_name: string;
          last_seen_at?: string | null;
        };
        Update: {
          agent_key?: string;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          device_name?: string | null;
          employee_name?: string | null;
          id?: string;
          is_active?: boolean;
          key_name?: string;
          last_seen_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "agent_keys_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_analysis_reports: {
        Row: {
          analysis_period_end: string | null;
          analysis_period_start: string | null;
          created_at: string;
          employee_name: string | null;
          generated_by: string | null;
          id: string;
          insights: Json | null;
          raw_data: Json | null;
          recommendations: Json | null;
          report_type: string;
          risk_score: number | null;
          summary: string | null;
        };
        ComputedFields: never;
        Insert: {
          analysis_period_end?: string | null;
          analysis_period_start?: string | null;
          created_at?: string;
          employee_name?: string | null;
          generated_by?: string | null;
          id?: string;
          insights?: Json | null;
          raw_data?: Json | null;
          recommendations?: Json | null;
          report_type: string;
          risk_score?: number | null;
          summary?: string | null;
        };
        Update: {
          analysis_period_end?: string | null;
          analysis_period_start?: string | null;
          created_at?: string;
          employee_name?: string | null;
          generated_by?: string | null;
          id?: string;
          insights?: Json | null;
          raw_data?: Json | null;
          recommendations?: Json | null;
          report_type?: string;
          risk_score?: number | null;
          summary?: string | null;
        };
        Relationships: [];
      };
      alert_notification_settings: {
        Row: {
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          enabled: boolean;
          id: string;
          notify_critical: boolean;
          notify_high: boolean;
          notify_low: boolean;
          notify_medium: boolean;
          recipient_emails: string[];
          setting_type: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          enabled?: boolean;
          id?: string;
          notify_critical?: boolean;
          notify_high?: boolean;
          notify_low?: boolean;
          notify_medium?: boolean;
          recipient_emails?: string[];
          setting_type?: string;
          updated_at?: string;
        };
        Update: {
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          enabled?: boolean;
          id?: string;
          notify_critical?: boolean;
          notify_high?: boolean;
          notify_low?: boolean;
          notify_medium?: boolean;
          recipient_emails?: string[];
          setting_type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "alert_notification_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      app_categories: {
        Row: {
          app_identifier: string;
          app_type: string;
          category: string;
          company_id: string;
          created_at: string;
          created_by: string | null;
          display_name: string | null;
          id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          app_identifier: string;
          app_type?: string;
          category?: string;
          company_id: string;
          created_at?: string;
          created_by?: string | null;
          display_name?: string | null;
          id?: string;
          updated_at?: string;
        };
        Update: {
          app_identifier?: string;
          app_type?: string;
          category?: string;
          company_id?: string;
          created_at?: string;
          created_by?: string | null;
          display_name?: string | null;
          id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "app_categories_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      app_config: {
        Row: {
          allowed_ips: string[] | null;
          company_id: string | null;
          created_at: string;
          default_language: string;
          features: NonNullable<Json>;
          id: string;
          maintenance_message: string | null;
          maintenance_mode: boolean;
          max_upload_size: number;
          mfa_required: boolean;
          session_timeout: number;
          supported_languages: string[];
          theme: NonNullable<Json>;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          allowed_ips?: string[] | null;
          company_id?: string | null;
          created_at?: string;
          default_language?: string;
          features?: NonNullable<Json>;
          id?: string;
          maintenance_message?: string | null;
          maintenance_mode?: boolean;
          max_upload_size?: number;
          mfa_required?: boolean;
          session_timeout?: number;
          supported_languages?: string[];
          theme?: NonNullable<Json>;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          allowed_ips?: string[] | null;
          company_id?: string | null;
          created_at?: string;
          default_language?: string;
          features?: NonNullable<Json>;
          id?: string;
          maintenance_message?: string | null;
          maintenance_mode?: boolean;
          max_upload_size?: number;
          mfa_required?: boolean;
          session_timeout?: number;
          supported_languages?: string[];
          theme?: NonNullable<Json>;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "app_config_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      application_rules: {
        Row: {
          category: string;
          created_at: string;
          id: string;
          name: string;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          created_at?: string;
          id?: string;
          name: string;
          status?: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          id?: string;
          name?: string;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      attendance_records: {
        Row: {
          actual_end: string | null;
          actual_start: string | null;
          created_at: string;
          date: string;
          early_departure_minutes: number | null;
          employee_id: string;
          id: string;
          late_minutes: number | null;
          notes: string | null;
          overtime_minutes: number | null;
          scheduled_end: string | null;
          scheduled_start: string | null;
          status: string;
          total_worked_minutes: number | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          actual_end?: string | null;
          actual_start?: string | null;
          created_at?: string;
          date: string;
          early_departure_minutes?: number | null;
          employee_id: string;
          id?: string;
          late_minutes?: number | null;
          notes?: string | null;
          overtime_minutes?: number | null;
          scheduled_end?: string | null;
          scheduled_start?: string | null;
          status?: string;
          total_worked_minutes?: number | null;
          updated_at?: string;
        };
        Update: {
          actual_end?: string | null;
          actual_start?: string | null;
          created_at?: string;
          date?: string;
          early_departure_minutes?: number | null;
          employee_id?: string;
          id?: string;
          late_minutes?: number | null;
          notes?: string | null;
          overtime_minutes?: number | null;
          scheduled_end?: string | null;
          scheduled_start?: string | null;
          status?: string;
          total_worked_minutes?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "attendance_records_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_logs: {
        Row: {
          action: string;
          chain_seq: number | null;
          changes: Json | null;
          created_at: string;
          description: string | null;
          entity_id: string | null;
          entity_name: string | null;
          entity_type: string;
          id: string;
          ip_address: unknown;
          module: string | null;
          new_values: Json | null;
          old_values: Json | null;
          prev_hash: string | null;
          record_hash: string | null;
          redacted_at: string | null;
          redaction_reason: string | null;
          request_id: string | null;
          severity: string | null;
          user_agent: string | null;
          user_email: string | null;
          user_id: string | null;
          user_role: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          chain_seq?: number | null;
          changes?: Json | null;
          created_at?: string;
          description?: string | null;
          entity_id?: string | null;
          entity_name?: string | null;
          entity_type: string;
          id?: string;
          ip_address?: unknown;
          module?: string | null;
          new_values?: Json | null;
          old_values?: Json | null;
          prev_hash?: string | null;
          record_hash?: string | null;
          redacted_at?: string | null;
          redaction_reason?: string | null;
          request_id?: string | null;
          severity?: string | null;
          user_agent?: string | null;
          user_email?: string | null;
          user_id?: string | null;
          user_role?: string | null;
        };
        Update: {
          action?: string;
          chain_seq?: number | null;
          changes?: Json | null;
          created_at?: string;
          description?: string | null;
          entity_id?: string | null;
          entity_name?: string | null;
          entity_type?: string;
          id?: string;
          ip_address?: unknown;
          module?: string | null;
          new_values?: Json | null;
          old_values?: Json | null;
          prev_hash?: string | null;
          record_hash?: string | null;
          redacted_at?: string | null;
          redaction_reason?: string | null;
          request_id?: string | null;
          severity?: string | null;
          user_agent?: string | null;
          user_email?: string | null;
          user_id?: string | null;
          user_role?: string | null;
        };
        Relationships: [];
      };
      backup_probes: {
        Row: {
          backup_taken_at: string;
          created_at: string;
          details: NonNullable<Json>;
          id: string;
          probe_ran_at: string;
          restored_ok: boolean;
          rows_checked: number | null;
          source: string;
        };
        ComputedFields: never;
        Insert: {
          backup_taken_at: string;
          created_at?: string;
          details?: NonNullable<Json>;
          id?: string;
          probe_ran_at?: string;
          restored_ok?: boolean;
          rows_checked?: number | null;
          source: string;
        };
        Update: {
          backup_taken_at?: string;
          created_at?: string;
          details?: NonNullable<Json>;
          id?: string;
          probe_ran_at?: string;
          restored_ok?: boolean;
          rows_checked?: number | null;
          source?: string;
        };
        Relationships: [];
      };
      badges: {
        Row: {
          category: string;
          created_at: string;
          description: string | null;
          icon: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          points_required: number | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category?: string;
          created_at?: string;
          description?: string | null;
          icon?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          points_required?: number | null;
          updated_at?: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string | null;
          icon?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          points_required?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      behavioral_baselines: {
        Row: {
          company_id: string | null;
          computed_at: string;
          created_at: string;
          employee_id: string;
          feature_name: string;
          id: string;
          insufficient_data: boolean;
          max_value: number;
          mean: number;
          min_value: number;
          p25: number | null;
          p50: number | null;
          p75: number | null;
          period_days: number;
          sample_size: number;
          std_dev: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          computed_at?: string;
          created_at?: string;
          employee_id: string;
          feature_name: string;
          id?: string;
          insufficient_data?: boolean;
          max_value?: number;
          mean?: number;
          min_value?: number;
          p25?: number | null;
          p50?: number | null;
          p75?: number | null;
          period_days?: number;
          sample_size?: number;
          std_dev?: number;
          updated_at?: string;
        };
        Update: {
          company_id?: string | null;
          computed_at?: string;
          created_at?: string;
          employee_id?: string;
          feature_name?: string;
          id?: string;
          insufficient_data?: boolean;
          max_value?: number;
          mean?: number;
          min_value?: number;
          p25?: number | null;
          p50?: number | null;
          p75?: number | null;
          period_days?: number;
          sample_size?: number;
          std_dev?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "behavioral_baselines_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "behavioral_baselines_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      benchmark_settings: {
        Row: {
          company_id: string;
          janela_dias: number;
          minimo_registros: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          janela_dias?: number;
          minimo_registros?: number;
          updated_at?: string;
        };
        Update: {
          company_id?: string;
          janela_dias?: number;
          minimo_registros?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "benchmark_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      blocked_ips: {
        Row: {
          blocked_at: string;
          blocked_by: string | null;
          created_at: string;
          endpoint: string | null;
          expires_at: string | null;
          id: string;
          ip_address: string;
          is_active: boolean;
          reason: string | null;
          request_count_at_block: number | null;
        };
        ComputedFields: never;
        Insert: {
          blocked_at?: string;
          blocked_by?: string | null;
          created_at?: string;
          endpoint?: string | null;
          expires_at?: string | null;
          id?: string;
          ip_address: string;
          is_active?: boolean;
          reason?: string | null;
          request_count_at_block?: number | null;
        };
        Update: {
          blocked_at?: string;
          blocked_by?: string | null;
          created_at?: string;
          endpoint?: string | null;
          expires_at?: string | null;
          id?: string;
          ip_address?: string;
          is_active?: boolean;
          reason?: string | null;
          request_count_at_block?: number | null;
        };
        Relationships: [];
      };
      click_logs: {
        Row: {
          app_name: string | null;
          click_type: string;
          company_id: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          company_id?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          company_id?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "click_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      click_logs_partitioned: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2025_12: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_01: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_02: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_03: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_04: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_05: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_06: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_07: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_08: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_09: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_10: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_11: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2026_12: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2027_01: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2027_02: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2027_03: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2027_04: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2027_05: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      click_logs_partitioned_2027_06: {
        Row: {
          app_name: string | null;
          click_type: string;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          recorded_at: string;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Update: {
          app_name?: string | null;
          click_type?: string;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          recorded_at?: string;
          target_element?: string | null;
          url?: string | null;
          window_title?: string | null;
          x_position?: number | null;
          y_position?: number | null;
        };
        Relationships: [];
      };
      colaboradores_espelho: {
        Row: {
          ativo: boolean;
          cargo: string | null;
          celular: string | null;
          cpf_mascarado: string | null;
          data_admissao: string | null;
          data_desligamento: string | null;
          departamento: string | null;
          email_corporativo: string | null;
          fonte: string;
          foto_url: string | null;
          gestor_nome: string | null;
          id: string;
          matricula: string | null;
          nome: string;
          origem_id: string;
          sincronizado_em: string;
          status: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cargo?: string | null;
          celular?: string | null;
          cpf_mascarado?: string | null;
          data_admissao?: string | null;
          data_desligamento?: string | null;
          departamento?: string | null;
          email_corporativo?: string | null;
          fonte?: string;
          foto_url?: string | null;
          gestor_nome?: string | null;
          id?: string;
          matricula?: string | null;
          nome: string;
          origem_id: string;
          sincronizado_em?: string;
          status?: string | null;
        };
        Update: {
          ativo?: boolean;
          cargo?: string | null;
          celular?: string | null;
          cpf_mascarado?: string | null;
          data_admissao?: string | null;
          data_desligamento?: string | null;
          departamento?: string | null;
          email_corporativo?: string | null;
          fonte?: string;
          foto_url?: string | null;
          gestor_nome?: string | null;
          id?: string;
          matricula?: string | null;
          nome?: string;
          origem_id?: string;
          sincronizado_em?: string;
          status?: string | null;
        };
        Relationships: [];
      };
      collaboration_connectors: {
        Row: {
          company_id: string;
          created_at: string;
          enabled: boolean;
          id: string;
          label: string | null;
          last_sync_at: string | null;
          provider: string;
          secret_ref: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          created_at?: string;
          enabled?: boolean;
          id?: string;
          label?: string | null;
          last_sync_at?: string | null;
          provider: string;
          secret_ref?: string | null;
          updated_at?: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          enabled?: boolean;
          id?: string;
          label?: string | null;
          last_sync_at?: string | null;
          provider?: string;
          secret_ref?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "collaboration_connectors_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      collaboration_events: {
        Row: {
          channel_kind: string;
          channel_ref: string | null;
          company_id: string;
          connector_id: string | null;
          created_at: string;
          duration_min: number | null;
          external_id: string | null;
          id: string;
          metadata: Json;
          occurred_at: string;
          participants: string[];
          provider: string;
          subject_hash: string | null;
        };
        ComputedFields: never;
        Insert: {
          channel_kind?: string;
          channel_ref?: string | null;
          company_id: string;
          connector_id?: string | null;
          created_at?: string;
          duration_min?: number | null;
          external_id?: string | null;
          id?: string;
          metadata?: Json;
          occurred_at: string;
          participants: string[];
          provider: string;
          subject_hash?: string | null;
        };
        Update: {
          channel_kind?: string;
          channel_ref?: string | null;
          company_id?: string;
          connector_id?: string | null;
          created_at?: string;
          duration_min?: number | null;
          external_id?: string | null;
          id?: string;
          metadata?: Json;
          occurred_at?: string;
          participants?: string[];
          provider?: string;
          subject_hash?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "collaboration_events_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collaboration_events_connector_id_fkey";
            columns: ["connector_id"];
            isOneToOne: false;
            referencedRelation: "collaboration_connectors";
            referencedColumns: ["id"];
          },
        ];
      };
      collaboration_settings: {
        Row: {
          company_id: string;
          fora_do_expediente: boolean;
          min_eventos_por_par: number;
          retention_days: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          fora_do_expediente?: boolean;
          min_eventos_por_par?: number;
          retention_days?: number;
          updated_at?: string;
        };
        Update: {
          company_id?: string;
          fora_do_expediente?: boolean;
          min_eventos_por_par?: number;
          retention_days?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "collaboration_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      coaching_nudges: {
        Row: {
          acao: string;
          company_id: string;
          created_at: string;
          employee_id: string;
          id: string;
          ja_enviado_at: string | null;
          mensagem: string;
          nudge_id: string;
          prioridade: number;
          resolvido_at: string | null;
          titulo: string;
          tom: string;
          updated_at: string;
        };
        Insert: {
          acao: string;
          company_id: string;
          created_at?: string;
          employee_id: string;
          id?: string;
          ja_enviado_at?: string | null;
          mensagem: string;
          nudge_id: string;
          prioridade?: number;
          resolvido_at?: string | null;
          titulo: string;
          tom: string;
          updated_at?: string;
        };
        Update: {
          acao?: string;
          company_id?: string;
          created_at?: string;
          employee_id?: string;
          id?: string;
          ja_enviado_at?: string | null;
          mensagem?: string;
          nudge_id?: string;
          prioridade?: number;
          resolvido_at?: string | null;
          titulo?: string;
          tom?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "coaching_nudges_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      companies: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          logo_url: string | null;
          max_employees: number | null;
          name: string;
          plan: string | null;
          settings: Json | null;
          slug: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          logo_url?: string | null;
          max_employees?: number | null;
          name: string;
          plan?: string | null;
          settings?: Json | null;
          slug: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          logo_url?: string | null;
          max_employees?: number | null;
          name?: string;
          plan?: string | null;
          settings?: Json | null;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      company_rate_limit_overrides: {
        Row: {
          company_id: string;
          created_at: string;
          endpoint: string;
          max_requests: number;
          note: string | null;
          updated_at: string;
          window_seconds: number | null;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          created_at?: string;
          endpoint: string;
          max_requests: number;
          note?: string | null;
          updated_at?: string;
          window_seconds?: number | null;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          endpoint?: string;
          max_requests?: number;
          note?: string | null;
          updated_at?: string;
          window_seconds?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "company_rate_limit_overrides_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      company_region_history: {
        Row: {
          bucket_id: string | null;
          changed_at: string;
          changed_by: string | null;
          company_id: string;
          id: string;
          reason: string | null;
          region_code: string;
        };
        ComputedFields: never;
        Insert: {
          bucket_id?: string | null;
          changed_at?: string;
          changed_by?: string | null;
          company_id: string;
          id?: string;
          reason?: string | null;
          region_code: string;
        };
        Update: {
          bucket_id?: string | null;
          changed_at?: string;
          changed_by?: string | null;
          company_id?: string;
          id?: string;
          reason?: string | null;
          region_code?: string;
        };
        Relationships: [
          {
            foreignKeyName: "company_region_history_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      company_regions: {
        Row: {
          bucket_id: string | null;
          company_id: string;
          created_at: string;
          created_by: string | null;
          id: string;
          is_default: boolean;
          notes: string | null;
          region_code: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bucket_id?: string | null;
          company_id: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_default?: boolean;
          notes?: string | null;
          region_code: string;
          updated_at?: string;
        };
        Update: {
          bucket_id?: string | null;
          company_id?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_default?: boolean;
          notes?: string | null;
          region_code?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "company_regions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "company_regions_region_code_fkey";
            columns: ["region_code"];
            isOneToOne: false;
            referencedRelation: "data_regions";
            referencedColumns: ["code"];
          },
        ];
      };
      compliance_controls: {
        Row: {
          category: string;
          check_key: string | null;
          code: string;
          created_at: string;
          description: string | null;
          framework_id: string;
          id: string;
          is_core: boolean;
          sort_order: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          category?: string;
          check_key?: string | null;
          code: string;
          created_at?: string;
          description?: string | null;
          framework_id: string;
          id?: string;
          is_core?: boolean;
          sort_order?: number;
          title: string;
        };
        Update: {
          category?: string;
          check_key?: string | null;
          code?: string;
          created_at?: string;
          description?: string | null;
          framework_id?: string;
          id?: string;
          is_core?: boolean;
          sort_order?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "compliance_controls_framework_id_fkey";
            columns: ["framework_id"];
            isOneToOne: false;
            referencedRelation: "compliance_frameworks";
            referencedColumns: ["id"];
          },
        ];
      };
      compliance_evidence: {
        Row: {
          attested_at: string | null;
          attested_by: string | null;
          company_id: string;
          control_id: string;
          created_at: string;
          evidence_ref: string | null;
          expires_at: string | null;
          id: string;
          notes: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          attested_at?: string | null;
          attested_by?: string | null;
          company_id: string;
          control_id: string;
          created_at?: string;
          evidence_ref?: string | null;
          expires_at?: string | null;
          id?: string;
          notes?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          attested_at?: string | null;
          attested_by?: string | null;
          company_id?: string;
          control_id?: string;
          created_at?: string;
          evidence_ref?: string | null;
          expires_at?: string | null;
          id?: string;
          notes?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "compliance_evidence_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compliance_evidence_control_id_fkey";
            columns: ["control_id"];
            isOneToOne: false;
            referencedRelation: "compliance_controls";
            referencedColumns: ["id"];
          },
        ];
      };
      compliance_frameworks: {
        Row: {
          authority: string | null;
          code: string;
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          name: string;
          sort_order: number;
          source_url: string | null;
          updated_at: string;
          version: string | null;
        };
        ComputedFields: never;
        Insert: {
          authority?: string | null;
          code: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          sort_order?: number;
          source_url?: string | null;
          updated_at?: string;
          version?: string | null;
        };
        Update: {
          authority?: string | null;
          code?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          sort_order?: number;
          source_url?: string | null;
          updated_at?: string;
          version?: string | null;
        };
        Relationships: [];
      };
      contatos_empresa_espelho: {
        Row: {
          aniversario: string | null;
          ativo: boolean;
          cargo: string | null;
          email: string | null;
          empresa_espelho_id: string | null;
          empresa_origem_id: string;
          fonte: string;
          id: string;
          linkedin: string | null;
          nome: string;
          observacoes: string | null;
          origem_id: string;
          papel: string | null;
          sincronizado_em: string;
          sobrenome: string | null;
          tags: string[] | null;
          telefone: string | null;
          whatsapp: string | null;
        };
        ComputedFields: never;
        Insert: {
          aniversario?: string | null;
          ativo?: boolean;
          cargo?: string | null;
          email?: string | null;
          empresa_espelho_id?: string | null;
          empresa_origem_id: string;
          fonte?: string;
          id?: string;
          linkedin?: string | null;
          nome: string;
          observacoes?: string | null;
          origem_id: string;
          papel?: string | null;
          sincronizado_em?: string;
          sobrenome?: string | null;
          tags?: string[] | null;
          telefone?: string | null;
          whatsapp?: string | null;
        };
        Update: {
          aniversario?: string | null;
          ativo?: boolean;
          cargo?: string | null;
          email?: string | null;
          empresa_espelho_id?: string | null;
          empresa_origem_id?: string;
          fonte?: string;
          id?: string;
          linkedin?: string | null;
          nome?: string;
          observacoes?: string | null;
          origem_id?: string;
          papel?: string | null;
          sincronizado_em?: string;
          sobrenome?: string | null;
          tags?: string[] | null;
          telefone?: string | null;
          whatsapp?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "contatos_empresa_espelho_empresa_espelho_id_fkey";
            columns: ["empresa_espelho_id"];
            isOneToOne: false;
            referencedRelation: "empresas_espelho";
            referencedColumns: ["id"];
          },
        ];
      };
      cost_rates: {
        Row: {
          category: string;
          company_id: string | null;
          created_at: string;
          effective_from: string;
          id: string;
          unit: string;
          unit_price_usd: number;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          company_id?: string | null;
          created_at?: string;
          effective_from?: string;
          id?: string;
          unit: string;
          unit_price_usd: number;
        };
        Update: {
          category?: string;
          company_id?: string | null;
          created_at?: string;
          effective_from?: string;
          id?: string;
          unit?: string;
          unit_price_usd?: number;
        };
        Relationships: [
          {
            foreignKeyName: "cost_rates_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      cron_secrets: {
        Row: {
          created_at: string;
          name: string;
          secret: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          name: string;
          secret?: string;
        };
        Update: {
          created_at?: string;
          name?: string;
          secret?: string;
        };
        Relationships: [];
      };
      dashboard_layouts: {
        Row: {
          created_at: string;
          id: string;
          updated_at: string;
          user_id: string;
          widgets: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          updated_at?: string;
          user_id: string;
          widgets?: NonNullable<Json>;
        };
        Update: {
          created_at?: string;
          id?: string;
          updated_at?: string;
          user_id?: string;
          widgets?: NonNullable<Json>;
        };
        Relationships: [];
      };
      data_regions: {
        Row: {
          code: string;
          created_at: string;
          is_active: boolean;
          legal_basis: string | null;
          name: string;
          storage_endpoint: string | null;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          is_active?: boolean;
          legal_basis?: string | null;
          name: string;
          storage_endpoint?: string | null;
        };
        Update: {
          code?: string;
          created_at?: string;
          is_active?: boolean;
          legal_basis?: string | null;
          name?: string;
          storage_endpoint?: string | null;
        };
        Relationships: [];
      };
      data_retention_policies: {
        Row: {
          company_id: string | null;
          created_at: string;
          data_type: string;
          id: string;
          is_active: boolean;
          retention_days: number;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          created_at?: string;
          data_type: string;
          id?: string;
          is_active?: boolean;
          retention_days?: number;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          company_id?: string | null;
          created_at?: string;
          data_type?: string;
          id?: string;
          is_active?: boolean;
          retention_days?: number;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "data_retention_policies_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      departments: {
        Row: {
          created_at: string | null;
          description: string | null;
          id: string;
          manager_id: string | null;
          name: string;
          parent_id: string | null;
          updated_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          manager_id?: string | null;
          name: string;
          parent_id?: string | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          manager_id?: string | null;
          name?: string;
          parent_id?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "departments_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
        ];
      };
      devices: {
        Row: {
          agent_version: string | null;
          company_id: string | null;
          created_at: string;
          device_type: string;
          employee_id: string | null;
          first_seen: string | null;
          id: string;
          ip_address: string | null;
          is_active: boolean;
          last_seen: string | null;
          mac_address: string | null;
          name: string;
          os_name: string | null;
          os_version: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agent_version?: string | null;
          company_id?: string | null;
          created_at?: string;
          device_type?: string;
          employee_id?: string | null;
          first_seen?: string | null;
          id?: string;
          ip_address?: string | null;
          is_active?: boolean;
          last_seen?: string | null;
          mac_address?: string | null;
          name: string;
          os_name?: string | null;
          os_version?: string | null;
          updated_at?: string;
        };
        Update: {
          agent_version?: string | null;
          company_id?: string | null;
          created_at?: string;
          device_type?: string;
          employee_id?: string | null;
          first_seen?: string | null;
          id?: string;
          ip_address?: string | null;
          is_active?: boolean;
          last_seen?: string | null;
          mac_address?: string | null;
          name?: string;
          os_name?: string | null;
          os_version?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "devices_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devices_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      dlp_classifiers: {
        Row: {
          category: string;
          code: string;
          created_at: string;
          default_action: string;
          default_severity: string;
          description: string | null;
          id: string;
          is_active: boolean;
          is_builtin: boolean;
          name: string;
          pattern: string;
          updated_at: string;
          validator: string | null;
        };
        ComputedFields: never;
        Insert: {
          category?: string;
          code: string;
          created_at?: string;
          default_action?: string;
          default_severity?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          is_builtin?: boolean;
          name: string;
          pattern: string;
          updated_at?: string;
          validator?: string | null;
        };
        Update: {
          category?: string;
          code?: string;
          created_at?: string;
          default_action?: string;
          default_severity?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          is_builtin?: boolean;
          name?: string;
          pattern?: string;
          updated_at?: string;
          validator?: string | null;
        };
        Relationships: [];
      };
      dlp_fingerprints: {
        Row: {
          action: string;
          chunk_hash: string;
          chunk_index: number;
          company_id: string;
          created_at: string;
          created_by: string | null;
          document_name: string;
          document_type: string | null;
          id: string;
          is_active: boolean;
          severity: string;
          total_chunks: number;
        };
        ComputedFields: never;
        Insert: {
          action?: string;
          chunk_hash: string;
          chunk_index?: number;
          company_id: string;
          created_at?: string;
          created_by?: string | null;
          document_name: string;
          document_type?: string | null;
          id?: string;
          is_active?: boolean;
          severity?: string;
          total_chunks?: number;
        };
        Update: {
          action?: string;
          chunk_hash?: string;
          chunk_index?: number;
          company_id?: string;
          created_at?: string;
          created_by?: string | null;
          document_name?: string;
          document_type?: string | null;
          id?: string;
          is_active?: boolean;
          severity?: string;
          total_chunks?: number;
        };
        Relationships: [
          {
            foreignKeyName: "dlp_fingerprints_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      dlp_incidents: {
        Row: {
          action_taken: string;
          agent_key_id: string | null;
          app_name: string | null;
          classifier_code: string | null;
          company_id: string | null;
          created_at: string;
          detected_at: string;
          device_name: string | null;
          employee_name: string | null;
          evidence_url: string | null;
          id: string;
          match_count: number;
          match_summary: string | null;
          metadata: Json | null;
          policy_id: string | null;
          severity: string;
          source_type: string;
          window_title: string | null;
        };
        ComputedFields: never;
        Insert: {
          action_taken: string;
          agent_key_id?: string | null;
          app_name?: string | null;
          classifier_code?: string | null;
          company_id?: string | null;
          created_at?: string;
          detected_at?: string;
          device_name?: string | null;
          employee_name?: string | null;
          evidence_url?: string | null;
          id?: string;
          match_count?: number;
          match_summary?: string | null;
          metadata?: Json | null;
          policy_id?: string | null;
          severity?: string;
          source_type: string;
          window_title?: string | null;
        };
        Update: {
          action_taken?: string;
          agent_key_id?: string | null;
          app_name?: string | null;
          classifier_code?: string | null;
          company_id?: string | null;
          created_at?: string;
          detected_at?: string;
          device_name?: string | null;
          employee_name?: string | null;
          evidence_url?: string | null;
          id?: string;
          match_count?: number;
          match_summary?: string | null;
          metadata?: Json | null;
          policy_id?: string | null;
          severity?: string;
          source_type?: string;
          window_title?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "dlp_incidents_agent_key_id_fkey";
            columns: ["agent_key_id"];
            isOneToOne: false;
            referencedRelation: "agent_keys";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "dlp_incidents_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "dlp_incidents_policy_id_fkey";
            columns: ["policy_id"];
            isOneToOne: false;
            referencedRelation: "dlp_policies";
            referencedColumns: ["id"];
          },
        ];
      };
      dlp_policies: {
        Row: {
          action: string;
          classifier_id: string | null;
          company_id: string;
          created_at: string;
          created_by: string | null;
          custom_pattern: string | null;
          description: string | null;
          id: string;
          is_active: boolean;
          keywords: string[] | null;
          name: string;
          scope: string[];
          severity: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          action?: string;
          classifier_id?: string | null;
          company_id: string;
          created_at?: string;
          created_by?: string | null;
          custom_pattern?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          keywords?: string[] | null;
          name: string;
          scope?: string[];
          severity?: string;
          updated_at?: string;
        };
        Update: {
          action?: string;
          classifier_id?: string | null;
          company_id?: string;
          created_at?: string;
          created_by?: string | null;
          custom_pattern?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          keywords?: string[] | null;
          name?: string;
          scope?: string[];
          severity?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "dlp_policies_classifier_id_fkey";
            columns: ["classifier_id"];
            isOneToOne: false;
            referencedRelation: "dlp_classifiers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "dlp_policies_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      dlp_redaction_log: {
        Row: {
          action: string;
          bbox_count: number | null;
          classifier_code: string;
          company_id: string | null;
          created_at: string;
          evidence_hash: string | null;
          id: string;
          incident_id: string | null;
          occurred_at: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          bbox_count?: number | null;
          classifier_code: string;
          company_id?: string | null;
          created_at?: string;
          evidence_hash?: string | null;
          id?: string;
          incident_id?: string | null;
          occurred_at?: string;
        };
        Update: {
          action?: string;
          bbox_count?: number | null;
          classifier_code?: string;
          company_id?: string | null;
          created_at?: string;
          evidence_hash?: string | null;
          id?: string;
          incident_id?: string | null;
          occurred_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "dlp_redaction_log_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "dlp_redaction_log_incident_id_fkey";
            columns: ["incident_id"];
            isOneToOne: false;
            referencedRelation: "dlp_incidents";
            referencedColumns: ["id"];
          },
        ];
      };
      dr_drills: {
        Row: {
          conducted_by: string | null;
          created_at: string;
          id: string;
          kind: string;
          last_write_before_failure: string | null;
          last_write_restored: string | null;
          notes: string | null;
          passed: boolean | null;
          recovered_at: string | null;
          restore_began_at: string | null;
          restore_finished_at: string | null;
          rpo_minutes: number | null;
          rto_minutes: number | null;
          runbook_url: string | null;
          service: string;
          started_at: string;
          within_rpo: boolean | null;
          within_rto: boolean | null;
        };
        ComputedFields: never;
        Insert: {
          conducted_by?: string | null;
          created_at?: string;
          id?: string;
          kind?: string;
          last_write_before_failure?: string | null;
          last_write_restored?: string | null;
          notes?: string | null;
          passed?: boolean | null;
          recovered_at?: string | null;
          restore_began_at?: string | null;
          restore_finished_at?: string | null;
          rpo_minutes?: number | null;
          rto_minutes?: number | null;
          runbook_url?: string | null;
          service: string;
          started_at: string;
          within_rpo?: boolean | null;
          within_rto?: boolean | null;
        };
        Update: {
          conducted_by?: string | null;
          created_at?: string;
          id?: string;
          kind?: string;
          last_write_before_failure?: string | null;
          last_write_restored?: string | null;
          notes?: string | null;
          passed?: boolean | null;
          recovered_at?: string | null;
          restore_began_at?: string | null;
          restore_finished_at?: string | null;
          rpo_minutes?: number | null;
          rto_minutes?: number | null;
          runbook_url?: string | null;
          service?: string;
          started_at?: string;
          within_rpo?: boolean | null;
          within_rto?: boolean | null;
        };
        Relationships: [
          {
            foreignKeyName: "dr_drills_service_fkey";
            columns: ["service"];
            isOneToOne: false;
            referencedRelation: "dr_objectives";
            referencedColumns: ["service"];
          },
        ];
      };
      dr_objectives: {
        Row: {
          created_at: string;
          description: string | null;
          drill_frequency_days: number;
          id: string;
          is_active: boolean;
          rpo_minutes: number;
          rto_minutes: number;
          service: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          drill_frequency_days?: number;
          id?: string;
          is_active?: boolean;
          rpo_minutes: number;
          rto_minutes: number;
          service: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          drill_frequency_days?: number;
          id?: string;
          is_active?: boolean;
          rpo_minutes?: number;
          rto_minutes?: number;
          service?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      dsar_requests: {
        Row: {
          aviso_enviado_em: string | null;
          company_id: string | null;
          created_at: string;
          details: string | null;
          due_at: string;
          employee_id: string | null;
          evidence_ref: string | null;
          handled_at: string | null;
          handled_by: string | null;
          id: string;
          lembrete_vencimento_em: string | null;
          request_type: string;
          requested_by: string | null;
          resolution_notes: string | null;
          status: string;
          subject_email: string;
          subject_name: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          aviso_enviado_em?: string | null;
          company_id?: string | null;
          created_at?: string;
          details?: string | null;
          due_at?: string;
          employee_id?: string | null;
          evidence_ref?: string | null;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          lembrete_vencimento_em?: string | null;
          request_type: string;
          requested_by?: string | null;
          resolution_notes?: string | null;
          status?: string;
          subject_email: string;
          subject_name?: string | null;
          updated_at?: string;
        };
        Update: {
          aviso_enviado_em?: string | null;
          company_id?: string | null;
          created_at?: string;
          details?: string | null;
          due_at?: string;
          employee_id?: string | null;
          evidence_ref?: string | null;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          lembrete_vencimento_em?: string | null;
          request_type?: string;
          requested_by?: string | null;
          resolution_notes?: string | null;
          status?: string;
          subject_email?: string;
          subject_name?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "dsar_requests_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "dsar_requests_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      edge_function_logs: {
        Row: {
          agent_key_id: string | null;
          company_id: string | null;
          created_at: string | null;
          duration_ms: number | null;
          employee_id: string | null;
          error_message: string | null;
          function_name: string;
          id: string;
          method: string | null;
          payload_summary: Json | null;
          request_id: string;
          status: number | null;
        };
        ComputedFields: never;
        Insert: {
          agent_key_id?: string | null;
          company_id?: string | null;
          created_at?: string | null;
          duration_ms?: number | null;
          employee_id?: string | null;
          error_message?: string | null;
          function_name: string;
          id?: string;
          method?: string | null;
          payload_summary?: Json | null;
          request_id: string;
          status?: number | null;
        };
        Update: {
          agent_key_id?: string | null;
          company_id?: string | null;
          created_at?: string | null;
          duration_ms?: number | null;
          employee_id?: string | null;
          error_message?: string | null;
          function_name?: string;
          id?: string;
          method?: string | null;
          payload_summary?: Json | null;
          request_id?: string;
          status?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "edge_function_logs_agent_key_id_fkey";
            columns: ["agent_key_id"];
            isOneToOne: false;
            referencedRelation: "agent_keys";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "edge_function_logs_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      employee_badges: {
        Row: {
          badge_id: string;
          context: Json | null;
          earned_at: string;
          employee_id: string;
          id: string;
          notified: boolean;
        };
        ComputedFields: never;
        Insert: {
          badge_id: string;
          context?: Json | null;
          earned_at?: string;
          employee_id: string;
          id?: string;
          notified?: boolean;
        };
        Update: {
          badge_id?: string;
          context?: Json | null;
          earned_at?: string;
          employee_id?: string;
          id?: string;
          notified?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "employee_badges_badge_id_fkey";
            columns: ["badge_id"];
            isOneToOne: false;
            referencedRelation: "badges";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_badges_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      employee_devices: {
        Row: {
          agent_key_id: string | null;
          assigned_at: string;
          device_name: string;
          device_type: string | null;
          employee_id: string;
          id: string;
          is_primary: boolean | null;
        };
        ComputedFields: never;
        Insert: {
          agent_key_id?: string | null;
          assigned_at?: string;
          device_name: string;
          device_type?: string | null;
          employee_id: string;
          id?: string;
          is_primary?: boolean | null;
        };
        Update: {
          agent_key_id?: string | null;
          assigned_at?: string;
          device_name?: string;
          device_type?: string | null;
          employee_id?: string;
          id?: string;
          is_primary?: boolean | null;
        };
        Relationships: [
          {
            foreignKeyName: "employee_devices_agent_key_id_fkey";
            columns: ["agent_key_id"];
            isOneToOne: false;
            referencedRelation: "agent_keys";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_devices_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      employee_geofences: {
        Row: {
          assigned_at: string;
          assigned_by: string | null;
          employee_id: string;
          geofence_id: string;
          id: string;
        };
        ComputedFields: never;
        Insert: {
          assigned_at?: string;
          assigned_by?: string | null;
          employee_id: string;
          geofence_id: string;
          id?: string;
        };
        Update: {
          assigned_at?: string;
          assigned_by?: string | null;
          employee_id?: string;
          geofence_id?: string;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_geofences_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_geofences_geofence_id_fkey";
            columns: ["geofence_id"];
            isOneToOne: false;
            referencedRelation: "geofences";
            referencedColumns: ["id"];
          },
        ];
      };
      employee_locations: {
        Row: {
          accuracy: number | null;
          device_id: string;
          employee_id: string;
          latitude: number;
          longitude: number;
          recorded_at: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          accuracy?: number | null;
          device_id: string;
          employee_id: string;
          latitude: number;
          longitude: number;
          recorded_at?: string;
          updated_at?: string;
        };
        Update: {
          accuracy?: number | null;
          device_id?: string;
          employee_id?: string;
          latitude?: number;
          longitude?: number;
          recorded_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      employee_points: {
        Row: {
          created_at: string;
          current_streak: number;
          employee_id: string;
          experience: number;
          id: string;
          last_activity_date: string | null;
          level: number;
          longest_streak: number;
          total_points: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          current_streak?: number;
          employee_id: string;
          experience?: number;
          id?: string;
          last_activity_date?: string | null;
          level?: number;
          longest_streak?: number;
          total_points?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          current_streak?: number;
          employee_id?: string;
          experience?: number;
          id?: string;
          last_activity_date?: string | null;
          level?: number;
          longest_streak?: number;
          total_points?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_points_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: true;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      employee_schedules: {
        Row: {
          assigned_by: string | null;
          created_at: string;
          effective_from: string;
          effective_until: string | null;
          employee_id: string;
          id: string;
          schedule_id: string;
        };
        ComputedFields: never;
        Insert: {
          assigned_by?: string | null;
          created_at?: string;
          effective_from?: string;
          effective_until?: string | null;
          employee_id: string;
          id?: string;
          schedule_id: string;
        };
        Update: {
          assigned_by?: string | null;
          created_at?: string;
          effective_from?: string;
          effective_until?: string | null;
          employee_id?: string;
          id?: string;
          schedule_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_schedules_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_schedules_schedule_id_fkey";
            columns: ["schedule_id"];
            isOneToOne: false;
            referencedRelation: "work_schedules";
            referencedColumns: ["id"];
          },
        ];
      };
      employee_status: {
        Row: {
          clock_in_at: string | null;
          current_project: string | null;
          current_task: string | null;
          employee_id: string;
          id: string;
          idle_minutes: number | null;
          last_activity_at: string | null;
          status: string;
          total_today_minutes: number | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          clock_in_at?: string | null;
          current_project?: string | null;
          current_task?: string | null;
          employee_id: string;
          id?: string;
          idle_minutes?: number | null;
          last_activity_at?: string | null;
          status?: string;
          total_today_minutes?: number | null;
          updated_at?: string;
        };
        Update: {
          clock_in_at?: string | null;
          current_project?: string | null;
          current_task?: string | null;
          employee_id?: string;
          id?: string;
          idle_minutes?: number | null;
          last_activity_at?: string | null;
          status?: string;
          total_today_minutes?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_status_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: true;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      employees: {
        Row: {
          avatar_url: string | null;
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          department: string | null;
          email: string | null;
          hire_date: string | null;
          id: string;
          name: string;
          notes: string | null;
          phone: string | null;
          position: string | null;
          status: string;
          team_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          department?: string | null;
          email?: string | null;
          hire_date?: string | null;
          id?: string;
          name: string;
          notes?: string | null;
          phone?: string | null;
          position?: string | null;
          status?: string;
          team_id?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          department?: string | null;
          email?: string | null;
          hire_date?: string | null;
          id?: string;
          name?: string;
          notes?: string | null;
          phone?: string | null;
          position?: string | null;
          status?: string;
          team_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employees_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employees_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      empresas_espelho: {
        Row: {
          ativo: boolean;
          cidade: string | null;
          cnpj: string | null;
          email: string | null;
          endereco: string | null;
          fonte: string;
          id: string;
          metadata_json: Json | null;
          nome_fantasia: string | null;
          observacoes: string | null;
          origem_atualizada_em: string | null;
          origem_id: string;
          origem_user_id: string | null;
          papeis: string[];
          razao_social: string;
          segmento: string | null;
          sincronizado_em: string;
          site: string | null;
          tags: string[] | null;
          telefone: string | null;
          uf: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          cidade?: string | null;
          cnpj?: string | null;
          email?: string | null;
          endereco?: string | null;
          fonte?: string;
          id?: string;
          metadata_json?: Json | null;
          nome_fantasia?: string | null;
          observacoes?: string | null;
          origem_atualizada_em?: string | null;
          origem_id: string;
          origem_user_id?: string | null;
          papeis?: string[];
          razao_social: string;
          segmento?: string | null;
          sincronizado_em?: string;
          site?: string | null;
          tags?: string[] | null;
          telefone?: string | null;
          uf?: string | null;
        };
        Update: {
          ativo?: boolean;
          cidade?: string | null;
          cnpj?: string | null;
          email?: string | null;
          endereco?: string | null;
          fonte?: string;
          id?: string;
          metadata_json?: Json | null;
          nome_fantasia?: string | null;
          observacoes?: string | null;
          origem_atualizada_em?: string | null;
          origem_id?: string;
          origem_user_id?: string | null;
          papeis?: string[];
          razao_social?: string;
          segmento?: string | null;
          sincronizado_em?: string;
          site?: string | null;
          tags?: string[] | null;
          telefone?: string | null;
          uf?: string | null;
        };
        Relationships: [];
      };
      entity_versions: {
        Row: {
          change_summary: string | null;
          changed_at: string | null;
          changed_by: string | null;
          data: NonNullable<Json>;
          entity_id: string;
          entity_type: string;
          id: string;
          version_number: number;
        };
        ComputedFields: never;
        Insert: {
          change_summary?: string | null;
          changed_at?: string | null;
          changed_by?: string | null;
          data: NonNullable<Json>;
          entity_id: string;
          entity_type: string;
          id?: string;
          version_number: number;
        };
        Update: {
          change_summary?: string | null;
          changed_at?: string | null;
          changed_by?: string | null;
          data?: NonNullable<Json>;
          entity_id?: string;
          entity_type?: string;
          id?: string;
          version_number?: number;
        };
        Relationships: [];
      };
      error_reports: {
        Row: {
          component: string | null;
          context: Json | null;
          created_at: string;
          id: string;
          message: string;
          occurred_at: string;
          severity: string;
          stack: string | null;
          url: string | null;
          user_agent: string | null;
        };
        ComputedFields: never;
        Insert: {
          component?: string | null;
          context?: Json | null;
          created_at?: string;
          id?: string;
          message: string;
          occurred_at?: string;
          severity?: string;
          stack?: string | null;
          url?: string | null;
          user_agent?: string | null;
        };
        Update: {
          component?: string | null;
          context?: Json | null;
          created_at?: string;
          id?: string;
          message?: string;
          occurred_at?: string;
          severity?: string;
          stack?: string | null;
          url?: string | null;
          user_agent?: string | null;
        };
        Relationships: [];
      };
      evidence_export_items: {
        Row: {
          audit_log_id: string;
          chain_seq: number;
          created_at: string;
          export_id: string;
          prev_hash: string;
          record_hash: string;
        };
        ComputedFields: never;
        Insert: {
          audit_log_id: string;
          chain_seq: number;
          created_at: string;
          export_id: string;
          prev_hash: string;
          record_hash: string;
        };
        Update: {
          audit_log_id?: string;
          chain_seq?: number;
          created_at?: string;
          export_id?: string;
          prev_hash?: string;
          record_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: "evidence_export_items_export_id_fkey";
            columns: ["export_id"];
            isOneToOne: false;
            referencedRelation: "evidence_exports";
            referencedColumns: ["id"];
          },
        ];
      };
      edr_acoes: {
        Row: {
          acao: string;
          company_id: string;
          console_id: string | null;
          erro: string | null;
          fornecedor: string;
          host_id: string | null;
          hostname: string;
          id: string;
          motivo: string | null;
          respondida_em: string | null;
          solicitada_em: string;
          solicitada_por: string | null;
          status: string;
        };
        Insert: {
          acao: string;
          company_id: string;
          console_id?: string | null;
          erro?: string | null;
          fornecedor: string;
          host_id?: string | null;
          hostname: string;
          id?: string;
          motivo?: string | null;
          respondida_em?: string | null;
          solicitada_em?: string;
          solicitada_por?: string | null;
          status?: string;
        };
        Update: {
          acao?: string;
          company_id?: string;
          console_id?: string | null;
          erro?: string | null;
          fornecedor?: string;
          host_id?: string | null;
          hostname?: string;
          id?: string;
          motivo?: string | null;
          respondida_em?: string | null;
          solicitada_em?: string;
          solicitada_por?: string | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "edr_acoes_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "edr_acoes_console_id_fkey";
            columns: ["console_id"];
            isOneToOne: false;
            referencedRelation: "edr_consoles";
            referencedColumns: ["id"];
          },
        ];
      };
      edr_consoles: {
        Row: {
          ativo: boolean;
          atualizado_em: string;
          company_id: string;
          config: Json;
          criado_em: string;
          criado_por: string | null;
          dias_retroativos: number;
          endpoint: string;
          falhas_consecutivas: number;
          fornecedor: string;
          id: string;
          nome: string;
          pausado_ate: string | null;
          permite_isolamento: boolean;
          ultimo_erro: string | null;
          ultimo_erro_em: string | null;
          ultimo_sucesso_em: string | null;
        };
        Insert: {
          ativo?: boolean;
          atualizado_em?: string;
          company_id: string;
          config?: Json;
          criado_em?: string;
          criado_por?: string | null;
          dias_retroativos?: number;
          endpoint: string;
          falhas_consecutivas?: number;
          fornecedor: string;
          id?: string;
          nome: string;
          pausado_ate?: string | null;
          permite_isolamento?: boolean;
          ultimo_erro?: string | null;
          ultimo_erro_em?: string | null;
          ultimo_sucesso_em?: string | null;
        };
        Update: {
          ativo?: boolean;
          atualizado_em?: string;
          company_id?: string;
          config?: Json;
          criado_em?: string;
          criado_por?: string | null;
          dias_retroativos?: number;
          endpoint?: string;
          falhas_consecutivas?: number;
          fornecedor?: string;
          id?: string;
          nome?: string;
          pausado_ate?: string | null;
          permite_isolamento?: boolean;
          ultimo_erro?: string | null;
          ultimo_erro_em?: string | null;
          ultimo_sucesso_em?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "edr_consoles_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      edr_deteccoes: {
        Row: {
          bruto: Json;
          company_id: string;
          console_id: string | null;
          correlacionada: boolean;
          fornecedor: string;
          host_id: string | null;
          hostname: string;
          id: string;
          id_externo: string;
          importada_em: string;
          ip_destino: string | null;
          ip_origem: string | null;
          motivo_correlacao: string | null;
          ocorrida_em: string;
          severidade: string;
          severidade_caso: string;
          tecnica_mitre: string | null;
          titulo: string;
          violacao_ids: string[];
        };
        Insert: {
          bruto?: Json;
          company_id: string;
          console_id?: string | null;
          correlacionada?: boolean;
          fornecedor: string;
          host_id?: string | null;
          hostname: string;
          id?: string;
          id_externo: string;
          importada_em?: string;
          ip_destino?: string | null;
          ip_origem?: string | null;
          motivo_correlacao?: string | null;
          ocorrida_em: string;
          severidade: string;
          severidade_caso: string;
          tecnica_mitre?: string | null;
          titulo: string;
          violacao_ids?: string[];
        };
        Update: {
          bruto?: Json;
          company_id?: string;
          console_id?: string | null;
          correlacionada?: boolean;
          fornecedor?: string;
          host_id?: string | null;
          hostname?: string;
          id?: string;
          id_externo?: string;
          importada_em?: string;
          ip_destino?: string | null;
          ip_origem?: string | null;
          motivo_correlacao?: string | null;
          ocorrida_em?: string;
          severidade?: string;
          severidade_caso?: string;
          tecnica_mitre?: string | null;
          titulo?: string;
          violacao_ids?: string[];
        };
        Relationships: [
          {
            foreignKeyName: "edr_deteccoes_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "edr_deteccoes_console_id_fkey";
            columns: ["console_id"];
            isOneToOne: false;
            referencedRelation: "edr_consoles";
            referencedColumns: ["id"];
          },
        ];
      };
      evidence_exports: {
        Row: {
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          filter_action: string | null;
          filter_entity_id: string | null;
          filter_module: string | null;
          first_record_hash: string | null;
          id: string;
          item_count: number;
          last_record_hash: string | null;
          last_verification: Json | null;
          last_verified_at: string | null;
          manifest: NonNullable<Json>;
          manifest_hash: string | null;
          reason: string;
          scope_from_seq: number;
          scope_to_seq: number;
          status: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          filter_action?: string | null;
          filter_entity_id?: string | null;
          filter_module?: string | null;
          first_record_hash?: string | null;
          id?: string;
          item_count?: number;
          last_record_hash?: string | null;
          last_verification?: Json | null;
          last_verified_at?: string | null;
          manifest?: NonNullable<Json>;
          manifest_hash?: string | null;
          reason: string;
          scope_from_seq: number;
          scope_to_seq: number;
          status?: string;
          title: string;
        };
        Update: {
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          filter_action?: string | null;
          filter_entity_id?: string | null;
          filter_module?: string | null;
          first_record_hash?: string | null;
          id?: string;
          item_count?: number;
          last_record_hash?: string | null;
          last_verification?: Json | null;
          last_verified_at?: string | null;
          manifest?: NonNullable<Json>;
          manifest_hash?: string | null;
          reason?: string;
          scope_from_seq?: number;
          scope_to_seq?: number;
          status?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "evidence_exports_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      feature_flags: {
        Row: {
          company_id: string | null;
          conditions: Json | null;
          created_at: string;
          description: string | null;
          enabled: boolean;
          id: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          conditions?: Json | null;
          created_at?: string;
          description?: string | null;
          enabled?: boolean;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          company_id?: string | null;
          conditions?: Json | null;
          created_at?: string;
          description?: string | null;
          enabled?: boolean;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "feature_flags_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      file_transfers: {
        Row: {
          application: string | null;
          channel: string;
          company_id: string | null;
          created_at: string;
          destination_domain: string | null;
          destination_path: string | null;
          device_id: string | null;
          direction: string;
          dlp_incident_id: string | null;
          dlp_policy_id: string | null;
          employee_id: string | null;
          file_extension: string | null;
          file_hash: string | null;
          file_name: string;
          file_size_bytes: number;
          id: string;
          metadata: NonNullable<Json>;
          occurred_at: string;
          process_name: string | null;
          recording_session_id: string | null;
          removable_device_label: string | null;
          removable_device_serial: string | null;
          sensitivity: string;
          source_path: string | null;
          updated_at: string;
          verdict: string;
          violation_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          application?: string | null;
          channel: string;
          company_id?: string | null;
          created_at?: string;
          destination_domain?: string | null;
          destination_path?: string | null;
          device_id?: string | null;
          direction?: string;
          dlp_incident_id?: string | null;
          dlp_policy_id?: string | null;
          employee_id?: string | null;
          file_extension?: string | null;
          file_hash?: string | null;
          file_name: string;
          file_size_bytes?: number;
          id?: string;
          metadata?: NonNullable<Json>;
          occurred_at?: string;
          process_name?: string | null;
          recording_session_id?: string | null;
          removable_device_label?: string | null;
          removable_device_serial?: string | null;
          sensitivity?: string;
          source_path?: string | null;
          updated_at?: string;
          verdict?: string;
          violation_id?: string | null;
        };
        Update: {
          application?: string | null;
          channel?: string;
          company_id?: string | null;
          created_at?: string;
          destination_domain?: string | null;
          destination_path?: string | null;
          device_id?: string | null;
          direction?: string;
          dlp_incident_id?: string | null;
          dlp_policy_id?: string | null;
          employee_id?: string | null;
          file_extension?: string | null;
          file_hash?: string | null;
          file_name?: string;
          file_size_bytes?: number;
          id?: string;
          metadata?: NonNullable<Json>;
          occurred_at?: string;
          process_name?: string | null;
          recording_session_id?: string | null;
          removable_device_label?: string | null;
          removable_device_serial?: string | null;
          sensitivity?: string;
          source_path?: string | null;
          updated_at?: string;
          verdict?: string;
          violation_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "file_transfers_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "file_transfers_device_id_fkey";
            columns: ["device_id"];
            isOneToOne: false;
            referencedRelation: "devices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "file_transfers_dlp_incident_id_fkey";
            columns: ["dlp_incident_id"];
            isOneToOne: false;
            referencedRelation: "dlp_incidents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "file_transfers_dlp_policy_id_fkey";
            columns: ["dlp_policy_id"];
            isOneToOne: false;
            referencedRelation: "dlp_policies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "file_transfers_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "file_transfers_recording_session_id_fkey";
            columns: ["recording_session_id"];
            isOneToOne: false;
            referencedRelation: "recording_sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "file_transfers_violation_id_fkey";
            columns: ["violation_id"];
            isOneToOne: false;
            referencedRelation: "security_violations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "file_transfers_violation_id_fkey";
            columns: ["violation_id"];
            isOneToOne: false;
            referencedRelation: "violations";
            referencedColumns: ["id"];
          },
        ];
      };
      finops_monthly_snapshots: {
        Row: {
          ai_analyses: number;
          ai_usd: number;
          company_id: string;
          cost_per_employee_usd: number;
          edge_invocations: number;
          edge_usd: number;
          generated_at: string;
          generated_by: string | null;
          headcount: number;
          id: string;
          period_start: string;
          storage_bytes: number;
          storage_usd: number;
          total_usd: number;
        };
        ComputedFields: never;
        Insert: {
          ai_analyses?: number;
          ai_usd?: number;
          company_id: string;
          cost_per_employee_usd?: number;
          edge_invocations?: number;
          edge_usd?: number;
          generated_at?: string;
          generated_by?: string | null;
          headcount?: number;
          id?: string;
          period_start: string;
          storage_bytes?: number;
          storage_usd?: number;
          total_usd?: number;
        };
        Update: {
          ai_analyses?: number;
          ai_usd?: number;
          company_id?: string;
          cost_per_employee_usd?: number;
          edge_invocations?: number;
          edge_usd?: number;
          generated_at?: string;
          generated_by?: string | null;
          headcount?: number;
          id?: string;
          period_start?: string;
          storage_bytes?: number;
          storage_usd?: number;
          total_usd?: number;
        };
        Relationships: [
          {
            foreignKeyName: "finops_monthly_snapshots_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      focus_settings: {
        Row: {
          company_id: string;
          created_at: string;
          focus_min_block_seconds: number;
          focus_min_break_seconds: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          created_at?: string;
          focus_min_block_seconds?: number;
          focus_min_break_seconds?: number;
          updated_at?: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          focus_min_block_seconds?: number;
          focus_min_break_seconds?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "focus_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      fonte_sync_runs: {
        Row: {
          detalhes: Json | null;
          entidade: string;
          erro: string | null;
          finalizado_em: string | null;
          fonte: string;
          id: string;
          iniciado_em: string;
          registros_gravados: number;
          registros_ignorados: number;
          registros_lidos: number;
          status: string;
          watermark: string | null;
        };
        ComputedFields: never;
        Insert: {
          detalhes?: Json | null;
          entidade: string;
          erro?: string | null;
          finalizado_em?: string | null;
          fonte: string;
          id?: string;
          iniciado_em?: string;
          registros_gravados?: number;
          registros_ignorados?: number;
          registros_lidos?: number;
          status?: string;
          watermark?: string | null;
        };
        Update: {
          detalhes?: Json | null;
          entidade?: string;
          erro?: string | null;
          finalizado_em?: string | null;
          fonte?: string;
          id?: string;
          iniciado_em?: string;
          registros_gravados?: number;
          registros_ignorados?: number;
          registros_lidos?: number;
          status?: string;
          watermark?: string | null;
        };
        Relationships: [];
      };
      geo_blocking_settings: {
        Row: {
          block_proxy: boolean;
          block_tor: boolean;
          block_vpn: boolean;
          created_at: string;
          enabled: boolean;
          id: string;
          log_blocked_attempts: boolean;
          mode: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          block_proxy?: boolean;
          block_tor?: boolean;
          block_vpn?: boolean;
          created_at?: string;
          enabled?: boolean;
          id?: string;
          log_blocked_attempts?: boolean;
          mode?: string;
          updated_at?: string;
        };
        Update: {
          block_proxy?: boolean;
          block_tor?: boolean;
          block_vpn?: boolean;
          created_at?: string;
          enabled?: boolean;
          id?: string;
          log_blocked_attempts?: boolean;
          mode?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      geo_blocks: {
        Row: {
          block_type: string;
          country_code: string;
          country_name: string;
          created_at: string;
          created_by: string | null;
          expires_at: string | null;
          id: string;
          is_active: boolean;
          reason: string | null;
          region: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          block_type?: string;
          country_code: string;
          country_name: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean;
          reason?: string | null;
          region?: string | null;
          updated_at?: string;
        };
        Update: {
          block_type?: string;
          country_code?: string;
          country_name?: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean;
          reason?: string | null;
          region?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      geofence_events: {
        Row: {
          created_at: string | null;
          device_id: string;
          employee_id: string;
          event_type: string;
          geofence_id: string;
          id: string;
          location: Json | null;
          occurred_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          device_id: string;
          employee_id: string;
          event_type: string;
          geofence_id: string;
          id?: string;
          location?: Json | null;
          occurred_at: string;
        };
        Update: {
          created_at?: string | null;
          device_id?: string;
          employee_id?: string;
          event_type?: string;
          geofence_id?: string;
          id?: string;
          location?: Json | null;
          occurred_at?: string;
        };
        Relationships: [];
      };
      geofence_states: {
        Row: {
          device_id: string;
          employee_id: string;
          geofence_id: string;
          is_inside: boolean;
          last_checked: string | null;
        };
        ComputedFields: never;
        Insert: {
          device_id: string;
          employee_id: string;
          geofence_id: string;
          is_inside?: boolean;
          last_checked?: string | null;
        };
        Update: {
          device_id?: string;
          employee_id?: string;
          geofence_id?: string;
          is_inside?: boolean;
          last_checked?: string | null;
        };
        Relationships: [];
      };
      geofence_violations: {
        Row: {
          action_taken: string | null;
          company_id: string | null;
          created_at: string;
          detected_address: string | null;
          device: string | null;
          distance_meters: number | null;
          employee_name: string;
          id: string;
          latitude: number;
          longitude: number;
          nearest_geofence_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          action_taken?: string | null;
          company_id?: string | null;
          created_at?: string;
          detected_address?: string | null;
          device?: string | null;
          distance_meters?: number | null;
          employee_name: string;
          id?: string;
          latitude: number;
          longitude: number;
          nearest_geofence_id?: string | null;
        };
        Update: {
          action_taken?: string | null;
          company_id?: string | null;
          created_at?: string;
          detected_address?: string | null;
          device?: string | null;
          distance_meters?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number;
          longitude?: number;
          nearest_geofence_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "geofence_violations_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "geofence_violations_nearest_geofence_id_fkey";
            columns: ["nearest_geofence_id"];
            isOneToOne: false;
            referencedRelation: "geofences";
            referencedColumns: ["id"];
          },
        ];
      };
      geofences: {
        Row: {
          address: string | null;
          color: string | null;
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          geometry: Json | null;
          id: string;
          is_active: boolean;
          latitude: number;
          longitude: number;
          name: string;
          points_count: number | null;
          radius_meters: number;
          required: boolean | null;
          restricted: boolean | null;
          type: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          color?: string | null;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          geometry?: Json | null;
          id?: string;
          is_active?: boolean;
          latitude: number;
          longitude: number;
          name: string;
          points_count?: number | null;
          radius_meters?: number;
          required?: boolean | null;
          restricted?: boolean | null;
          type?: string | null;
          updated_at?: string;
        };
        Update: {
          address?: string | null;
          color?: string | null;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          geometry?: Json | null;
          id?: string;
          is_active?: boolean;
          latitude?: number;
          longitude?: number;
          name?: string;
          points_count?: number | null;
          radius_meters?: number;
          required?: boolean | null;
          restricted?: boolean | null;
          type?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "geofences_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      incident_mitre_mapping: {
        Row: {
          company_id: string | null;
          confidence: number;
          created_at: string;
          id: string;
          incident_id: string | null;
          incident_type: string;
          metadata: Json | null;
          technique_id: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          confidence?: number;
          created_at?: string;
          id?: string;
          incident_id?: string | null;
          incident_type: string;
          metadata?: Json | null;
          technique_id: string;
        };
        Update: {
          company_id?: string | null;
          confidence?: number;
          created_at?: string;
          id?: string;
          incident_id?: string | null;
          incident_type?: string;
          metadata?: Json | null;
          technique_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "incident_mitre_mapping_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "incident_mitre_mapping_technique_id_fkey";
            columns: ["technique_id"];
            isOneToOne: false;
            referencedRelation: "mitre_techniques";
            referencedColumns: ["id"];
          },
        ];
      };
      internet_access_rules: {
        Row: {
          applies_to: string;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          name: string;
          pattern: string;
          pattern_type: string;
          rule_type: string;
          target_ids: string[] | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          applies_to?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          pattern: string;
          pattern_type?: string;
          rule_type: string;
          target_ids?: string[] | null;
          updated_at?: string;
        };
        Update: {
          applies_to?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          pattern?: string;
          pattern_type?: string;
          rule_type?: string;
          target_ids?: string[] | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      internet_access_settings: {
        Row: {
          access_level: string;
          active_hours_end: string | null;
          active_hours_start: string | null;
          allowed_categories: string[] | null;
          allowed_sites: string[] | null;
          bandwidth_limit_mbps: number | null;
          blocked_categories: string[] | null;
          blocked_sites: string[] | null;
          created_at: string;
          employee_name: string;
          id: string;
          notes: string | null;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          access_level?: string;
          active_hours_end?: string | null;
          active_hours_start?: string | null;
          allowed_categories?: string[] | null;
          allowed_sites?: string[] | null;
          bandwidth_limit_mbps?: number | null;
          blocked_categories?: string[] | null;
          blocked_sites?: string[] | null;
          created_at?: string;
          employee_name: string;
          id?: string;
          notes?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          access_level?: string;
          active_hours_end?: string | null;
          active_hours_start?: string | null;
          allowed_categories?: string[] | null;
          allowed_sites?: string[] | null;
          bandwidth_limit_mbps?: number | null;
          blocked_categories?: string[] | null;
          blocked_sites?: string[] | null;
          created_at?: string;
          employee_name?: string;
          id?: string;
          notes?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      keystroke_details: {
        Row: {
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          is_sensitive: boolean | null;
          key_code: number | null;
          key_pressed: string;
          modifiers: string[] | null;
          recorded_at: string;
          window_title: string | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          is_sensitive?: boolean | null;
          key_code?: number | null;
          key_pressed: string;
          modifiers?: string[] | null;
          recorded_at?: string;
          window_title?: string | null;
        };
        Update: {
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          is_sensitive?: boolean | null;
          key_code?: number | null;
          key_pressed?: string;
          modifiers?: string[] | null;
          recorded_at?: string;
          window_title?: string | null;
        };
        Relationships: [];
      };
      keystroke_logs: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          company_id: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          company_id?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          company_id?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "keystroke_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      keystroke_logs_partitioned: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2025_12: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_01: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_02: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_03: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_04: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_05: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_06: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_07: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_08: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_09: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_10: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_11: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2026_12: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2027_01: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2027_02: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2027_03: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2027_04: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2027_05: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      keystroke_logs_partitioned_2027_06: {
        Row: {
          active_time_seconds: number;
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          idle_time_seconds: number;
          keystrokes_count: number;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Update: {
          active_time_seconds?: number;
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          idle_time_seconds?: number;
          keystrokes_count?: number;
          recorded_at?: string;
        };
        Relationships: [];
      };
      live_view_audit: {
        Row: {
          company_id: string;
          created_at: string;
          event: string;
          id: string;
          payload: NonNullable<Json>;
          session_id: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          created_at?: string;
          event: string;
          id?: string;
          payload?: NonNullable<Json>;
          session_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          event?: string;
          id?: string;
          payload?: NonNullable<Json>;
          session_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "live_view_audit_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "live_view_audit_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "live_view_sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      live_view_sessions: {
        Row: {
          agent_id: string;
          company_id: string;
          consent_decided_at: string | null;
          consent_granted: boolean | null;
          consent_reason: string | null;
          consent_required: boolean;
          consent_state: string;
          created_at: string;
          end_reason: string | null;
          ended_at: string | null;
          id: string;
          ip: string | null;
          requested_by: string;
          started_at: string | null;
          status: string;
          updated_at: string;
          user_agent: string | null;
        };
        ComputedFields: never;
        Insert: {
          agent_id: string;
          company_id: string;
          consent_decided_at?: string | null;
          consent_granted?: boolean | null;
          consent_reason?: string | null;
          consent_required?: boolean;
          consent_state?: string;
          created_at?: string;
          end_reason?: string | null;
          ended_at?: string | null;
          id?: string;
          ip?: string | null;
          requested_by: string;
          started_at?: string | null;
          status?: string;
          updated_at?: string;
          user_agent?: string | null;
        };
        Update: {
          agent_id?: string;
          company_id?: string;
          consent_decided_at?: string | null;
          consent_granted?: boolean | null;
          consent_reason?: string | null;
          consent_required?: boolean;
          consent_state?: string;
          created_at?: string;
          end_reason?: string | null;
          ended_at?: string | null;
          id?: string;
          ip?: string | null;
          requested_by?: string;
          started_at?: string | null;
          status?: string;
          updated_at?: string;
          user_agent?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "live_view_sessions_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agent_keys";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "live_view_sessions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      login_security_events: {
        Row: {
          created_at: string;
          device_fingerprint: string | null;
          event_type: string;
          id: string;
          ip_address: string | null;
          location: string | null;
          metadata: Json | null;
          user_agent: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          device_fingerprint?: string | null;
          event_type: string;
          id?: string;
          ip_address?: string | null;
          location?: string | null;
          metadata?: Json | null;
          user_agent?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          device_fingerprint?: string | null;
          event_type?: string;
          id?: string;
          ip_address?: string | null;
          location?: string | null;
          metadata?: Json | null;
          user_agent?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      message_templates: {
        Row: {
          body: string;
          channel: string;
          created_at: string;
          created_by: string | null;
          description: string | null;
          id: string;
          is_active: boolean;
          is_default: boolean;
          name: string;
          subject: string | null;
          template_type: string;
          updated_at: string;
          variables: string[] | null;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          channel?: string;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          is_default?: boolean;
          name: string;
          subject?: string | null;
          template_type?: string;
          updated_at?: string;
          variables?: string[] | null;
        };
        Update: {
          body?: string;
          channel?: string;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          is_default?: boolean;
          name?: string;
          subject?: string | null;
          template_type?: string;
          updated_at?: string;
          variables?: string[] | null;
        };
        Relationships: [];
      };
      mitre_techniques: {
        Row: {
          created_at: string;
          description: string | null;
          enabled: boolean;
          id: string;
          name: string;
          severity_default: string;
          tactic: string;
          url: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          enabled?: boolean;
          id: string;
          name: string;
          severity_default?: string;
          tactic: string;
          url?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          enabled?: boolean;
          id?: string;
          name?: string;
          severity_default?: string;
          tactic?: string;
          url?: string | null;
        };
        Relationships: [];
      };
      mobile_activity_logs: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mobile_activity_logs_device_id_fkey";
            columns: ["device_id"];
            isOneToOne: false;
            referencedRelation: "mobile_devices";
            referencedColumns: ["id"];
          },
        ];
      };
      mobile_activity_logs_partitioned: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2025_12: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_01: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_02: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_03: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_04: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_05: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_06: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_07: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_08: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_09: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_10: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_11: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2026_12: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2027_01: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2027_02: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2027_03: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2027_04: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2027_05: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_activity_logs_partitioned_2027_06: {
        Row: {
          activity_type: string;
          app_name: string | null;
          created_at: string;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string;
          id: string;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Update: {
          activity_type?: string;
          app_name?: string | null;
          created_at?: string;
          device_id?: string | null;
          duration_seconds?: number | null;
          employee_name?: string;
          id?: string;
          latitude?: number | null;
          longitude?: number | null;
          metadata?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };
      mobile_devices: {
        Row: {
          app_version: string | null;
          company_id: string | null;
          created_at: string;
          device_id: string;
          device_model: string | null;
          employee_name: string;
          id: string;
          is_active: boolean;
          last_location_lat: number | null;
          last_location_lng: number | null;
          last_seen_at: string | null;
          os_type: string;
          os_version: string | null;
          push_token: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          app_version?: string | null;
          company_id?: string | null;
          created_at?: string;
          device_id: string;
          device_model?: string | null;
          employee_name: string;
          id?: string;
          is_active?: boolean;
          last_location_lat?: number | null;
          last_location_lng?: number | null;
          last_seen_at?: string | null;
          os_type: string;
          os_version?: string | null;
          push_token?: string | null;
          updated_at?: string;
        };
        Update: {
          app_version?: string | null;
          company_id?: string | null;
          created_at?: string;
          device_id?: string;
          device_model?: string | null;
          employee_name?: string;
          id?: string;
          is_active?: boolean;
          last_location_lat?: number | null;
          last_location_lng?: number | null;
          last_seen_at?: string | null;
          os_type?: string;
          os_version?: string | null;
          push_token?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mobile_devices_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      monitoring_settings: {
        Row: {
          company_id: string | null;
          created_at: string;
          description: string | null;
          id: string;
          setting_key: string;
          setting_value: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          setting_key: string;
          setting_value?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          company_id?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          setting_key?: string;
          setting_value?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "monitoring_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      overtime_requests: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          created_at: string;
          employee_id: string;
          end_time: string;
          id: string;
          reason: string | null;
          requested_date: string;
          start_time: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          created_at?: string;
          employee_id: string;
          end_time: string;
          id?: string;
          reason?: string | null;
          requested_date: string;
          start_time: string;
          status?: string;
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          created_at?: string;
          employee_id?: string;
          end_time?: string;
          id?: string;
          reason?: string | null;
          requested_date?: string;
          start_time?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "overtime_requests_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      password_reset_requests: {
        Row: {
          created_at: string;
          id: string;
          ip_address: string | null;
          reason: string | null;
          requested_at: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          reviewer_notes: string | null;
          status: string;
          user_agent: string | null;
          user_email: string;
          user_name: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          ip_address?: string | null;
          reason?: string | null;
          requested_at?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          reviewer_notes?: string | null;
          status?: string;
          user_agent?: string | null;
          user_email: string;
          user_name?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          ip_address?: string | null;
          reason?: string | null;
          requested_at?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          reviewer_notes?: string | null;
          status?: string;
          user_agent?: string | null;
          user_email?: string;
          user_name?: string | null;
        };
        Relationships: [];
      };
      permissions: {
        Row: {
          action: string;
          created_at: string;
          description: string | null;
          id: string;
          module: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          module: string;
          name: string;
        };
        Update: {
          action?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          module?: string;
          name?: string;
        };
        Relationships: [];
      };
      plan_change_requests: {
        Row: {
          admin_notes: string | null;
          company_id: string | null;
          created_at: string;
          current_plan: string | null;
          id: string;
          notes: string | null;
          requested_plan: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          admin_notes?: string | null;
          company_id?: string | null;
          created_at?: string;
          current_plan?: string | null;
          id?: string;
          notes?: string | null;
          requested_plan: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          admin_notes?: string | null;
          company_id?: string | null;
          created_at?: string;
          current_plan?: string | null;
          id?: string;
          notes?: string | null;
          requested_plan?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "plan_change_requests_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      plan_rate_limits: {
        Row: {
          created_at: string;
          endpoint: string;
          max_requests: number;
          plan: string;
          updated_at: string;
          window_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          endpoint: string;
          max_requests: number;
          plan: string;
          updated_at?: string;
          window_seconds?: number;
        };
        Update: {
          created_at?: string;
          endpoint?: string;
          max_requests?: number;
          plan?: string;
          updated_at?: string;
          window_seconds?: number;
        };
        Relationships: [];
      };
      points_history: {
        Row: {
          action_type: string;
          created_at: string;
          description: string | null;
          employee_id: string;
          id: string;
          points: number;
        };
        ComputedFields: never;
        Insert: {
          action_type: string;
          created_at?: string;
          description?: string | null;
          employee_id: string;
          id?: string;
          points: number;
        };
        Update: {
          action_type?: string;
          created_at?: string;
          description?: string | null;
          employee_id?: string;
          id?: string;
          points?: number;
        };
        Relationships: [
          {
            foreignKeyName: "points_history_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      policy_acknowledgments: {
        Row: {
          acknowledged_at: string;
          device_name: string | null;
          employee_name: string;
          id: string;
          ip_address: string | null;
          latitude: number | null;
          location_address: string | null;
          longitude: number | null;
          photo_url: string | null;
          policy_version: string | null;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          acknowledged_at?: string;
          device_name?: string | null;
          employee_name: string;
          id?: string;
          ip_address?: string | null;
          latitude?: number | null;
          location_address?: string | null;
          longitude?: number | null;
          photo_url?: string | null;
          policy_version?: string | null;
          user_id?: string | null;
        };
        Update: {
          acknowledged_at?: string;
          device_name?: string | null;
          employee_name?: string;
          id?: string;
          ip_address?: string | null;
          latitude?: number | null;
          location_address?: string | null;
          longitude?: number | null;
          photo_url?: string | null;
          policy_version?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      policy_exemptions: {
        Row: {
          created_at: string;
          employee_name: string;
          exempted_by: string | null;
          expires_at: string | null;
          id: string;
          reason: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          employee_name: string;
          exempted_by?: string | null;
          expires_at?: string | null;
          id?: string;
          reason?: string | null;
        };
        Update: {
          created_at?: string;
          employee_name?: string;
          exempted_by?: string | null;
          expires_at?: string | null;
          id?: string;
          reason?: string | null;
        };
        Relationships: [];
      };
      process_mining_settings: {
        Row: {
          company_id: string;
          custo_hora: number;
          sla_horas: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          custo_hora?: number;
          sla_horas?: number;
          updated_at?: string;
        };
        Update: {
          company_id?: string;
          custo_hora?: number;
          sla_horas?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "process_mining_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      product_feedback: {
        Row: {
          category: string;
          company_id: string;
          created_at: string;
          id: string;
          message: string | null;
          page_path: string | null;
          rating: number;
          user_agent: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          category?: string;
          company_id: string;
          created_at?: string;
          id?: string;
          message?: string | null;
          page_path?: string | null;
          rating: number;
          user_agent?: string | null;
          user_id: string;
        };
        Update: {
          category?: string;
          company_id?: string;
          created_at?: string;
          id?: string;
          message?: string | null;
          page_path?: string | null;
          rating?: number;
          user_agent?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_feedback_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      productivity_logs: {
        Row: {
          apps_used: Json | null;
          company_id: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          company_id?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          company_id?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [
          {
            foreignKeyName: "productivity_logs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      productivity_logs_partitioned: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2025_12: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_01: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_02: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_03: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_04: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_05: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_06: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_07: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_08: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_09: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_10: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_11: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2026_12: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2027_01: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2027_02: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2027_03: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2027_04: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2027_05: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      productivity_logs_partitioned_2027_06: {
        Row: {
          apps_used: Json | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          neutral_time_seconds: number;
          productive_time_seconds: number;
          recorded_date: string;
          unproductive_time_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Update: {
          apps_used?: Json | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          neutral_time_seconds?: number;
          productive_time_seconds?: number;
          recorded_date?: string;
          unproductive_time_seconds?: number;
        };
        Relationships: [];
      };
      produto_tecnicas_espelho: {
        Row: {
          area_maxima: string | null;
          fonte: string;
          id: string;
          local_aplicacao: string | null;
          max_cores: string | null;
          origem_id: string;
          prazo_dias: number | null;
          produto_espelho_id: string | null;
          produto_origem_id: string;
          quantidade_minima: number | null;
          sincronizado_em: string;
          tecnica: string;
        };
        ComputedFields: never;
        Insert: {
          area_maxima?: string | null;
          fonte?: string;
          id?: string;
          local_aplicacao?: string | null;
          max_cores?: string | null;
          origem_id: string;
          prazo_dias?: number | null;
          produto_espelho_id?: string | null;
          produto_origem_id: string;
          quantidade_minima?: number | null;
          sincronizado_em?: string;
          tecnica: string;
        };
        Update: {
          area_maxima?: string | null;
          fonte?: string;
          id?: string;
          local_aplicacao?: string | null;
          max_cores?: string | null;
          origem_id?: string;
          prazo_dias?: number | null;
          produto_espelho_id?: string | null;
          produto_origem_id?: string;
          quantidade_minima?: number | null;
          sincronizado_em?: string;
          tecnica?: string;
        };
        Relationships: [
          {
            foreignKeyName: "produto_tecnicas_espelho_produto_espelho_id_fkey";
            columns: ["produto_espelho_id"];
            isOneToOne: false;
            referencedRelation: "produtos_espelho";
            referencedColumns: ["id"];
          },
        ];
      };
      produtos_espelho: {
        Row: {
          ativo: boolean;
          categoria: string | null;
          descricao: string | null;
          fonte: string;
          id: string;
          imagem_url: string | null;
          material: string | null;
          nome: string;
          origem_atualizada_em: string | null;
          origem_id: string;
          sincronizado_em: string;
          sku: string | null;
        };
        ComputedFields: never;
        Insert: {
          ativo?: boolean;
          categoria?: string | null;
          descricao?: string | null;
          fonte?: string;
          id?: string;
          imagem_url?: string | null;
          material?: string | null;
          nome: string;
          origem_atualizada_em?: string | null;
          origem_id: string;
          sincronizado_em?: string;
          sku?: string | null;
        };
        Update: {
          ativo?: boolean;
          categoria?: string | null;
          descricao?: string | null;
          fonte?: string;
          id?: string;
          imagem_url?: string | null;
          material?: string | null;
          nome?: string;
          origem_atualizada_em?: string | null;
          origem_id?: string;
          sincronizado_em?: string;
          sku?: string | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          department: string | null;
          deprovisioned_at: string | null;
          email: string;
          external_id: string | null;
          full_name: string | null;
          id: string;
          idp_id: string | null;
          last_sso_login_at: string | null;
          provisioned_by: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          department?: string | null;
          deprovisioned_at?: string | null;
          email: string;
          external_id?: string | null;
          full_name?: string | null;
          id: string;
          idp_id?: string | null;
          last_sso_login_at?: string | null;
          provisioned_by?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          department?: string | null;
          deprovisioned_at?: string | null;
          email?: string;
          external_id?: string | null;
          full_name?: string | null;
          id?: string;
          idp_id?: string | null;
          last_sso_login_at?: string | null;
          provisioned_by?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_idp_id_fkey";
            columns: ["idp_id"];
            isOneToOne: false;
            referencedRelation: "sso_identity_providers";
            referencedColumns: ["id"];
          },
        ];
      };
      projects: {
        Row: {
          budget_hours: number | null;
          client_name: string | null;
          color: string | null;
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          end_date: string | null;
          id: string;
          name: string;
          start_date: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          budget_hours?: number | null;
          client_name?: string | null;
          color?: string | null;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          end_date?: string | null;
          id?: string;
          name: string;
          start_date?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          budget_hours?: number | null;
          client_name?: string | null;
          color?: string | null;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          end_date?: string | null;
          id?: string;
          name?: string;
          start_date?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      push_subscriptions: {
        Row: {
          created_at: string;
          endpoint: string;
          id: string;
          subscription: NonNullable<Json>;
          updated_at: string;
          user_agent: string | null;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          endpoint: string;
          id?: string;
          subscription: NonNullable<Json>;
          updated_at?: string;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          endpoint?: string;
          id?: string;
          subscription?: NonNullable<Json>;
          updated_at?: string;
          user_agent?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      query_telemetry: {
        Row: {
          count_mode: string | null;
          created_at: string;
          duration_ms: number;
          error_message: string | null;
          id: string;
          operation: string;
          query_limit: number | null;
          query_offset: number | null;
          record_count: number | null;
          rpc_name: string | null;
          severity: string;
          table_name: string | null;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          count_mode?: string | null;
          created_at?: string;
          duration_ms?: number;
          error_message?: string | null;
          id?: string;
          operation?: string;
          query_limit?: number | null;
          query_offset?: number | null;
          record_count?: number | null;
          rpc_name?: string | null;
          severity?: string;
          table_name?: string | null;
          user_id?: string | null;
        };
        Update: {
          count_mode?: string | null;
          created_at?: string;
          duration_ms?: number;
          error_message?: string | null;
          id?: string;
          operation?: string;
          query_limit?: number | null;
          query_offset?: number | null;
          record_count?: number | null;
          rpc_name?: string | null;
          severity?: string;
          table_name?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      rate_limit_alerts: {
        Row: {
          alerted_at: string;
          endpoint: string | null;
          id: string;
          ip: string;
          request_count: number;
          threshold: number;
          window_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          alerted_at?: string;
          endpoint?: string | null;
          id?: string;
          ip: string;
          request_count?: number;
          threshold?: number;
          window_seconds?: number;
        };
        Update: {
          alerted_at?: string;
          endpoint?: string | null;
          id?: string;
          ip?: string;
          request_count?: number;
          threshold?: number;
          window_seconds?: number;
        };
        Relationships: [];
      };
      rate_limit_buckets: {
        Row: {
          bucket_key: string;
          bucket_start: string;
          created_at: string;
          endpoint: string;
          hits: number;
          window_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          bucket_key: string;
          bucket_start: string;
          created_at?: string;
          endpoint: string;
          hits?: number;
          window_seconds: number;
        };
        Update: {
          bucket_key?: string;
          bucket_start?: string;
          created_at?: string;
          endpoint?: string;
          hits?: number;
          window_seconds?: number;
        };
        Relationships: [];
      };
      rate_limit_logs: {
        Row: {
          created_at: string;
          endpoint: string;
          id: string;
          identifier: string;
          identifier_type: string;
          request_count: number | null;
          window_start: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          endpoint: string;
          id?: string;
          identifier: string;
          identifier_type: string;
          request_count?: number | null;
          window_start?: string;
        };
        Update: {
          created_at?: string;
          endpoint?: string;
          id?: string;
          identifier?: string;
          identifier_type?: string;
          request_count?: number | null;
          window_start?: string;
        };
        Relationships: [];
      };
      rate_limit_settings: {
        Row: {
          block_duration_seconds: number;
          company_id: string | null;
          created_at: string;
          endpoint: string;
          id: string;
          is_active: boolean;
          max_requests: number;
          updated_at: string;
          window_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          block_duration_seconds?: number;
          company_id?: string | null;
          created_at?: string;
          endpoint: string;
          id?: string;
          is_active?: boolean;
          max_requests?: number;
          updated_at?: string;
          window_seconds?: number;
        };
        Update: {
          block_duration_seconds?: number;
          company_id?: string | null;
          created_at?: string;
          endpoint?: string;
          id?: string;
          is_active?: boolean;
          max_requests?: number;
          updated_at?: string;
          window_seconds?: number;
        };
        Relationships: [
          {
            foreignKeyName: "rate_limit_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      rate_limit_violations: {
        Row: {
          bucket_key: string;
          company_id: string | null;
          created_at: string;
          endpoint: string;
          hits: number;
          id: string;
          limit_max: number;
          plan: string | null;
          window_seconds: number;
        };
        ComputedFields: never;
        Insert: {
          bucket_key: string;
          company_id?: string | null;
          created_at?: string;
          endpoint: string;
          hits: number;
          id?: string;
          limit_max: number;
          plan?: string | null;
          window_seconds: number;
        };
        Update: {
          bucket_key?: string;
          company_id?: string | null;
          created_at?: string;
          endpoint?: string;
          hits?: number;
          id?: string;
          limit_max?: number;
          plan?: string | null;
          window_seconds?: number;
        };
        Relationships: [
          {
            foreignKeyName: "rate_limit_violations_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      recording_chunks: {
        Row: {
          app_name: string | null;
          company_id: string | null;
          created_at: string;
          duration_seconds: number;
          id: string;
          mime_type: string;
          sequence: number;
          session_id: string;
          sha256: string | null;
          size_bytes: number;
          started_at: string;
          storage_path: string;
          window_title: string | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          company_id?: string | null;
          created_at?: string;
          duration_seconds?: number;
          id?: string;
          mime_type?: string;
          sequence: number;
          session_id: string;
          sha256?: string | null;
          size_bytes?: number;
          started_at: string;
          storage_path: string;
          window_title?: string | null;
        };
        Update: {
          app_name?: string | null;
          company_id?: string | null;
          created_at?: string;
          duration_seconds?: number;
          id?: string;
          mime_type?: string;
          sequence?: number;
          session_id?: string;
          sha256?: string | null;
          size_bytes?: number;
          started_at?: string;
          storage_path?: string;
          window_title?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "recording_chunks_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "recording_chunks_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "recording_sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      recording_sessions: {
        Row: {
          authorized_by: string | null;
          chunk_count: number;
          company_id: string | null;
          consent_acknowledged: boolean;
          consent_accepted_at: string | null;
          consent_signer_name: string | null;
          created_at: string;
          device: string | null;
          device_id: string | null;
          duration_seconds: number;
          employee_id: string | null;
          employee_name: string;
          ended_at: string | null;
          error_summary: string | null;
          expires_at: string | null;
          id: string;
          reason: string | null;
          started_at: string;
          status: string;
          total_bytes: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          authorized_by?: string | null;
          chunk_count?: number;
          company_id?: string | null;
          consent_acknowledged?: boolean;
          consent_accepted_at?: string | null;
          consent_signer_name?: string | null;
          created_at?: string;
          device?: string | null;
          device_id?: string | null;
          duration_seconds?: number;
          employee_id?: string | null;
          employee_name: string;
          ended_at?: string | null;
          error_summary?: string | null;
          expires_at?: string | null;
          id?: string;
          reason?: string | null;
          started_at?: string;
          status?: string;
          total_bytes?: number;
          updated_at?: string;
        };
        Update: {
          authorized_by?: string | null;
          chunk_count?: number;
          company_id?: string | null;
          consent_acknowledged?: boolean;
          consent_accepted_at?: string | null;
          consent_signer_name?: string | null;
          created_at?: string;
          device?: string | null;
          device_id?: string | null;
          duration_seconds?: number;
          employee_id?: string | null;
          employee_name?: string;
          ended_at?: string | null;
          error_summary?: string | null;
          expires_at?: string | null;
          id?: string;
          reason?: string | null;
          started_at?: string;
          status?: string;
          total_bytes?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "recording_sessions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "recording_sessions_device_id_fkey";
            columns: ["device_id"];
            isOneToOne: false;
            referencedRelation: "devices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "recording_sessions_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      report_logs: {
        Row: {
          created_at: string;
          error_message: string | null;
          executed_at: string;
          id: string;
          manual: boolean;
          records_count: number;
          report_id: string | null;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          error_message?: string | null;
          executed_at?: string;
          id?: string;
          manual?: boolean;
          records_count?: number;
          report_id?: string | null;
          status?: string;
        };
        Update: {
          created_at?: string;
          error_message?: string | null;
          executed_at?: string;
          id?: string;
          manual?: boolean;
          records_count?: number;
          report_id?: string | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "report_logs_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "scheduled_reports";
            referencedColumns: ["id"];
          },
        ];
      };
      report_signatures: {
        Row: {
          company_id: string | null;
          created_at: string;
          event_count: number;
          generated_by: string | null;
          id: string;
          payload: NonNullable<Json>;
          period_label: string | null;
          report_id: string;
          report_type: string;
          signature: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          created_at?: string;
          event_count?: number;
          generated_by?: string | null;
          id?: string;
          payload: NonNullable<Json>;
          period_label?: string | null;
          report_id: string;
          report_type?: string;
          signature: string;
        };
        Update: {
          company_id?: string | null;
          created_at?: string;
          event_count?: number;
          generated_by?: string | null;
          id?: string;
          payload?: NonNullable<Json>;
          period_label?: string | null;
          report_id?: string;
          report_type?: string;
          signature?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          created_at: string;
          error_message: string | null;
          file_url: string | null;
          id: string;
          name: string;
          requested_by: string | null;
          status: string;
          type: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          error_message?: string | null;
          file_url?: string | null;
          id?: string;
          name: string;
          requested_by?: string | null;
          status?: string;
          type: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          error_message?: string | null;
          file_url?: string | null;
          id?: string;
          name?: string;
          requested_by?: string | null;
          status?: string;
          type?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      risk_score_factors: {
        Row: {
          category: string;
          created_at: string;
          description: string | null;
          display_name: string;
          enabled: boolean;
          id: string;
          name: string;
          updated_at: string;
          weight: number;
        };
        ComputedFields: never;
        Insert: {
          category?: string;
          created_at?: string;
          description?: string | null;
          display_name: string;
          enabled?: boolean;
          id?: string;
          name: string;
          updated_at?: string;
          weight?: number;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string | null;
          display_name?: string;
          enabled?: boolean;
          id?: string;
          name?: string;
          updated_at?: string;
          weight?: number;
        };
        Relationships: [];
      };
      role_permissions: {
        Row: {
          created_at: string;
          id: string;
          permission_id: string;
          role_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          permission_id: string;
          role_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          permission_id?: string;
          role_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey";
            columns: ["permission_id"];
            isOneToOne: false;
            referencedRelation: "permissions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      roles: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          is_system: boolean;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_system?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_system?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      saved_filters: {
        Row: {
          created_at: string;
          entity_type: string;
          filters: NonNullable<Json>;
          id: string;
          is_default: boolean;
          name: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          entity_type: string;
          filters?: NonNullable<Json>;
          id?: string;
          is_default?: boolean;
          name: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          entity_type?: string;
          filters?: NonNullable<Json>;
          id?: string;
          is_default?: boolean;
          name?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      scheduled_reports: {
        Row: {
          created_at: string;
          created_by: string | null;
          filters: Json | null;
          format: string;
          id: string;
          is_active: boolean;
          last_run_at: string | null;
          name: string;
          next_run_at: string | null;
          recipients: string[];
          report_type: string;
          schedule: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          filters?: Json | null;
          format?: string;
          id?: string;
          is_active?: boolean;
          last_run_at?: string | null;
          name: string;
          next_run_at?: string | null;
          recipients?: string[];
          report_type: string;
          schedule: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          filters?: Json | null;
          format?: string;
          id?: string;
          is_active?: boolean;
          last_run_at?: string | null;
          name?: string;
          next_run_at?: string | null;
          recipients?: string[];
          report_type?: string;
          schedule?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      scim_tokens: {
        Row: {
          company_id: string;
          created_at: string;
          created_by: string | null;
          expires_at: string | null;
          id: string;
          label: string;
          last_used_at: string | null;
          revoked_at: string | null;
          scopes: string[];
          token_hash: string;
          token_prefix: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string | null;
          id?: string;
          label: string;
          last_used_at?: string | null;
          revoked_at?: string | null;
          scopes?: string[];
          token_hash: string;
          token_prefix: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string | null;
          id?: string;
          label?: string;
          last_used_at?: string | null;
          revoked_at?: string | null;
          scopes?: string[];
          token_hash?: string;
          token_prefix?: string;
        };
        Relationships: [
          {
            foreignKeyName: "scim_tokens_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      screen_captures: {
        Row: {
          app_name: string | null;
          capture_url: string;
          captured_at: string;
          company_id: string | null;
          content_hash: string | null;
          created_at: string;
          device: string | null;
          dlp_unverified: boolean;
          employee_name: string;
          extracted_text: string | null;
          id: string;
          ocr_cloud_ms: number | null;
          ocr_cloud_reason: string | null;
          ocr_ms: number | null;
          ocr_processed_at: string | null;
          original_hash: string | null;
          privacy_mode: string;
          redacted: boolean;
          redaction_classifiers: string[];
          redaction_regions: number;
          watermark_id: string | null;
          window_title: string | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          capture_url: string;
          captured_at?: string;
          company_id?: string | null;
          content_hash?: string | null;
          created_at?: string;
          device?: string | null;
          dlp_unverified?: boolean;
          employee_name: string;
          extracted_text?: string | null;
          id?: string;
          ocr_cloud_ms?: number | null;
          ocr_cloud_reason?: string | null;
          ocr_ms?: number | null;
          ocr_processed_at?: string | null;
          original_hash?: string | null;
          privacy_mode?: string;
          redacted?: boolean;
          redaction_classifiers?: string[];
          redaction_regions?: number;
          watermark_id?: string | null;
          window_title?: string | null;
        };
        Update: {
          app_name?: string | null;
          capture_url?: string;
          captured_at?: string;
          company_id?: string | null;
          content_hash?: string | null;
          created_at?: string;
          device?: string | null;
          dlp_unverified?: boolean;
          employee_name?: string;
          extracted_text?: string | null;
          id?: string;
          ocr_cloud_ms?: number | null;
          ocr_cloud_reason?: string | null;
          ocr_ms?: number | null;
          ocr_processed_at?: string | null;
          original_hash?: string | null;
          privacy_mode?: string;
          redacted?: boolean;
          redaction_classifiers?: string[];
          redaction_regions?: number;
          watermark_id?: string | null;
          window_title?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "screen_captures_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      security_policies: {
        Row: {
          category: string;
          company_id: string | null;
          created_at: string;
          description: string;
          enabled: boolean;
          id: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          company_id?: string | null;
          created_at?: string;
          description: string;
          enabled?: boolean;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          company_id?: string | null;
          created_at?: string;
          description?: string;
          enabled?: boolean;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "security_policies_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      security_violations: {
        Row: {
          assigned_to: string | null;
          company_id: string | null;
          created_at: string;
          description: string | null;
          device: string | null;
          dispute_status: string | null;
          employee_ack_device: string | null;
          employee_ack_ip: string | null;
          employee_ack_reason: string | null;
          employee_ack_signature: string | null;
          employee_acknowledged_at: string | null;
          employee_name: string;
          employee_notified_at: string | null;
          id: string;
          ip_address: string | null;
          location: string | null;
          notified_admin: boolean | null;
          notified_employee: boolean | null;
          policy_name: string;
          read: boolean;
          resolution_notes: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          screenshot_url: string | null;
          severity: string;
          status: string;
          violation_type: string;
        };
        ComputedFields: never;
        Insert: {
          assigned_to?: string | null;
          company_id?: string | null;
          created_at?: string;
          description?: string | null;
          device?: string | null;
          dispute_status?: string | null;
          employee_ack_device?: string | null;
          employee_ack_ip?: string | null;
          employee_ack_reason?: string | null;
          employee_ack_signature?: string | null;
          employee_acknowledged_at?: string | null;
          employee_name: string;
          employee_notified_at?: string | null;
          id?: string;
          ip_address?: string | null;
          location?: string | null;
          notified_admin?: boolean | null;
          notified_employee?: boolean | null;
          policy_name: string;
          read?: boolean;
          resolution_notes?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          screenshot_url?: string | null;
          severity?: string;
          status?: string;
          violation_type: string;
        };
        Update: {
          assigned_to?: string | null;
          company_id?: string | null;
          created_at?: string;
          description?: string | null;
          device?: string | null;
          dispute_status?: string | null;
          employee_ack_device?: string | null;
          employee_ack_ip?: string | null;
          employee_ack_reason?: string | null;
          employee_ack_signature?: string | null;
          employee_acknowledged_at?: string | null;
          employee_name?: string;
          employee_notified_at?: string | null;
          id?: string;
          ip_address?: string | null;
          location?: string | null;
          notified_admin?: boolean | null;
          notified_employee?: boolean | null;
          policy_name?: string;
          read?: boolean;
          resolution_notes?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          screenshot_url?: string | null;
          severity?: string;
          status?: string;
          violation_type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "security_violations_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      sensitive_keywords: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          keyword: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          keyword: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          keyword?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      session_recordings: {
        Row: {
          app_name: string | null;
          created_at: string;
          device: string | null;
          employee_name: string;
          events: Json | null;
          id: string;
          recorded_at: string;
          screenshot_url: string;
          session_date: string;
          window_title: string | null;
        };
        ComputedFields: never;
        Insert: {
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name: string;
          events?: Json | null;
          id?: string;
          recorded_at?: string;
          screenshot_url: string;
          session_date?: string;
          window_title?: string | null;
        };
        Update: {
          app_name?: string | null;
          created_at?: string;
          device?: string | null;
          employee_name?: string;
          events?: Json | null;
          id?: string;
          recorded_at?: string;
          screenshot_url?: string;
          session_date?: string;
          window_title?: string | null;
        };
        Relationships: [];
      };
      settings_audit_log: {
        Row: {
          action: string;
          created_at: string;
          entity_id: string;
          entity_name: string;
          entity_type: string;
          id: string;
          new_value: Json | null;
          old_value: Json | null;
          user_email: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          created_at?: string;
          entity_id: string;
          entity_name: string;
          entity_type: string;
          id?: string;
          new_value?: Json | null;
          old_value?: Json | null;
          user_email: string;
          user_id: string;
        };
        Update: {
          action?: string;
          created_at?: string;
          entity_id?: string;
          entity_name?: string;
          entity_type?: string;
          id?: string;
          new_value?: Json | null;
          old_value?: Json | null;
          user_email?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      siem_connectors: {
        Row: {
          company_id: string | null;
          config: NonNullable<Json>;
          connector_type: Database["public"]["Enums"]["siem_connector_type"];
          consecutive_failures: number;
          created_at: string;
          created_by: string | null;
          description: string | null;
          encrypted_credentials: string | null;
          endpoint: string;
          event_filters: Database["public"]["Enums"]["siem_event_type"][];
          id: string;
          is_active: boolean;
          last_error: string | null;
          last_error_at: string | null;
          last_success_at: string | null;
          min_severity: string;
          name: string;
          paused_until: string | null;
          timeout_ms: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          config?: NonNullable<Json>;
          connector_type: Database["public"]["Enums"]["siem_connector_type"];
          consecutive_failures?: number;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          encrypted_credentials?: string | null;
          endpoint: string;
          event_filters?: Database["public"]["Enums"]["siem_event_type"][];
          id?: string;
          is_active?: boolean;
          last_error?: string | null;
          last_error_at?: string | null;
          last_success_at?: string | null;
          min_severity?: string;
          name: string;
          paused_until?: string | null;
          timeout_ms?: number;
          updated_at?: string;
        };
        Update: {
          company_id?: string | null;
          config?: NonNullable<Json>;
          connector_type?: Database["public"]["Enums"]["siem_connector_type"];
          consecutive_failures?: number;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          encrypted_credentials?: string | null;
          endpoint?: string;
          event_filters?: Database["public"]["Enums"]["siem_event_type"][];
          id?: string;
          is_active?: boolean;
          last_error?: string | null;
          last_error_at?: string | null;
          last_success_at?: string | null;
          min_severity?: string;
          name?: string;
          paused_until?: string | null;
          timeout_ms?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "siem_connectors_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      siem_delivery_log: {
        Row: {
          company_id: string | null;
          connector_id: string;
          delivered_at: string;
          error: string | null;
          event_type: Database["public"]["Enums"]["siem_event_type"] | null;
          http_code: number | null;
          id: string;
          latency_ms: number | null;
          outbox_id: string | null;
          response_excerpt: string | null;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          connector_id: string;
          delivered_at?: string;
          error?: string | null;
          event_type?: Database["public"]["Enums"]["siem_event_type"] | null;
          http_code?: number | null;
          id?: string;
          latency_ms?: number | null;
          outbox_id?: string | null;
          response_excerpt?: string | null;
          status: string;
        };
        Update: {
          company_id?: string | null;
          connector_id?: string;
          delivered_at?: string;
          error?: string | null;
          event_type?: Database["public"]["Enums"]["siem_event_type"] | null;
          http_code?: number | null;
          id?: string;
          latency_ms?: number | null;
          outbox_id?: string | null;
          response_excerpt?: string | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "siem_delivery_log_connector_id_fkey";
            columns: ["connector_id"];
            isOneToOne: false;
            referencedRelation: "siem_connectors";
            referencedColumns: ["id"];
          },
        ];
      };
      siem_event_outbox: {
        Row: {
          attempts: number;
          company_id: string | null;
          connector_id: string;
          enqueued_at: string;
          event_type: Database["public"]["Enums"]["siem_event_type"];
          id: string;
          last_error: string | null;
          next_retry_at: string;
          payload: NonNullable<Json>;
          sent_at: string | null;
          source_id: string | null;
          source_table: string | null;
          status: Database["public"]["Enums"]["siem_outbox_status"];
        };
        ComputedFields: never;
        Insert: {
          attempts?: number;
          company_id?: string | null;
          connector_id: string;
          enqueued_at?: string;
          event_type: Database["public"]["Enums"]["siem_event_type"];
          id?: string;
          last_error?: string | null;
          next_retry_at?: string;
          payload: NonNullable<Json>;
          sent_at?: string | null;
          source_id?: string | null;
          source_table?: string | null;
          status?: Database["public"]["Enums"]["siem_outbox_status"];
        };
        Update: {
          attempts?: number;
          company_id?: string | null;
          connector_id?: string;
          enqueued_at?: string;
          event_type?: Database["public"]["Enums"]["siem_event_type"];
          id?: string;
          last_error?: string | null;
          next_retry_at?: string;
          payload?: NonNullable<Json>;
          sent_at?: string | null;
          source_id?: string | null;
          source_table?: string | null;
          status?: Database["public"]["Enums"]["siem_outbox_status"];
        };
        Relationships: [
          {
            foreignKeyName: "siem_event_outbox_connector_id_fkey";
            columns: ["connector_id"];
            isOneToOne: false;
            referencedRelation: "siem_connectors";
            referencedColumns: ["id"];
          },
        ];
      };
      slack_delivery_events: {
        Row: {
          attempts: number;
          company_id: string | null;
          created_at: string;
          duration_ms: number | null;
          error_message: string | null;
          event_type: string;
          id: string;
          integration_id: string | null;
          severity: string | null;
          status_code: number | null;
          success: boolean;
        };
        ComputedFields: never;
        Insert: {
          attempts?: number;
          company_id?: string | null;
          created_at?: string;
          duration_ms?: number | null;
          error_message?: string | null;
          event_type: string;
          id?: string;
          integration_id?: string | null;
          severity?: string | null;
          status_code?: number | null;
          success: boolean;
        };
        Update: {
          attempts?: number;
          company_id?: string | null;
          created_at?: string;
          duration_ms?: number | null;
          error_message?: string | null;
          event_type?: string;
          id?: string;
          integration_id?: string | null;
          severity?: string | null;
          status_code?: number | null;
          success?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "slack_delivery_events_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "slack_delivery_events_integration_id_fkey";
            columns: ["integration_id"];
            isOneToOne: false;
            referencedRelation: "slack_integrations";
            referencedColumns: ["id"];
          },
        ];
      };
      slack_integrations: {
        Row: {
          auto_pause_reason: string | null;
          auto_pause_threshold: number;
          auto_paused_at: string | null;
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          event_types: string[];
          failure_count: number;
          id: string;
          is_active: boolean;
          last_error: string | null;
          last_error_at: string | null;
          last_success_at: string | null;
          min_severity: string;
          name: string;
          updated_at: string;
          webhook_url: string;
        };
        ComputedFields: never;
        Insert: {
          auto_pause_reason?: string | null;
          auto_pause_threshold?: number;
          auto_paused_at?: string | null;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          event_types?: string[];
          failure_count?: number;
          id?: string;
          is_active?: boolean;
          last_error?: string | null;
          last_error_at?: string | null;
          last_success_at?: string | null;
          min_severity?: string;
          name: string;
          updated_at?: string;
          webhook_url: string;
        };
        Update: {
          auto_pause_reason?: string | null;
          auto_pause_threshold?: number;
          auto_paused_at?: string | null;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          event_types?: string[];
          failure_count?: number;
          id?: string;
          is_active?: boolean;
          last_error?: string | null;
          last_error_at?: string | null;
          last_success_at?: string | null;
          min_severity?: string;
          name?: string;
          updated_at?: string;
          webhook_url?: string;
        };
        Relationships: [
          {
            foreignKeyName: "slack_integrations_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      slack_notification_dlq: {
        Row: {
          attempts: number;
          created_at: string;
          event_type: string;
          fields: NonNullable<Json>;
          id: string;
          integration_id: string | null;
          last_error: string;
          last_status: number | null;
          message: string;
          permanent: boolean;
          replay_success: boolean | null;
          replayed_at: string | null;
          replayed_by: string | null;
          severity: string;
          title: string;
          url: string | null;
        };
        ComputedFields: never;
        Insert: {
          attempts?: number;
          created_at?: string;
          event_type: string;
          fields?: NonNullable<Json>;
          id?: string;
          integration_id?: string | null;
          last_error: string;
          last_status?: number | null;
          message: string;
          permanent?: boolean;
          replay_success?: boolean | null;
          replayed_at?: string | null;
          replayed_by?: string | null;
          severity: string;
          title: string;
          url?: string | null;
        };
        Update: {
          attempts?: number;
          created_at?: string;
          event_type?: string;
          fields?: NonNullable<Json>;
          id?: string;
          integration_id?: string | null;
          last_error?: string;
          last_status?: number | null;
          message?: string;
          permanent?: boolean;
          replay_success?: boolean | null;
          replayed_at?: string | null;
          replayed_by?: string | null;
          severity?: string;
          title?: string;
          url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "slack_notification_dlq_integration_id_fkey";
            columns: ["integration_id"];
            isOneToOne: false;
            referencedRelation: "slack_integrations";
            referencedColumns: ["id"];
          },
        ];
      };
      sso_group_role_mappings: {
        Row: {
          app_role: Database["public"]["Enums"]["app_role"];
          company_id: string;
          company_role: string | null;
          created_at: string;
          id: string;
          idp_group: string;
          provider_id: string;
        };
        ComputedFields: never;
        Insert: {
          app_role?: Database["public"]["Enums"]["app_role"];
          company_id: string;
          company_role?: string | null;
          created_at?: string;
          id?: string;
          idp_group: string;
          provider_id: string;
        };
        Update: {
          app_role?: Database["public"]["Enums"]["app_role"];
          company_id?: string;
          company_role?: string | null;
          created_at?: string;
          id?: string;
          idp_group?: string;
          provider_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sso_group_role_mappings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sso_group_role_mappings_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "sso_identity_providers";
            referencedColumns: ["id"];
          },
        ];
      };
      sso_identity_providers: {
        Row: {
          acs_url: string | null;
          attribute_mapping: NonNullable<Json>;
          auto_provision: boolean;
          client_id: string | null;
          client_secret_ref: string | null;
          company_id: string;
          created_at: string;
          created_by: string | null;
          default_company_role: string | null;
          default_role: string;
          domains: string[];
          entity_id: string | null;
          id: string;
          idp_certificate: string | null;
          idp_metadata_url: string | null;
          idp_metadata_xml: string | null;
          is_active: boolean;
          issuer_url: string | null;
          name: string;
          protocol: string;
          scopes: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          acs_url?: string | null;
          attribute_mapping?: NonNullable<Json>;
          auto_provision?: boolean;
          client_id?: string | null;
          client_secret_ref?: string | null;
          company_id: string;
          created_at?: string;
          created_by?: string | null;
          default_company_role?: string | null;
          default_role?: string;
          domains?: string[];
          entity_id?: string | null;
          id?: string;
          idp_certificate?: string | null;
          idp_metadata_url?: string | null;
          idp_metadata_xml?: string | null;
          is_active?: boolean;
          issuer_url?: string | null;
          name: string;
          protocol: string;
          scopes?: string;
          updated_at?: string;
        };
        Update: {
          acs_url?: string | null;
          attribute_mapping?: NonNullable<Json>;
          auto_provision?: boolean;
          client_id?: string | null;
          client_secret_ref?: string | null;
          company_id?: string;
          created_at?: string;
          created_by?: string | null;
          default_company_role?: string | null;
          default_role?: string;
          domains?: string[];
          entity_id?: string | null;
          id?: string;
          idp_certificate?: string | null;
          idp_metadata_url?: string | null;
          idp_metadata_xml?: string | null;
          is_active?: boolean;
          issuer_url?: string | null;
          name?: string;
          protocol?: string;
          scopes?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sso_identity_providers_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      sso_provider_domains: {
        Row: {
          company_id: string;
          created_at: string;
          domain: string;
          provider_id: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          created_at?: string;
          domain: string;
          provider_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          domain?: string;
          provider_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sso_provider_domains_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sso_provider_domains_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "sso_identity_providers";
            referencedColumns: ["id"];
          },
        ];
      };
      station_block_logs: {
        Row: {
          block_type: string;
          blocked_at: string;
          device: string | null;
          employee_name: string;
          id: string;
          reason: string | null;
          unblocked_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          block_type: string;
          blocked_at?: string;
          device?: string | null;
          employee_name: string;
          id?: string;
          reason?: string | null;
          unblocked_at?: string | null;
        };
        Update: {
          block_type?: string;
          blocked_at?: string;
          device?: string | null;
          employee_name?: string;
          id?: string;
          reason?: string | null;
          unblocked_at?: string | null;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean;
          company_id: string | null;
          created_at: string;
          current_period_end: string;
          current_period_start: string;
          features: string[];
          id: string;
          plan: string;
          status: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          cancel_at_period_end?: boolean;
          company_id?: string | null;
          created_at?: string;
          current_period_end?: string;
          current_period_start?: string;
          features?: string[];
          id?: string;
          plan?: string;
          status?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          cancel_at_period_end?: boolean;
          company_id?: string | null;
          created_at?: string;
          current_period_end?: string;
          current_period_start?: string;
          features?: string[];
          id?: string;
          plan?: string;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subscriptions_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      sync_logs: {
        Row: {
          created_at: string;
          data: Json | null;
          employee_id: string | null;
          error_message: string | null;
          id: string;
          source: string | null;
          status: string;
          synced_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          data?: Json | null;
          employee_id?: string | null;
          error_message?: string | null;
          id?: string;
          source?: string | null;
          status?: string;
          synced_at?: string;
        };
        Update: {
          created_at?: string;
          data?: Json | null;
          employee_id?: string | null;
          error_message?: string | null;
          id?: string;
          source?: string | null;
          status?: string;
          synced_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sync_logs_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      tasks: {
        Row: {
          assigned_to: string | null;
          completed_at: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          due_date: string | null;
          estimated_hours: number | null;
          id: string;
          name: string;
          priority: string;
          project_id: string;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          assigned_to?: string | null;
          completed_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          due_date?: string | null;
          estimated_hours?: number | null;
          id?: string;
          name: string;
          priority?: string;
          project_id: string;
          status?: string;
          updated_at?: string;
        };
        Update: {
          assigned_to?: string | null;
          completed_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          due_date?: string | null;
          estimated_hours?: number | null;
          id?: string;
          name?: string;
          priority?: string;
          project_id?: string;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tasks_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      team_members: {
        Row: {
          employee_name: string;
          id: string;
          joined_at: string;
          role: string | null;
          team_id: string;
        };
        ComputedFields: never;
        Insert: {
          employee_name: string;
          id?: string;
          joined_at?: string;
          role?: string | null;
          team_id: string;
        };
        Update: {
          employee_name?: string;
          id?: string;
          joined_at?: string;
          role?: string | null;
          team_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      teams: {
        Row: {
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          id: string;
          leader_id: string | null;
          leader_name: string | null;
          name: string;
          parent_team_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          leader_id?: string | null;
          leader_name?: string | null;
          name: string;
          parent_team_id?: string | null;
          updated_at?: string;
        };
        Update: {
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          leader_id?: string | null;
          leader_name?: string | null;
          name?: string;
          parent_team_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "teams_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "teams_parent_team_id_fkey";
            columns: ["parent_team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      threat_intel_settings: {
        Row: {
          atualizado_em: string;
          atualizado_por: string | null;
          collection_alias: string | null;
          collection_descricao: string | null;
          collection_id: string;
          compartilhamento_ativo: boolean;
          company_id: string;
          dias_padrao: number;
        };
        ComputedFields: never;
        Insert: {
          atualizado_em?: string;
          atualizado_por?: string | null;
          collection_alias?: string | null;
          collection_descricao?: string | null;
          collection_id: string;
          compartilhamento_ativo?: boolean;
          company_id: string;
          dias_padrao?: number;
        };
        Update: {
          atualizado_em?: string;
          atualizado_por?: string | null;
          collection_alias?: string | null;
          collection_descricao?: string | null;
          collection_id?: string;
          compartilhamento_ativo?: boolean;
          company_id?: string;
          dias_padrao?: number;
        };
        Relationships: [
          {
            foreignKeyName: "threat_intel_settings_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: true;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      time_entries: {
        Row: {
          break_minutes: number | null;
          clock_in: string;
          clock_out: string | null;
          created_at: string;
          created_by: string | null;
          duration_minutes: number | null;
          employee_id: string;
          id: string;
          is_manual: boolean | null;
          notes: string | null;
          project_id: string | null;
          status: string;
          task_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          break_minutes?: number | null;
          clock_in?: string;
          clock_out?: string | null;
          created_at?: string;
          created_by?: string | null;
          duration_minutes?: number | null;
          employee_id: string;
          id?: string;
          is_manual?: boolean | null;
          notes?: string | null;
          project_id?: string | null;
          status?: string;
          task_id?: string | null;
          updated_at?: string;
        };
        Update: {
          break_minutes?: number | null;
          clock_in?: string;
          clock_out?: string | null;
          created_at?: string;
          created_by?: string | null;
          duration_minutes?: number | null;
          employee_id?: string;
          id?: string;
          is_manual?: boolean | null;
          notes?: string | null;
          project_id?: string | null;
          status?: string;
          task_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "time_entries_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "time_entries_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "time_entries_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      timesheets: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          break_hours: number | null;
          created_at: string;
          employee_id: string;
          id: string;
          notes: string | null;
          overtime_hours: number | null;
          period_end: string;
          period_start: string;
          period_type: string;
          regular_hours: number | null;
          status: string;
          total_hours: number | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          break_hours?: number | null;
          created_at?: string;
          employee_id: string;
          id?: string;
          notes?: string | null;
          overtime_hours?: number | null;
          period_end: string;
          period_start: string;
          period_type?: string;
          regular_hours?: number | null;
          status?: string;
          total_hours?: number | null;
          updated_at?: string;
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          break_hours?: number | null;
          created_at?: string;
          employee_id?: string;
          id?: string;
          notes?: string | null;
          overtime_hours?: number | null;
          period_end?: string;
          period_start?: string;
          period_type?: string;
          regular_hours?: number | null;
          status?: string;
          total_hours?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "timesheets_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      user_companies: {
        Row: {
          company_id: string;
          created_at: string;
          id: string;
          role: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          company_id: string;
          created_at?: string;
          id?: string;
          role?: string | null;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          id?: string;
          role?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_companies_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      user_known_devices: {
        Row: {
          browser_name: string | null;
          created_at: string;
          device_fingerprint: string;
          device_type: string | null;
          first_seen_at: string;
          id: string;
          ip_address: string | null;
          is_trusted: boolean | null;
          last_seen_at: string;
          location: string | null;
          os_name: string | null;
          user_agent: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          browser_name?: string | null;
          created_at?: string;
          device_fingerprint: string;
          device_type?: string | null;
          first_seen_at?: string;
          id?: string;
          ip_address?: string | null;
          is_trusted?: boolean | null;
          last_seen_at?: string;
          location?: string | null;
          os_name?: string | null;
          user_agent?: string | null;
          user_id: string;
        };
        Update: {
          browser_name?: string | null;
          created_at?: string;
          device_fingerprint?: string;
          device_type?: string | null;
          first_seen_at?: string;
          id?: string;
          ip_address?: string | null;
          is_trusted?: boolean | null;
          last_seen_at?: string;
          location?: string | null;
          os_name?: string | null;
          user_agent?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      user_risk_scores: {
        Row: {
          alert_triggered: boolean;
          calculated_at: string;
          company_id: string | null;
          created_at: string;
          employee_id: string;
          factors: NonNullable<Json>;
          hst_score: number | null;
          id: string;
          level: string;
          mitre_techniques: string[] | null;
          period: string;
          score: number;
          shadow_mode: boolean;
          z_score_max: number | null;
        };
        ComputedFields: never;
        Insert: {
          alert_triggered?: boolean;
          calculated_at?: string;
          company_id?: string | null;
          created_at?: string;
          employee_id: string;
          factors?: NonNullable<Json>;
          hst_score?: number | null;
          id?: string;
          level?: string;
          mitre_techniques?: string[] | null;
          period?: string;
          score?: number;
          shadow_mode?: boolean;
          z_score_max?: number | null;
        };
        Update: {
          alert_triggered?: boolean;
          calculated_at?: string;
          company_id?: string | null;
          created_at?: string;
          employee_id?: string;
          factors?: NonNullable<Json>;
          hst_score?: number | null;
          id?: string;
          level?: string;
          mitre_techniques?: string[] | null;
          period?: string;
          score?: number;
          shadow_mode?: boolean;
          z_score_max?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "user_risk_scores_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_risk_scores_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      user_sessions: {
        Row: {
          browser: string | null;
          created_at: string;
          device: string | null;
          id: string;
          ip_address: string | null;
          last_activity: string;
          location: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          browser?: string | null;
          created_at?: string;
          device?: string | null;
          id?: string;
          ip_address?: string | null;
          last_activity?: string;
          location?: string | null;
          user_id?: string;
        };
        Update: {
          browser?: string | null;
          created_at?: string;
          device?: string | null;
          id?: string;
          ip_address?: string | null;
          last_activity?: string;
          location?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      violation_actions: {
        Row: {
          action_type: string;
          created_at: string;
          id: string;
          new_status: string | null;
          notes: string | null;
          previous_status: string | null;
          user_id: string;
          violation_id: string;
        };
        ComputedFields: never;
        Insert: {
          action_type: string;
          created_at?: string;
          id?: string;
          new_status?: string | null;
          notes?: string | null;
          previous_status?: string | null;
          user_id: string;
          violation_id: string;
        };
        Update: {
          action_type?: string;
          created_at?: string;
          id?: string;
          new_status?: string | null;
          notes?: string | null;
          previous_status?: string | null;
          user_id?: string;
          violation_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "violation_actions_violation_id_fkey";
            columns: ["violation_id"];
            isOneToOne: false;
            referencedRelation: "security_violations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "violation_actions_violation_id_fkey";
            columns: ["violation_id"];
            isOneToOne: false;
            referencedRelation: "violations";
            referencedColumns: ["id"];
          },
        ];
      };
      violation_comments: {
        Row: {
          attachments: Json | null;
          comment_type: string;
          content: string;
          created_at: string;
          edited_at: string | null;
          id: string;
          is_edited: boolean;
          is_internal: boolean;
          mentions: string[] | null;
          updated_at: string;
          user_id: string;
          violation_id: string;
        };
        ComputedFields: never;
        Insert: {
          attachments?: Json | null;
          comment_type?: string;
          content: string;
          created_at?: string;
          edited_at?: string | null;
          id?: string;
          is_edited?: boolean;
          is_internal?: boolean;
          mentions?: string[] | null;
          updated_at?: string;
          user_id: string;
          violation_id: string;
        };
        Update: {
          attachments?: Json | null;
          comment_type?: string;
          content?: string;
          created_at?: string;
          edited_at?: string | null;
          id?: string;
          is_edited?: boolean;
          is_internal?: boolean;
          mentions?: string[] | null;
          updated_at?: string;
          user_id?: string;
          violation_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "violation_comments_violation_id_fkey";
            columns: ["violation_id"];
            isOneToOne: false;
            referencedRelation: "security_violations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "violation_comments_violation_id_fkey";
            columns: ["violation_id"];
            isOneToOne: false;
            referencedRelation: "violations";
            referencedColumns: ["id"];
          },
        ];
      };
      violation_disputes: {
        Row: {
          category: string;
          company_id: string;
          created_at: string;
          employee_name: string;
          evidence_urls: string[] | null;
          id: string;
          reason: string;
          resolution_notes: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          signature_sha256: string | null;
          status: string;
          submitted_by: string | null;
          submitter_device: string | null;
          submitter_ip: string | null;
          submitter_type: string;
          updated_at: string;
          violation_id: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          company_id: string;
          created_at?: string;
          employee_name: string;
          evidence_urls?: string[] | null;
          id?: string;
          reason: string;
          resolution_notes?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          signature_sha256?: string | null;
          status?: string;
          submitted_by?: string | null;
          submitter_device?: string | null;
          submitter_ip?: string | null;
          submitter_type?: string;
          updated_at?: string;
          violation_id: string;
        };
        Update: {
          category?: string;
          company_id?: string;
          created_at?: string;
          employee_name?: string;
          evidence_urls?: string[] | null;
          id?: string;
          reason?: string;
          resolution_notes?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          signature_sha256?: string | null;
          status?: string;
          submitted_by?: string | null;
          submitter_device?: string | null;
          submitter_ip?: string | null;
          submitter_type?: string;
          updated_at?: string;
          violation_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "violation_disputes_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "violation_disputes_violation_id_fkey";
            columns: ["violation_id"];
            isOneToOne: false;
            referencedRelation: "security_violations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "violation_disputes_violation_id_fkey";
            columns: ["violation_id"];
            isOneToOne: false;
            referencedRelation: "violations";
            referencedColumns: ["id"];
          },
        ];
      };
      violation_rules: {
        Row: {
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          id: string;
          is_active: boolean;
          notify_admin: boolean;
          notify_employee: boolean;
          rule_type: Database["public"]["Enums"]["violation_rule_type"];
          rule_value: string;
          severity: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          notify_admin?: boolean;
          notify_employee?: boolean;
          rule_type: Database["public"]["Enums"]["violation_rule_type"];
          rule_value: string;
          severity?: string;
          updated_at?: string;
        };
        Update: {
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          notify_admin?: boolean;
          notify_employee?: boolean;
          rule_type?: Database["public"]["Enums"]["violation_rule_type"];
          rule_value?: string;
          severity?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "violation_rules_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      webauthn_challenges: {
        Row: {
          challenge: string;
          created_at: string;
          expires_at: string;
          id: string;
          type: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          challenge: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          type: string;
          user_id?: string | null;
        };
        Update: {
          challenge?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          type?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      webauthn_credentials: {
        Row: {
          counter: number;
          created_at: string;
          credential_id: string;
          device_type: string | null;
          friendly_name: string | null;
          id: string;
          last_used_at: string | null;
          public_key: string;
          transports: string[] | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          counter?: number;
          created_at?: string;
          credential_id: string;
          device_type?: string | null;
          friendly_name?: string | null;
          id?: string;
          last_used_at?: string | null;
          public_key: string;
          transports?: string[] | null;
          user_id: string;
        };
        Update: {
          counter?: number;
          created_at?: string;
          credential_id?: string;
          device_type?: string | null;
          friendly_name?: string | null;
          id?: string;
          last_used_at?: string | null;
          public_key?: string;
          transports?: string[] | null;
          user_id?: string;
        };
        Relationships: [];
      };
      webhook_logs: {
        Row: {
          attempt_number: number;
          created_at: string;
          duration_ms: number | null;
          error_message: string | null;
          event_type: string;
          id: string;
          payload: NonNullable<Json>;
          response_body: string | null;
          response_code: number | null;
          status: string;
          webhook_id: string;
        };
        ComputedFields: never;
        Insert: {
          attempt_number?: number;
          created_at?: string;
          duration_ms?: number | null;
          error_message?: string | null;
          event_type: string;
          id?: string;
          payload: NonNullable<Json>;
          response_body?: string | null;
          response_code?: number | null;
          status?: string;
          webhook_id: string;
        };
        Update: {
          attempt_number?: number;
          created_at?: string;
          duration_ms?: number | null;
          error_message?: string | null;
          event_type?: string;
          id?: string;
          payload?: NonNullable<Json>;
          response_body?: string | null;
          response_code?: number | null;
          status?: string;
          webhook_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "webhook_logs_webhook_id_fkey";
            columns: ["webhook_id"];
            isOneToOne: false;
            referencedRelation: "webhooks";
            referencedColumns: ["id"];
          },
        ];
      };
      webhooks: {
        Row: {
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          events: string[];
          headers: Json | null;
          id: string;
          is_active: boolean;
          last_response_code: number | null;
          last_status: string | null;
          last_triggered_at: string | null;
          name: string;
          retry_count: number;
          secret: string | null;
          timeout_seconds: number;
          updated_at: string;
          url: string;
        };
        ComputedFields: never;
        Insert: {
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          events?: string[];
          headers?: Json | null;
          id?: string;
          is_active?: boolean;
          last_response_code?: number | null;
          last_status?: string | null;
          last_triggered_at?: string | null;
          name: string;
          retry_count?: number;
          secret?: string | null;
          timeout_seconds?: number;
          updated_at?: string;
          url: string;
        };
        Update: {
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          events?: string[];
          headers?: Json | null;
          id?: string;
          is_active?: boolean;
          last_response_code?: number | null;
          last_status?: string | null;
          last_triggered_at?: string | null;
          name?: string;
          retry_count?: number;
          secret?: string | null;
          timeout_seconds?: number;
          updated_at?: string;
          url?: string;
        };
        Relationships: [
          {
            foreignKeyName: "webhooks_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      whatsapp_config: {
        Row: {
          access_token: string | null;
          business_account_id: string | null;
          created_at: string;
          evolution_api_url: string | null;
          evolution_instance_name: string;
          evolution_instance_token: string | null;
          id: string;
          is_active: boolean;
          phone_number_id: string | null;
          provider: string;
          updated_at: string;
          webhook_verify_token: string | null;
        };
        ComputedFields: never;
        Insert: {
          access_token?: string | null;
          business_account_id?: string | null;
          created_at?: string;
          evolution_api_url?: string | null;
          evolution_instance_name?: string;
          evolution_instance_token?: string | null;
          id?: string;
          is_active?: boolean;
          phone_number_id?: string | null;
          provider?: string;
          updated_at?: string;
          webhook_verify_token?: string | null;
        };
        Update: {
          access_token?: string | null;
          business_account_id?: string | null;
          created_at?: string;
          evolution_api_url?: string | null;
          evolution_instance_name?: string;
          evolution_instance_token?: string | null;
          id?: string;
          is_active?: boolean;
          phone_number_id?: string | null;
          provider?: string;
          updated_at?: string;
          webhook_verify_token?: string | null;
        };
        Relationships: [];
      };
      whatsapp_message_logs: {
        Row: {
          created_at: string;
          error_message: string | null;
          id: string;
          message_content: string;
          message_type: string;
          recipient_number: string;
          status: string;
          violation_id: string | null;
          whatsapp_message_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          error_message?: string | null;
          id?: string;
          message_content: string;
          message_type?: string;
          recipient_number: string;
          status?: string;
          violation_id?: string | null;
          whatsapp_message_id?: string | null;
        };
        Update: {
          created_at?: string;
          error_message?: string | null;
          id?: string;
          message_content?: string;
          message_type?: string;
          recipient_number?: string;
          status?: string;
          violation_id?: string | null;
          whatsapp_message_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "whatsapp_message_logs_violation_id_fkey";
            columns: ["violation_id"];
            isOneToOne: false;
            referencedRelation: "security_violations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "whatsapp_message_logs_violation_id_fkey";
            columns: ["violation_id"];
            isOneToOne: false;
            referencedRelation: "violations";
            referencedColumns: ["id"];
          },
        ];
      };
      whatsapp_notification_settings: {
        Row: {
          created_at: string;
          created_by: string | null;
          enabled: boolean;
          id: string;
          notify_critical: boolean;
          notify_high: boolean;
          notify_low: boolean;
          notify_medium: boolean;
          phone_number_id: string | null;
          recipient_numbers: string[] | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          enabled?: boolean;
          id?: string;
          notify_critical?: boolean;
          notify_high?: boolean;
          notify_low?: boolean;
          notify_medium?: boolean;
          phone_number_id?: string | null;
          recipient_numbers?: string[] | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          enabled?: boolean;
          id?: string;
          notify_critical?: boolean;
          notify_high?: boolean;
          notify_low?: boolean;
          notify_medium?: boolean;
          phone_number_id?: string | null;
          recipient_numbers?: string[] | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      whatsapp_templates: {
        Row: {
          body: string | null;
          category: string | null;
          created_at: string;
          id: string;
          language: string;
          name: string;
          status: string;
          template_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          body?: string | null;
          category?: string | null;
          created_at?: string;
          id?: string;
          language?: string;
          name: string;
          status?: string;
          template_id: string;
          updated_at?: string;
        };
        Update: {
          body?: string | null;
          category?: string | null;
          created_at?: string;
          id?: string;
          language?: string;
          name?: string;
          status?: string;
          template_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      whitelisted_ips: {
        Row: {
          allowed_endpoints: string[] | null;
          bypass_auth: boolean;
          bypass_rate_limit: boolean;
          created_at: string;
          created_by: string | null;
          description: string | null;
          expires_at: string | null;
          id: string;
          ip_address: string;
          is_active: boolean;
        };
        ComputedFields: never;
        Insert: {
          allowed_endpoints?: string[] | null;
          bypass_auth?: boolean;
          bypass_rate_limit?: boolean;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          expires_at?: string | null;
          id?: string;
          ip_address: string;
          is_active?: boolean;
        };
        Update: {
          allowed_endpoints?: string[] | null;
          bypass_auth?: boolean;
          bypass_rate_limit?: boolean;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          expires_at?: string | null;
          id?: string;
          ip_address?: string;
          is_active?: boolean;
        };
        Relationships: [];
      };
      work_schedules: {
        Row: {
          allow_overtime: boolean;
          auto_block_enabled: boolean;
          company_id: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          end_time: string;
          grace_period_minutes: number;
          id: string;
          lunch_end: string | null;
          lunch_start: string | null;
          name: string;
          start_time: string;
          updated_at: string;
          work_days: number[];
        };
        ComputedFields: never;
        Insert: {
          allow_overtime?: boolean;
          auto_block_enabled?: boolean;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          end_time?: string;
          grace_period_minutes?: number;
          id?: string;
          lunch_end?: string | null;
          lunch_start?: string | null;
          name: string;
          start_time?: string;
          updated_at?: string;
          work_days?: number[];
        };
        Update: {
          allow_overtime?: boolean;
          auto_block_enabled?: boolean;
          company_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          end_time?: string;
          grace_period_minutes?: number;
          id?: string;
          lunch_end?: string | null;
          lunch_start?: string | null;
          name?: string;
          start_time?: string;
          updated_at?: string;
          work_days?: number[];
        };
        Relationships: [
          {
            foreignKeyName: "work_schedules_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      activities: {
        Row: {
          activity_type: string | null;
          created_at: string | null;
          description: string | null;
          employee_id: string | null;
          entity_id: string | null;
          entity_type: string | null;
          id: string | null;
          productivity_score: number | null;
        };
        ComputedFields: never;
        Insert: {
          activity_type?: string | null;
          created_at?: string | null;
          description?: string | null;
          employee_id?: string | null;
          entity_id?: string | null;
          entity_type?: string | null;
          id?: string | null;
          productivity_score?: never;
        };
        Update: {
          activity_type?: string | null;
          created_at?: string | null;
          description?: string | null;
          employee_id?: string | null;
          entity_id?: string | null;
          entity_type?: string | null;
          id?: string | null;
          productivity_score?: never;
        };
        Relationships: [];
      };
      all_click_logs: {
        Row: {
          app_name: string | null;
          click_type: string | null;
          created_at: string | null;
          device: string | null;
          employee_name: string | null;
          id: string | null;
          recorded_at: string | null;
          target_element: string | null;
          url: string | null;
          window_title: string | null;
          x_position: number | null;
          y_position: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      all_keystroke_logs: {
        Row: {
          active_time_seconds: number | null;
          app_name: string | null;
          created_at: string | null;
          device: string | null;
          employee_name: string | null;
          id: string | null;
          idle_time_seconds: number | null;
          keystrokes_count: number | null;
          recorded_at: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      all_mobile_activity_logs: {
        Row: {
          activity_type: string | null;
          app_name: string | null;
          created_at: string | null;
          device_id: string | null;
          duration_seconds: number | null;
          employee_name: string | null;
          id: string | null;
          latitude: number | null;
          longitude: number | null;
          metadata: Json | null;
          recorded_at: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      all_productivity_logs: {
        Row: {
          apps_used: Json | null;
          created_at: string | null;
          device: string | null;
          employee_name: string | null;
          id: string | null;
          neutral_time_seconds: number | null;
          productive_time_seconds: number | null;
          recorded_date: string | null;
          unproductive_time_seconds: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      slack_webhook_mttr: {
        Row: {
          integration_id: string | null;
          integration_name: string | null;
          mttr_avg_seconds: number | null;
          mttr_max_seconds: number | null;
          mttr_p50_seconds: number | null;
          mttr_p95_seconds: number | null;
          recovery_events: number | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "slack_notification_dlq_integration_id_fkey";
            columns: ["integration_id"];
            isOneToOne: false;
            referencedRelation: "slack_integrations";
            referencedColumns: ["id"];
          },
        ];
      };
      violations: {
        Row: {
          assigned_to: string | null;
          company_id: string | null;
          created_at: string | null;
          description: string | null;
          device: string | null;
          dispute_status: string | null;
          employee_ack_device: string | null;
          employee_ack_ip: string | null;
          employee_ack_reason: string | null;
          employee_ack_signature: string | null;
          employee_acknowledged_at: string | null;
          employee_name: string | null;
          employee_notified_at: string | null;
          id: string | null;
          ip_address: string | null;
          location: string | null;
          notified_admin: boolean | null;
          notified_employee: boolean | null;
          policy_name: string | null;
          read: boolean | null;
          resolution_notes: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          screenshot_url: string | null;
          severity: string | null;
          status: string | null;
          violation_type: string | null;
        };
        ComputedFields: never;
        Insert: {
          assigned_to?: string | null;
          company_id?: string | null;
          created_at?: string | null;
          description?: string | null;
          device?: string | null;
          dispute_status?: string | null;
          employee_ack_device?: string | null;
          employee_ack_ip?: string | null;
          employee_ack_reason?: string | null;
          employee_ack_signature?: string | null;
          employee_acknowledged_at?: string | null;
          employee_name?: string | null;
          employee_notified_at?: string | null;
          id?: string | null;
          ip_address?: string | null;
          location?: string | null;
          notified_admin?: boolean | null;
          notified_employee?: boolean | null;
          policy_name?: string | null;
          read?: boolean | null;
          resolution_notes?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          screenshot_url?: string | null;
          severity?: string | null;
          status?: string | null;
          violation_type?: string | null;
        };
        Update: {
          assigned_to?: string | null;
          company_id?: string | null;
          created_at?: string | null;
          description?: string | null;
          device?: string | null;
          dispute_status?: string | null;
          employee_ack_device?: string | null;
          employee_ack_ip?: string | null;
          employee_ack_reason?: string | null;
          employee_ack_signature?: string | null;
          employee_acknowledged_at?: string | null;
          employee_name?: string | null;
          employee_notified_at?: string | null;
          id?: string | null;
          ip_address?: string | null;
          location?: string | null;
          notified_admin?: boolean | null;
          notified_employee?: boolean | null;
          policy_name?: string | null;
          read?: boolean | null;
          resolution_notes?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          screenshot_url?: string | null;
          severity?: string | null;
          status?: string | null;
          violation_type?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "security_violations_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      collaboration_network: {
        Args: { p_ate?: string; p_company_id: string; p_de?: string };
        Returns: {
          canais: number;
          eventos: number;
          minutos: number;
          pessoa_a: string;
          pessoa_b: string;
          provedores: string[];
          ultima_interacao: string;
        }[];
      };
      collaboration_people: {
        Args: { p_ate?: string; p_company_id: string; p_de?: string };
        Returns: {
          eventos: number;
          minutos: number;
          minutos_fora_expediente: number;
          pares: number;
          pct_fora_expediente: number;
          pessoa: string;
          primeira: string;
          provedores: string[];
          ultima: string;
        }[];
      };
      collaboration_purge: {
        Args: { p_company_id?: string };
        Returns: {
          apagados: number;
        }[];
      };
      collaboration_sentiment: {
        Args: { p_ate?: string; p_company_id: string; p_de?: string };
        Returns: {
          cobertura: number;
          confiavel: boolean;
          eventos: number;
          eventos_periodo: number;
          media: number;
          melhor_evento: number;
          pessoa: string;
          pior_evento: number;
          tom: string;
        }[];
      };
      collaboration_sentiment_daily: {
        Args: { p_ate?: string; p_company_id: string; p_de?: string };
        Returns: {
          criticos: number;
          dia: string;
          eventos: number;
          media: number;
          tensos: number;
        }[];
      };
      collaboration_settings_for: {
        Args: { _company_id: string };
        Returns: {
          fora_do_expediente: boolean;
          min_eventos_por_par: number;
          retention_days: number;
        }[];
      };
      assert_company_access: { Args: { p_company_id: string }; Returns: string };
      audit_chain_status: {
        Args: Record<PropertyKey, never>;
        Returns: {
          primeiro_elo: number;
          problemas: number;
          redigidos: number;
          selados: number;
          sem_selo: number;
          ultimo_elo: number;
        }[];
      };
      audit_log_content: {
        Args: {
          _action: string;
          _changes: Json;
          _created_at: string;
          _description: string;
          _entity_id: string;
          _entity_name: string;
          _entity_type: string;
          _id: string;
          _ip_address: unknown;
          _module: string;
          _new_values: Json;
          _old_values: Json;
          _request_id: string;
          _severity: string;
          _user_agent: string;
          _user_email: string;
          _user_id: string;
          _user_role: string;
        };
        Returns: string;
      };
      backup_health: {
        Args: Record<PropertyKey, never>;
        Returns: {
          age_minutes: number;
          last_backup_at: string;
          last_probe_at: string;
          last_restored_ok: boolean;
          rpo_minutes: number;
          source: string;
          status: string;
          within_rpo: boolean;
        }[];
      };
      benchmark_sector_series: {
        Args: { p_ate?: string; p_company_id: string; p_de?: string };
        Returns: {
          colaboradores: number;
          dia: string;
          produtivo_pct: number;
          setor: string;
        }[];
      };
      benchmark_sectors: {
        Args: { p_ate?: string; p_company_id: string; p_de?: string };
        Returns: {
          dias_com_registro: number;
          headcount: number;
          improdutivo_seg: number;
          indice: number;
          jornada_ativa_diaria_seg: number;
          neutro_seg: number;
          produtivo_pct: number;
          produtivo_seg: number;
          setor: string;
        }[];
      };
      benchmark_settings_for: {
        Args: { _company_id: string };
        Returns: {
          janela_dias: number;
          minimo_registros: number;
        }[];
      };
      check_rate_limit: {
        Args: {
          p_endpoint: string;
          p_identifier: string;
          p_identifier_type: string;
          p_max_requests: number;
          p_window_seconds: number;
        };
        Returns: Json;
      };
      cleanup_expired_webauthn_challenges: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      cleanup_old_activity_logs: {
        Args: { p_days_to_keep?: number };
        Returns: number;
      };
      cleanup_old_edge_function_logs: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      cleanup_rate_limit_logs: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      cleanup_slack_dlq_old_items: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      company_plan: { Args: { p_company_id: string }; Returns: string };
      compute_company_finops: {
        Args: { _company_id: string; _from?: string; _to?: string };
        Returns: Json;
      };
      consume_rate_limit: {
        Args: {
          p_bucket_key: string;
          p_company_id?: string;
          p_endpoint: string;
          p_max_override?: number;
          p_window_override?: number;
        };
        Returns: {
          allowed: boolean;
          hits: number;
          max_requests: number;
          plan: string;
          remaining: number;
          reset_at: string;
          retry_after: number;
          source: string;
        }[];
      };
      create_evidence_export: {
        Args: {
          p_company_id?: string;
          p_filter_action?: string;
          p_filter_entity_id?: string;
          p_filter_module?: string;
          p_from_seq: number;
          p_reason: string;
          p_title: string;
          p_to_seq: number;
        };
        Returns: string;
      };
      create_monthly_partition: {
        Args: { p_partition_date: string; p_table_name: string };
        Returns: string;
      };
      create_scim_token: {
        Args: { _company_id: string; _expires_at?: string; _label: string };
        Returns: Json;
      };
      dr_drill_status: {
        Args: Record<PropertyKey, never>;
        Returns: {
          conformance: string;
          days_since_drill: number;
          drill_frequency_days: number;
          is_overdue: boolean;
          last_drill_at: string;
          last_drill_kind: string;
          last_drill_passed: boolean;
          last_rpo_minutes: number;
          last_rto_minutes: number;
          rpo_minutes: number;
          rto_minutes: number;
          service: string;
        }[];
      };
      edr_resumo: {
        Args: { p_company_id: string; p_desde: string };
        Returns: {
          total: number;
          criticas: number;
          correlacionadas: number;
          hosts: number;
        }[];
      };
      edr_violacoes_correlacionaveis: {
        Args: { p_company_id: string; p_de: string; p_ate: string };
        Returns: {
          id: string;
          device: string | null;
          ip_address: string | null;
          created_at: string;
        }[];
      };
      evidence_manifest_for: { Args: { p_export_id: string }; Returns: string };
      exec_sql: { Args: { query: string }; Returns: Json[] };
      fn_vincular_contatos_espelho: {
        Args: { p_fonte: string };
        Returns: number;
      };
      fn_vincular_tecnicas_espelho: {
        Args: { p_fonte: string };
        Returns: number;
      };
      focus_blocks_for_day: {
        Args: { p_company?: string; p_day: string; p_employee: string };
        Returns: {
          active_seconds: number;
          apps: string[];
          block_end: string;
          block_start: string;
          duration_seconds: number;
        }[];
      };
      focus_daily_summary: {
        Args: { p_company?: string; p_day?: string };
        Returns: {
          active_seconds: number;
          blocks: number;
          company_id: string;
          employee_name: string;
          focus_ratio: number;
          focus_seconds: number;
          interruptions: number;
          longest_block_seconds: number;
        }[];
      };
      focus_thresholds: {
        Args: { p_company: string };
        Returns: {
          min_block_seconds: number;
          min_break_seconds: number;
        }[];
      };
      get_company_finops: {
        Args: { _company_id: string; _from?: string; _to?: string };
        Returns: Json;
      };
      get_geo_blocking_info: { Args: { p_country_code: string }; Returns: Json };
      get_ip_whitelist_info: { Args: { p_ip_address: string }; Returns: Json };
      get_user_company_id: { Args: { _user_id: string }; Returns: string };
      get_user_permissions: { Args: { _user_id: string }; Returns: string[] };
      has_permission: {
        Args: { _permission: string; _user_id: string };
        Returns: boolean;
      };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      ip_bypasses_rate_limit: {
        Args: { p_ip_address: string };
        Returns: boolean;
      };
      is_company_admin: { Args: { _company_id: string }; Returns: boolean };
      is_country_blocked: { Args: { p_country_code: string }; Returns: boolean };
      is_ip_blocked: { Args: { p_ip_address: string }; Returns: boolean };
      is_ip_whitelisted: { Args: { p_ip_address: string }; Returns: boolean };
      log_activity: {
        Args: {
          p_activity_type: string;
          p_changes?: Json;
          p_description: string;
          p_entity_id: string;
          p_entity_type: string;
          p_metadata?: Json;
        };
        Returns: string;
      };
      log_rate_limit_violation: {
        Args: {
          p_bucket_key: string;
          p_company_id?: string;
          p_endpoint: string;
          p_hits?: number;
          p_limit_max?: number;
          p_plan?: string;
          p_window_seconds?: number;
        };
        Returns: undefined;
      };
      my_policy_acknowledgment_status: {
        Args: Record<PropertyKey, never>;
        Returns: {
          has_acknowledged_today: boolean;
          is_exempt: boolean;
          last_acknowledged_at: string;
        }[];
      };
      process_funnel: {
        Args: { p_ate?: string; p_company_id: string; p_de?: string };
        Returns: {
          etapa: string;
          incidentes: number;
          media_horas_etapa: number;
          ordem: number;
          p95_horas_etapa: number;
          pct_do_anterior: number;
        }[];
      };
      process_incident_paths: {
        Args: { p_ate?: string; p_company_id: string; p_de?: string };
        Returns: {
          caminho: string;
          com_quebra_ordem: boolean;
          completa: boolean;
          etapas: number;
          horas_ate_notificar: number;
          horas_ate_reconhecer: number;
          horas_ate_resolver: number;
          horas_total: number;
          violation_id: string;
        }[];
      };
      process_mining_settings_for: {
        Args: { _company_id: string };
        Returns: {
          custo_hora: number;
          sla_horas: number;
        }[];
      };
      process_risk_alerts: {
        Args: { p_ate?: string; p_company_id: string; p_de?: string };
        Returns: {
          afetados: number;
          codigo: string;
          descricao: string;
          ordem: number;
        }[];
      };
      process_roi: {
        Args: { p_ate?: string; p_company_id: string; p_de?: string };
        Returns: {
          custo_hora: number;
          dentro_do_sla: number;
          horas_economizadas: number;
          horas_por_incidente: number;
          incidentes: number;
          incidentes_resolvidos: number;
          pct_dentro_do_sla: number;
          sla_horas: number;
          valor_economizado: number;
        }[];
      };
      record_backup_probe: {
        Args: {
          p_backup_taken_at: string;
          p_details?: Json;
          p_restored_ok?: boolean;
          p_rows_checked?: number;
          p_source: string;
        };
        Returns: string;
      };
      redact_audit_log_pii: {
        Args: { _id: string; _reason: string };
        Returns: undefined;
      };
      resolve_rate_limit: {
        Args: { p_company_id: string; p_endpoint: string };
        Returns: {
          max_requests: number;
          plan: string;
          source: string;
          window_seconds: number;
        }[];
      };
      resolve_sso_provider: { Args: { _email: string }; Returns: Json };
      resolve_storage_region: {
        Args: { _bucket_id?: string; _company_id: string };
        Returns: Json;
      };
      revoke_scim_token: { Args: { _token_id: string }; Returns: undefined };
      show_limit: { Args: Record<PropertyKey, never>; Returns: number };
      show_trgm: { Args: { "": string }; Returns: string[] };
      snapshot_company_finops: {
        Args: { _company_id: string; _period_start?: string };
        Returns: string;
      };
      threat_intel_resumo: {
        Args: { p_ate: string; p_company_id: string; p_de: string };
        Returns: {
          com_host: number;
          com_ip: number;
          sem_observavel: number;
          violacoes: number;
        }[];
      };
      threat_intel_violacoes: {
        Args: { p_ate: string; p_company_id: string; p_de: string };
        Returns: {
          created_at: string;
          description: string | null;
          device: string | null;
          id: string;
          ip_address: string | null;
          policy_name: string | null;
          severity: string | null;
          violation_type: string;
        }[];
      };
      user_in_company: {
        Args: { _company_id: string; _user_id: string };
        Returns: boolean;
      };
      verify_audit_chain: {
        Args: { _from?: number; _to?: number };
        Returns: {
          chain_seq: number;
          id: string;
          problema: string;
        }[];
      };
      verify_evidence_export: {
        Args: { p_export_id: string };
        Returns: {
          actual_hash: string;
          checked_at: string;
          expected_hash: string;
          items: number;
          missing: number;
          redacted_after: number;
          status: string;
        }[];
      };
    };
    Enums: {
      app_role: "admin" | "user" | "Admin" | "Analyst" | "Manager" | "User";
      siem_connector_type: "splunk_hec" | "microsoft_sentinel" | "syslog_cef" | "generic_webhook";
      siem_event_type:
        "security_violation" | "dlp_incident" | "ueba_anomaly" | "auth_event" | "policy_change";
      siem_outbox_status: "pending" | "sent" | "failed" | "dead_letter";
      user_role_type: "viewer" | "supervisor" | "manager" | "admin" | "super_admin";
      violation_rule_type:
        | "blocked_site"
        | "blocked_keyword"
        | "blocked_app"
        | "blocked_file_extension"
        | "work_hours";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user", "Admin", "Analyst", "Manager", "User"],
      siem_connector_type: ["splunk_hec", "microsoft_sentinel", "syslog_cef", "generic_webhook"],
      siem_event_type: [
        "security_violation",
        "dlp_incident",
        "ueba_anomaly",
        "auth_event",
        "policy_change",
      ],
      siem_outbox_status: ["pending", "sent", "failed", "dead_letter"],
      user_role_type: ["viewer", "supervisor", "manager", "admin", "super_admin"],
      violation_rule_type: [
        "blocked_site",
        "blocked_keyword",
        "blocked_app",
        "blocked_file_extension",
        "work_hours",
      ],
    },
  },
} as const;
