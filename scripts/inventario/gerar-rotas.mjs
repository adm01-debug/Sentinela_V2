#!/usr/bin/env node
/**
 * Inventario das rotas do front -> inventario/estado/rotas.json (fonte de consulta dos agentes).
 *
 * Portado de adm01-debug/Zapp_Web_V2/scripts/inventario/gerar-rotas.mjs, reescrito para a
 * arquitetura DESTE repo (nao existe ViewRouter.tsx nem navigation.service.ts):
 *  - URLs:   src/routes/AppRoutes.tsx (`<Route path=...>`, lazy() -> arquivo, guard envolvendo,
 *            `<Navigate to>`, `{import.meta.env.DEV && (...)}` marca rota so de desenvolvimento)
 *  - Links:  src/components/AppSidebar.tsx (grupo, label, path) cobre o menu real do produto
 *  - Variaveis de ROUTES: src/constants/routes.ts (qual chave vira qual caminho)
 *  - Para cada arquivo de tela, segue os imports a partir dele (mesma pasta, src/hooks/,
 *            src/components/, src/lib/, src/services/) e lista hooks, edge functions chamadas,
 *            RPCs, tabelas (.from e /rest/v1) e buckets (storage.from)
 *  - `problemas`: menu -> rota inexistente, rota sem arquivo, chave de ROUTES declarada e nunca
 *            usada, import local que nao resolve, rota DEV exposta em producao.
 *
 * Uso:
 *   node scripts/inventario/gerar-rotas.mjs           grava inventario/estado/rotas.json
 *   node scripts/inventario/gerar-rotas.mjs --check   exit 1 se o arquivo commitado esta desatualizado
 * Saida deterministica (sem data): o mesmo codigo gera o mesmo arquivo.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAIZ_PADRAO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SAIDA_REL = "inventario/estado/rotas.json";
const EXTENSOES = [".tsx", ".ts", ".jsx", ".js", "/index.tsx", "/index.ts"];
const GUARDS = [
  "AuthGuard",
  "GuestGuard",
  "AdminGuard",
  "SupervisorGuard",
  "PermissionGuard",
  "MFAGuard",
  "PolicyGate",
];

const ler = (raiz, rel) => fs.readFileSync(path.join(raiz, rel), "utf8");
const rel = (raiz, abs) => path.relative(raiz, abs).split(path.sep).join("/");
const unico = (lista) => [...new Set(lista)].sort();

/** Resolve um especificador de import para um arquivo do repo (ou null se externo, undefined se local e inexistente). */
export function resolverImport(raiz, deArquivoAbs, especificador) {
  let base;
  if (especificador.startsWith("@/")) base = path.join(raiz, "src", especificador.slice(2));
  else if (especificador.startsWith("."))
    base = path.resolve(path.dirname(deArquivoAbs), especificador);
  else return null;
  if (fs.existsSync(base) && fs.statSync(base).isFile()) return base;
  for (const ext of EXTENSOES) if (fs.existsSync(base + ext)) return base + ext;
  return undefined;
}

/** Imports de um arquivo: [{ especificador, nomes[] }], estaticos e import() dinamico. */
export function extrairImports(texto) {
  const out = [];
  for (const m of texto.matchAll(/import\s+(type\s+)?([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g)) {
    if (m[1]) continue;
    const nomes = [...m[2].matchAll(/\b([A-Za-z_$][\w$]*)\b(?!\s*as\b)/g)]
      .map((x) => x[1])
      .filter((n) => !["type", "as", "default"].includes(n));
    out.push({ especificador: m[3], nomes });
  }
  for (const m of texto.matchAll(/import\(\s*['"]([^'"]+)['"]\s*\)/g))
    out.push({ especificador: m[1], nomes: [] });
  for (const m of texto.matchAll(/export\s+(?:\{[^}]*\}|\*)\s+from\s+['"]([^'"]+)['"]/g))
    out.push({ especificador: m[1], nomes: [] });
  return out;
}

/**
 * Mapa nome -> string dos `const NOME = 'literal'` de nivel de modulo. Usa profundidade de
 * chaves (nao regex de linha) para nao capturar `const` dentro de funcao num arquivo que ainda
 * nao passou pelo Prettier.
 */
function constantesDeString(texto) {
  const mapa = new Map();
  let profundidade = 0;
  for (const linha of texto.split("\n")) {
    if (profundidade === 0) {
      const m = linha.match(
        /^(?:export\s+)?const\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::\s*[^=]+)?=\s*['"`]([A-Za-z0-9_.-]+)['"`]\s*[;,]?\s*$/
      );
      if (m) mapa.set(m[1], m[2]);
    }
    for (const ch of linha) {
      if (ch === "{") profundidade++;
      else if (ch === "}") profundidade--;
    }
  }
  return mapa;
}

/** Chamadas ao Supabase num texto: tabelas, buckets, RPCs e edges. */
export function extrairChamadas(texto) {
  const pegar = (re) => [...texto.matchAll(re)].map((m) => m[1]);
  const consts = constantesDeString(texto);
  const tabelas = [];
  const buckets = [];
  for (const m of texto.matchAll(/(\bstorage\s*)?\.from\(\s*['"`]([A-Za-z0-9_-]+)['"`]/g))
    (m[1] ? buckets : tabelas).push(m[2]);
  for (const m of texto.matchAll(/(\bstorage\s*)?\.from\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)/g)) {
    if (consts.has(m[2])) (m[1] ? buckets : tabelas).push(consts.get(m[2]));
  }
  tabelas.push(...pegar(/\/rest\/v1\/([A-Za-z0-9_]+)/g).filter((t) => t !== "rpc"));
  return {
    tabelas,
    buckets,
    rpcs: [
      ...pegar(/(?:\.|\b)rpc\(\s*['"`]([A-Za-z0-9_]+)['"`]/g),
      ...pegar(/\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/g),
    ],
    edges: [
      ...pegar(
        /(?:functions\s*\.\s*invoke|\binvokeEdge)(?:<[^>()]*>)?\(\s*['"`]([A-Za-z0-9_-]+)(?:\/[^'"`]*)?['"`]/g
      ),
      ...pegar(/['"`][^'"`\n]*\/functions\/v1\/([A-Za-z0-9_-]+)/g),
    ],
  };
}

const ehTeste = (p) => /(\.test\.|\.spec\.|__tests__|\.stories\.)/.test(p);
const MAX_SALTOS = 2;

/**
 * Fecho de imports a partir do arquivo da tela. Segue sem limite a pasta da tela, src/hooks/,
 * src/lib/ e src/services/; componentes de OUTRAS pastas em src/components/ entram ate MAX_SALTOS
 * saltos. O kit de UI (src/components/ui/) fica de fora: e presentacional, nao chama dado.
 */
export function fechoDaTela(raiz, arquivoTelaAbs) {
  const pastaTela = path.dirname(arquivoTelaAbs);
  const dentro = (abs, rel_) => abs.startsWith(path.join(raiz, rel_) + path.sep);
  const livre = (abs) =>
    abs.startsWith(pastaTela + path.sep) ||
    ["src/hooks", "src/lib", "src/services", "src/contexts", "src/utils"].some((d) =>
      dentro(abs, d)
    );
  const componente = (abs) => dentro(abs, "src/components") && !dentro(abs, "src/components/ui");
  const visitados = new Map();
  const hooks = new Map();
  const quebrados = new Set();
  const chamadas = { tabelas: [], buckets: [], rpcs: [], edges: [] };
  const fila = [[arquivoTelaAbs, 0]];
  while (fila.length) {
    const [atual, saltos] = fila.shift();
    if (visitados.has(atual) && visitados.get(atual) <= saltos) continue;
    const primeiraVez = !visitados.has(atual);
    visitados.set(atual, saltos);
    const texto = fs.readFileSync(atual, "utf8");
    if (primeiraVez) {
      const c = extrairChamadas(texto);
      for (const k of Object.keys(chamadas)) chamadas[k].push(...c[k]);
    }
    for (const imp of extrairImports(texto)) {
      const alvo = resolverImport(raiz, atual, imp.especificador);
      if (
        alvo === undefined &&
        !/\.(css|scss|svg|png|jpe?g|webp|gif|json)(\?.*)?$|\?/.test(imp.especificador)
      ) {
        quebrados.add(`${rel(raiz, atual)} -> ${imp.especificador}`);
      }
      if (!alvo || ehTeste(alvo)) continue;
      for (const nome of imp.nomes)
        if (/^use[A-Z]/.test(nome) && !hooks.has(nome)) hooks.set(nome, rel(raiz, alvo));
      if (livre(alvo)) fila.push([alvo, saltos]);
      else if (componente(alvo) && saltos < MAX_SALTOS) fila.push([alvo, saltos + 1]);
    }
  }
  return {
    arquivos_lidos: visitados.size,
    hooks: [...hooks.entries()]
      .map(([nome, arquivo]) => ({ nome, arquivo }))
      .sort((a, b) => a.nome.localeCompare(b.nome)),
    buckets: unico(chamadas.buckets),
    edges: unico(chamadas.edges),
    rpcs: unico(chamadas.rpcs),
    tabelas: unico(chamadas.tabelas),
    imports_quebrados: [...quebrados].sort(),
  };
}

/** Variaveis de ROUTES -> caminho literal, de src/constants/routes.ts. */
export function lerConstantesRotas(raiz) {
  const texto = ler(raiz, "src/constants/routes.ts");
  const bloco = texto.slice(texto.indexOf("export const ROUTES"), texto.indexOf("} as const"));
  const mapa = {};
  for (const m of bloco.matchAll(/^\s{2}([A-Z_]+):\s*['"]([^'"]+)['"]/gm)) mapa[m[1]] = m[2];
  return mapa;
}

/** URLs de AppRoutes.tsx, resolvendo `path={ROUTES.X}` e `/literal` para o caminho final. */
export function lerUrls(raiz) {
  const arquivo = "src/routes/AppRoutes.tsx";
  const texto = ler(raiz, arquivo);
  const abs = path.join(raiz, arquivo);
  const consts = lerConstantesRotas(raiz);
  const lazy = Object.fromEntries(
    [
      ...texto.matchAll(
        /const\s+(\w+)\s*=\s*lazy\w*\(\s*\(\)\s*=>\s*import\(\s*['"]([^'"]+)['"]\s*\)/g
      ),
    ].map((m) => [m[1], m[2]])
  );

  // So o bloco `<Routes>`. O trecho de `import.meta.env.DEV` delimita as rotas de desenvolvimento.
  const corpo = texto.slice(texto.indexOf("<Routes>"), texto.indexOf("</Routes>"));
  const posDev = corpo.indexOf("import.meta.env.DEV");
  const fimDev = posDev >= 0 ? corpo.indexOf("</>", posDev) : -1;

  const urls = [];
  // Bloco de cada <Route>: termina no "/>" auto-fechado (so para o que nao abre tag aninhada) ou
  // no "</Route>" de mesmo nivel. Parar no primeiro "/>" cortaria a rota no "/>" de um guard
  // self-closing e ela seria reportada como nao registrada.
  const blocos = [];
  for (const m of corpo.matchAll(/<Route\b/g)) {
    let i = m.index + 6;
    let prof = 1;
    while (i < corpo.length && prof > 0) {
      if (corpo.startsWith("</Route>", i)) {
        prof--;
        i += 8;
      } else if (corpo.startsWith("<Route", i)) {
        prof++;
        i += 6;
      } else if (corpo.startsWith("/>", i) && prof === 1) {
        break;
      } else i++;
    }
    blocos.push({ texto: corpo.slice(m.index + 6, i), pos: m.index });
  }
  for (const { texto: atrs, pos } of blocos) {
    let caminho = (atrs.match(/path="([^"]+)"/) || [])[1];
    if (!caminho) caminho = (atrs.match(/path=\{ROUTES\.([A-Z_]+)\}/) || [])[1];
    if (caminho && !caminho.startsWith("/") && consts[caminho]) caminho = consts[caminho];
    if (!caminho) continue;
    const redireciona =
      (atrs.match(/<Navigate\s+to=["']([^"']+)["']/) ||
        atrs.match(/<Navigate\s+to=\{ROUTES\.([A-Z_]+)\}/) ||
        [])[1] ?? null;
    const redirecionaFinal = redireciona && consts[redireciona] ? consts[redireciona] : redireciona;
    const componente =
      [...atrs.matchAll(/<([A-Z]\w*)/g)]
        .map((x) => x[1])
        .find((n) => !["Navigate", "Route", "Suspense", "ErrorBoundary", ...GUARDS].includes(n)) ??
      null;
    const guards = GUARDS.filter((g) => new RegExp(`<${g}\\b`).test(atrs));
    const permissao = (atrs.match(/permission=\{PERMISSIONS\.([A-Z_]+)\}/) || [])[1] ?? null;
    const alvo =
      componente && lazy[componente] ? resolverImport(raiz, abs, lazy[componente]) : null;
    urls.push({
      caminho,
      componente,
      arquivo: alvo ? rel(raiz, alvo) : null,
      guards,
      protegida: guards.length > 0,
      permissao,
      redireciona: redirecionaFinal,
      so_dev: posDev >= 0 && pos > posDev && (fimDev < 0 || pos < fimDev),
    });
  }
  return urls.sort((a, b) => a.caminho.localeCompare(b.caminho));
}

/** Itens de menu do AppSidebar: secao -> grupo -> itens (path resolvido). */
export function lerMenu(raiz) {
  const arquivo = "src/components/AppSidebar.tsx";
  const abs = path.join(raiz, arquivo);
  if (!fs.existsSync(abs)) return [];
  const texto = fs.readFileSync(abs, "utf8");
  const consts = lerConstantesRotas(raiz);
  const secoes = [];
  for (const sec of texto.matchAll(
    /id:\s*["']([\w-]+)["'],\s*titleKey:\s*["']([\w.]+)["'],\s*items:\s*\[/g
  )) {
    const inicio = sec.index + sec[0].length;
    let prof = 1;
    let fim = inicio;
    while (fim < texto.length && prof > 0) {
      if (texto[fim] === "[") prof++;
      else if (texto[fim] === "]") prof--;
      fim++;
    }
    const bloco = texto.slice(inicio, fim);
    const itens = [];
    for (const it of bloco.matchAll(
      /labelKey:\s*["']([^"']+)["'][\s\S]*?path:\s*(?:ROUTES\.([A-Z_]+)|["']([^"']+)["'])/g
    )) {
      itens.push({ rotulo: it[1], caminho: it[2] ? (consts[it[2]] ?? `ROUTES.${it[2]}`) : it[3] });
    }
    secoes.push({ seccao: sec[1], titulo: sec[2], itens });
  }
  return secoes;
}

/** Monta o inventario inteiro a partir de uma raiz de repo. */
export function gerarRotas(raiz = RAIZ_PADRAO) {
  const urls = lerUrls(raiz);
  const menu = lerMenu(raiz);
  const consts = lerConstantesRotas(raiz);
  const caminhosValidos = new Set(urls.filter((u) => !u.so_dev).map((u) => u.caminho));
  const itensMenu = menu.flatMap((s) => s.itens.map((i) => ({ ...i, seccao: s.seccao })));

  const telas = urls
    .filter((u) => u.arquivo && !u.so_dev)
    .map((u) => ({
      caminho: u.caminho,
      componente: u.componente,
      arquivo: u.arquivo,
      guards: u.guards,
      permissao: u.permissao,
      no_menu: itensMenu.some((i) => i.caminho === u.caminho),
      ...fechoDaTela(raiz, path.join(raiz, u.arquivo)),
    }));

  const hooks = {};
  for (const t of telas)
    for (const h of t.hooks) {
      hooks[h.nome] ??= { arquivo: h.arquivo, rotas: [] };
      hooks[h.nome].rotas.push(t.caminho);
    }

  // `// comentario` citando ROUTES.X nao conta como uso.
  const fonteSemComentario = ["src/"]
    .flatMap((d) => {
      const out = [];
      const andar = (dir) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
          const p = path.join(dir, e.name);
          if (e.isDirectory()) andar(p);
          else if (/\.tsx?$/.test(e.name) && !ehTeste(p)) out.push(p);
        }
      };
      andar(path.join(raiz, d));
      return out;
    })
    .map((p) => fs.readFileSync(p, "utf8"))
    .join("\n")
    .replace(/\/\/[^\n]*/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "");
  // `ROUTES.X` ou o proprio caminho como string literal no AppRoutes contam como uso:
  // varias telas sao registradas por caminho literal, nao pela constante.
  const chavesMortas = Object.entries(consts)
    .filter(([chave, caminho]) => {
      if (new RegExp(`ROUTES\\.${chave}\\b`).test(fonteSemComentario)) return false;
      const literal = new RegExp(`["'\`]${caminho.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\`]`);
      return !literal.test(fonteSemComentario);
    })
    .map(([chave, caminho]) => ({ chave, caminho }));

  const problemas = [
    ...itensMenu
      .filter((i) => i.caminho && !caminhosValidos.has(i.caminho))
      .map((i) => ({
        tipo: "menu_sem_rota",
        id: i.caminho,
        detalhe: `"${i.rotulo}" (secao ${i.seccao}) aponta para rota nao registrada em AppRoutes`,
      })),
    ...urls
      .filter((u) => u.componente && !u.arquivo && !u.redireciona)
      .map((u) => ({
        tipo: "rota_sem_arquivo",
        id: u.caminho,
        detalhe: `${u.componente} nao resolve em AppRoutes`,
      })),
    ...chavesMortas.map((c) => ({
      tipo: "rota_constante_morta",
      id: c.chave,
      detalhe: `ROUTES.${c.chave} (${c.caminho}) declarada e nunca usada`,
    })),
    ...telas.flatMap((t) =>
      t.imports_quebrados.map((q) => ({ tipo: "import_quebrado", id: t.caminho, detalhe: q }))
    ),
    ...urls
      .filter((u) => u.so_dev)
      .map((u) => ({
        tipo: "rota_dev",
        id: u.caminho,
        detalhe: "registrada so com import.meta.env.DEV: fora do bundle de producao",
      })),
  ];

  return {
    format_version: 1,
    fonte:
      "scripts/inventario/gerar-rotas.mjs (le AppRoutes.tsx, routes.ts, AppSidebar.tsx e os imports de cada tela)",
    resumo: {
      urls: urls.length,
      rotas_protegidas: urls.filter((u) => u.protegida).length,
      rotas_so_dev: urls.filter((u) => u.so_dev).length,
      telas_com_arquivo: telas.length,
      itens_de_menu: itensMenu.length,
      hooks_distintos: Object.keys(hooks).length,
      problemas: problemas.length,
    },
    urls,
    menu,
    telas,
    hooks: Object.fromEntries(
      Object.keys(hooks)
        .sort()
        .map((k) => [k, { arquivo: hooks[k].arquivo, rotas: unico(hooks[k].rotas) }])
    ),
    problemas,
  };
}

export const serializar = (inv) => JSON.stringify(inv, null, 2) + "\n";

function main(argv) {
  const saida = path.join(RAIZ_PADRAO, SAIDA_REL);
  const conteudo = serializar(gerarRotas(RAIZ_PADRAO));
  if (argv.includes("--check")) {
    const atual = fs.existsSync(saida) ? fs.readFileSync(saida, "utf8") : "";
    if (atual !== conteudo) {
      console.error(
        `${SAIDA_REL} desatualizado: rode node scripts/inventario/gerar-rotas.mjs e commite o resultado.`
      );
      process.exit(1);
    }
    console.log(`${SAIDA_REL} em dia.`);
    return;
  }
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  fs.writeFileSync(saida, conteudo);
  const r = JSON.parse(conteudo).resumo;
  console.log(
    `rotas.json: ${r.urls} URLs (${r.rotas_protegidas} protegidas, ${r.rotas_so_dev} so dev), ${r.telas_com_arquivo} telas, ${r.itens_de_menu} itens de menu, ${r.hooks_distintos} hooks, ${r.problemas} problemas.`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(process.argv.slice(2));
