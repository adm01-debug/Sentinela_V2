import { assertEquals, assert } from "jsr:@std/assert@1";
import {
  assuntoDoRelatorio,
  destinatariosValidos,
  janelaDoRelatorio,
  proximaExecucao,
  resumoDeAtividade,
  resumoDeProdutividade,
  resumoDeViolacoes,
  resumoExecutivo,
  tipoDoRelatorio,
} from "./scheduledReportRules.ts";

Deno.test("tipo custom do formulario vira summary calculavel", () => {
  assertEquals(tipoDoRelatorio("custom"), "summary");
});

Deno.test("activity e summary passam a ter calculo", () => {
  assertEquals(tipoDoRelatorio("activity"), "activity");
  assertEquals(tipoDoRelatorio("summary"), "summary");
});

Deno.test("tipo sem calculo devolve null em vez de relatorio vazio", () => {
  assertEquals(tipoDoRelatorio("inexistente"), null);
  assertEquals(tipoDoRelatorio(null), null);
});

Deno.test("janela padrao e 24h", () => {
  assertEquals(janelaDoRelatorio(undefined).janela, "24h");
  assertEquals(janelaDoRelatorio({}).janela, "24h");
});

Deno.test("janela 7 e 30 dias vem de filters", () => {
  assertEquals(janelaDoRelatorio({ period_days: 7 }).janela, "7d");
  assertEquals(janelaDoRelatorio({ period_days: 30 }).janela, "30d");
  assertEquals(janelaDoRelatorio({ period: 30 }).janela, "30d");
});

Deno.test("inicio da janela respeita os dias", () => {
  const { inicio } = janelaDoRelatorio({ period_days: 7 });
  const dias = (Date.now() - inicio.getTime()) / 86400000;
  assert(dias > 6.9 && dias < 7.1);
});

Deno.test("janela com valor invalido cai em 24h", () => {
  assertEquals(janelaDoRelatorio({ period_days: "abc" }).janela, "24h");
  assertEquals(janelaDoRelatorio({ period_days: -5 }).janela, "24h");
});

Deno.test("resumo de violacoes conta severidade e status", () => {
  const r = resumoDeViolacoes([
    { severity: "critical", status: "open" },
    { severity: "critical", status: "resolved" },
    { severity: "low", status: "open" },
    { severity: null, status: null },
  ]);
  assertEquals(r.total, 4);
  assertEquals(r.porSeveridade.critical, 2);
  assertEquals(r.porStatus.open, 2);
  assertEquals(r.porSeveridade.desconhecida, 1);
});

Deno.test("produtividade usa produtivo/(produtivo+improvutivo)", () => {
  const r = resumoDeProdutividade([
    {
      employee_name: "Ana",
      productive_time_seconds: 300,
      unproductive_time_seconds: 100,
      neutral_time_seconds: 50,
    },
    { employee_name: "ana", productive_time_seconds: 100, unproductive_time_seconds: 0 },
  ]);
  assertEquals(r.colaboradores, 1);
  assertEquals(r.produtivo_segundos, 400);
  assertEquals(r.taxa_produtiva, 80);
});

Deno.test("produtividade sem base devolve null em vez de zero enganoso", () => {
  assertEquals(
    resumoDeProdutividade([{ productive_time_seconds: 0, unproductive_time_seconds: 0 }])
      .taxa_produtiva,
    null
  );
  assertEquals(resumoDeProdutividade([]).taxa_produtiva, null);
});

Deno.test("tempo negativo vindo do agente nao reduz o total", () => {
  const r = resumoDeProdutividade([
    { productive_time_seconds: 100, unproductive_time_seconds: -50 },
  ]);
  assertEquals(r.improvutivo_segundos, 0);
  assertEquals(r.taxa_produtiva, 100);
});

Deno.test("atividade agrega teclas e tempo por colaborador distinto", () => {
  const r = resumoDeAtividade([
    { employee_name: "Ana", keystrokes_count: 100, active_time_seconds: 60, idle_time_seconds: 10 },
    { employee_name: "ANA", keystrokes_count: 50, active_time_seconds: 20, idle_time_seconds: 0 },
    { employee_name: "Bruno", keystrokes_count: 30 },
  ]);
  assertEquals(r.colaboradores, 2);
  assertEquals(r.amostras, 3);
  assertEquals(r.teclas, 180);
  assertEquals(r.ativo_segundos, 80);
});

Deno.test("resumo executivo sem violacao diz isso em texto", () => {
  const r = resumoExecutivo({});
  assertEquals(r.violacoes.total, 0);
  assert(r.destaques[0].includes("Nenhuma violacao"));
});

Deno.test("resumo executivo destaca criticas", () => {
  const r = resumoExecutivo({
    violacoes: [{ severity: "critical" }, { severity: "critical" }, { severity: "low" }],
  });
  assert(r.destaques[0].includes("3 violacao(oes)"));
  assert(r.destaques[0].includes("2 critica(s)"));
});

Deno.test("resumo executivo junta as tres fontes", () => {
  const r = resumoExecutivo({
    produtividade: [{ productive_time_seconds: 90, unproductive_time_seconds: 10 }],
    atividade: [{ employee_name: "Ana", keystrokes_count: 10 }],
  });
  assert(r.destaques.some((d) => d.includes("90%")));
  assert(r.destaques.some((d) => d.includes("1 colaborador")));
});

Deno.test("proxima execucao diaria cai para amanha quando o horario passou", () => {
  const agora = new Date("2026-12-03T10:00:00");
  const p = proximaExecucao("daily", { schedule_time: "08:00" }, agora);
  assert(p);
  assertEquals(p.getDate(), 4);
  assertEquals(p.getHours(), 8);
});

Deno.test("proxima execucao diaria fica hoje quando o horario nao chegou", () => {
  const agora = new Date("2026-12-03T06:00:00");
  const p = proximaExecucao("daily", { schedule_time: "08:30" }, agora);
  assert(p);
  assertEquals(p.getDate(), 3);
  assertEquals(p.getMinutes(), 30);
});

Deno.test("proxima execucao semanal usa 1-7 do formulario", () => {
  // 2026-12-03 e quinta (getDay 4). Segunda (1) deve cair em 07/12.
  const agora = new Date("2026-12-03T10:00:00");
  const p = proximaExecucao("weekly", { schedule_time: "09:00", schedule_day: 1 }, agora);
  assert(p);
  assertEquals(p.getDay(), 1);
  assertEquals(p.getDate(), 7);
});

Deno.test("semanal no mesmo dia com horario futuro fica hoje", () => {
  const agora = new Date("2026-12-03T06:00:00"); // quinta
  const p = proximaExecucao("weekly", { schedule_time: "09:00", schedule_day: 4 }, agora);
  assert(p);
  assertEquals(p.getDate(), 3);
});

Deno.test("mensal pula para o mes seguinte quando o dia ja passou", () => {
  const agora = new Date("2026-12-20T10:00:00");
  const p = proximaExecucao("monthly", { schedule_time: "09:00", schedule_day: 5 }, agora);
  assert(p);
  assertEquals(p.getMonth(), 0); // janeiro
  assertEquals(p.getDate(), 5);
});

Deno.test("schedule desconhecido nao agenda nada", () => {
  assertEquals(proximaExecucao("quando_quiser", {}, new Date()), null);
  assertEquals(proximaExecucao(null, {}, new Date()), null);
});

Deno.test("horario invalido nao quebra o agendamento", () => {
  const p = proximaExecucao("daily", { schedule_time: "xx:yy" }, new Date("2026-12-03T10:00:00"));
  assert(p);
  assertEquals(p.getHours(), 0);
});

Deno.test("destinatarios descartam email invalido", () => {
  assertEquals(destinatariosValidos(["a@b.com", "sem-arroba", "", null, "c@d.org"]), [
    "a@b.com",
    "c@d.org",
  ]);
});

Deno.test("destinatarios removem duplicado ignorando caixa", () => {
  assertEquals(destinatariosValidos(["A@B.com", "a@b.COM"]), ["a@b.com"]);
});

Deno.test("destinatarios aceitam string solta", () => {
  assertEquals(destinatariosValidos("x@y.com"), ["x@y.com"]);
});

Deno.test("assunto tira quebra de linha do nome", () => {
  const a = assuntoDoRelatorio("Resumo\nSemanal", "7d");
  assertEquals(a.includes("\n"), false);
  assertEquals(a, "[Sentinela] Resumo Semanal - ultimos 7d");
});

Deno.test("assunto sem nome nao fica vazio", () => {
  assertEquals(assuntoDoRelatorio(null, "24h"), "[Sentinela] Relatorio - ultimos 24h");
});
