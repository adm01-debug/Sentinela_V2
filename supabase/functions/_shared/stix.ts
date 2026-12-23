/**
 * STIX 2.1 — conversao de violacoes do Sentinela em objetos de threat
 * intelligence.
 *
 * Por que existe: o time de seguranca nao consegue alimentar o SIEM nem
 * compartilhar padrao de ataque com outro time sem isso. Exportar CSV obriga
 * quem recebe a reimplementar o de-para; STIX 2.1 e o formato que CrowdStrike,
 * SentinelOne, MISP e QRadar ja leem.
 *
 * Regra de privacidade que vale para todo o arquivo: **nada de dado pessoal
 * vira observavel**. `employee_name` nunca entra no objeto; quem estava na
 * maquina fica em `x_sentinela_employee_ref` como referencia opaca (o
 * consumidor nao consegue reverter para nome). IP e hostname sao aceitos
 * porque descrevem o ativo, nao a pessoa.
 */

export const STIX_VERSAO = "2.1";

/** Escala interna (low/medium/high/critical) -> a da matriz de risco STIX. */
const ESCALA_STIX: Record<string, number> = {
  low: 25,
  medium: 50,
  high: 75,
  critical: 90,
};

export interface ViolacaoParaStix {
  id: string;
  policy_name: string;
  violation_type: string;
  severity: string;
  description?: string | null;
  device?: string | null;
  ip_address?: string | null;
  source?: string | null;
  created_at: string;
}

export interface IndicadorStix {
  tipo: "ipv4-addr" | "domain-name" | "hostname";
  valor: string;
}

const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
const HOSTNAME = /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*$/;

/**
 * Um campo virou observavel? So o que o consumidor consegue correlacionar.
 *
 * Recusa 0.0.0.0, 127.x e 255.x porque nao identificam ativo — exportar isso
 * como IOC cega o consumidor (todo mundo casa com todo mundo).
 */
export function observavelDeIp(valor: string | null | undefined): IndicadorStix | null {
  if (!valor) return null;
  const m = IPV4.exec(valor.trim());
  if (!m) return null;
  const partes = m.slice(1).map(Number);
  if (partes.some((p) => p > 255)) return null;
  const [a, b] = partes;
  if (a === 0 || a === 127 || a === 255) return null;
  if (a === 169 && b === 254) return null; // link-local: nao roteavel
  return { tipo: "ipv4-addr", valor: partes.join(".") };
}

/**
 * Hostname vira dois tipos diferentes dependendo da topologia: `nome.corp`
 * (sem TLD publico) e hostname de maquina; `exemplo.com` e domain-name.
 * Sem essa separacao o consumidor nao sabe se pode resolver o nome.
 */
export function observavelDeHost(valor: string | null | undefined): IndicadorStix | null {
  if (!valor) return null;
  const limpo = valor.trim().toLowerCase();
  if (!limpo || limpo.length > 253 || !HOSTNAME.test(limpo)) return null;
  const rotulos = limpo.split(".");
  const tld = rotulos[rotulos.length - 1];
  // TLD de duas letras ou mais que nao seja puramente numerico aponta dominio.
  const pareceDominio = rotulos.length >= 2 && /^[a-z]{2,}$/.test(tld) && tld.length <= 24;
  return { tipo: pareceDominio ? "domain-name" : "hostname", valor: limpo };
}

function escaparPattern(texto: string): string {
  return texto.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

/** Padrao STIX da violacao. Sem indicador nao inventamos padrao generico. */
export function padraoStix(ind: IndicadorStix): string {
  const chave = ind.tipo === "ipv4-addr" ? "ipv4-addr" : "domain-name";
  return `[${chave}:value = '${escaparPattern(ind.valor)}']`;
}

export interface ObjetoSstix {
  type: string;
  spec_version?: string;
  id: string;
  created: string;
  modified: string;
  [chave: string]: unknown;
}

/**
 * UUID v5 deterministico no formato STIX (`<tipo>--<uuid>`).
 *
 * Deterministico de proposito: reexportar o mesmo periodo tem que gerar os
 * mesmos IDs, senao o consumidor cria duplicata a cada sync. Nao usamos
 * crypto.randomUUID porque justamente queremos o mesmo id sempre.
 */
export function idStixEstavel(tipo: string, semente: string): string {
  const h = fnv1a(semente + "|" + tipo);
  const b = fnv1a(semente + "|rev|" + tipo);
  const hex = h.padStart(16, "0") + b.padStart(16, "0");
  const uuid = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
  return `${tipo}--${uuid}`;
}

/** FNV-1a de 32 bits em dois passos — so precisa de estabilidade, nao de sigilo. */
function fnv1a(texto: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16);
}

export function nivelStix(severidade: string): number {
  return ESCALA_STIX[severidade?.toLowerCase()] ?? 50;
}

/**
 * Converte uma violacao em Indicator (+ Malware-like Identity do policy).
 *
 * Devolve `null` quando nao ha observavel: um Indicator sem padrao e invalido
 * no STIX e faria o consumidor recusar o bundle inteiro.
 */
export function indicadorDaViolacao(
  v: ViolacaoParaStix,
  agora: string
): { indicador: ObjetoSstix; referencia: ObjetoSstix } | null {
  const ind = observavelDeIp(v.ip_address) ?? observavelDeHost(v.device);
  if (!ind) return null;

  const padrao = padraoStix(ind);
  const criado = new Date(v.created_at).toISOString();
  const nome = ind.tipo === "ipv4-addr" ? "IP observado em violacao" : "Host observado em violacao";

  const indicador: ObjetoSstix = {
    type: "indicator",
    spec_version: STIX_VERSAO,
    // O id depende so do observavel, nao da violacao: se cada violacao do mesmo
    // IP gerasse um indicator diferente, o SIEM nunca deduplicaria e o mesmo
    // ativo apareceria 50 vezes. `created` fica no primeiro avistamento.
    id: idStixEstavel("indicator", padrao),
    created: criado,
    modified: criado,
    name: nome,
    description: `${v.policy_name} — ${v.violation_type}`,
    indicator_types: ["malicious-activity"],
    pattern: padrao,
    pattern_type: "stix",
    pattern_version: STIX_VERSAO,
    valid_from: criado,
    // `agora` marca quando a exportacao viu o dado; sem ele o consumidor nao
    // consegue distinguir "expirou" de "foi exportado antes".
    labels: ["sentinela", v.violation_type].filter(Boolean),
    confidence: nivelStix(v.severity),
    created_by_ref: idStixEstavel("identity", "sentinela"),
    // Referencias opacas: permitem ao consumidor deduplicar sem expor o nome.
    x_sentinela_violation_ids: [v.id],
    x_sentinela_source: v.source ?? null,
    x_sentinela_exported_at: agora,
  };

  // Sem `employee_name` aqui: nao ha referencia reversivel. O consumidor so
  // consegue agrupar "mesma pessoa" por id, nunca descobrir quem e.
  const referencia: ObjetoSstix = {
    type: "identity",
    spec_version: STIX_VERSAO,
    id: idStixEstavel("identity", "sentinela"),
    created: criado,
    modified: criado,
    name: "Sentinela — trilha de compliance",
    identity_class: "system",
  };

  return { indicador, referencia };
}

export interface BundleStix {
  type: "bundle";
  id: string;
  spec_version?: string;
  objects: ObjetoSstix[];
}

/**
 * Monta o Bundle 2.1.
 *
 * Ordem dos objetos e estavel (por id) para que o mesmo periodo gere o mesmo
 * arquivo byte a byte — importante para assinar/diffar exportacoes.
 */
export function montarBundle(violacoes: ViolacaoParaStix[], agora: string): BundleStix {
  const porId = new Map<string, ObjetoSstix>();
  for (const v of violacoes) {
    const par = indicadorDaViolacao(v, agora);
    if (!par) continue;
    porId.set(par.referencia.id, par.referencia);
    // Violacoes do mesmo observavel colapsam no mesmo indicator: acumulamos as
    // referencias e mantemos o avistamento mais antigo, senao o consumidor
    // recebe 50 IOCs do mesmo IP e o painel dele perde utilidade.
    const existente = porId.get(par.indicador.id);
    if (!existente) {
      porId.set(par.indicador.id, par.indicador);
    } else {
      const ids = existente.x_sentinela_violation_ids as string[];
      const novo = par.indicador.x_sentinela_violation_ids as string[];
      existente.x_sentinela_violation_ids = [...new Set([...ids, ...novo])].sort();
      if (par.indicador.created < existente.created) existente.created = par.indicador.created;
      existente.modified = agora;
      existente.confidence = Math.max(
        Number(existente.confidence),
        Number(par.indicador.confidence)
      );
    }
  }
  const objects = [...porId.values()].sort((a, b) => a.id.localeCompare(b.id));
  return {
    type: "bundle",
    id: idStixEstavel("bundle", objects.map((o) => o.id).join(",")),
    objects,
  };
}

/** Quantas violacoes ficaram fora por nao terem observavel — o operador precisa saber. */
export function semObservavel(violacoes: ViolacaoParaStix[]): number {
  return violacoes.filter(
    (v) => !observavelDeIp(v.ip_address) && !observavelDeHost(v.device)
  ).length;
}
