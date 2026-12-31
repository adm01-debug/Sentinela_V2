import {
  assertEquals,
  assert,
  assertStringIncludes,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  CIRCUIT_BREAKER_FAILURES,
  MAX_ATTEMPTS,
  backoffMs,
  cefEscape,
  cefLine,
  connectorTokenEnvName,
  excerpt,
  isRetriableStatus,
  prepareRequest,
  type SiemConnectorLike,
  type SiemEventLike,
} from "./siemFormat.ts";

const conn = (over: Partial<SiemConnectorLike> = {}): SiemConnectorLike => ({
  id: "c1",
  name: "Splunk HEC Prod",
  connector_type: "splunk_hec",
  endpoint: "https://splunk.example.com/services/collector",
  timeout_ms: 5000,
  config: {},
  ...over,
});

const event = (over: Partial<SiemEventLike> = {}): SiemEventLike => ({
  id: "ob-1",
  event_type: "security_violation",
  source_table: "security_violations",
  source_id: "sv-1",
  payload: {
    severity: "high",
    violation_type: "blocked_site",
    employee_name: "Fulano",
    ip_address: "10.0.0.5",
    description: "acesso bloqueado",
  },
  enqueued_at: "2026-12-01T10:00:00.000Z",
  ...over,
});

const envWith = (vars: Record<string, string>) => (n: string) => vars[n];
const noEnv = () => undefined;

Deno.test("nome da variavel de ambiente derivado do nome do conector", () => {
  assertEquals(connectorTokenEnvName("Splunk HEC Prod"), "SIEM_TOKEN_SPLUNK_HEC_PROD");
  assertEquals(connectorTokenEnvName("Sentinel — produção"), "SIEM_TOKEN_SENTINEL_PRODUCAO");
  assertEquals(connectorTokenEnvName("  "), "SIEM_TOKEN_DEFAULT");
});

Deno.test("endpoint udp/tcp vai para dead_letter com motivo, nao fica em retry", () => {
  const r = prepareRequest(
    conn({ connector_type: "syslog_cef", endpoint: "udp://10.0.0.1:514" }),
    event(),
    noEnv
  );
  assert(!r.ok);
  if (!r.ok) {
    assertEquals(r.retriable, false);
    assertStringIncludes(r.reason, "nao suportado pelo runtime");
  }
});

Deno.test("credencial ausente e erro de configuracao, com o nome do secret na mensagem", () => {
  const r = prepareRequest(conn(), event(), noEnv);
  assert(!r.ok);
  if (!r.ok) {
    assertEquals(r.retriable, false);
    assertStringIncludes(r.reason, "SIEM_TOKEN_SPLUNK_HEC_PROD");
  }
});

Deno.test("config.token_env sobrepoe o nome derivado quando segue SIEM_TOKEN_*", () => {
  const r = prepareRequest(
    conn({ config: { token_env: "SIEM_TOKEN_MEU" } }),
    event(),
    envWith({ SIEM_TOKEN_MEU: "abc" })
  );
  assert(r.ok);
  if (r.ok) assertEquals(r.request.headers.Authorization, "Splunk abc");
});

// O admin da empresa escreve `siem_connectors.config` pela tela de conectores.
// Sem lista branca, token_env = "SUPABASE_SERVICE_ROLE_KEY" + endpoint proprio
// entregava a chave mestra do banco no header Authorization.
Deno.test("token_env fora de SIEM_TOKEN_* e recusado: nao da para exfiltrar outro secret", () => {
  for (const nome of [
    "SUPABASE_SERVICE_ROLE_KEY",
    "SUPABASE_ANON_KEY",
    "RESEND_API_KEY",
    "siem_token_minusculo",
    "SIEM_TOKEN",
    "SIEM_TOKEN_A B",
    "SIEM_TOKEN_A;B",
  ]) {
    const r = prepareRequest(
      conn({ config: { token_env: nome } }),
      event(),
      envWith({
        [nome]: "segredo-que-nao-deve-sair",
        SIEM_TOKEN_SPLUNK_HEC_PROD: "tok",
      })
    );
    assert(!r.ok, `${nome} deveria ser recusado`);
    if (!r.ok) {
      assertEquals(r.retriable, false);
      assertStringIncludes(r.reason, "recusado");
      assert(
        !r.reason.includes("segredo-que-nao-deve-sair"),
        "o motivo nao pode conter o valor do secret"
      );
    }
  }
});

Deno.test("token_env vazio ou em branco cai no nome derivado, sem recusar", () => {
  const r = prepareRequest(
    conn({ config: { token_env: "   " } }),
    event(),
    envWith({ SIEM_TOKEN_SPLUNK_HEC_PROD: "tok" })
  );
  assert(r.ok);
  if (r.ok) assertEquals(r.request.headers.Authorization, "Splunk tok");
});

Deno.test("splunk_hec: envelope HEC com time em segundos e index opcional", () => {
  const r = prepareRequest(
    conn({ config: { index: "sentinela", sourcetype: "sentinela:violation" } }),
    event(),
    envWith({ SIEM_TOKEN_SPLUNK_HEC_PROD: "tok" })
  );
  assert(r.ok);
  if (!r.ok) return;
  const body = JSON.parse(r.request.body);
  assertEquals(body.time, Math.floor(Date.parse("2026-12-01T10:00:00.000Z") / 1000));
  assertEquals(body.index, "sentinela");
  assertEquals(body.sourcetype, "sentinela:violation");
  assertEquals(body.event.event_type, "security_violation");
  assertEquals(body.event.outbox_id, "ob-1");
  assertEquals(body.event.employee_name, "Fulano");
});

Deno.test("microsoft_sentinel: array de registros com Bearer e stream opcional", () => {
  const r = prepareRequest(
    conn({
      name: "Sentinel",
      connector_type: "microsoft_sentinel",
      endpoint: "https://dce.example.com/dataCollectionRules/x/streams/y?api-version=2023-01-01",
      config: { stream_name: "Custom-Sentinela_CL" },
    }),
    event(),
    envWith({ SIEM_TOKEN_SENTINEL: "bear" })
  );
  assert(r.ok);
  if (!r.ok) return;
  assertEquals(r.request.headers.Authorization, "Bearer bear");
  assertEquals(r.request.headers["x-ms-stream-name"], "Custom-Sentinela_CL");
  const body = JSON.parse(r.request.body);
  assert(Array.isArray(body));
  assertEquals(body[0].TimeGenerated, "2026-12-01T10:00:00.000Z");
  assertEquals(body[0].OutboxId, "ob-1");
});

Deno.test("syslog_cef: linha CEF com severidade mapeada e texto puro", () => {
  const r = prepareRequest(
    conn({ name: "CEF", connector_type: "syslog_cef", endpoint: "https://cef.example.com/in" }),
    event(),
    noEnv
  );
  assert(r.ok);
  if (!r.ok) return;
  assertEquals(r.request.headers["Content-Type"], "text/plain; charset=utf-8");
  // high -> 8
  assertStringIncludes(
    r.request.body,
    "CEF:0|Sentinela|Sentinela V2|2|security_violation|blocked_site|8|"
  );
  assertStringIncludes(r.request.body, "suser=Fulano");
  assertStringIncludes(r.request.body, "src=10.0.0.5");
});

Deno.test("generic_webhook: funciona sem credencial e nao inventa Authorization", () => {
  const r = prepareRequest(
    conn({
      name: "Webhook",
      connector_type: "generic_webhook",
      endpoint: "https://hook.example.com",
    }),
    event(),
    noEnv
  );
  assert(r.ok);
  if (!r.ok) return;
  assertEquals(r.request.headers.Authorization, undefined);
  assertEquals(JSON.parse(r.request.body).outbox_id, "ob-1");
});

Deno.test("headers extras do config entram, mas nao podem sobrescrever Authorization", () => {
  const r = prepareRequest(
    conn({
      name: "Webhook",
      connector_type: "generic_webhook",
      endpoint: "https://hook.example.com",
      config: { headers: { "X-Tenant": "acme", Authorization: "Bearer invadido" } },
    }),
    event(),
    envWith({ SIEM_TOKEN_WEBHOOK: "legitimo" })
  );
  assert(r.ok);
  if (!r.ok) return;
  assertEquals(r.request.headers["X-Tenant"], "acme");
  assertEquals(r.request.headers.Authorization, "Bearer legitimo");
});

Deno.test('CEF nao emite "undefined" para campo ausente', () => {
  const r = prepareRequest(
    conn({ name: "CEF", connector_type: "syslog_cef", endpoint: "https://cef.example.com/in" }),
    event({ payload: { severity: "low" } }),
    noEnv
  );
  assert(r.ok);
  if (!r.ok) return;
  assertEquals(r.request.body.includes("undefined"), false);
  assertEquals(r.request.body.includes("null"), false);
});

Deno.test("CEF escapa barra, igual e nova linha nas extensoes", () => {
  assertEquals(cefEscape("a=b"), "a\\=b");
  assertEquals(cefEscape("c:\\temp"), "c:\\\\temp");
  assertEquals(cefEscape("linha1\nlinha2"), "linha1 linha2");
  const line = cefLine(event({ payload: { severity: "critical", description: "x=1\ny=2" } }));
  assertStringIncludes(line, "msg=x\\=1 y\\=2");
  assertStringIncludes(line, "|10|");
});

Deno.test("backoff cresce exponencialmente e tem teto de 1h", () => {
  assertEquals(backoffMs(0), 60_000);
  assertEquals(backoffMs(1), 120_000);
  assertEquals(backoffMs(5), 32 * 60_000);
  assertEquals(backoffMs(6), 60 * 60_000);
  assertEquals(backoffMs(99), 60 * 60_000);
  assertEquals(backoffMs(-5), 60_000);
});

Deno.test("so 408, 429 e 5xx valem retry", () => {
  assertEquals(isRetriableStatus(408), true);
  assertEquals(isRetriableStatus(429), true);
  assertEquals(isRetriableStatus(500), true);
  assertEquals(isRetriableStatus(503), true);
  assertEquals(isRetriableStatus(400), false);
  assertEquals(isRetriableStatus(401), false);
  assertEquals(isRetriableStatus(404), false);
});

Deno.test("excerpt corta sem estourar a coluna de log", () => {
  assertEquals(excerpt("abc", 10), "abc");
  assertEquals(excerpt("a".repeat(20), 10).length, 11);
});

Deno.test("limites documentados batem com o que a funcao usa", () => {
  assertEquals(MAX_ATTEMPTS, 6);
  assertEquals(CIRCUIT_BREAKER_FAILURES, 10);
});

// No cabecalho CEF o separador e o `|`. Um `classifier_code` com pipe criava
// campos a mais, o coletor recusava a linha e o painel seguia mostrando 100%
// de entrega.
Deno.test("cefLine escapa o pipe no cabecalho e mantem 7 campos", () => {
  const linha = cefLine({
    id: "1",
    event_type: "violation.created",
    source_table: "security_violations",
    source_id: "s",
    enqueued_at: "2026-12-02T10:00:00.000Z",
    payload: { classifier_code: "CPF|CNPJ=mascarado", severity: "critical" },
  });
  const cabecalho = linha.slice(0, linha.lastIndexOf("|"));
  const campos = cabecalho.split(/(?<!\\)\|/);
  assertEquals(campos.length, 7, `cabecalho partido em ${campos.length}: ${cabecalho}`);
  assertStringIncludes(campos[5], "CPF\\|CNPJ");
  assert(!campos[5].includes("\\="), "no cabecalho o = e literal, nao escapado");
});
