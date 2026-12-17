import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  consentimentoPermiteAtivar,
  estadoTerminal,
  motivoDeEncerramento,
  permiteNovaDecisao,
  podeReativar,
} from "./agentRules.ts";

Deno.test("estadoTerminal reconhece ended, denied e error", () => {
  assertEquals(estadoTerminal("ended"), true);
  assertEquals(estadoTerminal("denied"), true);
  assertEquals(estadoTerminal("error"), true);
  assertEquals(estadoTerminal("pending"), false);
  assertEquals(estadoTerminal("active"), false);
  assertEquals(estadoTerminal(null), false);
});

Deno.test("permiteNovaDecisao aceita primeira decisao em sessao pendente", () => {
  assertEquals(permiteNovaDecisao("pending", "pending"), { permitido: true });
  assertEquals(permiteNovaDecisao(null, "pending"), { permitido: true });
});

Deno.test("permiteNovaDecisao bloqueia troca de granted para denied", () => {
  assertEquals(permiteNovaDecisao("granted", "pending"), {
    permitido: false,
    motivo: "ja_decidido",
  });
});

Deno.test("permiteNovaDecisao bloqueia troca de denied para granted", () => {
  assertEquals(permiteNovaDecisao("denied", "pending"), {
    permitido: false,
    motivo: "ja_decidido",
  });
});

Deno.test("permiteNovaDecisao recusa decisao em sessao ja encerrada", () => {
  assertEquals(permiteNovaDecisao("pending", "ended"), {
    permitido: false,
    motivo: "sessao_encerrada",
  });
  assertEquals(permiteNovaDecisao("pending", "denied"), {
    permitido: false,
    motivo: "sessao_encerrada",
  });
});

Deno.test("consentimentoPermiteAtivar aceita granted", () => {
  assertEquals(consentimentoPermiteAtivar("granted"), true);
});

Deno.test("consentimentoPermiteAtivar aceita not_required quando o flag nao nega", () => {
  assertEquals(consentimentoPermiteAtivar("not_required"), true);
  assertEquals(consentimentoPermiteAtivar("not_required", true), true);
  assertEquals(consentimentoPermiteAtivar("not_required", null), true);
});

Deno.test("consentimentoPermiteAtivar recusa not_required com consent_granted falso", () => {
  assertEquals(consentimentoPermiteAtivar("not_required", false), false);
});

Deno.test("consentimentoPermiteAtivar recusa pending, denied e timeout", () => {
  assertEquals(consentimentoPermiteAtivar("pending"), false);
  assertEquals(consentimentoPermiteAtivar("denied"), false);
  assertEquals(consentimentoPermiteAtivar("timeout"), false);
  assertEquals(consentimentoPermiteAtivar(null), false);
});

Deno.test("podeReativar libera sessao pendente sem ended_at", () => {
  assertEquals(podeReativar("pending", null), { pode: true });
});

Deno.test("podeReativar bloqueia sessao com ended_at mesmo em status pending", () => {
  assertEquals(podeReativar("pending", "2026-12-18T10:00:00Z"), {
    pode: false,
    motivo: "sessao_encerrada",
  });
});

Deno.test("podeReativar bloqueia sessao terminada por status", () => {
  assertEquals(podeReativar("ended", null), { pode: false, motivo: "sessao_encerrada" });
  assertEquals(podeReativar("denied", null), { pode: false, motivo: "sessao_encerrada" });
});

Deno.test("motivoDeEncerramento preserva max_duration em reenvio", () => {
  assertEquals(
    motivoDeEncerramento("ended", "2026-12-18T10:00:00Z", "max_duration", "viewer_stopped"),
    { jaEncerrada: true, motivo: "max_duration" }
  );
});

Deno.test("motivoDeEncerramento usa o motivo pedido em sessao aberta", () => {
  assertEquals(motivoDeEncerramento("active", null, null, "viewer_stopped"), {
    jaEncerrada: false,
    motivo: "viewer_stopped",
  });
});

Deno.test("motivoDeEncerramento cai no padrao quando o pedido e vazio", () => {
  assertEquals(motivoDeEncerramento("active", null, null, null), {
    jaEncerrada: false,
    motivo: "viewer_stopped",
  });
});

Deno.test("motivoDeEncerramento trata status terminal como ja encerrada", () => {
  assertEquals(motivoDeEncerramento("denied", null, "user_denied", "viewer_stopped"), {
    jaEncerrada: true,
    motivo: "user_denied",
  });
});
