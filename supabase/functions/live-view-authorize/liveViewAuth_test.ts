import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  decidir,
  estaOnline,
  expiraEm,
  statusDoErro,
  JANELA_ONLINE_MS,
  MAX_SESSOES_POR_ADMIN,
  STATUS_OCUPAM_VAGA,
  VALIDADE_SESSAO_MS,
} from "./liveViewAuth.ts";

const AGORA = Date.parse("2026-01-01T12:00:00.000Z");

const agente = (over: Partial<Parameters<typeof decidir>[0] & object> = {}) => ({
  id: "ag-1",
  company_id: "emp-1",
  last_seen_at: new Date(AGORA - 5_000).toISOString(),
  is_active: true,
  ...over,
});

const ok = { isAdmin: true, mesmaEmpresa: true };
const SEM_VAGAS = { porAdmin: 0, porAgente: 0 };

Deno.test("admin da mesma empresa e agente online: autoriza", () => {
  assertEquals(decidir(agente(), ok, SEM_VAGAS, AGORA), { ok: true });
});

Deno.test("admin de OUTRA empresa nao assiste, mesmo com papel valido", () => {
  const d = decidir(agente(), { isAdmin: true, mesmaEmpresa: false }, SEM_VAGAS, AGORA);
  assertEquals(d, { ok: false, erro: "forbidden" });
});

Deno.test("mesma empresa sem papel de admin nao assiste", () => {
  const d = decidir(agente(), { isAdmin: false, mesmaEmpresa: true }, SEM_VAGAS, AGORA);
  assertEquals(d, { ok: false, erro: "forbidden" });
});

Deno.test("empresa errada E sem papel continua sendo forbidden, nunca outro erro", () => {
  const d = decidir(agente(), { isAdmin: false, mesmaEmpresa: false }, SEM_VAGAS, AGORA);
  assertEquals(d, { ok: false, erro: "forbidden" });
});

Deno.test("agente inativo recusa antes de olhar permissao do admin", () => {
  // A ordem protege o dado: nao conta vaga nem revela limite para quem nao pode pedir.
  const d = decidir(agente({ is_active: false }), ok, SEM_VAGAS, AGORA);
  assertEquals(d, { ok: false, erro: "agent_inactive" });
});

Deno.test("agente inexistente responde 404", () => {
  const d = decidir(null, ok, SEM_VAGAS, AGORA);
  assertEquals(d, { ok: false, erro: "agent_not_found" });
  assertEquals(statusDoErro("agent_not_found"), 404);
});

Deno.test("agente nunca visto conta como offline", () => {
  assertEquals(estaOnline(null, AGORA), false);
  const d = decidir(agente({ last_seen_at: null }), ok, SEM_VAGAS, AGORA);
  assertEquals(d, { ok: false, erro: "agent_offline" });
});

Deno.test("data invalida no last_seen_at nao vira 'online'", () => {
  assertEquals(estaOnline("nao-e-data", AGORA), false);
});

Deno.test("janela de online e aberta a esquerda e fechada a direita", () => {
  const noLimite = new Date(AGORA - JANELA_ONLINE_MS).toISOString();
  const antes = new Date(AGORA - JANELA_ONLINE_MS + 1).toISOString();
  assertEquals(estaOnline(noLimite, AGORA), false);
  assertEquals(estaOnline(antes, AGORA), true);
});

Deno.test("quarto pedido do mesmo admin estoura o limite de 3", () => {
  const cheio = { porAdmin: MAX_SESSOES_POR_ADMIN, porAgente: 0 };
  assertEquals(decidir(agente(), ok, cheio, AGORA), { ok: false, erro: "rate_limit_admin" });
  assertEquals(statusDoErro("rate_limit_admin"), 429);
  const umAMenos = { porAdmin: MAX_SESSOES_POR_ADMIN - 1, porAgente: 0 };
  assertEquals(decidir(agente(), ok, umAMenos, AGORA), { ok: true });
});

Deno.test("agente ja transmitindo recusa a segunda sessao", () => {
  assertEquals(decidir(agente(), ok, { porAdmin: 0, porAgente: 1 }, AGORA), {
    ok: false,
    erro: "agent_busy",
  });
});

Deno.test("limite do admin e checado antes do limite do agente", () => {
  const d = decidir(agente(), ok, { porAdmin: MAX_SESSOES_POR_ADMIN, porAgente: 99 }, AGORA);
  assertEquals(d, { ok: false, erro: "rate_limit_admin" });
});

Deno.test("sessao vale 5 minutos a partir de agora", () => {
  assertEquals(expiraEm(AGORA), new Date(AGORA + VALIDADE_SESSAO_MS).toISOString());
  assertEquals(VALIDADE_SESSAO_MS, 300_000);
});

Deno.test("so pendente e ativa ocupam vaga; encerrada libera", () => {
  assertEquals([...STATUS_OCUPAM_VAGA], ["pending", "active"]);
  assertEquals((STATUS_OCUPAM_VAGA as readonly string[]).includes("ended"), false);
});

Deno.test("mapa de status: 403 e 429 nao caem no default 409", () => {
  assertEquals(statusDoErro("forbidden"), 403);
  assertEquals(statusDoErro("agent_inactive"), 409);
  assertEquals(statusDoErro("agent_busy"), 409);
  assertEquals(statusDoErro("agent_offline"), 409);
});
