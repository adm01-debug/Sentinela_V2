import { assertEquals, assertMatch } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { Logger } from "./logger.ts";

/** Supabase falso só para registrar o que chegou ao insert. */
function fakeSupabase(opts: { erro?: unknown; lancar?: Error } = {}) {
  const enviados: unknown[] = [];
  return {
    enviados,
    client: {
      from: () => ({
        insert: (row: unknown) => {
          enviados.push(row);
          if (opts.lancar) throw opts.lancar;
          return Promise.resolve({ error: opts.erro ?? null });
        },
      }),
    } as never,
  };
}

/** Silencia o console durante o teste e devolve o que foi escrito. */
function capturaConsole() {
  const linhas: string[] = [];
  const orig = { log: console.log, error: console.error };
  console.log = (...a: unknown[]) => linhas.push(a.join(" "));
  console.error = (...a: unknown[]) => linhas.push(a.join(" "));
  return {
    linhas,
    restaurar: () => {
      console.log = orig.log;
      console.error = orig.error;
    },
  };
}

Deno.test("request_id é único e estável dentro da mesma instância", () => {
  const a = new Logger("edge-a");
  const b = new Logger("edge-b");
  const id = a.getRequestId();
  assertEquals(typeof id, "string");
  assertEquals(a.getRequestId(), id, "não pode mudar entre chamadas");
  assertEquals(id === b.getRequestId(), false, "instâncias diferentes não compartilham id");
});

Deno.test("request_id tem formato de UUID", () => {
  assertMatch(
    new Logger("x").getRequestId(),
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
  );
});

Deno.test("preenche function_name, request_id e duration_ms mesmo sem entrada", async () => {
  const cap = capturaConsole();
  try {
    const { enviados, client } = fakeSupabase();
    const log = new Logger("minha-edge");
    await log.log(client, {});
    const row = enviados[0] as Record<string, unknown>;
    assertEquals(row.function_name, "minha-edge");
    assertEquals(row.request_id, log.getRequestId());
    assertEquals(row.method, "UNKNOWN");
    assertEquals(row.status, 200);
    assertEquals(typeof row.duration_ms, "number");
    assertEquals((row.duration_ms as number) >= 0, true);
  } finally {
    cap.restaurar();
  }
});

Deno.test("status 0 é preservado — o spread da entrada vence o default ||", async () => {
  const cap = capturaConsole();
  try {
    const { enviados, client } = fakeSupabase();
    await new Logger("e").log(client, { status: 0 });
    // O default é status: entry.status || 200, mas o ...entry vem depois
    // e restaura o 0. Quem mexer na ordem um dia, quebra aqui.
    assertEquals((enviados[0] as Record<string, unknown>).status, 0);
  } finally {
    cap.restaurar();
  }
});

Deno.test("...entry sobrescreve duration_ms calculado quando o chamador informa", async () => {
  const cap = capturaConsole();
  try {
    const { enviados, client } = fakeSupabase();
    await new Logger("e").log(client, { duration_ms: 999 });
    assertEquals((enviados[0] as Record<string, unknown>).duration_ms, 999);
  } finally {
    cap.restaurar();
  }
});

Deno.test("repassa os campos opcionais de identidade", async () => {
  const cap = capturaConsole();
  try {
    const { enviados, client } = fakeSupabase();
    await new Logger("e").log(client, {
      agent_key_id: "ak-1",
      employee_id: "emp-1",
      company_id: "co-1",
      method: "POST",
      status: 422,
    });
    const row = enviados[0] as Record<string, unknown>;
    assertEquals(row.agent_key_id, "ak-1");
    assertEquals(row.employee_id, "emp-1");
    assertEquals(row.company_id, "co-1");
    assertEquals(row.method, "POST");
    assertEquals(row.status, 422);
  } finally {
    cap.restaurar();
  }
});

Deno.test("escreve uma linha com função, request_id, método e status", async () => {
  const cap = capturaConsole();
  try {
    const log = new Logger("edge-x");
    await log.log(fakeSupabase().client, { method: "GET", status: 200 });
    const linha = cap.linhas.find((l) => l.includes("[edge-x]"));
    assertEquals(linha !== undefined, true);
    assertEquals(linha!.includes(log.getRequestId()), true);
    assertEquals(linha!.includes("GET"), true);
    assertEquals(linha!.includes("200"), true);
  } finally {
    cap.restaurar();
  }
});

Deno.test("error_message aparece no console de erro e vai para a linha gravada", async () => {
  const cap = capturaConsole();
  try {
    const { enviados, client } = fakeSupabase();
    await new Logger("e").log(client, { status: 500, error_message: "falhou feio" });
    assertEquals(
      cap.linhas.some((l) => l.includes("Error: falhou feio")),
      true
    );
    assertEquals((enviados[0] as Record<string, unknown>).error_message, "falhou feio");
  } finally {
    cap.restaurar();
  }
});

Deno.test("sem error_message não polui o console de erro", async () => {
  const cap = capturaConsole();
  try {
    await new Logger("e").log(fakeSupabase().client, { status: 200 });
    assertEquals(
      cap.linhas.some((l) => l.includes("Error:")),
      false
    );
  } finally {
    cap.restaurar();
  }
});

Deno.test("erro do insert não propaga — a edge segue respondendo", async () => {
  const cap = capturaConsole();
  try {
    const { client } = fakeSupabase({ erro: { message: "rls negou" } });
    await new Logger("e").log(client, { status: 200 });
    assertEquals(
      cap.linhas.some((l) => l.includes("Failed to save log")),
      true
    );
  } finally {
    cap.restaurar();
  }
});

Deno.test("exceção do insert não propaga — log nunca derruba a requisição", async () => {
  const cap = capturaConsole();
  try {
    const { client } = fakeSupabase({ lancar: new Error("rede caiu") });
    await new Logger("e").log(client, { status: 200 });
    assertEquals(
      cap.linhas.some((l) => l.includes("Logger error:")),
      true
    );
  } finally {
    cap.restaurar();
  }
});

Deno.test("duration_ms cresce conforme o tempo passa desde a construção", async () => {
  const cap = capturaConsole();
  try {
    const log = new Logger("e");
    await new Promise((r) => setTimeout(r, 25));
    const { enviados, client } = fakeSupabase();
    await log.log(client, { status: 200 });
    const d = (enviados[0] as Record<string, unknown>).duration_ms as number;
    assertEquals(d >= 20, true, `esperava >= 20ms, veio ${d}`);
  } finally {
    cap.restaurar();
  }
});
