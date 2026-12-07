/**
 * tests/frontend/e2e.browser.test.mjs
 * Suite E2E navigateur (Chrome headless CDP + API Laravel sur base SQLite isolée) :
 * couvre le frontend public ET le dashboard admin PWA (desktop 1280x800 + mobile 390x844).
 *
 * Exécution : node tests/frontend/e2e.browser.test.mjs
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const ROOT = process.cwd();
const API_DIR = path.join(ROOT, "api");
const PHP = process.env.PHP_BIN || "C:/xampp/php/php.exe";
const CHROME = process.env.CHROME_BIN || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const STATIC_PORT = 4185;
const API_PORT = 8185;
const CDP_PORT = 9235;
const TEST_DB = path.join(API_DIR, "storage/app/e2e_frontend_suite.sqlite");
const PROFILE_DIR = path.join(API_DIR, "storage/app/chrome_e2e_suite_profile");
const SAMPLE_PDF = path.join(API_DIR, "storage/app/e2e_sample_upload.pdf");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || "/").split("?")[0]);
      let rel = cleanPath === "/" ? "index.html" : cleanPath.replace(/^\/+/, "");
      if (rel === "admin" || rel === "admin/") rel = "admin/index.html";
      const full = path.join(ROOT, rel);
      if (fs.existsSync(full) && fs.statSync(full).isFile()) {
        const ext = path.extname(full).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
        fs.createReadStream(full).pipe(res);
      } else {
        res.writeHead(404);
        res.end("Not found");
      }
    });
    server.listen(STATIC_PORT, "127.0.0.1", () => resolve(server));
  });
}

function runPhp(args, env) {
  return new Promise((resolve, reject) => {
    const p = spawn(PHP, args, { cwd: API_DIR, env });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d.toString()));
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", (code) => (code === 0 ? resolve(out) : reject(new Error(`php ${args.join(" ")} failed (${code}): ${err || out}`))));
  });
}

async function waitForUrl(url, tries = 40) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return r;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timeout waiting for ${url}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.errors = [];
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      } else if (msg.method === "Runtime.exceptionThrown") {
        this.errors.push(msg.params.exceptionDetails?.text || "Runtime exception");
      }
    });
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.id;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || "Eval error");
    return r.result?.value;
  }
  async setViewport(width, height, mobile = false) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: mobile ? 2 : 1,
      mobile
    });
  }
}

async function main() {
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
  fs.writeFileSync(TEST_DB, "");
  fs.writeFileSync(SAMPLE_PDF, "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");

  const phpEnv = {
    ...process.env,
    DB_CONNECTION: "sqlite",
    DB_DATABASE: TEST_DB,
    CORS_ALLOWED_ORIGINS: `http://127.0.0.1:${STATIC_PORT}`
  };

  await runPhp(["artisan", "migrate", "--force"], phpEnv);
  await runPhp(["artisan", "db:seed", "--class=RolesAndPermissionsSeeder", "--force"], phpEnv);
  await runPhp(["artisan", "db:seed", "--class=TaxonomySeeder", "--force"], phpEnv);

  const seedPhp = `
    $l1 = App\\Models\\Level::where('code', 'l1')->first();
    $admin = App\\Models\\User::create(['name' => 'Super Admin E2E', 'email' => 'admin-e2e@compta.test', 'password' => bcrypt('SecretPass123!'), 'role' => 'super_admin']);
    $admin->role = 'super_admin'; $admin->save();
    $ed = App\\Models\\User::create(['name' => 'Editeur E2E', 'email' => 'editeur-e2e@compta.test', 'password' => bcrypt('SecretPass123!'), 'role' => 'editeur']);
    $ed->role = 'editeur'; $ed->save();
    App\\Models\\Chapter::create(['level_id' => 'l1', 'slug' => 'chap-e2e', 'title' => 'Chapitre E2E Public', 'summary' => 'Test', 'content_html' => '<p>Contenu</p>', 'recap' => ['Point A'], 'minutes' => 10, 'position' => 99, 'published' => true, 'status' => 'published']);
    App\\Models\\Fiche::create(['level_id' => $l1->id, 'slug' => 'fiche-e2e', 'title' => 'Fiche E2E Publiée', 'description' => 'Desc', 'key_points' => ['P1'], 'status' => 'published', 'published_at' => now(), 'position' => 1]);
  `;
  await runPhp(["artisan", "tinker", "--execute", seedPhp], phpEnv);

  const staticSrv = await startStaticServer();
  const apiProc = spawn(PHP, ["artisan", "serve", "--host=127.0.0.1", `--port=${API_PORT}`], { cwd: API_DIR, env: phpEnv });
  fs.rmSync(PROFILE_DIR, { recursive: true, force: true });
  const chromeProc = spawn(CHROME, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${PROFILE_DIR}`,
    "about:blank"
  ]);

  let exitCode = 0;
  try {
    await waitForUrl(`http://127.0.0.1:${API_PORT}/api/v1/health`);
    await waitForUrl(`http://127.0.0.1:${CDP_PORT}/json/list`);

    const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
    const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const cdp = new CDP(ws);
    await cdp.send("Page.enable");
    await cdp.send("DOM.enable");
    await cdp.send("Runtime.enable");

    const results = [];
    const check = (name, cond) => {
      assert.ok(cond, `FAILED: ${name}`);
      results.push(`PASS: ${name}`);
    };

    // ================= 1. FRONTEND PUBLIC (Mobile 390x844 + API) =================
    await cdp.setViewport(390, 844, true);
    await cdp.send("Page.navigate", { url: `http://127.0.0.1:${STATIC_PORT}/` });
    await sleep(1000);
    await cdp.eval(`localStorage.setItem("cg-public-api-url", "http://127.0.0.1:${API_PORT}/api/v1"); location.hash = "#/cours"; location.reload();`);
    await sleep(1600);

    const pubMobile = await cdp.eval(`({
      hasApiChapter: document.body.innerText.includes("Chapitre E2E Public"),
      syncText: document.getElementById("syncStatusText")?.textContent || "",
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth + 2
    })`);
    check("Public: API chapter loaded on mobile", pubMobile.hasApiChapter);
    check("Public: sync pill displays API synchronisée", pubMobile.syncText === "API synchronisée");
    check("Public: mobile responsive (no horizontal overflow)", pubMobile.noOverflow);

    // Navigation + filtres + conservation URL sur #/exercices et #/fiches
    await cdp.eval(`location.hash = "#/exercices";`);
    await sleep(500);
    await cdp.eval(`
      const s = document.getElementById("exSearch");
      s.value = "facture";
      s.dispatchEvent(new Event("input", { bubbles: true }));
    `);
    await sleep(400);
    const exHash = await cdp.eval(`location.hash`);
    check("Public: search persists in URL hash (#/exercices?q=facture)", exHash.includes("q=facture"));

    await cdp.eval(`location.hash = "#/fiches";`);
    await sleep(1000);
    const hasFiche = await cdp.eval(`document.body.innerText.includes("Fiche E2E Publiée")`);
    check("Public: API fiche displayed on #/fiches", hasFiche);

    // ================= 2. ADMIN PWA — AUTH, VALIDATION, CRUD, UPLOAD, RESPONSIVE =================
    await cdp.send("Page.navigate", { url: `http://127.0.0.1:${STATIC_PORT}/admin/` });
    await sleep(1000);

    // Écran de connexion affiché sans token
    const loginVisible = await cdp.eval(`!document.getElementById("loginScreen").hidden`);
    check("Admin: login screen shown when unauthenticated", loginVisible);

    // Mauvais mot de passe -> message d'erreur clair
    await cdp.eval(`
      document.getElementById("loginApiUrl").value = "http://127.0.0.1:${API_PORT}/api/v1";
      document.getElementById("loginEmail").value = "admin-e2e@compta.test";
      document.getElementById("loginPassword").value = "WrongPass!";
      document.getElementById("loginForm").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    `);
    await sleep(800);
    const badLoginErr = await cdp.eval(`!document.getElementById("loginError").hidden`);
    check("Admin: invalid credentials show clear error banner", badLoginErr);

    // Connexion réussie super_admin
    await cdp.eval(`
      document.getElementById("loginPassword").value = "SecretPass123!";
      document.getElementById("loginForm").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    `);
    await sleep(1200);
    const dashState = await cdp.eval(`({
      shellVisible: !document.getElementById("adminShell").hidden,
      hasKpi: document.body.innerText.includes("Cours publiés") && document.body.innerText.includes("Activité récente"),
      noOverflowMobile: document.documentElement.scrollWidth <= window.innerWidth + 2
    })`);
    check("Admin: super_admin login opens shell", dashState.shellVisible);
    check("Admin: dashboard displays real KPIs & recent activity", dashState.hasKpi);
    check("Admin: mobile 390x844 responsive without overflow", dashState.noOverflowMobile);

    // Validation UI + CRUD Cours + empty state
    await cdp.eval(`location.hash = "#/courses";`);
    await sleep(1000);
    await cdp.eval(`
      document.getElementById("iTitle").value = "ab";
      document.getElementById("crudForm").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    `);
    await sleep(300);
    const valErr = await cdp.eval(`!document.querySelector('[data-err="title"]').hidden`);
    check("Admin: client-side form validation blocks short course title", valErr);

    // Création d'un cours valide
    await cdp.eval(`
      const lvl = document.getElementById("iLevelId");
      if (lvl && lvl.options.length > 1) lvl.selectedIndex = 1;
      document.getElementById("iTitle").value = "Cours E2E Automatisé";
      document.getElementById("iStatus").value = "published";
      document.getElementById("crudForm").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    `);
    await sleep(1000);
    const createdInList = await cdp.eval(`document.body.innerText.includes("Cours E2E Automatisé")`);
    check("Admin: created course appears in list without full reload", createdInList);

    // État empty sur recherche sans résultat
    await cdp.eval(`
      const s = document.getElementById("fSearch");
      s.value = "zzzz-inexistant-999";
      s.dispatchEvent(new Event("input", { bubbles: true }));
    `);
    await sleep(800);
    const emptyState = await cdp.eval(`document.body.innerText.includes("Aucun cours trouvé") && location.hash.includes("zzzz-inexistant-999")`);
    check("Admin: empty state rendered & search preserved in URL hash", emptyState);

    // Upload PDF dans #/media
    await cdp.eval(`location.hash = "#/media";`);
    await sleep(800);
    const docNode = await cdp.send("DOM.getDocument");
    const fileInput = await cdp.send("DOM.querySelector", { nodeId: docNode.root.nodeId, selector: "#mFile" });
    await cdp.send("DOM.setFileInputFiles", { nodeId: fileInput.nodeId, files: [SAMPLE_PDF] });
    await cdp.eval(`document.getElementById("mediaForm").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));`);
    await sleep(1200);
    const uploadedVisible = await cdp.eval(`document.body.innerText.includes("e2e_sample_upload.pdf")`);
    check("Admin: PDF upload succeeds and appears in media library", uploadedVisible);

    // Desktop viewport responsive check (1280x800)
    await cdp.setViewport(1280, 800, false);
    await sleep(300);
    const desktopOk = await cdp.eval(`document.documentElement.scrollWidth <= window.innerWidth + 2`);
    check("Admin: desktop 1280x800 responsive without overflow", desktopOk);

    // ================= 3. PERMISSIONS UI (Rôle Editeur) =================
    await cdp.eval(`
      localStorage.removeItem("cg-admin-token");
      location.hash = "#/dashboard";
      location.reload();
    `);
    await sleep(800);
    await cdp.eval(`
      document.getElementById("loginApiUrl").value = "http://127.0.0.1:${API_PORT}/api/v1";
      document.getElementById("loginEmail").value = "editeur-e2e@compta.test";
      document.getElementById("loginPassword").value = "SecretPass123!";
      document.getElementById("loginForm").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    `);
    await sleep(1200);
    const editorNav = await cdp.eval(`({
      logsHidden: document.querySelector('#sideNav a[data-screen="logs"]').hidden === true,
      usersHidden: document.querySelector('#sideNav a[data-screen="users"]').hidden === true,
      usersUnavailableOnDash: document.body.innerText.includes("Non disponible")
    })`);
    check("Admin UI permissions: editor hides logs & users nav links", editorNav.logsHidden && editorNav.usersHidden);
    check("Admin UI permissions: dashboard shows Non disponible for restricted stats", editorNav.usersUnavailableOnDash);

    await cdp.eval(`location.hash = "#/logs";`);
    await sleep(500);
    const logsDenied = await cdp.eval(`document.body.innerText.includes("Accès réservé aux rôles autorisés")`);
    check("Admin UI permissions: direct navigation to #/logs blocked for editor", logsDenied);

    check("Zero uncaught JS runtime errors across entire E2E suite", cdp.errors.length === 0);

    ws.close();
    console.log(results.join("\n"));
    console.log(`\nTOTAL: ${results.length} E2E checks passed, 0 JS errors.`);
  } catch (e) {
    console.error("E2E FAILURE:", e);
    exitCode = 1;
  } finally {
    chromeProc.kill();
    apiProc.kill();
    staticSrv.close();
    try { fs.unlinkSync(TEST_DB); } catch {}
    try { fs.unlinkSync(SAMPLE_PDF); } catch {}
    try { fs.rmSync(PROFILE_DIR, { recursive: true, force: true }); } catch {}
    process.exit(exitCode);
  }
}

main();
