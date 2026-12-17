import {
  assert,
  assertEquals,
  assertStringIncludes,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import { cutoffIso, globalCompanyFilter, splitPolicies } from "./retention.ts";

const DIA = 86_400_000;
const AGORA = Date.UTC(2026, 0, 15, 12, 0, 0);

Deno.test("corte: 90 dias antes de agora", () => {
  assertEquals(cutoffIso(90, AGORA), new Date(AGORA - 90 * DIA).toISOString());
});

Deno.test("corte: 0 dias vence exatamente agora (nao apaga o de hoje)", () => {
  assertEquals(cutoffIso(0, AGORA), new Date(AGORA).toISOString());
});

Deno.test("corte: retencao maior gera corte mais antigo, apagando menos", () => {
  const corte30 = Date.parse(cutoffIso(30, AGORA));
  const corte365 = Date.parse(cutoffIso(365, AGORA));
  assert(corte365 < corte30, "retencao longa deve produzir uma data de corte mais antiga");
});

Deno.test("corte: 1 dia subtrai exatamente 24h, nunca 24h e 1 minuto", () => {
  assertEquals(Date.parse(cutoffIso(1, AGORA)) - Date.parse(cutoffIso(0, AGORA)), -DIA);
});

Deno.test("politicas: sem nenhuma cadastrada cai no padrao de 90 dias", () => {
  assertEquals(splitPolicies(null, 90), { globalDays: 90, perCompany: [] });
  assertEquals(splitPolicies([], 90), { globalDays: 90, perCompany: [] });
});

Deno.test("politicas: a global e a que tem company_id nulo", () => {
  const { globalDays } = splitPolicies(
    [
      { company_id: null, retention_days: 180 },
      { company_id: "emp-a", retention_days: 7 },
    ],
    90
  );
  assertEquals(globalDays, 180);
});

Deno.test("politicas: sem global cadastrada, o padrao de 90 dias vale", () => {
  const { globalDays } = splitPolicies([{ company_id: "emp-a", retention_days: 7 }], 90);
  assertEquals(globalDays, 90);
});

Deno.test("politicas: empresa entra na lista propria, nao na global", () => {
  const { perCompany } = splitPolicies(
    [
      { company_id: null, retention_days: 180 },
      { company_id: "emp-a", retention_days: 7 },
    ],
    90
  );
  assertEquals(perCompany.length, 1);
  assertEquals(perCompany[0].company_id, "emp-a");
});

Deno.test("filtro global: sem politica propria nao restringe nada", () => {
  assertEquals(globalCompanyFilter([]), null);
});

Deno.test("filtro global: exclui as empresas ja tratadas pela politica propria", () => {
  const filtro = globalCompanyFilter([{ company_id: "emp-a", retention_days: 7 }]);
  assertStringIncludes(filtro!, "company_id.is.null");
  assertStringIncludes(filtro!, "company_id.not.in.(emp-a)");
});

Deno.test("filtro global: nao deixa a empresa com retencao longa cair na regra curta", () => {
  const perCompany = [{ company_id: "emp-longa", retention_days: 365 }];
  const filtro = globalCompanyFilter(perCompany)!;
  assertEquals(filtro.includes("emp-longa"), true);
  assertEquals(filtro.startsWith("company_id.is.null"), true);
});

Deno.test("filtro global: varias empresas preservam a ordem e cabem na lista", () => {
  const filtro = globalCompanyFilter([
    { company_id: "emp-a", retention_days: 7 },
    { company_id: "emp-b", retention_days: 30 },
  ])!;
  assertStringIncludes(filtro, "company_id.not.in.(emp-a,emp-b)");
});
