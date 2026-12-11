/* ============================================================
   admin.js — Compta Guide Administration Mobile-First PWA
   12 écrans connectés à l'API REST Laravel /api/v1 (Sanctum)
   ============================================================ */

(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const STORAGE_TOKEN = "cg-admin-token";
  const STORAGE_API = "cg-admin-api-url";
  const STORAGE_THEME = "cg-admin-theme";

  const defaultApiUrl = () => {
    try {
      const saved = localStorage.getItem(STORAGE_API);
      if (saved) return saved.replace(/\/+$/, "");
    } catch (e) {}
    if (location.hostname === "127.0.0.1" || location.hostname === "localhost") {
      return "http://127.0.0.1:8000/api/v1";
    }
    return "https://compta-guide-production.up.railway.app/api/v1";
  };

  let apiBase = defaultApiUrl();
  let authToken = (() => { try { return localStorage.getItem(STORAGE_TOKEN) || ""; } catch (e) { return ""; } })();
  let currentUser = null;

  /* ── Toast & Confirmation Modal ─────────────────────────── */
  let toastTimer = null;
  function toast(msg, type = "") {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "toast show" + (type ? " " + type : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = "toast"; }, 3200);
  }

  function confirmAction(title, message, confirmLabel = "Supprimer") {
    return new Promise((resolve) => {
      const modal = $("#confirmModal");
      $("#confirmTitle").textContent = title;
      $("#confirmMessage").textContent = message;
      $("#btnConfirmOk").textContent = confirmLabel;
      modal.hidden = false;

      const finish = (val) => {
        modal.hidden = true;
        $("#btnConfirmOk").removeEventListener("click", onOk);
        $("#btnConfirmCancel").removeEventListener("click", onCancel);
        $("#confirmBackdrop").removeEventListener("click", onCancel);
        resolve(val);
      };
      const onOk = () => finish(true);
      const onCancel = () => finish(false);
      $("#btnConfirmOk").addEventListener("click", onOk);
      $("#btnConfirmCancel").addEventListener("click", onCancel);
      $("#confirmBackdrop").addEventListener("click", onCancel);
    });
  }

  function openPreview(eyebrow, title, bodyHtml) {
    const modal = $("#previewModal");
    $("#previewEyebrow").textContent = eyebrow;
    $("#previewTitle").textContent = title;
    $("#previewBody").innerHTML = bodyHtml;
    modal.hidden = false;
  }

  function closePreview() {
    const modal = $("#previewModal");
    if (modal) modal.hidden = true;
  }

  $("#btnPreviewClose").addEventListener("click", closePreview);
  $("#previewBackdrop").addEventListener("click", closePreview);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#previewModal").hidden) closePreview();
  });

  /* ── Client HTTP /api/v1 (Sanctum Bearer) ───────────────── */
  async function apiRequest(path, { method = "GET", body = null, isForm = false, auth = true } = {}) {
    if (!navigator.onLine) {
      return {
        ok: false,
        status: 0,
        code: "OFFLINE",
        message: "Vous êtes hors-ligne. Reconnectez-vous pour effectuer cette opération sur le serveur.",
        data: null
      };
    }

    const headers = { Accept: "application/json" };
    if (auth && authToken) headers.Authorization = "Bearer " + authToken;
    if (body && !isForm) headers["Content-Type"] = "application/json";

    let res;
    try {
      res = await fetch(apiBase + path, {
        method,
        headers,
        body: body ? (isForm ? body : JSON.stringify(body)) : null
      });
    } catch (e) {
      return { ok: false, status: 0, code: "NETWORK_ERROR", message: "Impossible de joindre l'API (" + apiBase + ").", data: null };
    }

    let json = null;
    try { json = await res.json(); } catch (e) {}

    if (res.status === 401 && auth) {
      clearSession();
      showLogin("Session expirée ou invalide. Veuillez vous reconnecter.");
    }

    if (!res.ok) {
      const errObj = (json && json.error) || {};
      let msg = errObj.message || (json && json.message) || ("Erreur HTTP " + res.status);
      if (errObj.details && typeof errObj.details === "object") {
        const first = Object.values(errObj.details).flat()[0];
        if (first) msg = String(first);
      }
      return { ok: false, status: res.status, code: errObj.code || "HTTP_ERROR", message: msg, error: errObj, data: json };
    }

    return { ok: true, status: res.status, data: json ? json.data : null, meta: json ? json.meta : null, raw: json };
  }

  /* Upload avec suivi réel de progression (%) via XMLHttpRequest */
  function apiUpload(path, formData, onProgress) {
    if (!navigator.onLine) {
      return Promise.resolve({
        ok: false,
        status: 0,
        code: "OFFLINE",
        message: "Vous êtes hors-ligne. L'envoi de fichier nécessite une connexion internet."
      });
    }

    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", apiBase + path, true);
      xhr.setRequestHeader("Accept", "application/json");
      if (authToken) xhr.setRequestHeader("Authorization", "Bearer " + authToken);

      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.min(100, Math.round((ev.loaded / ev.total) * 100)));
        }
      };

      xhr.onload = () => {
        let json = null;
        try { json = JSON.parse(xhr.responseText || "null"); } catch (e) {}
        if (xhr.status === 401) {
          clearSession();
          showLogin("Session expirée. Veuillez vous reconnecter.");
        }
        if (xhr.status >= 200 && xhr.status < 300) {
          if (typeof onProgress === "function") onProgress(100);
          resolve({ ok: true, status: xhr.status, data: json ? json.data : null, raw: json });
          return;
        }
        const errObj = (json && json.error) || {};
        let msg = errObj.message || (json && json.message) || (xhr.status === 413 ? "Fichier trop volumineux." : "Erreur lors de l'envoi (" + xhr.status + ").");
        if (errObj.details && typeof errObj.details === "object") {
          const first = Object.values(errObj.details).flat()[0];
          if (first) msg = String(first);
        }
        resolve({ ok: false, status: xhr.status, code: errObj.code || "UPLOAD_ERROR", message: msg, error: errObj });
      };

      xhr.onerror = () => {
        resolve({ ok: false, status: 0, code: "NETWORK_ERROR", message: "Connexion interrompue pendant l'envoi du fichier." });
      };

      xhr.send(formData);
    });
  }

  function openMediaPreview(media) {
    const isImg = (media.mime_type || "").startsWith("image/");
    const isPdf = media.mime_type === "application/pdf";
    const visLabel = media.visibility === "public" ? "Public" : "Privé (lien signé 15 min)";
    const sizeKb = Math.max(1, Math.round((media.size_bytes || 0) / 1024));

    let visual = `<p class="item-meta">Aperçu intégré non disponible pour ce type de fichier.</p>`;
    if (isImg) {
      visual = `<img class="preview-img" src="${esc(media.url)}" alt="${esc(media.original_name)}" />`;
    } else if (isPdf) {
      visual = `<iframe class="preview-pdf" src="${esc(media.url)}" title="${esc(media.original_name)}"></iframe>`;
    }

    openPreview("Aperçu du fichier", media.original_name || "Média", `
      <div class="preview-meta">
        <span class="pill ${media.visibility === "public" ? "pill-ok" : "pill-warn"}">${esc(visLabel)}</span>
        <span class="pill">${esc(media.mime_type)}</span>
        <span class="pill">${sizeKb} Ko</span>
      </div>
      ${visual}
      <div class="page-actions" style="margin-top:12px">
        <a class="btn btn-primary btn-sm" href="${esc(media.url)}" target="_blank" rel="noopener">Ouvrir / Télécharger</a>
      </div>`);
  }

  function saveSession(token, user) {
    authToken = token;
    currentUser = user;
    try { localStorage.setItem(STORAGE_TOKEN, token); } catch (e) {}
  }

  function clearSession() {
    authToken = "";
    currentUser = null;
    try { localStorage.removeItem(STORAGE_TOKEN); } catch (e) {}
  }

  /* ── États UI réutilisables ─────────────────────────────── */
  const renderLoading = (n = 3) => `<div class="item-list">${Array.from({ length: n }, () => '<div class="skeleton"></div>').join("")}</div>`;
  const renderEmpty = (title, desc) => `<div class="state-box"><strong>${esc(title)}</strong><span>${esc(desc)}</span></div>`;
  const renderError = (msg, retryId = "btnRetry") => `
    <div class="state-box">
      <strong style="color:var(--bad)">Erreur de chargement</strong>
      <p style="margin:6px 0 12px">${esc(msg)}</p>
      <button class="btn btn-outline btn-sm" id="${retryId}" type="button">Réessayer</button>
    </div>`;

  const statusPill = (st) => {
    const map = { published: ["Publié", "pill-ok"], draft: ["Brouillon", "pill-warn"], archived: ["Archivé", "pill-bad"] };
    const [lbl, cls] = map[st] || [st || "—", ""];
    return `<span class="pill ${cls}">${esc(lbl)}</span>`;
  };

  const renderPager = (meta) => {
    if (!meta || (meta.last_page || 1) <= 1) return "";
    return `
      <div class="pager">
        <button class="btn btn-outline btn-sm" data-page="${meta.current_page - 1}" ${meta.current_page <= 1 ? "disabled" : ""}>Précédent</button>
        <span class="pager-info">Page ${meta.current_page} / ${meta.last_page} (${meta.total} au total)</span>
        <button class="btn btn-outline btn-sm" data-page="${meta.current_page + 1}" ${meta.current_page >= meta.last_page ? "disabled" : ""}>Suivant</button>
      </div>`;
  };

  /* Composants réutilisables : erreurs de formulaire, sections pliables, taxonomie */
  function setFormErrors(form, errorsMap) {
    $$(".field-err", form).forEach((el) => { el.textContent = ""; el.hidden = true; el.setAttribute("role", "alert"); });
    $$(".input-invalid", form).forEach((el) => { el.classList.remove("input-invalid"); el.removeAttribute("aria-invalid"); });
    Object.entries(errorsMap || {}).forEach(([field, msgs]) => {
      const msg = Array.isArray(msgs) ? msgs[0] : String(msgs);
      const errEl = $(`[data-err="${field}"]`, form);
      const inp = $(`[name="${field}"]`, form);
      if (errEl) { errEl.textContent = msg; errEl.hidden = false; errEl.setAttribute("role", "alert"); }
      if (inp) { inp.classList.add("input-invalid"); inp.setAttribute("aria-invalid", "true"); }
    });
  }

  function initRichEditors(container) {
    if (!container) return;
    $$('textarea[data-rich="1"]', container).forEach((ta) => {
      if (ta.dataset.richBound === "1") return;
      ta.dataset.richBound = "1";
      const bar = document.createElement("div");
      bar.className = "rich-toolbar";
      bar.setAttribute("role", "toolbar");
      bar.setAttribute("aria-label", "Outils de mise en forme");
      const tools = [
        { lbl: "Titre", fn: (s) => `<h3>${s || "Titre de section"}</h3>\n` },
        { lbl: "Gras", fn: (s) => `<strong>${s || "texte important"}</strong>` },
        { lbl: "Italique", fn: (s) => `<em>${s || "remarque"}</em>` },
        { lbl: "Liste", fn: (s) => `<ul>\n  <li>${s || "Élément 1"}</li>\n  <li>Élément 2</li>\n</ul>\n` },
        { lbl: "Règle", fn: (s) => `<blockquote><strong>Règle SYSCOHADA :</strong> ${s || "Énoncez le principe comptable."}</blockquote>\n` },
        { lbl: "Tableau D/C", fn: () => `<table>\n  <thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead>\n  <tbody>\n    <tr><td>411</td><td>Clients</td><td>100 000</td><td></td></tr>\n    <tr><td>701</td><td>Ventes de marchandises</td><td></td><td>100 000</td></tr>\n  </tbody>\n</table>\n` }
      ];
      const preview = document.createElement("div");
      preview.className = "rich-preview";
      preview.hidden = true;

      tools.forEach((t) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = t.lbl;
        btn.addEventListener("click", () => {
          const start = ta.selectionStart || 0;
          const end = ta.selectionEnd || 0;
          const sel = ta.value.slice(start, end);
          const inserted = t.fn(sel);
          ta.value = ta.value.slice(0, start) + inserted + ta.value.slice(end);
          ta.focus();
          ta.selectionStart = ta.selectionEnd = start + inserted.length;
          if (!preview.hidden) preview.innerHTML = ta.value || "<em>Aucun contenu.</em>";
        });
        bar.appendChild(btn);
      });

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.textContent = "Aperçu";
      prevBtn.addEventListener("click", () => {
        preview.hidden = !preview.hidden;
        prevBtn.classList.toggle("active", !preview.hidden);
        if (!preview.hidden) preview.innerHTML = ta.value || "<em>Aucun contenu.</em>";
      });
      bar.appendChild(prevBtn);

      ta.addEventListener("input", () => {
        if (!preview.hidden) preview.innerHTML = ta.value || "<em>Aucun contenu.</em>";
      });

      ta.parentNode.insertBefore(bar, ta);
      ta.parentNode.insertBefore(preview, ta.nextSibling);
    });
  }

  function formSection(title, badge, bodyHtml, open = true) {
    return `
      <details class="form-section" ${open ? "open" : ""}>
        <summary>
          <span>${esc(title)}</span>
          ${badge ? `<span class="pill">${esc(badge)}</span>` : ""}
        </summary>
        <div class="form-section-body">${bodyHtml}</div>
      </details>`;
  }

  function debounce(fn, delay = 280) {
    let timer = null;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  function readHashParams() {
    const raw = location.hash || "";
    const qIdx = raw.indexOf("?");
    return new URLSearchParams(qIdx >= 0 ? raw.slice(qIdx + 1) : "");
  }

  function writeHashParams(screenKey, values, defaults = {}) {
    const sp = new URLSearchParams();
    Object.entries(values || {}).forEach(([k, v]) => {
      const str = v === undefined || v === null ? "" : String(v).trim();
      const def = defaults[k] === undefined || defaults[k] === null ? "" : String(defaults[k]);
      if (str !== "" && str !== def) sp.set(k, str);
    });
    const qs = sp.toString();
    const nextHash = `#/${screenKey}${qs ? "?" + qs : ""}`;
    if (location.hash !== nextHash) {
      try { history.replaceState(null, "", nextHash); } catch (e) {}
    }
  }

  let taxonomyCache = null;
  async function loadTaxonomy() {
    if (taxonomyCache) return taxonomyCache;
    const [lvlRes, catRes] = await Promise.all([
      apiRequest("/levels", { auth: false }),
      apiRequest("/categories", { auth: false })
    ]);
    taxonomyCache = {
      levels: (lvlRes.ok && Array.isArray(lvlRes.data)) ? lvlRes.data : [],
      categories: (catRes.ok && Array.isArray(catRes.data)) ? catRes.data : []
    };
    return taxonomyCache;
  }

  /* ── Tiroir mobile & Navigation ─────────────────────────── */
  const setDrawer = (open) => {
    $("#sidebar").classList.toggle("open", open);
    $("#drawerBackdrop").hidden = !open;
    $("#btnDrawerToggle").setAttribute("aria-expanded", open ? "true" : "false");
  };

  const SCREENS = {
    dashboard: { title: "Tableau de bord", fn: screenDashboard },
    courses: { title: "Cours", fn: screenCourses },
    chapters: { title: "Chapitres", fn: screenChapters },
    exercises: { title: "Exercices", fn: screenExercises },
    quizzes: { title: "Quiz", fn: screenQuizzes },
    fiches: { title: "Fiches", fn: screenFiches },
    glossary: { title: "Glossaire", fn: screenGlossary },
    media: { title: "Médias", fn: screenMedia },
    users: { title: "Utilisateurs", fn: screenUsers },
    payments: { title: "Revenus & Paiements", fn: screenPayments },
    logs: { title: "Journal d'activité", fn: screenLogs },
    settings: { title: "Paramètres", fn: screenSettings }
  };

  function showLogin(errMsg = "") {
    $("#adminShell").hidden = true;
    $("#loginScreen").hidden = false;
    $("#loginApiUrl").value = apiBase;
    const err = $("#loginError");
    if (errMsg) { err.textContent = errMsg; err.hidden = false; }
    else { err.hidden = true; err.textContent = ""; }
  }

  function hasPermission(perm) {
    if (!currentUser) return false;
    if (currentUser.role === "super_admin") return true;
    return Array.isArray(currentUser.permissions) && currentUser.permissions.includes(perm);
  }

  function showShell() {
    $("#loginScreen").hidden = true;
    $("#adminShell").hidden = false;
    if (currentUser) {
      const name = currentUser.name || currentUser.email || "Admin";
      $("#sidebarUserName").textContent = name;
      $("#sidebarUserEmail").textContent = currentUser.email || "";
      $("#sidebarAvatar").textContent = name.charAt(0).toUpperCase();
      $("#topbarRole").textContent = currentUser.role || "admin";
      const logsLink = $('#sideNav a[data-screen="logs"]');
      if (logsLink) logsLink.hidden = !hasPermission("logs.view");
      const usersLink = $('#sideNav a[data-screen="users"]');
      if (usersLink) usersLink.hidden = !hasPermission("users.manage");
      const paymentsLink = $('#sideNav a[data-screen="payments"]');
      if (paymentsLink) paymentsLink.hidden = !hasPermission("users.manage");
    }
    route();
  }

  function route() {
    if (!authToken || !currentUser) { showLogin(); return; }
    const key = (location.hash.replace(/^#\/?/, "").split("?")[0].split("/")[0]) || "dashboard";
    const screenKey = SCREENS[key] ? key : "dashboard";
    const def = SCREENS[screenKey];

    $("#topbarTitle").textContent = def.title;
    document.title = `${def.title} — Compta Guide Admin`;
    $$("#sideNav a, #bottomNav a").forEach((a) => {
      const isCur = a.dataset.screen === screenKey;
      a.classList.toggle("active", isCur);
      if (isCur) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    setDrawer(false);
    window.scrollTo({ top: 0, behavior: "instant" });
    const mainView = $("#mainView");
    mainView.dataset.screen = screenKey;
    def.fn(mainView);
  }

  /* ============================================================
     ÉCRAN 1 : TABLEAU DE BORD (1 requête agrégée, zéro chiffre fictif)
     ============================================================ */
  async function screenDashboard(root) {
    const firstName = String(currentUser.name || "Administrateur").split(/\s+/)[0];
    root.innerHTML = `
      <section class="dash-hero">
        <div class="dash-hero-main">
          <span class="dash-hero-eyebrow">Compta Guide Studio · Administration</span>
          <h1>Bonjour, ${esc(firstName)}</h1>
          <p>Pilotez les cours SYSCOHADA, annales PDF, quiz, médias et paiements Mobile Money en temps réel.</p>
          <div class="dash-hero-actions">
            <a class="btn btn-hero-primary btn-sm" href="#/courses">Gérer les cours</a>
            <a class="btn btn-hero-ghost btn-sm" href="#/fiches">Fiches &amp; Annales</a>
            ${hasPermission("users.manage") ? `<a class="btn btn-hero-ghost btn-sm" href="#/payments">Revenus &amp; Paiements</a>` : ""}
            <button class="btn btn-hero-ghost btn-sm" id="btnDashRefresh" type="button">Actualiser</button>
          </div>
        </div>
        <div class="dash-hero-status" id="dashHeroStatus">
          <span class="live-dot"></span>
          <span>Synchronisation API...</span>
        </div>
      </section>
      <div id="dashBody">${renderLoading(4)}</div>`;

    const fmtNum = (val) => (typeof val === "number" && isFinite(val)) ? val.toLocaleString("fr-FR") : "Non disponible";
    const fmtBytes = (bytes) => {
      if (typeof bytes !== "number" || !isFinite(bytes)) return "Non disponible";
      if (bytes < 1024) return `${bytes} o`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
      return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
    };
    const subBreakdown = (bucket) => {
      if (!bucket || typeof bucket.published !== "number") return "Donnée non disponible";
      const parts = [`${bucket.published} publié${bucket.published > 1 ? "s" : ""}`, `${bucket.draft} brouillon${bucket.draft > 1 ? "s" : ""}`];
      if (bucket.archived > 0) parts.push(`${bucket.archived} archivé${bucket.archived > 1 ? "s" : ""}`);
      return parts.join(" · ");
    };

    const loadStats = async () => {
      const dashBody = $("#dashBody", root);
      if (!dashBody) return;
      dashBody.innerHTML = renderLoading(4);

      const res = await apiRequest("/admin/dashboard/stats");
      if (!dashBody.isConnected) return;

      if (!res.ok || !res.data) {
        dashBody.innerHTML = renderError(res.message || "Statistiques indisponibles (API injoignable).");
        const retry = $("#btnRetry", dashBody);
        if (retry) retry.addEventListener("click", loadStats);
        return;
      }

      const d = res.data;
      const dbOk = d.api_status === "ok";
      const usersAvailable = d.users !== null && d.users !== undefined && typeof d.users.total === "number";
      const usersVal = usersAvailable ? fmtNum(d.users.total) : "Non disponible";
      const usersSub = usersAvailable
        ? Object.entries(d.users.by_role || {}).map(([r, n]) => `${n} ${r}`).join(" · ") || "Aucun compte"
        : "Permission users.manage requise";

      let activityHtml = "";
      if (d.recent_activity === null || d.recent_activity === undefined) {
        activityHtml = `<p class="item-meta" style="margin:0">Activité récente non disponible pour votre rôle (permission <code>logs.view</code> requise).</p>`;
      } else if (!Array.isArray(d.recent_activity) || d.recent_activity.length === 0) {
        activityHtml = `<p class="item-meta" style="margin:0">Aucune activité administrative enregistrée pour l'instant.</p>`;
      } else {
        activityHtml = `<div class="item-list">${d.recent_activity.map((l) => {
          const isFail = l.result === "failure";
          const actorName = l.actor ? (l.actor.name || l.actor.email) : "Système";
          return `
            <div class="item-card">
              <div class="item-head">
                <strong class="mono" style="font-size:13px">${esc(l.action)}</strong>
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                  <span class="pill ${isFail ? "pill-bad" : "pill-ok"}">${isFail ? "Échec" : "Succès"}</span>
                  ${l.resource_type ? `<span class="pill pill-brand">${esc(l.resource_type)}</span>` : ""}
                  <span class="pill">${l.created_at ? new Date(l.created_at).toLocaleString("fr-FR") : "—"}</span>
                </div>
              </div>
              <div class="item-meta"><strong>${esc(actorName)}</strong> · ${esc(l.description || "—")}</div>
            </div>`;
        }).join("")}</div>`;
      }

      const heroStatus = $("#dashHeroStatus", root);
      if (heroStatus) {
        heroStatus.innerHTML = `
          <span class="live-dot ${dbOk ? "" : "live-dot-bad"}"></span>
          <div>
            <strong>${dbOk ? "API & PostgreSQL en ligne" : "API indisponible"}</strong>
            <small>${d.generated_at ? "Mis à jour à " + new Date(d.generated_at).toLocaleTimeString("fr-FR") : "Temps réel"}</small>
          </div>`;
      }

      const pctBar = (bucket) => {
        if (!bucket || !bucket.total) return "";
        const pct = Math.min(100, Math.round(((bucket.published || 0) / bucket.total) * 100));
        return `<div class="kpi-bar" title="${pct}% publié"><i style="width:${pct}%"></i></div>`;
      };

      const timelineHtml = (d.recent_activity === null || d.recent_activity === undefined)
        ? `<p class="item-meta" style="margin:0">Activité récente non disponible pour votre rôle (permission <code>logs.view</code> requise).</p>`
        : (!Array.isArray(d.recent_activity) || d.recent_activity.length === 0)
          ? `<p class="item-meta" style="margin:0">Aucune activité administrative enregistrée pour l'instant.</p>`
          : `<div class="timeline">${d.recent_activity.map((l) => {
              const isFail = l.result === "failure";
              const actorName = l.actor ? (l.actor.name || l.actor.email) : "Système";
              return `
                <div class="timeline-item">
                  <span class="timeline-dot ${isFail ? "dot-bad" : "dot-ok"}"></span>
                  <div class="timeline-body">
                    <div class="timeline-top">
                      <strong class="mono">${esc(l.action)}</strong>
                      <span class="timeline-time">${l.created_at ? new Date(l.created_at).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—"}</span>
                    </div>
                    <div class="item-meta"><strong>${esc(actorName)}</strong> · ${esc(l.description || "—")}</div>
                  </div>
                </div>`;
            }).join("")}</div>`;

      dashBody.innerHTML = `
        <div class="kpi-grid">
          <a class="kpi-card kpi-accent-brand" href="#/courses?status=published">
            <div class="kpi-top">
              <span class="kpi-lbl">Cours publiés</span>
              <span class="kpi-ico kpi-ico-brand"><svg class="ic" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span>
            </div>
            <span class="kpi-val">${fmtNum(d.courses && d.courses.published)}</span>
            <span class="kpi-sub">${d.courses ? `${d.courses.total} au total · ${d.courses.draft || 0} brouillon(s)` : "Non disponible"}</span>
            ${pctBar(d.courses)}
          </a>
          <a class="kpi-card" href="#/chapters">
            <div class="kpi-top">
              <span class="kpi-lbl">Chapitres</span>
              <span class="kpi-ico"><svg class="ic" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>
            </div>
            <span class="kpi-val">${fmtNum(d.chapters && d.chapters.total)}</span>
            <span class="kpi-sub">${subBreakdown(d.chapters)}</span>
            ${pctBar(d.chapters)}
          </a>
          <a class="kpi-card kpi-accent-ok" href="#/exercises">
            <div class="kpi-top">
              <span class="kpi-lbl">Exercices</span>
              <span class="kpi-ico kpi-ico-ok"><svg class="ic" viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></span>
            </div>
            <span class="kpi-val">${fmtNum(d.exercises && d.exercises.total)}</span>
            <span class="kpi-sub">${subBreakdown(d.exercises)}</span>
            ${pctBar(d.exercises)}
          </a>
          <a class="kpi-card kpi-accent-gold" href="#/quizzes">
            <div class="kpi-top">
              <span class="kpi-lbl">Quiz &amp; QCM</span>
              <span class="kpi-ico kpi-ico-gold"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></span>
            </div>
            <span class="kpi-val">${fmtNum(d.quizzes && d.quizzes.total)}</span>
            <span class="kpi-sub">${subBreakdown(d.quizzes)}</span>
            ${pctBar(d.quizzes)}
          </a>
          <a class="kpi-card" href="#/fiches">
            <div class="kpi-top">
              <span class="kpi-lbl">Fiches &amp; Annales</span>
              <span class="kpi-ico"><svg class="ic" viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="M9 9h6M9 13h6"/></svg></span>
            </div>
            <span class="kpi-val">${fmtNum(d.fiches && d.fiches.total)}</span>
            <span class="kpi-sub">${subBreakdown(d.fiches)}</span>
            ${pctBar(d.fiches)}
          </a>
          <a class="kpi-card" href="#/glossary">
            <div class="kpi-top">
              <span class="kpi-lbl">Glossaire</span>
              <span class="kpi-ico"><svg class="ic" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span>
            </div>
            <span class="kpi-val">${fmtNum(d.glossary && d.glossary.total)}</span>
            <span class="kpi-sub">${subBreakdown(d.glossary)}</span>
            ${pctBar(d.glossary)}
          </a>
          <a class="kpi-card" href="#/media">
            <div class="kpi-top">
              <span class="kpi-lbl">Médias &amp; PDF</span>
              <span class="kpi-ico"><svg class="ic" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg></span>
            </div>
            <span class="kpi-val">${fmtNum(d.media && d.media.total)}</span>
            <span class="kpi-sub">${d.media ? fmtBytes(d.media.total_bytes) + " stockés" : "Non disponible"}</span>
          </a>
          <a class="kpi-card kpi-accent-brand" href="${usersAvailable ? "#/users" : "#/dashboard"}">
            <div class="kpi-top">
              <span class="kpi-lbl">Utilisateurs</span>
              <span class="kpi-ico kpi-ico-brand"><svg class="ic" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg></span>
            </div>
            <span class="kpi-val" style="${usersAvailable ? "" : "font-size:16px;color:var(--muted)"}">${usersVal}</span>
            <span class="kpi-sub">${esc(usersSub)}</span>
          </a>
        </div>

        <div class="dash-grid-2">
          <div class="panel">
            <div class="item-head" style="margin-bottom:14px">
              <div>
                <h2 style="margin:0">Activité récente</h2>
                <span class="item-meta">Journal d'audit temps réel</span>
              </div>
              ${d.recent_activity !== null ? `<a class="btn btn-outline btn-sm" href="#/logs">Tout voir</a>` : ""}
            </div>
            ${timelineHtml}
          </div>

          <div class="stack">
            <div class="panel" style="margin-bottom:0">
              <h2>Infrastructure &amp; API</h2>
              <div class="meta-kv">
                <span>Serveur API</span>
                <strong class="mono" style="font-size:12px;word-break:break-all">${esc(apiBase)}</strong>
              </div>
              <div class="meta-kv">
                <span>Statut base</span>
                <span class="pill ${dbOk ? "pill-ok" : "pill-bad"}">${dbOk ? "Opérationnel" : "Hors-ligne"}</span>
              </div>
              <div class="meta-kv">
                <span>Rôle actif</span>
                <span class="pill pill-brand">${esc((currentUser.roles || [currentUser.role]).join(", "))}</span>
              </div>
            </div>

            <div class="panel" style="margin-bottom:0">
              <h2>Raccourcis studio</h2>
              <div class="quick-links">
                <a class="quick-link" href="#/chapters"><span>Éditer les chapitres</span><span class="mono">→</span></a>
                <a class="quick-link" href="#/media"><span>Bibliothèque PDF &amp; S3</span><span class="mono">→</span></a>
                ${hasPermission("users.manage") ? `<a class="quick-link" href="#/payments"><span>Revenus Mobile Money</span><span class="mono">→</span></a>` : ""}
                <a class="quick-link" href="../index.html" target="_blank" rel="noopener"><span>Ouvrir le site public</span><span class="mono">↗</span></a>
              </div>
            </div>
          </div>
        </div>`;
    };

    const btnRefresh = $("#btnDashRefresh", root);
    if (btnRefresh) btnRefresh.addEventListener("click", loadStats);
    loadStats();
  }

  /* ============================================================
     ÉCRAN 2 : COURS (CRUD complet, aperçu, validation, filtres)
     ============================================================ */
  async function screenCourses(root) {
    const hp = readHashParams();
    let page = Math.max(1, Number(hp.get("page")) || 1);
    let q = hp.get("q") || "";
    let status = hp.get("status") || "";
    let levelCode = hp.get("level") || "";
    let catSlug = hp.get("category") || "";
    let sort = hp.get("sort") || "position";
    let editing = null;
    let levels = [], categories = [];

    root.innerHTML = `
      <div class="page-head">
        <div>
          <span class="eyebrow">Pédagogie</span>
          <h1>Gestion des cours</h1>
          <p>Créez, prévisualisez, publiez, archivez ou supprimez les cours par niveau et catégorie.</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary" id="btnNew" type="button">Nouveau cours</button>
        </div>
      </div>
      <div class="split-layout">
        <div class="panel" id="formPanel">${renderLoading(2)}</div>
        <div>
          <div class="filter-bar">
            <input class="input" id="fSearch" type="search" placeholder="Rechercher un cours..." aria-label="Rechercher un cours" />
            <select class="input" id="fStatus" aria-label="Filtrer par statut">
              <option value="">Tous les statuts</option>
              <option value="published">Publiés</option>
              <option value="draft">Brouillons</option>
              <option value="archived">Archivés</option>
            </select>
            <select class="input" id="fLevel" aria-label="Filtrer par niveau">
              <option value="">Tous les niveaux</option>
            </select>
            <select class="input" id="fCategory" aria-label="Filtrer par catégorie">
              <option value="">Toutes les catégories</option>
            </select>
            <select class="input" id="fSort" aria-label="Trier les cours">
              <option value="position">Ordre d'affichage</option>
              <option value="title">Titre (A-Z)</option>
              <option value="published_at">Date de publication</option>
              <option value="created_at">Plus récents</option>
            </select>
          </div>
          <div id="listBox">${renderLoading(3)}</div>
        </div>
      </div>`;

    // Charger niveaux & catégories depuis le cache partagé loadTaxonomy()
    const tax = await loadTaxonomy();
    if (!root.isConnected) return;
    levels = tax.levels;
    categories = tax.categories;

    const fLevel = $("#fLevel", root);
    const fCategory = $("#fCategory", root);
    if (fLevel) {
      fLevel.innerHTML = `<option value="">Tous les niveaux</option>` + levels.map((l) => `<option value="${esc(l.code)}">${esc(l.short_name)} · ${esc(l.name)}</option>`).join("");
      fLevel.value = levelCode;
    }
    if (fCategory) {
      fCategory.innerHTML = `<option value="">Toutes les catégories</option>` + categories.map((c) => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join("");
      fCategory.value = catSlug;
    }
    $("#fSearch", root).value = q;
    $("#fStatus", root).value = status;
    $("#fSort", root).value = sort;

    const renderCoursePreviewHtml = (course) => {
      const lvlName = course.level ? `${course.level.short_name} · ${course.level.name}` : (levels.find((l) => l.id === course.level_id)?.short_name || "—");
      const catName = course.category ? course.category.name : (categories.find((c) => c.id === course.category_id)?.name || "Sans catégorie");
      const tags = (course.metadata && Array.isArray(course.metadata.tags)) ? course.metadata.tags : [];
      const hours = course.metadata && course.metadata.duration_hours ? `${course.metadata.duration_hours} h` : null;
      const chapters = Array.isArray(course.chapters) ? course.chapters : [];

      return `
        <div class="preview-meta">
          ${statusPill(course.status)}
          <span class="pill pill-brand">${esc(lvlName)}</span>
          <span class="pill">${esc(catName)}</span>
          ${hours ? `<span class="pill">${esc(hours)}</span>` : ""}
          ${course.published_at ? `<span class="pill">Publié le ${new Date(course.published_at).toLocaleDateString("fr-FR")}</span>` : ""}
        </div>
        ${course.summary ? `<p><strong>Résumé :</strong> ${esc(course.summary)}</p>` : ""}
        ${course.description ? `<p>${esc(course.description)}</p>` : ""}
        ${tags.length ? `<div class="preview-meta">${tags.map((t) => `<span class="pill">#${esc(t)}</span>`).join("")}</div>` : ""}
        <div class="preview-prose">${course.content_html || "<p><em>Aucun contenu HTML saisi.</em></p>"}</div>
        ${chapters.length ? `<div style="margin-top:14px"><strong>Chapitres associés (${chapters.length}) :</strong><ol style="margin:6px 0 0;padding-left:20px">${chapters.map((ch) => `<li>${esc(ch.title)} ${statusPill(ch.status || (ch.published ? "published" : "draft"))}</li>`).join("")}</ol></div>` : ""}`;
    };

    const setFieldErrors = (form, errorsMap) => {
      $$(".field-err", form).forEach((el) => { el.textContent = ""; el.hidden = true; });
      $$(".input-invalid", form).forEach((el) => el.classList.remove("input-invalid"));
      Object.entries(errorsMap || {}).forEach(([field, msgs]) => {
        const msg = Array.isArray(msgs) ? msgs[0] : String(msgs);
        const errEl = $(`[data-err="${field}"]`, form);
        const inp = $(`[name="${field}"]`, form);
        if (errEl) { errEl.textContent = msg; errEl.hidden = false; }
        if (inp) inp.classList.add("input-invalid");
      });
    };

    const readFormValues = (form) => {
      const tagsRaw = ($("#iTags", form).value || "").split(",").map((s) => s.trim()).filter(Boolean);
      const hoursVal = Number($("#iHours", form).value);
      const metadata = {};
      if (hoursVal > 0) metadata.duration_hours = hoursVal;
      if (tagsRaw.length) metadata.tags = tagsRaw;

      const payload = {
        title: $("#iTitle", form).value.trim(),
        level_id: $("#iLevelId", form).value,
        category_id: $("#iCategoryId", form).value || null,
        status: $("#iStatus", form).value,
        position: Number($("#iPosition", form).value) || 0,
        summary: $("#iSummary", form).value.trim(),
        description: $("#iDesc", form).value.trim(),
        content_html: $("#iContent", form).value,
        metadata
      };
      const slugVal = $("#iSlug", form).value.trim();
      if (slugVal) payload.slug = slugVal;
      return payload;
    };

    const validateClient = (payload) => {
      const errs = {};
      if (!payload.title || payload.title.length < 3) errs.title = "Le titre doit contenir au moins 3 caractères.";
      if (!payload.level_id) errs.level_id = "Veuillez sélectionner un niveau d'étude.";
      if (payload.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(payload.slug)) {
        errs.slug = "Le slug ne doit contenir que des minuscules, chiffres et tirets.";
      }
      return errs;
    };

    const drawForm = () => {
      const panel = $("#formPanel", root);
      if (!panel) return;
      const c = editing;
      const curTags = (c && c.metadata && Array.isArray(c.metadata.tags)) ? c.metadata.tags.join(", ") : "";
      const curHours = (c && c.metadata && c.metadata.duration_hours) ? c.metadata.duration_hours : "";

      panel.innerHTML = `
        <h2>${c ? "Modifier le cours" : "Créer un cours"}</h2>
        <form id="crudForm" class="stack" novalidate>
          <div class="field">
            <label for="iTitle">Titre du cours *</label>
            <input class="input" id="iTitle" name="title" required value="${esc(c ? c.title : "")}" placeholder="Ex : Comptabilité Générale I" />
            <span class="field-err" data-err="title" hidden></span>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="iSlug">Slug (auto si vide)</label>
              <input class="input mono" id="iSlug" name="slug" value="${esc(c ? c.slug : "")}" placeholder="comptabilite-generale-1" />
              <span class="field-err" data-err="slug" hidden></span>
            </div>
            <div class="field">
              <label for="iPosition">Ordre</label>
              <input class="input" id="iPosition" name="position" type="number" min="0" value="${c ? c.position : 0}" />
            </div>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="iLevelId">Niveau *</label>
              <select class="input" id="iLevelId" name="level_id" required>
                <option value="">Choisir un niveau...</option>
                ${levels.map((l) => `<option value="${esc(l.id)}" ${c && c.level_id === l.id ? "selected" : ""}>${esc(l.short_name)} · ${esc(l.name)}</option>`).join("")}
              </select>
              <span class="field-err" data-err="level_id" hidden></span>
            </div>
            <div class="field">
              <label for="iCategoryId">Catégorie</label>
              <select class="input" id="iCategoryId" name="category_id">
                <option value="">Sans catégorie</option>
                ${categories.map((cat) => `<option value="${esc(cat.id)}" ${c && c.category_id === cat.id ? "selected" : ""}>${esc(cat.name)}</option>`).join("")}
              </select>
              <span class="field-err" data-err="category_id" hidden></span>
            </div>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="iStatus">Statut</label>
              <select class="input" id="iStatus" name="status">
                <option value="draft" ${!c || c.status === "draft" ? "selected" : ""}>Brouillon</option>
                <option value="published" ${c && c.status === "published" ? "selected" : ""}>Publié</option>
                <option value="archived" ${c && c.status === "archived" ? "selected" : ""}>Archivé</option>
              </select>
            </div>
            <div class="field">
              <label for="iHours">Durée estimée (heures)</label>
              <input class="input" id="iHours" type="number" min="1" max="500" value="${esc(curHours)}" placeholder="Ex : 24" />
            </div>
          </div>
          <div class="field">
            <label for="iTags">Mots-clés (séparés par des virgules)</label>
            <input class="input" id="iTags" value="${esc(curTags)}" placeholder="syscohada, bilan, tva" />
          </div>
          <div class="field">
            <label for="iSummary">Résumé court</label>
            <input class="input" id="iSummary" name="summary" value="${esc(c ? c.summary : "")}" placeholder="Résumé affiché dans les cartes" />
          </div>
          <div class="field">
            <label for="iDesc">Description</label>
            <textarea class="input" id="iDesc" name="description" rows="2">${esc(c ? c.description : "")}</textarea>
          </div>
          <div class="field">
            <label for="iContent">Contenu HTML</label>
            <textarea class="input" id="iContent" name="content_html" data-rich="1" rows="4" placeholder="<h3>Objectifs</h3><p>...</p>">${esc(c ? c.content_html : "")}</textarea>
          </div>
          <div class="page-actions">
            <button class="btn btn-primary" id="btnCourseSubmit" type="submit">${c ? "Enregistrer" : "Créer le cours"}</button>
            <button class="btn btn-outline" type="button" id="btnFormPreview">Aperçu</button>
            ${c ? `<button class="btn btn-ghost" type="button" id="btnCancel">Annuler</button>` : ""}
          </div>
        </form>`;

      const form = $("#crudForm", panel);
      initRichEditors(form);
      $("#btnFormPreview", panel).addEventListener("click", () => {
        const vals = readFormValues(form);
        openPreview("Aperçu du formulaire", vals.title || "Nouveau cours", renderCoursePreviewHtml(vals));
      });

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = readFormValues(form);
        const clientErrs = validateClient(payload);
        if (Object.keys(clientErrs).length) {
          setFieldErrors(form, clientErrs);
          toast("Veuillez corriger les champs signalés.", "err");
          return;
        }
        setFieldErrors(form, {});

        const submitBtn = $("#btnCourseSubmit", form);
        submitBtn.disabled = true;
        const res = c
          ? await apiRequest(`/admin/courses/${c.id}`, { method: "PATCH", body: payload })
          : await apiRequest("/admin/courses", { method: "POST", body: payload });
        submitBtn.disabled = false;

        if (!res.ok) {
          if (res.error && res.error.details) setFieldErrors(form, res.error.details);
          toast(res.message, "err");
          return;
        }
        toast(c ? "Cours mis à jour." : "Cours créé avec succès.", "ok");
        editing = null;
        drawForm();
        load();
      });

      const cancel = $("#btnCancel", panel);
      if (cancel) cancel.addEventListener("click", () => { editing = null; drawForm(); });
    };

    const load = async () => {
      const box = $("#listBox", root);
      if (!box) return;
      box.innerHTML = renderLoading(3);
      writeHashParams("courses", { q, status, level: levelCode, category: catSlug, sort, page }, { sort: "position", page: 1 });
      const params = new URLSearchParams({ page: String(page), per_page: "10", sort });
      if (q) params.set("q", q);
      if (status) params.set("status", status);
      if (levelCode) params.set("level", levelCode);
      if (catSlug) params.set("category", catSlug);

      const res = await apiRequest(`/admin/courses?${params.toString()}`);
      if (!box.isConnected) return;
      if (!res.ok) {
        box.innerHTML = renderError(res.message);
        const retry = $("#btnRetry", box); if (retry) retry.addEventListener("click", load);
        return;
      }
      const rows = res.data || [];
      if (!rows.length) {
        box.innerHTML = renderEmpty("Aucun cours trouvé", "Modifiez vos filtres ou créez un nouveau cours.");
        return;
      }
      box.innerHTML = `<div class="item-list">${rows.map((it) => `
        <div class="item-card">
          <div class="item-head">
            <strong>${esc(it.title)}</strong>
            ${statusPill(it.status)}
          </div>
          <div class="item-meta">
            ${it.level ? esc(it.level.short_name) + " · " : ""}${it.category ? esc(it.category.name) + " · " : ""}${it.chapters_count ?? 0} ch. · <span class="mono">${esc(it.slug)}</span>
          </div>
          <div class="item-actions">
            <button class="btn btn-outline btn-sm" data-preview="${it.id}">Aperçu</button>
            <button class="btn btn-outline btn-sm" data-edit="${it.id}">Modifier</button>
            ${it.status !== "published"
              ? `<button class="btn btn-outline btn-sm" data-status="${it.id}" data-next="published">Publier</button>`
              : `<button class="btn btn-outline btn-sm" data-status="${it.id}" data-next="draft">Dépublier</button>`}
            ${it.status !== "archived"
              ? `<button class="btn btn-ghost btn-sm" data-archive="${it.id}">Archiver</button>`
              : ""}
            <button class="btn btn-ghost btn-sm" style="color:var(--bad)" data-del="${it.id}">Supprimer</button>
          </div>
        </div>`).join("")}</div>${renderPager(res.meta)}`;

      $$("[data-preview]", box).forEach((b) => b.addEventListener("click", async () => {
        const detail = await apiRequest(`/admin/courses/${b.dataset.preview}`);
        if (!detail.ok || !detail.data) { toast(detail.message || "Aperçu indisponible.", "err"); return; }
        openPreview("Aperçu du cours", detail.data.title, renderCoursePreviewHtml(detail.data));
      }));

      $$("[data-edit]", box).forEach((b) => b.addEventListener("click", () => {
        editing = rows.find((x) => x.id === b.dataset.edit);
        drawForm();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }));

      $$("[data-status]", box).forEach((b) => b.addEventListener("click", async () => {
        const nextSt = b.dataset.next;
        const r = await apiRequest(`/admin/courses/${b.dataset.status}`, { method: "PATCH", body: { status: nextSt } });
        toast(r.ok ? (nextSt === "published" ? "Cours publié." : "Cours passé en brouillon.") : r.message, r.ok ? "ok" : "err");
        if (r.ok) load();
      }));

      $$("[data-archive]", box).forEach((b) => b.addEventListener("click", async () => {
        if (!await confirmAction("Archiver ce cours ?", "Le cours passera en statut archivé et ne sera plus visible en public.", "Archiver")) return;
        const r = await apiRequest(`/admin/courses/${b.dataset.archive}`, { method: "PATCH", body: { status: "archived" } });
        toast(r.ok ? "Cours archivé." : r.message, r.ok ? "ok" : "err");
        if (r.ok) load();
      }));

      $$("[data-del]", box).forEach((b) => b.addEventListener("click", async () => {
        if (!await confirmAction("Supprimer ce cours ?", "Le cours sera archivé et retiré de la liste active.")) return;
        let del = await apiRequest(`/admin/courses/${b.dataset.del}`, { method: "DELETE" });
        if (!del.ok && del.status === 409) {
          if (await confirmAction("Cours contenant des chapitres", del.message, "Forcer la suppression")) {
            del = await apiRequest(`/admin/courses/${b.dataset.del}?force=1`, { method: "DELETE" });
          } else return;
        }
        toast(del.ok ? "Cours supprimé." : del.message, del.ok ? "ok" : "err");
        if (del.ok) load();
      }));

      $$("[data-page]", box).forEach((b) => b.addEventListener("click", () => { page = Number(b.dataset.page); load(); }));
    };

    const debouncedLoadCourses = debounce(() => { page = 1; load(); }, 280);
    $("#btnNew", root).addEventListener("click", () => { editing = null; drawForm(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    $("#fSearch", root).addEventListener("input", (e) => { q = e.target.value.trim(); debouncedLoadCourses(); });
    $("#fStatus", root).addEventListener("change", (e) => { status = e.target.value; page = 1; load(); });
    if (fLevel) fLevel.addEventListener("change", (e) => { levelCode = e.target.value; page = 1; load(); });
    if (fCategory) fCategory.addEventListener("change", (e) => { catSlug = e.target.value; page = 1; load(); });
    $("#fSort", root).addEventListener("change", (e) => { sort = e.target.value; page = 1; load(); });

    drawForm();
    load();
  }

  /* ============================================================
     ÉCRAN 3 : CHAPITRES
     ============================================================ */
  function screenChapters(root) {
    const hp = readHashParams();
    let page = Math.max(1, Number(hp.get("page")) || 1);
    let q = hp.get("q") || "";
    let levelId = hp.get("level") || "l1";
    let editing = null;
    root.innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Pédagogie</span><h1>Chapitres</h1></div>
        <div class="page-actions"><button class="btn btn-primary" id="btnNew" type="button">Nouveau chapitre</button></div>
      </div>
      <div class="split-layout">
        <div class="panel" id="formPanel"></div>
        <div>
          <div class="filter-bar">
            <input class="input" id="fSearch" type="search" placeholder="Rechercher un chapitre..." />
            <select class="input" id="fLevel">
              <option value="l1">1re année (L1)</option>
              <option value="l2">2e année (L2)</option>
              <option value="l3">3e année (L3)</option>
            </select>
          </div>
          <div id="listBox"></div>
        </div>
      </div>`;

    const drawForm = () => {
      const c = editing;
      $("#formPanel", root).innerHTML = `
        <h2>${c ? "Modifier le chapitre" : "Créer un chapitre"}</h2>
        <form id="crudForm" class="stack">
          <div class="field"><label for="iTitle">Titre</label><input class="input" id="iTitle" required value="${esc(c ? c.title : "")}" placeholder="Ex : Le Bilan SYSCOHADA" /></div>
          <div class="form-row">
            <div class="field"><label for="iLevel">Niveau</label>
              <select class="input" id="iLevel">
                <option value="l1" ${(c ? c.level_id : levelId) === "l1" ? "selected" : ""}>1re année</option>
                <option value="l2" ${(c ? c.level_id : levelId) === "l2" ? "selected" : ""}>2e année</option>
                <option value="l3" ${(c ? c.level_id : levelId) === "l3" ? "selected" : ""}>3e année</option>
              </select>
            </div>
            <div class="field"><label for="iPos">Ordre</label><input class="input" id="iPos" type="number" min="0" value="${c ? c.position : 0}" /></div>
          </div>
          <div class="field"><label for="iSummary">Résumé</label><input class="input" id="iSummary" value="${esc(c ? c.summary : "")}" /></div>
          <div class="field"><label for="iContent">Contenu HTML</label><textarea class="input" id="iContent" data-rich="1">${esc(c ? c.content_html : "")}</textarea></div>
          <label class="check-label"><input type="checkbox" id="iPub" ${!c || c.published ? "checked" : ""} /> Publié</label>
          <div class="page-actions">
            <button class="btn btn-primary" type="submit">${c ? "Enregistrer" : "Créer"}</button>
            ${c ? `<button class="btn btn-outline" type="button" id="btnCancel">Annuler</button>` : ""}
          </div>
        </form>`;
      initRichEditors($("#formPanel", root));
      $("#crudForm", root).addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
          level_id: $("#iLevel", root).value,
          title: $("#iTitle", root).value,
          position: Number($("#iPos", root).value) || 0,
          summary: $("#iSummary", root).value,
          content_html: $("#iContent", root).value,
          published: $("#iPub", root).checked
        };
        const res = c
          ? await apiRequest(`/admin/chapters/${c.id}`, { method: "PATCH", body: payload })
          : await apiRequest("/admin/chapters", { method: "POST", body: payload });
        if (!res.ok) { toast(res.message, "err"); return; }
        toast(c ? "Chapitre mis à jour." : "Chapitre créé.", "ok");
        editing = null; drawForm(); load();
      });
      const cancel = $("#btnCancel", root);
      if (cancel) cancel.addEventListener("click", () => { editing = null; drawForm(); });
    };

    const load = async () => {
      const box = $("#listBox", root);
      if (!box) return;
      box.innerHTML = renderLoading(3);
      writeHashParams("chapters", { q, level: levelId, page }, { level: "l1", page: 1 });
      const params = new URLSearchParams({ level_id: levelId, page: String(page), per_page: "10" });
      if (q) params.set("q", q);
      const res = await apiRequest(`/admin/chapters?${params.toString()}`);
      if (!box.isConnected) return;
      if (!res.ok) { box.innerHTML = renderError(res.message); const r = $("#btnRetry", box); if (r) r.addEventListener("click", load); return; }
      const rows = res.data || [];
      if (!rows.length) { box.innerHTML = renderEmpty("Aucun chapitre", "Ajoutez un chapitre pour ce niveau."); return; }
      box.innerHTML = `<div class="item-list">${rows.map((it) => `
        <div class="item-card">
          <div class="item-head"><strong>${esc(it.title)}</strong>${statusPill(it.status || (it.published ? "published" : "draft"))}</div>
          <div class="item-meta">Ordre : ${it.position} · Slug : ${esc(it.slug)} · ${it.minutes} min</div>
          <div class="item-actions">
            <button class="btn btn-outline btn-sm" data-edit="${it.id}">Modifier</button>
            <button class="btn btn-ghost btn-sm" style="color:var(--bad)" data-del="${it.id}">Supprimer</button>
          </div>
        </div>`).join("")}</div>${renderPager(res.meta)}`;

      $$("[data-edit]", box).forEach((b) => b.addEventListener("click", () => { editing = rows.find((x) => x.id === b.dataset.edit); drawForm(); window.scrollTo({ top: 0, behavior: "smooth" }); }));
      $$("[data-del]", box).forEach((b) => b.addEventListener("click", async () => {
        if (!await confirmAction("Supprimer ce chapitre ?", "Le chapitre sera archivé.")) return;
        const del = await apiRequest(`/admin/chapters/${b.dataset.del}`, { method: "DELETE" });
        toast(del.ok ? "Chapitre supprimé." : del.message, del.ok ? "ok" : "err");
        if (del.ok) load();
      }));
      $$("[data-page]", box).forEach((b) => b.addEventListener("click", () => { page = Number(b.dataset.page); load(); }));
    };

    $("#fSearch", root).value = q;
    $("#fLevel", root).value = levelId;
    const debouncedLoadChapters = debounce(() => { page = 1; load(); }, 280);
    $("#btnNew", root).addEventListener("click", () => { editing = null; drawForm(); });
    $("#fSearch", root).addEventListener("input", (e) => { q = e.target.value.trim(); debouncedLoadChapters(); });
    $("#fLevel", root).addEventListener("change", (e) => { levelId = e.target.value; page = 1; drawForm(); load(); });
    drawForm(); load();
  }

  /* ============================================================
     ÉCRAN 4 : EXERCICES (CRUD complet, sections pliables, aperçu)
     ============================================================ */
  async function screenExercises(root) {
    const hp = readHashParams();
    let page = Math.max(1, Number(hp.get("page")) || 1);
    let q = hp.get("q") || "";
    let levelId = hp.get("level") || "l1";
    let catSlug = hp.get("category") || "";
    let typeFilter = hp.get("type") || "";
    let statusFilter = hp.get("status") || "";
    let editing = null;
    root.innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Pédagogie</span><h1>Exercices</h1><p>Gérez les énoncés, corrections privées/publiques et statuts.</p></div>
        <div class="page-actions"><button class="btn btn-primary" id="btnNew" type="button">Nouvel exercice</button></div>
      </div>
      <div class="split-layout">
        <div class="panel" id="formPanel">${renderLoading(2)}</div>
        <div>
          <div class="filter-bar">
            <input class="input" id="fSearch" type="search" placeholder="Rechercher un exercice..." />
            <select class="input" id="fLevel">
              <option value="l1">1re année (L1)</option>
              <option value="l2">2e année (L2)</option>
              <option value="l3">3e année (L3)</option>
            </select>
            <select class="input" id="fCategory"><option value="">Toutes catégories</option></select>
            <select class="input" id="fType">
              <option value="">Tous les types</option>
              <option value="journal">Journal</option>
              <option value="facture">Facture</option>
              <option value="compte">Compte</option>
              <option value="bilan">Bilan</option>
            </select>
            <select class="input" id="fStatus">
              <option value="">Tous statuts</option>
              <option value="published">Publiés</option>
              <option value="draft">Brouillons</option>
              <option value="archived">Archivés</option>
            </select>
          </div>
          <div id="listBox">${renderLoading(3)}</div>
        </div>
      </div>`;

    const { categories } = await loadTaxonomy();
    if (!root.isConnected) return;
    const fCat = $("#fCategory", root);
    if (fCat) {
      fCat.innerHTML = `<option value="">Toutes catégories</option>` + categories.map((c) => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join("");
      fCat.value = catSlug;
    }
    $("#fSearch", root).value = q;
    $("#fLevel", root).value = levelId;
    $("#fType", root).value = typeFilter;
    $("#fStatus", root).value = statusFilter;

    const drawForm = () => {
      const panel = $("#formPanel", root);
      if (!panel) return;
      const ex = editing;
      const sec1 = `
        <div class="field">
          <label for="iTitle">Titre de l'exercice *</label>
          <input class="input" id="iTitle" name="title" required value="${esc(ex ? ex.title : "")}" placeholder="Ex : Facture avec remise et escompte" />
          <span class="field-err" data-err="title" hidden></span>
        </div>
        <div class="form-row">
          <div class="field"><label for="iType">Type *</label>
            <select class="input" id="iType" name="type">
              ${["journal", "bilan", "compte", "facture"].map((t) => `<option value="${t}" ${ex && ex.type === t ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label for="iDiff">Difficulté</label><input class="input" id="iDiff" name="difficulty" value="${esc(ex ? ex.difficulty : "Intermédiaire")}" /></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="iCat">Catégorie</label>
            <select class="input" id="iCat" name="category_id">
              <option value="">Sans catégorie</option>
              ${categories.map((c) => `<option value="${esc(c.id)}" ${ex && ex.category_id === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label for="iPos">Ordre</label><input class="input" id="iPos" type="number" min="0" value="${ex ? ex.position : 0}" /></div>
        </div>`;

      const sec2 = `
        <div class="field"><label for="iStmt">Énoncé (HTML ou texte)</label><textarea class="input" id="iStmt" name="statement_html" data-rich="1" rows="4">${esc(ex ? ex.statement_html : "")}</textarea></div>
        <div class="field"><label for="iCorr">Correction pédagogique</label><textarea class="input" id="iCorr" name="correction_html" data-rich="1" rows="4">${esc(ex ? ex.correction_html : "")}</textarea></div>
        <label class="check-label"><input type="checkbox" id="iCorrPub" ${ex && ex.correction_public ? "checked" : ""} /> Rendre la correction visible côté public</label>`;

      const sec3 = `
        <div class="field"><label for="iStatus">Statut de publication</label>
          <select class="input" id="iStatus" name="status">
            <option value="draft" ${!ex || ex.status === "draft" ? "selected" : ""}>Brouillon</option>
            <option value="published" ${ex && ex.status === "published" ? "selected" : ""}>Publié</option>
            <option value="archived" ${ex && ex.status === "archived" ? "selected" : ""}>Archivé</option>
          </select>
        </div>`;

      panel.innerHTML = `
        <h2>${ex ? "Modifier l'exercice" : "Créer un exercice"}</h2>
        <form id="crudForm" class="stack" novalidate>
          ${formSection("1. Informations générales", "Requis", sec1, true)}
          ${formSection("2. Énoncé & Correction", ex && ex.correction_public ? "Correction publique" : "Correction privée", sec2, true)}
          ${formSection("3. Statut & Publication", "", sec3, false)}
          <div class="page-actions sticky-actions">
            <button class="btn btn-primary" id="btnExSubmit" type="submit">${ex ? "Enregistrer" : "Créer l'exercice"}</button>
            ${ex ? `<button class="btn btn-ghost" type="button" id="btnCancel">Annuler</button>` : ""}
          </div>
        </form>`;

      const form = $("#crudForm", panel);
      initRichEditors(form);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = $("#iTitle", form).value.trim();
        if (title.length < 3) {
          setFormErrors(form, { title: "Le titre doit contenir au moins 3 caractères." });
          toast("Veuillez corriger les champs signalés.", "err");
          return;
        }
        setFormErrors(form, {});
        const payload = {
          level_id: levelId,
          category_id: $("#iCat", form).value || null,
          title,
          type: $("#iType", form).value,
          difficulty: $("#iDiff", form).value.trim() || "Intermédiaire",
          position: Number($("#iPos", form).value) || 0,
          statement_html: $("#iStmt", form).value,
          correction_html: $("#iCorr", form).value,
          correction_public: $("#iCorrPub", form).checked,
          status: $("#iStatus", form).value
        };
        const btn = $("#btnExSubmit", form);
        btn.disabled = true;
        const res = ex
          ? await apiRequest(`/admin/exercises/${ex.id}`, { method: "PATCH", body: payload })
          : await apiRequest("/admin/exercises", { method: "POST", body: payload });
        btn.disabled = false;
        if (!res.ok) {
          if (res.error && res.error.details) setFormErrors(form, res.error.details);
          toast(res.message, "err");
          return;
        }
        toast(ex ? "Exercice mis à jour." : "Exercice créé.", "ok");
        editing = null; drawForm(); load();
      });
      const cancel = $("#btnCancel", panel);
      if (cancel) cancel.addEventListener("click", () => { editing = null; drawForm(); });
    };

    const load = async () => {
      const box = $("#listBox", root);
      if (!box) return;
      box.innerHTML = renderLoading(3);
      writeHashParams("exercises", { q, level: levelId, category: catSlug, type: typeFilter, status: statusFilter, page }, { level: "l1", page: 1 });
      const params = new URLSearchParams({ level_id: levelId, page: String(page), per_page: "10" });
      if (q) params.set("q", q);
      if (catSlug) params.set("category", catSlug);
      if (typeFilter) params.set("type", typeFilter);
      if (statusFilter) params.set("status", statusFilter);

      const res = await apiRequest(`/admin/exercises?${params.toString()}`);
      if (!box.isConnected) return;
      if (!res.ok) { box.innerHTML = renderError(res.message); const r = $("#btnRetry", box); if (r) r.addEventListener("click", load); return; }
      const rows = res.data || [];
      if (!rows.length) { box.innerHTML = renderEmpty("Aucun exercice", "Créez votre premier exercice."); return; }
      box.innerHTML = `<div class="item-list">${rows.map((it) => `
        <div class="item-card">
          <div class="item-head"><strong>${esc(it.title)}</strong>${statusPill(it.status)}</div>
          <div class="item-meta">${esc(it.type)} · ${esc(it.difficulty)}${it.category ? " · " + esc(it.category.name) : ""} · Correction : ${it.correction_public ? "Publique" : "Privée"}</div>
          <div class="item-actions">
            <button class="btn btn-outline btn-sm" data-preview="${it.id}">Aperçu</button>
            <button class="btn btn-outline btn-sm" data-edit="${it.id}">Modifier</button>
            ${it.status !== "published"
              ? `<button class="btn btn-outline btn-sm" data-pub="${it.id}">Publier</button>`
              : `<button class="btn btn-outline btn-sm" data-unpub="${it.id}">Dépublier</button>`}
            <button class="btn btn-ghost btn-sm" style="color:var(--bad)" data-del="${it.id}">Supprimer</button>
          </div>
        </div>`).join("")}</div>${renderPager(res.meta)}`;

      $$("[data-preview]", box).forEach((b) => b.addEventListener("click", () => {
        const it = rows.find((x) => x.id === b.dataset.preview);
        if (!it) return;
        openPreview("Aperçu de l'exercice", it.title, `
          <div class="preview-meta">${statusPill(it.status)}<span class="pill pill-brand">${esc(it.type)}</span><span class="pill">${esc(it.difficulty)}</span><span class="pill ${it.correction_public ? "pill-ok" : "pill-warn"}">${it.correction_public ? "Correction publique" : "Correction privée"}</span></div>
          <strong>Énoncé</strong>
          <div class="preview-prose">${it.statement_html || "<p><em>Aucun énoncé.</em></p>"}</div>
          <strong style="display:block;margin-top:12px">Correction</strong>
          <div class="preview-prose">${it.correction_html || "<p><em>Aucune correction.</em></p>"}</div>`);
      }));
      $$("[data-edit]", box).forEach((b) => b.addEventListener("click", () => { editing = rows.find((x) => x.id === b.dataset.edit); drawForm(); window.scrollTo({ top: 0, behavior: "smooth" }); }));
      $$("[data-pub]", box).forEach((b) => b.addEventListener("click", async () => {
        const r = await apiRequest(`/admin/exercises/${b.dataset.pub}/publish`, { method: "POST" });
        toast(r.ok ? "Exercice publié." : r.message, r.ok ? "ok" : "err");
        if (r.ok) load();
      }));
      $$("[data-unpub]", box).forEach((b) => b.addEventListener("click", async () => {
        const r = await apiRequest(`/admin/exercises/${b.dataset.unpub}`, { method: "PATCH", body: { status: "draft" } });
        toast(r.ok ? "Exercice passé en brouillon." : r.message, r.ok ? "ok" : "err");
        if (r.ok) load();
      }));
      $$("[data-del]", box).forEach((b) => b.addEventListener("click", async () => {
        if (!await confirmAction("Supprimer cet exercice ?", "L'exercice sera archivé.")) return;
        const del = await apiRequest(`/admin/exercises/${b.dataset.del}`, { method: "DELETE" });
        toast(del.ok ? "Exercice archivé." : del.message, del.ok ? "ok" : "err");
        if (del.ok) load();
      }));
      $$("[data-page]", box).forEach((b) => b.addEventListener("click", () => { page = Number(b.dataset.page); load(); }));
    };

    const debouncedLoadEx = debounce(() => { page = 1; load(); }, 280);
    $("#btnNew", root).addEventListener("click", () => { editing = null; drawForm(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    $("#fSearch", root).addEventListener("input", (e) => { q = e.target.value.trim(); debouncedLoadEx(); });
    $("#fLevel", root).addEventListener("change", (e) => { levelId = e.target.value; page = 1; load(); });
    if (fCat) fCat.addEventListener("change", (e) => { catSlug = e.target.value; page = 1; load(); });
    $("#fType", root).addEventListener("change", (e) => { typeFilter = e.target.value; page = 1; load(); });
    $("#fStatus", root).addEventListener("change", (e) => { statusFilter = e.target.value; page = 1; load(); });
    drawForm(); load();
  }

  /* ============================================================
     ÉCRAN 5 : QUIZ + GESTION QUESTIONS, RÉPONSES & RÉORGANISATION
     ============================================================ */
  function screenQuizzes(root) {
    const hp = readHashParams();
    let page = Math.max(1, Number(hp.get("page")) || 1);
    let q = hp.get("q") || "";
    let statusFilter = hp.get("status") || "";
    let editingQuiz = null;
    let activeQuizId = null;

    const renderQuizListScreen = () => {
      root.innerHTML = `
        <div class="page-head">
          <div><span class="eyebrow">Évaluation</span><h1>Quiz & Questions</h1><p>Créez vos quiz, ajoutez questions/réponses et réorganisez l'ordre.</p></div>
          <div class="page-actions"><button class="btn btn-primary" id="btnNew" type="button">Nouveau quiz</button></div>
        </div>
        <div class="split-layout">
          <div class="panel" id="formPanel"></div>
          <div>
            <div class="filter-bar">
              <input class="input" id="fSearch" type="search" placeholder="Rechercher un quiz..." value="${esc(q)}" />
              <select class="input" id="fStatus">
                <option value="" ${statusFilter === "" ? "selected" : ""}>Tous les statuts</option>
                <option value="published" ${statusFilter === "published" ? "selected" : ""}>Publiés</option>
                <option value="draft" ${statusFilter === "draft" ? "selected" : ""}>Brouillons</option>
                <option value="archived" ${statusFilter === "archived" ? "selected" : ""}>Archivés</option>
              </select>
            </div>
            <div id="listBox"></div>
          </div>
        </div>`;

      const drawForm = () => {
        const qz = editingQuiz;
        const panel = $("#formPanel", root);
        if (!panel) return;
        panel.innerHTML = `
          <h2>${qz ? "Modifier le quiz" : "Créer un quiz"}</h2>
          <form id="crudForm" class="stack" novalidate>
            <div class="field">
              <label for="iTitle">Titre du quiz *</label>
              <input class="input" id="iTitle" name="title" required value="${esc(qz ? qz.title : "")}" placeholder="Ex : Quiz TVA & Facturation" />
              <span class="field-err" data-err="title" hidden></span>
            </div>
            <div class="form-row">
              <div class="field"><label for="iDur">Durée (min)</label><input class="input" id="iDur" name="duration_minutes" type="number" min="1" value="${qz ? qz.duration_minutes : 20}" /></div>
              <div class="field"><label for="iPass">Seuil réussite (%)</label><input class="input" id="iPass" name="passing_score" type="number" min="0" max="100" value="${qz ? qz.passing_score : 60}" /></div>
            </div>
            <div class="field"><label for="iDesc">Description</label><textarea class="input" id="iDesc" name="description">${esc(qz ? qz.description : "")}</textarea></div>
            <div class="page-actions">
              <button class="btn btn-primary" id="btnQuizSubmit" type="submit">${qz ? "Enregistrer" : "Créer le quiz"}</button>
              ${qz ? `<button class="btn btn-ghost" type="button" id="btnCancel">Annuler</button>` : ""}
            </div>
          </form>`;

        const form = $("#crudForm", panel);
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const title = $("#iTitle", form).value.trim();
          if (title.length < 3) {
            setFormErrors(form, { title: "Le titre doit contenir au moins 3 caractères." });
            return;
          }
          setFormErrors(form, {});
          const payload = {
            title,
            duration_minutes: Number($("#iDur", form).value) || 20,
            passing_score: Number($("#iPass", form).value) || 60,
            description: $("#iDesc", form).value.trim()
          };
          const btn = $("#btnQuizSubmit", form);
          btn.disabled = true;
          const res = qz
            ? await apiRequest(`/admin/quizzes/${qz.id}`, { method: "PATCH", body: payload })
            : await apiRequest("/admin/quizzes", { method: "POST", body: payload });
          btn.disabled = false;
          if (!res.ok) {
            if (res.error && res.error.details) setFormErrors(form, res.error.details);
            toast(res.message, "err");
            return;
          }
          toast(qz ? "Quiz mis à jour." : "Quiz créé.", "ok");
          editingQuiz = null; drawForm(); load();
        });
        const cancel = $("#btnCancel", panel);
        if (cancel) cancel.addEventListener("click", () => { editingQuiz = null; drawForm(); });
      };

      const load = async () => {
        const box = $("#listBox", root);
        if (!box) return;
        box.innerHTML = renderLoading(3);
        writeHashParams("quizzes", { q, status: statusFilter, page }, { page: 1 });
        const params = new URLSearchParams({ page: String(page), per_page: "10" });
        if (q) params.set("q", q);
        if (statusFilter) params.set("status", statusFilter);
        const res = await apiRequest(`/admin/quizzes?${params.toString()}`);
        if (!box.isConnected) return;
        if (!res.ok) { box.innerHTML = renderError(res.message); const r = $("#btnRetry", box); if (r) r.addEventListener("click", load); return; }
        const rows = res.data || [];
        if (!rows.length) { box.innerHTML = renderEmpty("Aucun quiz", "Créez un quiz puis ajoutez vos questions."); return; }
        box.innerHTML = `<div class="item-list">${rows.map((it) => `
          <div class="item-card">
            <div class="item-head"><strong>${esc(it.title)}</strong>${statusPill(it.status)}</div>
            <div class="item-meta">${it.questions_count ?? 0} question(s) · ${it.duration_minutes} min · Seuil ${it.passing_score} %</div>
            <div class="item-actions">
              <button class="btn btn-primary btn-sm" data-manage="${it.id}">Questions (${it.questions_count ?? 0})</button>
              <button class="btn btn-outline btn-sm" data-edit="${it.id}">Modifier</button>
              <button class="btn btn-outline btn-sm" data-pub="${it.id}" data-ispub="${it.status === "published" ? "1" : "0"}">${it.status === "published" ? "Dépublier" : "Publier"}</button>
              <button class="btn btn-ghost btn-sm" style="color:var(--bad)" data-del="${it.id}">Supprimer</button>
            </div>
          </div>`).join("")}</div>${renderPager(res.meta)}`;

        $$("[data-manage]", box).forEach((b) => b.addEventListener("click", () => {
          activeQuizId = b.dataset.manage;
          renderQuestionsManager(activeQuizId);
        }));
        $$("[data-edit]", box).forEach((b) => b.addEventListener("click", () => { editingQuiz = rows.find((x) => x.id === b.dataset.edit); drawForm(); window.scrollTo({ top: 0, behavior: "smooth" }); }));
        $$("[data-pub]", box).forEach((b) => b.addEventListener("click", async () => {
          const nextPub = b.dataset.ispub !== "1";
          const r = await apiRequest(`/admin/quizzes/${b.dataset.pub}/publish`, { method: "POST", body: { published: nextPub } });
          toast(r.ok ? (nextPub ? "Quiz publié." : "Quiz dépublié.") : r.message, r.ok ? "ok" : "err");
          if (r.ok) load();
        }));
        $$("[data-del]", box).forEach((b) => b.addEventListener("click", async () => {
          if (!await confirmAction("Supprimer ce quiz ?", "Le quiz sera archivé.")) return;
          const del = await apiRequest(`/admin/quizzes/${b.dataset.del}`, { method: "DELETE" });
          toast(del.ok ? "Quiz archivé." : del.message, del.ok ? "ok" : "err");
          if (del.ok) load();
        }));
        $$("[data-page]", box).forEach((b) => b.addEventListener("click", () => { page = Number(b.dataset.page); load(); }));
      };

      const debouncedLoadQuizzes = debounce(() => { page = 1; load(); }, 280);
      $("#btnNew", root).addEventListener("click", () => { editingQuiz = null; drawForm(); });
      $("#fSearch", root).addEventListener("input", (e) => { q = e.target.value.trim(); debouncedLoadQuizzes(); });
      $("#fStatus", root).addEventListener("change", (e) => { statusFilter = e.target.value; page = 1; load(); });
      drawForm(); load();
    };

    /* Sous-écran mobile-first : Questions, Réponses & Réorganisation */
    const renderQuestionsManager = async (quizId) => {
      let quizData = null;
      let editingQuestion = null;
      let draftAnswers = [
        { label: "", is_correct: true },
        { label: "", is_correct: false }
      ];

      root.innerHTML = `
        <div class="page-head">
          <div>
            <span class="eyebrow">Quiz · Questions & Réponses</span>
            <h1 id="qmTitle">Chargement du quiz...</h1>
            <p id="qmMeta"></p>
          </div>
          <div class="page-actions">
            <button class="btn btn-outline" id="btnBackQuizzes" type="button">Retour aux quiz</button>
            <button class="btn btn-outline" id="btnToggleQuizPub" type="button">Publier</button>
          </div>
        </div>
        <div class="split-layout">
          <div class="panel" id="qFormPanel">${renderLoading(2)}</div>
          <div id="qListBox">${renderLoading(3)}</div>
        </div>`;

      $("#btnBackQuizzes", root).addEventListener("click", () => { activeQuizId = null; renderQuizListScreen(); });

      const resetAnswersForType = (type) => {
        if (type === "true_false") {
          draftAnswers = [{ label: "Vrai", is_correct: true }, { label: "Faux", is_correct: false }];
        } else if (type === "direct" || type === "calc") {
          draftAnswers = [{ label: "", is_correct: true }];
        } else {
          draftAnswers = [{ label: "", is_correct: true }, { label: "", is_correct: false }];
        }
      };

      const drawAnswersList = (container) => {
        container.innerHTML = draftAnswers.map((a, idx) => `
          <div class="answer-row" data-ans-idx="${idx}">
            <div class="answer-row-top">
              <label class="check-label" style="min-height:36px">
                <input type="checkbox" data-ans-correct="${idx}" ${a.is_correct ? "checked" : ""} />
                <span>Bonne réponse</span>
              </label>
              ${draftAnswers.length > 1 ? `<button class="btn btn-ghost btn-sm" type="button" style="color:var(--bad)" data-ans-rm="${idx}">Retirer</button>` : ""}
            </div>
            <input class="input" type="text" data-ans-label="${idx}" value="${esc(a.label)}" placeholder="Texte de la réponse ${idx + 1}" required />
          </div>`).join("");

        $$("[data-ans-label]", container).forEach((inp) => inp.addEventListener("input", () => {
          draftAnswers[Number(inp.dataset.ansLabel)].label = inp.value;
        }));
        $$("[data-ans-correct]", container).forEach((chk) => chk.addEventListener("change", () => {
          draftAnswers[Number(chk.dataset.ansCorrect)].is_correct = chk.checked;
        }));
        $$("[data-ans-rm]", container).forEach((btn) => btn.addEventListener("click", () => {
          draftAnswers.splice(Number(btn.dataset.ansRm), 1);
          drawAnswersList(container);
        }));
      };

      const drawQuestionForm = () => {
        const panel = $("#qFormPanel", root);
        if (!panel) return;
        const eq = editingQuestion;
        const curType = eq ? eq.type : "mcq";

        const secQ = `
          <div class="form-row">
            <div class="field">
              <label for="qType">Type de question</label>
              <select class="input" id="qType" name="type">
                <option value="mcq" ${curType === "mcq" ? "selected" : ""}>QCM (choix multiple)</option>
                <option value="true_false" ${curType === "true_false" ? "selected" : ""}>Vrai / Faux</option>
                <option value="calc" ${curType === "calc" ? "selected" : ""}>Calcul numérique</option>
                <option value="direct" ${curType === "direct" ? "selected" : ""}>Réponse directe</option>
              </select>
            </div>
            <div class="field">
              <label for="qPoints">Points</label>
              <input class="input" id="qPoints" name="points" type="number" min="1" max="20" value="${eq ? eq.points : 1}" />
            </div>
          </div>
          <div class="field">
            <label for="qPrompt">Texte de la question *</label>
            <textarea class="input" id="qPrompt" name="prompt" rows="3" required placeholder="Saisissez l'énoncé de la question...">${esc(eq ? eq.prompt : "")}</textarea>
            <span class="field-err" data-err="prompt" hidden></span>
          </div>
          <div class="field">
            <label for="qExpl">Explication pédagogique (affichée après correction)</label>
            <textarea class="input" id="qExpl" name="explanation" rows="2">${esc(eq ? eq.explanation : "")}</textarea>
          </div>`;

        const secA = `
          <div class="answers-list" id="answersContainer"></div>
          <span class="field-err" data-err="answers" hidden></span>
          <button class="btn btn-outline btn-sm" id="btnAddAnswer" type="button">+ Ajouter une réponse</button>`;

        panel.innerHTML = `
          <h2>${eq ? "Modifier la question" : "Ajouter une question"}</h2>
          <form id="qForm" class="stack" novalidate>
            ${formSection("1. Question", curType.toUpperCase(), secQ, true)}
            ${formSection("2. Réponses", `${draftAnswers.length} choix`, secA, true)}
            <div class="page-actions sticky-actions">
              <button class="btn btn-primary" id="btnQSubmit" type="submit">${eq ? "Enregistrer la question" : "Ajouter la question"}</button>
              ${eq ? `<button class="btn btn-ghost" type="button" id="btnQCancel">Annuler</button>` : ""}
            </div>
          </form>`;

        const ansContainer = $("#answersContainer", panel);
        drawAnswersList(ansContainer);

        $("#qType", panel).addEventListener("change", (e) => {
          if (!editingQuestion) {
            resetAnswersForType(e.target.value);
            drawAnswersList(ansContainer);
          }
        });

        $("#btnAddAnswer", panel).addEventListener("click", () => {
          if (draftAnswers.length >= 8) { toast("Maximum 8 réponses par question.", "err"); return; }
          draftAnswers.push({ label: "", is_correct: false });
          drawAnswersList(ansContainer);
        });

        const form = $("#qForm", panel);
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const prompt = $("#qPrompt", form).value.trim();
          const cleanAnswers = draftAnswers.map((a, idx) => ({
            label: (a.label || "").trim(),
            is_correct: !!a.is_correct,
            position: idx + 1
          })).filter((a) => a.label !== "");

          const clientErrs = {};
          if (prompt.length < 3) clientErrs.prompt = "La question doit contenir au moins 3 caractères.";
          if (!cleanAnswers.some((a) => a.is_correct)) clientErrs.answers = "Indiquez au moins une bonne réponse.";
          if (Object.keys(clientErrs).length) {
            setFormErrors(form, clientErrs);
            toast("Vérifiez la question et les réponses.", "err");
            return;
          }
          setFormErrors(form, {});

          const payload = {
            type: $("#qType", form).value,
            prompt,
            points: Number($("#qPoints", form).value) || 1,
            explanation: $("#qExpl", form).value.trim(),
            answers: cleanAnswers
          };

          const btn = $("#btnQSubmit", form);
          btn.disabled = true;
          const res = eq
            ? await apiRequest(`/admin/quizzes/${quizId}/questions/${eq.id}`, { method: "PATCH", body: payload })
            : await apiRequest(`/admin/quizzes/${quizId}/questions`, { method: "POST", body: payload });
          btn.disabled = false;

          if (!res.ok) {
            if (res.error && res.error.details) setFormErrors(form, res.error.details);
            toast(res.message, "err");
            return;
          }
          toast(eq ? "Question mise à jour." : "Question ajoutée.", "ok");
          editingQuestion = null;
          resetAnswersForType("mcq");
          await loadQuizDetail();
        });

        const cancel = $("#btnQCancel", panel);
        if (cancel) cancel.addEventListener("click", () => {
          editingQuestion = null;
          resetAnswersForType("mcq");
          drawQuestionForm();
        });
      };

      const renderQuestionsList = () => {
        const box = $("#qListBox", root);
        if (!box || !quizData) return;
        const questions = quizData.questions || [];
        if (!questions.length) {
          box.innerHTML = renderEmpty("Aucune question", "Ajoutez votre première question via le formulaire.");
          return;
        }
        box.innerHTML = `<div class="item-list">${questions.map((item, idx) => `
          <div class="item-card" data-qid="${item.id}">
            <div class="item-head">
              <strong>${idx + 1}. ${esc(item.prompt)}</strong>
              <span class="pill pill-brand">${esc(item.type)} · ${item.points} pt${item.points > 1 ? "s" : ""}</span>
            </div>
            <div class="item-meta">
              ${(item.answers || []).map((a) => `<span class="pill ${a.is_correct ? "pill-ok" : ""}" style="margin:2px 4px 2px 0">${a.is_correct ? "[OK] " : ""}${esc(a.label)}</span>`).join("")}
            </div>
            <div class="item-actions">
              <div class="reorder-bar">
                <button class="btn btn-outline btn-sm" data-move-up="${idx}" ${idx === 0 ? "disabled" : ""} aria-label="Monter">Monter</button>
                <button class="btn btn-outline btn-sm" data-move-down="${idx}" ${idx === questions.length - 1 ? "disabled" : ""} aria-label="Descendre">Descendre</button>
              </div>
              <button class="btn btn-outline btn-sm" data-q-edit="${item.id}">Modifier</button>
              <button class="btn btn-ghost btn-sm" style="color:var(--bad)" data-q-del="${item.id}">Supprimer</button>
            </div>
          </div>`).join("")}</div>`;

        const reorder = async (fromIdx, toIdx) => {
          const ids = questions.map((x) => x.id);
          const [moved] = ids.splice(fromIdx, 1);
          ids.splice(toIdx, 0, moved);
          const r = await apiRequest(`/admin/quizzes/${quizId}/questions/reorder`, { method: "POST", body: { order: ids } });
          if (!r.ok) { toast(r.message, "err"); return; }
          toast("Ordre des questions mis à jour.", "ok");
          quizData.questions = r.data || [];
          renderQuestionsList();
        };

        $$("[data-move-up]", box).forEach((b) => b.addEventListener("click", () => reorder(Number(b.dataset.moveUp), Number(b.dataset.moveUp) - 1)));
        $$("[data-move-down]", box).forEach((b) => b.addEventListener("click", () => reorder(Number(b.dataset.moveDown), Number(b.dataset.moveDown) + 1)));

        $$("[data-q-edit]", box).forEach((b) => b.addEventListener("click", () => {
          const found = questions.find((x) => x.id === b.dataset.qEdit);
          if (!found) return;
          editingQuestion = found;
          draftAnswers = (found.answers || []).map((a) => ({ label: a.label, is_correct: !!a.is_correct }));
          if (!draftAnswers.length) resetAnswersForType(found.type);
          drawQuestionForm();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }));

        $$("[data-q-del]", box).forEach((b) => b.addEventListener("click", async () => {
          if (!await confirmAction("Supprimer cette question ?", "La question et toutes ses réponses seront supprimées définitivement.")) return;
          const del = await apiRequest(`/admin/quizzes/${quizId}/questions/${b.dataset.qDel}`, { method: "DELETE" });
          toast(del.ok ? "Question supprimée." : del.message, del.ok ? "ok" : "err");
          if (del.ok) loadQuizDetail();
        }));
      };

      const loadQuizDetail = async () => {
        const res = await apiRequest(`/admin/quizzes/${quizId}`);
        if (!root.isConnected) return;
        if (!res.ok || !res.data) {
          $("#qListBox", root).innerHTML = renderError(res.message || "Quiz introuvable.");
          return;
        }
        quizData = res.data;
        $("#qmTitle", root).textContent = quizData.title;
        $("#qmMeta", root).innerHTML = `${statusPill(quizData.status)} · ${(quizData.questions || []).length} question(s) · ${quizData.duration_minutes} min`;
        const pubBtn = $("#btnToggleQuizPub", root);
        pubBtn.textContent = quizData.status === "published" ? "Dépublier le quiz" : "Publier le quiz";
        drawQuestionForm();
        renderQuestionsList();
      };

      $("#btnToggleQuizPub", root).addEventListener("click", async () => {
        if (!quizData) return;
        const nextPub = quizData.status !== "published";
        const r = await apiRequest(`/admin/quizzes/${quizId}/publish`, { method: "POST", body: { published: nextPub } });
        toast(r.ok ? (nextPub ? "Quiz publié." : "Quiz dépublié.") : r.message, r.ok ? "ok" : "err");
        if (r.ok) loadQuizDetail();
      });

      await loadQuizDetail();
    };

    renderQuizListScreen();
  }

  /* ============================================================
     ÉCRAN 6 : FICHES PÉDAGOGIQUES (+ Upload PDF & Aperçu)
     ============================================================ */
  async function screenFiches(root) {
    const hp = readHashParams();
    let page = Math.max(1, Number(hp.get("page")) || 1);
    let q = hp.get("q") || "";
    let levelCode = hp.get("level") || "";
    let catSlug = hp.get("category") || "";
    let statusFilter = hp.get("status") || "";
    let editing = null;
    root.innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Pédagogie</span><h1>Fiches de synthèse</h1><p>Créez vos fiches, joignez des PDF privés ou publics et prévisualisez-les.</p></div>
        <div class="page-actions"><button class="btn btn-primary" id="btnNew" type="button">Nouvelle fiche</button></div>
      </div>
      <div class="split-layout">
        <div class="panel" id="formPanel">${renderLoading(2)}</div>
        <div>
          <div class="filter-bar">
            <input class="input" id="fSearch" type="search" placeholder="Rechercher une fiche..." />
            <select class="input" id="fLevel"><option value="">Tous niveaux</option></select>
            <select class="input" id="fCat"><option value="">Toutes catégories</option></select>
            <select class="input" id="fStatus">
              <option value="">Tous statuts</option>
              <option value="published">Publiées</option>
              <option value="draft">Brouillons</option>
              <option value="archived">Archivées</option>
            </select>
          </div>
          <div id="listBox">${renderLoading(3)}</div>
        </div>
      </div>`;

    const { levels, categories } = await loadTaxonomy();
    if (!root.isConnected) return;
    const fLvl = $("#fLevel", root), fCat = $("#fCat", root);
    if (fLvl) {
      fLvl.innerHTML = `<option value="">Tous niveaux</option>` + levels.map((l) => `<option value="${esc(l.code)}">${esc(l.short_name)}</option>`).join("");
      fLvl.value = levelCode;
    }
    if (fCat) {
      fCat.innerHTML = `<option value="">Toutes catégories</option>` + categories.map((c) => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join("");
      fCat.value = catSlug;
    }
    $("#fSearch", root).value = q;
    $("#fStatus", root).value = statusFilter;

    const drawForm = () => {
      const panel = $("#formPanel", root);
      if (!panel) return;
      const f = editing;
      const kpText = f && Array.isArray(f.key_points) ? f.key_points.join("\n") : "";

      const sec1 = `
        <div class="field">
          <label for="iTitle">Titre de la fiche *</label>
          <input class="input" id="iTitle" name="title" required value="${esc(f ? f.title : "")}" placeholder="Ex : Antisèche Bilan SYSCOHADA" />
          <span class="field-err" data-err="title" hidden></span>
        </div>
        <div class="form-row">
          <div class="field"><label for="iLevelId">Niveau</label>
            <select class="input" id="iLevelId" name="level_id">
              <option value="">Tous / non spécifié</option>
              ${levels.map((l) => `<option value="${esc(l.id)}" ${f && f.level_id === l.id ? "selected" : ""}>${esc(l.short_name)} · ${esc(l.name)}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label for="iCatId">Catégorie</label>
            <select class="input" id="iCatId" name="category_id">
              <option value="">Sans catégorie</option>
              ${categories.map((c) => `<option value="${esc(c.id)}" ${f && f.category_id === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="field"><label for="iDesc">Description</label><textarea class="input" id="iDesc" name="description" rows="2">${esc(f ? f.description : "")}</textarea></div>
        <div class="field"><label for="iKeyPoints">Points clés (1 ligne par point)</label><textarea class="input" id="iKeyPoints" rows="3">${esc(kpText)}</textarea></div>
        <div class="field"><label for="iStatus">Statut</label>
          <select class="input" id="iStatus" name="status">
            <option value="draft" ${!f || f.status === "draft" ? "selected" : ""}>Brouillon (privé)</option>
            <option value="published" ${f && f.status === "published" ? "selected" : ""}>Publiée</option>
            <option value="archived" ${f && f.status === "archived" ? "selected" : ""}>Archivée</option>
          </select>
        </div>`;

      const mediaSection = f ? formSection("2. Fichiers PDF & Médias joints", `${(f.media || []).length} fichier(s)`, `
        <div class="field">
          <label for="fPdfFile">Joindre un PDF ou une image (max 10 Mo PDF / 5 Mo image)</label>
          <input class="input" id="fPdfFile" type="file" accept=".pdf,image/png,image/jpeg,image/webp" />
        </div>
        <div class="field">
          <label for="fPdfVis">Visibilité du fichier</label>
          <select class="input" id="fPdfVis">
            <option value="private" selected>Privé (lien signé temporaire)</option>
            <option value="public">Public</option>
          </select>
        </div>
        <div class="upload-progress" id="ficheUploadProg" hidden>
          <span class="upload-status" id="ficheUploadStatus">Envoi : 0 %</span>
          <div class="upload-bar"><i id="ficheUploadBar"></i></div>
        </div>
        <button class="btn btn-outline btn-sm" id="btnFicheUpload" type="button">Envoyer le fichier sur cette fiche</button>
        <div class="item-list" id="ficheMediaList">
          ${(f.media || []).length ? (f.media || []).map((m) => `
            <div class="item-card" style="padding:10px 12px">
              <div class="item-head"><strong style="font-size:13.5px">${esc(m.original_name)}</strong><span class="pill ${m.visibility === "public" ? "pill-ok" : "pill-warn"}">${esc(m.visibility)}</span></div>
              <div class="item-actions">
                <button class="btn btn-outline btn-sm" type="button" data-f-preview="${m.id}">Aperçu</button>
                <button class="btn btn-ghost btn-sm" type="button" style="color:var(--bad)" data-f-del-media="${m.id}">Supprimer</button>
              </div>
            </div>`).join("") : `<span class="item-meta">Aucun fichier joint à cette fiche.</span>`}
        </div>`, true) : `<p class="item-meta">Enregistrez d'abord la fiche pour y joindre un PDF ou une image.</p>`;

      panel.innerHTML = `
        <h2>${f ? "Modifier la fiche" : "Créer une fiche"}</h2>
        <form id="crudForm" class="stack" novalidate>
          ${formSection("1. Informations de la fiche", "Requis", sec1, true)}
          ${mediaSection}
          <div class="page-actions sticky-actions">
            <button class="btn btn-primary" id="btnFicheSubmit" type="submit">${f ? "Enregistrer" : "Créer la fiche"}</button>
            ${f ? `<button class="btn btn-ghost" type="button" id="btnCancel">Annuler</button>` : ""}
          </div>
        </form>`;

      const form = $("#crudForm", panel);
      initRichEditors(form);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = $("#iTitle", form).value.trim();
        if (title.length < 3) {
          setFormErrors(form, { title: "Le titre doit contenir au moins 3 caractères." });
          toast("Veuillez corriger le titre.", "err");
          return;
        }
        setFormErrors(form, {});
        const payload = {
          title,
          level_id: $("#iLevelId", form).value || null,
          category_id: $("#iCatId", form).value || null,
          description: $("#iDesc", form).value.trim(),
          key_points: $("#iKeyPoints", form).value.split("\n").map((s) => s.trim()).filter(Boolean),
          status: $("#iStatus", form).value
        };
        const btn = $("#btnFicheSubmit", form);
        btn.disabled = true;
        const res = f
          ? await apiRequest(`/admin/fiches/${f.id}`, { method: "PATCH", body: payload })
          : await apiRequest("/admin/fiches", { method: "POST", body: payload });
        btn.disabled = false;
        if (!res.ok) {
          if (res.error && res.error.details) setFormErrors(form, res.error.details);
          toast(res.message, "err");
          return;
        }
        toast(f ? "Fiche mise à jour." : "Fiche créée. Vous pouvez maintenant y joindre un PDF.", "ok");
        editing = f ? null : res.data;
        drawForm(); load();
      });

      if (f) {
        const upBtn = $("#btnFicheUpload", panel);
        if (upBtn) {
          upBtn.addEventListener("click", async () => {
            const inp = $("#fPdfFile", panel);
            if (!inp || !inp.files || !inp.files[0]) { toast("Sélectionnez d'abord un fichier.", "err"); return; }
            const fd = new FormData();
            fd.append("file", inp.files[0]);
            fd.append("visibility", $("#fPdfVis", panel).value);
            const prog = $("#ficheUploadProg", panel);
            const bar = $("#ficheUploadBar", panel);
            const st = $("#ficheUploadStatus", panel);
            prog.hidden = false; upBtn.disabled = true;
            const res = await apiUpload(`/admin/fiches/${f.id}/media`, fd, (pct) => {
              bar.style.width = pct + "%";
              st.textContent = `Envoi : ${pct} %`;
            });
            upBtn.disabled = false;
            if (!res.ok) {
              st.textContent = "Échec : " + res.message;
              toast(res.message, "err");
              return;
            }
            toast("Fichier ajouté à la fiche.", "ok");
            const refreshed = await apiRequest(`/admin/fiches/${f.id}`);
            if (refreshed.ok && refreshed.data) editing = refreshed.data;
            drawForm(); load();
          });
        }
        $$("[data-f-preview]", panel).forEach((b) => b.addEventListener("click", () => {
          const m = (f.media || []).find((x) => x.id === b.dataset.fPreview);
          if (m) openMediaPreview(m);
        }));
        $$("[data-f-del-media]", panel).forEach((b) => b.addEventListener("click", async () => {
          if (!await confirmAction("Supprimer ce fichier joint ?", "Le fichier physique sera supprimé du stockage.")) return;
          const del = await apiRequest(`/admin/fiches/${f.id}/media/${b.dataset.fDelMedia}`, { method: "DELETE" });
          toast(del.ok ? "Fichier supprimé." : del.message, del.ok ? "ok" : "err");
          if (del.ok) {
            const refreshed = await apiRequest(`/admin/fiches/${f.id}`);
            if (refreshed.ok && refreshed.data) editing = refreshed.data;
            drawForm(); load();
          }
        }));
      }

      const cancel = $("#btnCancel", panel);
      if (cancel) cancel.addEventListener("click", () => { editing = null; drawForm(); });
    };

    const load = async () => {
      const box = $("#listBox", root);
      if (!box) return;
      box.innerHTML = renderLoading(3);
      writeHashParams("fiches", { q, level: levelCode, category: catSlug, status: statusFilter, page }, { page: 1 });
      const params = new URLSearchParams({ page: String(page), per_page: "10" });
      if (q) params.set("q", q);
      if (levelCode) params.set("level", levelCode);
      if (catSlug) params.set("category", catSlug);
      if (statusFilter) params.set("status", statusFilter);
      const res = await apiRequest(`/admin/fiches?${params.toString()}`);
      if (!box.isConnected) return;
      if (!res.ok) { box.innerHTML = renderError(res.message); const r = $("#btnRetry", box); if (r) r.addEventListener("click", load); return; }
      const rows = res.data || [];
      if (!rows.length) { box.innerHTML = renderEmpty("Aucune fiche", "Créez une fiche pédagogique puis joignez un PDF."); return; }
      box.innerHTML = `<div class="item-list">${rows.map((it) => `
        <div class="item-card">
          <div class="item-head"><strong>${esc(it.title)}</strong>${statusPill(it.status)}</div>
          <div class="item-meta">${it.level ? esc(it.level.short_name) + " · " : ""}${it.category ? esc(it.category.name) + " · " : ""}${(it.media || []).length} fichier(s) · ${esc(it.slug)}</div>
          <div class="item-actions">
            <button class="btn btn-outline btn-sm" data-edit="${it.id}">Modifier / PDF</button>
            <button class="btn btn-outline btn-sm" data-pub="${it.id}" data-ispub="${it.status === "published" ? "1" : "0"}">${it.status === "published" ? "Dépublier" : "Publier"}</button>
            <button class="btn btn-ghost btn-sm" style="color:var(--bad)" data-del="${it.id}">Supprimer</button>
          </div>
        </div>`).join("")}</div>${renderPager(res.meta)}`;

      $$("[data-edit]", box).forEach((b) => b.addEventListener("click", () => { editing = rows.find((x) => x.id === b.dataset.edit); drawForm(); window.scrollTo({ top: 0, behavior: "smooth" }); }));
      $$("[data-pub]", box).forEach((b) => b.addEventListener("click", async () => {
        const nextPub = b.dataset.ispub !== "1";
        const r = await apiRequest(`/admin/fiches/${b.dataset.pub}/publish`, { method: "POST", body: { published: nextPub } });
        toast(r.ok ? (nextPub ? "Fiche publiée." : "Fiche dépubliée.") : r.message, r.ok ? "ok" : "err");
        if (r.ok) load();
      }));
      $$("[data-del]", box).forEach((b) => b.addEventListener("click", async () => {
        if (!await confirmAction("Supprimer cette fiche ?", "La fiche sera archivée.")) return;
        const del = await apiRequest(`/admin/fiches/${b.dataset.del}`, { method: "DELETE" });
        toast(del.ok ? "Fiche archivée." : del.message, del.ok ? "ok" : "err");
        if (del.ok) load();
      }));
      $$("[data-page]", box).forEach((b) => b.addEventListener("click", () => { page = Number(b.dataset.page); load(); }));
    };

    const debouncedLoadFiches = debounce(() => { page = 1; load(); }, 280);
    $("#btnNew", root).addEventListener("click", () => { editing = null; drawForm(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    $("#fSearch", root).addEventListener("input", (e) => { q = e.target.value.trim(); debouncedLoadFiches(); });
    if (fLvl) fLvl.addEventListener("change", (e) => { levelCode = e.target.value; page = 1; load(); });
    if (fCat) fCat.addEventListener("change", (e) => { catSlug = e.target.value; page = 1; load(); });
    $("#fStatus", root).addEventListener("change", (e) => { statusFilter = e.target.value; page = 1; load(); });
    drawForm(); load();
  }

  /* ============================================================
     ÉCRAN 7 : GLOSSAIRE (CRUD complet, filtres, validation)
     ============================================================ */
  async function screenGlossary(root) {
    const hp = readHashParams();
    let page = Math.max(1, Number(hp.get("page")) || 1);
    let q = hp.get("q") || "";
    let levelId = hp.get("level") || "";
    let catSlug = hp.get("category") || "";
    let statusFilter = hp.get("status") || "";
    let editing = null;
    root.innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Référentiel SYSCOHADA</span><h1>Glossaire</h1><p>Terme, compte, définition, exemple et statut de publication.</p></div>
        <div class="page-actions"><button class="btn btn-primary" id="btnNew" type="button">Nouveau terme</button></div>
      </div>
      <div class="split-layout">
        <div class="panel" id="formPanel">${renderLoading(2)}</div>
        <div>
          <div class="filter-bar">
            <input class="input" id="fSearch" type="search" placeholder="Rechercher un terme ou compte..." />
            <select class="input" id="fLevel">
              <option value="">Tous niveaux</option>
              <option value="l1">1re année (L1)</option>
              <option value="l2">2e année (L2)</option>
              <option value="l3">3e année (L3)</option>
            </select>
            <select class="input" id="fCat"><option value="">Toutes catégories</option></select>
            <select class="input" id="fStatus">
              <option value="">Tous statuts</option>
              <option value="published">Publiés</option>
              <option value="draft">Brouillons</option>
            </select>
          </div>
          <div id="listBox">${renderLoading(3)}</div>
        </div>
      </div>`;

    const { categories } = await loadTaxonomy();
    if (!root.isConnected) return;
    const fCat = $("#fCat", root);
    if (fCat) {
      fCat.innerHTML = `<option value="">Toutes catégories</option>` + categories.map((c) => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join("");
      fCat.value = catSlug;
    }
    $("#fSearch", root).value = q;
    $("#fLevel", root).value = levelId;
    $("#fStatus", root).value = statusFilter;

    const drawForm = () => {
      const panel = $("#formPanel", root);
      if (!panel) return;
      const g = editing;
      panel.innerHTML = `
        <h2>${g ? "Modifier le terme" : "Ajouter un terme"}</h2>
        <form id="crudForm" class="stack" novalidate>
          <div class="form-row">
            <div class="field">
              <label for="iTerm">Terme *</label>
              <input class="input" id="iTerm" name="term" required value="${esc(g ? g.term : "")}" placeholder="Ex : Escompte de règlement" />
              <span class="field-err" data-err="term" hidden></span>
            </div>
            <div class="field"><label for="iAcc">Compte SYSCOHADA</label><input class="input mono" id="iAcc" name="account_ref" value="${esc(g ? g.account_ref : "")}" placeholder="Ex : 673 / 773" /></div>
          </div>
          <div class="form-row">
            <div class="field"><label for="iLevel">Niveau</label>
              <select class="input" id="iLevel" name="level_id">
                <option value="l1" ${!g || g.level_id === "l1" ? "selected" : ""}>1re année</option>
                <option value="l2" ${g && g.level_id === "l2" ? "selected" : ""}>2e année</option>
                <option value="l3" ${g && g.level_id === "l3" ? "selected" : ""}>3e année</option>
              </select>
            </div>
            <div class="field"><label for="iCat">Catégorie</label>
              <select class="input" id="iCat" name="category_id">
                <option value="">Sans catégorie</option>
                ${categories.map((c) => `<option value="${esc(c.id)}" ${g && g.category_id === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="field">
            <label for="iDef">Définition *</label>
            <textarea class="input" id="iDef" name="definition" required>${esc(g ? g.definition : "")}</textarea>
            <span class="field-err" data-err="definition" hidden></span>
          </div>
          <div class="field"><label for="iEx">Exemple concret</label><textarea class="input" id="iEx" name="example">${esc(g ? g.example : "")}</textarea></div>
          <div class="field"><label for="iStatus">Statut</label>
            <select class="input" id="iStatus" name="status">
              <option value="draft" ${!g || g.status === "draft" ? "selected" : ""}>Brouillon</option>
              <option value="published" ${g && g.status === "published" ? "selected" : ""}>Publié</option>
            </select>
          </div>
          <div class="page-actions sticky-actions">
            <button class="btn btn-primary" id="btnGlSubmit" type="submit">${g ? "Enregistrer" : "Créer le terme"}</button>
            ${g ? `<button class="btn btn-ghost" type="button" id="btnCancel">Annuler</button>` : ""}
          </div>
        </form>`;

      const form = $("#crudForm", panel);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const term = $("#iTerm", form).value.trim();
        const def = $("#iDef", form).value.trim();
        const errs = {};
        if (term.length < 2) errs.term = "Le terme doit contenir au moins 2 caractères.";
        if (def.length < 5) errs.definition = "La définition doit contenir au moins 5 caractères.";
        if (Object.keys(errs).length) { setFormErrors(form, errs); return; }
        setFormErrors(form, {});

        const payload = {
          level_id: $("#iLevel", form).value,
          category_id: $("#iCat", form).value || null,
          term,
          account_ref: $("#iAcc", form).value.trim(),
          definition: def,
          example: $("#iEx", form).value.trim(),
          status: $("#iStatus", form).value
        };
        const btn = $("#btnGlSubmit", form);
        btn.disabled = true;
        const res = g
          ? await apiRequest(`/admin/glossary-terms/${g.id}`, { method: "PATCH", body: payload })
          : await apiRequest("/admin/glossary-terms", { method: "POST", body: payload });
        btn.disabled = false;
        if (!res.ok) {
          if (res.error && res.error.details) setFormErrors(form, res.error.details);
          toast(res.message, "err");
          return;
        }
        toast(g ? "Terme mis à jour." : "Terme ajouté.", "ok");
        editing = null; drawForm(); load();
      });
      const cancel = $("#btnCancel", panel);
      if (cancel) cancel.addEventListener("click", () => { editing = null; drawForm(); });
    };

    const load = async () => {
      const box = $("#listBox", root);
      if (!box) return;
      box.innerHTML = renderLoading(3);
      writeHashParams("glossary", { q, level: levelId, category: catSlug, status: statusFilter, page }, { page: 1 });
      const params = new URLSearchParams({ page: String(page), per_page: "15" });
      if (q) params.set("q", q);
      if (levelId) params.set("level_id", levelId);
      if (catSlug) params.set("category", catSlug);
      if (statusFilter) params.set("status", statusFilter);
      const res = await apiRequest(`/admin/glossary-terms?${params.toString()}`);
      if (!box.isConnected) return;
      if (!res.ok) { box.innerHTML = renderError(res.message); const r = $("#btnRetry", box); if (r) r.addEventListener("click", load); return; }
      const rows = res.data || [];
      if (!rows.length) { box.innerHTML = renderEmpty("Aucun terme", "Ajoutez un terme comptable au glossaire."); return; }
      box.innerHTML = `<div class="item-list">${rows.map((it) => `
        <div class="item-card">
          <div class="item-head"><strong>${esc(it.term)}</strong>${statusPill(it.status)}</div>
          <div class="item-meta">${it.account_ref ? "Compte " + esc(it.account_ref) + " · " : ""}${it.category ? esc(it.category.name) + " · " : ""}${esc((it.definition || "").slice(0, 110))}</div>
          <div class="item-actions">
            <button class="btn btn-outline btn-sm" data-edit="${it.id}">Modifier</button>
            <button class="btn btn-outline btn-sm" data-pub="${it.id}" data-ispub="${it.status === "published" ? "1" : "0"}">${it.status === "published" ? "Dépublier" : "Publier"}</button>
            <button class="btn btn-ghost btn-sm" style="color:var(--bad)" data-del="${it.id}">Supprimer</button>
          </div>
        </div>`).join("")}</div>${renderPager(res.meta)}`;

      $$("[data-edit]", box).forEach((b) => b.addEventListener("click", () => { editing = rows.find((x) => x.id === b.dataset.edit); drawForm(); window.scrollTo({ top: 0, behavior: "smooth" }); }));
      $$("[data-pub]", box).forEach((b) => b.addEventListener("click", async () => {
        const nextPub = b.dataset.ispub !== "1";
        const r = await apiRequest(`/admin/glossary-terms/${b.dataset.pub}/publish`, { method: "POST", body: { published: nextPub } });
        toast(r.ok ? (nextPub ? "Terme publié." : "Terme dépublié.") : r.message, r.ok ? "ok" : "err");
        if (r.ok) load();
      }));
      $$("[data-del]", box).forEach((b) => b.addEventListener("click", async () => {
        if (!await confirmAction("Supprimer ce terme ?", "Le terme sera archivé.")) return;
        const del = await apiRequest(`/admin/glossary-terms/${b.dataset.del}`, { method: "DELETE" });
        toast(del.ok ? "Terme supprimé." : del.message, del.ok ? "ok" : "err");
        if (del.ok) load();
      }));
      $$("[data-page]", box).forEach((b) => b.addEventListener("click", () => { page = Number(b.dataset.page); load(); }));
    };

    const debouncedLoadGl = debounce(() => { page = 1; load(); }, 280);
    $("#btnNew", root).addEventListener("click", () => { editing = null; drawForm(); });
    $("#fSearch", root).addEventListener("input", (e) => { q = e.target.value.trim(); debouncedLoadGl(); });
    $("#fLevel", root).addEventListener("change", (e) => { levelId = e.target.value; page = 1; load(); });
    if (fCat) fCat.addEventListener("change", (e) => { catSlug = e.target.value; page = 1; load(); });
    $("#fStatus", root).addEventListener("change", (e) => { statusFilter = e.target.value; page = 1; load(); });
    drawForm(); load();
  }

  /* ============================================================
     ÉCRAN 8 : MÉDIAS (Upload avec progression, Aperçu, Privé par défaut)
     ============================================================ */
  function screenMedia(root) {
    let page = 1, kind = "", visibilityFilter = "", q = "";
    root.innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Stockage sécurisé</span><h1>Bibliothèque Médias</h1><p>Envoyez des PDF (10 Mo max) ou images (5 Mo max). Les fichiers sont privés par défaut.</p></div>
      </div>
      <div class="split-layout">
        <div class="panel">
          <h2>Envoyer un fichier</h2>
          <form id="mediaForm" class="stack">
            <div class="field">
              <label for="mFile">Fichier (PDF, PNG, JPG, WEBP) *</label>
              <input class="input" id="mFile" type="file" accept=".pdf,image/png,image/jpeg,image/webp" required />
            </div>
            <div class="field">
              <label for="mVis">Visibilité</label>
              <select class="input" id="mVis">
                <option value="private" selected>Privé (lien signé temporaire — recommandé)</option>
                <option value="public">Public (accessible sans signature)</option>
              </select>
            </div>
            <div class="upload-progress" id="mediaUploadProg" hidden>
              <span class="upload-status" id="mediaUploadStatus">Préparation...</span>
              <div class="upload-bar"><i id="mediaUploadBar"></i></div>
            </div>
            <button class="btn btn-primary btn-block" id="btnUpload" type="submit">Envoyer le fichier</button>
          </form>
        </div>
        <div>
          <div class="filter-bar">
            <input class="input" id="fSearch" type="search" placeholder="Filtrer par nom..." />
            <select class="input" id="fKind">
              <option value="">Tous les types</option>
              <option value="pdf">PDF</option>
              <option value="image">Images</option>
            </select>
            <select class="input" id="fVis">
              <option value="">Toutes visibilités</option>
              <option value="private">Privés</option>
              <option value="public">Publics</option>
            </select>
          </div>
          <div id="listBox"></div>
        </div>
      </div>`;

    const load = async () => {
      const box = $("#listBox", root);
      if (!box) return;
      box.innerHTML = renderLoading(3);
      const params = new URLSearchParams({ page: String(page), per_page: "12" });
      if (kind) params.set("kind", kind);
      if (visibilityFilter) params.set("visibility", visibilityFilter);
      if (q) params.set("q", q);
      const res = await apiRequest(`/admin/media?${params.toString()}`);
      if (!box.isConnected) return;
      if (!res.ok) { box.innerHTML = renderError(res.message); const r = $("#btnRetry", box); if (r) r.addEventListener("click", load); return; }
      const rows = res.data || [];
      if (!rows.length) { box.innerHTML = renderEmpty("Aucun média", "Envoyez un PDF ou une image via le formulaire."); return; }
      box.innerHTML = `<div class="item-list">${rows.map((m) => `
        <div class="item-card">
          <div class="item-head"><strong>${esc(m.original_name)}</strong><span class="pill ${m.visibility === "public" ? "pill-ok" : "pill-warn"}">${m.visibility === "public" ? "Public" : "Privé"}</span></div>
          <div class="item-meta">${esc(m.mime_type)} · ${Math.max(1, Math.round((m.size_bytes || 0) / 1024))} Ko${m.resource_type ? " · Associé à " + esc(m.resource_type) : ""}</div>
          <div class="item-actions">
            <button class="btn btn-outline btn-sm" data-m-preview="${m.id}">Aperçu</button>
            <a class="btn btn-outline btn-sm" href="${esc(m.url)}" target="_blank" rel="noopener">Ouvrir</a>
            <button class="btn btn-ghost btn-sm" style="color:var(--bad)" data-del="${m.id}">Supprimer</button>
          </div>
        </div>`).join("")}</div>${renderPager(res.meta)}`;

      $$("[data-m-preview]", box).forEach((b) => b.addEventListener("click", () => {
        const m = rows.find((x) => x.id === b.dataset.mPreview);
        if (m) openMediaPreview(m);
      }));

      $$("[data-del]", box).forEach((b) => b.addEventListener("click", async () => {
        if (!await confirmAction("Supprimer ce fichier ?", "Le fichier physique sera retiré du stockage.")) return;
        let del = await apiRequest(`/admin/media/${b.dataset.del}`, { method: "DELETE" });
        if (!del.ok && del.status === 409) {
          if (await confirmAction("Média associé à un contenu", del.message, "Forcer la suppression")) {
            del = await apiRequest(`/admin/media/${b.dataset.del}?force=1`, { method: "DELETE" });
          } else return;
        }
        toast(del.ok ? "Média supprimé." : del.message, del.ok ? "ok" : "err");
        if (del.ok) load();
      }));
      $$("[data-page]", box).forEach((b) => b.addEventListener("click", () => { page = Number(b.dataset.page); load(); }));
    };

    $("#mediaForm", root).addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = $("#mFile", root);
      if (!input.files || !input.files[0]) { toast("Choisissez un fichier à envoyer.", "err"); return; }
      const file = input.files[0];
      if (file.size > 10 * 1024 * 1024) {
        toast("Fichier trop volumineux (maximum 10 Mo).", "err");
        return;
      }
      const fd = new FormData();
      fd.append("file", file);
      fd.append("visibility", $("#mVis", root).value);

      const prog = $("#mediaUploadProg", root);
      const bar = $("#mediaUploadBar", root);
      const st = $("#mediaUploadStatus", root);
      const btn = $("#btnUpload", root);

      prog.hidden = false; bar.style.width = "0%"; st.textContent = "Envoi : 0 %";
      btn.disabled = true; btn.textContent = "Envoi en cours...";

      const res = await apiUpload("/admin/media", fd, (pct) => {
        bar.style.width = pct + "%";
        st.textContent = pct < 100 ? `Envoi : ${pct} %` : "Traitement serveur...";
      });

      btn.disabled = false; btn.textContent = "Envoyer le fichier";
      if (!res.ok) {
        st.textContent = "Échec : " + res.message;
        toast(res.message, "err");
        return;
      }
      st.textContent = "Envoi terminé (100 %)";
      toast("Fichier envoyé avec succès.", "ok");
      input.value = "";
      load();
    });

    $("#fSearch", root).addEventListener("input", (e) => { q = e.target.value.trim(); page = 1; load(); });
    $("#fKind", root).addEventListener("change", (e) => { kind = e.target.value; page = 1; load(); });
    $("#fVis", root).addEventListener("change", (e) => { visibilityFilter = e.target.value; page = 1; load(); });
    load();
  }

  /* ============================================================
     ÉCRAN 9 : UTILISATEURS (Consultation & modification rôle/plan)
     ============================================================ */
  async function screenUsers(root) {
    if (!hasPermission("users.manage")) {
      root.innerHTML = `
        <div class="page-head"><div><span class="eyebrow">Plateforme</span><h1>Utilisateurs</h1></div></div>
        ${renderError("Accès réservé aux rôles autorisés (permission users.manage requise).")}`;
      return;
    }

    const hp = readHashParams();
    let page = Math.max(1, Number(hp.get("page")) || 1);
    let q = hp.get("q") || "";
    let roleFilter = hp.get("role") || "";

    root.innerHTML = `
      <div class="page-head">
        <div>
          <span class="eyebrow">Plateforme</span>
          <h1>Utilisateurs &amp; Laissez-passer</h1>
          <p>Ajoutez des comptes et accordez (ou révoquez) un laissez-passer gratuit pour le Pass Révision Examen, les Tarifs PDF et la génération d'épreuves.</p>
        </div>
        <button class="btn btn-primary btn-sm" id="btnToggleNewUser" type="button">+ Ajouter un utilisateur</button>
      </div>

      <div class="panel" id="newUserPanel" hidden style="margin-bottom:16px">
        <div class="panel-head"><strong>Créer un compte utilisateur</strong></div>
        <form id="formCreateUser" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:12px">
          <div>
            <label class="label" for="nuName">Nom complet</label>
            <input class="input" id="nuName" type="text" required minlength="2" placeholder="Ex : KOFFI Jean-Marc" />
          </div>
          <div>
            <label class="label" for="nuEmail">Adresse e-mail</label>
            <input class="input" id="nuEmail" type="email" required placeholder="etudiant@exemple.com" />
          </div>
          <div>
            <label class="label" for="nuPass">Mot de passe (8 car. min.)</label>
            <div class="pwd-wrap">
              <input class="input" id="nuPass" type="password" required minlength="8" placeholder="Mot de passe initial" />
              <button class="pwd-toggle" type="button" data-toggle-pwd="nuPass" aria-label="Afficher le mot de passe" aria-pressed="false" title="Afficher / masquer"></button>
            </div>
          </div>
          <div>
            <label class="label" for="nuRole">Rôle</label>
            <select class="input" id="nuRole">
              <option value="utilisateur" selected>Utilisateur (Étudiant)</option>
              <option value="editeur">Éditeur</option>
              <option value="admin_contenu">Admin Contenu</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <div>
            <label class="label" for="nuPassDays">Laissez-passer (Pass &amp; PDF gratuits)</label>
            <select class="input" id="nuPassDays">
              <option value="0" selected>Aucun (Compte gratuit)</option>
              <option value="30">Offrir Pass 30 jours (0 F CFA)</option>
              <option value="120">Offrir Pass Semestre — 4 mois</option>
              <option value="365">Offrir Pass 1 an</option>
              <option value="3650">Laissez-passer illimité (10 ans)</option>
            </select>
          </div>
          <div style="display:flex;align-items:flex-end;gap:8px">
            <button class="btn btn-primary" id="btnCreateUserSubmit" type="submit">Créer le compte</button>
            <button class="btn btn-outline" id="btnCancelNewUser" type="button">Annuler</button>
          </div>
        </form>
      </div>

      <div class="filter-bar">
        <input class="input" id="fSearch" type="search" value="${esc(q)}" placeholder="Rechercher par nom ou e-mail..." aria-label="Rechercher un utilisateur" />
        <select class="input" id="fRole" aria-label="Filtrer par rôle">
          <option value="" ${roleFilter === "" ? "selected" : ""}>Tous les rôles</option>
          <option value="super_admin" ${roleFilter === "super_admin" ? "selected" : ""}>Super Admin</option>
          <option value="admin_contenu" ${roleFilter === "admin_contenu" ? "selected" : ""}>Admin Contenu</option>
          <option value="editeur" ${roleFilter === "editeur" ? "selected" : ""}>Éditeur</option>
          <option value="utilisateur" ${roleFilter === "utilisateur" ? "selected" : ""}>Utilisateur</option>
        </select>
      </div>
      <div id="listBox">${renderLoading(3)}</div>`;

    const newUserPanel = $("#newUserPanel", root);
    const btnToggleNew = $("#btnToggleNewUser", root);
    const btnCancelNew = $("#btnCancelNewUser", root);
    if (btnToggleNew && newUserPanel) {
      btnToggleNew.addEventListener("click", () => { newUserPanel.hidden = !newUserPanel.hidden; });
    }
    if (btnCancelNew && newUserPanel) {
      btnCancelNew.addEventListener("click", () => { newUserPanel.hidden = true; });
    }

    const fmtPassBadge = (u) => {
      const hasPass = u.plan === "premium" && u.premium_until && new Date(u.premium_until).getTime() > Date.now();
      if (!hasPass) return `<span class="pill">Compte gratuit</span>`;
      const d = new Date(u.premium_until);
      const yrs = (d.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 365);
      const txt = yrs >= 5 ? "Laissez-passer illimité" : `Laissez-passer jusqu'au ${d.toLocaleDateString("fr-FR")}`;
      return `<span class="pill pill-ok">${esc(txt)}</span>`;
    };

    const load = async () => {
      const box = $("#listBox", root);
      if (!box) return;
      box.innerHTML = renderLoading(3);
      writeHashParams("users", { q, role: roleFilter, page }, { page: 1 });
      const params = new URLSearchParams({ page: String(page), per_page: "15" });
      if (q) params.set("q", q);
      if (roleFilter) params.set("role", roleFilter);
      const res = await apiRequest(`/admin/users?${params.toString()}`);
      if (!box.isConnected) return;
      if (!res.ok) { box.innerHTML = renderError(res.message); const r = $("#btnRetry", box); if (r) r.addEventListener("click", load); return; }
      const rows = res.data || [];
      if (!rows.length) { box.innerHTML = renderEmpty("Aucun utilisateur", "Aucun compte ne correspond à ces filtres."); return; }
      box.innerHTML = `<div class="item-list">${rows.map((u) => {
        const isSelf = currentUser && currentUser.id === u.id;
        return `
        <div class="item-card">
          <div class="item-head">
            <strong>${esc(u.name || "Sans nom")}</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap">${fmtPassBadge(u)}<span class="pill pill-brand">${esc(u.role)}</span></div>
          </div>
          <div class="item-meta">${esc(u.email)}${isSelf ? " · (Votre compte)" : ""}</div>
          <div class="item-actions" style="margin-top:10px;align-items:center;flex-wrap:wrap">
            <select class="input" data-u-role="${u.id}" aria-label="Rôle" style="max-width:165px;min-height:36px" ${isSelf ? "disabled" : ""}>
              ${["super_admin", "admin_contenu", "editeur", "utilisateur"].map((r) => `<option value="${r}" ${u.role === r ? "selected" : ""}>${r}</option>`).join("")}
            </select>
            <select class="input" data-u-pass="${u.id}" aria-label="Laissez-passer Pass et PDF" style="max-width:230px;min-height:36px">
              <option value="keep" selected>Pass : conserver l'état actuel</option>
              <option value="30">Offrir Laissez-passer 30 jours</option>
              <option value="120">Offrir Laissez-passer 4 mois</option>
              <option value="365">Offrir Laissez-passer 1 an</option>
              <option value="3650">Offrir Laissez-passer illimité</option>
              <option value="0">Révoquer le Pass (Gratuit)</option>
            </select>
            <button class="btn btn-outline btn-sm" type="button" data-u-save="${u.id}">Enregistrer</button>
          </div>
        </div>`;
      }).join("")}</div>${renderPager(res.meta)}`;

      $$("[data-u-save]", box).forEach((b) => b.addEventListener("click", async () => {
        const uid = b.dataset.uSave;
        const roleEl = $(`[data-u-role="${uid}"]`, box);
        const passEl = $(`[data-u-pass="${uid}"]`, box);
        const body = {};
        if (roleEl && !roleEl.disabled) body.role = roleEl.value;
        if (passEl && passEl.value !== "keep") {
          const days = Number(passEl.value);
          body.pass_days = days;
          body.plan = days > 0 ? "premium" : "free";
        }
        if (!Object.keys(body).length) {
          toast("Aucune modification sélectionnée.", "err");
          return;
        }
        b.disabled = true;
        const r = await apiRequest(`/admin/users/${uid}`, { method: "PATCH", body });
        b.disabled = false;
        toast(r.ok ? "Utilisateur et laissez-passer mis à jour." : r.message, r.ok ? "ok" : "err");
        if (r.ok) load();
      }));
      $$("[data-page]", box).forEach((b) => b.addEventListener("click", () => { page = Number(b.dataset.page); load(); }));
    };

    const formCreate = $("#formCreateUser", root);
    if (formCreate) {
      formCreate.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btnSub = $("#btnCreateUserSubmit", formCreate);
        const days = Number($("#nuPassDays", formCreate).value || 0);
        const payload = {
          name: $("#nuName", formCreate).value.trim(),
          email: $("#nuEmail", formCreate).value.trim(),
          password: $("#nuPass", formCreate).value,
          role: $("#nuRole", formCreate).value,
          plan: days > 0 ? "premium" : "free",
          pass_days: days
        };
        if (btnSub) btnSub.disabled = true;
        const r = await apiRequest("/admin/users", { method: "POST", body: payload });
        if (btnSub) btnSub.disabled = false;
        if (!r.ok) {
          toast(r.message || "Erreur lors de la création du compte.", "err");
          return;
        }
        formCreate.reset();
        if (newUserPanel) newUserPanel.hidden = true;
        toast(days > 0 ? "Utilisateur créé avec son laissez-passer actif !" : "Utilisateur créé avec succès.", "ok");
        page = 1;
        load();
      });
    }

    const debouncedUsers = debounce(() => { page = 1; load(); }, 280);
    $("#fSearch", root).addEventListener("input", (e) => { q = e.target.value.trim(); debouncedUsers(); });
    $("#fRole", root).addEventListener("change", (e) => { roleFilter = e.target.value; page = 1; load(); });
    load();
  }

  /* ============================================================
     ÉCRAN 10 : JOURNAL D'ACTIVITÉ (Audit réservé aux rôles autorisés)
     ============================================================ */
  async function screenLogs(root) {
    if (!hasPermission("logs.view")) {
      root.innerHTML = `
        <div class="page-head"><div><span class="eyebrow">Sécurité & Audit</span><h1>Journal d'activité</h1></div></div>
        ${renderError("Accès réservé aux rôles autorisés (Super Admin ou Admin Contenu avec permission logs.view).")}`;
      return;
    }

    const hp = readHashParams();
    let page = Math.max(1, Number(hp.get("page")) || 1);
    let q = hp.get("q") || "";
    let resourceType = hp.get("resource_type") || "";
    let resultFilter = hp.get("result") || "";

    root.innerHTML = `
      <div class="page-head"><div><span class="eyebrow">Sécurité & Audit</span><h1>Journal d'activité</h1><p>Traçabilité complète des actions d'administration : utilisateur, ressource, résultat et contexte technique.</p></div></div>
      <div class="filter-bar">
        <input class="input" id="fSearch" type="search" value="${esc(q)}" placeholder="Rechercher action, utilisateur, IP, ID..." aria-label="Rechercher dans le journal" />
        <select class="input" id="fResType" aria-label="Type de ressource">
          <option value="" ${resourceType === "" ? "selected" : ""}>Toutes ressources</option>
          <option value="course" ${resourceType === "course" ? "selected" : ""}>Cours</option>
          <option value="chapter" ${resourceType === "chapter" ? "selected" : ""}>Chapitres</option>
          <option value="exercise" ${resourceType === "exercise" ? "selected" : ""}>Exercices</option>
          <option value="quiz" ${resourceType === "quiz" ? "selected" : ""}>Quiz</option>
          <option value="fiche" ${resourceType === "fiche" ? "selected" : ""}>Fiches</option>
          <option value="glossary" ${resourceType === "glossary" ? "selected" : ""}>Glossaire</option>
          <option value="media" ${resourceType === "media" ? "selected" : ""}>Médias</option>
          <option value="user" ${resourceType === "user" ? "selected" : ""}>Utilisateurs</option>
        </select>
        <select class="input" id="fResult" aria-label="Résultat">
          <option value="" ${resultFilter === "" ? "selected" : ""}>Tous résultats</option>
          <option value="success" ${resultFilter === "success" ? "selected" : ""}>Succès</option>
          <option value="failure" ${resultFilter === "failure" ? "selected" : ""}>Échec / Refus</option>
        </select>
      </div>
      <div id="listBox">${renderLoading(4)}</div>`;

    const load = async () => {
      const box = $("#listBox", root);
      if (!box) return;
      box.innerHTML = renderLoading(4);
      writeHashParams("logs", { q, resource_type: resourceType, result: resultFilter, page }, { page: 1 });
      const params = new URLSearchParams({ page: String(page), per_page: "15" });
      if (q) params.set("q", q);
      if (resourceType) params.set("resource_type", resourceType);
      if (resultFilter) params.set("result", resultFilter);

      const res = await apiRequest(`/admin/activity-logs?${params.toString()}`);
      if (!box.isConnected) return;
      if (!res.ok) { box.innerHTML = renderError(res.message); const r = $("#btnRetry", box); if (r) r.addEventListener("click", load); return; }
      const rows = res.data || [];
      if (!rows.length) { box.innerHTML = renderEmpty("Aucune entrée trouvée", "Ajustez vos filtres ou effectuez une action d'administration."); return; }

      box.innerHTML = `<div class="item-list">${rows.map((l) => {
        const actorLabel = l.actor ? `${l.actor.name || l.actor.email} (${l.actor.role})` : "Système / compte supprimé";
        const isFail = l.result === "failure";
        const tech = l.technical || {};
        return `
        <div class="item-card">
          <div class="item-head">
            <strong class="mono" style="font-size:13.5px">${esc(l.action)}</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              <span class="pill ${isFail ? "pill-bad" : "pill-ok"}">${isFail ? "Échec" : "Succès"}</span>
              ${l.resource_type ? `<span class="pill pill-brand">${esc(l.resource_type)}</span>` : ""}
              <span class="pill">${l.created_at ? new Date(l.created_at).toLocaleString("fr-FR") : "—"}</span>
            </div>
          </div>
          <div class="item-meta"><strong>${esc(actorLabel)}</strong> · ${esc(l.description || "—")}</div>
          <div class="item-meta mono" style="font-size:12px;margin-top:4px">
            ${l.resource_id ? "ID : " + esc(l.resource_id) + " · " : ""}${tech.method ? esc(tech.method) + " " + esc(tech.path || "") + " · " : ""}${tech.ip_address ? "IP : " + esc(tech.ip_address) : ""}
          </div>
          <div class="item-actions">
            <button class="btn btn-outline btn-sm" type="button" data-log-detail="${l.id}">Détails techniques</button>
          </div>
        </div>`;
      }).join("")}</div>${renderPager(res.meta)}`;

      $$("[data-log-detail]", box).forEach((b) => b.addEventListener("click", () => {
        const l = rows.find((x) => x.id === b.dataset.logDetail);
        if (!l) return;
        const tech = l.technical || {};
        const propsJson = JSON.stringify(l.properties || {}, null, 2);
        openPreview("Détail de l'événement d'audit", l.action, `
          <div class="preview-meta">
            <span class="pill ${l.result === "failure" ? "pill-bad" : "pill-ok"}">${l.result === "failure" ? "Échec" : "Succès"}</span>
            ${l.resource_type ? `<span class="pill pill-brand">${esc(l.resource_type)}</span>` : ""}
            <span class="pill">${l.created_at ? new Date(l.created_at).toLocaleString("fr-FR") : "—"}</span>
          </div>
          <p><strong>Utilisateur :</strong> ${esc(l.actor ? `${l.actor.name || ""} <${l.actor.email}> (${l.actor.role})` : "Système / supprimé")}</p>
          <p><strong>Description :</strong> ${esc(l.description || "—")}</p>
          <p><strong>Ressource :</strong> <span class="mono">${esc(l.resource_type || "—")} / ${esc(l.resource_id || "—")}</span></p>
          <p><strong>Requête :</strong> <span class="mono">${esc(tech.method || "—")} ${esc(tech.path || "—")}</span></p>
          <p><strong>Adresse IP :</strong> <span class="mono">${esc(tech.ip_address || "—")}</span></p>
          <p><strong>User-Agent :</strong> <span class="mono" style="font-size:12px;word-break:break-all">${esc(tech.user_agent || "—")}</span></p>
          <strong>Métadonnées</strong>
          <pre class="mono" style="background:var(--surface-2);padding:12px;border-radius:10px;overflow:auto;font-size:12px;max-height:240px">${esc(propsJson)}</pre>`);
      }));
      $$("[data-page]", box).forEach((b) => b.addEventListener("click", () => { page = Number(b.dataset.page); load(); }));
    };

    const debouncedLogs = debounce(() => { page = 1; load(); }, 280);
    $("#fSearch", root).addEventListener("input", (e) => { q = e.target.value.trim(); debouncedLogs(); });
    $("#fResType", root).addEventListener("change", (e) => { resourceType = e.target.value; page = 1; load(); });
    $("#fResult", root).addEventListener("change", (e) => { resultFilter = e.target.value; page = 1; load(); });
    load();
  }

  /* ============================================================
     ÉCRAN 11 : PARAMÈTRES
     ============================================================ */
  async function screenSettings(root) {
    const curTheme = document.documentElement.getAttribute("data-theme") || "light";
    root.innerHTML = `
      <div class="page-head"><div><span class="eyebrow">Configuration</span><h1>Paramètres</h1><p>Apparence mobile, endpoint API et sécurité de session.</p></div></div>
      <div class="split-layout">
        <div class="panel">
          <h2>Préférences locales</h2>
          <form id="settingsForm" class="stack">
            <div class="field">
              <label>Thème d'affichage</label>
              <div class="item-meta">Automatique (suit le mode Clair / Sombre de votre appareil en temps réel)</div>
            </div>
            <div class="field">
              <label for="sApiUrl">URL de l'API (/api/v1)</label>
              <input class="input mono" id="sApiUrl" type="url" value="${esc(apiBase)}" required />
            </div>
            <button class="btn btn-primary" type="submit">Enregistrer</button>
          </form>
        </div>
        <div class="stack">
          <div class="panel" id="srvSettings"><h2>Configuration serveur</h2>${renderLoading(1)}</div>
          <div class="panel">
            <h2>Sécurité de la session</h2>
            <p class="item-meta" style="margin-bottom:12px">En cas de perte de votre téléphone, révoquez immédiatement toutes vos sessions actives.</p>
            <div class="page-actions">
              <button class="btn btn-outline" id="btnLogoutHere" type="button">Déconnexion (cet appareil)</button>
              <button class="btn btn-danger" id="btnLogoutAll" type="button">Déconnecter tous les appareils</button>
            </div>
          </div>
        </div>
      </div>`;

    $("#settingsForm", root).addEventListener("submit", (e) => {
      e.preventDefault();
      apiBase = $("#sApiUrl", root).value.trim().replace(/\/+$/, "");
      try { localStorage.setItem(STORAGE_API, apiBase); } catch (err) {}
      toast("Paramètres enregistrés.", "ok");
    });

    $("#btnLogoutHere", root).addEventListener("click", doLogout);
    $("#btnLogoutAll", root).addEventListener("click", async () => {
      if (!await confirmAction("Déconnecter tous les appareils ?", "Tous vos tokens actifs seront révoqués immédiatement.", "Tout déconnecter")) return;
      await apiRequest("/auth/logout-all", { method: "POST" });
      clearSession();
      toast("Toutes les sessions ont été révoquées.", "ok");
      showLogin();
    });

    const srv = await apiRequest("/admin/settings");
    const srvBox = $("#srvSettings", root);
    if (!srvBox) return;
    if (srv.ok && srv.data) {
      srvBox.innerHTML = `<h2>Configuration serveur</h2>
        <div class="item-meta">Application : <strong>${esc(srv.data.app_name)}</strong></div>
        <div class="item-meta">Version API : <strong>${esc(srv.data.api_version)}</strong></div>
        <div class="item-meta">Expiration token admin : <strong>${esc(srv.data.sanctum_admin_expiration)} min</strong></div>`;
    } else {
      srvBox.innerHTML = `<h2>Configuration serveur</h2><div class="item-meta">${esc(srv.message)}</div>`;
    }
  }

  /* ── Connexion / Déconnexion / Boot ─────────────────────── */
  async function doLogout() {
    await apiRequest("/auth/logout", { method: "POST" });
    clearSession();
    toast("Déconnexion réussie.", "ok");
    showLogin();
  }

  /* ============================================================
     ÉCRAN 12 : REVENUS & PAIEMENTS MOBILE MONEY (users.manage)
     ============================================================ */
  async function screenPayments(root) {
    if (!hasPermission("users.manage")) {
      root.innerHTML = `<div class="page-head"><div><h1>Revenus &amp; Paiements</h1></div></div>${renderError("Accès réservé aux administrateurs disposant de la permission users.manage.")}`;
      return;
    }

    const st = { q: "", status: "", provider: "", page: 1 };
    root.innerHTML = `
      <div class="page-head">
        <div>
          <span class="eyebrow">Monétisation Mobile Money</span>
          <h1>Revenus &amp; Paiements</h1>
          <p>Suivi des transactions SasPay, SebPay, FedaPay et KKiaPay en F CFA et activation manuelle des Pass Examen.</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-outline" id="btnPayRefresh" type="button">Actualiser</button>
          <button class="btn btn-danger btn-sm" id="btnPayPurge" type="button">Réinitialiser à 0 F</button>
        </div>
      </div>

      <div id="payKpis" class="kpi-grid">${renderLoading(4)}</div>

      <div class="panel">
        <div class="filter-bar" style="margin-bottom:0">
          <input class="input" id="paySearch" type="search" placeholder="Référence CG-..., nom ou e-mail..." aria-label="Rechercher un paiement">
          <select class="input" id="payStatusFilter" aria-label="Filtrer par statut">
            <option value="">Tous les statuts</option>
            <option value="approved">Validé</option>
            <option value="pending">En attente</option>
            <option value="failed">Échoué</option>
            <option value="refunded">Remboursé</option>
          </select>
          <select class="input" id="payProviderFilter" aria-label="Filtrer par passerelle">
            <option value="">Toutes passerelles</option>
            <option value="saspay">SasPay</option>
            <option value="sebpay">SebPay</option>
            <option value="fedapay">FedaPay</option>
            <option value="kkiapay">KKiaPay</option>
          </select>
        </div>
      </div>

      <div id="payList">${renderLoading(3)}</div>
      <div id="payPager"></div>`;

    const statusBadge = (s) => {
      if (s === "approved") return '<span class="pill pill-ok">Validé</span>';
      if (s === "pending") return '<span class="pill pill-warn">En attente</span>';
      if (s === "failed") return '<span class="pill pill-bad">Échoué</span>';
      return `<span class="pill">${esc(s)}</span>`;
    };

    const load = async () => {
      const kpisEl = $("#payKpis", root);
      const listEl = $("#payList", root);
      const pagerEl = $("#payPager", root);
      if (!listEl) return;
      listEl.innerHTML = renderLoading(3);

      const sp = new URLSearchParams({ page: String(st.page), per_page: "15" });
      if (st.q) sp.set("q", st.q);
      if (st.status) sp.set("status", st.status);
      if (st.provider) sp.set("provider", st.provider);

      const res = await apiRequest(`/admin/payments?${sp.toString()}`);
      if (!listEl.isConnected) return;
      if (!res.ok) {
        listEl.innerHTML = renderError(res.message || "Impossible de charger les paiements.");
        return;
      }

      const stats = (res.raw && res.raw.stats) || {};
      kpisEl.innerHTML = `
        <div class="kpi-card kpi-accent-ok"><span class="kpi-lbl">Revenu total</span><strong class="kpi-val">${Number(stats.total_revenue_xof || 0).toLocaleString("fr-FR")} F</strong><small class="kpi-sub">Paiements validés</small></div>
        <div class="kpi-card kpi-accent-gold"><span class="kpi-lbl">30 derniers jours</span><strong class="kpi-val">${Number(stats.month_revenue_xof || 0).toLocaleString("fr-FR")} F</strong><small class="kpi-sub">Encaissements récents</small></div>
        <div class="kpi-card"><span class="kpi-lbl">Transactions</span><strong class="kpi-val">${Number(stats.approved_count || 0)}</strong><small class="kpi-sub">${Number(stats.pending_count || 0)} en attente</small></div>
        <div class="kpi-card kpi-accent-brand"><span class="kpi-lbl">Pass actifs</span><strong class="kpi-val">${Number(stats.active_premium_users || 0)}</strong><small class="kpi-sub">Abonnés Premium en cours</small></div>`;

      const items = Array.isArray(res.data) ? res.data : [];
      if (!items.length) {
        listEl.innerHTML = `<div class="state-box"><strong>Aucune transaction trouvée</strong>Les paiements Mobile Money (FedaPay, SasPay, KKiaPay) apparaîtront ici dès qu'un étudiant initiera un Pass Examen.</div>`;
        pagerEl.innerHTML = "";
        return;
      }

      listEl.innerHTML = `<div class="item-list">${items.map((p) => {
        const u = p.user || {};
        const dt = p.created_at ? new Date(p.created_at).toLocaleString("fr-FR") : "—";
        return `
          <div class="item-card">
            <div class="item-head">
              <div>
                <strong class="mono">${esc(p.transaction_ref)}</strong>
                <span class="pill pill-brand" style="margin-left:6px">${esc(String(p.provider || "").toUpperCase())}</span>
              </div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                <strong>${Number(p.amount_xof || 0).toLocaleString("fr-FR")} F CFA</strong>
                ${statusBadge(p.status)}
              </div>
            </div>
            <div class="item-meta">
              <strong>${esc(u.name || "Étudiant")}</strong> (${esc(u.email || "—")}) · Offre : <code>${esc(p.plan_code)}</code> (${p.duration_days || 30} j) · ${esc(dt)}
            </div>
            <div class="item-actions" style="margin-top:8px">
              ${p.status === "pending" ? `<button class="btn btn-primary btn-sm btn-approve-pay" type="button" data-id="${esc(p.id)}" data-ref="${esc(p.transaction_ref)}" data-amt="${esc(p.amount_xof)}">Valider &amp; Activer le Pass</button>` : ""}
              <button class="btn btn-outline btn-sm btn-del-pay" type="button" data-id="${esc(p.id)}" data-ref="${esc(p.transaction_ref)}">Supprimer</button>
            </div>
          </div>`;
      }).join("")}</div>`;

      $$(".btn-approve-pay", listEl).forEach((btn) => {
        btn.addEventListener("click", async () => {
          const ok = await confirmAction(
            "Valider ce paiement ?",
            `Confirmez-vous la réception de ${Number(btn.dataset.amt).toLocaleString("fr-FR")} F CFA pour ${btn.dataset.ref} ? Le Pass Examen de l'étudiant sera activé immédiatement.`,
            "Valider et activer"
          );
          if (!ok) return;
          btn.disabled = true;
          const r = await apiRequest(`/admin/payments/${encodeURIComponent(btn.dataset.id)}/approve`, { method: "POST" });
          if (r.ok) {
            toast("Paiement validé et Pass Examen activé !", "ok");
            load();
          } else {
            btn.disabled = false;
            toast(r.message || "Échec de validation.", "err");
          }
        });
      });

      $$(".btn-del-pay", listEl).forEach((btn) => {
        btn.addEventListener("click", async () => {
          const ok = await confirmAction(
            "Supprimer cette transaction ?",
            `La transaction ${btn.dataset.ref} sera supprimée définitivement des compteurs de revenus.`,
            "Supprimer"
          );
          if (!ok) return;
          btn.disabled = true;
          const r = await apiRequest(`/admin/payments/${encodeURIComponent(btn.dataset.id)}`, { method: "DELETE" });
          if (r.ok) {
            toast("Transaction supprimée.", "ok");
            load();
          } else {
            btn.disabled = false;
            toast(r.message || "Échec de suppression.", "err");
          }
        });
      });

      const meta = res.meta || { current_page: 1, last_page: 1 };
      pagerEl.innerHTML = meta.last_page > 1
        ? `<div class="pager"><button class="btn btn-outline btn-sm" id="payPrev" ${meta.current_page <= 1 ? "disabled" : ""}>Précédent</button><span>Page ${meta.current_page} / ${meta.last_page}</span><button class="btn btn-outline btn-sm" id="payNext" ${meta.current_page >= meta.last_page ? "disabled" : ""}>Suivant</button></div>`
        : "";
      const prev = $("#payPrev", pagerEl);
      const next = $("#payNext", pagerEl);
      if (prev) prev.addEventListener("click", () => { st.page--; load(); });
      if (next) next.addEventListener("click", () => { st.page++; load(); });
    };

    let searchTimer = null;
    $("#paySearch", root).addEventListener("input", (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { st.q = e.target.value.trim(); st.page = 1; load(); }, 260);
    });
    $("#payStatusFilter", root).addEventListener("change", (e) => { st.status = e.target.value; st.page = 1; load(); });
    $("#payProviderFilter", root).addEventListener("change", (e) => { st.provider = e.target.value; st.page = 1; load(); });
    $("#btnPayRefresh", root).addEventListener("click", load);
    const btnPurge = $("#btnPayPurge", root);
    if (btnPurge) {
      btnPurge.addEventListener("click", async () => {
        const ok = await confirmAction(
          "Réinitialiser les compteurs de revenus à 0 F ?",
          "Toutes les transactions de test enregistrées seront supprimées afin de repartir sur des compteurs vides (0 F CFA). Les laissez-passer manuels des utilisateurs ne sont pas touchés.",
          "Tout réinitialiser à 0 F"
        );
        if (!ok) return;
        btnPurge.disabled = true;
        const r = await apiRequest("/admin/payments", { method: "DELETE" });
        btnPurge.disabled = false;
        if (r.ok) {
          toast("Compteurs de revenus réinitialisés à 0 F CFA.", "ok");
          st.page = 1;
          load();
        } else {
          toast(r.message || "Échec de la réinitialisation.", "err");
        }
      });
    }

    load();
  }

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#loginError");
    err.hidden = true;
    apiBase = $("#loginApiUrl").value.trim().replace(/\/+$/, "");
    try { localStorage.setItem(STORAGE_API, apiBase); } catch (ex) {}

    const btn = $("#btnLoginSubmit");
    btn.disabled = true; btn.textContent = "Connexion...";

    const res = await apiRequest("/auth/admin/login", {
      method: "POST",
      auth: false,
      body: {
        email: $("#loginEmail").value.trim(),
        password: $("#loginPassword").value,
        device_name: /Android/i.test(navigator.userAgent) ? "android-admin-pwa" : "web-admin-pwa"
      }
    });

    btn.disabled = false; btn.textContent = "Se connecter";
    if (!res.ok || !res.data || !res.data.token) {
      err.textContent = res.message || "Connexion refusée.";
      err.hidden = false;
      return;
    }

    saveSession(res.data.token, res.data.user);
    $("#loginPassword").value = "";
    toast("Connexion réussie.", "ok");
    if (!location.hash) location.hash = "#/dashboard";
    showShell();
  });

  $("#btnDrawerToggle").addEventListener("click", () => setDrawer(!$("#sidebar").classList.contains("open")));
  $("#drawerBackdrop").addEventListener("click", () => setDrawer(false));
  $("#btnBottomMore").addEventListener("click", () => setDrawer(true));
  $("#btnQuickLogout").addEventListener("click", doLogout);
  const sidebarLogoutBtn = $("#btnSidebarLogout");
  if (sidebarLogoutBtn) sidebarLogoutBtn.addEventListener("click", doLogout);
  // Bouton Afficher / Masquer le mot de passe (connexion admin & création utilisateur)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-toggle-pwd]");
    if (!btn) return;
    const inp = document.getElementById(btn.dataset.togglePwd);
    if (!inp) return;
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    btn.classList.toggle("is-visible", show);
    btn.setAttribute("aria-pressed", show ? "true" : "false");
    btn.setAttribute("aria-label", show ? "Masquer le mot de passe" : "Afficher le mot de passe");
  });

  // Mode Clair / Sombre automatique par défaut + bascule instantanée en 1 clic
  (function initAdminThemeToggle() {
    const mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
    const getSaved = () => {
      try { const v = localStorage.getItem(STORAGE_THEME); return (v === "light" || v === "dark") ? v : null; } catch (_) { return null; }
    };
    const apply = (mode) => document.documentElement.setAttribute("data-theme", mode);
    apply(getSaved() || (mq && mq.matches ? "dark" : "light"));
    if (mq) {
      const onSys = (e) => { if (!getSaved()) apply(e.matches ? "dark" : "light"); };
      if (typeof mq.addEventListener === "function") mq.addEventListener("change", onSys);
      else if (typeof mq.addListener === "function") mq.addListener(onSys);
    }
    const btn = $("#btnThemeToggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") || "light";
        const next = cur === "dark" ? "light" : "dark";
        apply(next);
        try { localStorage.setItem(STORAGE_THEME, next); } catch (_) {}
      });
    }
  })();

  /* ── Traduction FR / EN de la PWA Admin ────────────────── */
  (function initAdminI18n() {
    const KEY = "cg1-lang";
    const MAP = {
      "Tableau de bord": "Dashboard",
      "Cours": "Courses",
      "Chapitres": "Chapters",
      "Exercices": "Exercises",
      "Quiz": "Quizzes",
      "Fiches PDF": "PDF Study Sheets",
      "Glossaire": "Glossary",
      "Médias": "Media",
      "Utilisateurs": "Users",
      "Utilisateurs & Laissez-passer": "Users & Free Passes",
      "Revenus & Paiements": "Revenue & Payments",
      "Journal d'activité": "Activity Logs",
      "Paramètres": "Settings",
      "Déconnexion": "Sign out",
      "+ Ajouter un utilisateur": "+ Add user",
      "Créer un compte utilisateur": "Create user account",
      "Créer le compte": "Create account",
      "Annuler": "Cancel",
      "Enregistrer": "Save",
      "Compte gratuit": "Free account",
      "Laissez-passer illimité": "Unlimited pass",
      "Clair": "Light",
      "Sombre": "Dark",
      "Thème d'affichage": "Display theme",
      "Préférences locales": "Local preferences",
      "Configuration serveur": "Server configuration",
      "Sécurité de la session": "Session security",
      "Déconnexion (cet appareil)": "Sign out (this device)",
      "Déconnecter tous les appareils": "Sign out all devices"
    };
    let lang = "fr";
    try { if (localStorage.getItem(KEY) === "en") lang = "en"; } catch (_) {}
    let cache = {};
    try { cache = JSON.parse(localStorage.getItem("cg-adm-i18n-en") || "{}") || {}; } catch (_) {}
    let busy = false;
    const apply = () => {
      if (busy) return;
      busy = true;
      const pending = [];
      try {
        document.documentElement.lang = lang;
        const btn = $("#btnAdminLang");
        if (btn) btn.textContent = lang === "en" ? "FR" : "EN";
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        let n;
        while ((n = w.nextNode())) {
          const p = n.parentElement;
          if (!p || p.tagName === "SCRIPT" || p.tagName === "STYLE" || p.tagName === "CODE" || (p.closest && p.closest("#btnAdminLang"))) continue;
          if (lang === "en") {
            const orig = n._admFr !== undefined ? n._admFr : n.nodeValue;
            const trimmed = orig.trim();
            const tr = MAP[trimmed] || cache[trimmed];
            if (tr) {
              if (n._admFr === undefined) n._admFr = orig;
              if (n.nodeValue !== orig.replace(trimmed, tr)) n.nodeValue = orig.replace(trimmed, tr);
            } else if (trimmed.length >= 3 && /[a-zA-ZÀ-ÿ]{2,}/.test(trimmed) && !/^[\d\s.,+%:=−–—/()|·•-]+(\s*(F\s*CFA|XOF|%|min))?$/i.test(trimmed) && !/@/.test(trimmed)) {
              if (n._admFr === undefined) n._admFr = orig;
              pending.push({ n, orig, trimmed });
            }
          } else if (n._admFr !== undefined && n.nodeValue !== n._admFr) {
            n.nodeValue = n._admFr;
          }
        }
      } finally { busy = false; }
      if (lang === "en" && pending.length) {
        const uniq = Array.from(new Set(pending.map((x) => x.trimmed))).slice(0, 60);
        const SEP = "\n§§§\n";
        fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=fr&tl=en&dt=t&q=" + encodeURIComponent(uniq.join(SEP)))
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (!d || !Array.isArray(d[0]) || lang !== "en") return;
            const parts = d[0].map((x) => (Array.isArray(x) ? x[0] : "")).join("").split(/\s*§§§\s*/);
            if (parts.length !== uniq.length) return;
            uniq.forEach((k, i) => { if (parts[i]) cache[k] = parts[i].trim(); });
            try { localStorage.setItem("cg-adm-i18n-en", JSON.stringify(cache)); } catch (_) {}
            pending.forEach(({ n, orig, trimmed }) => {
              if (lang === "en" && n.isConnected && cache[trimmed]) n.nodeValue = orig.replace(trimmed, cache[trimmed]);
            });
          })
          .catch(() => {});
      }
    };
    const btn = $("#btnAdminLang");
    if (btn) {
      btn.addEventListener("click", () => {
        lang = lang === "en" ? "fr" : "en";
        try { localStorage.setItem(KEY, lang); } catch (_) {}
        apply();
      });
    }
    apply();
    const main = $("#adminMain");
    if (main && "MutationObserver" in window) {
      let tmr = 0;
      new MutationObserver(() => {
        if (lang !== "en") return;
        clearTimeout(tmr);
        tmr = setTimeout(apply, 60);
      }).observe(main, { childList: true, subtree: true });
    }
  })();

  /* ── Palette de commande rapide (Ctrl+K) ────────────────── */
  const cmdModal = $("#cmdModal");
  const cmdInput = $("#cmdInput");
  const cmdList = $("#cmdList");
  const cmdBackdrop = $("#cmdBackdrop");
  const openCmdPalette = () => {
    if (!cmdModal || !authToken || !currentUser) return;
    cmdModal.hidden = false;
    cmdInput.value = "";
    renderCmdItems("");
    setTimeout(() => cmdInput.focus(), 20);
  };
  const closeCmdPalette = () => { if (cmdModal) cmdModal.hidden = true; };
  const renderCmdItems = (query) => {
    if (!cmdList) return;
    const q = query.trim().toLowerCase();
    const items = Object.entries(SCREENS)
      .filter(([k]) => {
        if (k === "logs" && !hasPermission("logs.view")) return false;
        if ((k === "users" || k === "payments") && !hasPermission("users.manage")) return false;
        return true;
      })
      .map(([k, v]) => ({ key: k, label: v.title, hash: `#/${k}` }))
      .filter((it) => !q || it.label.toLowerCase().includes(q) || it.key.includes(q));

    if (!items.length) {
      cmdList.innerHTML = `<div class="cmd-empty">Aucun écran correspondant.</div>`;
      return;
    }
    cmdList.innerHTML = items.map((it) => `
      <button class="cmd-item" type="button" data-hash="${esc(it.hash)}">
        <span>${esc(it.label)}</span>
        <span class="mono cmd-item-key">${esc(it.hash)}</span>
      </button>`).join("");
    $$(".cmd-item", cmdList).forEach((btn) => {
      btn.addEventListener("click", () => {
        location.hash = btn.dataset.hash;
        closeCmdPalette();
      });
    });
  };
  if ($("#btnCmdPalette")) $("#btnCmdPalette").addEventListener("click", openCmdPalette);
  if (cmdBackdrop) cmdBackdrop.addEventListener("click", closeCmdPalette);
  if (cmdInput) cmdInput.addEventListener("input", (e) => renderCmdItems(e.target.value));
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal && !cmdModal.hidden) closeCmdPalette();
      else openCmdPalette();
    } else if (e.key === "Escape" && cmdModal && !cmdModal.hidden) {
      closeCmdPalette();
    }
  });
  window.addEventListener("hashchange", route);

  /* ── PWA : Installation Android (beforeinstallprompt) & Hors-ligne ── */
  let deferredInstallPrompt = null;
  const installBtn = $("#btnInstallPwa");
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn && !isStandalone) installBtn.hidden = false;
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch (e) {}
      deferredInstallPrompt = null;
      installBtn.hidden = true;
    });
  }

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.hidden = true;
    toast("Application Compta Guide Admin installée.", "ok");
  });

  const syncOfflineUI = () => {
    const offline = !navigator.onLine;
    const banner = $("#offlineBanner");
    if (banner) banner.hidden = !offline;
    document.body.classList.toggle("is-offline", offline);
  };
  syncOfflineUI();
  window.addEventListener("online", () => { syncOfflineUI(); toast("Connexion rétablie.", "ok"); });
  window.addEventListener("offline", () => { syncOfflineUI(); toast("Connexion perdue : mode hors-ligne.", "err"); });

  const hideSplash = () => {
    const sp = $("#splashScreen");
    if (!sp) return;
    sp.classList.add("hide");
    setTimeout(() => { sp.hidden = true; }, 260);
  };

  (async function boot() {
    $("#loginApiUrl").value = apiBase;
    if (!authToken) {
      showLogin();
      hideSplash();
      return;
    }
    const me = await apiRequest("/auth/me");
    if (me.ok && me.data && me.data.user) {
      currentUser = me.data.user;
      showShell();
    } else if (me.code === "OFFLINE") {
      showLogin("Mode hors-ligne : reconnectez-vous au réseau pour ouvrir votre session administrateur.");
    } else {
      clearSession();
      showLogin();
    }
    hideSplash();
  })();
})();
