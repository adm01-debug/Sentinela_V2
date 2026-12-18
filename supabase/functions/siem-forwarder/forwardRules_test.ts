import { assertEquals } from "jsr:@std/assert@1";
import { mensagemDePerda, resumoDaDrenagem, taxaDeEntrega } from "./forwardRules.ts";

const zero = { picked: 0, sent: 0, retried: 0, dead_letter: 0, connectors: 1 };

Deno.test("fila vazia e sucesso", () => {
  const r = resumoDaDrenagem(zero);
  assertEquals(r.success, true);
  assertEquals(r.statusHttp, 200);
  assertEquals(r.taxaDeEntrega, null);
});

Deno.test("tudo entregue e sucesso", () => {
  const r = resumoDaDrenagem({ picked: 10, sent: 10, retried: 0, dead_letter: 0, connectors: 1 });
  assertEquals(r.success, true);
  assertEquals(r.statusHttp, 200);
  assertEquals(r.taxaDeEntrega, 100);
});

Deno.test("evento perdido derruba o success e vira 207", () => {
  const r = resumoDaDrenagem({ picked: 10, sent: 9, retried: 0, dead_letter: 1, connectors: 1 });
  assertEquals(r.success, false);
  assertEquals(r.statusHttp, 207);
});

Deno.test("execucao que so perdeu vira 500", () => {
  const r = resumoDaDrenagem({ picked: 5, sent: 0, retried: 0, dead_letter: 5, connectors: 1 });
  assertEquals(r.success, false);
  assertEquals(r.statusHttp, 500);
});

Deno.test("retry nao e perda", () => {
  const r = resumoDaDrenagem({ picked: 5, sent: 2, retried: 3, dead_letter: 0, connectors: 1 });
  assertEquals(r.success, true);
  assertEquals(r.statusHttp, 200);
});

Deno.test("perda parcial com algumas entregas continua 207, nao 500", () => {
  const r = resumoDaDrenagem({ picked: 5, sent: 1, retried: 0, dead_letter: 4, connectors: 1 });
  assertEquals(r.statusHttp, 207);
});

Deno.test("taxa de entrega arredonda em uma casa", () => {
  assertEquals(taxaDeEntrega({ picked: 3, sent: 1 }), 33.3);
  assertEquals(taxaDeEntrega({ picked: 0, sent: 0 }), null);
});

Deno.test("mensagem de perda lista os conectores que mais perderam", () => {
  const m = mensagemDePerda(
    new Map([
      ["a", 2],
      ["b", 5],
      ["c", 0],
    ]),
    7
  );
  assertEquals(m, "7 evento(s) em dead_letter: b=5, a=2");
});

Deno.test("sem perda nao ha mensagem", () => {
  assertEquals(mensagemDePerda(new Map(), 0), undefined);
});
