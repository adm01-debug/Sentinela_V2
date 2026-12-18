#!/usr/bin/env node
// Repete um `deno test` SO quando ele cai por divergencia de hash do CDN.
//
// Por que existe: o `deno.lock` fixa o sha256 de URLs do `esm.sh` cujo conteudo
// NAO e imutavel — o `esm.sh` reconstroi `/denonext/*.mjs` quando sobe a versao
// de build dele, e PoPs diferentes do CDN podem servir builds diferentes no
// mesmo instante. Resultado medido na `main`: o job inteiro cai com
// "Integrity check failed for remote specifier" sem nenhuma linha de codigo
// errada (ex.: run 50224189783, `zod@3.22.4/denonext/zod.mjs` chegou
// `2302c597...` no runner enquanto o CDN servia `fa9bffcb...` deste sandbox,
// medido 3x).
//
// O que ele NAO faz: mascarar teste vermelho. Qualquer falha que nao traga
// "Integrity check failed for remote specifier" sai com o mesmo codigo na
// PRIMEIRA tentativa — regressao continua aparecendo na hora.
//
// Diferente de corrigir o hash no lock (que e o certo quando a divergencia e
// permanente, como foi o `tslib`), aqui a divergencia e intermitente: reescrever
// o lock trocaria uma falha intermitente por uma permanente.
//
// Uso: node scripts/ci/deno-test-retry.mjs deno test --no-check ... arquivo_test.ts

import { spawnSync } from "node:child_process";

export const TENTATIVAS = 3;
/** Espera entre tentativas; `ESPERA_MS=0` no ambiente deixa os testes instantaneos. */
export const ESPERA_MS = Number(process.env.ESPERA_MS ?? 3000);

const MARCADOR = "Integrity check failed for remote specifier";

/**
 * Extrai o especificador da falha de integridade na saida do deno.
 * Retorna null quando a falha e de outra natureza (teste vermelho de verdade).
 */
export function especificadorDaFalha(saida) {
  if (!saida || !saida.includes(MARCADOR)) return null;
  const m = /^\s*Specifier:\s*(\S+)\s*$/m.exec(saida);
  return m ? m[1] : null;
}

/**
 * Monta o comando da nova tentativa, forcando novo download so do especificador.
 * O `--reload` entra depois do subcomando do deno (`deno test`), nao no inicio:
 * com prefixo de ambiente (`env VAR=x deno test ...`) jogar a flag na posicao 1
 * a entregaria para o `env`, que sai com 125 sem rodar nada.
 */
export function comandoComReload(argv, especificador) {
  const i = argv.findIndex((a) => a === "deno" || a.endsWith("/deno"));
  const corte = i === -1 ? 1 : Math.min(i + 2, argv.length);
  return [...argv.slice(0, corte), `--reload=${especificador}`, ...argv.slice(corte)];
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 0) {
    console.error("uso: node scripts/ci/deno-test-retry.mjs deno test [...] arquivo_test.ts");
    process.exit(2);
  }

  let atual = argv;
  for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa += 1) {
    const r = spawnSync(atual[0], atual.slice(1), { encoding: "utf8" });
    const saida = `${r.stdout ?? ""}${r.stderr ?? ""}`;
    process.stdout.write(saida);

    if (r.status === 0) process.exit(0);
    if (r.error) {
      console.error(`falha ao executar ${atual[0]}: ${r.error.message}`);
      process.exit(1);
    }

    const especificador = especificadorDaFalha(saida);
    if (!especificador) process.exit(r.status ?? 1);
    if (tentativa === TENTATIVAS) {
      console.error(
        `::error::hash do CDN divergiu em ${especificador} nas ${TENTATIVAS} tentativas`
      );
      process.exit(r.status ?? 1);
    }

    console.log(
      `::warning::hash do CDN divergiu em ${especificador} (tentativa ${tentativa}/${TENTATIVAS}); baixando de novo`
    );
    // Espera entre tentativas: sem isso a nova conexao tende a cair no mesmo PoP
    // e a receber exatamente os mesmos bytes invalidos.
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ESPERA_MS);
    atual = comandoComReload(argv, especificador);
  }
}

if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) main();
