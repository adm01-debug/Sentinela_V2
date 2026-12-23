import { assertEquals, assertThrows } from "jsr:@std/assert@1";
import {
  acaoEhDestrutiva,
  agruparPorHost,
  correlacionarDeteccao,
  ehAcaoValida,
  ehFornecedorValido,
  ehIpv4Valido,
  escalonarSeveridade,
  extrairHostId,
  ipServeParaCorrelacionar,
  montarPedidoAcao,
  normalizarHostname,
  normalizarSeveridade,
  resumirSaude,
  severidadeDoCaso,
  type EdrDeteccao,
} from "./edr.ts";

function deteccao(over: Partial<EdrDeteccao> = {}): EdrDeteccao {
  return {
    id_externo: "d-1",
    fornecedor: "crowdstrike",
    hostname: "pc-financeiro-01",
    host_id: "aid-1",
    severidade: "medium",
    titulo: "Suspicious PowerShell",
    tecnica_mitre: "T1059.001",
    ip_origem: null,
    ip_destino: null,
    ocorrida_em: "2026-12-23T10:00:00Z",
    bruto: {},
    ...over,
  };
}

Deno.test("severidade: cada console mapeia para a escala unica do Sentinela", () => {
  assertEquals(normalizarSeveridade("crowdstrike", "Informational"), "low");
  assertEquals(normalizarSeveridade("sentinelone", "CRITICAL"), "critical");
  assertEquals(normalizarSeveridade("defender", "High"), "high");
});

Deno.test("severidade: valor desconhecido sobe para medium, nunca cai para low", () => {
  assertEquals(normalizarSeveridade("crowdstrike", "banana"), "medium");
  assertEquals(normalizarSeveridade("defender", ""), "medium");
  assertEquals(normalizarSeveridade("defender", null), "medium");
  assertEquals(normalizarSeveridade("defender", 42), "medium");
});

Deno.test("hostname: normaliza maiuscula, dominio e sufixo", () => {
  assertEquals(normalizarHostname("PC-FINANCEIRO-01.corp.local"), "pc-financeiro-01");
  assertEquals(normalizarHostname("  NOTEBOOK-ANA  "), "notebook-ana");
  assertEquals(normalizarHostname("a".repeat(300))?.length, 128);
  assertEquals(normalizarHostname(""), null);
  assertEquals(normalizarHostname("   "), null);
  assertEquals(normalizarHostname(null), null);
});

Deno.test("ipv4: aceita faixa valida e rejeita octeto fora de 0-255", () => {
  assertEquals(ehIpv4Valido("192.168.1.10"), true);
  assertEquals(ehIpv4Valido("255.255.255.255"), true);
  assertEquals(ehIpv4Valido("256.1.1.1"), false);
  assertEquals(ehIpv4Valido("1.2.3"), false);
  assertEquals(ehIpv4Valido("abc"), false);
  assertEquals(ehIpv4Valido(null), false);
});

Deno.test("ip compartilhado nao serve para correlacionar", () => {
  assertEquals(ipServeParaCorrelacionar("8.8.8.8"), false);
  assertEquals(ipServeParaCorrelacionar("1.1.1.1"), false);
  assertEquals(ipServeParaCorrelacionar("127.0.0.1"), false);
  assertEquals(ipServeParaCorrelacionar("192.168.0.5"), true);
});

Deno.test("correlacao: ip e a prova mais forte e ganha do host", () => {
  const c = correlacionarDeteccao(
    deteccao({ ip_origem: "192.168.0.5", hostname: "pc-x" }),
    [
      { id: "v-host", device: "pc-x", ip_address: null },
      { id: "v-ip", device: "outro-pc", ip_address: "192.168.0.5" },
    ],
  );
  assertEquals(c.motivo, "ip");
  assertEquals(c.violacao_ids, ["v-ip"]);
});

Deno.test("correlacao: sem ip confiavel, cai para hostname normalizado", () => {
  const c = correlacionarDeteccao(
    deteccao({ ip_origem: "8.8.8.8", hostname: "PC-Financeiro-01.corp" }),
    [{ id: "v1", device: "pc-financeiro-01", ip_address: null }],
  );
  assertEquals(c.motivo, "host");
  assertEquals(c.violacao_ids, ["v1"]);
});

Deno.test("correlacao: ip compartilhado nao acusa colaborador inocente", () => {
  const c = correlacionarDeteccao(
    deteccao({ ip_origem: "8.8.8.8", hostname: "pc-a" }),
    [{ id: "v1", device: "pc-b", ip_address: "8.8.8.8" }],
  );
  assertEquals(c.motivo, "nenhuma");
  assertEquals(c.violacao_ids, []);
});

Deno.test("correlacao: sem correspondencia devolve motivo nenhuma", () => {
  const c = correlacionarDeteccao(deteccao(), [
    { id: "v1", device: "servidor-03", ip_address: "10.0.0.9" },
  ]);
  assertEquals(c.motivo, "nenhuma");
});

Deno.test("escalonar severidade satura em critical e nao estoura", () => {
  assertEquals(escalonarSeveridade("low", 2), "high");
  assertEquals(escalonarSeveridade("high", 2), "critical");
  assertEquals(escalonarSeveridade("critical", 5), "critical");
  assertEquals(escalonarSeveridade("medium", 0), "medium");
});

Deno.test("severidade do caso: correlacionado sobe, isolado mantem", () => {
  const base = deteccao({ severidade: "medium" });
  assertEquals(severidadeDoCaso({ deteccao: base, violacao_ids: [], motivo: "nenhuma" }), "medium");
  assertEquals(severidadeDoCaso({ deteccao: base, violacao_ids: ["v"], motivo: "host" }), "high");
  assertEquals(severidadeDoCaso({ deteccao: base, violacao_ids: ["v"], motivo: "ip" }), "critical");
});

Deno.test("agrupar por host: 40 alertas viram 1 incidente, ordenado por volume", () => {
  const lista = [
    ...Array.from({ length: 5 }, (_, i) => deteccao({ id_externo: `a${i}`, hostname: "pc-a", severidade: "low" })),
    deteccao({ id_externo: "b1", hostname: "pc-b", severidade: "critical" }),
  ];
  const g = agruparPorHost(lista);
  assertEquals(g.length, 2);
  assertEquals(g[0].hostname, "pc-a");
  assertEquals(g[0].deteccoes.length, 5);
  assertEquals(g[0].severidade, "low");
  assertEquals(g[1].severidade, "critical");
});

Deno.test("agrupar por host: hostname vazio e ignorado", () => {
  assertEquals(agruparPorHost([deteccao({ hostname: "  " })]).length, 0);
});

Deno.test("pedido de acao: comentario carrega autor e motivo para a trilha do console", () => {
  const p = montarPedidoAcao({
    fornecedor: "sentinelone",
    acao: "isolar_host",
    host_id: "agent-9",
    hostname: "PC-RH-02.corp",
    motivo: "ransomware em andamento",
    autor: "ana.silva",
  });
  assertEquals(p.hostname, "pc-rh-02");
  assertEquals(p.comentario, "Sentinela: ransomware em andamento (por ana.silva)");
  assertEquals(p.host_id, "agent-9");
});

Deno.test("pedido de acao: sem autor e sem motivo ainda gera trilha", () => {
  const p = montarPedidoAcao({ fornecedor: "defender", acao: "liberar_host", hostname: "pc-1" });
  assertEquals(p.comentario, "Sentinela (por Sentinela)");
  assertEquals(p.host_id, null);
});

Deno.test("pedido de acao: hostname invalido falha em vez de isolar host errado", () => {
  assertThrows(() => montarPedidoAcao({ fornecedor: "defender", acao: "isolar_host", hostname: "  " }));
});

Deno.test("pedido de acao: comentario e truncado em 256", () => {
  const p = montarPedidoAcao({
    fornecedor: "defender",
    acao: "isolar_host",
    hostname: "pc-1",
    motivo: "x".repeat(500),
  });
  assertEquals(p.comentario.length, 256);
});

Deno.test("host_id: cada console expoe o campo em nome diferente", () => {
  assertEquals(extrairHostId("crowdstrike", { device_id: "abc" }), "abc");
  assertEquals(extrairHostId("sentinelone", { agent_id: "def" }), "def");
  assertEquals(extrairHostId("defender", { deviceId: "ghi" }), "ghi");
  assertEquals(extrairHostId("defender", {}), null);
  assertEquals(extrairHostId("defender", { deviceId: "  " }), null);
});

Deno.test("validacao de entrada rejeita fornecedor e acao desconhecidos", () => {
  assertEquals(ehFornecedorValido("crowdstrike"), true);
  assertEquals(ehFornecedorValido("kaspersky"), false);
  assertEquals(ehFornecedorValido(null), false);
  assertEquals(ehAcaoValida("isolar_host"), true);
  assertEquals(ehAcaoValida("formatar_disco"), false);
});

Deno.test("acoes destrutivas sao as que tiram o host de operacao", () => {
  assertEquals(acaoEhDestrutiva("isolar_host"), true);
  assertEquals(acaoEhDestrutiva("varrer_host"), true);
  assertEquals(acaoEhDestrutiva("liberar_host"), false);
  assertEquals(acaoEhDestrutiva("coletar_triagem"), false);
});

Deno.test("saude: conta hosts distintos, nao deteccoes", () => {
  const s = resumirSaude([
    deteccao({ hostname: "pc-a", severidade: "critical" }),
    deteccao({ hostname: "PC-A.corp", severidade: "low" }),
    deteccao({ hostname: "pc-b", severidade: "medium" }),
  ]);
  assertEquals(s.total, 3);
  assertEquals(s.hosts, 2);
  assertEquals(s.criticas, 1);
});

Deno.test("nome do colaborador nunca e exposto nas deteccoes", () => {
  const s = JSON.stringify(resumirSaude([deteccao()]));
  assertEquals(s.includes("employee_name"), false);
});
