import { test } from "node:test";
import assert from "node:assert/strict";
import { parseViews, stripNoise, violationsIn, migrationsToCheck } from "./view-ddl-guard.mjs";

const TYPES = `export type Database = {
  public: {
    Tables: {
      activity_logs: {
        Row: { id: string }
      }
      security_violations: {
        Row: { id: string }
      }
    }
    Views: {
      activities: {
        Row: { id: string | null }
      }
      recent_activities: {
        Row: { id: string | null }
      }
    }
    Functions: {
      has_role: {
        Args: { _role: string }
      }
    }
  }
}
`;

const VIEWS = parseViews(TYPES);

test("parseViews le apenas o bloco Views", () => {
  assert.deepEqual([...VIEWS].sort(), ["activities", "recent_activities"]);
});

test("stripNoise preserva tamanho e numero de linhas", () => {
  const sql = "-- comentario\nselect 'texto';\n/* bloco\nde duas */\nselect 1;\n";
  const limpo = stripNoise(sql);
  assert.equal(limpo.length, sql.length);
  assert.equal(limpo.split("\n").length, sql.split("\n").length);
});

test("pega o defeito real: CREATE INDEX sobre view", () => {
  const sql = `-- linha 1
CREATE INDEX IF NOT EXISTS activities_created_at_idx
  ON public.activities (created_at);
`;
  const achados = violationsIn("x.sql", sql, VIEWS);
  assert.equal(achados.length, 1);
  assert.equal(achados[0].ddl, "CREATE INDEX");
  assert.equal(achados[0].relacao, "activities");
  assert.equal(achados[0].linha, 2, "a linha reportada deve ser a do CREATE INDEX");
});

test("nao acusa DDL sobre tabela", () => {
  const sql = `CREATE INDEX ON public.activity_logs (created_at);
ALTER TABLE public.security_violations ADD COLUMN x text;
CREATE TRIGGER t BEFORE INSERT ON public.security_violations FOR EACH ROW EXECUTE FUNCTION f();
CREATE POLICY p ON public.security_violations FOR SELECT USING (true);
`;
  assert.deepEqual(violationsIn("x.sql", sql, VIEWS), []);
});

test("pega ALTER TABLE, CREATE TRIGGER, CREATE POLICY, TRUNCATE e REFERENCES sobre view", () => {
  const sql = `ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER t BEFORE INSERT ON public.recent_activities FOR EACH ROW EXECUTE FUNCTION f();
CREATE POLICY "p" ON public.activities FOR SELECT USING (true);
TRUNCATE TABLE public.activities;
CREATE TABLE z (a uuid REFERENCES public.activities(id));
`;
  const ddls = violationsIn("x.sql", sql, VIEWS).map((a) => a.ddl);
  assert.deepEqual(ddls.sort(), [
    "ALTER TABLE",
    "CREATE POLICY",
    "CREATE TRIGGER",
    "REFERENCES",
    "TRUNCATE",
  ]);
});

test("comentario e string nao viram achado", () => {
  const sql = `-- CREATE INDEX ON public.activities (created_at);
/* ALTER TABLE public.activities ... */
DO $$ BEGIN
  EXECUTE format('CREATE INDEX IF NOT EXISTS i ON %s (created_at)', 'public.activities');
END $$;
`;
  assert.deepEqual(violationsIn("x.sql", sql, VIEWS), []);
});

test("DDL dentro de DO block ainda e pega", () => {
  const sql = `DO $$ BEGIN
  CREATE INDEX IF NOT EXISTS i ON public.activities (created_at);
END $$;
`;
  assert.equal(violationsIn("x.sql", sql, VIEWS).length, 1);
});

test("migration que converte a view em tabela e liberada", () => {
  const sql = `DROP VIEW IF EXISTS public.activities;
CREATE TABLE public.activities (id uuid primary key, created_at timestamptz);
CREATE INDEX activities_created_at_idx ON public.activities (created_at);
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
`;
  assert.deepEqual(violationsIn("x.sql", sql, VIEWS), []);
});

test("conversao de OUTRA view nao libera a view errada", () => {
  const sql = `DROP VIEW IF EXISTS public.recent_activities;
CREATE TABLE public.recent_activities (id uuid primary key, created_at timestamptz);
CREATE INDEX i ON public.activities (created_at);
`;
  const achados = violationsIn("x.sql", sql, VIEWS);
  assert.equal(achados.length, 1);
  assert.equal(achados[0].relacao, "activities");
});

test("ratchet por data: so migration a partir do cutoff e conferida", () => {
  const files = [
    "20261202060000_antiga.sql",
    "20261203000000_no_limite.sql",
    "20261204120000_nova.sql",
    "sem_timestamp.sql",
  ];
  assert.deepEqual(migrationsToCheck(files, "20261203000000"), [
    "20261203000000_no_limite.sql",
    "20261204120000_nova.sql",
  ]);
});
