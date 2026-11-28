import assert from "node:assert/strict";
import test from "node:test";
import {
  analyze,
  parseCatalog,
  parseConfigFunctions,
  parsePanelGroups,
} from "./edge-functions-covered.mjs";

const CATALOG = `export const EDGE_FUNCTIONS: EdgeFunctionEntry[] = [
  { name: "delete-user-data", group: "Funcao essencial", label: "Exclusao" },
  { name: "send-push-notification", group: "Comunicacao", label: "Push" },
  { name: "send-webhook", group: "Comunicacao", label: "Webhook" },
];
`;

const PANEL = `
const PUSH_FUNCTIONS = ["send-push-notification"];

const CORE_FUNCTIONS: Array<{ name: string; label: string }> = [
  { name: "delete-user-data", label: "Exclusao" },
];

async function loadEdgesHealth(): Promise<ChannelHealth> {}
`;

const base = {
  dirs: ["delete-user-data", "send-push-notification", "send-webhook"],
  configNames: ["delete-user-data", "send-push-notification", "send-webhook"],
  catalog: parseCatalog(CATALOG),
  panel: { ...parsePanelGroups(PANEL), coreText: PANEL },
};

test("parseCatalog le grupo e rotulo e ignora comentarios", () => {
  assert.deepEqual(parseCatalog(`// name: "falso", label: "ruido"\n${CATALOG}`), [
    { name: "delete-user-data", group: "Funcao essencial", label: "Exclusao" },
    { name: "send-push-notification", group: "Comunicacao", label: "Push" },
    { name: "send-webhook", group: "Comunicacao", label: "Webhook" },
  ]);
});

test("parseConfigFunctions aceita apenas entradas [functions.x]", () => {
  assert.deepEqual(
    parseConfigFunctions(`[functions.a]\nverify_jwt = true\n# [functions.b]\n[edge_runtime]\n`),
    ["a"]
  );
});

test("catalogo completo nao gera problema", () => {
  assert.deepEqual(analyze(base).problems, []);
});

test("funcao publicada fora do catalogo falha", () => {
  const result = analyze({
    ...base,
    dirs: [...base.dirs, "nova-edge"],
    configNames: [...base.configNames, "nova-edge"],
  });
  assert.match(result.problems.join("\n"), /fora do catalogo do painel: nova-edge/u);
});

test("rotulo divergente entre tela e catalogo falha", () => {
  const result = analyze({
    ...base,
    panel: { ...base.panel, coreText: PANEL.replace('"Exclusao" }', '"Excluir" }') },
  });
  assert.match(result.problems.join("\n"), /rotulo divergente/u);
});

test("funcao essencial removida da tela falha", () => {
  const result = analyze({
    ...base,
    panel: { ...base.panel, coreText: "async function loadEdgesHealth() {}" },
  });
  assert.match(result.problems.join("\n"), /nao vigia a funcao essencial: delete-user-data/u);
});
