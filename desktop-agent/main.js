"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
const crypto = require("crypto");
const path = require("path");
const os = require("os");
const electron = require("electron");
const log = require("electron-log");
const Store = require("electron-store");
const AutoLaunch = require("auto-launch");
const screenshot = require("screenshot-desktop");
const node_crypto = require("node:crypto");
const util = require("util");
const child_process = require("child_process");
const electronUpdater = require("electron-updater");
const fs = require("fs");
function _interopNamespaceDefault(e) {
  const n = Object.create(null, { [Symbol.toStringTag]: { value: "Module" } });
  if (e) {
    for (const k in e) {
      if (k !== "default") {
        const d = Object.getOwnPropertyDescriptor(e, k);
        Object.defineProperty(n, k, d.get ? d : {
          enumerable: true,
          get: () => e[k]
        });
      }
    }
  }
  n.default = e;
  return Object.freeze(n);
}
const path__namespace = /* @__PURE__ */ _interopNamespaceDefault(path);
const os__namespace = /* @__PURE__ */ _interopNamespaceDefault(os);
const CONFIG = {
  // Backend API
  API_URL: process.env.SENTINELA_API_URL || "https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1",
  // Screenshot settings
  SCREENSHOT_INTERVAL_MS: 5 * 60 * 1e3,
  // 5 minutes
  SCREENSHOT_QUALITY: 80,
  // Gravacao continua de tela. Trecho curto para que uma queda do agente perca
  // no maximo um trecho; a retencao do servidor e de 7 dias
  // (data_retention_policies). SENTINELA_RECORDING_ENABLED=false desliga.
  RECORDING_ENABLED: process.env.SENTINELA_RECORDING_ENABLED !== "false",
  RECORDING_SEGMENT_SECONDS: Number(process.env.SENTINELA_RECORDING_SEGMENT_SECONDS || 60),
  // OCR local (epico DLP F2). Acima do teto a imagem e recusada em vez de
  // travar a maquina do usuario; a captura sobe marcada como nao verificada.
  OCR_ENABLED: process.env.SENTINELA_OCR_ENABLED !== "false",
  OCR_MAX_IMAGE_MP: Number(process.env.SENTINELA_OCR_MAX_IMAGE_MP || 4),
  // US-F3-03: quando o OCR local falha (pacote ausente, imagem acima do teto)
  // ou devolve confianca baixa, o texto da captura e lido no servidor. Sem
  // isso uma imagem grande fica sem verificacao nenhuma.
  OCR_CLOUD_FALLBACK: process.env.SENTINELA_OCR_CLOUD_FALLBACK !== "false",
  /** Abaixo disto o resultado local conta como ilegivel. */
  OCR_CLOUD_MIN_CONFIDENCE: Number(process.env.SENTINELA_OCR_CLOUD_MIN_CONF || 60),
  /** Acima disto nem tenta local: manda direto para o servidor. */
  OCR_CLOUD_MIN_MP: Number(process.env.SENTINELA_OCR_CLOUD_MIN_MP || 2),
  OCR_CLOUD_TIMEOUT_MS: Number(process.env.SENTINELA_OCR_CLOUD_TIMEOUT_MS || 2e4),
  // Activity reporting interval
  ACTIVITY_REPORT_INTERVAL_MS: 60 * 1e3,
  // 1 minute
  // App tracking interval
  APP_TRACKING_INTERVAL_MS: 5 * 1e3,
  // 5 seconds
  // Heartbeat interval
  HEARTBEAT_INTERVAL_MS: 30 * 1e3,
  // 30 seconds
  // Batch send interval
  BATCH_SEND_INTERVAL_MS: 30 * 1e3,
  // 30 seconds
  // Max retries for failed sends
  MAX_RETRIES: 3,
  // Idle threshold in seconds
  IDLE_THRESHOLD_SECONDS: 300,
  // 5 minutes
  // Stealth mode
  STEALTH_SHORTCUT: "CommandOrControl+Shift+Alt+S",
  STEALTH_PASSWORD: "",
  // Set during installation
  // Auto-update
  AUTO_UPDATE_CHECK_INTERVAL_MS: 4 * 60 * 60 * 1e3,
  // 4 hours
  UPDATE_URL: "https://releases.sentinela.app/agent",
  // Data retention (local cache)
  LOCAL_CACHE_MAX_ITEMS: 1e3,
  LOCAL_CACHE_MAX_AGE_MS: 24 * 60 * 60 * 1e3
  // 24 hours
};
class AuthService {
  agentKey;
  constructor(agentKey) {
    this.agentKey = agentKey;
  }
  async validate() {
    try {
      const response = await fetch(`${CONFIG.API_URL}/validate-agent-key`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          agentKey: this.agentKey,
          deviceInfo: {
            platform: process.platform,
            arch: process.arch,
            hostname: os__namespace.hostname()
          }
        })
      });
      if (!response.ok) {
        const error = await response.json();
        return { valid: false, error: error.error || "Authentication failed" };
      }
      const data = await response.json();
      return data;
    } catch (error) {
      log.error("Auth validation error:", error);
      return { valid: false, error: "Connection failed. Check your internet." };
    }
  }
}
const CHUNK_SIZE = 256;
const MIN_CHUNK_CHARS = 32;
function normalizeText(value) {
  return value.replace(/\s+/g, " ").trim();
}
function sha256Hex(value) {
  return node_crypto.createHash("sha256").update(value, "utf8").digest("hex");
}
const ACTION_RANK$1 = { none: 0, alert: 1, redact: 2, block: 3 };
const SEVERITY_RANK$1 = { none: 0, low: 1, medium: 2, high: 3, critical: 4 };
function maskPreview$1(chunk) {
  const visible = chunk.slice(0, 24);
  return `${visible}${chunk.length > 24 ? "..." : ""}`;
}
let index = /* @__PURE__ */ new Map();
let chunkLengths = /* @__PURE__ */ new Set();
let hasUnknownLengths = false;
function setFingerprints(fingerprints) {
  const next = /* @__PURE__ */ new Map();
  for (const fp of fingerprints) {
    if (!fp.chunk_hash) continue;
    const bucket = next.get(fp.chunk_hash);
    if (bucket) bucket.push(fp);
    else next.set(fp.chunk_hash, [fp]);
  }
  index = next;
  const lengths = fingerprints.map((fp) => fp.chunk_hash_length).filter((len) => typeof len === "number" && len >= MIN_CHUNK_CHARS);
  chunkLengths = new Set(lengths.length > 0 ? lengths : [CHUNK_SIZE]);
  hasUnknownLengths = lengths.length < fingerprints.filter((fp) => fp.chunk_hash).length;
  log.info(
    `[fingerprint] ${next.size} hash(es) carregado(s) de ${fingerprints.length} fingerprint(s)`
  );
}
function hasFingerprints() {
  return index.size > 0;
}
function scanByWordBoundaries(text, matches, count) {
  if (text.length > MAX_BOUNDARY_SCAN_CHARS) return;
  const starts = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== " " && (i === 0 || text[i - 1] === " ")) starts.push(i);
  }
  for (const start of starts) {
    for (let end = start + MIN_CHUNK_CHARS; end <= text.length; end++) {
      const next = text[end];
      if (next !== void 0 && next !== " ") continue;
      count(1);
      const slice = text.slice(start, end);
      const hits = index.get(sha256Hex(slice));
      if (!hits) continue;
      for (const fp of hits) {
        matches.push({
          fingerprint_id: fp.id,
          document_name: fp.document_name,
          document_type: fp.document_type,
          chunk_index: fp.chunk_index,
          total_chunks: fp.total_chunks,
          severity: fp.severity,
          action: fp.action,
          start,
          end,
          preview: maskPreview$1(slice)
        });
      }
      if (matches.length > 0) return;
    }
  }
}
const MAX_BOUNDARY_SCAN_CHARS = 2e4;
function scanForFingerprints(text) {
  const empty = {
    matched: false,
    matches: [],
    highestAction: "none",
    highestSeverity: "none",
    scanned_chunks: 0
  };
  if (!text || index.size === 0) return empty;
  const normalized = normalizeText(text);
  if (!normalized) return empty;
  const matches = [];
  let scanned = 0;
  outer: for (const length of chunkLengths) {
    if (length < MIN_CHUNK_CHARS) continue;
    for (let start = 0; start + MIN_CHUNK_CHARS <= normalized.length; start++) {
      const slice = normalized.slice(start, start + length);
      if (slice.trim().length < MIN_CHUNK_CHARS) continue;
      scanned++;
      const hits = index.get(sha256Hex(slice));
      if (!hits) continue;
      for (const fp of hits) {
        matches.push({
          fingerprint_id: fp.id,
          document_name: fp.document_name,
          document_type: fp.document_type,
          chunk_index: fp.chunk_index,
          total_chunks: fp.total_chunks,
          severity: fp.severity,
          action: fp.action,
          start,
          end: start + slice.length,
          preview: maskPreview$1(slice)
        });
      }
      if (matches.length > 0) break outer;
    }
  }
  if (matches.length === 0 && hasUnknownLengths)
    scanByWordBoundaries(normalized, matches, (n) => scanned += n);
  let highestAction = "none";
  let highestSeverity = "none";
  for (const m of matches) {
    if ((ACTION_RANK$1[m.action] ?? 0) > (ACTION_RANK$1[highestAction] ?? 0)) highestAction = m.action;
    if ((SEVERITY_RANK$1[m.severity] ?? 0) > (SEVERITY_RANK$1[highestSeverity] ?? 0))
      highestSeverity = m.severity;
  }
  if (matches.length > 0) {
    log.warn(
      `[fingerprint] documento protegido: "${matches[0].document_name}" (severity=${highestSeverity}, action=${highestAction})`
    );
  }
  return {
    matched: matches.length > 0,
    matches,
    highestAction,
    highestSeverity,
    scanned_chunks: scanned
  };
}
const ACTION_RANK = { none: 0, alert: 1, redact: 2, block: 3 };
const SEVERITY_RANK = { none: 0, low: 1, medium: 2, high: 3, critical: 4 };
function validateCPF(value) {
  const cpf = value.replace(/\D/g, "");
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(cpf[i]) * (10 - i);
  let d1 = sum * 10 % 11;
  if (d1 === 10) d1 = 0;
  if (d1 !== parseInt(cpf[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(cpf[i]) * (11 - i);
  let d2 = sum * 10 % 11;
  if (d2 === 10) d2 = 0;
  return d2 === parseInt(cpf[10]);
}
function validateCNPJ(value) {
  const cnpj = value.replace(/\D/g, "");
  if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;
  const calc = (slice, weights) => {
    const sum = slice.split("").reduce((acc, d, i) => acc + parseInt(d) * weights[i], 0);
    const r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };
  const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const w2 = [6, ...w1];
  return calc(cnpj.slice(0, 12), w1) === parseInt(cnpj[12]) && calc(cnpj.slice(0, 13), w2) === parseInt(cnpj[13]);
}
function validateLuhn(value) {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}
function runValidator(name, value) {
  if (!name) return true;
  switch (name) {
    case "cpf":
      return validateCPF(value);
    case "cnpj":
      return validateCNPJ(value);
    case "luhn":
      return validateLuhn(value);
    default:
      return true;
  }
}
function maskPreview(value) {
  if (value.length <= 4) return "****";
  return value.slice(0, 2) + "*".repeat(Math.max(0, value.length - 4)) + value.slice(-2);
}
const MAX_PATTERN_LENGTH = 500;
const NESTED_QUANTIFIER_RE = /\([^)]*[+*?][^)]*\)[+*?{]/;
function isSafeRegex(pattern) {
  if (pattern.length > MAX_PATTERN_LENGTH) return false;
  if (NESTED_QUANTIFIER_RE.test(pattern)) return false;
  return true;
}
class DLPEngine {
  classifiers = /* @__PURE__ */ new Map();
  policies = [];
  compiled = /* @__PURE__ */ new Map();
  loadClassifiers(list) {
    this.classifiers.clear();
    this.compiled.clear();
    for (const c of list) {
      this.classifiers.set(c.code, c);
      if (!isSafeRegex(c.pattern)) {
        log.warn(`DLP: rejected unsafe regex for classifier ${c.code}`);
        continue;
      }
      try {
        this.compiled.set(c.code, new RegExp(c.pattern, "gi"));
      } catch (err) {
        log.warn(`DLP: invalid regex for classifier ${c.code}`, err);
      }
    }
  }
  loadPolicies(list) {
    this.policies = list.filter((p) => p.is_active);
    for (const p of this.policies) {
      if (p.custom_pattern) {
        const key = `policy:${p.id}`;
        if (!isSafeRegex(p.custom_pattern)) {
          log.warn(`DLP: rejected unsafe custom regex on policy ${p.id}`);
        } else {
          try {
            this.compiled.set(key, new RegExp(p.custom_pattern, "gi"));
          } catch (err) {
            log.warn(`DLP: invalid custom regex on policy ${p.id}`, err);
          }
        }
      }
    }
  }
  scan(text, scope = "clipboard") {
    const matches = [];
    if (!text || text.length === 0) {
      return { matched: false, matches, highestAction: "none", highestSeverity: "none" };
    }
    for (const policy of this.policies) {
      if (!policy.scope.includes(scope)) continue;
      if (policy.classifier_code) {
        const cls = this.classifiers.get(policy.classifier_code);
        const re = this.compiled.get(policy.classifier_code);
        if (cls && re) {
          re.lastIndex = 0;
          let m;
          while ((m = re.exec(text)) !== null) {
            if (!runValidator(cls.validator, m[0])) continue;
            matches.push({
              classifier_code: cls.code,
              classifier_name: cls.name,
              policy_id: policy.id,
              severity: policy.severity,
              action: policy.action,
              start: m.index,
              end: m.index + m[0].length,
              preview: maskPreview(m[0])
            });
            if (m.index === re.lastIndex) re.lastIndex++;
          }
        }
      }
      const customRe = this.compiled.get(`policy:${policy.id}`);
      if (customRe) {
        customRe.lastIndex = 0;
        let m;
        while ((m = customRe.exec(text)) !== null) {
          matches.push({
            classifier_code: "CUSTOM",
            classifier_name: policy.name,
            policy_id: policy.id,
            severity: policy.severity,
            action: policy.action,
            start: m.index,
            end: m.index + m[0].length,
            preview: maskPreview(m[0])
          });
          if (m.index === customRe.lastIndex) customRe.lastIndex++;
        }
      }
      if (policy.keywords && policy.keywords.length > 0) {
        const lower = text.toLowerCase();
        for (const kw of policy.keywords) {
          const k = kw.trim().toLowerCase();
          if (!k) continue;
          let idx = lower.indexOf(k);
          while (idx !== -1) {
            matches.push({
              classifier_code: "KEYWORD",
              classifier_name: policy.name,
              policy_id: policy.id,
              severity: policy.severity,
              action: policy.action,
              start: idx,
              end: idx + k.length,
              preview: maskPreview(kw)
            });
            idx = lower.indexOf(k, idx + k.length);
          }
        }
      }
    }
    let highestAction = "none";
    let highestSeverity = "none";
    if (hasFingerprints()) {
      const fp = scanForFingerprints(text);
      for (const m of fp.matches) {
        matches.push({
          classifier_code: "FINGERPRINT",
          classifier_name: m.document_name,
          severity: m.severity,
          action: m.action,
          start: m.start,
          end: m.end,
          preview: m.preview
        });
      }
    }
    for (const m of matches) {
      if (ACTION_RANK[m.action] > ACTION_RANK[highestAction]) highestAction = m.action;
      if (SEVERITY_RANK[m.severity] > SEVERITY_RANK[highestSeverity]) highestSeverity = m.severity;
    }
    return { matched: matches.length > 0, matches, highestAction, highestSeverity };
  }
  hasPolicies() {
    return this.policies.length > 0 || hasFingerprints();
  }
}
const dlpEngine = new DLPEngine();
function redactImage(image, regions, options = {}) {
  const padding = options.padding ?? 2;
  const [r, g, b] = options.color ?? [0, 0, 0, 255];
  let pintados = 0;
  for (const region of regions) {
    if (!(region.width > 0) || !(region.height > 0)) continue;
    const x0 = clampInt(region.x - padding, 0, image.width);
    const y0 = clampInt(region.y - padding, 0, image.height);
    const x1 = clampInt(region.x + region.width + padding, 0, image.width);
    const y1 = clampInt(region.y + region.height + padding, 0, image.height);
    if (x1 <= x0 || y1 <= y0) continue;
    pintados++;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const idx = (y * image.width + x) * 4;
        image.data[idx] = r;
        image.data[idx + 1] = g;
        image.data[idx + 2] = b;
      }
    }
  }
  return pintados;
}
function watermarkImage(image, options) {
  if (options.lines.length === 0) return;
  const bandHeight = Math.min(options.bandHeight ?? 28, Math.max(12, Math.floor(image.height / 4)));
  const [br, bg, bb, ba] = options.background ?? [0, 0, 0, 140];
  const top = image.height - bandHeight;
  for (let y = top; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const idx = (y * image.width + x) * 4;
      image.data[idx] = blend(image.data[idx], br, ba);
      image.data[idx + 1] = blend(image.data[idx + 1], bg, ba);
      image.data[idx + 2] = blend(image.data[idx + 2], bb, ba);
    }
  }
  const lineHeight = Math.max(6, Math.floor(bandHeight / (options.lines.length + 1)));
  options.lines.forEach((line, lineIndex) => {
    const baseline = top + lineHeight * (lineIndex + 1);
    for (let i = 0; i < line.length; i++) {
      const ch = line.charCodeAt(i);
      for (let dy = 0; dy < 5; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          if ((ch >> (dy + dx) % 8 & 1) === 0) continue;
          const px = 4 + i * 4 + dx;
          const py = baseline - 5 + dy;
          if (px < 0 || px >= image.width || py < top || py >= image.height) continue;
          const idx = (py * image.width + px) * 4;
          image.data[idx] = 255;
          image.data[idx + 1] = 255;
          image.data[idx + 2] = 255;
        }
      }
    }
  });
}
function buildWatermarkLines(input) {
  const quando = input.capturedAt.toISOString().replace("T", " ").slice(0, 19);
  const quem = [input.employeeName, input.hostname].filter(Boolean).join(" @ ") || "desconhecido";
  const onde = input.companyName || "empresa nao identificada";
  return [`${onde} | ${quem}`, `${quando} UTC | #${input.watermarkId.slice(0, 8)}`];
}
function blend(base, overlay, alpha) {
  const a = clampInt(alpha, 0, 255) / 255;
  return Math.round(base * (1 - a) + overlay * a);
}
function clampInt(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}
function findSensitiveScreenMatches(input, scan) {
  const alvo = [input.windowTitle, input.url].filter(Boolean).join(" ");
  if (!alvo.trim()) return [];
  const result = scan(alvo, "screenshot");
  if (!result.matched) return [];
  const vistos = /* @__PURE__ */ new Set();
  const saida = [];
  for (const match of result.matches) {
    if (vistos.has(match.classifier_code)) continue;
    vistos.add(match.classifier_code);
    saida.push({
      classifierCode: match.classifier_code,
      reason: `Janela ativa casou com o classificador ${match.classifier_code}`
    });
  }
  return saida;
}
function fullScreenRegion(size, bandHeight = 0) {
  const altura = Math.max(0, size.height - bandHeight);
  if (size.width <= 0 || altura <= 0) return [];
  return [{ x: 0, y: 0, width: size.width, height: altura }];
}
const DEFAULTS$1 = {
  lang: "por+eng",
  maxImageMegapixels: 4
};
async function extractText(buffer, engine, options = {}) {
  const inicio = Date.now();
  const lang = options.lang ?? DEFAULTS$1.lang;
  const maxMp = options.maxImageMegapixels ?? DEFAULTS$1.maxImageMegapixels;
  const falha = (error) => ({
    text: "",
    words: [],
    durationMs: Date.now() - inicio,
    ok: false,
    error
  });
  if (!engine) return falha("motor de OCR nao configurado");
  if (!buffer || buffer.length === 0) return falha("buffer de imagem vazio");
  if (options.imageSize) {
    const { width, height } = options.imageSize;
    const mp = width * height / 1e6;
    if (mp > maxMp) {
      return falha(`imagem com ${mp.toFixed(1)}MP excede OCR_MAX_IMAGE_MP=${maxMp}`);
    }
  }
  try {
    const saida = await engine.recognize(buffer, { lang });
    return {
      text: saida.text ?? "",
      words: saida.words ?? [],
      durationMs: Date.now() - inicio,
      ok: true
    };
  } catch (err) {
    const motivo = err instanceof Error ? err.message : String(err);
    return falha(motivo);
  }
}
function sensitiveRegions(words, scan) {
  const casadas = words.filter((w) => w.text.trim() && scan(w.text).matched);
  if (casadas.length === 0) return [];
  const linhas = [];
  for (const palavra of casadas) {
    const alvo = linhas.find(
      (linha) => Math.abs(linha[0].bbox.y - palavra.bbox.y) <= Math.max(4, palavra.bbox.height / 2)
    );
    if (alvo) alvo.push(palavra);
    else linhas.push([palavra]);
  }
  return linhas.map((linha) => {
    const x1 = Math.min(...linha.map((w) => w.bbox.x));
    const y1 = Math.min(...linha.map((w) => w.bbox.y));
    const x2 = Math.max(...linha.map((w) => w.bbox.x + w.bbox.width));
    const y2 = Math.max(...linha.map((w) => w.bbox.y + w.bbox.height));
    return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
  });
}
function detectDisplayServer(platform, env) {
  if (platform !== "linux") return "not-linux";
  if (env.WAYLAND_DISPLAY) return "wayland";
  if (env.XDG_SESSION_TYPE === "wayland") return "wayland";
  return "x11";
}
function canCaptureDirectly(display) {
  return display === "x11" || display === "not-linux";
}
function captureDiagnosis(display, hasPortalHint) {
  if (canCaptureDirectly(display)) return "";
  if (!hasPortalHint) {
    return "sessao Wayland sem xdg-desktop-portal: a captura de tela nao vai funcionar. Instale xdg-desktop-portal e xdg-desktop-portal-gtk.";
  }
  return "sessao Wayland: a captura depende do xdg-desktop-portal e de autorizacao do usuario no dialogo do sistema a cada vez.";
}
const DEFAULTS = {
  timeoutMs: 2e4
};
function decidirFallbackNuvem(input) {
  if (!input.ocrEnabled) return { usar: false };
  if (input.megapixels >= input.minMegapixelsCloud) {
    return { usar: true, reason: "imagem_grande" };
  }
  if (input.megapixels > input.maxMegapixels) {
    return { usar: true, reason: "imagem_grande" };
  }
  if (!input.temMotorLocal) return { usar: true, reason: "sem_motor_local" };
  if (input.confiancaLocal !== null && input.confiancaLocal < input.minConfidenceLocal) {
    return { usar: true, reason: "confianca_baixa" };
  }
  return { usar: false };
}
async function extractTextCloud(image, options) {
  const inicio = Date.now();
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULTS.timeoutMs;
  if (!image || image.length === 0) {
    return { ok: false, text: "", confidence: 0, durationMs: 0, error: "imagem vazia" };
  }
  if (!options.apiUrl || !options.agentKey) {
    return {
      ok: false,
      text: "",
      confidence: 0,
      durationMs: 0,
      error: "API_URL ou agent key ausente"
    };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(`${options.apiUrl}/ocr-screenshot`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-agent-key": options.agentKey
      },
      body: JSON.stringify({ image_base64: image.toString("base64"), language: "por" }),
      signal: controller.signal
    });
    const duracao = () => Date.now() - inicio;
    const corpo = await response.json().catch(() => ({}));
    if (!response.ok || corpo.success === false) {
      return {
        ok: false,
        text: "",
        confidence: 0,
        durationMs: duracao(),
        error: corpo.error ?? `HTTP ${response.status}`
      };
    }
    const texto = typeof corpo.text === "string" ? corpo.text : "";
    if (!texto || texto === "[NO TEXT DETECTED]") {
      return { ok: true, text: "", confidence: 1, durationMs: duracao() };
    }
    const confianca = typeof corpo.confidence === "number" ? corpo.confidence : 0.9;
    return { ok: true, text: texto, confidence: confianca, durationMs: duracao() };
  } catch (error) {
    const motivo = error instanceof Error ? error.name === "AbortError" ? `timeout apos ${timeoutMs}ms` : error.message : "erro desconhecido";
    return { ok: false, text: "", confidence: 0, durationMs: Date.now() - inicio, error: motivo };
  } finally {
    clearTimeout(timer);
  }
}
function comandoPortal(display) {
  if (display !== "wayland") return null;
  return [
    "gdbus",
    "call",
    "--session",
    "--dest",
    "org.freedesktop.portal.Desktop",
    "--object-path",
    "/org/freedesktop/portal/desktop",
    "--method",
    "org.freedesktop.portal.Screenshot.Screenshot",
    "",
    "{'interactive': <true>, 'modal': <true>}"
  ];
}
function interpretarRespostaPortal(saida) {
  const response = saida.match(/\(\s*uint32\s+(\d+)/);
  if (!response) return { ok: false, motivo: "resposta do portal em formato inesperado" };
  const codigo = Number(response[1]);
  if (codigo !== 0) {
    return {
      ok: false,
      motivo: codigo === 1 ? "captura cancelada pelo usuario no portal" : `portal recusou (codigo ${codigo})`
    };
  }
  const uri = saida.match(/'(file:\/\/[^']+)'/);
  if (!uri) return { ok: false, motivo: "portal respondeu sucesso sem informar o arquivo" };
  return { ok: true, uri: uri[1] };
}
function uriParaCaminho(uri) {
  const semEsquema = uri.replace(/^file:\/\//, "");
  try {
    return decodeURIComponent(semEsquema);
  } catch {
    return semEsquema;
  }
}
async function capturarPeloPortal(display, executar) {
  const comando = comandoPortal(display);
  if (!comando) return { ok: false, motivo: "captura por portal so se aplica ao Wayland" };
  try {
    const { stdout } = await executar(comando);
    const resultado = interpretarRespostaPortal(stdout);
    if (!resultado.ok) return resultado;
    return { ok: true, uri: uriParaCaminho(resultado.uri) };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, motivo: `portal indisponivel (${msg})` };
  }
}
function decidirGate(rows) {
  const linha = Array.isArray(rows) ? rows[0] : void 0;
  if (!linha || !linha.policy_id || !linha.policy_version)
    return { permite: false, motivo: "sem_politica" };
  if (!linha.consent_id || !linha.accepted_at) return { permite: false, motivo: "sem_aceite" };
  return {
    permite: true,
    aceite: {
      policyId: String(linha.policy_id),
      policyVersion: String(linha.policy_version),
      signerName: typeof linha.signer_name === "string" ? linha.signer_name : null,
      acceptedAt: String(linha.accepted_at)
    }
  };
}
function decidirGatePorResposta(status, corpo) {
  if (status !== 200) return { permite: false, motivo: "falha_consulta" };
  if (!corpo || typeof corpo !== "object" || !("aceite" in corpo)) {
    return { permite: false, motivo: "falha_consulta" };
  }
  return decidirGate(corpo.aceite);
}
class ScreenshotService {
  dataSender;
  timer = null;
  blurSensitive = false;
  captureIntervalMs = CONFIG.SCREENSHOT_INTERVAL_MS;
  consentAgentKey = null;
  // E112: ultima decisao do servidor sobre o aceite de captura. null = ainda
  // nao perguntou; falha de rede/consulta zera para NAO capturar ate confirmar.
  decisaoAceite = null;
  habilitada = true;
  companyName = null;
  employeeName = null;
  ocrEngine = null;
  agentKey = null;
  /**
   * Motor de OCR (epico DLP F2). Sem ele o agente continua funcionando: o
   * pipeline marca `dlp_unverified` e so a redacao por titulo de janela roda.
   */
  setOcrEngine(engine) {
    this.ocrEngine = engine;
  }
  /**
   * Chave do agente para o OCR em nuvem (US-F3-03). Sem ela o fallback fica
   * desligado e a captura segue como antes.
   */
  setAgentKey(key) {
    this.agentKey = key;
    this.consentAgentKey = key;
  }
  /** E112: pergunta ao servidor se ha politica publicada e aceite vigente. */
  async confirmarAceite() {
    if (!this.consentAgentKey) return null;
    try {
      const resp = await fetch(`${CONFIG.API_URL}/agent-collector`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-agent-key": this.consentAgentKey },
        body: JSON.stringify({ data_type: "consent_check", data: {} })
      });
      let corpo = null;
      try {
        corpo = await resp.json();
      } catch {
        corpo = null;
      }
      const decisao = decidirGatePorResposta(resp.status, corpo);
      this.decisaoAceite = decisao;
      return decisao.permite ? decisao.aceite : null;
    } catch (e) {
      this.decisaoAceite = { permite: false, motivo: "falha_consulta" };
      log.warn("Aceite de captura nao confirmado:", e instanceof Error ? e.message : e);
      return null;
    }
  }
  constructor(dataSender2) {
    this.dataSender = dataSender2;
  }
  /**
   * Politica de privacidade vinda do servidor
   * (`monitoring_settings.screen_capture.blur_sensitive`, sincronizada pelo
   * `PolicySync`). Sem isso o agente capturava a tela crua sempre.
   */
  setPrivacyPolicy(policy) {
    if (this.blurSensitive !== policy.blurSensitive) {
      log.info(`Screenshot privacy-first: ${policy.blurSensitive ? "ON" : "OFF"}`);
    }
    this.blurSensitive = policy.blurSensitive;
    this.companyName = policy.companyName ?? this.companyName;
    this.employeeName = policy.employeeName ?? this.employeeName;
    this.aplicarIntervalo(policy.intervalMinutes);
    if (typeof policy.enabled === "boolean") this.aplicarHabilitada(policy.enabled);
  }
  /**
   * Liga/desliga a captura sem reiniciar o agente.
   *
   * O interruptor de `/admin/screen-capture-privacy` so existia no banco: a
   * edge nem mandava o campo e o servico continuava capturando.
   */
  aplicarHabilitada(habilitada) {
    if (habilitada === this.habilitada) return;
    this.habilitada = habilitada;
    if (habilitada) {
      log.info("Screenshot captures resumed by server policy");
      this.start();
    } else {
      log.info("Screenshot captures paused by server policy");
      this.stop();
    }
  }
  /**
   * `interval_minutes` cadastrado em `/admin/screen-capture-privacy`. Sem isso
   * o admin salvava o intervalo e o agente continuava no valor do build.
   */
  aplicarIntervalo(intervalMinutes) {
    if (typeof intervalMinutes !== "number" || !Number.isFinite(intervalMinutes)) return;
    const minutos = Math.min(1440, Math.max(1, Math.round(intervalMinutes)));
    const alvo = minutos * 60 * 1e3;
    if (alvo === this.captureIntervalMs) return;
    this.captureIntervalMs = alvo;
    log.info(`Screenshot interval: ${minutos} min`);
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = setInterval(() => this.capture(), this.captureIntervalMs);
    }
  }
  /**
   * Intervalo vindo do handshake de autenticacao (`validate-agent-key` ->
   * `config.screenshotInterval`, em segundos). O `policySync` so chega depois,
   * entao sem isso o agente usava o valor do build na primeira captura.
   * `0` significa captura desligada pela politica.
   */
  setCaptureIntervalSeconds(segundos) {
    if (typeof segundos !== "number" || !Number.isFinite(segundos)) return;
    if (segundos <= 0) {
      this.habilitada = false;
      return;
    }
    this.aplicarIntervalo(segundos / 60);
  }
  start() {
    if (!this.habilitada) {
      log.info("Screenshot service started but captures are disabled by policy");
      return;
    }
    log.info("Screenshot service started");
    this.capture();
    this.timer = setInterval(() => this.capture(), this.captureIntervalMs);
  }
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    log.info("Screenshot service stopped");
  }
  /**
   * Captura o frame. Em Wayland o framebuffer nao e acessivel ao processo:
   * `screenshot-desktop` so entende X11 e devolveria tela preta sem erro
   * (US-LIN-02), por isso a captura passa pelo xdg-desktop-portal.
   */
  async capturarTela() {
    const display = detectDisplayServer(process.platform, process.env);
    if (display === "wayland") {
      const { execFile } = await import("child_process");
      const resultado = await capturarPeloPortal(
        display,
        (args) => new Promise((resolve, reject) => {
          execFile(args[0], args.slice(1), { timeout: 6e4 }, (err, stdout, stderr) => {
            if (err) reject(err);
            else resolve({ stdout: String(stdout), stderr: String(stderr) });
          });
        })
      );
      if (!resultado.ok) {
        throw new Error(`captura Wayland falhou: ${resultado.motivo}`);
      }
      const { readFile, unlink } = await import("fs/promises");
      try {
        return await readFile(resultado.uri);
      } finally {
        void unlink(resultado.uri).catch(() => void 0);
      }
    }
    return await screenshot({ format: "jpg" });
  }
  async capture() {
    try {
      const aceite = await this.confirmarAceite();
      if (!aceite) {
        const d = this.decisaoAceite;
        log.debug(
          `Captura bloqueada sem aceite vigente (${d && !d.permite ? d.motivo : "sem_aceite"})`
        );
        return;
      }
      const imgBuffer = await this.capturarTela();
      const capturedAt = /* @__PURE__ */ new Date();
      let windowTitle = "";
      let activeApp = "";
      let url = "";
      try {
        const activeWin = await import("active-win");
        const win = await activeWin.default();
        if (win) {
          windowTitle = win.title || "";
          activeApp = win.owner?.name || "";
          url = "url" in win ? String(win.url || "") : "";
        }
      } catch {
      }
      const watermarkId = crypto.randomUUID();
      const privacy = await this.applyPrivacy(imgBuffer, {
        windowTitle,
        url,
        watermarkId,
        capturedAt
      });
      this.dataSender.send("screenshot", {
        image_base64: privacy.image.toString("base64"),
        window_title: windowTitle,
        active_app: activeApp,
        privacy_mode: privacy.privacyMode,
        redacted: privacy.redacted,
        redaction_classifiers: privacy.classifiers,
        redaction_regions: privacy.regions,
        dlp_unverified: privacy.dlpUnverified,
        ocr_ms: privacy.ocrMs,
        ocr_cloud_ms: privacy.ocrCloudMs,
        ocr_cloud_reason: privacy.ocrCloudReason,
        watermark_id: watermarkId,
        content_hash: privacy.contentHash,
        original_hash: privacy.originalHash
      });
      log.debug("Screenshot captured successfully");
    } catch (error) {
      log.error("Screenshot capture failed:", error);
    }
  }
  /**
   * Redacao + marca d'agua antes do upload.
   *
   * Se a politica esta ligada e a transformacao falha, a captura NAO e
   * enviada: mandar a tela crua e exatamente o que a politica existe para
   * impedir. O erro fica no log local.
   */
  async applyPrivacy(imgBuffer, ctx) {
    const privacyMode = this.blurSensitive ? "blur" : "off";
    const marcaId = ctx.watermarkId;
    const originalHash = hashBuffer(imgBuffer);
    const jpeg = this.loadJpeg();
    if (!jpeg) {
      if (privacyMode === "blur") {
        throw new Error("jpeg-js indisponivel: captura bloqueada pela politica privacy-first");
      }
      return {
        image: imgBuffer,
        privacyMode,
        redacted: false,
        classifiers: [],
        regions: 0,
        contentHash: hashBuffer(imgBuffer),
        originalHash,
        dlpUnverified: true,
        ocrMs: null,
        ocrCloudMs: null,
        ocrCloudReason: null
      };
    }
    const imagem = jpeg.decode(imgBuffer);
    let classifiers = [];
    let regions = 0;
    let ocr = null;
    let ocrNuvem = null;
    let motivoNuvem = null;
    if (privacyMode === "blur" && this.ocrEngine) {
      ocr = await extractText(
        Buffer.from(jpeg.encode(imagem, CONFIG.SCREENSHOT_QUALITY).data),
        this.ocrEngine,
        {
          maxImageMegapixels: CONFIG.OCR_MAX_IMAGE_MP,
          imageSize: { width: imagem.width, height: imagem.height }
        }
      );
      if (!ocr.ok) log.warn(`OCR indisponivel nesta captura: ${ocr.error}`);
    }
    if (privacyMode === "blur" && CONFIG.OCR_CLOUD_FALLBACK && this.agentKey) {
      const decisao = decidirFallbackNuvem({
        ocrEnabled: CONFIG.OCR_CLOUD_FALLBACK,
        temMotorLocal: this.ocrEngine !== null,
        megapixels: imagem.width * imagem.height / 1e6,
        maxMegapixels: CONFIG.OCR_MAX_IMAGE_MP,
        confiancaLocal: ocr?.ok ? confiancaOcr(ocr) : null,
        minMegapixelsCloud: CONFIG.OCR_CLOUD_MIN_MP,
        minConfidenceLocal: CONFIG.OCR_CLOUD_MIN_CONFIDENCE
      });
      if (decisao.usar) {
        motivoNuvem = decisao.reason ?? null;
        ocrNuvem = await extractTextCloud(
          Buffer.from(jpeg.encode(imagem, CONFIG.SCREENSHOT_QUALITY).data),
          {
            apiUrl: CONFIG.API_URL,
            agentKey: this.agentKey,
            timeoutMs: CONFIG.OCR_CLOUD_TIMEOUT_MS
          }
        );
        if (!ocrNuvem.ok) {
          log.warn(`OCR em nuvem falhou (${motivoNuvem}): ${ocrNuvem.error}`);
        }
      }
    }
    if (privacyMode === "blur") {
      const sensivel = findSensitiveScreenMatches(
        { windowTitle: ctx.windowTitle, url: ctx.url },
        (texto, escopo) => dlpEngine.scan(texto, escopo)
      );
      const regioesOcr = ocr?.ok ? sensitiveRegions(ocr.words, (texto) => dlpEngine.scan(texto, "screenshot")) : [];
      const textoNuvem = ocrNuvem?.ok && ocrNuvem.text ? ocrNuvem.text : "";
      const classificadoresNuvem = textoNuvem ? dlpEngine.scan(textoNuvem, "screenshot").matches.map((m) => m.classifier_code) : [];
      if (regioesOcr.length > 0) {
        classifiers = Array.from(
          new Set(
            ocr.words.filter(
              (w) => regioesOcr.some(
                (r) => w.bbox.x >= r.x - 1 && w.bbox.y >= r.y - 1 && w.bbox.x + w.bbox.width <= r.x + r.width + 1 && w.bbox.y + w.bbox.height <= r.y + r.height + 1
              )
            ).flatMap(
              (w) => dlpEngine.scan(w.text, "screenshot").matches.map((m) => m.classifier_code)
            )
          )
        );
        regions = redactImage(imagem, regioesOcr);
        this.reportScreenshotIncident(classifiers, ctx);
      } else if (sensivel.length > 0 || classificadoresNuvem.length > 0) {
        classifiers = Array.from(
          /* @__PURE__ */ new Set([...sensivel.map((m) => m.classifierCode), ...classificadoresNuvem])
        );
        const band = Math.min(28, Math.max(12, Math.floor(imagem.height / 4)));
        regions = redactImage(
          imagem,
          fullScreenRegion({ width: imagem.width, height: imagem.height }, band)
        );
        this.reportScreenshotIncident(classifiers, ctx);
      }
    }
    watermarkImage(imagem, {
      lines: buildWatermarkLines({
        companyName: this.companyName,
        employeeName: this.employeeName,
        hostname: os.hostname(),
        capturedAt: ctx.capturedAt,
        watermarkId: marcaId
      })
    });
    const final = Buffer.from(jpeg.encode(imagem, CONFIG.SCREENSHOT_QUALITY).data);
    return {
      image: final,
      privacyMode,
      redacted: regions > 0,
      classifiers,
      regions,
      contentHash: hashBuffer(final),
      originalHash,
      // A nuvem tambem verifica: so fica "nao verificado" quando nenhuma das
      // duas vias conseguiu ler.
      dlpUnverified: ocr?.ok !== true && ocrNuvem?.ok !== true,
      ocrMs: ocr ? ocr.durationMs : null,
      ocrCloudMs: ocrNuvem ? ocrNuvem.durationMs : null,
      ocrCloudReason: motivoNuvem
    };
  }
  loadJpeg() {
    try {
      return require("jpeg-js");
    } catch (err) {
      log.error("jpeg-js indisponivel para redacao de captura", err);
      return null;
    }
  }
  /** Evento de DLP para o painel: a janela tinha dado sensivel. */
  reportScreenshotIncident(classifiers, ctx) {
    this.dataSender.send("dlp_incident", {
      source_type: "screenshot",
      action_taken: "redact",
      severity: "high",
      classifiers,
      match_count: classifiers.length,
      match_summary: classifiers.map((c) => `${c}:1`).join(", "),
      window_title: ctx.windowTitle,
      metadata: { applied_by: "agent_screenshot_privacy" }
    });
  }
}
function hashBuffer(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}
function confiancaOcr(resultado) {
  if (resultado.words.length === 0) return 0;
  const soma = resultado.words.reduce((acc, w) => acc + (w.confidence || 0), 0);
  return soma / resultado.words.length;
}
const POOL_SIZE = 2;
function toOcrWords(words) {
  return words.map((w) => ({
    text: w.text,
    confidence: w.confidence,
    bbox: {
      x: Math.round(w.bbox.x0),
      y: Math.round(w.bbox.y0),
      width: Math.round(w.bbox.x1 - w.bbox.x0),
      height: Math.round(w.bbox.y1 - w.bbox.y0)
    }
  }));
}
function createTesseractEngine(lang = "por+eng") {
  let createWorker = null;
  try {
    createWorker = require("tesseract.js").createWorker;
  } catch {
    log.warn("tesseract.js nao instalado: OCR local desligado");
    return null;
  }
  if (!createWorker) return null;
  const workers = [];
  let proximo = 0;
  const obter = () => {
    const indice = proximo % POOL_SIZE;
    proximo += 1;
    if (!workers[indice]) {
      workers[indice] = createWorker(lang).catch((err) => {
        workers[indice] = void 0;
        throw err;
      });
    }
    return workers[indice];
  };
  return {
    recognize: async (buffer, _options) => {
      const worker = await obter();
      const saida = await worker.recognize(buffer);
      return {
        text: saida.data.text ?? "",
        words: toOcrWords(saida.data.words ?? [])
      };
    }
  };
}
class KeystrokeService {
  dataSender;
  keystrokeCount = 0;
  reportTimer = null;
  currentApp = "";
  currentWindow = "";
  windowUpdateTimer = null;
  constructor(dataSender2) {
    this.dataSender = dataSender2;
  }
  start() {
    log.info("Keystroke service started");
    try {
      const ioHook = require("iohook");
      ioHook.on("keydown", (_event) => {
        this.keystrokeCount++;
        this.scheduleWindowUpdate();
      });
      ioHook.start();
      log.info("iohook keyboard hook registered");
    } catch (error) {
      log.warn("iohook not available, keystroke counting disabled:", error);
    }
    this.reportTimer = setInterval(() => this.report(), CONFIG.ACTIVITY_REPORT_INTERVAL_MS);
  }
  stop() {
    if (this.reportTimer) {
      clearInterval(this.reportTimer);
      this.reportTimer = null;
    }
    if (this.windowUpdateTimer) {
      clearTimeout(this.windowUpdateTimer);
      this.windowUpdateTimer = null;
    }
    try {
      const ioHook = require("iohook");
      ioHook.stop();
    } catch {
    }
    this.report();
    log.info("Keystroke service stopped");
  }
  scheduleWindowUpdate() {
    if (this.windowUpdateTimer) return;
    this.windowUpdateTimer = setTimeout(() => {
      this.windowUpdateTimer = null;
      this.updateActiveWindow();
    }, 200);
  }
  async updateActiveWindow() {
    try {
      const activeWin = await import("active-win");
      const win = await activeWin.default();
      if (win) {
        this.currentApp = win.owner?.name || "";
        this.currentWindow = win.title || "";
      }
    } catch {
    }
  }
  report() {
    if (this.keystrokeCount === 0) return;
    this.dataSender.send("keystroke", {
      total_keystrokes: this.keystrokeCount,
      app_name: this.currentApp,
      window_title: this.currentWindow
    });
    this.keystrokeCount = 0;
  }
}
class AppTrackerService {
  dataSender;
  pollTimer = null;
  currentApp = null;
  constructor(dataSender2) {
    this.dataSender = dataSender2;
  }
  start() {
    log.info("App tracker service started");
    this.pollTimer = setInterval(() => this.poll(), CONFIG.APP_TRACKING_INTERVAL_MS);
  }
  stop() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    this.finishCurrentSession();
    log.info("App tracker service stopped");
  }
  async poll() {
    try {
      const activeWin = await import("active-win");
      const win = await activeWin.default();
      if (!win) return;
      const appName = win.owner?.name || "Unknown";
      const windowTitle = win.title || "";
      if (this.currentApp && this.currentApp.app_name !== appName) {
        this.finishCurrentSession();
      }
      if (!this.currentApp || this.currentApp.app_name !== appName) {
        this.currentApp = {
          app_name: appName,
          window_title: windowTitle,
          start_time: (/* @__PURE__ */ new Date()).toISOString(),
          duration_seconds: 0
        };
      } else {
        this.currentApp.duration_seconds += CONFIG.APP_TRACKING_INTERVAL_MS / 1e3;
        this.currentApp.window_title = windowTitle;
      }
      if (this.currentApp.duration_seconds >= 300) {
        this.finishCurrentSession();
      }
    } catch (error) {
      log.error("App tracking poll failed:", error);
    }
  }
  finishCurrentSession() {
    if (!this.currentApp || this.currentApp.duration_seconds < 5) return;
    this.dataSender.send("application", {
      app_name: this.currentApp.app_name,
      window_title: this.currentApp.window_title,
      start_time: this.currentApp.start_time,
      end_time: (/* @__PURE__ */ new Date()).toISOString(),
      duration_seconds: Math.round(this.currentApp.duration_seconds)
    });
    this.currentApp = null;
  }
}
const execAsync$1 = util.promisify(child_process.exec);
class UsbBlockerService {
  dataSender;
  pollTimer = null;
  blocked = false;
  constructor(dataSender2) {
    this.dataSender = dataSender2;
  }
  start() {
    log.info("USB blocker service started");
    this.enableBlock();
    this.pollTimer = setInterval(() => this.monitorUsb(), 1e4);
  }
  async stop() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    await this.disableBlock();
    log.info("USB blocker service stopped");
  }
  enableBlock() {
    if (process.platform !== "win32") {
      log.warn("USB blocking only supported on Windows");
      return;
    }
    const command = 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\USBSTOR" /v Start /t REG_DWORD /d 4 /f';
    child_process.exec(command, (error) => {
      if (error) {
        log.error("Failed to enable USB block:", error.message);
      } else {
        this.blocked = true;
        log.info("USB storage devices blocked via registry");
      }
    });
  }
  async disableBlock() {
    if (process.platform !== "win32") return;
    const command = 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\USBSTOR" /v Start /t REG_DWORD /d 3 /f';
    try {
      await execAsync$1(command);
      this.blocked = false;
      log.info("USB storage devices unblocked");
    } catch (error) {
      log.error("Failed to disable USB block:", error.message);
    }
  }
  monitorUsb() {
    if (process.platform !== "win32") return;
    const command = "wmic logicaldisk where drivetype=2 get caption,volumename";
    child_process.exec(command, (error, stdout) => {
      if (error) return;
      const lines = stdout.trim().split("\n").slice(1).filter((l) => l.trim());
      if (lines.length > 0) {
        for (const line of lines) {
          const drive = line.trim();
          if (drive) {
            log.warn(`USB device detected: ${drive}`);
            this.dataSender.send("activity", {
              active_window: `USB_VIOLATION: ${drive}`,
              keystrokes: 0,
              idle_time: 0
            });
          }
        }
      }
    });
  }
}
class PrintScreenBlocker {
  dataSender;
  clipboardTimer = null;
  lastClipboardImage = null;
  constructor(dataSender2) {
    this.dataSender = dataSender2;
  }
  start() {
    log.info("Print screen blocker started");
    const shortcuts = [
      "PrintScreen",
      "Alt+PrintScreen",
      "CommandOrControl+PrintScreen",
      "Shift+CommandOrControl+S",
      // Windows Snipping Tool
      "Shift+CommandOrControl+3",
      // macOS
      "Shift+CommandOrControl+4"
      // macOS
    ];
    for (const shortcut of shortcuts) {
      try {
        electron.globalShortcut.register(shortcut, () => {
          log.warn(`Screenshot attempt blocked: ${shortcut}`);
          electron.clipboard.clear();
          this.dataSender.send("activity", {
            active_window: `PRINTSCREEN_BLOCKED: ${shortcut}`,
            keystrokes: 0,
            idle_time: 0
          });
        });
      } catch {
        log.debug(`Could not register shortcut: ${shortcut}`);
      }
    }
    this.clipboardTimer = setInterval(() => this.checkClipboard(), 1e3);
  }
  stop() {
    if (this.clipboardTimer) {
      clearInterval(this.clipboardTimer);
      this.clipboardTimer = null;
    }
    log.info("Print screen blocker stopped");
  }
  checkClipboard() {
    try {
      const image = electron.clipboard.readImage();
      if (!image.isEmpty()) {
        const dataUrl = image.toDataURL();
        if (dataUrl !== this.lastClipboardImage) {
          this.lastClipboardImage = dataUrl;
          electron.clipboard.clear();
          log.warn("Screenshot detected in clipboard - cleared");
          this.dataSender.send("activity", {
            active_window: "CLIPBOARD_SCREENSHOT_CLEARED",
            keystrokes: 0,
            idle_time: 0
          });
        }
      } else {
        this.lastClipboardImage = null;
      }
    } catch {
    }
  }
}
class DataSender {
  agentKey;
  queue = [];
  sending = false;
  flushTimer = null;
  constructor(agentKey) {
    this.agentKey = agentKey;
    this.startFlushTimer();
  }
  send(dataType, data) {
    this.queue.push({
      data_type: dataType,
      data,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      retries: 0
    });
    if (["screenshot", "login", "logout"].includes(dataType)) {
      this.flush();
    }
  }
  startFlushTimer() {
    this.flushTimer = setInterval(() => {
      this.flush();
    }, CONFIG.BATCH_SEND_INTERVAL_MS);
  }
  async flush() {
    if (this.sending || this.queue.length === 0) return;
    this.sending = true;
    const batch = this.queue.splice(0, 50);
    const failed = [];
    for (const item of batch) {
      try {
        const response = await fetch(`${CONFIG.API_URL}/agent-collector`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-agent-key": this.agentKey
          },
          body: JSON.stringify({
            data_type: item.data_type,
            data: item.data,
            timestamp: item.timestamp,
            agent_version: electron.app.getVersion()
          })
        });
        if (!response.ok) {
          const errorText = await response.text();
          log.warn(`Failed to send ${item.data_type}: ${response.status} - ${errorText}`);
          if (response.status !== 400 && item.retries < CONFIG.MAX_RETRIES) {
            item.retries++;
            failed.push(item);
          }
        }
      } catch (error) {
        log.error(`Network error sending ${item.data_type}:`, error);
        if (item.retries < CONFIG.MAX_RETRIES) {
          item.retries++;
          failed.push(item);
        }
      }
    }
    this.queue.unshift(...failed);
    if (this.queue.length > CONFIG.LOCAL_CACHE_MAX_ITEMS) {
      this.queue = this.queue.slice(-1e3);
    }
    this.sending = false;
  }
  stop() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
  }
}
class AutoUpdaterService {
  checkTimer = null;
  constructor() {
    electronUpdater.autoUpdater.logger = log;
    electronUpdater.autoUpdater.autoDownload = true;
    electronUpdater.autoUpdater.autoInstallOnAppQuit = true;
    electronUpdater.autoUpdater.on("update-available", (info) => {
      log.info("Update available:", info.version);
      const windows = electron.BrowserWindow.getAllWindows();
      windows.forEach((w) => w.webContents.send("update-available", info));
    });
    electronUpdater.autoUpdater.on("update-downloaded", (info) => {
      log.info("Update downloaded:", info.version);
    });
    electronUpdater.autoUpdater.on("error", (error) => {
      log.error("Auto-update error:", error);
    });
  }
  start() {
    log.info("Auto-updater service started");
    this.checkForUpdates();
    this.checkTimer = setInterval(() => this.checkForUpdates(), CONFIG.AUTO_UPDATE_CHECK_INTERVAL_MS);
  }
  stop() {
    if (this.checkTimer) {
      clearInterval(this.checkTimer);
      this.checkTimer = null;
    }
  }
  async checkForUpdates() {
    try {
      await electronUpdater.autoUpdater.checkForUpdates();
    } catch (error) {
      log.error("Update check failed:", error);
    }
  }
}
class IdleDetector {
  dataSender;
  pollTimer = null;
  wasIdle = false;
  idleStart = null;
  constructor(dataSender2) {
    this.dataSender = dataSender2;
  }
  start() {
    log.info("Idle detector started");
    this.pollTimer = setInterval(() => {
      const idleSeconds = electron.powerMonitor.getSystemIdleTime();
      if (idleSeconds >= CONFIG.IDLE_THRESHOLD_SECONDS && !this.wasIdle) {
        this.wasIdle = true;
        this.idleStart = /* @__PURE__ */ new Date();
        log.debug(`User went idle (${idleSeconds}s)`);
      } else if (idleSeconds < CONFIG.IDLE_THRESHOLD_SECONDS && this.wasIdle) {
        const idleDuration = this.idleStart ? Math.round((Date.now() - this.idleStart.getTime()) / 1e3) : idleSeconds;
        this.dataSender.send("idle", {
          duration_seconds: idleDuration
        });
        this.wasIdle = false;
        this.idleStart = null;
        log.debug(`User returned from idle (was idle ${idleDuration}s)`);
      }
    }, 15e3);
    electron.powerMonitor.on("suspend", () => {
      log.info("System suspended");
      this.dataSender.send("idle", { duration_seconds: 0 });
    });
    electron.powerMonitor.on("resume", () => {
      log.info("System resumed");
    });
  }
  stop() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    log.info("Idle detector stopped");
  }
}
const POLL_INTERVAL_MS$1 = 500;
class ClipboardDLP {
  agentKey;
  timer = null;
  lastHash = "";
  constructor(agentKey) {
    this.agentKey = agentKey;
  }
  start() {
    log.info("Clipboard DLP started");
    this.timer = setInterval(() => this.tick(), POLL_INTERVAL_MS$1);
  }
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    log.info("Clipboard DLP stopped");
  }
  hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
    }
    return h.toString(16);
  }
  tick() {
    try {
      if (!dlpEngine.hasPolicies()) return;
      const text = electron.clipboard.readText();
      if (!text || text.length === 0) {
        this.lastHash = "";
        return;
      }
      const h = this.hash(text);
      if (h === this.lastHash) return;
      this.lastHash = h;
      const result = dlpEngine.scan(text, "clipboard");
      if (!result.matched) return;
      this.handleMatch(text, result);
    } catch (err) {
      log.debug("Clipboard DLP tick error", err);
    }
  }
  handleMatch(text, result) {
    log.warn(
      `DLP clipboard match: ${result.matches.length} hits, severity=${result.highestSeverity}, action=${result.highestAction}`
    );
    if (result.highestAction === "block" || result.highestAction === "redact") {
      electron.clipboard.clear();
      this.lastHash = "";
    }
    const byClassifier = /* @__PURE__ */ new Map();
    for (const m of result.matches) {
      byClassifier.set(m.classifier_code, (byClassifier.get(m.classifier_code) || 0) + 1);
    }
    const summary = Array.from(byClassifier.entries()).map(([code, count]) => `${code}:${count}`).join(", ");
    const payload = {
      source_type: "clipboard",
      action_taken: result.highestAction,
      severity: result.highestSeverity,
      match_count: result.matches.length,
      match_summary: summary,
      classifiers: Array.from(byClassifier.keys()),
      policy_ids: Array.from(new Set(result.matches.map((m) => m.policy_id).filter(Boolean))),
      metadata: { text_length: text.length },
      detected_at: (/* @__PURE__ */ new Date()).toISOString()
    };
    fetch(`${CONFIG.API_URL}/dlp-incident-report`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-agent-key": this.agentKey
      },
      body: JSON.stringify(payload)
    }).catch((err) => log.warn("DLP incident report failed", err));
  }
}
const REFRESH_INTERVAL_MS = 15 * 60 * 1e3;
class PolicySync {
  agentKey;
  timer = null;
  screenCapturePolicy = {
    // Fecha sozinho ate o servidor responder: captura ligada por engano e mais
    // caro que captura atrasada - o servidor responde antes da primeira captura.
    enabled: false,
    blurSensitive: false,
    intervalMinutes: null,
    companyName: null,
    employeeName: null
  };
  listeners = [];
  constructor(agentKey) {
    this.agentKey = agentKey;
  }
  /**
   * Ultima politica de captura recebida. `blurSensitive` comeca em FALSE:
   * sem resposta do servidor o agente nao inventa modo privacy-first, e o
   * comportamento continua o de antes (imagem crua, mas marcada).
   */
  getScreenCapturePolicy() {
    return this.screenCapturePolicy;
  }
  /** Notifica a cada sincronizacao, para o ScreenshotService atualizar o modo. */
  onScreenCapturePolicy(listener) {
    this.listeners.push(listener);
    listener(this.screenCapturePolicy);
  }
  async start() {
    await this.refresh();
    this.timer = setInterval(() => {
      this.refresh().catch((err) => log.warn("DLP policy refresh failed", err));
    }, REFRESH_INTERVAL_MS);
    log.info("DLP policy sync started");
  }
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
  async refresh() {
    try {
      const res = await fetch(`${CONFIG.API_URL}/dlp-policy-sync`, {
        method: "GET",
        headers: {
          "x-agent-key": this.agentKey,
          "Content-Type": "application/json"
        }
      });
      if (!res.ok) {
        log.warn(`DLP policy sync HTTP ${res.status}`);
        return;
      }
      const json = await res.json();
      dlpEngine.loadClassifiers(json.classifiers || []);
      dlpEngine.loadPolicies(json.policies || []);
      setFingerprints(json.fingerprints || []);
      log.info(
        `DLP loaded: ${json.classifiers?.length || 0} classifiers, ${json.policies?.length || 0} policies, ${json.fingerprints?.length || 0} fingerprint chunks`
      );
      this.screenCapturePolicy = {
        enabled: json.screen_capture?.enabled === true,
        blurSensitive: json.screen_capture?.blur_sensitive === true,
        intervalMinutes: typeof json.screen_capture?.interval_minutes === "number" ? json.screen_capture.interval_minutes : null,
        companyName: json.company_name ?? this.screenCapturePolicy.companyName,
        employeeName: json.employee_name ?? this.screenCapturePolicy.employeeName
      };
      for (const listener of this.listeners) listener(this.screenCapturePolicy);
    } catch (err) {
      log.warn("DLP policy sync error", err);
    }
  }
}
const POLL_INTERVAL_MS = 20 * 1e3;
const OVERLAY_TIMEOUT_MS = 5 * 60 * 1e3;
class ViolationNotifier {
  agentKey;
  deviceName;
  timer = null;
  activeWindows = /* @__PURE__ */ new Map();
  ipcRegistered = false;
  constructor(agentKey, deviceName) {
    this.agentKey = agentKey;
    this.deviceName = deviceName;
  }
  start() {
    log.info("Violation notifier started");
    this.registerIpc();
    this.tick().catch((e) => log.debug("notifier initial tick error", e));
    this.timer = setInterval(() => {
      this.tick().catch((e) => log.debug("notifier tick error", e));
    }, POLL_INTERVAL_MS);
  }
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    for (const win of this.activeWindows.values()) {
      try {
        win.close();
      } catch {
      }
    }
    this.activeWindows.clear();
  }
  registerIpc() {
    if (this.ipcRegistered) return;
    this.ipcRegistered = true;
    electron.ipcMain.handle("violation:acknowledge", async (_e, payload) => {
      const ok = await this.sendAck(payload.id, "acknowledged", payload.reason);
      const win = this.activeWindows.get(payload.id);
      if (win) {
        this.activeWindows.delete(payload.id);
        try {
          win.close();
        } catch {
        }
      }
      return { success: ok };
    });
  }
  async tick() {
    const res = await fetch(`${CONFIG.API_URL}/pending-employee-violations`, {
      method: "GET",
      headers: { "x-agent-key": this.agentKey }
    });
    if (!res.ok) return;
    const data = await res.json();
    const list = data.violations ?? [];
    for (const v of list) {
      if (!this.activeWindows.has(v.id)) {
        this.openOverlay(v);
      }
    }
  }
  async sendAck(violationId, action, reason) {
    try {
      const res = await fetch(`${CONFIG.API_URL}/acknowledge-violation`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-agent-key": this.agentKey
        },
        body: JSON.stringify({
          violation_id: violationId,
          action,
          reason,
          device: this.deviceName
        })
      });
      return res.ok;
    } catch (e) {
      log.warn("sendAck failed", e);
      return false;
    }
  }
  openOverlay(v) {
    const win = new electron.BrowserWindow({
      width: 520,
      height: 560,
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      alwaysOnTop: true,
      frame: false,
      skipTaskbar: false,
      title: "Sentinela — Aviso de Conformidade",
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        preload: path__namespace.join(__dirname, "../preload.js")
      }
    });
    win.setAlwaysOnTop(true, "screen-saver");
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    const overlayPath = path__namespace.join(__dirname, "../renderer/violation-overlay.html");
    const q = new URLSearchParams({
      id: v.id,
      type: v.violation_type,
      severity: v.severity,
      policy: v.policy_name,
      description: v.description ?? "",
      createdAt: v.created_at
    }).toString();
    win.loadFile(overlayPath, { search: q });
    win.on("close", (e) => {
      if (this.activeWindows.has(v.id)) {
        e.preventDefault();
        win.focus();
      }
    });
    this.activeWindows.set(v.id, win);
    void this.sendAck(v.id, "notified");
    setTimeout(() => {
      if (this.activeWindows.has(v.id)) {
        void this.sendAck(v.id, "acknowledged", "timeout_auto_dismiss");
        this.activeWindows.delete(v.id);
        try {
          win.close();
        } catch {
        }
      }
    }, OVERLAY_TIMEOUT_MS);
  }
}
const CONSENT_TIMEOUT_MS = 45e3;
const MAX_SESSION_MS = 30 * 6e4;
const END_REASONS = [
  "user_stopped",
  "viewer_stopped",
  "os_stopped",
  "max_duration",
  "agent_shutdown",
  "error"
];
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function nonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}
function parseHandshake(raw) {
  if (!isRecord(raw)) return null;
  const realtime = raw.realtime;
  if (!isRecord(realtime)) return null;
  if (!nonEmptyString(raw.agent_id) || !nonEmptyString(raw.company_id)) return null;
  if (!nonEmptyString(raw.channel)) return null;
  if (!nonEmptyString(realtime.url) || !nonEmptyString(realtime.publishable_key)) return null;
  const iceServers = [];
  if (Array.isArray(raw.ice_servers)) {
    for (const server of raw.ice_servers) {
      if (!isRecord(server)) continue;
      const urls = server.urls;
      const validUrls = nonEmptyString(urls) || Array.isArray(urls) && urls.some((url) => nonEmptyString(url));
      if (!validUrls) continue;
      iceServers.push({
        urls,
        username: nonEmptyString(server.username) ? server.username : void 0,
        credential: nonEmptyString(server.credential) ? server.credential : void 0
      });
    }
  }
  return {
    agent_id: raw.agent_id,
    company_id: raw.company_id,
    employee_name: typeof raw.employee_name === "string" ? raw.employee_name : "",
    channel: raw.channel,
    realtime: {
      url: realtime.url,
      publishable_key: realtime.publishable_key,
      vsn: nonEmptyString(realtime.vsn) ? realtime.vsn : "1.0.0"
    },
    ice_servers: iceServers,
    consent_window_ms: typeof raw.consent_window_ms === "number" && raw.consent_window_ms > 0 ? raw.consent_window_ms : CONSENT_TIMEOUT_MS,
    max_session_ms: typeof raw.max_session_ms === "number" && raw.max_session_ms > 0 ? raw.max_session_ms : MAX_SESSION_MS,
    open_session: nonEmptyString(raw.open_session) ? raw.open_session : null
  };
}
function shouldAcceptOffer(signal) {
  if (!isRecord(signal)) return false;
  if (signal.event !== "offer") return false;
  return nonEmptyString(signal.session_id) && nonEmptyString(signal.sdp);
}
function mapEndReason(raw) {
  return END_REASONS.includes(raw) ? raw : "error";
}
function buildMetricsPayload(raw) {
  if (!isRecord(raw)) return null;
  const out = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "number" && Number.isFinite(value)) out[key] = value;
  }
  return Object.keys(out).length > 0 ? out : null;
}
async function callAgentEdge(apiUrl, agentKey, action, payload, fetchImpl) {
  try {
    const res = await fetchImpl(`${apiUrl}/live-view-agent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-agent-key": agentKey },
      body: JSON.stringify({ action, ...payload })
    });
    if (!res.ok) {
      log.warn(`liveView: ${action} respondeu HTTP ${res.status}`);
      return null;
    }
    const body = await res.json();
    return isRecord(body) ? body : null;
  } catch (e) {
    log.warn(`liveView: ${action} falhou`, e);
    return null;
  }
}
const SIGNAL_WINDOW_FILE = "live-view-signal.html";
const CONSENT_WINDOW_FILE = "live-view-consent.html";
class LiveViewService {
  agentKey;
  apiUrl;
  fetchImpl;
  handshake = null;
  retryTimer = null;
  maxDurationTimer = null;
  consentTimer = null;
  signalWindow = null;
  consentWindow = null;
  activeSessionId = null;
  pendingConsent = null;
  consentResolver = null;
  running = false;
  ipcRegistered = false;
  stateListener = null;
  constructor(agentKey, apiUrl = CONFIG.API_URL, fetchImpl = globalThis.fetch) {
    this.agentKey = agentKey;
    this.apiUrl = apiUrl;
    this.fetchImpl = fetchImpl;
  }
  start() {
    if (this.running) return;
    this.running = true;
    this.registerIpc();
    this.installMediaPermissions();
    void this.connect();
  }
  isActive() {
    return this.activeSessionId !== null;
  }
  /** Avisa quem depende do estado (menu do tray) quando a sessao abre ou fecha. */
  onStateChange(listener) {
    this.stateListener = listener;
  }
  stopByUser() {
    if (this.activeSessionId) this.endSession("user_stopped");
  }
  stop() {
    this.running = false;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
    if (this.activeSessionId) {
      this.endSession("agent_shutdown");
    }
    this.closeConsentWindow();
    if (this.signalWindow) {
      try {
        this.signalWindow.destroy();
      } catch {
      }
      this.signalWindow = null;
    }
  }
  async connect() {
    if (!this.running) return;
    const body = await callAgentEdge(this.apiUrl, this.agentKey, "handshake", {}, this.fetchImpl);
    const handshake = body ? parseHandshake(body) : null;
    if (!handshake) {
      log.warn("liveView: handshake nao retornou contrato valido, tentando de novo");
      this.scheduleReconnect();
      return;
    }
    this.handshake = handshake;
    log.info(`liveView: agente ${handshake.agent_id} inscrito em ${handshake.channel}`);
    if (handshake.open_session) {
      log.info(`liveView: sessao ${handshake.open_session} ja estava aberta, aguardando offer`);
    }
    this.openSignalWindow(handshake);
  }
  scheduleReconnect() {
    if (!this.running || this.retryTimer) return;
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      void this.connect();
    }, 8e3);
  }
  openSignalWindow(handshake) {
    if (this.signalWindow && !this.signalWindow.isDestroyed()) return;
    const win = new electron.BrowserWindow({
      show: false,
      width: 320,
      height: 240,
      skipTaskbar: true,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        backgroundThrottling: false,
        preload: path__namespace.join(__dirname, "../preload.js")
      }
    });
    this.signalWindow = win;
    win.webContents.on("did-fail-load", (_e, code, desc) => {
      log.warn(`liveView: janela de sinal falhou ao carregar (${code} ${desc})`);
    });
    win.on("closed", () => {
      this.signalWindow = null;
      if (this.running) this.scheduleReconnect();
    });
    void win.loadFile(path__namespace.join(__dirname, "../renderer/" + SIGNAL_WINDOW_FILE), {
      search: new URLSearchParams({ channel: handshake.channel }).toString()
    });
    win.webContents.once("did-finish-load", () => {
      win.webContents.send("live-view:signal-config", {
        channel: handshake.channel,
        realtime: handshake.realtime,
        ice_servers: handshake.ice_servers
      });
    });
  }
  registerIpc() {
    if (this.ipcRegistered) return;
    this.ipcRegistered = true;
    electron.ipcMain.handle("live-view:offer", async (_event, raw) => {
      if (!shouldAcceptOffer(raw)) return { decision: "denied", reason: "invalid_offer" };
      return this.handleOffer(raw.session_id);
    });
    electron.ipcMain.handle("live-view:active", async (_event, raw) => {
      const sessionId = typeof raw === "string" ? raw : "";
      if (!sessionId) return { ok: false };
      const body = await callAgentEdge(
        this.apiUrl,
        this.agentKey,
        "active",
        { session_id: sessionId },
        this.fetchImpl
      );
      if (!body || body.ok !== true) {
        log.warn(`liveView: edge recusou ativar a sessao ${sessionId}`);
        return { ok: false };
      }
      this.activeSessionId = sessionId;
      this.armMaxDuration();
      this.notifyState();
      return { ok: true };
    });
    electron.ipcMain.handle("live-view:metrics", async (_event, raw) => {
      const sessionId = this.activeSessionId;
      const payload = buildMetricsPayload(raw);
      if (!sessionId || !payload) return { stop: false };
      const body = await callAgentEdge(
        this.apiUrl,
        this.agentKey,
        "metrics",
        { session_id: sessionId, metrics: payload },
        this.fetchImpl
      );
      if (body && body.stop === true) {
        const reason = mapEndReason(body.end_reason);
        log.info(`liveView: backend pediu encerramento (${reason})`);
        this.endSession(reason);
        return { stop: true, reason };
      }
      return { stop: false };
    });
    electron.ipcMain.handle("live-view:ended", async (_event, raw) => {
      const input = typeof raw === "object" && raw !== null ? raw : {};
      const sessionId = input.session_id || this.activeSessionId;
      if (!sessionId) return { ok: false };
      await this.persistEnded(sessionId, mapEndReason(input.reason));
      this.cleanupSession();
      return { ok: true };
    });
    electron.ipcMain.handle("live-view:screen-source", async () => {
      try {
        const sources = await electron.desktopCapturer.getSources({ types: ["screen"] });
        const preferred = sources.find((s) => s.id.includes("screen:0:0")) ?? sources[0];
        return preferred ? { id: preferred.id, name: preferred.name } : null;
      } catch (e) {
        log.warn("liveView: nao foi possivel listar telas", e);
        return null;
      }
    });
    electron.ipcMain.handle("live-view:decide", (_event, raw) => {
      const input = typeof raw === "object" && raw !== null ? raw : {};
      const decision = input.decision === "granted" ? "granted" : "denied";
      this.resolveConsent(decision, typeof input.reason === "string" ? input.reason : void 0);
      return { ok: true };
    });
    electron.ipcMain.handle("live-view:stop-by-user", async () => {
      if (!this.activeSessionId) return { ok: false };
      this.endSession("user_stopped");
      return { ok: true };
    });
  }
  /** Captura de tela depende de permissao de midia na janela de sinal — e so nela. */
  installMediaPermissions() {
    const ses = electron.session.defaultSession;
    ses.setPermissionRequestHandler((contents, permission, callback) => {
      const signal = this.signalWindow;
      const allowed = permission === "media" && !!signal && !signal.isDestroyed() && contents === signal.webContents;
      callback(allowed);
    });
    ses.setPermissionCheckHandler((contents, permission) => {
      const signal = this.signalWindow;
      return permission === "media" && !!signal && !signal.isDestroyed() && contents === signal.webContents;
    });
  }
  async handleOffer(sessionId) {
    if (this.activeSessionId && this.activeSessionId !== sessionId) {
      log.warn("liveView: offer recusado, ja existe sessao ativa");
      return { decision: "denied", reason: "session_busy" };
    }
    const validation = await this.validate(sessionId);
    if (!validation.usable) {
      log.warn(`liveView: offer recusado (${validation.reason ?? "sem motivo"})`);
      return { decision: "denied", reason: validation.reason ?? "session_unusable" };
    }
    if (validation.max_duration) {
      await callAgentEdge(
        this.apiUrl,
        this.agentKey,
        "ended",
        { session_id: sessionId, end_reason: "max_duration" },
        this.fetchImpl
      );
      return { decision: "denied", reason: "max_duration" };
    }
    const decision = await this.askConsent({
      session_id: sessionId,
      timeout_ms: this.handshake?.consent_window_ms ?? 45e3
    });
    if (decision === "denied") {
      await callAgentEdge(
        this.apiUrl,
        this.agentKey,
        "consent",
        { session_id: sessionId, state: "denied", reason: "user_denied" },
        this.fetchImpl
      );
      return { decision: "denied", reason: "user_denied" };
    }
    const body = await callAgentEdge(
      this.apiUrl,
      this.agentKey,
      "consent",
      { session_id: sessionId, state: "granted" },
      this.fetchImpl
    );
    if (!body || body.ok !== true) {
      return { decision: "denied", reason: "consent_not_recorded" };
    }
    this.markOverlayLive(sessionId);
    return {
      decision: "granted",
      ice_servers: this.handshake?.ice_servers ?? [],
      max_session_ms: this.handshake?.max_session_ms ?? 30 * 6e4
    };
  }
  async validate(sessionId) {
    const body = await callAgentEdge(
      this.apiUrl,
      this.agentKey,
      "validate",
      { session_id: sessionId },
      this.fetchImpl
    );
    if (!body) return { usable: false, reason: "validate_failed" };
    return {
      usable: body.usable === true,
      reason: typeof body.reason === "string" ? body.reason : void 0,
      session: body.session,
      max_duration: body.max_duration === true
    };
  }
  askConsent(request) {
    this.pendingConsent = request.session_id;
    return new Promise((resolve) => {
      this.consentResolver = (decision) => {
        this.consentResolver = null;
        this.pendingConsent = null;
        if (this.consentTimer) clearTimeout(this.consentTimer);
        this.consentTimer = null;
        if (decision === "denied") this.closeConsentWindow();
        resolve(decision);
      };
      this.openConsentWindow(request);
      this.consentTimer = setTimeout(() => {
        log.info("liveView: consentimento expirou sem resposta");
        this.consentResolver?.("denied");
      }, request.timeout_ms);
    });
  }
  markOverlayLive(sessionId) {
    const win = this.consentWindow;
    if (!win || win.isDestroyed()) return;
    const area = electron.screen.getPrimaryDisplay().workArea;
    try {
      win.setSize(360, 132);
      win.setPosition(area.x + area.width - 380, area.y + area.height - 152);
    } catch (e) {
      log.warn("liveView: nao foi possivel reposicionar o selo AO VIVO", e);
    }
    win.webContents.send("live-view:overlay-state", {
      state: "live",
      session_id: sessionId,
      max_session_ms: this.handshake?.max_session_ms ?? 30 * 6e4
    });
  }
  resolveConsent(decision, reason) {
    if (reason) log.info(`liveView: colaborador decidiu ${decision} (${reason})`);
    this.consentResolver?.(decision);
  }
  openConsentWindow(request) {
    this.closeConsentWindow();
    const win = new electron.BrowserWindow({
      width: 480,
      height: 520,
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      alwaysOnTop: true,
      frame: false,
      skipTaskbar: false,
      title: "Sentinela — Sessao ao vivo",
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        preload: path__namespace.join(__dirname, "../preload.js")
      }
    });
    win.setAlwaysOnTop(true, "screen-saver");
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    win.on("close", (e) => {
      if (this.pendingConsent || this.activeSessionId) {
        e.preventDefault();
        win.focus();
      }
    });
    win.on("closed", () => {
      if (this.consentWindow === win) this.consentWindow = null;
    });
    this.consentWindow = win;
    void win.loadFile(path__namespace.join(__dirname, "../renderer/" + CONSENT_WINDOW_FILE), {
      search: new URLSearchParams({
        session: request.session_id,
        timeout: String(Math.round(request.timeout_ms / 1e3))
      }).toString()
    });
  }
  closeConsentWindow() {
    const win = this.consentWindow;
    this.consentWindow = null;
    this.pendingConsent = null;
    if (!win || win.isDestroyed()) return;
    try {
      win.destroy();
    } catch {
    }
  }
  armMaxDuration() {
    if (this.maxDurationTimer) clearTimeout(this.maxDurationTimer);
    const limit = this.handshake?.max_session_ms ?? 30 * 6e4;
    this.maxDurationTimer = setTimeout(() => {
      log.info("liveView: teto de duracao atingido");
      this.endSession("max_duration");
    }, limit);
  }
  endSession(reason) {
    const sessionId = this.activeSessionId;
    if (!sessionId) return;
    if (this.signalWindow && !this.signalWindow.isDestroyed()) {
      this.signalWindow.webContents.send("live-view:end", { session_id: sessionId, reason });
    }
    void this.persistEnded(sessionId, reason);
    this.cleanupSession();
  }
  async persistEnded(sessionId, reason) {
    await callAgentEdge(
      this.apiUrl,
      this.agentKey,
      "ended",
      { session_id: sessionId, end_reason: reason },
      this.fetchImpl
    );
  }
  cleanupSession() {
    const wasActive = this.activeSessionId !== null;
    this.activeSessionId = null;
    if (this.maxDurationTimer) clearTimeout(this.maxDurationTimer);
    this.maxDurationTimer = null;
    this.closeConsentWindow();
    if (wasActive) this.notifyState();
  }
  notifyState() {
    try {
      this.stateListener?.();
    } catch (e) {
      log.warn("liveView: listener de estado falhou", e);
    }
  }
}
const execAsync = util.promisify(child_process.exec);
const MAX_HASH_BYTES = 32 * 1024 * 1024;
const SETTLE_MS = 1500;
const MEDIA_SCAN_MS = 15e3;
const BATCH_SIZE = 50;
const FLUSH_MS = 2e4;
const MAX_QUEUE = 500;
const PRINT_SCAN_MS = 2e4;
function printTimestamp(raw, now = /* @__PURE__ */ new Date()) {
  if (raw) {
    const wmi = /\/Date\((-?\d+)\)\//.exec(raw);
    if (wmi) return new Date(Number(wmi[1])).toISOString();
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return now.toISOString();
}
function buildPrintEvent(job, documentName) {
  const baseName = documentName.split(/[\\/]/).pop() ?? documentName;
  const extension = path.extname(baseName).replace(".", "").toLowerCase() || null;
  const event = {
    file_name: baseName,
    file_size_bytes: Number(job.Size ?? 0),
    // O documento nao existe em disco: a impressora e o unico destino.
    channel: "print",
    direction: "out",
    destination_path: job.PrinterName || "impressora desconhecida",
    occurred_at: printTimestamp(job.SubmittedTime),
    metadata: {
      hostname: os.hostname(),
      platform: process.platform,
      job_id: String(job.Id ?? ""),
      printer: job.PrinterName ?? "",
      total_pages: Number(job.TotalPages ?? 0),
      submitted_time: job.SubmittedTime ?? "",
      document_name: documentName
    }
  };
  if (extension) event.file_extension = extension;
  if (job.UserName) event.metadata.owner = job.UserName;
  return event;
}
class FileTransferWatcher {
  agentKey;
  watchers = /* @__PURE__ */ new Map();
  pending = /* @__PURE__ */ new Map();
  seen = /* @__PURE__ */ new Set();
  queue = [];
  mediaTimer = null;
  flushTimer = null;
  flushing = false;
  running = false;
  printTimer = null;
  /** Ids de trabalho de impressao ja reportados (JobId e reciclado pelo spooler). */
  reportedPrintJobs = /* @__PURE__ */ new Set();
  constructor(agentKey) {
    this.agentKey = agentKey;
  }
  start() {
    if (this.running) return;
    this.running = true;
    for (const dir of this.staticDirectories()) {
      this.watchDirectory(dir.path, dir.channel, dir.direction);
    }
    this.scanRemovableMedia();
    this.mediaTimer = setInterval(() => this.scanRemovableMedia(), MEDIA_SCAN_MS);
    this.scanPrintQueue();
    this.printTimer = setInterval(() => this.scanPrintQueue(), PRINT_SCAN_MS);
    this.flushTimer = setInterval(() => void this.flush(), FLUSH_MS);
    log.info("File transfer watcher started");
  }
  stop() {
    this.running = false;
    for (const watcher of this.watchers.values()) {
      try {
        watcher.close();
      } catch (error) {
        log.warn("Failed to close file watcher:", error);
      }
    }
    this.watchers.clear();
    for (const timer of this.pending.values()) clearTimeout(timer);
    this.pending.clear();
    if (this.mediaTimer) clearInterval(this.mediaTimer);
    if (this.printTimer) clearInterval(this.printTimer);
    if (this.flushTimer) clearInterval(this.flushTimer);
    this.mediaTimer = null;
    this.printTimer = null;
    this.flushTimer = null;
    this.reportedPrintJobs.clear();
    void this.flush();
    log.info("File transfer watcher stopped");
  }
  // ---------------------------------------------------------------- diretórios
  /** Downloads e pastas de sincronização em nuvem, por plataforma. */
  staticDirectories() {
    const home = os.homedir();
    const candidates = [
      { path: path.join(home, "Downloads"), channel: "browser_download", direction: "in" },
      { path: path.join(home, "OneDrive"), channel: "cloud_sync", direction: "out" },
      { path: path.join(home, "Dropbox"), channel: "cloud_sync", direction: "out" },
      { path: path.join(home, "Google Drive"), channel: "cloud_sync", direction: "out" },
      { path: path.join(home, "GoogleDrive"), channel: "cloud_sync", direction: "out" },
      { path: path.join(home, "iCloudDrive"), channel: "cloud_sync", direction: "out" }
    ];
    return candidates.filter((c) => this.isDirectory(c.path));
  }
  isDirectory(target) {
    try {
      return fs.statSync(target).isDirectory();
    } catch {
      return false;
    }
  }
  watchDirectory(dir, channel, direction, deviceLabel = null) {
    if (this.watchers.has(dir)) return;
    try {
      const watcher = fs.watch(
        dir,
        { recursive: true },
        (_event, filename) => {
          if (!filename) return;
          const fullPath = path.join(dir, filename.toString());
          this.scheduleEvent(fullPath, channel, direction, deviceLabel);
        }
      );
      watcher.on("error", (error) => {
        log.warn(`Watcher error on ${dir}:`, error);
        this.watchers.delete(dir);
        try {
          watcher.close();
        } catch {
        }
      });
      this.watchers.set(dir, watcher);
      log.info(`Watching ${dir} (${channel}/${direction})`);
    } catch (error) {
      log.warn(`Unable to watch ${dir}:`, error);
    }
  }
  /** Detecta mídias removíveis montadas e passa a observá-las. */
  scanRemovableMedia() {
    for (const mount of this.removableMounts()) {
      this.watchDirectory(mount, "usb", "out", path.basename(mount) || mount);
    }
  }
  removableMounts() {
    const mounts = [];
    try {
      if (process.platform === "darwin") {
        const base = "/Volumes";
        if (this.isDirectory(base)) {
          for (const entry of fs.readdirSync(base)) {
            const full = path.join(base, entry);
            if (this.isDirectory(full)) mounts.push(full);
          }
        }
      } else if (process.platform === "linux") {
        for (const base of [`/media/${os.userInfo().username}`, "/media", "/run/media"]) {
          if (!this.isDirectory(base)) continue;
          for (const entry of fs.readdirSync(base)) {
            const full = path.join(base, entry);
            if (this.isDirectory(full)) mounts.push(full);
          }
        }
      } else if (process.platform === "win32") {
        for (let code = "D".charCodeAt(0); code <= "Z".charCodeAt(0); code++) {
          const drive = `${String.fromCharCode(code)}:\\`;
          if (this.isDirectory(drive)) mounts.push(drive);
        }
      }
    } catch (error) {
      log.warn("Failed to enumerate removable media:", error);
    }
    return mounts;
  }
  // ------------------------------------------------------------------ impressao
  /**
   * A fila de impressao do SO e o unico ponto onde um trabalho de impressao e
   * observavel sem driver ou spool proprio. Cada trabalho vira um evento do
   * canal `print`; o veredito de DLP continua no servidor. So Windows tem
   * `Get-PrintJob` — nos outros sistemas a varredura nao faz nada.
   */
  scanPrintQueue() {
    if (process.platform !== "win32" || !this.running) return;
    void this.collectPrintJobs().catch((error) => {
      log.warn("Failed to read print queue:", error);
    });
  }
  async printJobs() {
    const command = 'powershell -NoProfile -NonInteractive -Command "Get-Printer | Get-PrintJob | Select-Object Id,DocumentName,UserName,PrinterName,SubmittedTime,TotalPages,Size | ConvertTo-Json -Compress"';
    const { stdout } = await execAsync(command, {
      timeout: 15e3,
      windowsHide: true,
      maxBuffer: 4 * 1024 * 1024
    });
    const text = stdout.trim();
    if (!text) return [];
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : [parsed];
  }
  async collectPrintJobs() {
    const jobs = await this.printJobs();
    for (const job of jobs) {
      const key = `${job.PrinterName}|${job.Id}|${job.SubmittedTime}`;
      if (this.reportedPrintJobs.has(key)) continue;
      this.reportedPrintJobs.add(key);
      const documentName = job.DocumentName?.trim();
      if (!documentName) continue;
      this.enqueue(buildPrintEvent(job, documentName));
    }
    if (this.reportedPrintJobs.size > 5e3) this.reportedPrintJobs.clear();
  }
  // ------------------------------------------------------------------- eventos
  scheduleEvent(fullPath, channel, direction, deviceLabel) {
    const existing = this.pending.get(fullPath);
    if (existing) clearTimeout(existing);
    this.pending.set(
      fullPath,
      setTimeout(() => {
        this.pending.delete(fullPath);
        this.captureEvent(fullPath, channel, direction, deviceLabel);
      }, SETTLE_MS)
    );
  }
  captureEvent(fullPath, channel, direction, deviceLabel) {
    let stats;
    try {
      stats = fs.statSync(fullPath);
    } catch {
      return;
    }
    if (!stats.isFile() || stats.size === 0) return;
    const baseName = path.basename(fullPath);
    if (/\.(crdownload|part|tmp|partial)$/i.test(baseName) || baseName.startsWith("~$")) return;
    const dedupeKey = `${fullPath}|${stats.size}|${stats.mtimeMs}`;
    if (this.seen.has(dedupeKey)) return;
    this.seen.add(dedupeKey);
    if (this.seen.size > 5e3) this.seen.clear();
    const { hash, partial } = this.hashFile(fullPath, stats.size);
    const extension = path.extname(baseName).replace(".", "").toLowerCase() || null;
    const event = {
      file_name: baseName,
      file_size_bytes: stats.size,
      destination_path: direction === "out" ? deviceLabel ?? fullPath : fullPath,
      channel,
      direction,
      occurred_at: new Date(stats.mtimeMs).toISOString(),
      metadata: {
        hostname: os.hostname(),
        platform: process.platform,
        hash_partial: partial
      }
    };
    if (extension) event.file_extension = extension;
    if (hash) event.file_hash = hash;
    if (direction === "out") event.source_path = fullPath;
    if (channel === "usb" && deviceLabel) event.removable_device_label = deviceLabel;
    this.enqueue(event);
  }
  hashFile(fullPath, size) {
    try {
      const partial = size > MAX_HASH_BYTES;
      const hasher = crypto.createHash("sha256");
      const fd = fs.openSync(fullPath, "r");
      try {
        const chunk = Buffer.alloc(1024 * 1024);
        let read = 0;
        const limit = partial ? MAX_HASH_BYTES : size;
        while (read < limit) {
          const bytes = fs.readSync(fd, chunk, 0, Math.min(chunk.length, limit - read), read);
          if (bytes <= 0) break;
          hasher.update(chunk.subarray(0, bytes));
          read += bytes;
        }
      } finally {
        fs.closeSync(fd);
      }
      return { hash: hasher.digest("hex"), partial };
    } catch (error) {
      log.warn(`Failed to hash ${fullPath}:`, error);
      return { hash: null, partial: false };
    }
  }
  // --------------------------------------------------------------------- envio
  enqueue(event) {
    this.queue.push(event);
    if (this.queue.length > MAX_QUEUE) this.queue = this.queue.slice(-MAX_QUEUE);
    if (this.queue.length >= BATCH_SIZE) void this.flush();
  }
  async flush() {
    if (this.flushing || this.queue.length === 0) return;
    this.flushing = true;
    const batch = this.queue.splice(0, BATCH_SIZE);
    try {
      const response = await fetch(`${CONFIG.API_URL}/ingest-file-transfer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-agent-key": this.agentKey
        },
        body: JSON.stringify({ events: batch })
      });
      if (!response.ok) {
        const text = await response.text();
        log.warn(`ingest-file-transfer responded ${response.status}: ${text}`);
        if (response.status >= 500 || response.status === 429) {
          this.queue.unshift(...batch);
        }
      }
    } catch (error) {
      log.error("Network error sending file transfers:", error);
      this.queue.unshift(...batch);
    } finally {
      this.flushing = false;
    }
  }
}
const RECORDING_WINDOW_FILE = "recording-capture.html";
class ScreenRecorder {
  agentKey;
  segmentSeconds;
  reason;
  consentAcknowledged;
  consentAcceptedAt;
  consentSignerName;
  captureWindow = null;
  sessionId = null;
  sequence = 0;
  queue = [];
  flushing = false;
  flushTimer = null;
  running = false;
  ipcRegistered = false;
  stopResolver = null;
  firstStartedAt = null;
  captureDone = false;
  constructor(options) {
    this.agentKey = options.agentKey;
    this.segmentSeconds = options.segmentSeconds ?? 60;
    this.reason = options.reason;
    this.consentAcknowledged = options.consentAcknowledged ?? false;
    this.consentAcceptedAt = options.consentAcceptedAt ?? null;
    this.consentSignerName = options.consentSignerName ?? null;
  }
  /** `false` quando nao ha tela capturavel (o chamador avisa o colaborador). */
  async start() {
    if (this.running) return true;
    this.sequence = 0;
    this.registerIpc();
    const sourceId = await this.pickScreenSource();
    if (!sourceId) {
      log.warn("ScreenRecorder: nenhuma tela disponivel para captura");
      return false;
    }
    this.firstStartedAt = (/* @__PURE__ */ new Date()).toISOString();
    const win = new electron.BrowserWindow({
      show: false,
      width: 320,
      height: 240,
      skipTaskbar: true,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        backgroundThrottling: false,
        preload: path.join(__dirname, "../preload.js")
      }
    });
    this.captureWindow = win;
    win.webContents.on("did-fail-load", (_e, code, desc) => {
      log.warn(`ScreenRecorder: janela de captura falhou ao carregar (${code} ${desc})`);
    });
    win.on("closed", () => {
      this.captureWindow = null;
    });
    win.webContents.once("did-finish-load", () => {
      win.webContents.send("recorder:config", {
        source_id: sourceId,
        segment_seconds: this.segmentSeconds,
        mime_type: "video/webm;codecs=vp8",
        bitrate: 8e5
      });
    });
    void win.loadFile(path.join(__dirname, "../renderer/" + RECORDING_WINDOW_FILE));
    this.running = true;
    this.startFlushTimer();
    log.info("ScreenRecorder iniciado");
    return true;
  }
  isActive() {
    return this.running;
  }
  async stop() {
    if (!this.running) return;
    this.running = false;
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
    const win = this.captureWindow;
    this.captureWindow = null;
    if (win && !win.isDestroyed()) {
      const finalSegment = this.waitForStop(3e3);
      win.webContents.send("recorder:stop");
      await finalSegment;
      if (!win.isDestroyed()) win.destroy();
      if (!this.captureDone) log.warn("ScreenRecorder: janela de captura nao confirmou a parada");
    }
    await this.flush(true);
    log.info("ScreenRecorder parado");
  }
  async pickScreenSource() {
    try {
      const sources = await electron.desktopCapturer.getSources({ types: ["screen"] });
      const preferred = sources.find((s) => s.id.includes("screen:0:0")) ?? sources[0];
      return preferred?.id ?? null;
    } catch (error) {
      log.warn("ScreenRecorder: nao foi possivel listar as telas", error);
      return null;
    }
  }
  registerIpc() {
    if (this.ipcRegistered) return;
    this.ipcRegistered = true;
    electron.ipcMain.on("recorder:chunk", (_event, raw) => {
      void this.handleSegment(raw);
    });
    electron.ipcMain.on("recorder:stopped", () => {
      this.captureDone = true;
      this.resolveStop();
    });
    electron.ipcMain.on("recorder:failed", (_event, reason) => {
      log.error(`ScreenRecorder: falha na janela de captura - ${String(reason)}`);
      this.captureDone = true;
      this.resolveStop();
    });
  }
  waitForStop(timeoutMs) {
    return new Promise((resolve) => {
      const timer = setTimeout(() => this.resolveStop(), timeoutMs);
      this.stopResolver = () => {
        clearTimeout(timer);
        this.stopResolver = null;
        resolve();
      };
    });
  }
  resolveStop() {
    this.stopResolver?.();
  }
  async handleSegment(raw) {
    const segment = typeof raw === "object" && raw !== null ? raw : {};
    if (typeof segment.base64 !== "string" || segment.base64.length === 0) return;
    try {
      const bytes = Buffer.from(segment.base64, "base64");
      if (bytes.byteLength === 0) return;
      const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
      let appName;
      let windowTitle;
      try {
        const activeWin = await import("active-win");
        const win = await activeWin.default();
        appName = win?.owner?.name;
        windowTitle = win?.title;
      } catch {
      }
      this.queue.push({
        sequence: typeof segment.sequence === "number" ? segment.sequence : this.sequence++,
        startedAt: segment.started_at ?? (/* @__PURE__ */ new Date()).toISOString(),
        durationSeconds: segment.duration_seconds ?? this.segmentSeconds,
        base64: segment.base64,
        sha256,
        appName,
        windowTitle,
        retries: 0
      });
      if (this.queue.length > 60) {
        this.queue = this.queue.slice(-60);
        log.warn("ScreenRecorder: fila de trechos truncada por limite local");
      }
      void this.flush(false);
    } catch (error) {
      log.error("ScreenRecorder: falha ao processar trecho", error);
    }
  }
  startFlushTimer() {
    this.flushTimer = setInterval(() => {
      void this.flush(false);
    }, CONFIG.BATCH_SEND_INTERVAL_MS);
  }
  async flush(finalize) {
    if (this.flushing) return;
    if (this.queue.length === 0 && !finalize) return;
    this.flushing = true;
    const failed = [];
    while (this.queue.length > 0) {
      const chunk = this.queue.shift();
      const isLast = finalize && this.queue.length === 0;
      try {
        const response = await fetch(`${CONFIG.API_URL}/upload-recording-chunk`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-agent-key": this.agentKey
          },
          body: JSON.stringify({
            // Ao abrir sessao nova manda o inicio real; nos trechos seguintes o do proprio trecho.
            session_id: this.sessionId ?? void 0,
            started_at: this.sessionId ? chunk.startedAt : this.firstStartedAt ?? chunk.startedAt,
            sequence: chunk.sequence,
            duration_seconds: chunk.durationSeconds,
            mime_type: "video/webm",
            app_name: chunk.appName,
            window_title: chunk.windowTitle,
            sha256: chunk.sha256,
            chunk_base64: chunk.base64,
            reason: this.reason,
            consent_acknowledged: this.consentAcknowledged,
            consent_accepted_at: this.consentAcceptedAt,
            consent_signer_name: this.consentSignerName,
            device: electron.app.getName(),
            final: isLast
          })
        });
        if (response.ok) {
          const body = await response.json();
          if (body.session_id) this.sessionId = body.session_id;
          continue;
        }
        const errorText = await response.text();
        if (response.status === 404 || response.status === 409) {
          log.warn(
            `ScreenRecorder: sessao encerrada no servidor (${response.status}), abrindo nova`
          );
          this.sessionId = null;
          this.firstStartedAt = (/* @__PURE__ */ new Date()).toISOString();
          if (chunk.retries < CONFIG.MAX_RETRIES) {
            chunk.retries++;
            if (chunk.sequence >= this.sequence) this.sequence = chunk.sequence + 1;
            failed.push(chunk);
          }
          continue;
        }
        log.warn(`ScreenRecorder: upload falhou (${response.status}) - ${errorText}`);
        const retriable = response.status === 429 || response.status >= 500;
        if (retriable && chunk.retries < CONFIG.MAX_RETRIES) {
          chunk.retries++;
          failed.push(chunk);
        }
      } catch (error) {
        log.error("ScreenRecorder: erro de rede no upload", error);
        if (chunk.retries < CONFIG.MAX_RETRIES) {
          chunk.retries++;
          failed.push(chunk);
        }
      }
    }
    this.queue.unshift(...failed);
    this.flushing = false;
  }
}
const RECORDING_CONSENT_VERSION = "2026-12-continuous-recording";
const RECORDING_CONSENT_TERMS = [
  "Esta estacao de trabalho sera gravada continuamente em video enquanto o Sentinela-Agent estiver conectado.",
  "A gravacao e feita em trechos curtos, enviada para o servidor da empresa e mantida por ate 7 dias, quando e descartada automaticamente.",
  "O acesso as gravacoes fica restrito a equipe autorizada da empresa e a finalidade e exclusivamente de seguranca da informacao, auditoria e cumprimento de politicas internas.",
  "O agente pode ser desconectado pelo usuario; enquanto conectado, o indicador na bandeja do sistema informa que a tela esta sendo gravada.",
  "Voce pode solicitar informacoes sobre o tratamento dos seus dados ao setor responsavel (DPO) da empresa."
].join("\n\n");
function termsHash() {
  return crypto.createHash("sha256").update(`${RECORDING_CONSENT_VERSION}
${RECORDING_CONSENT_TERMS}`).digest("hex");
}
function isConsentValid(state) {
  if (!state) return false;
  return state.accepted === true && state.version === RECORDING_CONSENT_VERSION && state.termsHash === termsHash() && typeof state.signerName === "string" && state.signerName.trim().length > 0;
}
function buildConsent(signerName, accepted, now = /* @__PURE__ */ new Date()) {
  if (!accepted) return null;
  const name = (signerName ?? "").trim();
  if (name.length < 3) return null;
  return {
    accepted: true,
    acceptedAt: now.toISOString(),
    signerName: name,
    termsHash: termsHash(),
    version: RECORDING_CONSENT_VERSION
  };
}
function mapMediaAccess(status) {
  if (status === "granted") return "granted";
  if (status === "unknown") return "unknown";
  return "denied";
}
function buildPermissionReport(platform, prefs) {
  if (platform !== "darwin" || !prefs) {
    return { platform, screen: "not-applicable", accessibility: "not-applicable", ready: true };
  }
  const screen = mapMediaAccess(prefs.getMediaAccessStatus("screen"));
  const accessibility = prefs.isTrustedAccessibilityClient(false) ? "granted" : "denied";
  return {
    platform,
    screen,
    accessibility,
    ready: screen === "granted" && accessibility === "granted"
  };
}
function requestPermissions(platform, prefs) {
  if (platform !== "darwin" || !prefs) {
    return buildPermissionReport(platform, null);
  }
  prefs.isTrustedAccessibilityClient(true);
  return buildPermissionReport(platform, prefs);
}
const STEPS = {
  screen: {
    kind: "screen",
    title: "Gravação de Tela",
    why: "Sem esta permissão as capturas saem pretas: o sistema entrega a imagem vazia e não avisa.",
    path: "Ajustes do Sistema › Privacidade e Segurança › Gravação de Tela",
    canRequestFromApp: true
  },
  accessibility: {
    kind: "accessibility",
    title: "Acessibilidade",
    why: "Necessária para registrar teclas, cliques e qual janela está em uso.",
    path: "Ajustes do Sistema › Privacidade e Segurança › Acessibilidade",
    canRequestFromApp: true
  }
};
function pendingPermissionSteps(report) {
  if (report.platform !== "darwin" || report.ready) return [];
  const pending = [];
  if (report.screen !== "granted") pending.push(STEPS.screen);
  if (report.accessibility !== "granted") pending.push(STEPS.accessibility);
  return pending;
}
function settingsUrl(kind) {
  const pane = kind === "screen" ? "Privacy_ScreenCapture" : "Privacy_Accessibility";
  return `x-apple.systempreferences:com.apple.preference.security?${pane}`;
}
function describePending(report) {
  const steps = pendingPermissionSteps(report);
  if (steps.length === 0) return "permissoes do macOS concedidas";
  return `faltam ${steps.length} permissao(oes) no macOS: ${steps.map((s) => s.title).join(", ")}`;
}
let mainWindow = null;
let onboardingWindow = null;
let tray = null;
let isAuthenticated = false;
let stealthMode = false;
let isInitializing = false;
let isQuitting = false;
const store = new Store({
  encryptionKey: "sentinela-secure-storage-key",
  schema: {
    agentKey: { type: "string", default: "" },
    deviceName: { type: "string", default: "" },
    stealthMode: { type: "boolean", default: false },
    stealthPassword: { type: "string", default: "" }
  }
});
let authService;
let screenshotService;
let keystrokeService;
let appTrackerService;
let usbBlockerService;
let printScreenBlocker;
let dataSender;
let autoUpdaterService;
let idleDetector;
let clipboardDLP;
let policySync;
let violationNotifier;
let liveView;
let fileTransferWatcher;
let screenRecorder = null;
const autoLauncher = new AutoLaunch({
  name: "Sentinela-Agent",
  isHidden: true
});
function abrirOnboardingPermissoes() {
  if (onboardingWindow && !onboardingWindow.isDestroyed()) {
    onboardingWindow.show();
    onboardingWindow.focus();
    return;
  }
  onboardingWindow = new electron.BrowserWindow({
    width: 680,
    height: 640,
    resizable: false,
    minimizable: false,
    maximizable: false,
    title: "Sentinela — permissoes",
    show: false,
    webPreferences: {
      preload: path__namespace.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  onboardingWindow.loadFile(path__namespace.join(__dirname, "../renderer/permission-onboarding.html"));
  onboardingWindow.once("ready-to-show", () => onboardingWindow?.show());
  onboardingWindow.on("closed", () => {
    onboardingWindow = null;
  });
}
function fecharOnboardingPermissoes() {
  if (onboardingWindow && !onboardingWindow.isDestroyed()) onboardingWindow.close();
  onboardingWindow = null;
}
function createWindow() {
  mainWindow = new electron.BrowserWindow({
    width: 480,
    height: 600,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    frame: false,
    show: false,
    skipTaskbar: stealthMode,
    webPreferences: {
      preload: path__namespace.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  mainWindow.loadFile(path__namespace.join(__dirname, "../renderer/index.html"));
  mainWindow.on("close", (event) => {
    if (stealthMode && store.get("stealthMode")) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });
  mainWindow.on("ready-to-show", () => {
    if (!stealthMode) {
      mainWindow?.show();
    }
  });
}
function createTray() {
  const iconPath = path__namespace.join(__dirname, "../resources/tray-icon.png");
  tray = new electron.Tray(iconPath);
  updateTrayMenu();
  tray.on("double-click", () => {
    if (!stealthMode) {
      mainWindow?.show();
    }
  });
}
function updateTrayMenu() {
  if (!tray) return;
  if (stealthMode) {
    tray.setContextMenu(electron.Menu.buildFromTemplate([]));
    tray.setToolTip(isAuthenticated ? "Sentinela - Conectado" : "Sentinela - Desconectado");
    return;
  }
  const template = [
    {
      label: `Sentinela-Agent v${electron.app.getVersion()}`,
      enabled: false
    },
    { type: "separator" },
    {
      label: isAuthenticated ? "🟢 Conectado" : "🔴 Desconectado",
      enabled: false
    },
    { type: "separator" },
    {
      label: "Abrir Painel",
      click: () => mainWindow?.show()
    },
    {
      label: "Verificar Atualizações",
      click: () => autoUpdaterService?.checkForUpdates()
    },
    { type: "separator" },
    {
      label: "Sair",
      click: () => {
        electron.app.quit();
      }
    }
  ];
  if (liveView?.isActive()) {
    template.splice(
      4,
      0,
      {
        label: "🔴 AO VIVO — Encerrar transmissão",
        click: () => liveView.stopByUser()
      },
      { type: "separator" }
    );
  }
  tray.setContextMenu(electron.Menu.buildFromTemplate(template));
  tray.setToolTip(
    liveView?.isActive() ? "Sentinela - AO VIVO (tela compartilhada)" : isAuthenticated ? screenRecorder?.isActive() ? "Sentinela - Conectado (tela gravada)" : "Sentinela - Conectado" : screenRecorder?.isActive() ? "Sentinela - Desconectado (tela gravada)" : "Sentinela - Desconectado"
  );
}
function notifyRecording(recording) {
  if (!recording) {
    log.warn("Gravacao de tela nao iniciou: nenhuma tela capturavel");
    return;
  }
  log.info("Gravacao de tela ativa (retencao de 7 dias)");
  if (!electron.Notification.isSupported()) return;
  new electron.Notification({
    title: "Sentinela-Agent",
    body: "Esta estacao esta com a tela sendo gravada. As gravacoes ficam disponiveis por 7 dias."
  }).show();
}
function notifyRecordingConsentPending() {
  if (electron.Notification.isSupported()) {
    new electron.Notification({
      title: "Sentinela-Agent",
      body: "A gravacao de tela esta bloqueada ate voce ler e aceitar o termo de ciencia."
    }).show();
  }
  mainWindow?.show();
  mainWindow?.webContents.send("recording-consent-required");
}
function acceptRecordingConsent(signerName, accepted) {
  const consent = buildConsent(signerName, accepted);
  if (!consent) {
    log.warn("Aceite da gravacao recusado: nome ausente ou termo nao marcado");
    return false;
  }
  store.set("recordingConsent", consent);
  log.info(`Termo de gravacao aceito por ${consent.signerName} (${consent.acceptedAt})`);
  return true;
}
const PASSCONFIG_VERSION = 1;
function hashPassphrase(passphrase, salt) {
  return crypto.scryptSync(passphrase, salt, 64);
}
function storePassphrase(passphrase) {
  const salt = crypto.randomBytes(16);
  const config = {
    version: PASSCONFIG_VERSION,
    salt: salt.toString("hex"),
    hash: hashPassphrase(passphrase, salt).toString("hex")
  };
  store.set("stealthPassword", JSON.stringify(config));
}
function verifyStoredPassphrase(passphrase) {
  const stored = store.get("stealthPassword");
  if (!stored) return false;
  if (!stored.startsWith('{"version"')) {
    const plainA = Buffer.from(stored);
    const plainB = Buffer.from(passphrase);
    const legacyOk = plainA.length === plainB.length && crypto.timingSafeEqual(plainA, plainB);
    if (legacyOk) storePassphrase(passphrase);
    return legacyOk;
  }
  try {
    const config = JSON.parse(stored);
    if (config.version !== PASSCONFIG_VERSION) return false;
    const expected = Buffer.from(config.hash, "hex");
    const actual = hashPassphrase(passphrase, Buffer.from(config.salt, "hex"));
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
function hasStoredPassphrase() {
  return Boolean(store.get("stealthPassword"));
}
function toggleStealthMode() {
  if (stealthMode) {
    if (hasStoredPassphrase()) {
      mainWindow?.webContents.send("request-stealth-password");
    } else {
      disableStealth();
    }
  } else {
    enableStealth();
  }
}
function enableStealth() {
  stealthMode = true;
  store.set("stealthMode", true);
  mainWindow?.hide();
  mainWindow?.setSkipTaskbar(true);
  if (tray) {
    tray.destroy();
    tray = null;
  }
  log.info("Stealth mode enabled");
}
function disableStealth() {
  stealthMode = false;
  store.set("stealthMode", false);
  mainWindow?.setSkipTaskbar(false);
  mainWindow?.show();
  createTray();
  log.info("Stealth mode disabled");
}
async function initializeServices() {
  if (isInitializing) return;
  isInitializing = true;
  try {
    await _initializeServicesImpl();
  } finally {
    isInitializing = false;
  }
}
async function _initializeServicesImpl() {
  const agentKey = store.get("agentKey");
  if (!agentKey) {
    log.info("No agent key configured, showing setup window");
    mainWindow?.show();
    return;
  }
  authService = new AuthService(agentKey);
  const authResult = await authService.validate();
  if (!authResult.valid) {
    log.error("Agent key validation failed:", authResult.error);
    mainWindow?.webContents.send("auth-error", authResult.error);
    mainWindow?.show();
    return;
  }
  isAuthenticated = true;
  updateTrayMenu();
  mainWindow?.webContents.send("auth-success", authResult);
  log.info("Agent authenticated successfully");
  dataSender = new DataSender(agentKey);
  screenshotService = new ScreenshotService(dataSender);
  screenshotService.setAgentKey(agentKey);
  screenshotService.setCaptureIntervalSeconds(authResult.config?.screenshotInterval);
  if (CONFIG.OCR_ENABLED) {
    screenshotService.setOcrEngine(createTesseractEngine());
  }
  if (authResult.config?.keystrokeLogging === true) {
    keystrokeService = new KeystrokeService(dataSender);
    keystrokeService.start();
  } else {
    log.info("Keystroke monitoring disabled by policy");
  }
  appTrackerService = new AppTrackerService(dataSender);
  appTrackerService.start();
  usbBlockerService = new UsbBlockerService(dataSender);
  usbBlockerService.start();
  printScreenBlocker = new PrintScreenBlocker(dataSender);
  printScreenBlocker.start();
  idleDetector = new IdleDetector(dataSender);
  idleDetector.start();
  policySync = new PolicySync(agentKey);
  await policySync.start();
  policySync.onScreenCapturePolicy((policy) => {
    screenshotService?.setPrivacyPolicy(policy);
  });
  screenshotService.start();
  clipboardDLP = new ClipboardDLP(agentKey);
  clipboardDLP.start();
  violationNotifier = new ViolationNotifier(agentKey, os__namespace.hostname());
  violationNotifier.start();
  liveView = new LiveViewService(agentKey);
  liveView.onStateChange(() => updateTrayMenu());
  liveView.start();
  fileTransferWatcher = new FileTransferWatcher(agentKey);
  fileTransferWatcher.start();
  if (CONFIG.RECORDING_ENABLED) {
    const consent = store.get("recordingConsent");
    if (!consent || !isConsentValid(consent)) {
      log.warn("Gravacao de tela bloqueada: termo de ciencia ainda nao aceito nesta estacao");
      notifyRecordingConsentPending();
    } else {
      const recorder = new ScreenRecorder({
        agentKey,
        segmentSeconds: CONFIG.RECORDING_SEGMENT_SECONDS,
        reason: "continuous_monitoring",
        consentAcknowledged: consent.accepted === true,
        consentAcceptedAt: consent.acceptedAt ?? null,
        consentSignerName: consent.signerName ?? null
      });
      screenRecorder = recorder;
      notifyRecording(await recorder.start());
      updateTrayMenu();
    }
  }
  autoUpdaterService = new AutoUpdaterService();
  autoUpdaterService.start();
  dataSender.send("login", { timestamp: (/* @__PURE__ */ new Date()).toISOString(), local_date: localDate() });
  log.info("All monitoring services started");
}
function localDate() {
  const d = /* @__PURE__ */ new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}
async function stopServices() {
  screenshotService?.stop();
  keystrokeService?.stop();
  appTrackerService?.stop();
  await usbBlockerService?.stop();
  printScreenBlocker?.stop();
  idleDetector?.stop();
  clipboardDLP?.stop();
  policySync?.stop();
  violationNotifier?.stop();
  liveView?.stop();
  fileTransferWatcher?.stop();
  await screenRecorder?.stop();
  if (isAuthenticated) {
    dataSender?.send("logout", {
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      local_date: localDate()
    });
    await dataSender?.flush();
  }
}
const stealthPasswordAttempts = { count: 0, lockedUntil: 0 };
const MAX_PASSWORD_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 6e4;
function setupIPC() {
  electron.ipcMain.handle(
    "onboarding:pending",
    () => pendingPermissionSteps(buildPermissionReport(process.platform, electron.systemPreferences))
  );
  electron.ipcMain.handle("onboarding:open-settings", async (_event, kind) => {
    if (kind !== "screen" && kind !== "accessibility") return false;
    try {
      await electron.shell.openExternal(settingsUrl(kind));
      return true;
    } catch (err) {
      log.warn(`nao foi possivel abrir os Ajustes do Sistema: ${String(err)}`);
      return false;
    }
  });
  electron.ipcMain.handle("onboarding:request", (_event, kind) => {
    if (kind !== "screen" && kind !== "accessibility") return false;
    if (kind === "accessibility") {
      electron.systemPreferences.isTrustedAccessibilityClient(true);
    } else {
      void electron.shell.openExternal(settingsUrl("screen"));
    }
    const report = buildPermissionReport(process.platform, electron.systemPreferences);
    log.info(describePending(report));
    if (report.ready) fecharOnboardingPermissoes();
    return report;
  });
  electron.ipcMain.handle("onboarding:close", () => {
    fecharOnboardingPermissoes();
    return true;
  });
  electron.ipcMain.handle("get-status", () => ({
    authenticated: isAuthenticated,
    stealthMode,
    version: electron.app.getVersion(),
    agentKey: store.get("agentKey") ? "****" + store.get("agentKey").slice(-4) : "",
    recordingConsent: isConsentValid(store.get("recordingConsent"))
  }));
  electron.ipcMain.handle("set-agent-key", async (_event, key) => {
    store.set("agentKey", key);
    await initializeServices();
    return { success: isAuthenticated };
  });
  electron.ipcMain.handle("recording-consent:terms", () => ({
    version: RECORDING_CONSENT_VERSION,
    terms: RECORDING_CONSENT_TERMS
  }));
  electron.ipcMain.handle(
    "recording-consent:accept",
    async (_event, payload) => {
      const ok = acceptRecordingConsent(payload?.signerName, payload?.accepted === true);
      if (ok && CONFIG.RECORDING_ENABLED && !screenRecorder) {
        await initializeServices();
      }
      return { success: ok, consent: store.get("recordingConsent") ?? null };
    }
  );
  electron.ipcMain.handle("toggle-stealth", () => {
    toggleStealthMode();
    return { stealthMode };
  });
  electron.ipcMain.handle("verify-stealth-password", (_event, password) => {
    const now = Date.now();
    if (stealthPasswordAttempts.lockedUntil > now) {
      const remaining = Math.ceil((stealthPasswordAttempts.lockedUntil - now) / 1e3);
      log.warn(`Stealth password locked out for ${remaining}s`);
      return { success: false, lockedOut: true, remainingSeconds: remaining };
    }
    if (verifyStoredPassphrase(password)) {
      stealthPasswordAttempts.count = 0;
      disableStealth();
      return { success: true };
    }
    stealthPasswordAttempts.count += 1;
    if (stealthPasswordAttempts.count >= MAX_PASSWORD_ATTEMPTS) {
      stealthPasswordAttempts.lockedUntil = now + LOCKOUT_DURATION_MS;
      stealthPasswordAttempts.count = 0;
      log.warn("Stealth password: too many failed attempts, locking out for 60s");
    }
    return { success: false };
  });
  electron.ipcMain.handle("set-stealth-password", (_event, password) => {
    if (!password) return { success: false, error: "Senha vazia" };
    storePassphrase(password);
    return { success: true };
  });
}
const gotTheLock = electron.app.requestSingleInstanceLock();
if (!gotTheLock) {
  electron.app.quit();
} else {
  electron.app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
  electron.app.whenReady().then(async () => {
    log.info(`Sentinela-Agent v${electron.app.getVersion()} starting...`);
    const perms = requestPermissions(process.platform, electron.systemPreferences);
    if (!perms.ready) {
      log.warn(
        `permissoes pendentes no macOS (screen=${perms.screen}, accessibility=${perms.accessibility}) — captura de tela e teclado nao vao funcionar ate o usuario autorizar em Ajustes do Sistema`
      );
    } else if (perms.platform === "darwin") {
      log.info("permissoes de tela e acessibilidade concedidas");
    }
    if (pendingPermissionSteps(perms).length > 0) {
      log.info(describePending(perms));
      setTimeout(() => abrirOnboardingPermissoes(), 1500);
    }
    const display = detectDisplayServer(process.platform, process.env);
    const portalHint = Boolean(
      process.env.XDG_DESKTOP_PORTAL_DIR || process.env.DBUS_SESSION_BUS_ADDRESS
    );
    const diagnosis = captureDiagnosis(display, portalHint);
    if (diagnosis) log.warn(diagnosis);
    else if (display !== "not-linux") log.info(`display server: ${display}`);
    try {
      const isEnabled = await autoLauncher.isEnabled();
      if (!isEnabled) {
        await autoLauncher.enable();
      }
    } catch (err) {
      log.error("Auto-launch setup failed:", err);
    }
    stealthMode = store.get("stealthMode");
    createWindow();
    if (!stealthMode) {
      createTray();
    }
    setupIPC();
    electron.globalShortcut.register(CONFIG.STEALTH_SHORTCUT, toggleStealthMode);
    await initializeServices();
  });
  electron.app.on("will-quit", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      isQuitting = true;
      stopServices().finally(() => {
        electron.globalShortcut.unregisterAll();
        electron.app.quit();
      });
    }
  });
  electron.app.on("window-all-closed", (e) => {
    e.preventDefault();
  });
}
