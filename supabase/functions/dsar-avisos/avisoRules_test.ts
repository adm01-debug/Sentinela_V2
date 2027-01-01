import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  decideAviso,
  diasRestantes,
  destinatariosValidos,
  montarEmail,
  type PedidoParaAviso,
} from "./avisoRules.ts";

const AGORA = new Date("2026-12-31T12:00:00.000Z");
const daquiA = (dias: number) => new Date(AGORA.getTime() + dias * 86_400_000).toISOString();

const pedido = (over: Partial<PedidoParaAviso> = {}): PedidoParaAviso => ({
  id: "11111111-1111-1111-1111-111111111111",
  request_type: "access",
  status: "pending",
  due_at: daquiA(15),
  subject_name: "Maria Souza",
  company_id: "c1",
  aviso_enviado_em: null,
  lembrete_vencimento_em: null,
  ...over,
});

// --- 3 cenarios pedidos pela spec -------------------------------------------

Deno.test("cenario 1: pedido novo gera exatamente 1 aviso aos admins", () => {
  const p = pedido();
  const d = decideAviso(p, AGORA);
  assertEquals(d, { tipo: "novo" });
  const msg = montarEmail({ decisao: "novo", pedido: p, agora: AGORA });
  assertEquals(msg.subject, "Novo pedido de titular (LGPD) aguardando triagem");
  // o envio marca aviso_enviado_em; a proxima decisao com o mesmo pedido ja nao avisa
  const depois = decideAviso({ ...p, aviso_enviado_em: AGORA.toISOString() }, AGORA);
  assertEquals(depois, { tipo: "nenhum", motivo: "prazo_longe" });
});

Deno.test("cenario 2: mesma hora rodando de novo nao gera nenhum aviso", () => {
  const p = pedido({
    aviso_enviado_em: new Date(AGORA.getTime() - 5 * 60_000).toISOString(),
    lembrete_vencimento_em: null,
  });
  // due_at ainda esta a 15 dias: nem novo, nem lembrete (falta > 3 dias)
  assertEquals(decideAviso(p, AGORA), { tipo: "nenhum", motivo: "prazo_longe" });
  // mesmo que o prazo ja esteja perto, o lembrete e UM so e nao repetiria
  const comLembrete = pedido({
    due_at: daquiA(2),
    aviso_enviado_em: new Date(AGORA.getTime() - 5 * 60_000).toISOString(),
    lembrete_vencimento_em: new Date(AGORA.getTime() - 1 * 60_000).toISOString(),
  });
  assertEquals(decideAviso(comLembrete, AGORA), { tipo: "nenhum", motivo: "ja_lembrado" });
});

Deno.test("cenario 3: faltando 3 dias gera exatamente 1 lembrete", () => {
  const p = pedido({
    due_at: daquiA(3),
    aviso_enviado_em: new Date(AGORA.getTime() - 10 * 86_400_000).toISOString(),
  });
  assertEquals(diasRestantes(p.due_at, AGORA), 3);
  assertEquals(decideAviso(p, AGORA), { tipo: "lembrete" });
  const msg = montarEmail({ decisao: "lembrete", pedido: p, agora: AGORA });
  assertEquals(msg.subject, "Pedido de titular (LGPD) vence em at\u00e9 3 dias");
  // apos o lembrete nao existe segundo lembrete
  const depois = decideAviso({ ...p, lembrete_vencimento_em: AGORA.toISOString() }, AGORA);
  assertEquals(depois, { tipo: "nenhum", motivo: "ja_lembrado" });
  // faltando 4 dias ainda nao e hora do lembrete
  assertEquals(
    decideAviso({ ...p, due_at: daquiA(4) }, AGORA),
    { tipo: "nenhum", motivo: "prazo_longe" },
  );
});

// --- bordas -----------------------------------------------------------------

Deno.test("pedido fechado (atendido, recusado ou cancelado) nunca avisa", () => {
  for (const status of ["fulfilled", "rejected", "cancelled"]) {
    assertEquals(decideAviso(pedido({ status }), AGORA), { tipo: "nenhum", motivo: "fechado" });
    assertEquals(decideAviso(pedido({ status, due_at: daquiA(1) }), AGORA), { tipo: "nenhum", motivo: "fechado" });
  }
});

Deno.test("pedido vencido ou vencendo hoje ainda e lembrado uma vez", () => {
  const avisado = { aviso_enviado_em: daquiA(-12) };
  assertEquals(decideAviso(pedido({ ...avisado, due_at: daquiA(0.5) }), AGORA), { tipo: "lembrete" });
  assertEquals(decideAviso(pedido({ ...avisado, due_at: daquiA(-2) }), AGORA), { tipo: "lembrete" });
  const msg = montarEmail({ decisao: "lembrete", pedido: pedido({ ...avisado, due_at: daquiA(-2) }), agora: AGORA });
  assertEquals(msg.text.includes("vencido h\u00e1 2 dia(s)"), true);
});

Deno.test("e-mail leva so tipo, prazo e (no maximo) nome; nunca e-mail/detalhe/id", () => {
  const p = pedido({
    request_type: "erasure",
    subject_name: "<script>alert(1)</script>",
    due_at: "2027-01-12T12:00:00.000Z",
  });
  const msg = montarEmail({ decisao: "novo", pedido: p, agora: AGORA });
  assertEquals(msg.text.includes("Tipo: Elimina\u00e7\u00e3o dos meus dados"), true);
  assertEquals(msg.text.includes("12/01/2027"), true);
  assertEquals(msg.text.includes("faltam 12 dia(s)"), true);
  assertEquals(msg.html.includes("<script>"), false);
  assertEquals(msg.html.includes("&lt;script&gt;"), true);
  assertEquals(msg.text.includes(p.id), false);
  assertEquals(msg.text.includes("@"), false);
  // sem nome, a linha do titular simplesmente nao aparece
  const semNome = montarEmail({ decisao: "novo", pedido: { ...p, subject_name: null }, agora: AGORA });
  assertEquals(semNome.text.includes("Titular:"), false);
});

Deno.test("destinatarios: valida, deduplica e descarta vazios", () => {
  assertEquals(
    destinatariosValidos(["Admin@Empresa.com", " admin@empresa.com ", "", null, undefined, "sem-arroba", "b@x.io"]),
    ["admin@empresa.com", "b@x.io"],
  );
});
