#!/usr/bin/env node
/**
 * scripts/preflight-prod.mjs
 * Vérifie automatiquement les prérequis de mise en production (0 secret dans le code,
 * syntaxe JS, manifests PWA, icônes, vercel.json, Dockerfile, OpenAPI, .env non versionné).
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const checks = [];
let failed = 0;

function check(label, ok, detail = "") {
  if (!ok) failed++;
  checks.push({ status: ok ? "OK" : "ECHEC", label, detail });
}

// 1. Syntaxe JS de tous les scripts frontend & SW
const jsFiles = [
  "js/api-config.js",
  "js/public-api.js",
  "js/app.js",
  "sw.js",
  "admin/admin.js",
  "admin/sw.js"
];
for (const f of jsFiles) {
  try {
    execFileSync(process.execPath, ["--check", path.join(ROOT, f)], { stdio: "pipe" });
    check(`Syntaxe JS : ${f}`, true);
  } catch (e) {
    check(`Syntaxe JS : ${f}`, false, e.message);
  }
}

// 2. Fichiers .env réels non suivis par Git
try {
  const trackedEnv = execFileSync("git", ["ls-files", "*.env", "**/.env"], { encoding: "utf8" }).trim();
  check("Aucun fichier .env suivi par Git", trackedEnv === "", trackedEnv || "OK");
} catch (e) {
  check("Vérification git ls-files .env", false, e.message);
}

// 3. Scan anti-secrets dans les fichiers suivis clés
const secretPatterns = [
  { name: "Token Sanctum réel", rx: /\bcg_[A-Za-z0-9]{16,}/ },
  { name: "Clé privée PEM", rx: /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/ },
  { name: "Clé AWS réelle", rx: /\bAKIA[0-9A-Z]{16}\b/ }
];
const scanFiles = [
  "index.html",
  "js/api-config.js",
  "js/public-api.js",
  "admin/index.html",
  "admin/admin.js",
  "api/.env.example",
  "api/docs/openapi.yaml",
  "api/docs/API.md",
  "vercel.json"
];
let secretHits = [];
for (const f of scanFiles) {
  const full = path.join(ROOT, f);
  if (!fs.existsSync(full)) continue;
  const txt = fs.readFileSync(full, "utf8");
  for (const p of secretPatterns) {
    if (p.rx.test(txt)) secretHits.push(`${f} (${p.name})`);
  }
}
check("Zéro secret codé en dur dans les fichiers publics/config", secretHits.length === 0, secretHits.join(", "));

// 4. Manifests PWA & vercel.json valides + icônes présentes
for (const jf of ["manifest.json", "admin/manifest.json", "vercel.json"]) {
  try {
    const parsed = JSON.parse(fs.readFileSync(path.join(ROOT, jf), "utf8"));
    check(`JSON valide : ${jf}`, typeof parsed === "object" && parsed !== null);
    if (Array.isArray(parsed.icons)) {
      const baseDir = path.dirname(path.join(ROOT, jf));
      const missingIcons = parsed.icons
        .map((ic) => ic.src)
        .filter((src) => !fs.existsSync(path.resolve(baseDir, src)));
      check(`Icônes PWA présentes (${jf})`, missingIcons.length === 0, missingIcons.join(", "));
    }
  } catch (e) {
    check(`JSON valide : ${jf}`, false, e.message);
  }
}

// 5. Artefacts backend production présents
for (const reqFile of [
  "api/Dockerfile",
  "api/docker/start-prod.sh",
  "api/.env.example",
  "api/docs/openapi.yaml",
  "docs/DEPLOIEMENT_PRODUCTION.md"
]) {
  check(`Fichier présent : ${reqFile}`, fs.existsSync(path.join(ROOT, reqFile)));
}

for (const c of checks) {
  console.log(`[${c.status}] ${c.label}${c.detail ? " — " + c.detail : ""}`);
}
console.log(`\nBilan pré-vol : ${checks.length - failed}/${checks.length} vérifications réussies.`);
process.exit(failed === 0 ? 0 : 1);
