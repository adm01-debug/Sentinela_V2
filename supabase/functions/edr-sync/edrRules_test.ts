import { assertEquals, assertNotEquals } from "jsr:@std/assert@1";
import {
  acaoPermitida,
  consoleSuspeito,
  ehModoValido,
  janelaImportacao,
  lerCrowdstrike,
  lerDefender,
  lerDeteccao,
  lerSentinelone,
  proximoPausadoEm,
  separarImportaveis,
  validarEndpoint,
} from "./edrRules.ts";

Deno.test("endpoint: aceita console https real", () => {
  const r = validarEndpoint("https://api.crowdstrike.com");
  assertEquals(r.ok, true);
  assertEquals(r.url, "https://api.crowdstrike.com");
});

Deno.test("endpoint: barra http puro (credencial trafegaria em claro)", () => {
  assertEquals(validarEndpoint("http://api.crowdstrike.com").motivo, "endpoint_exige_https");
});

Deno.test("endpoint: barra metadata da cloud e loopback (SSRF)", () => {
  assertEquals(validarEndpoint("https://169.254.169.254/latest/meta-data").ok, false);
  assertEquals(validarEndpoint("https://127.0.0.1:8080").motivo, "endpoint_interno_bloqueado");
  assertEquals(validarEndpoint("https://localhost").ok, false);
  assertEquals(validarEndpoint("https://10.0.0.5").ok, false);
  assertEquals(validarEndpoint("https://192.168.1.1").ok, false);
  assertEquals(validarEndpoint("https://172.16.0.1").ok, false);
});

Deno.test("endpoint: 172.x fora da faixa privada continua valido", () => {
  assertEquals(validarEndpoint("https://172.32.0.1.example.com").ok, true);
});

Deno.test("endpoint: hostname sem dominio e invalido", () => {
  assertEquals(validarEndpoint("https://falcon").motivo, "endpoint_sem_dominio");
});

Deno.test("endpoint: entrada vazia ou lixo nao explode", () => {
  assertEquals(validarEndpoint("").motivo, "endpoint_ausente");
  assertEquals(validarEndpoint(null).motivo, "endpoint_ausente");
  assertEquals(validarEndpoint("nao-e-url").motivo, "endpoint_invalido");
});

Deno.test("endpoint: barra ipv6 literal", () => {
  assertEquals(validarEndpoint("https://[::1]/").ok, false);
});

Deno.test("janela: default 7 dias, teto de 90, piso de 1", () => {
  const agora = new Date("2026-12-23T12:00:00Z");
  assertEquals(janelaImportacao(undefined, agora).dias, 7);
  assertEquals(janelaImportacao(500, agora).dias, 90);
  assertEquals(janelaImportacao(0, agora).dias, 1);
  assertEquals(janelaImportacao(-10, agora).dias, 1);
  const j = janelaImportacao(2, agora);
  assertEquals(j.ate, "2026-12-23T12:00:00.000Z");
  assertEquals(j.de, "2026-12-21T12:00:00.000Z");
});

Deno.test("crowdstrike: le detection_id, hostname e severidade", () => {
  const r = lerCrowdstrike({
    detection_id: "ldt:abc",
    hostname: "PC-FIN-01",
    device_id: "dev1",
    max_severity_displayname: "High",
    detection_name: "Credential Dumping",
    technique_id: "T1003",
    local_ip: "192.168.0.5",
    created_timestamp: "2026-12-23T10:00:00Z",
  });
  assertEquals(r?.id_externo, "ldt:abc");
  assertEquals(r?.hostname, "PC-FIN-01");
  assertEquals(r?.host_id, "dev1");
  assertEquals(r?.severidade_bruta, "High");
  assertEquals(r?.tecnica_mitre, "T1003");
  assertEquals(r?.ip_origem, "192.168.0.5");
});

Deno.test("crowdstrike: sem id nao vira deteccao", () => {
  assertEquals(lerCrowdstrike({ hostname: "x" }), null);
});

Deno.test("sentinelone: desce no agentRealtimeInfo e pega ip dos indicators", () => {
  const r = lerSentinelone({
    id: "s1-1",
    agentRealtimeInfo: { agentComputerName: "NB-RH-02", agentId: "ag-9" },
    threatInfo: { threatName: "Ransomware", threatLevel: "critical", techniqueId: "T1486" },
    indicators: [{ value: "10.1.2.3" }],
    createdAt: "2026-12-23T09:00:00Z",
  });
  assertEquals(r?.hostname, "NB-RH-02");
  assertEquals(r?.host_id, "ag-9");
  assertEquals(r?.titulo, "Ransomware");
  assertEquals(r?.severidade_bruta, "critical");
  assertEquals(r?.ip_origem, "10.1.2.3");
});

Deno.test("sentinelone: sem agentRealtimeInfo nao explode", () => {
  const r = lerSentinelone({ id: "s1-2" });
  assertEquals(r?.hostname, null);
  assertEquals(r?.titulo, "Deteccao SentinelOne");
});

Deno.test("defender: le deviceName, severity e deviceId", () => {
  const r = lerDefender({
    id: "d-1",
    deviceName: "SRV-AD-01",
    deviceId: "guid-1",
    severity: "High",
    title: "Brute force",
    mitreTechnique: "T1110",
    localIp: "192.168.0.10",
    createdDateTime: "2026-12-23T08:00:00Z",
  });
  assertEquals(r?.hostname, "SRV-AD-01");
  assertEquals(r?.host_id, "guid-1");
  assertEquals(r?.severidade_bruta, "High");
  assertEquals(r?.ip_origem, "192.168.0.10");
});

Deno.test("lerDeteccao roteia por fornecedor e devolve null para desconhecido", () => {
  assertEquals(lerDeteccao("defender", { id: "x" })?.id_externo, "x");
  assertEquals(lerDeteccao("kaspersky" as never, { id: "x" }), null);
});

Deno.test("importaveis: descarta sem hostname e conta o descarte", () => {
  const { validas, descartadas } = separarImportaveis([
    {
      id_externo: "1",
      hostname: "pc-a",
      host_id: null,
      severidade_bruta: "low",
      titulo: "t",
      tecnica_mitre: null,
      ip_origem: null,
      ip_destino: null,
      ocorrida_em: "x",
      bruto: {},
    },
    {
      id_externo: "2",
      hostname: "   ",
      host_id: null,
      severidade_bruta: "low",
      titulo: "t",
      tecnica_mitre: null,
      ip_origem: null,
      ip_destino: null,
      ocorrida_em: "x",
      bruto: {},
    },
    null,
  ]);
  assertEquals(validas.length, 1);
  assertEquals(descartadas, 2);
});

Deno.test("acao: isolamento exige permissao ligada no console", () => {
  assertEquals(acaoPermitida("isolar_host", false).ok, false);
  assertEquals(acaoPermitida("isolar_host", false).motivo, "isolamento_desabilitado_no_console");
  assertEquals(acaoPermitida("isolar_host", true).ok, true);
  assertEquals(acaoPermitida("liberar_host", false).ok, true);
  assertEquals(acaoPermitida("coletar_triagem", false).ok, true);
});

Deno.test("circuit breaker: so pausa na terceira falha", () => {
  const agora = new Date("2026-12-23T12:00:00Z");
  assertEquals(proximoPausadoEm(1, agora), null);
  assertEquals(proximoPausadoEm(2, agora), null);
  assertNotEquals(proximoPausadoEm(3, agora), null);
  assertEquals(proximoPausadoEm(3, agora), "2026-12-23T12:15:00.000Z");
});

Deno.test("circuit breaker: pausa expirada nao bloqueia mais", () => {
  const agora = new Date("2026-12-23T12:00:00Z");
  assertEquals(consoleSuspeito("2026-12-23T11:59:00Z", agora), false);
  assertEquals(consoleSuspeito("2026-12-23T12:01:00Z", agora), true);
  assertEquals(consoleSuspeito(null, agora), false);
});

Deno.test("modo: so importar, acionar e testar", () => {
  assertEquals(ehModoValido("importar"), true);
  assertEquals(ehModoValido("apagar_tudo"), false);
  assertEquals(ehModoValido(undefined), false);
});
