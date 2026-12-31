import { assertEquals, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  DLP_ALERT_MIN_SEVERITY,
  buildDlpAlert,
  dispatchDlpAlerts,
  normalizeSeverity,
  shouldAlert,
} from "./dlpAlert.ts";

Deno.test("limiar de notificacao: high e critical sim, low e medium nao", () => {
  assertEquals(DLP_ALERT_MIN_SEVERITY, "high");
  assertEquals(shouldAlert("critical"), true);
  assertEquals(shouldAlert("high"), true);
  assertEquals(shouldAlert("medium"), false);
  assertEquals(shouldAlert("low"), false);
});

Deno.test("severidade desconhecida cai em medium, nao notifica e nao quebra", () => {
  assertEquals(normalizeSeverity("URGENTISSIMO"), "medium");
  assertEquals(normalizeSeverity(null), "medium");
  assertEquals(normalizeSeverity(undefined), "medium");
  assertEquals(shouldAlert(null), false);
});

Deno.test("payload respeita os obrigatorios do ViolationAlertSchema", () => {
  // process-violation-alert/index.ts:12 exige z.string().min(1) em
  // employee_name, violation_type, policy_name: string vazia viraria 400 e o
  // alerta se perderia em silencio.
  const alert = buildDlpAlert({ severity: "critical" });
  assertEquals(alert.employee_name, "Desconhecido");
  assertEquals(alert.violation_type, "DLP: clipboard");
  assertEquals(alert.policy_name, "Politica DLP");
  assertEquals(alert.severity, "critical");
  assertEquals(alert.notify_managers, true);
  assert(alert.employee_name.length > 0);
  assert(alert.violation_type.length > 0);
  assert(alert.policy_name.length > 0);
});

Deno.test("classifier entra no tipo e na politica quando existe", () => {
  const alert = buildDlpAlert({
    severity: "high",
    classifier_code: "PAN_CREDIT_CARD",
    employee_name: "Fulano",
    device_name: "NB-01",
  });
  assertEquals(alert.violation_type, "DLP: PAN_CREDIT_CARD");
  assertEquals(alert.policy_name, "Politica DLP PAN_CREDIT_CARD");
  assertEquals(alert.employee_name, "Fulano");
  assertEquals(alert.device, "NB-01");
});

Deno.test("descricao junta contexto e fica sem campo ausente", () => {
  const alert = buildDlpAlert({
    severity: "high",
    app_name: "Chrome",
    window_title: "Painel",
    match_count: 3,
    match_summary: "3 cartoes",
    action_taken: "block",
  });
  assertEquals(
    alert.description,
    "app: Chrome · janela: Painel · 3 ocorrencias · 3 cartoes · acao do agente: block"
  );
  assertEquals(buildDlpAlert({ severity: "high" }).description, undefined);
});

Deno.test("descricao respeita o limite de 2000 do schema", () => {
  const alert = buildDlpAlert({ severity: "high", match_summary: "x".repeat(5000) });
  assert((alert.description ?? "").length <= 2000);
});

Deno.test("dispatch notifica so o que passa do limiar", async () => {
  const chamadas: Array<Record<string, unknown>> = [];
  const r = await dispatchDlpAlerts(
    (_fn, body) => {
      chamadas.push(body);
      return Promise.resolve();
    },
    [
      { severity: "low" },
      { severity: "medium" },
      { severity: "high", classifier_code: "CPF" },
      { severity: "critical", classifier_code: "PAN" },
    ]
  );
  assertEquals(r.alerted, 2);
  assertEquals(r.errors, []);
  assertEquals(chamadas.length, 2);
  assertEquals(chamadas[0].violation_type, "DLP: CPF");
  assertEquals(chamadas[1].violation_type, "DLP: PAN");
});

Deno.test("erro do invoke nao lanca: a ingestao do incidente nao pode cair", async () => {
  const r = await dispatchDlpAlerts(() => {
    throw new Error("rede fora");
  }, [{ severity: "critical" }]);
  assertEquals(r.alerted, 0);
  assertEquals(r.errors, ["rede fora"]);
});

Deno.test("resposta com campo error conta como falha, nao como alerta enviado", async () => {
  const r = await dispatchDlpAlerts(
    () => Promise.resolve({ error: "schema invalido" }),
    [{ severity: "high" }]
  );
  assertEquals(r.alerted, 0);
  assertEquals(r.errors, ["schema invalido"]);
});

Deno.test("lista vazia nao chama nada", async () => {
  let chamou = false;
  const r = await dispatchDlpAlerts(() => {
    chamou = true;
    return Promise.resolve();
  }, []);
  assertEquals(r.alerted, 0);
  assertEquals(chamou, false);
});

// Sem company_id no payload, a violacao nasce com `company_id NULL` e a policy
// RESTRICTIVE de 20261125193000 (`company_id IS NULL OR ...`) a torna legivel
// por qualquer usuario autenticado, de qualquer empresa. O trigger
// `preenche_company_id` nao salva: ele casa `employees.name` por igualdade
// exata, e o nome vem do agente (ou e o fallback "Desconhecido").
Deno.test("buildDlpAlert leva a empresa do incidente adiante", () => {
  const alerta = buildDlpAlert({
    company_id: "11111111-1111-1111-1111-111111111111",
    severity: "critical",
    classifier_code: "CPF",
    employee_name: "DESKTOP-01\\joao",
  });
  assertEquals(alerta.company_id, "11111111-1111-1111-1111-111111111111");
});

Deno.test("buildDlpAlert sem empresa nao inventa string vazia", () => {
  assertEquals(buildDlpAlert({ severity: "high" }).company_id, undefined);
  assertEquals(buildDlpAlert({ severity: "high", company_id: null }).company_id, undefined);
});

Deno.test("buildDlpAlert mantem a empresa mesmo com nome de funcionario ausente", () => {
  const alerta = buildDlpAlert({ company_id: "22222222-2222-2222-2222-222222222222" });
  assertEquals(alerta.employee_name, "Desconhecido");
  assertEquals(alerta.company_id, "22222222-2222-2222-2222-222222222222");
});
