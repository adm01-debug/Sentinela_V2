import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  conteudoDaMensagem,
  linhaDeLog,
  registrarEnvios,
  tipoDaMensagem,
  type ClienteLog,
  type LinhaLog,
} from "./whatsappLog.ts";

Deno.test("tipoDaMensagem distingue template, midia e texto", () => {
  assertEquals(tipoDaMensagem({ to: "+5511", template_name: "alerta" }), "template");
  assertEquals(
    tipoDaMensagem({ to: "+5511", media_url: "https://x/y.png", media_type: "image" }),
    "image"
  );
  assertEquals(tipoDaMensagem({ to: "+5511", media_url: "https://x/y.bin" }), "media");
  assertEquals(tipoDaMensagem({ to: "+5511", message: "oi" }), "text");
});

Deno.test("conteudoDaMensagem nunca devolve nulo, porque a coluna e NOT NULL", () => {
  assertEquals(conteudoDaMensagem({ to: "+5511", message: "oi" }), "oi");
  assertEquals(
    conteudoDaMensagem({ to: "+5511", template_name: "alerta", template_params: ["a", "b"] }),
    "template:alerta (a, b)"
  );
  assertEquals(conteudoDaMensagem({ to: "+5511", template_name: "alerta" }), "template:alerta");
  assertEquals(
    conteudoDaMensagem({ to: "+5511", media_url: "https://x/y.png" }),
    "https://x/y.png"
  );
  assertEquals(conteudoDaMensagem({ to: "+5511" }), "");
});

Deno.test("linhaDeLog usa os status que a tela filtra", () => {
  const ok = linhaDeLog(
    { to: "+5511999", message: "oi" },
    { success: true, message_id: "wamid.1" }
  );
  assertEquals(ok.status, "sent");
  assertEquals(ok.whatsapp_message_id, "wamid.1");
  assertEquals(ok.error_message, null);
  assertEquals(ok.recipient_number, "+5511999");

  const falhou = linhaDeLog({ to: "+5511999", message: "oi" }, { success: false, error: "429" });
  assertEquals(falhou.status, "failed");
  assertEquals(falhou.whatsapp_message_id, null);
  assertEquals(falhou.error_message, "429");
});

Deno.test("linhaDeLog carrega violation_id para a FK de security_violations", () => {
  const id = "11111111-1111-1111-1111-111111111111";
  assertEquals(
    linhaDeLog({ to: "+55", message: "x", violation_id: id }, { success: true }).violation_id,
    id
  );
  assertEquals(linhaDeLog({ to: "+55", message: "x" }, { success: true }).violation_id, null);
});

Deno.test("registrarEnvios grava na tabela certa", async () => {
  const gravado: { tabela?: string; linhas?: unknown[] } = {};
  const cliente: ClienteLog = {
    from(tabela) {
      gravado.tabela = tabela;
      return {
        insert(linhas) {
          gravado.linhas = linhas;
          return Promise.resolve({ error: null });
        },
      };
    },
  };
  const linhas: LinhaLog[] = [
    linhaDeLog({ to: "+55", message: "oi" }, { success: true, message_id: "m1" }),
  ];
  assertEquals(await registrarEnvios(cliente, linhas), true);
  assertEquals(gravado.tabela, "whatsapp_message_logs");
  assertEquals(gravado.linhas?.length, 1);
});

Deno.test("registrarEnvios nao lanca quando o insert falha ou estoura", async () => {
  const comErro: ClienteLog = {
    from: () => ({ insert: () => Promise.resolve({ error: { message: "permissao negada" } }) }),
  };
  assertEquals(
    await registrarEnvios(comErro, [linhaDeLog({ to: "+55", message: "x" }, { success: true })]),
    false
  );

  const estourando: ClienteLog = {
    from: () => ({
      insert: () =>
        Promise.reject(new Error("rede caiu")) as unknown as PromiseLike<{
          error: { message: string } | null;
        }>,
    }),
  };
  assertEquals(
    await registrarEnvios(estourando, [linhaDeLog({ to: "+55", message: "x" }, { success: true })]),
    false
  );
});

Deno.test("registrarEnvios nao chama o banco com lista vazia", async () => {
  let chamou = false;
  const cliente: ClienteLog = {
    from: () => {
      chamou = true;
      return { insert: () => Promise.resolve({ error: null }) };
    },
  };
  assertEquals(await registrarEnvios(cliente, []), true);
  assertEquals(chamou, false);
});
