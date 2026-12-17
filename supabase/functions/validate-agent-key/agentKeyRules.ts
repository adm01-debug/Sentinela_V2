/**
 * Regras puras do `validate-agent-key`.
 *
 * Esta edge e a porta de entrada do agente desktop: quem acerta a chave recebe
 * `valid: true` e passa a coletar dados da estacao. Cada funcao aqui existe
 * porque a versao anterior deixava passar um caso concreto.
 */

/**
 * Hash da chave antes de qualquer busca no banco.
 *
 * A edge antiga fazia `.eq("agent_key", agentKey)` comparando o texto cru.
 * Duas consequencias: a chave ia em claro para o log de query do PostgREST e,
 * como a comparacao e do banco, nao havia como rejeitar chave com espaco, com
 * caractere de controle ou absurdamente longa antes de gastar uma consulta.
 */
export function chaveNormalizada(bruta: string): string | null {
  const limpa = bruta.trim();
  if (limpa.length < 8 || limpa.length > 200) return null;
  // Chave de agente e opaca: so ASCII imprimivel. Qualquer outra coisa e
  // tentativa de injecao ou chave corrompida na maquina do usuario.
  if (!/^[\x21-\x7E]+$/.test(limpa)) return null;
  return limpa;
}

/**
 * Hash SHA-256 em hexadecimal. A edge antiga guardava a chave em claro na
 * tabela; a comparacao por hash e o que permite migrar sem vazar as chaves
 * existentes nos backups.
 */
export async function hashDaChave(chave: string): Promise<string> {
  const bytes = new TextEncoder().encode(chave);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export interface DispositivoResumido {
  hostname: string | null;
  plataforma: string | null;
  arquitetura: string | null;
}

/**
 * `deviceInfo` vem do cliente e ia inteiro para o log — um campo livre de
 * tamanho ilimitado. Aqui so os tres campos que a auditoria usa entram, cada
 * um cortado em 120 caracteres.
 */
export function resumirDispositivo(deviceInfo: unknown): DispositivoResumido {
  const fonte = (deviceInfo ?? {}) as Record<string, unknown>;
  const texto = (valor: unknown): string | null => {
    if (typeof valor !== "string") return null;
    const limpo = valor.trim();
    return limpo ? limpo.slice(0, 120) : null;
  };
  return {
    hostname: texto(fonte.hostname),
    plataforma: texto(fonte.platform ?? fonte.plataforma),
    arquitetura: texto(fonte.arch ?? fonte.arquitetura),
  };
}

/**
 * Cota por chave tentada, nao por IP.
 *
 * `x-forwarded-for` e escrito pelo cliente: quem tentasse chaves em sequencia
 * mandando um IP diferente a cada request nunca batia no teto de 10/min. O
 * identificador aqui e a propria chave (hash curto) mais o IP, de modo que
 * um atacante distribuido ainda cai no balde da chave que esta tentando.
 */
export function identificadorDeTentativa(chave: string | null, ip: string | null): string {
  const origem = ip && /^[0-9a-f.:]{3,45}$/i.test(ip) ? ip : "sem-ip";
  if (!chave) return `tentativa:invalida:${origem}`;
  let h = 0;
  for (let i = 0; i < chave.length; i++) h = (h * 31 + chave.charCodeAt(i)) >>> 0;
  return `tentativa:${h.toString(16)}:${origem}`;
}

/**
 * A chave existe mas esta inativa precisa de resposta propria.
 *
 * A edge antiga respondia "Invalid or inactive agent key" nos dois casos e
 * logava 401: o suporte nao tinha como distinguir chave revogada de chave
 * digitada errada, e o agente desktop pedia a chave de novo em vez de avisar
 * que o acesso foi revogado.
 */
export function mensagemDaRecusa(inativa: boolean): { error: string; code: string } {
  return inativa
    ? { error: "agent key revogada pelo administrador", code: "agent_key_inactive" }
    : { error: "Invalid or inactive agent key", code: "agent_key_invalid" };
}

/**
 * Configuracao entregue ao agente, lida de `monitoring_settings` (a mesma
 * tabela que o `dlp-policy-sync` e o painel de configuracao usam).
 *
 * A edge antiga devolvia `screenshotInterval: 300, keystrokeLogging: true`
 * fixos. Efeito em producao: o agente seguia capturando teclado mesmo com
 * `keystroke_monitoring.enabled = false`, e ignorava o intervalo configurado.
 */
export interface LinhaDeConfiguracao {
  setting_key: string;
  setting_value: unknown;
}

export function configuracaoDoAgente(linhas: LinhaDeConfiguracao[] | null | undefined): {
  screenshotInterval: number;
  keystrokeLogging: boolean;
} {
  const porChave = new Map<string, Record<string, unknown>>();
  for (const linha of linhas ?? []) {
    const valor = (linha.setting_value ?? {}) as Record<string, unknown>;
    if (linha.setting_key && typeof valor === "object") {
      porChave.set(linha.setting_key, valor);
    }
  }

  const captura = porChave.get("screen_capture") ?? {};
  const minutos = Number(captura.interval_minutes ?? 5);
  const segundos =
    Number.isFinite(minutos) && minutos >= 0.5 && minutos <= 60
      ? Math.round(minutos * 60)
      : 300;

  const teclado = porChave.get("keystroke_monitoring") ?? {};

  return {
    // Captura desligada pela politica: o intervalo nao pode prometer coleta
    // que nao vai acontecer.
    screenshotInterval: captura.enabled === false ? 0 : segundos,
    keystrokeLogging: teclado.enabled === true,
  };
}

/** IP confiavel: so o que o gateway escreveu, e so se for IP de verdade. */
export function ipDoGateway(req: Request): string | null {
  const bruto = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  return /^[0-9a-f.:]{3,45}$/i.test(bruto) ? bruto : null;
}