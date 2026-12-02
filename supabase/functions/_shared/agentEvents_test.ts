import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  attendanceDate,
  attendancePatch,
  idleRow,
  keystrokeRow,
  violationFromActiveWindow,
} from "./agentEvents.ts";

const ctx = {
  employeeName: "Fulano",
  device: "chave-1",
  companyId: "11111111-1111-1111-1111-111111111111",
  at: "2026-12-02T14:00:00.000Z",
};

// A evidencia de USB e de PrintScreen vinha como `activity` com o motivo em
// `active_window`, campo que o insert de keystroke_logs nao grava: desaparecia.
Deno.test("USB_VIOLATION vira violacao de seguranca com o dispositivo na descricao", () => {
  const v = violationFromActiveWindow("USB_VIOLATION: E:\\");
  assertEquals(v?.violation_type, "usb_device");
  assertEquals(v?.severity, "high");
  assertEquals(v?.policy_name, "Bloqueio de dispositivo USB");
  assertEquals(v?.description, "Dispositivo USB detectado: E:\\");
});

Deno.test("PRINTSCREEN_BLOCKED vira violacao com o atalho na descricao", () => {
  const v = violationFromActiveWindow("PRINTSCREEN_BLOCKED: PrintScreen");
  assertEquals(v?.violation_type, "printscreen_blocked");
  assertEquals(v?.severity, "medium");
  assertEquals(v?.description, "Tentativa de captura de tela bloqueada (PrintScreen)");
});

Deno.test("prefixo sem detalhe ainda gera violacao, com descricao generica", () => {
  assertEquals(
    violationFromActiveWindow("USB_VIOLATION:")?.description,
    "Dispositivo USB detectado"
  );
  assertEquals(
    violationFromActiveWindow("PRINTSCREEN_BLOCKED:  ")?.description,
    "Tentativa de captura de tela bloqueada"
  );
});

Deno.test("janela normal nao vira violacao", () => {
  for (const janela of [
    undefined,
    null,
    "",
    "   ",
    "Google Chrome",
    "relatorio USB_VIOLATION no meio",
    "usb_violation: minusculo",
  ]) {
    assertEquals(violationFromActiveWindow(janela), null, `${JSON.stringify(janela)}`);
  }
});

Deno.test("keystrokeRow leva a contagem e o app, e nao inventa tempo ativo", () => {
  const row = keystrokeRow(
    { total_keystrokes: 412, app_name: " VSCode ", window_title: "index.ts" },
    ctx
  );
  assertEquals(row.keystrokes_count, 412);
  assertEquals(row.app_name, "VSCode");
  assertEquals(row.active_time_seconds, 0);
  assertEquals(row.idle_time_seconds, 0);
  assertEquals(row.employee_name, "Fulano");
  assertEquals(row.company_id, ctx.companyId);
  assertEquals(row.recorded_at, ctx.at);
});

Deno.test("keystrokeRow nao aceita contagem negativa nem fracionaria", () => {
  assertEquals(keystrokeRow({ total_keystrokes: -5 }, ctx).keystrokes_count, 0);
  assertEquals(keystrokeRow({ total_keystrokes: 9.9 }, ctx).keystrokes_count, 9);
});

Deno.test("keystrokeRow sem app grava null, nao string vazia", () => {
  assertEquals(keystrokeRow({ total_keystrokes: 1, app_name: "   " }, ctx).app_name, null);
  assertEquals(keystrokeRow({ total_keystrokes: 1 }, ctx).app_name, null);
});

Deno.test("idleRow grava o tempo ocioso e zera o resto", () => {
  const row = idleRow(300, ctx);
  assertEquals(row.idle_time_seconds, 300);
  assertEquals(row.keystrokes_count, 0);
  assertEquals(row.active_time_seconds, 0);
  assertEquals(idleRow(-1, ctx).idle_time_seconds, 0);
});

Deno.test("login grava o inicio da jornada e marca presenca", () => {
  assertEquals(attendancePatch("login", "2026-12-02T11:00:00.000Z", null), {
    actual_start: "2026-12-02T11:00:00.000Z",
    status: "present",
  });
});

// O agente reinicia com a maquina: sobrescrever faria a jornada "comecar" de
// novo a cada reinicio.
Deno.test("login repetido no mesmo dia nao sobrescreve o primeiro inicio", () => {
  assertEquals(
    attendancePatch("login", "2026-12-02T14:00:00.000Z", {
      actual_start: "2026-12-02T11:00:00.000Z",
      actual_end: null,
      total_worked_minutes: null,
    }),
    {}
  );
});

Deno.test("logout grava o fim e o total trabalhado em minutos", () => {
  assertEquals(
    attendancePatch("logout", "2026-12-02T20:30:00.000Z", {
      actual_start: "2026-12-02T11:00:00.000Z",
      actual_end: null,
      total_worked_minutes: null,
    }),
    {
      actual_end: "2026-12-02T20:30:00.000Z",
      total_worked_minutes: 570,
    }
  );
});

Deno.test("logout sem login registrado grava o fim e NAO afirma zero minutos", () => {
  const p = attendancePatch("logout", "2026-12-02T20:30:00.000Z", null);
  assertEquals(p, { actual_end: "2026-12-02T20:30:00.000Z" });
  assertEquals("total_worked_minutes" in p, false);
});

// Ajuste de hora ou de fuso na estacao pode fazer o fim vir antes do inicio.
Deno.test("total negativo e descartado em vez de gravado", () => {
  const p = attendancePatch("logout", "2026-12-02T10:00:00.000Z", {
    actual_start: "2026-12-02T11:00:00.000Z",
    actual_end: null,
    total_worked_minutes: null,
  });
  assertEquals(p, { actual_end: "2026-12-02T10:00:00.000Z" });
});

// As 21:00 em Brasilia a data UTC ja e o dia seguinte: a jornada da noite
// cairia no dia errado.
Deno.test("attendanceDate prefere a data local informada pelo agente", () => {
  assertEquals(attendanceDate("2026-12-03T01:30:00.000Z", "2026-12-02"), "2026-12-02");
});

Deno.test("sem data local informada cai na data UTC, sem quebrar o agente instalado", () => {
  assertEquals(attendanceDate("2026-12-03T01:30:00.000Z"), "2026-12-03");
  assertEquals(attendanceDate("2026-12-03T01:30:00.000Z", null), "2026-12-03");
  assertEquals(attendanceDate("2026-12-03T01:30:00.000Z", "ontem"), "2026-12-03");
  // Formato certo e data inexistente: cai no fallback em vez de derrubar o
  // insert na coluna DATE.
  assertEquals(attendanceDate("2026-12-03T01:30:00.000Z", "2026-13-99"), "2026-12-03");
  assertEquals(attendanceDate("2026-12-03T01:30:00.000Z", "2026-02-30"), "2026-12-03");
  assertEquals(attendanceDate("2026-12-03T01:30:00.000Z", "2026-02-28"), "2026-02-28");
});
