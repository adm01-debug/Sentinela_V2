// Stub do supabase-js para o teste de comportamento: o import map aponta
// npm:@supabase/supabase-js@2 e esm.sh/@supabase/supabase-js@2 (usado por
// _shared/auth.ts) para ca. O fake real vem de globalThis.__dsarAvisosDeps.
type Fake = (...args: unknown[]) => unknown;
export function createClient(...args: unknown[]): unknown {
  const deps = (globalThis as { __dsarAvisosDeps?: { createClient?: Fake } }).__dsarAvisosDeps;
  if (!deps?.createClient) throw new Error("createClient stub: injete __dsarAvisosDeps");
  return deps.createClient(...args);
}
