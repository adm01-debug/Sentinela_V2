#!/usr/bin/env node
// Garante que o chart em `helm/` realmente renderiza recursos.
// O chart existiu por muito tempo com Chart.yaml e _helpers.tpl mas sem
// nenhum template de workload: `helm install` nao criava nada, e ninguem
// percebia porque nao havia verificacao. Este check fecha essa lacuna.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const raiz = process.cwd();
const chartDir = join(raiz, "helm");
const falhas = [];

function falhar(msg) {
  falhas.push(msg);
}

if (!existsSync(join(chartDir, "Chart.yaml"))) {
  falhar("helm/Chart.yaml ausente");
} else {
  const chart = readFileSync(join(chartDir, "Chart.yaml"), "utf8");
  if (!/^name:\s*\S+/m.test(chart)) falhar("Chart.yaml sem `name`");
  if (!/^version:\s*\S+/m.test(chart)) falhar("Chart.yaml sem `version`");
}

const obrigatorios = ["templates/deployment.yaml", "templates/service.yaml"];
for (const t of obrigatorios) {
  if (!existsSync(join(chartDir, t))) falhar(`template obrigatorio ausente: helm/${t}`);
}

// Se o helm estiver disponivel, valida de verdade (lint + render).
let helmOk = true;
try {
  execFileSync("helm", ["version", "--short"], { stdio: "ignore" });
} catch {
  helmOk = false;
}

if (helmOk) {
  try {
    execFileSync("helm", ["lint", chartDir], { stdio: "pipe" });
  } catch (e) {
    falhar(
      `helm lint falhou: ${String(e.stdout || e.message)
        .trim()
        .slice(0, 400)}`
    );
  }

  let render = "";
  try {
    render = execFileSync("helm", ["template", "sentinela", chartDir], {
      encoding: "utf8",
      stdio: "pipe",
    });
  } catch (e) {
    falhar(
      `helm template falhou: ${String(e.stderr || e.message)
        .trim()
        .slice(0, 400)}`
    );
  }

  const esperados = ["Deployment", "Service", "ConfigMap", "HorizontalPodAutoscaler"];
  for (const kind of esperados) {
    if (!new RegExp(`^kind:\\s*${kind}\\s*$`, "m").test(render)) {
      falhar(`helm template nao renderizou ${kind}`);
    }
  }
} else {
  console.warn("[helm] binario `helm` ausente; validando so a estrutura do chart.");
}

if (falhas.length) {
  console.error("check-helm-chart: falhas encontradas:");
  for (const f of falhas) console.error(`  - ${f}`);
  process.exit(1);
}
console.log("check-helm-chart: ok");
