// EDR/XDR — traducao entre os consoles de endpoint (CrowdStrike Falcon,
// SentinelOne, Microsoft Defender) e o Sentinela.
//
// Por que modulos puros: toda a decisao que pode errar (como classificar o
// host, como deduzir severidade, quando pedir isolamento) fica aqui, testavel
// sem rede. A edge function so faz HTTP e banco.
//
// Regra que atravessa o arquivo: NUNCA expor o nome do colaborador. Deteccao
// de endpoint e telemetria de maquina; o hostname identifica o ativo, que e o
// que o time de seguranca precisa.

export type EdrFornecedor = "crowdstrike" | "sentinelone" | "defender";

export const EDR_FORNECEDORES: readonly EdrFornecedor[] = [
  "crowdstrike",
  "sentinelone",
  "defender",
];

export type EdrSeveridade = "low" | "medium" | "high" | "critical";

export type EdrAcao = "isolar_host" | "liberar_host" | "coletar_triagem" | "varrer_host";

export const EDR_ACOES: readonly EdrAcao[] = [
  "isolar_host",
  "liberar_host",
  "coletar_triagem",
  "varrer_host",
];

export const EDR_ACOES_DESTRUTIVAS: readonly EdrAcao[] = ["isolar_host", "varrer_host"];

export interface EdrDeteccao {
  id_externo: string;
  fornecedor: EdrFornecedor;
  hostname: string;
  host_id: string | null;
  severidade: EdrSeveridade;
  titulo: string;
  tecnica_mitre: string | null;
  ip_origem: string | null;
  ip_destino: string | null;
  ocorrida_em: string;
  bruto: Record<string, unknown>;
}

export interface EdrCorrelacao {
  deteccao: EdrDeteccao;
  violacao_ids: string[];
  motivo: "ip" | "host" | "nenhuma";
}

export function ehFornecedorValido(valor: unknown): valor is EdrFornecedor {
  return typeof valor === "string" && (EDR_FORNECEDORES as readonly string[]).includes(valor);
}

export function ehAcaoValida(valor: unknown): valor is EdrAcao {
  return typeof valor === "string" && (EDR_ACOES as readonly string[]).includes(valor);
}

export function acaoEhDestrutiva(acao: EdrAcao): boolean {
  return EDR_ACOES_DESTRUTIVAS.includes(acao);
}

const DE_PARA_SEVERIDADE: Record<string, Record<string, EdrSeveridade>> = {
  crowdstrike: {
    informational: "low",
    low: "low",
    medium: "medium",
    high: "high",
    critical: "critical",
  },
  sentinelone: {
    low: "low",
    medium: "medium",
    high: "high",
    critical: "critical",
  },
  defender: {
    informational: "low",
    low: "low",
    medium: "medium",
    high: "high",
  },
};

export function normalizarSeveridade(
  fornecedor: EdrFornecedor,
  bruto: unknown,
): EdrSeveridade {
  const chave = typeof bruto === "string" ? bruto.trim().toLowerCase() : "";
  const tabela = DE_PARA_SEVERIDADE[fornecedor] ?? {};
  return tabela[chave] ?? "medium";
}

export function normalizarHostname(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const limpo = valor.trim().toLowerCase().split(".")[0] ?? "";
  if (limpo.length === 0) return null;
  return limpo.slice(0, 128);
}

const REGEX_IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

export function ehIpv4Valido(valor: unknown): boolean {
  if (typeof valor !== "string") return false;
  const m = REGEX_IPV4.exec(valor.trim());
  if (!m) return false;
  return [1, 2, 3, 4].every((i) => {
    const n = Number(m[i]);
    return Number.isInteger(n) && n >= 0 && n <= 255;
  });
}

const IPS_COMPARTILHADOS = new Set<string>([
  "0.0.0.0",
  "8.8.8.8",
  "8.8.4.4",
  "1.1.1.1",
  "1.0.0.1",
]);

export function ipServeParaCorrelacionar(valor: unknown): valor is string {
  if (!ehIpv4Valido(valor)) return false;
  const ip = (valor as string).trim();
  if (IPS_COMPARTILHADOS.has(ip)) return false;
  const primeiro = Number(ip.split(".")[0]);
  if (primeiro === 127 || primeiro === 0 || primeiro >= 224) return false;
  return true;
}

export interface ViolacaoParaCorrelacionar {
  id: string;
  device: string | null;
  ip_address: string | null;
}

export function correlacionarDeteccao(
  deteccao: EdrDeteccao,
  violacoes: readonly ViolacaoParaCorrelacionar[],
): EdrCorrelacao {
  const hostDeteccao = normalizarHostname(deteccao.hostname);
  const ipDeteccao = deteccao.ip_origem;

  const porIp: string[] = [];
  const porHost: string[] = [];

  for (const v of violacoes) {
    if (ipServeParaCorrelacionar(ipDeteccao) && ipServeParaCorrelacionar(v.ip_address) &&
      (v.ip_address as string).trim() === ipDeteccao.trim()) {
      porIp.push(v.id);
      continue;
    }
    const hostViolacao = normalizarHostname(v.device);
    if (hostDeteccao !== null && hostViolacao !== null && hostViolacao === hostDeteccao) {
      porHost.push(v.id);
    }
  }

  if (porIp.length > 0) {
    return { deteccao, violacao_ids: porIp, motivo: "ip" };
  }
  if (porHost.length > 0) {
    return { deteccao, violacao_ids: porHost, motivo: "host" };
  }
  return { deteccao, violacao_ids: [], motivo: "nenhuma" };
}

const ESCADA: readonly EdrSeveridade[] = ["low", "medium", "high", "critical"];

export function escalonarSeveridade(base: EdrSeveridade, passos = 1): EdrSeveridade {
  const atual = ESCADA.indexOf(base);
  if (atual < 0) return "medium";
  const alvo = Math.min(ESCADA.length - 1, atual + Math.max(0, passos));
  return ESCADA[alvo];
}

export function severidadeDoCaso(correlacao: EdrCorrelacao): EdrSeveridade {
  const base = correlacao.deteccao.severidade;
  if (correlacao.motivo === "nenhuma") return base;
  return escalonarSeveridade(base, correlacao.motivo === "ip" ? 2 : 1);
}

export function agruparPorHost(
  deteccoes: readonly EdrDeteccao[],
): Array<{ hostname: string; deteccoes: EdrDeteccao[]; severidade: EdrSeveridade }> {
  const mapa = new Map<string, EdrDeteccao[]>();
  for (const d of deteccoes) {
    const host = normalizarHostname(d.hostname);
    if (host === null) continue;
    const lista = mapa.get(host);
    if (lista) lista.push(d);
    else mapa.set(host, [d]);
  }
  const saida: Array<{ hostname: string; deteccoes: EdrDeteccao[]; severidade: EdrSeveridade }> = [];
  for (const [hostname, lista] of mapa) {
    let pior: EdrSeveridade = "low";
    for (const d of lista) {
      if (ESCADA.indexOf(d.severidade) > ESCADA.indexOf(pior)) pior = d.severidade;
    }
    saida.push({ hostname, deteccoes: lista, severidade: pior });
  }
  return saida.sort((a, b) => b.deteccoes.length - a.deteccoes.length);
}

export interface PedidoAcao {
  fornecedor: EdrFornecedor;
  acao: EdrAcao;
  host_id: string | null;
  hostname: string;
  comentario: string;
}

export function montarPedidoAcao(input: {
  fornecedor: EdrFornecedor;
  acao: EdrAcao;
  host_id?: string | null;
  hostname: string;
  motivo?: string;
  autor?: string;
}): PedidoAcao {
  const hostname = normalizarHostname(input.hostname);
  if (hostname === null) {
    throw new Error("hostname_obrigatorio");
  }
  const autor = (input.autor ?? "").trim() || "Sentinela";
  const motivo = (input.motivo ?? "").trim();
  const comentario = motivo ? `Sentinela: ${motivo} (por ${autor})` : `Sentinela (por ${autor})`;
  return {
    fornecedor: input.fornecedor,
    acao: input.acao,
    host_id: input.host_id ?? null,
    hostname,
    comentario: comentario.slice(0, 256),
  };
}

export function extrairHostId(
  fornecedor: EdrFornecedor,
  bruto: Record<string, unknown>,
): string | null {
  const tentativas: Record<EdrFornecedor, string[]> = {
    crowdstrike: ["device_id", "aid", "host_id"],
    sentinelone: ["agent_id", "id", "host_id"],
    defender: ["deviceId", "id", "host_id"],
  };
  for (const chave of tentativas[fornecedor] ?? []) {
    const valor = bruto[chave];
    if (typeof valor === "string" && valor.trim().length > 0) return valor.trim();
  }
  return null;
}

export interface EdrSaude {
  total: number;
  criticas: number;
  correlacionadas: number;
  hosts: number;
}

export function resumirSaude(deteccoes: readonly EdrDeteccao[]): EdrSaude {
  const hosts = new Set<string>();
  let criticas = 0;
  for (const d of deteccoes) {
    const host = normalizarHostname(d.hostname);
    if (host) hosts.add(host);
    if (d.severidade === "critical") criticas++;
  }
  return {
    total: deteccoes.length,
    criticas,
    correlacionadas: 0,
    hosts: hosts.size,
  };
}
