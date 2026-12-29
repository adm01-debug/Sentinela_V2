#!/usr/bin/env node

// Trava de texto: reprova texto NOVO que chegue a tela sem acento ou em ingles.
//
// O ESLint, o prettier, o tsc e o deno nao olham o portugues que a pessoa le.
// Foi assim que 703 linhas sem acento chegaram as telas tratadas em E136, E137,
// E138 e E143. Este gate le o que o usuario ve (texto entre tags JSX, atributos
// de texto como title/placeholder/aria-label e mensagens de toast) e compara
// com uma lista de termos errados conhecidos.
//
// Segue o modelo do lint-ratchet.mjs: o que ja existe fica congelado em
// scripts/ci/textos-ptbr-baseline.json e so a ocorrencia NOVA reprova. Isso
// deixa ligar o gate hoje, sem uma varredura de 694 arquivos no mesmo PR.
//
// Fica de fora, de proposito: comentario, codigo entre aspas em minusculas
// (chave de API, coluna do banco, nome de evento), className, id, nome de
// variavel, arquivo de teste e pasta de teste.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SCHEMA_VERSION = 1;
const DEFAULT_BASELINE = "scripts/ci/textos-ptbr-baseline.json";
const MAX_REPORTED = 40;

/**
 * Termos sem acento que aparecem em portugues de verdade. A lista e por
 * palavra inteira, para nao pegar `naodificado` nem `configuracaox`.
 */
export const PALAVRAS_SEM_ACENTO = [
  "nao",
  "sao",
  "voce",
  "tambem",
  "possivel",
  "usuario",
  "usuarios",
  "invalido",
  "invalidos",
  "concluido",
  "configuracao",
  "configuracoes",
  "permissao",
  "permissoes",
  "necessario",
  "proximo",
  "proxima",
  "obrigatorio",
  "codigo",
  "versao",
  "descricao",
  "historico",
  "modulo",
  "relatorio",
  "relatorios",
  "informacao",
  "informacoes",
  "aplicacao",
  "operacao",
  "acoes",
  "funcao",
  "funcoes",
  "conexao",
  "verificacao",
  "autenticacao",
  "autorizacao",
  "administracao",
  "notificacao",
  "notificacoes",
  "organizacao",
  "identificacao",
  "confirmacao",
  "alteracao",
  "atualizacao",
  "inclusao",
  "exclusao",
  "selecao",
  "opcao",
  "opcoes",
  "padrao",
  "logica",
  "pratica",
  "publico",
  "publica",
  "tecnico",
  "tecnica",
  "estatistica",
  "disponivel",
  "responsavel",
  "nivel",
  "util",
  "uteis",
  "basico",
  "basica",
  "sincronizacao",
  "gravacao",
  "duracao",
  "sessao",
  "sessoes",
  "endereco",
  "numero",
  "calendario",
  "horario",
  "area",
  "saude",
  "nao_verificavel",
];

/**
 * Termos em ingles que nao devem aparecer para quem usa o sistema em portugues.
 * Palavras que sao tambem nome de produto, status de banco ou sigla ficam fora
 * (ex.: "Dashboard" e rotulo consagrado aqui).
 */
export const PALAVRAS_INGLES = [
  "loading",
  "please",
  "failed",
  "error",
  "success",
  "warning",
  "submit",
  "cancel",
  "search",
  "delete",
  "update",
  "create",
  "save",
  "close",
  "open a",
  "not found",
  "try again",
  "something went wrong",
  "unauthorized",
  "forbidden",
  "required",
  "invalid input",
  "sign in",
  "sign up",
  "log in",
  "no data",
  "no results",
  "click here",
  "submit form",
];

/** Atributos cujo valor e lido pela pessoa. */
const ATRIBUTOS_DE_TEXTO = new Set([
  "title",
  "placeholder",
  "aria-label",
  "aria-description",
  "alt",
  "label",
  "description",
  "emptyMessage",
  "errorMessage",
  "confirmText",
  "cancelText",
  "tooltip",
  "hint",
  "helperText",
]);

const EXTENSOES = new Set([".ts", ".tsx"]);
const PASTAS_IGNORADAS = [
  /^(?:\.\/)?src\/test\//u,
  /__tests__\//u,
  /\.test\.[jt]sx?$/u,
  /\.unit\.[jt]s$/u,
];
// Codigo, nao texto: um trecho em minusculas sem espaco e chave/slug/coluna.
const PARECE_CODIGO = /^[a-z0-9_.:-]+$/u;
// Caminho de arquivo citado numa tela ou mensagem: tecnico, nao e portugues.
const CAMINHO_DE_ARQUIVO = /^(?:[\w.-]+\/)+[\w.-]+$/u;
// Classe do Tailwind embutida em template: bg-success/20, text-warning h-4.
// Classe do Tailwind embutida em template: bg-success/20, text-warning h-4-2.
const PREFIXOS_DE_CLASSE = new Set([
  "bg",
  "text",
  "border",
  "ring",
  "outline",
  "divide",
  "from",
  "via",
  "to",
  "p",
  "px",
  "py",
  "pt",
  "pb",
  "pl",
  "pr",
  "m",
  "mx",
  "my",
  "mt",
  "mb",
  "ml",
  "mr",
  "w",
  "h",
  "min",
  "max",
  "gap",
  "space",
  "grid",
  "col",
  "row",
  "font",
  "leading",
  "tracking",
  "rounded",
  "shadow",
  "opacity",
  "z",
  "top",
  "bottom",
  "left",
  "right",
  "inset",
  "translate",
  "scale",
  "rotate",
  "duration",
  "delay",
  "ease",
  "aspect",
  "basis",
  "order",
  "flex",
  "items",
  "justify",
  "self",
  "overflow",
  "object",
  "cursor",
  "select",
  "whitespace",
  "animate",
  "transition",
  "fill",
  "stroke",
  "accent",
  "caret",
  "resize",
  "list",
  "decoration",
  "break",
  "hyphens",
  "indent",
  "align",
  "float",
  "clear",
  "stroke",
  "fill",
  "backdrop",
  "blur",
  "brightness",
  "contrast",
  "saturate",
  "grayscale",
  "invert",
  "hue",
  "sepia",
]);

/** Um trecho feito so de nomes de classe do Tailwind nao e texto de tela. */
export function pareceClasseCss(trecho) {
  const partes = trecho.split(/\s+/u).filter(Boolean);
  if (partes.length === 0) return false;
  return partes.every((parte) => {
    if (!/^[a-z0-9:/[\].%!#-]+$/u.test(parte)) return false;
    if (!/[a-z]/u.test(parte)) return false;
    // tira variante (md:, hover:) e sinal de importante
    const semVariante = parte.replace(/^!?(?:[a-z0-9-]+:)+/u, "");
    const base = semVariante.split("/")[0].split("[")[0].split(".")[0];
    const prefixo = base.split("-")[0];
    return PREFIXOS_DE_CLASSE.has(prefixo);
  });
}

function escapar(palavra) {
  return palavra.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&").replace(/ /gu, "\\s+");
}

function montarRegex(palavras) {
  const corpo = palavras.map(escapar).join("|");
  return new RegExp(`(?<![\\p{L}\\p{N}_])(?:${corpo})(?![\\p{L}\\p{N}_])`, "giu");
}

const REGEX_SEM_ACENTO = montarRegex(PALAVRAS_SEM_ACENTO);
const REGEX_INGLES = montarRegex(PALAVRAS_INGLES);

export function normalizarTrecho(valor) {
  return String(valor ?? "")
    .replace(/\s+/gu, " ")
    .trim();
}

/**
 * Decide se um trecho e texto de tela. Retorna o motivo do problema, ou null.
 */
export function classificarTrecho(valor) {
  const completo = normalizarTrecho(valor);
  // Um texto de tela e uma linha. Quando o trecho traz quebra de linha, o que
  // veio junto e codigo (o extrator pode devolver o arquivo todo de uma vez),
  // entao cada linha e julgada sozinha.
  if (/\n/u.test(String(valor ?? ""))) {
    const achados = [];
    for (const linha of String(valor).split(/\r?\n/u)) {
      const laudo = classificarTrecho(linha);
      if (laudo) achados.push(...laudo.achados);
    }
    if (achados.length === 0) return null;
    return { trecho: completo.slice(0, 120), achados };
  }

  const trecho = completo;
  if (trecho.length < 4) return null;
  if (PARECE_CODIGO.test(trecho)) return null;
  if (CAMINHO_DE_ARQUIVO.test(trecho)) return null;
  if (pareceClasseCss(trecho)) return null;
  if (!/\p{L}/u.test(trecho)) return null;

  const achados = [];

  REGEX_SEM_ACENTO.lastIndex = 0;
  for (const m of trecho.matchAll(REGEX_SEM_ACENTO))
    achados.push({ tipo: "sem-acento", termo: m[0] });

  REGEX_INGLES.lastIndex = 0;
  for (const m of trecho.matchAll(REGEX_INGLES)) achados.push({ tipo: "ingles", termo: m[0] });

  if (achados.length === 0) return null;
  return { trecho, achados };
}

/** Sobe a arvore para saber se o no esta dentro de uma expressao JSX. */
function dentroDeExpressaoJsx(no, ts) {
  let atual = no.parent;
  while (atual) {
    if (ts.isJsxExpression(atual)) return true;
    if (ts.isJsxElement(atual) || ts.isJsxFragment(atual) || ts.isJsxAttribute(atual)) return false;
    atual = atual.parent;
  }
  return false;
}

/** `toast.error("...")`, `toast.success("...")`: mensagem que a pessoa le. */
function dentroDeToast(no, ts) {
  const chamada = no.parent;
  if (!chamada || !ts.isCallExpression(chamada)) return false;
  const alvo = chamada.expression;
  if (!alvo || !ts.isPropertyAccessExpression(alvo)) return false;
  if (!ts.isIdentifier(alvo.expression) || alvo.expression.text !== "toast") return false;
  return ["error", "success", "warning", "info", "message", "loading"].includes(alvo.name.text);
}

/**
 * Percorre a arvore do TypeScript e devolve os textos que chegam a tela.
 * `ts` e injetado para o teste unitario poder rodar com uma arvore sintetica
 * minima, sem depender do pacote instalado.
 */
export function extrairTextos(ts, codigo, nomeArquivo) {
  const origem = ts.createSourceFile(
    nomeArquivo,
    codigo,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );
  const achados = [];
  const linhaDe = (no) => origem.getLineAndCharacterOfPosition(no.getStart(origem)).line + 1;

  const registrar = (valor, no) => {
    const laudo = classificarTrecho(valor);
    if (!laudo) return;
    achados.push({
      file: nomeArquivo,
      line: linhaDe(no),
      text: laudo.trecho,
      problems: laudo.achados,
    });
  };

  const visitar = (no) => {
    if (ts.isJsxText(no)) {
      // Um arquivo com erro de sintaxe pode virar um unico JSXText com tudo.
      // Nesse caso o trecho nao e texto de tela e fica de fora.
      const bruto = no.getText(origem);
      if (!bruto.includes("\n")) registrar(bruto, no);
    } else if (ts.isStringLiteral(no) || ts.isNoSubstitutionTemplateLiteral(no)) {
      const pai = no.parent;
      const ehAtributoDeTexto =
        pai && ts.isJsxAttribute(pai) && ATRIBUTOS_DE_TEXTO.has(String(pai.name.getText(origem)));
      if (
        (ehAtributoDeTexto || dentroDeExpressaoJsx(no, ts) || dentroDeToast(no, ts)) &&
        !pareceNomeDeClasse(no, origem, ts)
      ) {
        registrar(no.text, no);
      }
    } else if (ts.isTemplateHead(no) || ts.isTemplateMiddle(no) || ts.isTemplateTail(no)) {
      if (dentroDeExpressaoJsx(no, ts)) registrar(no.text, no);
    }
    ts.forEachChild(no, visitar);
  };

  visitar(origem);
  return achados;
}

/** className e id podem ser string, e nao sao texto lido por ninguem. */
function pareceNomeDeClasse(no, origem, ts) {
  // Template dentro de className (`p-2 ${ativo ? "bg-success" : "bg-muted"}`)
  // nao tem JsxAttribute como pai direto: sobe ate a expressao JSX.
  let atual = no.parent;
  while (atual && !ts.isJsxAttribute(atual)) {
    if (ts.isJsxElement(atual) || ts.isJsxFragment(atual) || ts.isFunctionLike(atual)) return false;
    atual = atual.parent;
  }
  const pai = atual;
  if (!pai || !ts.isJsxAttribute(pai)) return false;
  const nome = String(pai.name.getText(origem));
  return (
    nome === "className" ||
    nome === "id" ||
    nome === "href" ||
    nome === "src" ||
    nome === "to" ||
    nome === "type"
  );
}

function listarFontes(raiz) {
  const saida = [];
  const pilha = [path.join(raiz, "src")];

  while (pilha.length > 0) {
    const pasta = pilha.pop();
    if (!existsSync(pasta)) continue;

    for (const entrada of readdirSync(pasta, { withFileTypes: true })) {
      const completo = path.join(pasta, entrada.name);
      if (entrada.isDirectory()) {
        if (entrada.name === "node_modules" || entrada.name === "dist") continue;
        pilha.push(completo);
        continue;
      }
      if (!EXTENSOES.has(path.extname(entrada.name))) continue;

      const relativo = path.relative(raiz, completo).split(path.sep).join("/");
      if (PASTAS_IGNORADAS.some((regex) => regex.test(relativo))) continue;
      saida.push(relativo);
    }
  }

  return saida.sort();
}

export function chaveDaOcorrencia(ocorrencia) {
  return `${ocorrencia.file}:${ocorrencia.line}:${ocorrencia.text}`;
}

/**
 * Compara o que existe hoje com o baseline e devolve so o que e novo.
 * O baseline guarda a chave completa (arquivo, linha e texto): corrigir um
 * texto antigo e acrescentar outro na mesma linha nao vira isencao.
 */
export function separarNovidades(ocorrencias, baseline) {
  const restante = new Map();
  for (const chave of baseline.entries ?? []) {
    restante.set(chave, (restante.get(chave) ?? 0) + 1);
  }

  const novas = [];
  for (const ocorrencia of ocorrencias) {
    const chave = chaveDaOcorrencia(ocorrencia);
    const saldo = restante.get(chave) ?? 0;
    if (saldo > 0) {
      restante.set(chave, saldo - 1);
      continue;
    }
    novas.push(ocorrencia);
  }

  const naoEncontradas = [];
  for (const [chave, saldo] of restante) {
    if (saldo > 0) naoEncontradas.push(chave);
  }

  return { novas, naoEncontradas };
}

export function gerarBaseline(ocorrencias) {
  const entradas = ocorrencias.map(chaveDaOcorrencia).sort();
  return {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: new Date().toISOString().slice(0, 10),
    total: entradas.length,
    arquivos: new Set(ocorrencias.map((o) => o.file)).size,
    entries: entradas,
  };
}

function relatar(ocorrencias) {
  for (const ocorrencia of ocorrencias.slice(0, MAX_REPORTED)) {
    const termos = ocorrencia.problems.map((p) => `${p.termo} (${p.tipo})`).join(", ");
    console.error(
      `  ${ocorrencia.file}:${ocorrencia.line}  "${ocorrencia.text.slice(0, 90)}"  -> ${termos}`
    );
  }
  if (ocorrencias.length > MAX_REPORTED) {
    console.error(`  … e mais ${ocorrencias.length - MAX_REPORTED} ocorrência(s).`);
  }
}

export function executar(argv = process.argv.slice(2), raiz = process.cwd()) {
  const atualizar = argv.includes("--update-baseline");
  const baselineRelativo = DEFAULT_BASELINE;
  const baselineCompleto = path.join(raiz, baselineRelativo);

  return import(path.join(raiz, "node_modules", "typescript", "lib", "typescript.js")).then(
    (modulo) => {
      const ts = modulo.default ?? modulo;
      const fontes = listarFontes(raiz);
      const ocorrencias = [];
      for (const arquivo of fontes) {
        const codigo = readFileSync(path.join(raiz, arquivo), "utf8");
        ocorrencias.push(...extrairTextos(ts, codigo, arquivo));
      }

      ocorrencias.sort((a, b) => (chaveDaOcorrencia(a) < chaveDaOcorrencia(b) ? -1 : 1));

      if (atualizar) {
        const baseline = gerarBaseline(ocorrencias);
        writeFileSync(baselineCompleto, `${JSON.stringify(baseline, null, 2)}\n`, "utf8");
        console.log(
          `Baseline atualizado: ${baseline.total} ocorrência(s) em ${baseline.arquivos} arquivo(s).`
        );
        return 0;
      }

      if (!existsSync(baselineCompleto)) {
        console.error(`Baseline ausente: ${baselineRelativo}. Rode com --update-baseline.`);
        return 2;
      }

      const baseline = JSON.parse(readFileSync(baselineCompleto, "utf8"));
      const { novas, naoEncontradas } = separarNovidades(ocorrencias, baseline);

      if (naoEncontradas.length > 0) {
        console.error(
          `${naoEncontradas.length} ocorrência(s) do baseline nao existem mais (dívida paga).`.concat(
            " Rode com --update-baseline para registrar a melhora."
          )
        );
      }

      if (novas.length > 0) {
        console.error(`\nTexto novo sem acento ou em ingles: ${novas.length} ocorrência(s).\n`);
        relatar(novas);
        console.error(
          "\nEscreva em português com acento. Ver docs/auditoria-design/PADRAO-ALVO.md."
        );
        return 1;
      }

      console.log(`Textos em portugues: ok (${ocorrencias.length} congelado(s), 0 novo).`);
      return 0;
    }
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  executar()
    .then((codigo) => process.exit(codigo))
    .catch((erro) => {
      console.error(`Falha ao verificar os textos: ${erro?.message ?? erro}`);
      process.exit(2);
    });
}
