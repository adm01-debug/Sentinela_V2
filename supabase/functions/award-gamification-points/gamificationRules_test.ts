import { assertEquals } from "jsr:@std/assert@1";
import {
  decisaoDeEscopo,
  diaDeAtividade,
  ehAdministrador,
  ehSuperAdministrador,
  MAX_PONTOS_POR_PREMIO,
  pontosValidos,
  progressoDaPremiacao,
  respostaDaPremiacao,
} from "./gamificationRules.ts";

Deno.test("dia de atividade usa Brasilia, nao UTC", () => {
  // 2026-01-02T01:00Z = 2026-01-01 22:00 em Brasilia.
  assertEquals(diaDeAtividade(Date.parse("2026-01-02T01:00:00Z")), "2026-01-01");
});

Deno.test("dia de atividade em horario comercial", () => {
  assertEquals(diaDeAtividade(Date.parse("2026-01-02T15:00:00Z")), "2026-01-02");
});

Deno.test("primeiro premio cria progresso", () => {
  assertEquals(progressoDaPremiacao(null, 50), { total_points: 50, experience: 50, level: 1 });
});

Deno.test("premio que completa a barra sobe de nivel", () => {
  assertEquals(progressoDaPremiacao({ total_points: 100, experience: 400, level: 2 }, 100), {
    total_points: 200,
    experience: 0,
    level: 3,
  });
});

Deno.test("XP acumulado antigo nao infla o nivel a cada premio", () => {
  const r = progressoDaPremiacao({ total_points: 900, experience: 1450, level: 1 }, 60);
  assertEquals(r.level, 4);
  assertEquals(r.experience, 10);
});

Deno.test("total nunca fica negativo", () => {
  assertEquals(
    progressoDaPremiacao({ total_points: null, experience: null, level: null }, 5).total_points,
    5
  );
});

Deno.test("pontos invalidos sao recusados", () => {
  assertEquals(pontosValidos(0), null);
  assertEquals(pontosValidos(-3), null);
  assertEquals(pontosValidos(1.5), null);
  assertEquals(pontosValidos("10"), null);
  assertEquals(pontosValidos(MAX_PONTOS_POR_PREMIO + 1), null);
});

Deno.test("pontos validos passam", () => {
  assertEquals(pontosValidos(10), 10);
});

Deno.test("super admin premia qualquer empresa", () => {
  assertEquals(
    decisaoDeEscopo({ isSuperAdmin: true, callerCompany: "c1", employeeCompany: "c2" }),
    "ok"
  );
});

Deno.test("admin de outra empresa e recusado", () => {
  assertEquals(
    decisaoDeEscopo({ isSuperAdmin: false, callerCompany: "c1", employeeCompany: "c2" }),
    "other_company"
  );
});

Deno.test("funcionario sem empresa e recusado para admin comum", () => {
  assertEquals(
    decisaoDeEscopo({ isSuperAdmin: false, callerCompany: "c1", employeeCompany: null }),
    "unscoped_employee"
  );
});

Deno.test("mesma empresa passa", () => {
  assertEquals(
    decisaoDeEscopo({ isSuperAdmin: false, callerCompany: "c1", employeeCompany: "c1" }),
    "ok"
  );
});

Deno.test("super_admin conta como administrador", () => {
  assertEquals(ehAdministrador(["super_admin"]), true);
  assertEquals(ehSuperAdministrador(["super_admin"]), true);
});

Deno.test("admin comum nao e super", () => {
  assertEquals(ehAdministrador(["admin"]), true);
  assertEquals(ehSuperAdministrador(["admin"]), false);
});

Deno.test("usuario comum nao e admin", () => {
  assertEquals(ehAdministrador(["user"]), false);
});

Deno.test("historico gravado responde 200", () => {
  const r = respostaDaPremiacao({
    pontos: 10,
    progresso: { total_points: 10, experience: 10, level: 1 },
    historicoGravado: true,
    registrosAtualizados: 1,
  });
  assertEquals(r.status, 200);
  assertEquals(r.body.success, true);
});

Deno.test("historico falhando responde 207, nao 500", () => {
  const r = respostaDaPremiacao({
    pontos: 10,
    progresso: { total_points: 10, experience: 10, level: 1 },
    historicoGravado: false,
    registrosAtualizados: 1,
  });
  assertEquals(r.status, 207);
  assertEquals(r.body.history_recorded, false);
});
