// Stub minimo de zod@v3.22.4: cobre o subconjunto usado por mobile-collector e
// por `_shared/validation.ts`. Refinamentos que nao mudam o resultado devolvem
// o proprio esquema.

type Resultado = { ok: true; valor: unknown } | { ok: false };

type Teste = (valor: unknown) => Resultado;

export class Esquema {
  private testes: Teste[] = [];

  constructor(...testes: Teste[]) {
    this.testes = testes;
    // Metodo desconhecido (refinamento que o stub nao modela) devolve o
    // proprio esquema, para o encadeamento do zod real nao quebrar.
    return new Proxy(this, {
      get(alvo, prop, receptor) {
        if (prop in alvo || typeof prop === "symbol") return Reflect.get(alvo, prop, receptor);
        return () => receptor;
      },
    });
  }

  public regra(valor: unknown): Resultado {
    let atual: Resultado = { ok: true, valor };
    for (const teste of this.testes) {
      atual = teste(atual.ok ? atual.valor : undefined);
      if (!atual.ok) return atual;
    }
    return atual;
  }

  optional(): Esquema {
    return new Esquema((v) =>
      v === undefined || v === null ? { ok: true, valor: undefined } : this.regra(v)
    );
  }

  nullable(): Esquema {
    return new Esquema((v) => (v === null ? { ok: true, valor: null } : this.regra(v)));
  }

  default(valor: unknown): Esquema {
    return new Esquema((v) => (v === undefined ? { ok: true, valor } : this.regra(v)));
  }

  parse(valor: unknown): unknown {
    const r = this.regra(valor);
    if (!r.ok) throw new Error("validation");
    return r.valor;
  }

  safeParse(valor: unknown) {
    const r = this.regra(valor);
    return r.ok
      ? { success: true as const, data: r.valor }
      : {
          success: false as const,
          error: {
            issues: [
              { code: "custom", message: "valor invalido", path: [] as (string | number)[] },
            ],
          },
        };
  }
}

const stringEsquema = (): Esquema => {
  let minimo = 0;
  let maximo = Infinity;
  let padrao: RegExp | null = null;
  // uuid e datetime validam de verdade: sao refinamentos que mudam o
  // resultado (contrato de send-webhook depende do webhook_id).
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const ISO = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
  const esquema = new Esquema((v) => {
    if (typeof v !== "string") return { ok: false };
    if (v.length < minimo || v.length > maximo) return { ok: false };
    if (padrao && !padrao.test(v)) return { ok: false };
    return { ok: true, valor: v };
  });

  const metodos: Record<string, (arg?: unknown) => Esquema> = {
    min: (m) => {
      minimo = Number(m);
      return esquema;
    },
    max: (m) => {
      maximo = Number(m);
      return esquema;
    },
    length: (m) => {
      minimo = Number(m);
      maximo = Number(m);
      return esquema;
    },
    regex: (r) => {
      padrao = r as RegExp;
      return esquema;
    },
    uuid: () => {
      padrao = UUID;
      return esquema;
    },
    datetime: () => {
      padrao = ISO;
      return esquema;
    },
    email: () => esquema,
    ip: () => esquema,
    url: () => esquema,
    trim: () => esquema,
  };

  return Object.assign(esquema, metodos) as unknown as Esquema;
};

const numeroEsquema = (): Esquema => {
  let minimo = -Infinity;
  let maximo = Infinity;
  let inteiro = false;
  const esquema = new Esquema((v) => {
    if (typeof v !== "number" || !Number.isFinite(v)) return { ok: false };
    if (inteiro && !Number.isInteger(v)) return { ok: false };
    if (v < minimo || v > maximo) return { ok: false };
    return { ok: true, valor: v };
  });

  const metodos: Record<string, (arg?: unknown) => Esquema> = {
    min: (m) => {
      minimo = Number(m);
      return esquema;
    },
    max: (m) => {
      maximo = Number(m);
      return esquema;
    },
    positive: () => {
      minimo = Number.MIN_VALUE;
      return esquema;
    },
    nonnegative: () => {
      minimo = 0;
      return esquema;
    },
    int: () => {
      inteiro = true;
      return esquema;
    },
  };

  const comMetodos = Object.assign(esquema, metodos);
  return comMetodos as unknown as Esquema;
};

const objetoEsquema = (formato: Record<string, Esquema>): Esquema => {
  let estrito = false;
  const esquema = new Esquema((v) => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return { ok: false };
    const entrada = v as Record<string, unknown>;
    const saida: Record<string, unknown> = {};

    for (const [chave, filho] of Object.entries(formato)) {
      const r = filho.regra(entrada[chave]);
      if (!r.ok) return { ok: false };
      if (r.valor !== undefined) saida[chave] = r.valor;
    }

    if (estrito) {
      for (const chave of Object.keys(entrada)) {
        if (!(chave in formato)) return { ok: false };
      }
    }
    return { ok: true, valor: saida };
  });

  const metodos: Record<string, (arg?: unknown) => Esquema> = {
    strict: () => {
      estrito = true;
      return esquema;
    },
    passthrough: () => esquema,
  };

  return Object.assign(esquema, metodos) as unknown as Esquema;
};

const listaEsquema = (item: Esquema): Esquema => {
  let minimo = 0;
  let maximo = Infinity;
  const esquema = new Esquema((v) => {
    if (!Array.isArray(v)) return { ok: false };
    if (v.length < minimo || v.length > maximo) return { ok: false };
    const saida: unknown[] = [];
    for (const entrada of v) {
      const r = item.regra(entrada);
      if (!r.ok) return { ok: false };
      saida.push(r.valor);
    }
    return { ok: true, valor: saida };
  });

  const metodos: Record<string, (arg?: unknown) => Esquema> = {
    min: (m) => {
      minimo = Number(m);
      return esquema;
    },
    max: (m) => {
      maximo = Number(m);
      return esquema;
    },
  };

  return Object.assign(esquema, metodos) as unknown as Esquema;
};

const booleanoEsquema = () =>
  new Esquema((v) => (typeof v === "boolean" ? { ok: true, valor: v } : { ok: false }));

const literalEsquema = (valores: readonly string[]) =>
  new Esquema((v) =>
    typeof v === "string" && valores.includes(v) ? { ok: true, valor: v } : { ok: false }
  );

const registroEsquema = (valor: Esquema) =>
  new Esquema((v) => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return { ok: false };
    const saida: Record<string, unknown> = {};
    for (const [chave, entrada] of Object.entries(v as Record<string, unknown>)) {
      const r = valor.regra(entrada);
      if (!r.ok) return { ok: false };
      saida[chave] = r.valor;
    }
    return { ok: true, valor: saida };
  });

const uniaoEsquema = (opcoes: Esquema[]) =>
  new Esquema((v) => {
    for (const opcao of opcoes) {
      const r = opcao.regra(v);
      if (r.ok) return r;
    }
    return { ok: false };
  });

export const z = {
  string: stringEsquema,
  number: numeroEsquema,
  boolean: booleanoEsquema,
  object: objetoEsquema,
  array: listaEsquema,
  enum: literalEsquema,
  record: registroEsquema,
  union: uniaoEsquema,
  unknown: () => new Esquema((v) => ({ ok: true, valor: v })),
  any: () => new Esquema((v) => ({ ok: true, valor: v })),
};
