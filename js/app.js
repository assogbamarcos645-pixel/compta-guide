/* ============================================================
   app.js — Comptabilité Générale I (SYSCOHADA / OHADA)
   Application sans dépendance : routage, cours, outils, quiz
   ============================================================ */

(() => {
  "use strict";

  const BASE = window.COURSE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $("#app");

  /* ── Gestion multi-niveaux (1re, 2e et 3e année) ─────────── */
  const mergeAccounts = (baseList, extraList) => {
    const map = new Map();
    (baseList || []).forEach(a => map.set(a.n, a));
    (extraList || []).forEach(a => map.set(a.n, a));
    return Array.from(map.values()).sort((a, b) => a.n.localeCompare(b.n));
  };

  const DEFAULT_EXAM_CASE_L1 = {
    statement: `<p>L'entreprise « BENIN-TECH SA » réalise au cours du mois de novembre les opérations suivantes sous le taux de TVA en vigueur au Bénin (18 %) :</p>
  <p><strong>Opération 1 :</strong> Achat de marchandises pour un montant brut de 1 500 000 F CFA. Remise de 5 %, Escompte de règlement de 2 % accordé pour paiement sous huitaine, Port facturé : 45 000 F CFA HT. Règlement prévu dans 30 jours.</p>
  <p><strong>Opération 2 :</strong> Vente de marchandises d'une valeur brute de 2 000 000 F CFA, rabais 2 %, TVA 18 %, encaissée par chèque bancaire.</p>
  <p><strong>Travail à faire :</strong></p>
  <ol>
    <li>Présenter la facture n° V-101 complète de l'opération 1 en détaillant toutes les étapes de calcul.</li>
    <li>Enregistrer les deux opérations au journal de l'entreprise dans le strict respect des comptes SYSCOHADA.</li>
  </ol>`,
    solution: `<p><strong>1. Décompte de la facture de l'Opération 1 (4 points) :</strong></p>
  <ul>
    <li>Brut HT = 1 500 000 F CFA</li>
    <li>Remise 5 % = 75 000 F CFA -&gt; Net Commercial = 1 425 000 F CFA</li>
    <li>Escompte 2 % = 28 500 F CFA -&gt; Net Financier = 1 396 500 F CFA</li>
    <li>Port forfaitaire = 45 000 F CFA</li>
    <li>Base HT soumise à TVA = Net Financier (1 396 500) + Port (45 000) = 1 441 500 F CFA</li>
    <li>TVA 18 % = 1 441 500 × 18 % = 259 470 F CFA</li>
    <li>Net à payer TTC = 1 441 500 + 259 470 = 1 700 970 F CFA</li>
  </ul>
  <p><strong>2. Schéma d'imputation au journal (4 points) :</strong></p>
  <ul>
    <li>Débit 601 Achats de marchandises (Net Commercial : 1 425 000)</li>
    <li>Débit 6015 Frais sur achats (Port : 45 000)</li>
    <li>Débit 4452 État, TVA récupérable sur achats (259 470)</li>
    <li>Crédit 773 Escomptes obtenus (28 500)</li>
    <li>Crédit 401 Fournisseurs (Net à payer TTC : 1 700 970)</li>
  </ul>`
  };

  const SHARED_BADGES = (BASE.badges || []).map(b =>
    b.id === "all_read" ? { ...b, desc: "Lire l'intégralité des chapitres du niveau" } : b
  );

  const buildLevel = (raw, fallbackId) => {
    const id = raw.id || fallbackId;
    return {
      ...BASE,
      ...raw,
      id,
      badges: SHARED_BADGES,
      accounts: mergeAccounts(BASE.accounts, raw.extraAccounts),
      examCase: raw.examCase || DEFAULT_EXAM_CASE_L1
    };
  };

  const LEVELS_MAP = {
    l1: buildLevel({
      id: "l1",
      short: "1re année",
      title: "Comptabilité Générale I",
      subtitle: "Initiation & opérations courantes",
      certSummary: "l'Initiation à la Comptabilité Générale I (Principes, Équilibre Bilan/Résultat, Facturation, Frais de port, TVA, Emballages et Effets de commerce)",
      examCase: DEFAULT_EXAM_CASE_L1
    }, "l1")
  };
  if (window.LEVELS && window.LEVELS.l2) LEVELS_MAP.l2 = buildLevel(window.LEVELS.l2, "l2");
  if (window.LEVELS && window.LEVELS.l3) LEVELS_MAP.l3 = buildLevel(window.LEVELS.l3, "l3");

  const LEVEL_ORDER = ["l1", "l2", "l3"].filter(id => !!LEVELS_MAP[id]);
  const STATIC_LEVELS = {};
  LEVEL_ORDER.forEach((lvlId) => {
    const src = LEVELS_MAP[lvlId];
    STATIC_LEVELS[lvlId] = {
      chapters: (src.chapters || []).slice(),
      exercises: (src.exercises || []).slice(),
      questions: (src.questions || []).slice(),
      glossary: (src.glossary || []).slice()
    };
  });

  const mergeByKey = (staticList, dbList, keyFn) => {
    if (!Array.isArray(dbList) || dbList.length === 0) return staticList.slice();
    const map = new Map();
    staticList.forEach((item) => map.set(keyFn(item), item));
    dbList.forEach((item) => map.set(keyFn(item), item));
    return Array.from(map.values());
  };

  async function syncDynamicContent(lvlId, { forceRender = false } = {}) {
    if (!LEVELS_MAP[lvlId] || !STATIC_LEVELS[lvlId]) return false;
    let res = null;
    if (window.PUBLIC_API && typeof window.PUBLIC_API.isEnabled === "function" && window.PUBLIC_API.isEnabled()) {
      res = await window.PUBLIC_API.fetchLevelBundle(lvlId);
    }
    if ((!res || !res.ok || !res.data) && window.API && typeof window.API.loadLevelContent === "function") {
      res = await window.API.loadLevelContent(lvlId);
    }
    if (!res || !res.ok || !res.data) return false;
    const base = STATIC_LEVELS[lvlId];
    const target = LEVELS_MAP[lvlId];
    const b = res.data;
    const hasAnyDb = (b.chapters.length + b.exercises.length + b.questions.length + b.glossary.length) > 0;
    target.chapters = mergeByKey(base.chapters, b.chapters, (x) => x.id);
    target.exercises = mergeByKey(base.exercises, b.exercises, (x) => x.id);
    target.questions = mergeByKey(base.questions, b.questions, (x) => x.q);
    target.glossary = mergeByKey(base.glossary, b.glossary, (x) => x.term);
    if (lvlId === currentLevelId) {
      C = target;
      if (search && search.reset) search.reset();
      if ((hasAnyDb || forceRender) && prevRoute && prevRoute !== "admin") render();
    }
    return hasAnyDb;
  }
  const levelPrefix = (lvlId) => (lvlId === "l1" ? "cg1-" : lvlId === "l2" ? "cg2-" : "cg3-");

  let currentLevelId = (() => {
    try {
      const saved = localStorage.getItem("cg-level");
      if (saved && LEVELS_MAP[saved]) return saved;
    } catch (e) {}
    return "l1";
  })();
  let C = LEVELS_MAP[currentLevelId];

  let isPullingCloud = false;
  const userScope = () => {
    const u = window.AUTH && window.AUTH.getUser();
    return u && u.id ? `u-${u.id.slice(0, 12)}-` : "";
  };
  /* ── Stockage local (isolé par utilisateur et par niveau) ── */
  const store = {
    get(k, d, lvl = currentLevelId) {
      try {
        const key = userScope() + (k === "streak" ? "cg1-" : levelPrefix(lvl)) + k;
        const v = localStorage.getItem(key);
        return v === null ? d : JSON.parse(v);
      } catch (e) { return d; }
    },
    set(k, v, lvl = currentLevelId) {
      try {
        const key = userScope() + (k === "streak" ? "cg1-" : levelPrefix(lvl)) + k;
        localStorage.setItem(key, JSON.stringify(v));
      } catch (e) {}
      if (!isPullingCloud && k !== "last" && k !== "streak" && typeof pushCloudProgress === "function") {
        pushCloudProgress(lvl);
      }
    }
  };

  const loadLevelState = () => ({
    read: new Set(store.get("read", [])),
    best: store.get("best", null),
    attempts: store.get("attempts", 0),
    wrongs: store.get("wrongs", []),
    exDone: new Set(store.get("exDone", [])),
    badges: new Set(store.get("badges", [])),
    streak: store.get("streak", { count: 1, last: new Date().toISOString().slice(0, 10) }),
    cardReviews: store.get("cardReviews", {}), // compte n -> { level: 0..4, nextReview: timestamp }
    notes: store.get("notes", {}), // ch.id -> texte des notes personnelles
    examHistory: store.get("examHistory", []), // [{ date, score, total: 20, mention, durationMin }]
    examDate: store.get("examDate", "") // YYYY-MM-DD date cible d'examen
  });
  let state = loadLevelState();

  const getLevelStats = (lvlId) => {
    const lvl = LEVELS_MAP[lvlId];
    const readArr = store.get("read", [], lvlId);
    const readSet = new Set(Array.isArray(readArr) ? readArr : []);
    const total = lvl.chapters.length;
    const read = lvl.chapters.filter(c => readSet.has(c.id)).length;
    const best = store.get("best", null, lvlId);
    return { read, total, pct: total ? Math.round((read / total) * 100) : 0, best };
  };

  const syncLevelUI = () => {
    const brandSub = $("#brandSub");
    if (brandSub) brandSub.textContent = `${C.short} · ${C.title}`;
    $$(".level-pill").forEach((btn) => {
      const active = btn.dataset.level === currentLevelId;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
  };
  const saveWrongs = () => store.set("wrongs", state.wrongs);
  const saveExDone = () => store.set("exDone", Array.from(state.exDone));
  const saveBadges = () => store.set("badges", Array.from(state.badges));
  const saveStreak = () => store.set("streak", state.streak);
  const saveCardReviews = () => store.set("cardReviews", state.cardReviews);
  const saveNotes = () => store.set("notes", state.notes);
  const saveExamHistory = () => store.set("examHistory", state.examHistory);
  const saveExamDate = () => store.set("examDate", state.examDate);

  const pushCloudProgress = (lvl = currentLevelId) => {
    if (!window.AUTH || !window.AUTH.getUser() || lvl !== currentLevelId) return;
    window.AUTH.syncSave(lvl, {
      read: Array.from(state.read),
      best: state.best,
      attempts: state.attempts,
      wrongs: state.wrongs,
      exDone: Array.from(state.exDone),
      badges: Array.from(state.badges),
      cardReviews: state.cardReviews,
      notes: state.notes,
      examHistory: state.examHistory,
      examDate: state.examDate
    });
  };

  const applyCloudObject = (cloud, lvl) => {
    if (!cloud || typeof cloud !== "object") return;
    isPullingCloud = true;
    try {
      if (Array.isArray(cloud.read)) store.set("read", cloud.read, lvl);
      if (cloud.best !== undefined) store.set("best", cloud.best, lvl);
      if (typeof cloud.attempts === "number") store.set("attempts", cloud.attempts, lvl);
      if (Array.isArray(cloud.wrongs)) store.set("wrongs", cloud.wrongs, lvl);
      if (Array.isArray(cloud.exDone)) store.set("exDone", cloud.exDone, lvl);
      if (Array.isArray(cloud.badges)) store.set("badges", cloud.badges, lvl);
      if (cloud.cardReviews && typeof cloud.cardReviews === "object") store.set("cardReviews", cloud.cardReviews, lvl);
      if (cloud.notes && typeof cloud.notes === "object") store.set("notes", cloud.notes, lvl);
      if (Array.isArray(cloud.examHistory)) store.set("examHistory", cloud.examHistory, lvl);
      if (typeof cloud.examDate === "string") store.set("examDate", cloud.examDate, lvl);
    } finally {
      isPullingCloud = false;
    }
  };

  const pullCloudProgress = async (lvl = currentLevelId) => {
    if (!window.AUTH || !window.AUTH.getUser()) return;
    const cloud = await window.AUTH.syncLoad(lvl);
    if (cloud) {
      applyCloudObject(cloud, lvl);
      if (lvl === currentLevelId) state = loadLevelState();
    }
    render();
  };

  const pullAllCloudProgress = async () => {
    if (!window.AUTH || !window.AUTH.getUser()) return;
    const all = await window.AUTH.syncLoadAll();
    Object.entries(all).forEach(([lvl, cloud]) => applyCloudObject(cloud, lvl));
    state = loadLevelState();
    checkStreak();
    render();
  };

  // Vérifier et incrémenter le streak
  const checkStreak = () => {
    const today = new Date().toISOString().slice(0, 10);
    const last = state.streak.last;
    if (last === today) return;
    const diffDays = Math.round((new Date(today) - new Date(last)) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      state.streak.count++;
      if (state.streak.count >= 3) unlockBadge('streak_3');
    } else if (diffDays > 1) {
      state.streak.count = 1;
    }
    state.streak.last = today;
    saveStreak();
  };
  checkStreak();

  // Débloquer un badge
  const unlockBadge = (id, silent = false) => {
    if (!state.badges.has(id)) {
      state.badges.add(id);
      saveBadges();
      const bObj = (C.badges || []).find(b => b.id === id);
      if (bObj && !silent) {
        toast("Trophée débloqué : " + bObj.title + " !");
        confetti();
      }
    }
  };

  // Rétroaction et synchronisation automatique de tous les badges
  const checkBadges = (silent = false) => {
    if (state.read && state.read.size >= 1) unlockBadge("first_read", silent);
    if (state.read && state.read.size >= C.chapters.length) unlockBadge("all_read", silent);
    if (state.attempts >= 1) unlockBadge("quiz_first", silent);
    if (state.best && state.best.pct === 100) unlockBadge("quiz_ace", silent);
    if (state.streak && state.streak.count >= 3) unlockBadge("streak_3", silent);
    if (state.exDone && state.exDone.size >= (C.exercises ? C.exercises.length : 5)) unlockBadge("ex_master", silent);
  };
  const saveRead = () => store.set("read", Array.from(state.read));

  /* ── Utilitaires ─────────────────────────────────────────── */
  const ICONS = {
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    book: '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h6M8 12h6"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h1M12 11h1M16 11h0M8 15h1M12 15h1M8 18h1M12 18h1M16 15v3"/>',
    t: '<path d="M4 6h16M12 6v14"/><path d="M6 10h4M14 10h4M6 13h3M15 13h3"/>',
    cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
    sort: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M6 9h3M15 9h3M6 13h3M15 13h3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3"/><path d="M4 4v4h4M20 20v-4h-4"/>',
    bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'
  };
  const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

  const fmt = (n) => Math.round(n).toLocaleString("fr-FR");
  const num = (v) => { const x = parseFloat(String(v).replace(/\s/g, "").replace(",", ".")); return isFinite(x) ? x : 0; };
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const debounce = (fn, delay = 250) => {
    let t = null;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
  };
  const readPublicParams = () => {
    const raw = location.hash || "";
    const idx = raw.indexOf("?");
    return new URLSearchParams(idx >= 0 ? raw.slice(idx + 1) : "");
  };
  const writePublicParams = (routePath, values, defaults = {}) => {
    const sp = new URLSearchParams();
    Object.entries(values || {}).forEach(([k, v]) => {
      const str = v === undefined || v === null ? "" : String(v).trim();
      const def = defaults[k] === undefined || defaults[k] === null ? "" : String(defaults[k]);
      if (str !== "" && str !== def) sp.set(k, str);
    });
    const qs = sp.toString();
    const nextHash = `#/${routePath}${qs ? "?" + qs : ""}`;
    if (location.hash !== nextHash) {
      try { history.replaceState(null, "", nextHash); } catch (e) {}
    }
  };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const chapterIndex = (id) => C.chapters.findIndex((c) => c.id === id);

  const ring = (pct, r, label) => {
    const len = 2 * Math.PI * r, size = (r + 8) * 2;
    return `<svg viewBox="0 0 ${size} ${size}">
      <defs>
        <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#667eea"/>
          <stop offset="100%" stop-color="#764ba2"/>
        </linearGradient>
      </defs>
      <circle class="track" cx="${size / 2}" cy="${size / 2}" r="${r}"/>
      <circle class="val" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-dasharray="${len}" stroke-dashoffset="${len * (1 - pct / 100)}"/></svg>
      <span>${label}</span>`;
  };

  /* ── Particules flottantes en fond (désactivées sur mobile & onglet masqué) ── */
  const initParticles = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth < 768) return;
    const canvas = $("#bgCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = innerWidth);
    let height = (canvas.height = innerHeight);

    const onResize = () => {
      width = canvas.width = innerWidth;
      height = canvas.height = innerHeight;
    };
    window.addEventListener("resize", onResize, { passive: true });

    const particleCount = Math.min(40, Math.floor(width / 32));
    const colors = ["102, 126, 234", "118, 75, 162", "245, 158, 11", "251, 191, 36"];
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.5 + 1,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.35 + 0.15,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const renderFrame = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
          ctx.fill();
        });
      }
      requestAnimationFrame(renderFrame);
    };
    renderFrame();
  };

  let toastTimer;
  const toast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  };

  /* Chapitre lié à un numéro de compte (pour la recherche) */
  const accountChapter = (n) => {
    const pick = (id) => (C.chapters.some(c => c.id === id) ? id : C.chapters[0].id);
    if (currentLevelId === "l2") {
      if (/^(28|681)/.test(n)) return pick("l2-amortissements");
      if (/^(812|822|485)/.test(n)) return pick("l2-cessions");
      if (/^(3[1-8]|603|73)/.test(n)) return pick("l2-stocks");
      if (/^(29|39|416|49|651|659|759)/.test(n)) return pick("l2-depreciations");
      if (/^(19|69|79|854|864)/.test(n)) return pick("l2-provisions");
      if (/^(408|418|428|438|448|476|477)/.test(n)) return pick("l2-regularisations");
      return pick("l2-inventaire");
    }
    if (currentLevelId === "l3") {
      if (/^(101|109|461|467)/.test(n)) return pick("l3-constitution");
      if (/^(11|12|13|465)/.test(n)) return pick("l3-affectation");
      if (/^(105)/.test(n)) return pick("l3-augmentation");
      return pick("l3-societes");
    }
    if (["443", "445", "4441", "4449", "645"].includes(n)) return pick("tva");
    if (["612", "613", "707", "781"].includes(n)) return pick("transport");
    if (["673", "773"].includes(n)) return pick("facture");
    if (/^[678]/.test(n)) return pick("charges-produits");
    return pick("cadre");
  };

  /* ── Confettis ───────────────────────────────────────────── */
  const confetti = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = $("#confetti"), ctx = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.scale(dpr, dpr);
    const colors = ["#667eea", "#764ba2", "#f59e0b", "#fbbf24", "#d97706", "#818cf8"];
    const parts = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35,
      vx: (Math.random() - .5) * 14, vy: Math.random() * -14 - 4,
      w: Math.random() * 8 + 4, h: Math.random() * 5 + 3,
      r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3,
      c: colors[Math.floor(Math.random() * colors.length)]
    }));
    const t0 = performance.now();
    const step = (t) => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach((p) => {
        p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    };
    requestAnimationFrame(step);
  };

  /* ============================================================
     ACCUEIL
     ============================================================ */
  const TOOLS = [
    { id: "facture", label: "Calculateur de facture", icon: "calc", desc: "Du montant brut au net à payer, étape par étape, avec comparaison miroir acheteur vs fournisseur." },
    { id: "compte-t", label: "Compte en T", icon: "t", desc: "Passez des opérations au débit ou au crédit et observez le solde évoluer." },
    { id: "balance", label: "Balance à 6 colonnes", icon: "list", desc: "Simulateur de balance générale : double égalité journal / balance et formation du résultat." },
    { id: "amortissement", label: "Amortissement & Cession", icon: "list", desc: "Linéaire ou dégressif fiscal avec prorata temporis, bascule en linéaire et cession d'immobilisation (2e année)." },
    { id: "fiche-stock", label: "Fiche de stock (CMUP/PEPS)", icon: "sort", desc: "Valorisation des stocks en CMUP après chaque entrée, CMUP fin de période ou PEPS/FIFO + écritures (2e année)." },
    { id: "sig", label: "SIG & CAFG", icon: "calc", desc: "Cascade des Soldes Intermédiaires de Gestion SYSCOHADA et Capacité d'Autofinancement Globale (2e/3e année)." },
    { id: "rapprochement", label: "Rapprochement bancaire", icon: "check", desc: "État de rapprochement entre compte 521 et relevé bancaire + écritures de régularisation." },
    { id: "affectation", label: "Affectation du résultat", icon: "target", desc: "Réserve légale plafonnée à 20 %, dividendes, IRVM et écriture au journal (3e année)." },
    { id: "capital-dps", label: "Capital & DPS / DA", icon: "bolt", desc: "Augmentation de capital, prime d'émission (1051) et valeur théorique du DPS ou DA (3e année)." },
    { id: "plan-comptable", label: "Plan comptable SYSCOHADA", icon: "book", desc: "Consultez et filtrez l'ensemble des comptes des 3 années par classe, sens et mot-clé." },
    { id: "guide-compte", label: "Guide du compte", icon: "target", desc: "Arbre décisionnel pour trouver le bon numéro de compte SYSCOHADA selon l'opération." },
    { id: "anomalies", label: "Trouver l'anomalie", icon: "refresh", desc: "Détecteur d'erreurs comptables fréquentes pour développer vos réflexes d'auditeur." },
    { id: "fiches", label: "Fiches du plan comptable", icon: "cards", desc: "Mémorisez les comptes avec système de répétition espacée." },
    { id: "bilan", label: "Classer au bilan", icon: "sort", desc: "Rangez chaque poste à l'actif ou au passif et vérifiez vos réflexes." },
    { id: "tva-declaration", label: "Déclaration de TVA", icon: "target", desc: "Simulateur de bordereau mensuel : TVA due ou crédit de TVA." },
    { id: "generator", label: "Générateur infini", icon: "bolt", desc: "Génération illimitée d'exercices à montants aléatoires pour s'entraîner." }
  ];

  function viewHome() {
    const total = C.chapters.length;
    const read = C.chapters.filter((c) => state.read.has(c.id)).length;
    const pct = Math.round((read / total) * 100);
    const next = C.chapters.find((c) => !state.read.has(c.id)) || C.chapters[0];
    const best = state.best ? state.best.pct + " %" : "—";

    app.innerHTML = `
      <section class="hero-stage hero-stage-kinetic">
        <div class="hero-stage-grid-bg" aria-hidden="true"></div>
        <div class="hero-aurora" aria-hidden="true"></div>
        <div class="wrap hero-stage-inner">
          <div class="hero-copy fade-in">
            <div class="hero-kicker">
              <span class="hero-kicker-dot"></span>
              <span>${esc(C.short)} · Studio SYSCOHADA révisé</span>
            </div>
            <h1>La comptabilité <em>${esc(C.title)}</em> devient <span class="gold-shimmer">visuelle &amp; interactive</span>.</h1>
            <p class="hero-stage-lead">${esc(C.subtitle)} — cours d'élite, annales corrigées UAC / ENEAM / FASEG / BTS, simulateurs en direct et quiz officiels.</p>
            <div class="hero-cta">
              <a class="btn btn-hero-gold btn-sheen" href="#/cours/${next.id}">${read ? "Reprendre le cours" : "Démarrer gratuitement"} ${icon("arrowR", "ic-sm")}</a>
              <a class="btn btn-hero-glass" href="#/fiches">Annales &amp; Fiches</a>
              <a class="btn btn-hero-glass" href="#/quiz">Quiz officiel</a>
            </div>
            <div class="hero-metrics">
              <div class="hero-metric"><strong>${total}</strong><span>Chapitres</span></div>
              <div class="hero-metric"><strong>${C.questions.length}</strong><span>Questions QCM</span></div>
              <div class="hero-metric"><strong>${TOOLS.length}</strong><span>Simulateurs</span></div>
              <div class="hero-metric"><strong>L1–L3</strong><span>Parcours complet</span></div>
            </div>
          </div>

          <div class="hero-ledger fade-in" style="animation-delay:.12s">
            <div class="ledger-tabs" role="tablist" aria-label="Exemples d'écritures en direct">
              <button class="ledger-tab active" type="button" data-ledger-case="vente">Vente + TVA 18 %</button>
              <button class="ledger-tab" type="button" data-ledger-case="amort">Amortissement</button>
              <button class="ledger-tab" type="button" data-ledger-case="paie">Paie Bénin</button>
            </div>
            <div class="ledger-card ledger-card-glow" id="heroLedgerCard">
              <div class="ledger-card-head">
                <div>
                  <span class="ledger-code" id="hlCode">411 / 701</span>
                  <b id="hlTitle">Facture de vente TTC</b>
                </div>
                <span class="ledger-badge">ÉQUILIBRÉ 100 %</span>
              </div>
              <div class="ledger-cols">
                <div class="ledger-col">
                  <div class="ledger-col-h d">Débit (Emplois)</div>
                  <div id="hlDebit"></div>
                </div>
                <div class="ledger-col">
                  <div class="ledger-col-h c">Crédit (Ressources)</div>
                  <div id="hlCredit"></div>
                </div>
              </div>
              <div class="ledger-foot">
                <span id="hlFootLabel">Total Débit = Total Crédit</span>
                <strong id="hlTotal">1 180 000 F CFA</strong>
              </div>
            </div>
            <div class="ledger-chip ledger-chip-bot">
              <span class="ledger-chip-dot"></span>
              <span>Cliquez sur un onglet ci-dessus pour voir l'écriture SYSCOHADA en direct</span>
            </div>
          </div>
        </div>

        <div class="finance-ticker" aria-hidden="true">
          <div class="finance-ticker-track">
            <span><code>521</code> BANQUES LOCALES</span>
            <span><code>411</code> CLIENTS</span>
            <span><code>4431</code> TVA FACTURÉE 18 %</span>
            <span><code>FRNG − BFR = TN</code> ÉQUILIBRE FINANCIER</span>
            <span><code>681 / 284</code> AMORTISSEMENTS</span>
            <span><code>EBE = VA − 66</code> PERFORMANCE</span>
            <span><code>131</code> RÉSULTAT NET</span>
            <span><code>UAC · FASEG · ENEAM · BTS</code> ANNALES CORRIGÉES</span>
            <span><code>521</code> BANQUES LOCALES</span>
            <span><code>411</code> CLIENTS</span>
            <span><code>4431</code> TVA FACTURÉE 18 %</span>
            <span><code>FRNG − BFR = TN</code> ÉQUILIBRE FINANCIER</span>
            <span><code>681 / 284</code> AMORTISSEMENTS</span>
            <span><code>EBE = VA − 66</code> PERFORMANCE</span>
            <span><code>131</code> RÉSULTAT NET</span>
            <span><code>UAC · FASEG · ENEAM · BTS</code> ANNALES CORRIGÉES</span>
          </div>
        </div>
      </section>

      <section class="section home-band" style="padding-top:44px">
        <div class="wrap">
          <div class="section-head">
            <div>
              <span class="eyebrow">Parcours universitaire &amp; BTS</span>
              <h2>Choisissez votre niveau SYSCOHADA</h2>
              <p>Sélectionnez votre année pour adapter instantanément les chapitres, exercices corrigés, annales et quiz.</p>
            </div>
            <a class="btn btn-outline btn-sm" href="#/dashboard">Mon tableau de bord ${icon("arrowR", "ic-sm")}</a>
          </div>

          <div class="level-cards-grid level-cards-editorial fade-in" style="margin-top:0">
            ${LEVEL_ORDER.map((lvlId, idx) => {
              const lvl = LEVELS_MAP[lvlId];
              const st = getLevelStats(lvlId);
              const isCur = lvlId === currentLevelId;
              return `
                <button class="level-card ${isCur ? "active" : ""}" type="button" data-pick-level="${lvlId}">
                  <span class="level-bg-num" aria-hidden="true">0${idx + 1}</span>
                  <div class="level-card-top">
                    <span class="pill ${isCur ? "brand" : ""}">${esc(lvl.short)}</span>
                    <span style="font-size:12.5px;font-weight:600;color:var(--muted)">${st.read}/${st.total} chapitres</span>
                  </div>
                  <h3>${esc(lvl.title)}</h3>
                  <p>${esc(lvl.subtitle)}</p>
                  <div class="level-card-bar"><i style="width:${st.pct}%"></i></div>
                </button>`;
            }).join("")}
          </div>

          <div class="bento-grid fade-in" style="margin-top:24px">
            <div class="bento-card bento-progress">
              <div class="bento-progress-top">
                <div class="ring">${ring(pct, 26, pct + "%")}</div>
                <div>
                  <span class="eyebrow">Votre progression · ${esc(C.short)}</span>
                  <h3>${read ? `${read} / ${total} chapitres validés` : "Prêt à démarrer ?"}</h3>
                  <p>${read < total ? `Prochaine étape : <a href="#/cours/${next.id}">${esc(next.title)}</a>` : "Programme terminé, passez au quiz officiel."}</p>
                </div>
              </div>
              <div class="bento-mini-stats">
                <div><b>${read}/${total}</b><span>Chapitres lus</span></div>
                <div><b>${best}</b><span>Meilleur score</span></div>
                <div><b>${state.attempts}</b><span>Quiz terminés</span></div>
              </div>
            </div>

            <a class="bento-card bento-annales" href="#/fiches">
              <span class="bento-tag">Examens</span>
              <h3>Fiches &amp; Annales corrigées</h3>
              <p>Sujets types FASEG, ENEAM, UAC et BTS avec barèmes, écritures comptables et points clés d'examen.</p>
              <span class="bento-link">Consulter les annales ${icon("arrowR", "ic-sm")}</span>
            </a>

            <a class="bento-card bento-studio" href="#/outils">
              <span class="bento-tag bento-tag-gold">${TOOLS.length} outils</span>
              <h3>Atelier &amp; Simulateurs</h3>
              <p>TVA 18 %, Amortissements, SIG / CAF, BFR, Plan comptable interactif et générateur d'épreuves.</p>
              <span class="bento-link">Ouvrir l'atelier ${icon("arrowR", "ic-sm")}</span>
            </a>
          </div>
        </div>
      </section>

      <section class="section story-section home-band-tinted" id="homeStorySection">
        <div class="wrap">
          <div class="section-head">
            <div>
              <span class="eyebrow">Parcours visuel · Scrollytelling SYSCOHADA</span>
              <h2>Du justificatif au Bilan en 4 actes</h2>
              <p>Faites défiler (ou cliquez sur une étape) pour voir une vente de 1 000 000 F CFA traverser toute la chaîne comptable OHADA.</p>
            </div>
            <a class="btn btn-outline btn-sm" href="#/outils/facture">Tester le simulateur ${icon("arrowR", "ic-sm")}</a>
          </div>

          <div class="story-mobile-tabs" role="tablist" aria-label="Étapes du cycle comptable">
            <button class="story-mtab active" type="button" data-story-jump="0">01 Facture</button>
            <button class="story-mtab" type="button" data-story-jump="1">02 Journal</button>
            <button class="story-mtab" type="button" data-story-jump="2">03 Grand-Livre</button>
            <button class="story-mtab" type="button" data-story-jump="3">04 Bilan</button>
          </div>

          <div class="story-grid">
            <div class="story-steps">
              <div class="story-rail" aria-hidden="true"><i id="storyRailFill"></i></div>

              <article class="story-step is-active" data-story-step="0" tabindex="0">
                <span class="story-step-badge">Acte 01 · Pièce justificative</span>
                <h3>La facture de vente (RRR + TVA 18 %)</h3>
                <p>Toute écriture commence par une pièce probante. Sur un brut de <strong>1 000 000 F CFA</strong> avec 5 % de remise, le net commercial vaut <strong>950 000 F CFA</strong>. La TVA à 18 % ajoute 171 000 F CFA pour un Net à payer TTC de <strong>1 121 000 F CFA</strong>.</p>
                <div class="story-step-meta"><span>Net commercial : 950 000</span><span>TVA 18 % : 171 000</span></div>
              </article>

              <article class="story-step" data-story-step="1" tabindex="0">
                <span class="story-step-badge">Acte 02 · Livre-Journal</span>
                <h3>L'écriture en partie double équilibrée</h3>
                <p>Le compte client <code>411</code> enregistre l'emploi (la créance TTC au Débit). En contrepartie, le produit <code>701</code> (HT) et la dette fiscale <code>4431</code> (TVA) sont crédités. L'égalité <strong>Débit = Crédit</strong> est vérifiée au franc près.</p>
                <div class="story-step-meta"><span>Débit : 1 121 000</span><span>Crédit : 1 121 000</span></div>
              </article>

              <article class="story-step" data-story-step="2" tabindex="0">
                <span class="story-step-badge">Acte 03 · Grand-Livre</span>
                <h3>Le report dans les comptes en T</h3>
                <p>Chaque ligne du journal est ventilée dans son compte individuel. Le Grand-Livre permet de lire instantanément le solde de chaque tiers, de la TVA collectée et du chiffre d'affaires cumulé.</p>
                <div class="story-step-meta"><span>411 : SD 1 121 000</span><span>701 : SC 950 000</span></div>
              </article>

              <article class="story-step" data-story-step="3" tabindex="0">
                <span class="story-step-badge">Acte 04 · États financiers</span>
                <h3>Impact direct sur le Bilan &amp; le Résultat</h3>
                <p>En fin d'exercice, les soldes alimentent le Bilan (Actif circulant +1 121 000, Dette fiscale +171 000) et le Compte de résultat (+950 000 de bénéfice brut). Le Bilan reste parfaitement équilibré : <strong>Actif = Passif</strong>.</p>
                <div class="story-step-meta"><span>Actif : +1 121 000</span><span>Passif + Résultat : +1 121 000</span></div>
              </article>
            </div>

            <div class="story-stage-wrap">
              <div class="story-stage" id="homeStoryStage" data-active-step="0">
                <div class="story-stage-head">
                  <div>
                    <span class="story-stage-kicker" id="storyStageKicker">ACTE 01 / 04 · PIÈCE JUSTIFICATIVE</span>
                    <strong id="storyStageTitle">Facture de Doit n° F-2026-042</strong>
                  </div>
                  <div class="story-head-right">
                    <div class="story-scale" title="Contrôle d'équilibre Débit = Crédit">
                      <svg viewBox="0 0 46 30" fill="none" aria-hidden="true">
                        <path d="M23 5V26M15 26H31" stroke="#fcd34d" stroke-width="1.8" stroke-linecap="round"/>
                        <g class="story-scale-beam" id="storyScaleBeam">
                          <path d="M6 10H40" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
                          <path d="M6 10L3.5 16.5H8.5L6 10ZM40 10L37.5 16.5H42.5L40 10Z" fill="#34d399"/>
                        </g>
                        <circle cx="23" cy="10" r="2.4" fill="#fcd34d"/>
                      </svg>
                    </div>
                    <span class="story-stage-pill" id="storyStagePct">01 / 04</span>
                  </div>
                </div>

                <!-- Ruban KPI d'audit en direct -->
                <div class="story-kpi-ribbon">
                  <div class="story-kpi"><small>Écart D / C</small><b class="is-ok">0 F CFA</b></div>
                  <div class="story-kpi"><small>Base HT</small><b data-sv="net_n">950 000</b></div>
                  <div class="story-kpi"><small>TVA (<span data-sv="tva_rate">18 %</span>)</small><b data-sv="tva_n">171 000</b></div>
                  <div class="story-kpi"><small>Net TTC</small><b class="is-gold" data-sv="ttc_n">1 121 000</b></div>
                </div>

                <!-- Paramètres comptables temps réel (Montant HT + Régime TVA OHADA) -->
                <div class="story-controls">
                  <div class="story-controls-top">
                    <label for="storyAmountRange">Paramètres de simulation · Montant brut HT</label>
                    <strong id="storyAmountLive">1 000 000 F CFA</strong>
                  </div>
                  <input class="story-range" id="storyAmountRange" type="range" min="200000" max="5000000" step="100000" value="1000000" aria-label="Choisir le montant brut HT de la vente" />
                  <div class="story-controls-bars">
                    <div class="story-presets" role="group" aria-label="Montants prédéfinis">
                      <button type="button" class="story-preset" data-story-amt="500000">500 K</button>
                      <button type="button" class="story-preset active" data-story-amt="1000000">1 M</button>
                      <button type="button" class="story-preset" data-story-amt="2500000">2,5 M</button>
                      <button type="button" class="story-preset" data-story-amt="5000000">5 M</button>
                    </div>
                    <div class="story-presets" role="group" aria-label="Régime TVA OHADA">
                      <button type="button" class="story-preset is-tva active" data-story-tva="18">TVA 18 % UEMOA</button>
                      <button type="button" class="story-preset is-tva" data-story-tva="19.25">19,25 % CEMAC</button>
                      <button type="button" class="story-preset is-tva" data-story-tva="0">0 % Export</button>
                    </div>
                  </div>
                </div>

                <div class="story-stage-body">
                  <!-- Pane 0: Facture -->
                  <div class="story-pane is-active" data-story-pane="0">
                    <div class="story-doc">
                      <div class="story-doc-row"><span>Montant Brut HT</span><b data-sv="brut">1 000 000 F CFA</b></div>
                      <div class="story-doc-row is-accent"><span>Remise commerciale (5 %)</span><b data-sv="remise">− 50 000 F CFA</b></div>
                      <div class="story-doc-row is-sub"><span>Net commercial (Base HT)</span><b data-sv="net">950 000 F CFA</b></div>
                      <div class="story-doc-row"><span>TVA collectée (<span data-sv="tva_rate">18 %</span>)</span><b data-sv="tva">+ 171 000 F CFA</b></div>
                      <div class="story-doc-total"><span>NET À PAYER TTC</span><strong data-sv="ttc">1 121 000 F CFA</strong></div>
                    </div>
                  </div>

                  <!-- Pane 1: Journal -->
                  <div class="story-pane" data-story-pane="1">
                    <div class="story-journal">
                      <div class="story-j-head"><span>Compte</span><span>Intitulé SYSCOHADA</span><span>Débit</span><span>Crédit</span></div>
                      <div class="story-j-row is-d"><code>411</code><span>Clients</span><b data-sv="ttc_n">1 121 000</b><span></span></div>
                      <div class="story-j-row is-c"><code>701</code><span>Ventes de marchandises</span><span></span><b data-sv="net_n">950 000</b></div>
                      <div class="story-j-row is-c"><code>4431</code><span>TVA facturée sur ventes</span><span></span><b data-sv="tva_n">171 000</b></div>
                      <div class="story-j-foot"><span>Contrôle partie double</span><strong data-sv="eq">1 121 000 = 1 121 000</strong></div>
                    </div>
                  </div>

                  <!-- Pane 2: Grand-Livre (Comptes en T) -->
                  <div class="story-pane" data-story-pane="2">
                    <div class="story-tgrid">
                      <div class="story-tcard">
                        <div class="story-thead">411 Clients</div>
                        <div class="story-tcols"><div><small>D</small><b data-sv="ttc_n">1 121 000</b></div><div><small>C</small><span>—</span></div></div>
                        <div class="story-tfoot">SD : <span data-sv="ttc_n">1 121 000</span></div>
                      </div>
                      <div class="story-tcard">
                        <div class="story-thead">701 Ventes</div>
                        <div class="story-tcols"><div><small>D</small><span>—</span></div><div><small>C</small><b data-sv="net_n">950 000</b></div></div>
                        <div class="story-tfoot">SC : <span data-sv="net_n">950 000</span></div>
                      </div>
                      <div class="story-tcard">
                        <div class="story-thead">4431 TVA fact.</div>
                        <div class="story-tcols"><div><small>D</small><span>—</span></div><div><small>C</small><b data-sv="tva_n">171 000</b></div></div>
                        <div class="story-tfoot">SC : <span data-sv="tva_n">171 000</span></div>
                      </div>
                    </div>
                  </div>

                  <!-- Pane 3: Bilan équilibré -->
                  <div class="story-pane" data-story-pane="3">
                    <div class="story-bilan">
                      <div class="story-bilan-col">
                        <div class="story-bilan-h">ACTIF (Emplois)</div>
                        <div class="story-bilan-item"><span>Créances clients (411)</span><b data-sv="ttc_n">1 121 000</b></div>
                        <div class="story-bilan-bar"><i style="width:100%"></i></div>
                        <div class="story-bilan-tot"><span>Total Actif</span><strong data-sv="ttc">1 121 000 F CFA</strong></div>
                      </div>
                      <div class="story-bilan-col">
                        <div class="story-bilan-h">PASSIF (Ressources)</div>
                        <div class="story-bilan-item"><span>Résultat net (131)</span><b data-sv="net_n">950 000</b></div>
                        <div class="story-bilan-item"><span>État, TVA facturée (4431)</span><b data-sv="tva_n">171 000</b></div>
                        <div class="story-bilan-bar is-split"><i id="storyBarNet" style="width:84.7%"></i><em id="storyBarTva" style="width:15.3%"></em></div>
                        <div class="story-bilan-tot"><span>Total Passif</span><strong data-sv="ttc">1 121 000 F CFA</strong></div>
                      </div>
                    </div>
                    <div class="story-cert-bar">
                      <span class="story-stamp" id="storyStamp">CONFORME SYSCOHADA RÉVISÉ</span>
                      <div class="story-cert-actions">
                        <button type="button" class="story-action-btn" id="btnStoryCopy">Copier l'écriture</button>
                        <a class="story-action-link" href="#/outils/facture">Ouvrir le simulateur</a>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="story-stage-progress" aria-hidden="true">
                  <i id="storyStageBar"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section home-band">
        <div class="wrap">
          <div class="section-head">
            <div>
              <span class="eyebrow">Index du programme · ${esc(C.short)}</span>
              <h2>Les ${total} chapitres du cours</h2>
              <p>${esc(C.subtitle)}, conforme au référentiel SYSCOHADA révisé.</p>
            </div>
            <a class="btn btn-outline btn-sm" href="#/cours/${C.chapters[0].id}">Ouvrir le manuel ${icon("arrowR", "ic-sm")}</a>
          </div>
          <div class="chapter-grid chapter-grid-editorial" id="homeChapterGrid">
            ${C.chapters.map((c, i) => `
              <a class="chapter-card${i >= 6 ? " home-extra-ch" : ""}" href="#/cours/${c.id}"${i >= 6 ? " hidden" : ""}>
                <span class="num">Chapitre ${String(i + 1).padStart(2, "0")}
                  ${state.read.has(c.id) ? `<span class="pill ok">${icon("check", "ic-sm")} Lu</span>` : c.key ? `<span class="pill">Essentiel</span>` : ""}
                </span>
                <h3>${esc(c.title)}</h3>
                <p>${esc(c.summary)}</p>
                <span class="meta">${icon("clock", "ic-sm")} ${c.minutes} min de lecture</span>
              </a>`).join("")}
          </div>
          ${total > 6 ? `
            <div class="home-more-wrap">
              <button type="button" class="btn btn-outline" id="btnToggleAllChapters">Afficher les ${total} chapitres</button>
            </div>` : ""}
        </div>
      </section>

      <section class="section home-band-tinted">
        <div class="wrap">
          <div class="section-head">
            <div>
              <span class="eyebrow">Atelier Pratique · ${TOOLS.length} simulateurs</span>
              <h2>Apprendre en manipulant</h2>
              <p>Six outils phares pour ancrer vos réflexes d'auditeur, parmi ${TOOLS.length} simulateurs disponibles gratuitement.</p>
            </div>
            <a class="btn btn-outline btn-sm" href="#/outils">Voir les ${TOOLS.length} outils ${icon("arrowR", "ic-sm")}</a>
          </div>
          <div class="feature-grid">
            ${TOOLS.slice(0, 6).map((t) => `
              <a class="feature feature-editorial" href="#/outils/${t.id}">
                <div class="feature-ic">${icon(t.icon)}</div>
                <h3>${t.label}</h3>
                <p>${t.desc}</p>
              </a>`).join("")}
          </div>
        </div>
      </section>

      <section class="section home-band" style="padding-bottom:76px">
        <div class="wrap">
          <div class="section-head" style="margin-bottom:20px">
            <div>
              <span class="eyebrow">Entraînement rapide</span>
              <h2>Testez vos réflexes en 10 secondes</h2>
              <p>Une question tirée des examens SYSCOHADA avec correction immédiate.</p>
            </div>
            <a class="btn btn-outline btn-sm" href="#/quiz">Lancer un quiz complet ${icon("arrowR", "ic-sm")}</a>
          </div>
          <div class="challenge-banner fade-in" id="homeChallengeBox" style="margin-bottom:36px"></div>

          <div class="home-cta-band">
            <div class="home-cta-copy">
              <span class="home-cta-kicker">Réussite aux examens · L1, L2, L3 &amp; BTS</span>
              <h2>Préparez vos partiels SYSCOHADA avec une longueur d'avance</h2>
              <p>Accédez gratuitement aux cours, exercices et simulateurs, ou débloquez le générateur d'épreuves et corrigés PDF en illimité avec le Pass Examen.</p>
              <div class="home-trust-row">
                <span>Conforme SYSCOHADA révisé</span>
                <span>Installable hors connexion (PWA)</span>
                <span>Activation Mobile Money immédiate</span>
              </div>
            </div>
            <div class="home-cta-actions">
              <a class="btn btn-hero-gold btn-sheen" href="#/cours/${next.id}">${read ? "Poursuivre ma révision" : "Commencer gratuitement"} ${icon("arrowR", "ic-sm")}</a>
              <a class="btn btn-hero-glass" href="#/dashboard">Découvrir les Pass Examen</a>
            </div>
          </div>
        </div>
      </section>`;

    $$("[data-pick-level]", app).forEach((btn) => {
      btn.addEventListener("click", () => switchLevel(btn.dataset.pickLevel));
    });

    const btnMoreCh = $("#btnToggleAllChapters", app);
    if (btnMoreCh) {
      let expanded = false;
      btnMoreCh.addEventListener("click", () => {
        expanded = !expanded;
        $$(".home-extra-ch", app).forEach((card) => { card.hidden = !expanded; });
        btnMoreCh.textContent = expanded ? "Réduire la liste" : `Afficher les ${total} chapitres`;
      });
    }

    // Simulateur d'écriture SYSCOHADA interactif dans le Hero
    const LEDGER_CASES = {
      vente: {
        code: "411 / 701",
        title: "Vente de marchandises (TVA 18 %)",
        debit: [["411 Clients", "1 180 000"]],
        credit: [["701 Ventes HT", "1 000 000"], ["4431 TVA 18 %", "180 000"]],
        total: "1 180 000 F CFA"
      },
      amort: {
        code: "681 / 284",
        title: "Dotation aux amortissements (Inventaire)",
        debit: [["681 Dot. amort.", "1 500 000"]],
        credit: [["2845 Amort. mat.", "1 500 000"]],
        total: "1 500 000 F CFA"
      },
      paie: {
        code: "661 / 422",
        title: "Comptabilisation Paie Bénin (CNSS & ITS)",
        debit: [["661 Salaires bruts", "500 000"]],
        credit: [["422 Net à payer", "432 000"], ["431 / 447 CNSS+ITS", "68 000"]],
        total: "500 000 F CFA"
      }
    };
    const renderHeroLedger = (key) => {
      const c = LEDGER_CASES[key] || LEDGER_CASES.vente;
      const codeEl = $("#hlCode", app), titleEl = $("#hlTitle", app), dEl = $("#hlDebit", app), cEl = $("#hlCredit", app), tEl = $("#hlTotal", app);
      if (!dEl) return;
      codeEl.textContent = c.code;
      titleEl.textContent = c.title;
      dEl.innerHTML = c.debit.map(([l, v]) => `<div class="ledger-row"><span>${esc(l)}</span><span>${esc(v)}</span></div>`).join("");
      cEl.innerHTML = c.credit.map(([l, v]) => `<div class="ledger-row"><span>${esc(l)}</span><span>${esc(v)}</span></div>`).join("");
      tEl.textContent = c.total;
    };
    renderHeroLedger("vente");
    $$("[data-ledger-case]", app).forEach((tab) => {
      tab.addEventListener("click", () => {
        $$("[data-ledger-case]", app).forEach((b) => b.classList.remove("active"));
        tab.classList.add("active");
        renderHeroLedger(tab.dataset.ledgerCase);
      });
    });

    // Mini Défi Express SYSCOHADA sur l'accueil
    const chalBox = $("#homeChallengeBox", app);
    if (chalBox && C.questions && C.questions.length) {
      let qIdx = Math.floor(Math.random() * C.questions.length);
      const renderChallenge = () => {
        const q = C.questions[qIdx % C.questions.length];
        chalBox.innerHTML = `
          <div class="challenge-head">
            <div>
              <span class="bento-tag bento-tag-gold">Défi express · 10 secondes</span>
              <h3>${esc(q.q)}</h3>
            </div>
            <button class="btn btn-hero-glass btn-sm" id="btnNextChallenge" type="button">Autre question</button>
          </div>
          <div class="challenge-opts">
            ${(q.o || []).map((opt, idx) => `<button class="challenge-opt" type="button" data-copt="${idx}">${esc(opt)}</button>`).join("")}
          </div>
          <div class="challenge-fb" id="chalFb" hidden></div>`;

        $("#btnNextChallenge", chalBox).addEventListener("click", () => {
          qIdx = (qIdx + 1) % C.questions.length;
          renderChallenge();
        });
        $$("[data-copt]", chalBox).forEach((btn) => {
          btn.addEventListener("click", () => {
            const pick = Number(btn.dataset.copt);
            const ok = pick === Number(q.a);
            $$("[data-copt]", chalBox).forEach((b, i) => {
              b.disabled = true;
              if (i === Number(q.a)) b.classList.add("is-ok");
              else if (i === pick && !ok) b.classList.add("is-bad");
            });
            const fb = $("#chalFb", chalBox);
            fb.hidden = false;
            fb.innerHTML = `<strong>${ok ? "Exact !" : "Pas tout à fait."}</strong> ${esc(q.e || "")}`;
          });
        });
      };
      renderChallenge();
    }

    // Scrollytelling SYSCOHADA + Scroll-Scrub GPU 60 FPS (Hero + Rail + Révélations)
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const heroStage = $(".hero-stage", app);
    const storySection = $("#homeStorySection", app);
    const storyStage = $("#homeStoryStage", app);
    const storyRailFill = $("#storyRailFill", app);
    const storyStageBar = $("#storyStageBar", app);
    const storyKicker = $("#storyStageKicker", app);
    const storyTitle = $("#storyStageTitle", app);
    const storyPct = $("#storyStagePct", app);
    const storySteps = $$("[data-story-step]", app);
    const storyPanes = $$("[data-story-pane]", app);
    const storyMTabs = $$("[data-story-jump]", app);

    const STORY_META = [
      ["ACTE 01 / 04 · PIÈCE JUSTIFICATIVE", "Facture de Doit n° F-2026-042", "01 / 04"],
      ["ACTE 02 / 04 · LIVRE-JOURNAL", "Écriture en partie double SYSCOHADA", "02 / 04"],
      ["ACTE 03 / 04 · GRAND-LIVRE", "Ventilation en comptes en T", "03 / 04"],
      ["ACTE 04 / 04 · ÉTATS FINANCIERS", "Équilibre Bilan & Résultat net", "04 / 04"]
    ];
    let activeStoryStep = 0;
    let currentBrut = 1000000;
    let currentTvaRate = 18;
    const storyScaleBeam = $("#storyScaleBeam", app);
    const storyRange = $("#storyAmountRange", app);
    const storyAmountLive = $("#storyAmountLive", app);
    const storyPresets = $$("[data-story-amt]", app);
    const storyTvaBtns = $$("[data-story-tva]", app);
    const storyBarNet = $("#storyBarNet", app);
    const storyBarTva = $("#storyBarTva", app);
    const btnStoryCopy = $("#btnStoryCopy", app);
    const storyStamp = $("#storyStamp", app);

    const pulseScale = () => {
      if (!storyScaleBeam || reduceMotion) return;
      storyScaleBeam.classList.remove("is-wobble");
      void storyScaleBeam.offsetWidth;
      storyScaleBeam.classList.add("is-wobble");
    };

    const computeStoryState = () => {
      const brut = Math.max(200000, Math.min(5000000, Number(currentBrut) || 1000000));
      const rate = Math.max(0, Number(currentTvaRate) || 0);
      const remise = Math.round(brut * 0.05);
      const net = brut - remise;
      const tva = Math.round(net * (rate / 100));
      const ttc = net + tva;
      return { brut, rate, remise, net, tva, ttc };
    };

    const updateStoryNumbers = (brutVal, tvaVal) => {
      if (brutVal !== undefined) currentBrut = Number(brutVal);
      if (tvaVal !== undefined) currentTvaRate = Number(tvaVal);
      const { brut, rate, remise, net, tva, ttc } = computeStoryState();
      const f = (n) => Number(n).toLocaleString("fr-FR");
      const rateLbl = `${String(rate).replace(".", ",")} %`;
      const map = {
        brut: `${f(brut)} F CFA`,
        remise: `− ${f(remise)} F CFA`,
        net: `${f(net)} F CFA`,
        tva: `+ ${f(tva)} F CFA`,
        ttc: `${f(ttc)} F CFA`,
        ttc_n: f(ttc),
        net_n: f(net),
        tva_n: f(tva),
        tva_rate: rateLbl,
        eq: `${f(ttc)} = ${f(ttc)}`
      };
      if (storyAmountLive) storyAmountLive.textContent = `${f(brut)} F CFA`;
      $$("[data-sv]", app).forEach((el) => {
        const k = el.dataset.sv;
        if (map[k] !== undefined) el.textContent = map[k];
      });
      if (storyBarNet && storyBarTva && ttc > 0) {
        const netPct = ((net / ttc) * 100).toFixed(1);
        const tvaPct = ((tva / ttc) * 100).toFixed(1);
        storyBarNet.style.width = `${netPct}%`;
        storyBarTva.style.width = `${tvaPct}%`;
      }
      storyPresets.forEach((b) => b.classList.toggle("active", Number(b.dataset.storyAmt) === brut));
      storyTvaBtns.forEach((b) => b.classList.toggle("active", Number(b.dataset.storyTva) === rate));
      pulseScale();
    };

    if (storyRange) {
      storyRange.addEventListener("input", () => updateStoryNumbers(storyRange.value, undefined));
    }
    storyPresets.forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = Number(btn.dataset.storyAmt);
        if (storyRange) storyRange.value = String(v);
        updateStoryNumbers(v, undefined);
      });
    });
    storyTvaBtns.forEach((btn) => {
      btn.addEventListener("click", () => updateStoryNumbers(undefined, Number(btn.dataset.storyTva)));
    });

    if (btnStoryCopy) {
      btnStoryCopy.addEventListener("click", async () => {
        const { brut, rate, remise, net, tva, ttc } = computeStoryState();
        const f = (n) => Number(n).toLocaleString("fr-FR");
        const txt = [
          `ÉCRITURE SYSCOHADA — FACTURE DE VENTE (TVA ${String(rate).replace(".", ",")} %)`,
          `Brut HT : ${f(brut)} F CFA | Remise 5 % : -${f(remise)} | Net HT : ${f(net)} | TVA : ${f(tva)} | Net TTC : ${f(ttc)} F CFA`,
          `Débit  411  Clients ......................... ${f(ttc)}`,
          `Crédit 701  Ventes de marchandises .......... ${f(net)}`,
          `Crédit 4431 TVA facturée sur ventes ......... ${f(tva)}`,
          `Contrôle : Débit (${f(ttc)}) = Crédit (${f(ttc)}) — Écart 0 F CFA`
        ].join("\n");
        try {
          await navigator.clipboard.writeText(txt);
          toast("Écriture SYSCOHADA copiée dans le presse-papiers.");
        } catch (_) {
          toast("Copie impossible sur ce navigateur.");
        }
      });
    }

    const setStoryStep = (idx) => {
      const n = Math.max(0, Math.min(STORY_META.length - 1, idx));
      if (n === activeStoryStep && storyStage && storyStage.dataset.activeStep === String(n)) return;
      activeStoryStep = n;
      if (storyStage) storyStage.dataset.activeStep = String(n);
      if (storyKicker) storyKicker.textContent = STORY_META[n][0];
      if (storyTitle) storyTitle.textContent = STORY_META[n][1];
      if (storyPct) storyPct.textContent = STORY_META[n][2];
      storySteps.forEach((el, i) => el.classList.toggle("is-active", i === n));
      storyPanes.forEach((el, i) => el.classList.toggle("is-active", i === n));
      storyMTabs.forEach((el, i) => el.classList.toggle("active", i === n));
      if (storyStageBar) storyStageBar.style.transform = `scaleX(${(n + 1) / STORY_META.length})`;
      pulseScale();
      if (n === 3 && storyStamp) {
        storyStamp.classList.remove("is-stamped");
        void storyStamp.offsetWidth;
        storyStamp.classList.add("is-stamped");
      }
    };

    // Micro-perspective 3D subtile au survol du panneau sur ordinateur
    const onStageMove = (e) => {
      if (!storyStage || reduceMotion || window.innerWidth <= 900) return;
      const r = storyStage.getBoundingClientRect();
      const x = (e.clientX - r.left) / Math.max(r.width, 1) - 0.5;
      const y = (e.clientY - r.top) / Math.max(r.height, 1) - 0.5;
      storyStage.style.transform = `perspective(1100px) rotateY(${(x * 2.8).toFixed(2)}deg) rotateX(${(-y * 2.2).toFixed(2)}deg)`;
    };
    const onStageLeave = () => {
      if (storyStage) storyStage.style.transform = "";
    };
    if (storyStage) {
      storyStage.addEventListener("mousemove", onStageMove);
      storyStage.addEventListener("mouseleave", onStageLeave);
    }

    storySteps.forEach((el) => {
      const idx = Number(el.dataset.storyStep);
      el.addEventListener("click", () => setStoryStep(idx));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStoryStep(idx); }
      });
    });
    storyMTabs.forEach((btn) => {
      btn.addEventListener("click", () => setStoryStep(Number(btn.dataset.storyJump)));
    });
    setStoryStep(0);

    let rafId = 0;
    const updateScrollScrub = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;

      // 1. Hero scroll-scrub GPU (parallaxe douce)
      if (heroStage && !reduceMotion) {
        const rect = heroStage.getBoundingClientRect();
        const heroH = Math.max(rect.height, 1);
        const progress = Math.max(0, Math.min(1, -rect.top / heroH));
        heroStage.style.setProperty("--hero-scrub", progress.toFixed(4));
      }

      // 2. Scrollytelling rail & détection d'étape active au scroll
      if (storySection) {
        const sRect = storySection.getBoundingClientRect();
        const span = Math.max(sRect.height - vh * 0.55, 1);
        const raw = (-sRect.top + vh * 0.25) / span;
        const clamped = Math.max(0, Math.min(1, raw));
        if (storyRailFill) storyRailFill.style.transform = `scaleY(${Math.max(0.08, clamped).toFixed(4)})`;

        if (window.innerWidth > 900 && storySteps.length) {
          const anchor = vh * 0.42;
          let bestIdx = activeStoryStep;
          let bestDist = Infinity;
          storySteps.forEach((stepEl, i) => {
            const r = stepEl.getBoundingClientRect();
            const center = r.top + r.height * 0.5;
            const d = Math.abs(center - anchor);
            if (d < bestDist) { bestDist = d; bestIdx = i; }
          });
          setStoryStep(bestIdx);
        }
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScrollScrub);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateScrollScrub();

    // Révélation progressive fluide des cartes au scroll
    let revealObs = null;
    const revealTargets = $$(".bento-card, .level-card", app);
    if (!reduceMotion && "IntersectionObserver" in window && revealTargets.length) {
      revealTargets.forEach((el, i) => {
        el.classList.add("scrub-reveal");
        el.style.setProperty("--reveal-delay", `${Math.min(i * 55, 220)}ms`);
      });
      revealObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
      revealTargets.forEach((el) => revealObs.observe(el));
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (revealObs) revealObs.disconnect();
    };
  }

  /* Schémas pédagogiques SVG intégrés en code */
  function renderChapterSchema(chId) {
    if (chId === "partie-double" || chId === "compte") {
      return `
        <figure class="schema-card" aria-label="Schéma de la partie double">
          <div class="schema-head">
            <strong>Schéma repère : Principe de la Partie Double</strong>
            <span>Emplois = Ressources</span>
          </div>
          <svg class="schema-svg" viewBox="0 0 640 190" fill="none" role="img" aria-label="Équilibre Débit égal Crédit">
            <rect x="20" y="24" width="230" height="142" rx="12" fill="var(--brand-soft)" stroke="var(--debit)" stroke-width="1.8"/>
            <text x="135" y="54" text-anchor="middle" fill="var(--debit)" font-family="Inter, sans-serif" font-size="14" font-weight="700">DÉBIT (Emploi)</text>
            <line x1="40" y1="68" x2="230" y2="68" stroke="var(--line)" stroke-width="1.2"/>
            <text x="135" y="96" text-anchor="middle" fill="var(--ink)" font-family="Inter, sans-serif" font-size="12.5">Destination du flux</text>
            <text x="135" y="118" text-anchor="middle" fill="var(--muted)" font-family="Inter, sans-serif" font-size="11.5">+ Actif · + Charges (Cl. 2, 3, 6)</text>
            <text x="135" y="142" text-anchor="middle" fill="var(--muted)" font-family="Inter, sans-serif" font-size="11.5">- Passif · - Produits</text>

            <circle cx="320" cy="95" r="28" fill="var(--surface-2)" stroke="var(--gold)" stroke-width="2"/>
            <text x="320" y="102" text-anchor="middle" fill="var(--gold)" font-family="Inter, sans-serif" font-size="24" font-weight="700">=</text>
            <path d="M255 95H286M354 95H385" stroke="var(--muted)" stroke-width="2" stroke-linecap="round"/>

            <rect x="390" y="24" width="230" height="142" rx="12" fill="var(--bad-soft)" stroke="var(--credit)" stroke-width="1.8"/>
            <text x="505" y="54" text-anchor="middle" fill="var(--credit)" font-family="Inter, sans-serif" font-size="14" font-weight="700">CRÉDIT (Ressource)</text>
            <line x1="410" y1="68" x2="600" y2="68" stroke="var(--line)" stroke-width="1.2"/>
            <text x="505" y="96" text-anchor="middle" fill="var(--ink)" font-family="Inter, sans-serif" font-size="12.5">Origine du flux</text>
            <text x="505" y="118" text-anchor="middle" fill="var(--muted)" font-family="Inter, sans-serif" font-size="11.5">+ Passif · + Produits (Cl. 1, 7)</text>
            <text x="505" y="142" text-anchor="middle" fill="var(--muted)" font-family="Inter, sans-serif" font-size="11.5">- Actif · - Charges</text>
          </svg>
        </figure>`;
    }
    if (chId === "bilan" || chId === "cadre") {
      return `
        <figure class="schema-card" aria-label="Structure du Bilan SYSCOHADA">
          <div class="schema-head">
            <strong>Schéma repère : Structure du Bilan SYSCOHADA</strong>
            <span>Total Actif = Total Passif</span>
          </div>
          <svg class="schema-svg" viewBox="0 0 640 215" fill="none" role="img" aria-label="Grandes masses du Bilan SYSCOHADA">
            <rect x="18" y="16" width="290" height="32" rx="8" fill="var(--debit)"/>
            <text x="163" y="37" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="13" font-weight="700">ACTIF (Emplois)</text>

            <rect x="332" y="16" width="290" height="32" rx="8" fill="var(--credit)"/>
            <text x="477" y="37" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="13" font-weight="700">PASSIF (Ressources)</text>

            <rect x="18" y="56" width="290" height="46" rx="8" fill="var(--brand-soft)" stroke="var(--line)"/>
            <text x="32" y="76" fill="var(--ink)" font-family="Inter, sans-serif" font-size="12.5" font-weight="700">Actif Immobilisé (Classe 2)</text>
            <text x="32" y="93" fill="var(--muted)" font-family="Inter, sans-serif" font-size="11">Biens durables : terrains, matériel, titres</text>

            <rect x="18" y="108" width="290" height="46" rx="8" fill="var(--surface-2)" stroke="var(--line)"/>
            <text x="32" y="128" fill="var(--ink)" font-family="Inter, sans-serif" font-size="12.5" font-weight="700">Actif Circulant (Classes 3 &amp; 4)</text>
            <text x="32" y="145" fill="var(--muted)" font-family="Inter, sans-serif" font-size="11">Stocks, créances clients (411)</text>

            <rect x="18" y="160" width="290" height="40" rx="8" fill="var(--ok-soft)" stroke="var(--line)"/>
            <text x="32" y="185" fill="var(--ok)" font-family="Inter, sans-serif" font-size="12.5" font-weight="700">Trésorerie-Actif (Classe 5 : Banque, Caisse)</text>

            <rect x="332" y="56" width="290" height="58" rx="8" fill="var(--gold-soft)" stroke="var(--line)"/>
            <text x="346" y="79" fill="var(--ink)" font-family="Inter, sans-serif" font-size="12.5" font-weight="700">Ressources Stables (Classe 1)</text>
            <text x="346" y="98" fill="var(--muted)" font-family="Inter, sans-serif" font-size="11">Capitaux propres (10-13) + Emprunts (16)</text>

            <rect x="332" y="120" width="290" height="36" rx="8" fill="var(--surface-2)" stroke="var(--line)"/>
            <text x="346" y="143" fill="var(--ink)" font-family="Inter, sans-serif" font-size="12.5" font-weight="700">Passif Circulant (Classe 4 : Fourn., État)</text>

            <rect x="332" y="162" width="290" height="38" rx="8" fill="var(--bad-soft)" stroke="var(--line)"/>
            <text x="346" y="186" fill="var(--credit)" font-family="Inter, sans-serif" font-size="12.5" font-weight="700">Trésorerie-Passif (Classe 5 : Découverts)</text>
          </svg>
        </figure>`;
    }
    if (chId === "facture" || chId === "tva") {
      return `
        <figure class="schema-card" aria-label="Circuit de calcul d'une facture">
          <div class="schema-head">
            <strong>Schéma repère : Cascade de la Facture de Doit</strong>
            <span>TVA Bénin : 18 %</span>
          </div>
          <svg class="schema-svg" viewBox="0 0 640 130" fill="none" role="img" aria-label="Brut moins réductions commerciales donne Net Commercial moins escompte donne Net Financier plus TVA 18% donne Net à Payer">
            <rect x="14" y="34" width="102" height="62" rx="10" fill="var(--surface-2)" stroke="var(--line)"/>
            <text x="65" y="61" text-anchor="middle" fill="var(--ink)" font-family="Inter, sans-serif" font-size="12" font-weight="700">Montant Brut</text>
            <text x="65" y="79" text-anchor="middle" fill="var(--muted)" font-family="Inter, sans-serif" font-size="10.5">- RRR</text>

            <path d="M120 65H136" stroke="var(--muted)" stroke-width="2" stroke-linecap="round"/>

            <rect x="140" y="34" width="114" height="62" rx="10" fill="var(--brand-soft)" stroke="var(--brand)"/>
            <text x="197" y="61" text-anchor="middle" fill="var(--brand)" font-family="Inter, sans-serif" font-size="12" font-weight="700">Net Commercial</text>
            <text x="197" y="79" text-anchor="middle" fill="var(--muted)" font-family="Inter, sans-serif" font-size="10.5">- Escompte</text>

            <path d="M258 65H274" stroke="var(--muted)" stroke-width="2" stroke-linecap="round"/>

            <rect x="278" y="34" width="108" height="62" rx="10" fill="var(--surface-2)" stroke="var(--line)"/>
            <text x="332" y="61" text-anchor="middle" fill="var(--ink)" font-family="Inter, sans-serif" font-size="12" font-weight="700">Net Financier</text>
            <text x="332" y="79" text-anchor="middle" fill="var(--muted)" font-family="Inter, sans-serif" font-size="10.5">+ Port HT</text>

            <path d="M390 65H406" stroke="var(--muted)" stroke-width="2" stroke-linecap="round"/>

            <rect x="410" y="34" width="96" height="62" rx="10" fill="var(--gold-soft)" stroke="var(--gold)"/>
            <text x="458" y="61" text-anchor="middle" fill="var(--gold)" font-family="Inter, sans-serif" font-size="12" font-weight="700">+ TVA 18 %</text>
            <text x="458" y="79" text-anchor="middle" fill="var(--muted)" font-family="Inter, sans-serif" font-size="10.5">+ Emballages</text>

            <path d="M510 65H526" stroke="var(--muted)" stroke-width="2" stroke-linecap="round"/>

            <rect x="530" y="34" width="96" height="62" rx="10" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.6"/>
            <text x="578" y="61" text-anchor="middle" fill="var(--ok)" font-family="Inter, sans-serif" font-size="12" font-weight="700">Net à Payer</text>
            <text x="578" y="79" text-anchor="middle" fill="var(--muted)" font-family="Inter, sans-serif" font-size="10.5">TTC (411/401)</text>
          </svg>
        </figure>`;
    }
    return "";
  }

  /* ============================================================
     COURS
     ============================================================ */
  function viewCourse(id) {
    if (id && chapterIndex(id) < 0) {
      const foundLvl = LEVEL_ORDER.find(l => LEVELS_MAP[l].chapters.some(c => c.id === id));
      if (foundLvl && foundLvl !== currentLevelId) setLevelInternal(foundLvl);
    }
    let i = chapterIndex(id);
    if (i < 0) i = Math.max(0, chapterIndex(store.get("last", "")));
    const ch = C.chapters[i];
    store.set("last", ch.id);

    // Mise à jour dynamique SEO / Open Graph pour le chapitre courant
    const seoTitle = `${ch.title} — ${C.course?.shortTitle || "Compta Guide"} (SYSCOHADA)`;
    const seoDesc = String(ch.content || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 155) || "Cours de comptabilité SYSCOHADA révisé (L1, L2, L3) sur Compta Guide.";
    document.title = seoTitle;
    const setMeta = (sel, val) => { const el = document.querySelector(sel); if (el) el.setAttribute("content", val); };
    setMeta('meta[name="description"]', seoDesc);
    setMeta('meta[property="og:title"]', seoTitle);
    setMeta('meta[property="og:description"]', seoDesc);

    const prev = C.chapters[i - 1], next = C.chapters[i + 1];

    app.innerHTML = `
      <div class="wrap course">
        <aside class="toc" aria-label="Sommaire">
          <div class="toc-title">Sommaire</div>
          <div class="toc-progress" id="tocProgress"></div>
          <ol id="tocList"></ol>
        </aside>

        <article class="article fade-in">
          <div class="toc-mobile">
            <label class="toc-title" for="chSelect">Chapitre</label>
            <select class="input" id="chSelect">
              ${C.chapters.map((c, k) => `<option value="${c.id}" ${k === i ? "selected" : ""}>${k + 1}. ${esc(c.title)}</option>`).join("")}
            </select>
          </div>

          <header class="article-head">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
              <div>
                <span class="eyebrow">Chapitre ${i + 1} sur ${C.chapters.length}</span>
                <h1>${esc(ch.title)}</h1>
                <div class="meta">${icon("clock", "ic-sm")} ${ch.minutes} min de lecture ${ch.key ? '<span class="pill">Essentiel</span>' : ""}</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
                <button class="btn btn-outline btn-sm" id="btn-audio-play" type="button" title="Écouter ce chapitre (synthèse vocale hors-ligne)">
                  <svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
                  <span id="audio-text">Écouter</span>
                </button>
                <select class="input" id="audio-rate" aria-label="Vitesse de lecture" style="height:38px;width:auto;padding:0 10px;font-size:13px">
                  <option value="1">1x</option>
                  <option value="1.25">1,25x</option>
                  <option value="1.5">1,5x</option>
                </select>
                <div class="font-size-ctrl" role="group" aria-label="Taille du texte">
                  <button type="button" id="btn-font-dec" title="Réduire la taille du texte">A-</button>
                  <span class="font-scale-val" id="font-scale-label">100%</span>
                  <button type="button" id="btn-font-inc" title="Agrandir la taille du texte">A+</button>
                </div>
                <button class="btn btn-outline btn-sm" id="btn-zen-mode" type="button" title="Activer / désactiver le mode focus sans distraction">
                  <svg class="ic" viewBox="0 0 24 24"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  <span id="zen-text">Mode Focus</span>
                </button>
              </div>
            </div>
          </header>

          ${renderChapterSchema(ch.id)}
          <div class="prose" id="prose">${ch.content}</div>

          <section class="panel notes-panel" style="margin:28px 0 20px 0;padding:18px 20px;border:1px solid var(--line);border-radius:14px;background:var(--surface)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
              <strong style="font-size:15px;color:var(--fg)">Mon carnet de notes sur ce chapitre</strong>
              <span id="notesStatus" style="font-size:12px;color:var(--muted)">Stocké localement sur votre appareil</span>
            </div>
            <textarea class="input" id="chapterNotes" data-clarity-mask="true" rows="4" placeholder="Notez ici vos remarques de cours, astuces de calcul ou questions à revoir..." style="width:100%;resize:vertical;font-family:inherit;padding:12px;line-height:1.5">${esc((state.notes && state.notes[ch.id]) || "")}</textarea>
            <div style="display:flex;justify-content:flex-end;margin-top:8px">
              <button class="btn btn-ghost btn-sm" id="btnClearNote" type="button">Effacer la note</button>
            </div>
          </section>

          <div class="article-actions">
            <p id="readText"></p>
            <button class="btn btn-primary" id="markRead" type="button"></button>
          </div>

          <nav class="pager" aria-label="Chapitres précédent et suivant">
            ${prev ? `<a class="prev" href="#/cours/${prev.id}"><small>Précédent</small><b>${esc(prev.title)}</b></a>` : ""}
            ${next
              ? `<a class="next" href="#/cours/${next.id}"><small>Suivant</small><b>${esc(next.title)}</b></a>`
              : `<a class="next" href="#/quiz"><small>Étape suivante</small><b>Passer au quiz</b></a>`}
          </nav>
        </article>
      </div>`;

    // Tableaux défilants sur mobile
    $$("#prose table").forEach((t) => {
      const w = document.createElement("div");
      w.className = "table-wrap";
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });

    // Liens vers les outils
    $$("#prose .tool-link").forEach((el) => {
      el.setAttribute("role", "link");
      el.tabIndex = 0;
      const go = () => { location.hash = "#/outils/" + el.dataset.tool; };
      el.addEventListener("click", go);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    });

    $("#chSelect").addEventListener("change", (e) => { location.hash = "#/cours/" + e.target.value; });

    // Carnet de notes personnel (sauvegarde locale automatique)
    const notesInput = $("#chapterNotes");
    const notesStatus = $("#notesStatus");
    if (notesInput) {
      notesInput.addEventListener("input", () => {
        if (!state.notes) state.notes = {};
        const val = notesInput.value.slice(0, 2500);
        if (val.trim()) state.notes[ch.id] = val;
        else delete state.notes[ch.id];
        saveNotes();
        if (notesStatus) notesStatus.textContent = "Note enregistrée";
      });
    }
    const btnClearNote = $("#btnClearNote");
    if (btnClearNote && notesInput) {
      btnClearNote.addEventListener("click", () => {
        notesInput.value = "";
        if (state.notes) delete state.notes[ch.id];
        saveNotes();
        if (notesStatus) notesStatus.textContent = "Note effacée";
      });
    }

    const updateRead = () => {
      const isRead = state.read.has(ch.id);
      const count = C.chapters.filter((c) => state.read.has(c.id)).length;
      const pct = Math.round((count / C.chapters.length) * 100);
      $("#tocProgress").innerHTML = `<div class="bar"><i style="width:${pct}%"></i></div><small>${count} sur ${C.chapters.length} chapitres lus</small>`;
      $("#tocList").innerHTML = C.chapters.map((c, k) => `
        <li><a href="#/cours/${c.id}" class="${k === i ? "active" : ""}" ${k === i ? 'aria-current="page"' : ""}>
          <span class="n">${String(k + 1).padStart(2, "0")}</span>
          <span>${esc(c.title)}</span>
          <span class="check ${state.read.has(c.id) ? "done" : ""}">${state.read.has(c.id) ? icon("check") : ""}</span>
        </a></li>`).join("");
      const btn = $("#markRead");
      btn.className = "btn " + (isRead ? "btn-outline done" : "btn-primary");
      btn.innerHTML = isRead ? `${icon("check", "ic-sm")} Chapitre lu` : "Marquer comme lu";
      $("#readText").textContent = isRead ? "Vous pouvez annuler en cliquant à nouveau." : "Terminé ? Enregistrez votre progression.";
    };
    updateRead();

    $("#markRead").addEventListener("click", () => {
      if (state.read.has(ch.id)) state.read.delete(ch.id);
      else {
        state.read.add(ch.id);
        toast(state.read.size === C.chapters.length ? "Bravo, vous avez terminé tout le cours." : "Chapitre enregistré comme lu.");
        checkBadges();
      }
      saveRead();
      updateRead();
    });

    // Mode Audio / Lecture vocale hors-ligne (Web Speech API)
    const synth = window.speechSynthesis || null;
    let isSpeaking = false;
    const stopSpeech = () => {
      if (synth) { try { synth.cancel(); } catch (e) {} }
      isSpeaking = false;
      const at = $("#audio-text");
      if (at) at.textContent = "Écouter";
      const ab = $("#btn-audio-play");
      if (ab) { ab.classList.remove("btn-primary"); ab.classList.add("btn-outline"); }
    };
    const btnAudio = $("#btn-audio-play");
    if (btnAudio) {
      btnAudio.addEventListener("click", () => {
        if (!synth) {
          toast("La synthèse vocale n'est pas prise en charge par ce navigateur.");
          return;
        }
        if (isSpeaking) {
          stopSpeech();
          return;
        }
        const proseEl = $("#prose");
        const rawText = `${ch.title}. ` + (proseEl ? proseEl.textContent.replace(/\s+/g, " ").trim() : "");
        if (!rawText) return;
        try {
          synth.cancel();
          const utter = new SpeechSynthesisUtterance(rawText);
          utter.lang = "fr-FR";
          utter.rate = parseFloat($("#audio-rate").value) || 1;
          utter.onend = () => stopSpeech();
          utter.onerror = () => stopSpeech();
          isSpeaking = true;
          $("#audio-text").textContent = "Arrêter";
          btnAudio.classList.add("btn-primary");
          btnAudio.classList.remove("btn-outline");
          synth.speak(utter);
        } catch (e) {
          toast("Impossible de démarrer la lecture vocale.");
        }
      });
    }

    // Réglage de la taille du texte (A- / A+) mémorisé par utilisateur
    const FONT_STEPS = [0.9, 1, 1.12, 1.25];
    let fontScale = Number(store.get("fontScale", 1));
    if (!FONT_STEPS.includes(fontScale)) fontScale = 1;
    const applyFontScale = () => {
      const proseEl = $("#prose");
      if (proseEl) proseEl.style.setProperty("--prose-scale", String(fontScale));
      const lbl = $("#font-scale-label");
      if (lbl) lbl.textContent = Math.round(fontScale * 100) + "%";
      const dec = $("#btn-font-dec");
      const inc = $("#btn-font-inc");
      const idx = FONT_STEPS.indexOf(fontScale);
      if (dec) dec.disabled = idx <= 0;
      if (inc) inc.disabled = idx >= FONT_STEPS.length - 1;
    };
    applyFontScale();
    const btnFontDec = $("#btn-font-dec");
    const btnFontInc = $("#btn-font-inc");
    if (btnFontDec) {
      btnFontDec.addEventListener("click", () => {
        const idx = FONT_STEPS.indexOf(fontScale);
        if (idx > 0) {
          fontScale = FONT_STEPS[idx - 1];
          store.set("fontScale", fontScale);
          applyFontScale();
        }
      });
    }
    if (btnFontInc) {
      btnFontInc.addEventListener("click", () => {
        const idx = FONT_STEPS.indexOf(fontScale);
        if (idx < FONT_STEPS.length - 1) {
          fontScale = FONT_STEPS[idx + 1];
          store.set("fontScale", fontScale);
          applyFontScale();
        }
      });
    }

    // Mode Focus (lecture sans distraction)
    let isZen = false;
    const btnZen = $("#btn-zen-mode");
    if (btnZen) {
      btnZen.addEventListener("click", () => {
        isZen = !isZen;
        document.body.classList.toggle("zen-mode", isZen);
        $("#zen-text").textContent = isZen ? "Quitter Focus" : "Mode Focus";
        btnZen.classList.toggle("btn-primary", isZen);
        btnZen.classList.toggle("btn-outline", !isZen);
      });
    }

    // Barre de lecture
    const bar = $("#readProgress");
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (scrollY / h) * 100) : 0) + "%";
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      stopSpeech();
      document.body.classList.remove("zen-mode");
      removeEventListener("scroll", onScroll);
      bar.style.width = "0";
    };
  }

  /* ============================================================
     OUTILS
     ============================================================ */
  function viewTools(tid) {
    const t = TOOLS.find((x) => x.id === tid) || TOOLS[0];
    app.innerHTML = `
      <div class="wrap">
        <div class="page-head fade-in">
          <span class="eyebrow">Outils</span>
          <h1>S'exercer en manipulant</h1>
          <p>Chaque outil reprend une notion du cours. Modifiez les valeurs, observez le résultat, recommencez.</p>
        </div>
        <nav class="tabs" aria-label="Outils">
          ${TOOLS.map((x) => `<a class="tab ${x.id === t.id ? "active" : ""}" href="#/outils/${x.id}" ${x.id === t.id ? 'aria-current="page"' : ""}>${icon(x.icon, "ic-sm")} ${x.label}</a>`).join("")}
        </nav>
        <div id="toolBody" class="fade-in"></div>
      </div>`;
    const el = $("#toolBody");
    const map = {
      facture: toolFacture,
      "compte-t": toolCompteT,
      balance: toolBalance,
      amortissement: toolAmortissement,
      "fiche-stock": toolFicheStock,
      sig: toolSig,
      rapprochement: toolRapprochement,
      affectation: toolAffectation,
      "capital-dps": toolCapitalDps,
      "plan-comptable": toolPlanComptable,
      "guide-compte": toolGuideCompte,
      anomalies: toolAnomalies,
      fiches: toolFiches,
      bilan: toolBilan,
      "tva-declaration": toolTvaDeclaration,
      generator: toolGenerator
    };
    return (map[t.id] || toolFacture)(el);
  }


  /* ── Simulateur de Balance à 6 Colonnes ──────────────────── */
  function toolBalance(el) {
    const DEFAULT_ACCOUNTS = [
      { num: "101", name: "Capital social", siD: 0, siC: 5000000, mvD: 0, mvC: 0 },
      { num: "245", name: "Matériel de transport", siD: 3000000, siC: 0, mvD: 500000, mvC: 0 },
      { num: "401", name: "Fournisseurs", siD: 0, siC: 1200000, mvD: 800000, mvC: 600000 },
      { num: "411", name: "Clients", siD: 1500000, siC: 0, mvD: 1200000, mvC: 900000 },
      { num: "521", name: "Banques", siD: 2200000, siC: 0, mvD: 900000, mvC: 1300000 },
      { num: "601", name: "Achats de marchandises", siD: 0, siC: 0, mvD: 1000000, mvC: 0 },
      { num: "701", name: "Ventes de marchandises", siD: 0, siC: 0, mvD: 0, mvC: 1600000 }
    ];

    let accounts = JSON.parse(JSON.stringify(DEFAULT_ACCOUNTS));

    const draw = () => {
      let totSiD = 0, totSiC = 0, totMvD = 0, totMvC = 0, totSfD = 0, totSfC = 0;

      const rows = accounts.map(a => {
        totSiD += a.siD; totSiC += a.siC;
        totMvD += a.mvD; totMvC += a.mvC;
        const totalD = a.siD + a.mvD;
        const totalC = a.siC + a.mvC;
        const solde = totalD - totalC;
        const sfD = solde > 0 ? solde : 0;
        const sfC = solde < 0 ? Math.abs(solde) : 0;
        totSfD += sfD; totSfC += sfC;

        return `
          <tr>
            <td style="font-family:var(--mono);font-weight:700;color:var(--brand)">${a.num}</td>
            <td>${esc(a.name)}</td>
            <td class="num">${a.siD ? fmt(a.siD) : '-'}</td>
            <td class="num">${a.siC ? fmt(a.siC) : '-'}</td>
            <td class="num" style="color:var(--fg)">${a.mvD ? fmt(a.mvD) : '-'}</td>
            <td class="num" style="color:var(--fg)">${a.mvC ? fmt(a.mvC) : '-'}</td>
            <td class="num" style="font-weight:700;color:${sfD ? 'var(--ok)' : 'inherit'}">${sfD ? fmt(sfD) : '-'}</td>
            <td class="num" style="font-weight:700;color:${sfC ? 'var(--brand)' : 'inherit'}">${sfC ? fmt(sfC) : '-'}</td>
          </tr>`;
      }).join("");

      const isBalancedMv = Math.abs(totMvD - totMvC) < 1;
      const isBalancedSf = Math.abs(totSfD - totSfC) < 1;

      el.innerHTML = `
        <div class="tool">
          <div class="panel" style="grid-column:1 / -1">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px">
              <div>
                <h2>Balance Générale à 6 Colonnes (SYSCOHADA)</h2>
                <p class="sub" style="margin:4px 0 0 0">Vérification de la double égalité fondamentale et contrôle arithmétique avant bilan.</p>
              </div>
              <div style="display:flex;gap:10px;align-items:center">
                <span class="pill ${isBalancedMv && isBalancedSf ? 'ok' : 'ko'}" style="font-weight:700;padding:6px 14px">
                  ${isBalancedMv && isBalancedSf ? 'Double égalité équilibrée' : 'Déséquilibre détecté'}
                </span>
                <button class="btn btn-outline btn-sm" id="btn-reset-bal" type="button">
                  ${icon('refresh', 'ic-sm')} Réinitialiser
                </button>
              </div>
            </div>

            <div style="overflow-x:auto;margin-top:10px">
              <table class="journal-table" style="min-width:750px">
                <thead>
                  <tr>
                    <th rowspan="2" style="vertical-align:middle">N°</th>
                    <th rowspan="2" style="vertical-align:middle">Intitulé des comptes</th>
                    <th colspan="2" style="text-align:center;background:var(--bg-subtle)">Soldes initiaux</th>
                    <th colspan="2" style="text-align:center;background:var(--surface-2)">Mouvements de l'exercice</th>
                    <th colspan="2" style="text-align:center;background:var(--brand-soft)">Soldes finals (Clôture)</th>
                  </tr>
                  <tr>
                    <th style="text-align:right">Débit</th>
                    <th style="text-align:right">Crédit</th>
                    <th style="text-align:right">Débit</th>
                    <th style="text-align:right">Crédit</th>
                    <th style="text-align:right">Débiteur</th>
                    <th style="text-align:right">Créditeur</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows}
                  <tr style="background:var(--bg-subtle);font-weight:700;border-top:2px solid var(--fg)">
                    <td colspan="2">TOTAUX GÉNÉRAUX</td>
                    <td class="num">${fmt(totSiD)}</td>
                    <td class="num">${fmt(totSiC)}</td>
                    <td class="num">${fmt(totMvD)}</td>
                    <td class="num">${fmt(totMvC)}</td>
                    <td class="num" style="color:var(--ok)">${fmt(totSfD)}</td>
                    <td class="num" style="color:var(--brand)">${fmt(totSfC)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:16px;margin-top:20px">
              <div class="panel" style="background:var(--surface-2);border-radius:10px;padding:14px">
                <strong style="color:var(--fg);font-size:14px;display:block;margin-bottom:4px">1. Première égalité (Journal = Balance) :</strong>
                <p style="margin:0;font-size:13px;color:var(--ink-2);line-height:1.5">
                  Total Mouvements Débit (${fmt(totMvD)}) = Total Mouvements Crédit (${fmt(totMvC)}). Garantit qu'aucune écriture déséquilibrée n'a été saisie.
                </p>
              </div>
              <div class="panel" style="background:var(--surface-2);border-radius:10px;padding:14px">
                <strong style="color:var(--fg);font-size:14px;display:block;margin-bottom:4px">2. Deuxième égalité (Soldes de clôture) :</strong>
                <p style="margin:0;font-size:13px;color:var(--ink-2);line-height:1.5">
                  Total Soldes Débiteurs (${fmt(totSfD)}) = Total Soldes Créditeurs (${fmt(totSfC)}). Prépare l'établissement direct du Bilan et du Résultat.
                </p>
              </div>
            </div>
          </div>
        </div>`;

      $("#btn-reset-bal").addEventListener("click", () => {
        accounts = JSON.parse(JSON.stringify(DEFAULT_ACCOUNTS));
        draw();
        toast("Balance réinitialisée.");
      });
    };
    draw();
  }

  /* ── Guide Décisionnel du Numéro de Compte ────────────────── */
  function toolGuideCompte(el) {
    const list = COURSE.accountDecisionTree || [];
    const categories = ["Tous", ...new Set(list.map(x => x.category))];
    let selectedCat = "Tous";

    const draw = () => {
      const filtered = selectedCat === "Tous" ? list : list.filter(x => x.category === selectedCat);
      el.innerHTML = `
        <div class="tool">
          <div class="panel" style="grid-column:1 / -1">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px">
              <div>
                <h2>Guide Décisionnel du Compte SYSCOHADA</h2>
                <p class="sub" style="margin:4px 0 0 0">Identifiez en un instant le compte approprié et son sens Débit / Crédit selon la nature de l'opération.</p>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap" id="tree-cats">
                ${categories.map(c => `
                  <button class="chip ${c === selectedCat ? 'active' : ''}" type="button" data-cat="${esc(c)}">${esc(c)}</button>
                `).join("")}
              </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 290px), 1fr));gap:16px">
              ${filtered.map(item => `
                <div class="panel" style="background:var(--card-bg);border:1px solid var(--border);border-radius:12px;padding:16px;display:flex;flex-direction:column;justify-content:space-between">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">
                      <span class="pill" style="font-size:11px;background:var(--bg-subtle);color:var(--muted)">${esc(item.category)}</span>
                      <span class="pill brand" style="font-weight:700;font-size:13px">${esc(item.sens)}</span>
                    </div>
                    <strong style="color:var(--fg);font-size:15px;display:block;margin-bottom:8px;line-height:1.4">${esc(item.scenario)}</strong>
                  </div>

                  <div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)">
                    <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:6px">
                      <span style="font-family:var(--mono);font-size:18px;font-weight:700;color:var(--brand)">${esc(item.account)}</span>
                      <span style="font-weight:600;font-size:14px;color:var(--fg)">${esc(item.label)}</span>
                    </div>
                    <p style="font-size:13px;color:var(--muted);margin:0;line-height:1.4">${esc(item.rule)}</p>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>`;

      $$("#tree-cats button", el).forEach(btn => {
        btn.addEventListener("click", () => {
          selectedCat = btn.dataset.cat;
          draw();
        });
      });
    };
    draw();
  }

  /* ── Détecteur d'Anomalies Comptables (« Trouver l'erreur ») ─ */
  function toolAnomalies(el) {
    const list = COURSE.anomalies || [];
    let currentIdx = 0;
    let revealed = false;

    const draw = () => {
      const it = list[currentIdx];
      el.innerHTML = `
        <div class="tool">
          <div class="panel" style="grid-column:1 / -1;max-width:850px;margin:0 auto;width:100%">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
              <span class="eyebrow">Atelier d'Audit & Contrôle</span>
              <span class="pill" style="font-size:12px">Cas ${currentIdx + 1} / ${list.length}</span>
            </div>

            <h2 style="margin:0 0 10px 0">${esc(it.title)}</h2>
            <div style="background:var(--bg-subtle);padding:14px;border-radius:10px;margin-bottom:18px">
              <strong style="display:block;margin-bottom:4px;color:var(--fg)">Situation observée :</strong>
              <p style="margin:0;color:var(--ink-2);font-size:14.5px;line-height:1.5">${esc(it.context)}</p>
            </div>

            <div style="background:var(--bad-soft);border:1px solid var(--bad);border-radius:10px;padding:14px;margin-bottom:20px">
              <div style="display:flex;align-items:center;gap:6px;color:var(--bad);font-weight:700;font-size:12px;margin-bottom:6px">
                ${icon("x", "ic-sm")} ÉCRITURE OU CALCUL ERRONÉ CONSTATÉ
              </div>
              <code style="font-family:var(--mono);font-size:14px;color:var(--fg);display:block;word-break:break-word">${esc(it.badEntry)}</code>
            </div>

            ${!revealed ? `
              <div style="text-align:center;padding:15px 0">
                <button class="btn btn-primary" id="btn-reveal-ano" type="button">
                  Révéler l'anomalie et la rectification conforme
                </button>
              </div>` : `
              <div class="fade-in" style="background:var(--ok-soft);border:1px solid var(--ok);border-radius:10px;padding:16px;margin-bottom:20px">
                <div style="display:flex;align-items:center;gap:6px;color:var(--ok);font-weight:700;font-size:12px;margin-bottom:6px">
                  ${icon("check", "ic-sm")} RECTIFICATION CONFORME AU SYSCOHADA
                </div>
                <code style="font-family:var(--mono);font-size:14px;color:var(--fg);display:block;margin-bottom:12px;word-break:break-word">${esc(it.correctEntry)}</code>
                <div style="border-top:1px dashed var(--line);padding-top:10px;font-size:14px;line-height:1.5;color:var(--ink-2)">
                  <strong>Explication de la règle :</strong> ${esc(it.explanation)}
                </div>
              </div>
            `}

            <div style="display:flex;justify-content:space-between;margin-top:20px">
              <button class="btn btn-outline" id="btn-prev-ano" type="button" ${currentIdx === 0 ? 'disabled' : ''}>
                ${icon('arrowL', 'ic-sm')} Précédent
              </button>
              <button class="btn btn-outline" id="btn-next-ano" type="button" ${currentIdx === list.length - 1 ? 'disabled' : ''}>
                Suivant ${icon('arrowR', 'ic-sm')}
              </button>
            </div>
          </div>
        </div>`;

      if (!revealed) {
        $("#btn-reveal-ano").addEventListener("click", () => {
          revealed = true;
          draw();
        });
      }
      $("#btn-prev-ano").addEventListener("click", () => {
        if (currentIdx > 0) { currentIdx--; revealed = false; draw(); }
      });
      $("#btn-next-ano").addEventListener("click", () => {
        if (currentIdx < list.length - 1) { currentIdx++; revealed = false; draw(); }
      });
    };
    draw();
  }
  /* ── Simulateur d'amortissement (Linéaire / Dégressif & Cession) ── */
  function toolAmortissement(el) {
    let vo = 6000000, duree = 5, annee0 = 2026, moisDebut = 1, mode = "lineaire", prixCession = 0, anneeCession = 0;

    el.innerHTML = `
      <div class="tool">
        <div class="panel">
          <h2>Paramètres de l'immobilisation</h2>
          <p class="sub">Linéaire ou dégressif fiscal (coefficients 1,5 / 2 / 2,5), prorata temporis et simulation de cession (SYSCOHADA révisé).</p>
          <div class="field">
            <label>Méthode d'amortissement</label>
            <div class="seg" id="am-mode">
              <button type="button" data-m="lineaire" class="on-d">Linéaire</button>
              <button type="button" data-m="degressif">Dégressif fiscal</button>
            </div>
          </div>
          <div class="field">
            <label for="am-vo">Valeur d'origine HT (F CFA)</label>
            <input class="input" id="am-vo" type="number" min="100000" step="100000" value="${vo}">
          </div>
          <div class="field-row">
            <div class="field">
              <label for="am-dur">Durée d'utilité (ans)</label>
              <input class="input" id="am-dur" type="number" min="1" max="50" value="${duree}">
            </div>
            <div class="field">
              <label for="am-an">Année de mise en service</label>
              <input class="input" id="am-an" type="number" min="2000" max="2050" value="${annee0}">
            </div>
          </div>
          <div class="field">
            <label for="am-mois">Mois de mise en service (prorata temporis)</label>
            <select class="input" id="am-mois">
              ${["Janvier (12/12)","Février (11/12)","Mars (10/12)","Avril (9/12)","Mai (8/12)","Juin (7/12)","Juillet (6/12)","Août (5/12)","Septembre (4/12)","Octobre (3/12)","Novembre (2/12)","Décembre (1/12)"].map((lbl, idx) => `<option value="${idx + 1}">${lbl}</option>`).join("")}
            </select>
          </div>
          <div style="border-top:1px dashed var(--line);margin-top:16px;padding-top:14px">
            <strong style="font-size:13.5px;color:var(--fg);display:block;margin-bottom:8px">Simulation de cession (optionnel)</strong>
            <div class="field-row">
              <div class="field">
                <label for="am-cess-an">Cédé fin d'année N° (0 = aucune)</label>
                <input class="input" id="am-cess-an" type="number" min="0" max="20" value="0">
              </div>
              <div class="field">
                <label for="am-cess-px">Prix de cession HT (F CFA)</label>
                <input class="input" id="am-cess-px" type="number" min="0" step="100000" value="0">
              </div>
            </div>
          </div>
          <div class="field" style="margin-top:16px">
            <label>Exemples rapides</label>
            <div class="presets">
              <button class="chip" data-vo="12000000" data-dur="5" data-mois="4" type="button">Transport 12M (5 ans, Avril)</button>
              <button class="chip" data-vo="2400000" data-dur="4" data-mois="7" type="button">Informatique 2,4M (4 ans, Juillet)</button>
              <button class="chip" data-vo="30000000" data-dur="20" data-mois="1" type="button">Bâtiment 30M (20 ans)</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <h2>Plan d'amortissement</h2>
            <span class="pill brand" id="am-badge"></span>
          </div>
          <div id="am-table" style="overflow-x:auto;margin-top:14px"></div>
          <div class="journal-box">
            <h3>Écriture de dotation (1re année)</h3>
            <div id="am-journal"></div>
          </div>
          <div id="am-cession-out" style="margin-top:18px"></div>
        </div>
      </div>`;

    const coeffDegressif = (d) => (d <= 4 ? 1.5 : d <= 6 ? 2 : 2.5);

    const compute = () => {
      const mFirst = 13 - moisDebut; // nombre de mois utilisés la 1re année (1..12)
      const tl = 100 / duree;
      const coef = coeffDegressif(duree);
      const td = tl * coef;
      const rows = [];
      let cumul = 0;

      if (mode === "lineaire") {
        $("#am-badge").textContent = `Linéaire : ${tl.toFixed(2)} % · ${mFirst}/12 mois en ${annee0}`;
        const nbRows = mFirst < 12 ? duree + 1 : duree;
        for (let y = 0; y < nbRows; y++) {
          const mois = y === 0 ? mFirst : (y === nbRows - 1 && mFirst < 12 ? 12 - mFirst : 12);
          const ann = Math.min(vo - cumul, (vo * tl / 100) * (mois / 12));
          cumul += ann;
          rows.push({ an: annee0 + y, base: vo, taux: `${tl.toFixed(1)} % (${mois}m)`, ann, cumul, vnc: Math.max(0, vo - cumul) });
        }
      } else {
        $("#am-badge").textContent = `Dégressif : ${td.toFixed(1)} % (coeff ${coef}) · bascule auto`;
        let vncStart = vo;
        for (let y = 0; y < duree; y++) {
          const restant = duree - y;
          const tauxLinRestant = 100 / restant;
          let ann, tauxLabel;
          if (tauxLinRestant >= td) {
            ann = vncStart / restant;
            tauxLabel = `${tauxLinRestant.toFixed(1)} % (lin.)`;
          } else {
            const mois = y === 0 ? mFirst : 12;
            ann = vncStart * (td / 100) * (mois / 12);
            tauxLabel = `${td.toFixed(1)} % (${mois}m)`;
          }
          if (y === duree - 1) ann = vncStart;
          cumul += ann;
          vncStart = Math.max(0, vo - cumul);
          rows.push({ an: annee0 + y, base: vncStart + ann, taux: tauxLabel, ann, cumul, vnc: vncStart });
        }
      }

      $("#am-table").innerHTML = `
        <table class="journal-table" style="min-width:480px">
          <thead>
            <tr>
              <th>Année</th>
              <th style="text-align:right">Base</th>
              <th style="text-align:right">Taux</th>
              <th style="text-align:right">Annuité</th>
              <th style="text-align:right">Cumulés</th>
              <th style="text-align:right">VNC</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td><b>${r.an}</b></td>
                <td class="num">${fmt(r.base)}</td>
                <td class="num">${r.taux}</td>
                <td class="num" style="color:var(--brand)">${fmt(r.ann)}</td>
                <td class="num">${fmt(r.cumul)}</td>
                <td class="num"><b>${fmt(r.vnc)}</b></td>
              </tr>`).join("")}
          </tbody>
        </table>`;

      const firstAnn = rows[0] ? rows[0].ann : 0;
      $("#am-journal").innerHTML = `
        <table class="journal-table">
          <thead><tr><th>Compte</th><th>Intitulé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th></tr></thead>
          <tbody>
            <tr><td class="acc">6813</td><td>Dotations aux amortissements des immob. corporelles</td><td class="num">${fmt(firstAnn)}</td><td class="num"></td></tr>
            <tr class="cr"><td class="acc">284</td><td>Amortissements du matériel</td><td class="num"></td><td class="num">${fmt(firstAnn)}</td></tr>
          </tbody>
        </table>`;

      const cessBox = $("#am-cession-out");
      if (anneeCession > 0 && anneeCession <= rows.length) {
        const r = rows[anneeCession - 1];
        const resCess = prixCession - r.vnc;
        cessBox.innerHTML = `
          <div class="journal-box">
            <h3>Sortie &amp; Cession fin ${r.an} (${resCess >= 0 ? "Plus-value" : "Moins-value"} : ${fmt(Math.abs(resCess))} F CFA)</h3>
            <table class="journal-table">
              <thead><tr><th>Compte</th><th>Intitulé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th></tr></thead>
              <tbody>
                <tr><td class="acc">284</td><td>Amortissements cumulés</td><td class="num">${fmt(r.cumul)}</td><td class="num"></td></tr>
                <tr><td class="acc">812</td><td>Valeurs comptables des cessions d'immobilisations</td><td class="num">${fmt(r.vnc)}</td><td class="num"></td></tr>
                <tr class="cr"><td class="acc">24</td><td>Matériel (sortie à la VO)</td><td class="num"></td><td class="num">${fmt(vo)}</td></tr>
                ${prixCession > 0 ? `
                <tr><td class="acc">485</td><td>Créances sur cessions d'immobilisations</td><td class="num">${fmt(prixCession)}</td><td class="num"></td></tr>
                <tr class="cr"><td class="acc">822</td><td>Produits des cessions d'immobilisations</td><td class="num"></td><td class="num">${fmt(prixCession)}</td></tr>` : ""}
              </tbody>
            </table>
          </div>`;
      } else {
        cessBox.innerHTML = "";
      }

      $$("#am-mode button").forEach(b => b.classList.toggle("on-d", b.dataset.m === mode));
    };

    $("#am-mode").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { mode = b.dataset.m; compute(); } });
    $("#am-vo").addEventListener("input", (e) => { vo = num(e.target.value); compute(); });
    $("#am-dur").addEventListener("input", (e) => { duree = Math.max(1, Math.min(50, num(e.target.value))); compute(); });
    $("#am-an").addEventListener("input", (e) => { annee0 = num(e.target.value); compute(); });
    $("#am-mois").addEventListener("change", (e) => { moisDebut = +e.target.value; compute(); });
    $("#am-cess-an").addEventListener("input", (e) => { anneeCession = Math.max(0, num(e.target.value)); compute(); });
    $("#am-cess-px").addEventListener("input", (e) => { prixCession = Math.max(0, num(e.target.value)); compute(); });

    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-vo]");
      if (b) {
        vo = +b.dataset.vo; duree = +b.dataset.dur; moisDebut = +(b.dataset.mois || 1);
        $("#am-vo").value = vo; $("#am-dur").value = duree; $("#am-mois").value = String(moisDebut);
        compute();
      }
    });
    compute();
  }

  /* ── Simulateur de Fiche de Stock (CMUP & PEPS / FIFO) ─────── */
  function toolFicheStock(el) {
    const DEFAULT_MOVES = [
      { date: "01/03", type: "si", label: "Stock initial", q: 100, pu: 2000 },
      { date: "05/03", type: "in", label: "Bon d'entrée n°1", q: 150, pu: 2200 },
      { date: "12/03", type: "out", label: "Bon de sortie n°1", q: 120, pu: 0 },
      { date: "18/03", type: "in", label: "Bon d'entrée n°2", q: 100, pu: 2400 },
      { date: "25/03", type: "out", label: "Bon de sortie n°2", q: 140, pu: 0 }
    ];
    let method = "cmup-entree";
    let moves = JSON.parse(JSON.stringify(DEFAULT_MOVES));

    el.innerHTML = `
      <div class="tool">
        <div class="panel">
          <h2>Mouvements de stock (2e année)</h2>
          <p class="sub">Choisissez la méthode de valorisation et ajoutez des entrées ou sorties pour observer la fiche de stock et l'écriture de variation.</p>
          <div class="field">
            <label>Méthode d'évaluation</label>
            <div class="seg" id="fs-method">
              <button type="button" data-m="cmup-entree" class="on-d">CMUP / entrée</button>
              <button type="button" data-m="cmup-fin">CMUP fin période</button>
              <button type="button" data-m="peps">PEPS (FIFO)</button>
            </div>
          </div>
          <div class="field-row">
            <div class="field"><label for="fs-date">Date</label><input class="input" id="fs-date" type="text" value="28/03"></div>
            <div class="field"><label for="fs-type">Type</label>
              <select class="input" id="fs-type">
                <option value="in">Entrée (Achat)</option>
                <option value="out">Sortie (Vente / Consom.)</option>
              </select>
            </div>
          </div>
          <div class="field-row">
            <div class="field"><label for="fs-q">Quantité</label><input class="input" id="fs-q" type="number" min="1" value="50"></div>
            <div class="field" id="fs-pu-wrap"><label for="fs-pu">Coût unitaire (F CFA)</label><input class="input" id="fs-pu" type="number" min="0" step="100" value="2500"></div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">
            <button class="btn btn-primary btn-sm" id="fs-add" type="button">${icon("plus", "ic-sm")} Ajouter le mouvement</button>
            <button class="btn btn-outline btn-sm" id="fs-reset" type="button">${icon("refresh", "ic-sm")} Exemple par défaut</button>
          </div>
          <div id="fs-list" style="margin-top:16px;display:flex;flex-direction:column;gap:6px"></div>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <h2>Fiche de stock valorisée</h2>
            <span class="pill brand" id="fs-badge"></span>
          </div>
          <div id="fs-table" style="overflow-x:auto"></div>
          <div class="journal-box" style="margin-top:18px">
            <h3>Écritures de variation de stock (Inventaire intermittent)</h3>
            <div id="fs-journal"></div>
          </div>
        </div>
      </div>`;

    const compute = () => {
      const si = moves[0] || { q: 0, pu: 0 };
      const valSI = si.q * si.pu;
      let rowsHtml = "";
      let sfQ = 0, sfVal = 0;

      if (method === "cmup-entree") {
        let curQ = 0, curVal = 0;
        moves.forEach(m => {
          if (m.type === "si" || m.type === "in") {
            const mt = m.q * m.pu;
            curQ += m.q; curVal += mt;
            const cmup = curQ > 0 ? curVal / curQ : 0;
            rowsHtml += `<tr><td>${esc(m.date)}</td><td>${esc(m.label)}</td><td class="num">${m.q}</td><td class="num">${fmt(m.pu)}</td><td class="num">${fmt(mt)}</td><td class="num">-</td><td class="num">-</td><td class="num">-</td><td class="num"><b>${curQ}</b></td><td class="num">${fmt(cmup)}</td><td class="num"><b>${fmt(curVal)}</b></td></tr>`;
          } else {
            const cmup = curQ > 0 ? curVal / curQ : 0;
            const qOut = Math.min(m.q, curQ);
            const mt = qOut * cmup;
            curQ -= qOut; curVal = Math.max(0, curVal - mt);
            rowsHtml += `<tr><td>${esc(m.date)}</td><td>${esc(m.label)}</td><td class="num">-</td><td class="num">-</td><td class="num">-</td><td class="num">${qOut}</td><td class="num">${fmt(cmup)}</td><td class="num">${fmt(mt)}</td><td class="num"><b>${curQ}</b></td><td class="num">${fmt(cmup)}</td><td class="num"><b>${fmt(curVal)}</b></td></tr>`;
          }
        });
        sfQ = curQ; sfVal = curVal;
        $("#fs-badge").textContent = `CMUP après entrée · SF = ${fmt(sfVal)} F`;
      } else if (method === "cmup-fin") {
        let totInQ = 0, totInVal = 0;
        moves.forEach(m => { if (m.type === "si" || m.type === "in") { totInQ += m.q; totInVal += m.q * m.pu; } });
        const cmupFin = totInQ > 0 ? totInVal / totInQ : 0;
        let curQ = 0;
        moves.forEach(m => {
          if (m.type === "si" || m.type === "in") {
            curQ += m.q;
            rowsHtml += `<tr><td>${esc(m.date)}</td><td>${esc(m.label)}</td><td class="num">${m.q}</td><td class="num">${fmt(m.pu)}</td><td class="num">${fmt(m.q * m.pu)}</td><td class="num">-</td><td class="num">-</td><td class="num">-</td><td class="num"><b>${curQ}</b></td><td class="num">-</td><td class="num">-</td></tr>`;
          } else {
            const qOut = Math.min(m.q, curQ);
            curQ -= qOut;
            rowsHtml += `<tr><td>${esc(m.date)}</td><td>${esc(m.label)}</td><td class="num">-</td><td class="num">-</td><td class="num">-</td><td class="num">${qOut}</td><td class="num">${fmt(cmupFin)}</td><td class="num">${fmt(qOut * cmupFin)}</td><td class="num"><b>${curQ}</b></td><td class="num">${fmt(cmupFin)}</td><td class="num"><b>${fmt(curQ * cmupFin)}</b></td></tr>`;
          }
        });
        sfQ = curQ; sfVal = curQ * cmupFin;
        $("#fs-badge").textContent = `CMUP fin = ${fmt(cmupFin)} F · SF = ${fmt(sfVal)} F`;
      } else {
        // PEPS / FIFO
        const lots = [];
        const totalStock = () => ({ q: lots.reduce((a, l) => a + l.q, 0), v: lots.reduce((a, l) => a + l.q * l.pu, 0) });
        moves.forEach(m => {
          if (m.type === "si" || m.type === "in") {
            lots.push({ q: m.q, pu: m.pu });
            const st = totalStock();
            rowsHtml += `<tr><td>${esc(m.date)}</td><td>${esc(m.label)}</td><td class="num">${m.q}</td><td class="num">${fmt(m.pu)}</td><td class="num">${fmt(m.q * m.pu)}</td><td class="num">-</td><td class="num">-</td><td class="num">-</td><td class="num"><b>${st.q}</b></td><td class="num">PEPS</td><td class="num"><b>${fmt(st.v)}</b></td></tr>`;
          } else {
            let rem = m.q, outQ = 0, outVal = 0;
            while (rem > 0 && lots.length) {
              const take = Math.min(rem, lots[0].q);
              outQ += take; outVal += take * lots[0].pu;
              lots[0].q -= take; rem -= take;
              if (lots[0].q <= 0) lots.shift();
            }
            const st = totalStock();
            rowsHtml += `<tr><td>${esc(m.date)}</td><td>${esc(m.label)}</td><td class="num">-</td><td class="num">-</td><td class="num">-</td><td class="num">${outQ}</td><td class="num">${outQ ? fmt(outVal / outQ) : "-"}</td><td class="num">${fmt(outVal)}</td><td class="num"><b>${st.q}</b></td><td class="num">PEPS</td><td class="num"><b>${fmt(st.v)}</b></td></tr>`;
          }
        });
        const st = totalStock();
        sfQ = st.q; sfVal = st.v;
        $("#fs-badge").textContent = `PEPS (FIFO) · SF = ${sfQ} u. (${fmt(sfVal)} F)`;
      }

      $("#fs-table").innerHTML = `
        <table class="journal-table" style="min-width:680px;font-size:12.5px">
          <thead>
            <tr>
              <th rowspan="2">Date</th><th rowspan="2">Libellé</th>
              <th colspan="3" style="text-align:center;background:var(--ok-soft)">Entrées</th>
              <th colspan="3" style="text-align:center;background:var(--bad-soft)">Sorties</th>
              <th colspan="3" style="text-align:center;background:var(--brand-soft)">Stock</th>
            </tr>
            <tr>
              <th style="text-align:right">Q</th><th style="text-align:right">PU</th><th style="text-align:right">Mt</th>
              <th style="text-align:right">Q</th><th style="text-align:right">PU</th><th style="text-align:right">Mt</th>
              <th style="text-align:right">Q</th><th style="text-align:right">PU</th><th style="text-align:right">Mt</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>`;

      $("#fs-journal").innerHTML = `
        <table class="journal-table">
          <thead><tr><th>Compte</th><th>Intitulé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th></tr></thead>
          <tbody>
            <tr><td class="acc">6031</td><td>Variations des stocks de marchandises (annulation SI)</td><td class="num">${fmt(valSI)}</td><td class="num"></td></tr>
            <tr class="cr"><td class="acc">31</td><td>Marchandises (Stock initial)</td><td class="num"></td><td class="num">${fmt(valSI)}</td></tr>
            <tr><td class="acc">31</td><td>Marchandises (Constatation Stock final)</td><td class="num">${fmt(sfVal)}</td><td class="num"></td></tr>
            <tr class="cr"><td class="acc">6031</td><td>Variations des stocks de marchandises</td><td class="num"></td><td class="num">${fmt(sfVal)}</td></tr>
          </tbody>
        </table>`;

      $("#fs-list").innerHTML = moves.map((m, idx) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border:1px solid var(--line);border-radius:8px;font-size:13px">
          <span><strong>${esc(m.date)}</strong> · ${esc(m.label)} (${m.q} u.${m.type !== "out" ? " × " + fmt(m.pu) + " F" : ""})</span>
          ${idx > 0 ? `<button class="icon-btn" data-del-fs="${idx}" type="button" style="width:28px;height:28px" aria-label="Supprimer">${icon("trash", "ic-sm")}</button>` : `<span class="pill" style="font-size:10px">SI</span>`}
        </div>`).join("");

      $$("#fs-method button").forEach(b => b.classList.toggle("on-d", b.dataset.m === method));
    };

    $("#fs-method").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { method = b.dataset.m; compute(); } });
    $("#fs-type").addEventListener("change", (e) => { $("#fs-pu-wrap").style.display = e.target.value === "in" ? "block" : "none"; });
    $("#fs-add").addEventListener("click", () => {
      const type = $("#fs-type").value;
      const date = $("#fs-date").value.trim() || "30/03";
      const q = Math.max(1, num($("#fs-q").value));
      const pu = type === "in" ? Math.max(0, num($("#fs-pu").value)) : 0;
      moves.push({ date, type, label: type === "in" ? "Entrée" : "Sortie", q, pu });
      compute();
    });
    $("#fs-reset").addEventListener("click", () => { moves = JSON.parse(JSON.stringify(DEFAULT_MOVES)); compute(); });
    $("#fs-list").addEventListener("click", (e) => {
      const b = e.target.closest("[data-del-fs]");
      if (b) { moves.splice(+b.dataset.delFs, 1); compute(); }
    });
    compute();
  }

  /* ── Calculateur de SIG & CAFG (SYSCOHADA révisé) ──────────── */
  function toolSig(el) {
    let s = {
      vMarch: 45000000, aMarch: 26000000, varStock: -1500000,
      vProd: 12000000, autresCharges: 9500000, impots: 1200000,
      personnel: 11000000, dotations: 3500000, reprises: 500000,
      prodFin: 800000, chFin: 1400000, prodHao: 1000000, chHao: 600000, impRes: 2200000
    };

    el.innerHTML = `
      <div class="tool">
        <div class="panel">
          <h2>Postes du Compte de Résultat (2e / 3e année)</h2>
          <p class="sub">Saisissez les soldes annuels (F CFA) pour calculer en cascade les Soldes Intermédiaires de Gestion (SIG) et la CAFG.</p>
          <div class="field-row">
            <div class="field"><label for="sg-vm">Ventes marchandises (701)</label><input class="input" id="sg-vm" type="number" step="500000" value="${s.vMarch}"></div>
            <div class="field"><label for="sg-am">Achats marchandises (601)</label><input class="input" id="sg-am" type="number" step="500000" value="${s.aMarch}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="sg-vs">Variation stock m/ses (6031)</label><input class="input" id="sg-vs" type="number" step="100000" value="${s.varStock}"></div>
            <div class="field"><label for="sg-vp">Ventes services/prod. (702-706)</label><input class="input" id="sg-vp" type="number" step="500000" value="${s.vProd}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="sg-ac">Autres achats &amp; serv. ext. (604-63)</label><input class="input" id="sg-ac" type="number" step="500000" value="${s.autresCharges}"></div>
            <div class="field"><label for="sg-it">Impôts et taxes (64)</label><input class="input" id="sg-it" type="number" step="100000" value="${s.impots}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="sg-pe">Charges de personnel (66)</label><input class="input" id="sg-pe" type="number" step="500000" value="${s.personnel}"></div>
            <div class="field"><label for="sg-do">Dotations amort. &amp; prov. (681/691)</label><input class="input" id="sg-do" type="number" step="100000" value="${s.dotations}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="sg-re">Reprises d'exploitation (791)</label><input class="input" id="sg-re" type="number" step="100000" value="${s.reprises}"></div>
            <div class="field"><label for="sg-pf">Produits financiers (77)</label><input class="input" id="sg-pf" type="number" step="100000" value="${s.prodFin}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="sg-cf">Charges financières (67)</label><input class="input" id="sg-cf" type="number" step="100000" value="${s.chFin}"></div>
            <div class="field"><label for="sg-ir">Impôt sur le résultat (89)</label><input class="input" id="sg-ir" type="number" step="100000" value="${s.impRes}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="sg-ph">Produits HAO (82/84/86)</label><input class="input" id="sg-ph" type="number" step="100000" value="${s.prodHao}"></div>
            <div class="field"><label for="sg-ch">Charges HAO (81/83/85)</label><input class="input" id="sg-ch" type="number" step="100000" value="${s.chHao}"></div>
          </div>
        </div>

        <div class="panel">
          <h2>Cascade des SIG &amp; CAFG (SYSCOHADA)</h2>
          <div class="invoice" id="sg-out" style="margin-top:12px"></div>
        </div>
      </div>`;

    const compute = () => {
      const mc = s.vMarch - s.aMarch - s.varStock;
      const ca = s.vMarch + s.vProd;
      const va = mc + s.vProd - s.autresCharges - s.impots;
      const ebe = va - s.personnel;
      const re = ebe + s.reprises - s.dotations;
      const rf = s.prodFin - s.chFin;
      const rao = re + rf;
      const rhao = s.prodHao - s.chHao;
      const rn = rao + rhao - s.impRes;
      const cafg = ebe + s.prodFin - s.chFin - s.impRes + (s.prodHao - s.chHao);

      const row = (cls, lbl, val, sub = "") => `<div class="invoice-row ${cls}"><span class="lbl">${lbl}${sub ? `<small>${sub}</small>` : ""}</span><span class="val" style="color:${val < 0 ? 'var(--bad)' : ''}">${fmt(val)}</span></div>`;
      $("#sg-out").innerHTML =
        row("total", "1. Marge Commerciale (MC)", mc, "701 − 601 − 6031") +
        row("", "2. Chiffre d'Affaires (CA)", ca, "701 + 702 à 706") +
        row("total", "3. Valeur Ajoutée (VA)", va, "MC + Produits − Consommations intermédiaires − Impôts") +
        row("total", "4. Excédent Brut d'Exploitation (EBE)", ebe, "VA − Charges de personnel (66)") +
        row("", "5. Résultat d'Exploitation (RE)", re, "EBE + Reprises (791) − Dotations (681/691)") +
        row("", "6. Résultat Financier (RF)", rf, "Produits financiers (77) − Charges financières (67)") +
        row("total", "7. Résultat des Activités Ordinaires (RAO)", rao, "RE + RF") +
        row("", "8. Résultat Hors Activités Ordinaires (RHAO)", rhao, "Produits HAO − Charges HAO") +
        row("nap", "9. Résultat Net de l'Exercice (131 / 139)", rn, "RAO + RHAO − Impôt sur le résultat (89)") +
        row("total", "Capacité d'Autofinancement Globale (CAFG)", cafg, "RN + Dotations − Reprises (flux de trésorerie potentiel)");
    };

    [["sg-vm","vMarch"],["sg-am","aMarch"],["sg-vs","varStock"],["sg-vp","vProd"],["sg-ac","autresCharges"],["sg-it","impots"],["sg-pe","personnel"],["sg-do","dotations"],["sg-re","reprises"],["sg-pf","prodFin"],["sg-cf","chFin"],["sg-ph","prodHao"],["sg-ch","chHao"],["sg-ir","impRes"]]
      .forEach(([id, key]) => $("#" + id).addEventListener("input", (e) => { s[key] = num(e.target.value); compute(); }));
    compute();
  }

  /* ── Simulateur de Rapprochement Bancaire ──────────────────── */
  function toolRapprochement(el) {
    let soldeCompta = 3450000; // Débiteur chez l'entreprise
    let soldeBanque = 4120000; // Créditeur sur le relevé bancaire
    let opsCompta = [
      { label: "Virement direct du client Koffi", sens: "d", mt: 850000, acc: "411" },
      { label: "Frais et agios bancaires TTC", sens: "c", mt: 30000, acc: "631" }
    ];
    let opsBanque = [
      { label: "Chèque n°412 remis au fournisseur (non encaissé)", sens: "d", mt: 450000 },
      { label: "Remise de chèque client en cours d'encaissement", sens: "c", mt: 600000 }
    ];

    el.innerHTML = `
      <div class="tool">
        <div class="panel">
          <h2>Soldes &amp; Opérations en suspens</h2>
          <p class="sub">Complétez les opérations figurant sur un seul document pour rapprocher le compte 521 et le relevé bancaire.</p>
          <div class="field-row">
            <div class="field"><label for="rb-sc">Solde compte 521 (Débiteur)</label><input class="input" id="rb-sc" type="number" step="50000" value="${soldeCompta}"></div>
            <div class="field"><label for="rb-sb">Solde relevé bancaire (Créditeur)</label><input class="input" id="rb-sb" type="number" step="50000" value="${soldeBanque}"></div>
          </div>
          <div style="border-top:1px dashed var(--line);margin-top:14px;padding-top:12px">
            <strong style="font-size:13.5px;display:block;margin-bottom:8px">Ajouter une opération à régulariser</strong>
            <div class="field"><label for="rb-side">Document à ajuster</label>
              <select class="input" id="rb-side">
                <option value="compta">Chez l'entreprise (Compte 521)</option>
                <option value="banque">Chez la banque (Relevé bancaire)</option>
              </select>
            </div>
            <div class="field"><label for="rb-lbl">Libellé de l'opération</label><input class="input" id="rb-lbl" type="text" placeholder="Ex : Virement client, agios, chèque non débité..."></div>
            <div class="field-row">
              <div class="field"><label for="rb-sens">Sens</label>
                <select class="input" id="rb-sens">
                  <option value="d">Débit</option>
                  <option value="c">Crédit</option>
                </select>
              </div>
              <div class="field"><label for="rb-mt">Montant (F CFA)</label><input class="input" id="rb-mt" type="number" min="0" step="10000" value="100000"></div>
            </div>
            <button class="btn btn-primary btn-sm" id="rb-add" type="button">${icon("plus", "ic-sm")} Ajouter au rapprochement</button>
          </div>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
            <h2>État de rapprochement bancaire</h2>
            <span class="pill" id="rb-status"></span>
          </div>
          <div id="rb-tables"></div>
          <div class="journal-box" style="margin-top:18px">
            <h3>Écritures de régularisation (chez l'entreprise)</h3>
            <div id="rb-journal"></div>
          </div>
        </div>
      </div>`;

    const draw = () => {
      const cD = soldeCompta + opsCompta.filter(o => o.sens === "d").reduce((a, o) => a + o.mt, 0);
      const cC = opsCompta.filter(o => o.sens === "c").reduce((a, o) => a + o.mt, 0);
      const soldeRappCompta = cD - cC;

      const bC = soldeBanque + opsBanque.filter(o => o.sens === "c").reduce((a, o) => a + o.mt, 0);
      const bD = opsBanque.filter(o => o.sens === "d").reduce((a, o) => a + o.mt, 0);
      const soldeRappBanque = bC - bD;

      const ok = Math.abs(soldeRappCompta - soldeRappBanque) < 1;
      const st = $("#rb-status");
      st.className = "pill " + (ok ? "ok" : "ko");
      st.textContent = ok ? `Soldes rapprochés concordants (${fmt(soldeRappCompta)} F)` : `Écart de ${fmt(Math.abs(soldeRappCompta - soldeRappBanque))} F`;

      $("#rb-tables").innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:14px">
          <div>
            <span class="pill brand" style="font-size:11px;margin-bottom:6px">1. Compte 521 chez l'entreprise</span>
            <table class="journal-table" style="font-size:12.5px">
              <thead><tr><th>Libellé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th><th></th></tr></thead>
              <tbody>
                <tr><td>Solde avant rapprochement</td><td class="num">${fmt(soldeCompta)}</td><td class="num"></td><td></td></tr>
                ${opsCompta.map((o, i) => `<tr><td>${esc(o.label)}</td><td class="num">${o.sens === "d" ? fmt(o.mt) : ""}</td><td class="num">${o.sens === "c" ? fmt(o.mt) : ""}</td><td><button class="icon-btn" data-rb-del="c-${i}" type="button" style="width:24px;height:24px">${icon("trash", "ic-sm")}</button></td></tr>`).join("")}
                <tr style="background:var(--bg-subtle);font-weight:700"><td>Solde rapproché (Débiteur)</td><td class="num" colspan="2">${fmt(soldeRappCompta)}</td><td></td></tr>
              </tbody>
            </table>
          </div>
          <div>
            <span class="pill ok" style="font-size:11px;margin-bottom:6px">2. Compte Entreprise à la banque</span>
            <table class="journal-table" style="font-size:12.5px">
              <thead><tr><th>Libellé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th><th></th></tr></thead>
              <tbody>
                <tr><td>Solde relevé bancaire</td><td class="num"></td><td class="num">${fmt(soldeBanque)}</td><td></td></tr>
                ${opsBanque.map((o, i) => `<tr><td>${esc(o.label)}</td><td class="num">${o.sens === "d" ? fmt(o.mt) : ""}</td><td class="num">${o.sens === "c" ? fmt(o.mt) : ""}</td><td><button class="icon-btn" data-rb-del="b-${i}" type="button" style="width:24px;height:24px">${icon("trash", "ic-sm")}</button></td></tr>`).join("")}
                <tr style="background:var(--bg-subtle);font-weight:700"><td>Solde rapproché (Créditeur)</td><td class="num" colspan="2">${fmt(soldeRappBanque)}</td><td></td></tr>
              </tbody>
            </table>
          </div>
        </div>`;

      $("#rb-journal").innerHTML = opsCompta.length ? `
        <table class="journal-table">
          <thead><tr><th>Compte</th><th>Intitulé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th></tr></thead>
          <tbody>
            ${opsCompta.map(o => o.sens === "d"
              ? `<tr><td class="acc">521</td><td>Banques (${esc(o.label)})</td><td class="num">${fmt(o.mt)}</td><td class="num"></td></tr>
                 <tr class="cr"><td class="acc">${o.acc || "411"}</td><td>Contrepartie tiers / produit</td><td class="num"></td><td class="num">${fmt(o.mt)}</td></tr>`
              : `<tr><td class="acc">${o.acc || "631"}</td><td>${esc(o.label)}</td><td class="num">${fmt(o.mt)}</td><td class="num"></td></tr>
                 <tr class="cr"><td class="acc">521</td><td>Banques</td><td class="num"></td><td class="num">${fmt(o.mt)}</td></tr>`
            ).join("")}
          </tbody>
        </table>` : `<p class="t-empty">Aucune écriture de régularisation à passer.</p>`;
    };

    $("#rb-sc").addEventListener("input", (e) => { soldeCompta = num(e.target.value); draw(); });
    $("#rb-sb").addEventListener("input", (e) => { soldeBanque = num(e.target.value); draw(); });
    $("#rb-add").addEventListener("click", () => {
      const side = $("#rb-side").value;
      const label = $("#rb-lbl").value.trim() || "Opération en suspens";
      const sens = $("#rb-sens").value;
      const mt = Math.max(0, num($("#rb-mt").value));
      if (!mt) return;
      if (side === "compta") opsCompta.push({ label, sens, mt, acc: sens === "d" ? "411" : "631" });
      else opsBanque.push({ label, sens, mt });
      $("#rb-lbl").value = "";
      draw();
    });
    $("#rb-tables").addEventListener("click", (e) => {
      const b = e.target.closest("[data-rb-del]");
      if (!b) return;
      const [side, idx] = b.dataset.rbDel.split("-");
      if (side === "c") opsCompta.splice(+idx, 1);
      else opsBanque.splice(+idx, 1);
      draw();
    });
    draw();
  }

  /* ── Calculateur d'Affectation du Résultat (3e année) ──────── */
  function toolAffectation(el) {
    let s = { ben: 15000000, cap: 50000000, rlExist: 6000000, ranPrev: 1000000, txInt: 6, resFac: 2000000, superDiv: 4000000, irvm: 10 };

    el.innerHTML = `
      <div class="tool">
        <div class="panel">
          <h2>Données de l'Assemblée Générale (3e année)</h2>
          <p class="sub">Réserve légale = 10 % du bénéfice (plafonnée à 20 % du capital). Calcul automatique des dividendes, de l'IRVM et du journal.</p>
          <div class="field-row">
            <div class="field"><label for="af-ben">Bénéfice net de l'exercice (131)</label><input class="input" id="af-ben" type="number" step="100000" value="${s.ben}"></div>
            <div class="field"><label for="af-cap">Capital social libéré (1013)</label><input class="input" id="af-cap" type="number" step="1000000" value="${s.cap}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="af-rle">Réserve légale déjà constituée</label><input class="input" id="af-rle" type="number" step="100000" value="${s.rlExist}"></div>
            <div class="field"><label for="af-ran">Report à nouveau antérieur (+ ou -)</label><input class="input" id="af-ran" type="number" step="100000" value="${s.ranPrev}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="af-int">Taux intérêt statutaire (%)</label><input class="input" id="af-int" type="number" min="0" max="30" step="0.5" value="${s.txInt}"></div>
            <div class="field"><label for="af-rf">Réserve facultative décidée</label><input class="input" id="af-rf" type="number" min="0" step="100000" value="${s.resFac}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="af-sd">Superdividende global</label><input class="input" id="af-sd" type="number" min="0" step="100000" value="${s.superDiv}"></div>
            <div class="field"><label for="af-irvm">Taux retenue IRVM (%)</label><input class="input" id="af-irvm" type="number" min="0" max="30" step="1" value="${s.irvm}"></div>
          </div>
        </div>

        <div class="panel">
          <h2>Tableau d'affectation du résultat</h2>
          <div class="invoice" id="af-out"></div>
          <div class="journal-box">
            <h3>Écriture au journal (décision AGO)</h3>
            <div id="af-journal"></div>
          </div>
        </div>
      </div>`;

    const compute = () => {
      const baseRL = s.ranPrev < 0 ? Math.max(0, s.ben + s.ranPrev) : s.ben;
      const plafondRL = s.cap * 0.20;
      const manqueRL = Math.max(0, plafondRL - s.rlExist);
      const dotRL = Math.min(baseRL * 0.10, manqueRL);
      const benDist = s.ben + s.ranPrev - dotRL;
      const intStat = s.cap * (s.txInt / 100);
      const divBrut = intStat + s.superDiv;
      const irvmAmt = divBrut * (s.irvm / 100);
      const divNet = divBrut - irvmAmt;
      const ranNew = benDist - s.resFac - divBrut;

      const row = (cls, lbl, val, sub = "") => `<div class="invoice-row ${cls}"><span class="lbl">${lbl}${sub ? `<small>${sub}</small>` : ""}</span><span class="val">${val}</span></div>`;
      $("#af-out").innerHTML =
        row("", "Bénéfice net à affecter", fmt(s.ben)) +
        (s.ranPrev !== 0 ? row(s.ranPrev > 0 ? "plus" : "minus", "Report à nouveau antérieur", (s.ranPrev > 0 ? "+ " : "− ") + fmt(Math.abs(s.ranPrev))) : "") +
        row("minus", "Dotation réserve légale (10 %)", "− " + fmt(dotRL), `Plafond 20 % capital = ${fmt(plafondRL)}`) +
        row("total", "Bénéfice distribuable", fmt(benDist)) +
        (s.resFac ? row("minus", "Réserve facultative", "− " + fmt(s.resFac)) : "") +
        row("minus", `Intérêt statutaire (${s.txInt} %)`, "− " + fmt(intStat)) +
        (s.superDiv ? row("minus", "Superdividende global", "− " + fmt(s.superDiv)) : "") +
        row("total", "Dividendes bruts totaux", fmt(divBrut), `IRVM ${s.irvm} % = ${fmt(irvmAmt)} · Net associés = ${fmt(divNet)}`) +
        row("nap", "Nouveau Report à nouveau (121)", fmt(ranNew));

      const lines = [
        ["d", "1301", "Résultat en instance d'affectation : bénéfice", s.ben],
        ...(s.ranPrev > 0 ? [["d", "121", "Report à nouveau créditeur (antérieur)", s.ranPrev]] : []),
        ...(s.ranPrev < 0 ? [["c", "129", "Report à nouveau débiteur (apurement)", Math.abs(s.ranPrev)]] : []),
        ["c", "111", "Réserve légale", dotRL],
        ["c", "1181", "Réserves facultatives", s.resFac],
        ["c", "465", "Associés, dividendes à payer (net)", divNet],
        ["c", "447", "État, impôts retenus à la source (IRVM)", irvmAmt],
        ...(ranNew >= 0 ? [["c", "121", "Report à nouveau créditeur", ranNew]] : [["d", "129", "Report à nouveau débiteur", Math.abs(ranNew)]])
      ].filter(l => Math.round(l[3]) !== 0);

      const td = lines.filter(l => l[0] === "d").reduce((a, l) => a + l[3], 0);
      const tc = lines.filter(l => l[0] === "c").reduce((a, l) => a + l[3], 0);
      $("#af-journal").innerHTML = `
        <table class="journal-table">
          <thead><tr><th>Compte</th><th>Intitulé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th></tr></thead>
          <tbody>
            ${lines.map(l => `<tr class="${l[0] === "c" ? "cr" : ""}"><td class="acc">${l[1]}</td><td>${l[2]}</td><td class="num">${l[0] === "d" ? fmt(l[3]) : ""}</td><td class="num">${l[0] === "c" ? fmt(l[3]) : ""}</td></tr>`).join("")}
            <tr><td></td><td><b>Totaux</b></td><td class="num"><b>${fmt(td)}</b></td><td class="num"><b>${fmt(tc)}</b></td></tr>
          </tbody>
        </table>`;
    };

    [["af-ben","ben"],["af-cap","cap"],["af-rle","rlExist"],["af-ran","ranPrev"],["af-int","txInt"],["af-rf","resFac"],["af-sd","superDiv"],["af-irvm","irvm"]]
      .forEach(([id, key]) => $("#" + id).addEventListener("input", (e) => { s[key] = num(e.target.value); compute(); }));
    compute();
  }

  /* ── Simulateur d'Augmentation de Capital & DPS / DA (3e année) ── */
  function toolCapitalDps(el) {
    let mode = "numeraire";
    let s = { nOld: 5000, vn: 10000, vr: 18000, nNew: 2500, pe: 12000 };

    el.innerHTML = `
      <div class="tool">
        <div class="panel">
          <h2>Paramètres de l'augmentation (3e année)</h2>
          <p class="sub">Calculez la prime d'émission (1051), la valeur après opération et le DPS ou DA théorique.</p>
          <div class="field">
            <label>Modalité d'augmentation</label>
            <div class="seg" id="dp-mode">
              <button type="button" data-m="numeraire" class="on-d">Apports en numéraire (DPS)</button>
              <button type="button" data-m="reserves">Incorporation réserves (DA)</button>
            </div>
          </div>
          <div class="field-row">
            <div class="field"><label for="dp-nold">Nombre d'actions anciennes (N)</label><input class="input" id="dp-nold" type="number" min="1" step="500" value="${s.nOld}"></div>
            <div class="field"><label for="dp-vn">Valeur nominale (VN)</label><input class="input" id="dp-vn" type="number" min="1000" step="1000" value="${s.vn}"></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="dp-vr">Valeur réelle avant (V)</label><input class="input" id="dp-vr" type="number" min="1000" step="1000" value="${s.vr}"></div>
            <div class="field"><label for="dp-nnew">Nombre d'actions nouvelles (N')</label><input class="input" id="dp-nnew" type="number" min="1" step="500" value="${s.nNew}"></div>
          </div>
          <div class="field" id="dp-pe-wrap">
            <label for="dp-pe">Prix d'émission (E) en F CFA</label>
            <input class="input" id="dp-pe" type="number" min="1000" step="1000" value="${s.pe}">
          </div>
        </div>

        <div class="panel">
          <h2>Résultats &amp; Écritures comptables</h2>
          <div class="invoice" id="dp-out"></div>
          <div class="journal-box">
            <h3>Écriture au journal (SYSCOHADA)</h3>
            <div id="dp-journal"></div>
          </div>
        </div>
      </div>`;

    const compute = () => {
      const isNum = mode === "numeraire";
      $("#dp-pe-wrap").style.display = isNum ? "block" : "none";
      const ePrix = isNum ? s.pe : 0;
      const augCap = s.nNew * s.vn;
      const prime = isNum ? Math.max(0, (ePrix - s.vn) * s.nNew) : 0;
      const totalApport = augCap + prime;
      const vApres = (s.nOld * s.vr + s.nNew * ePrix) / (s.nOld + s.nNew);
      const droit = s.vr - vApres;
      const droitLabel = isNum ? "Droit Préférentiel de Souscription (DPS)" : "Droit d'Attribution (DA)";

      const row = (cls, lbl, val, sub = "") => `<div class="invoice-row ${cls}"><span class="lbl">${lbl}${sub ? `<small>${sub}</small>` : ""}</span><span class="val">${val}</span></div>`;
      $("#dp-out").innerHTML =
        row("", "Augmentation du capital nominal (1013)", fmt(augCap), `${fmt(s.nNew)} actions × ${fmt(s.vn)}`) +
        (isNum ? row("plus", "Prime d'émission (1051)", fmt(prime), `(${fmt(ePrix)} − ${fmt(s.vn)}) × ${fmt(s.nNew)}`) : "") +
        row("total", "Valeur réelle après augmentation (V')", fmt(vApres), `Avant : ${fmt(s.vr)} F CFA`) +
        row("nap", droitLabel, fmt(droit) + " F CFA", `V − V' = ${fmt(s.vr)} − ${fmt(vApres)}`);

      $("#dp-journal").innerHTML = isNum ? `
        <table class="journal-table">
          <thead><tr><th>Compte</th><th>Intitulé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th></tr></thead>
          <tbody>
            <tr><td class="acc">521</td><td>Banques (souscriptions encaissées)</td><td class="num">${fmt(totalApport)}</td><td class="num"></td></tr>
            <tr class="cr"><td class="acc">1013</td><td>Capital souscrit, appelé, versé</td><td class="num"></td><td class="num">${fmt(augCap)}</td></tr>
            ${prime > 0 ? `<tr class="cr"><td class="acc">1051</td><td>Primes d'émission</td><td class="num"></td><td class="num">${fmt(prime)}</td></tr>` : ""}
          </tbody>
        </table>` : `
        <table class="journal-table">
          <thead><tr><th>Compte</th><th>Intitulé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th></tr></thead>
          <tbody>
            <tr><td class="acc">1181</td><td>Réserves facultatives (incorporation)</td><td class="num">${fmt(augCap)}</td><td class="num"></td></tr>
            <tr class="cr"><td class="acc">1013</td><td>Capital souscrit, appelé, versé</td><td class="num"></td><td class="num">${fmt(augCap)}</td></tr>
          </tbody>
        </table>`;
      $$("#dp-mode button").forEach(b => b.classList.toggle("on-d", b.dataset.m === mode));
    };

    $("#dp-mode").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { mode = b.dataset.m; compute(); } });
    [["dp-nold","nOld"],["dp-vn","vn"],["dp-vr","vr"],["dp-nnew","nNew"],["dp-pe","pe"]]
      .forEach(([id, key]) => $("#" + id).addEventListener("input", (e) => { s[key] = Math.max(1, num(e.target.value)); compute(); }));
    compute();
  }

  /* ── Plan Comptable SYSCOHADA Complet Filtrable (3 années) ── */
  function toolPlanComptable(el) {
    const allAccounts = mergeAccounts(
      BASE.accounts,
      [...(LEVELS_MAP.l2 ? LEVELS_MAP.l2.extraAccounts || [] : []), ...(LEVELS_MAP.l3 ? LEVELS_MAP.l3.extraAccounts || [] : [])]
    );
    let clsFilter = "all", query = "";

    const sensNormal = (a) => {
      const n = a.n;
      if (/^(28|29|39|49|59)/.test(n)) return "Créditeur (correctif)";
      if (a.c === 1 || a.c === 7) return "Créditeur";
      if (a.c === 2 || a.c === 3 || a.c === 5 || a.c === 6) return "Débiteur";
      if (a.c === 4) {
        if (/^(409|41[0-8]|445|4449|461|476|485)/.test(n)) return "Débiteur";
        return "Créditeur";
      }
      if (a.c === 8) return /^8[1357]/.test(n) ? "Débiteur (Charge HAO)" : "Créditeur (Produit HAO)";
      return "Mixte";
    };

    el.innerHTML = `
      <div class="tool">
        <div class="panel" style="grid-column:1 / -1">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px">
            <div>
              <h2>Plan Comptable SYSCOHADA (${allAccounts.length} comptes)</h2>
              <p class="sub" style="margin:4px 0 0 0">Tous les comptes des 3 années réunis, filtrables par classe, numéro ou intitulé.</p>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <input class="input" id="pc-search" type="search" placeholder="Ex : 4452, 1051, amortissement..." style="min-width:240px">
              <select class="input" id="pc-cls" style="width:auto">
                <option value="all">Toutes les classes</option>
                ${Object.entries(C.classNames).map(([k, v]) => `<option value="${k}">Classe ${k} — ${v.split(" (")[0]}</option>`).join("")}
              </select>
            </div>
          </div>
          <div id="pc-count" style="font-size:13px;color:var(--muted);margin-bottom:10px"></div>
          <div style="overflow-x:auto">
            <table class="journal-table" id="pc-table">
              <thead><tr><th style="width:90px">Compte</th><th>Intitulé SYSCOHADA</th><th style="width:90px">Classe</th><th style="width:170px">Sens normal</th></tr></thead>
              <tbody id="pc-body"></tbody>
            </table>
          </div>
        </div>
      </div>`;

    const draw = () => {
      const q = norm(query.trim());
      const list = allAccounts.filter(a => {
        if (clsFilter !== "all" && String(a.c) !== clsFilter) return false;
        if (q && !a.n.startsWith(q) && !norm(a.l).includes(q)) return false;
        return true;
      });
      $("#pc-count").textContent = `${list.length} compte${list.length > 1 ? "s" : ""} affiché${list.length > 1 ? "s" : ""}`;
      $("#pc-body").innerHTML = list.map(a => `
        <tr>
          <td class="acc"><strong>${esc(a.n)}</strong></td>
          <td>${esc(a.l)}</td>
          <td>Classe ${a.c}</td>
          <td><span class="pill" style="font-size:11px">${sensNormal(a)}</span></td>
        </tr>`).join("") || `<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:20px">Aucun compte trouvé.</td></tr>`;
    };

    $("#pc-search").addEventListener("input", (e) => { query = e.target.value; draw(); });
    $("#pc-cls").addEventListener("change", (e) => { clsFilter = e.target.value; draw(); });
    draw();
  }

  /* ── Simulateur de Déclaration de TVA ──────────────────────── */
  function toolTvaDeclaration(el) {
    let ventes = 15000000, achats = 9000000, report = 250000;

    el.innerHTML = `
      <div class="tool">
        <div class="panel">
          <h2>Déclaration mensuelle de TVA</h2>
          <p class="sub">Remplissez les montants HT réalisés au cours du mois (Taux légal Bénin : 18 %).</p>
          <div class="field">
            <label for="tva-v">Ventes imposables HT (F CFA)</label>
            <input class="input" id="tva-v" type="number" min="0" step="50000" value="${ventes}">
          </div>
          <div class="field">
            <label for="tva-a">Achats de biens & services déductibles HT (F CFA)</label>
            <input class="input" id="tva-a" type="number" min="0" step="50000" value="${achats}">
          </div>
          <div class="field">
            <label for="tva-rep">Crédit de TVA du mois précédent à reporter (F CFA)</label>
            <input class="input" id="tva-rep" type="number" min="0" step="10000" value="${report}">
          </div>
        </div>

        <div class="panel">
          <h2>Résultat de la liquidation</h2>
          <div id="tva-res" style="margin-top:16px"></div>
          <div class="journal-box">
            <h3>Écriture au journal de fin de mois</h3>
            <div id="tva-journal"></div>
          </div>
        </div>
      </div>`;

    const compute = () => {
      const fact = ventes * 0.18;
      const recup = achats * 0.18;
      const totalDeduc = recup + report;
      const diff = fact - totalDeduc;

      const isDue = diff >= 0;
      $("#tva-res").innerHTML = `
        <div class="invoice">
          <div class="invoice-row"><span class="lbl">TVA facturée collectée (18 % de ${fmt(ventes)})</span><span class="val plus">+ ${fmt(fact)}</span></div>
          <div class="invoice-row"><span class="lbl">TVA récupérable sur achats (18 % de ${fmt(achats)})</span><span class="val minus">− ${fmt(recup)}</span></div>
          ${report > 0 ? `<div class="invoice-row"><span class="lbl">Crédit de TVA antérieur reporté</span><span class="val minus">− ${fmt(report)}</span></div>` : ''}
          <div class="invoice-row total"><span class="lbl">Total TVA déductible</span><span class="val">${fmt(totalDeduc)}</span></div>
          <div class="invoice-row nap">
            <span class="lbl">${isDue ? 'TVA DUE À REVERSER AU TRÉSOR' : 'CRÉDIT DE TVA À REPORTER'}</span>
            <span class="val" style="color:${isDue ? 'var(--bad)' : 'var(--ok)'}">${fmt(Math.abs(diff))} F CFA</span>
          </div>
        </div>`;

      if (isDue) {
        $("#tva-journal").innerHTML = `
          <table class="journal-table">
            <thead><tr><th>Compte</th><th>Intitulé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th></tr></thead>
            <tbody>
              <tr><td class="acc">443</td><td>État, TVA facturée</td><td class="num">${fmt(fact)}</td><td class="num"></td></tr>
              <tr class="cr"><td class="acc">445</td><td>État, TVA récupérable</td><td class="num"></td><td class="num">${fmt(recup)}</td></tr>
              ${report > 0 ? `<tr class="cr"><td class="acc">4449</td><td>État, crédit de TVA (reporté)</td><td class="num"></td><td class="num">${fmt(report)}</td></tr>` : ''}
              <tr class="cr"><td class="acc">4441</td><td>État, TVA due (à payer)</td><td class="num"></td><td class="num"><b>${fmt(diff)}</b></td></tr>
            </tbody>
          </table>`;
      } else {
        $("#tva-journal").innerHTML = `
          <table class="journal-table">
            <thead><tr><th>Compte</th><th>Intitulé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th></tr></thead>
            <tbody>
              <tr><td class="acc">443</td><td>État, TVA facturée</td><td class="num">${fmt(fact)}</td><td class="num"></td></tr>
              <tr><td class="acc">4449</td><td>État, crédit de TVA à reporter</td><td class="num"><b>${fmt(Math.abs(diff))}</b></td><td class="num"></td></tr>
              <tr class="cr"><td class="acc">445</td><td>État, TVA récupérable</td><td class="num"></td><td class="num">${fmt(recup)}</td></tr>
              ${report > 0 ? `<tr class="cr"><td class="acc">4449</td><td>État, crédit de TVA (antérieur)</td><td class="num"></td><td class="num">${fmt(report)}</td></tr>` : ''}
            </tbody>
          </table>`;
      }
    };

    $("#tva-v").addEventListener("input", (e) => { ventes = num(e.target.value); compute(); });
    $("#tva-a").addEventListener("input", (e) => { achats = num(e.target.value); compute(); });
    $("#tva-rep").addEventListener("input", (e) => { report = num(e.target.value); compute(); });

    compute();
  }

  /* ── Générateur infini d'exercices à montants aléatoires ──── */
  function toolGenerator(el) {
    let currentTask = null;
    let isChecked = false;
    let userAns = "";

    const generateTask = () => {
      const mb = Math.round((Math.random() * 80 + 10)) * 50000; // 500 000 à 4 500 000
      const rem = Math.random() > 0.3 ? (Math.random() > 0.5 ? 10 : 5) : 0;
      const esc = Math.random() > 0.4 ? (Math.random() > 0.5 ? 2 : 1) : 0;
      const port = Math.random() > 0.5 ? Math.round((Math.random() * 8 + 2)) * 10000 : 0;

      const nc = rem ? mb * (1 - rem / 100) : mb;
      const escompte = esc ? nc * (esc / 100) : 0;
      const nf = nc - escompte;
      const ht = nf + port;
      const tva = ht * 0.18;
      const nap = ht + tva;

      currentTask = { mb, rem, esc, port, nc, escompte, nf, ht, tva, nap };
      isChecked = false;
      userAns = "";
      render();
    };

    const render = () => {
      const t = currentTask;
      el.innerHTML = `
        <div class="tool">
          <div class="panel">
            <h2>Énoncé généré aléatoirement</h2>
            <p class="sub">Prenez un papier ou votre calculatrice, résolvez la facture et indiquez le Net à payer (TTC).</p>
            <div style="background:var(--bg);padding:18px;border-radius:12px;font-size:15px;line-height:1.7;margin-bottom:20px">
              L'entreprise réalise une vente de marchandises :<br>
              • <strong>Montant brut :</strong> ${fmt(t.mb)} F CFA<br>
              ${t.rem ? `• <strong>Remise commerciale :</strong> ${t.rem} %<br>` : ''}
              ${t.esc ? `• <strong>Escompte financier :</strong> ${t.esc} %<br>` : ''}
              ${t.port ? `• <strong>Frais de transport forfaitaires :</strong> ${fmt(t.port)} F CFA HT<br>` : ''}
              • <strong>Taux de TVA :</strong> 18 %
            </div>
            <div class="field">
              <label for="gen-ans">Quel est le montant du Net à payer (TTC) ?</label>
              <input class="input" id="gen-ans" type="number" placeholder="Entrez votre calcul en F CFA" value="${esc(userAns)}" ${isChecked ? 'disabled' : ''}>
            </div>
            <div style="display:flex;gap:12px;margin-top:16px;flex-wrap:wrap">
              <button class="btn btn-primary" id="btn-check-gen" type="button" ${isChecked ? 'disabled' : ''}>Vérifier ma réponse</button>
              <button class="btn btn-outline" id="btn-next-gen" type="button">${icon('refresh', 'ic-sm')} Générer un autre énoncé</button>
            </div>
            <div id="gen-feedback" style="margin-top:18px"></div>
          </div>

          <div class="panel">
            <h2>Solution détaillée de la facture</h2>
            ${!isChecked ? `
              <div style="background:var(--surface-2);border:1px dashed var(--line);border-radius:12px;padding:36px 20px;text-align:center;margin-top:14px">
                <div style="width:44px;height:44px;border-radius:50%;background:var(--bg-subtle);display:grid;place-items:center;margin:0 auto 12px;color:var(--muted)">
                  ${icon('calc', 'ic-sm')}
                </div>
                <strong style="display:block;color:var(--fg);font-size:15px;margin-bottom:6px">Solution masquée</strong>
                <p style="color:var(--muted);font-size:13.5px;max-width:320px;margin:0 auto;line-height:1.5">
                  Calculez votre montant et cliquez sur <em>« Vérifier ma réponse »</em> pour dévoiler la décomposition complète de la facture.
                </p>
              </div>` : `
              <div class="fade-in" style="margin-top:14px">
                <div class="invoice">
                  <div class="invoice-row"><span class="lbl">Montant brut</span><span class="val">${fmt(t.mb)}</span></div>
                  ${t.rem ? `<div class="invoice-row minus"><span class="lbl">Remise ${t.rem} %</span><span class="val">− ${fmt(t.mb * t.rem / 100)}</span></div>` : ''}
                  <div class="invoice-row total"><span class="lbl">Net commercial</span><span class="val">${fmt(t.nc)}</span></div>
                  ${t.esc ? `<div class="invoice-row minus"><span class="lbl">Escompte ${t.esc} %</span><span class="val">− ${fmt(t.escompte)}</span></div>` : ''}
                  ${t.esc ? `<div class="invoice-row total"><span class="lbl">Net financier</span><span class="val">${fmt(t.nf)}</span></div>` : ''}
                  ${t.port ? `<div class="invoice-row plus"><span class="lbl">Port HT</span><span class="val">+ ${fmt(t.port)}</span></div>` : ''}
                  <div class="invoice-row plus"><span class="lbl">TVA 18 %</span><span class="val">+ ${fmt(t.tva)}</span></div>
                  <div class="invoice-row nap"><span class="lbl">Net à payer</span><span class="val">${fmt(t.nap)}</span></div>
                </div>
              </div>
            `}
          </div>
        </div>`;

      const input = $('#gen-ans');
      const checkBtn = $('#btn-check-gen');

      if (!isChecked && checkBtn) {
        checkBtn.addEventListener('click', () => {
          const rawVal = input.value.trim();
          if (!rawVal) {
            alert("Veuillez d'abord saisir votre résultat avant de pouvoir afficher la solution détaillée.");
            input.focus();
            return;
          }
          userAns = rawVal;
          isChecked = true;
          render();

          const val = num(userAns);
          const diff = Math.abs(val - t.nap);
          if (diff < 5) {
            confetti();
            unlockBadge('calc_guru');
            $('#gen-feedback').innerHTML = `<div class="feedback ok"><b>${icon('check', 'ic-sm')} Excellent résultat !</b><p>Votre calcul est parfaitement exact (${fmt(t.nap)} F CFA). La cascade de calcul détaillée est dévoilée ci-contre.</p></div>`;
          } else {
            $('#gen-feedback').innerHTML = `<div class="feedback ko"><b>${icon('x', 'ic-sm')} Écart détecté...</b><p>Vous avez proposé <strong>${fmt(val)} F CFA</strong>, alors que le Net à payer exact est de <strong>${fmt(t.nap)} F CFA</strong>. Consultez la cascade à droite pour analyser vos étapes de calcul.</p></div>`;
          }
        });
      }

      $('#btn-next-gen').addEventListener('click', generateTask);
    };

    generateTask();
  }

  /* ── Calculateur de facture ──────────────────────────────── */
  function toolFacture(el) {
    const PRESETS = {
      abc: { mb: 1000000, rabais: 15, remises: [], ristourne: 0, esc: 1, port: 70000, tva: 18 },
      cascade: { mb: 2500000, rabais: 0, remises: [10, 5], ristourne: 2, esc: 2, port: 0, tva: 18 },
      zero: { mb: 0, rabais: 0, remises: [], ristourne: 0, esc: 0, port: 0, tva: 18 }
    };
    let s = JSON.parse(JSON.stringify(PRESETS.abc));
    let view = "client";

    el.innerHTML = `
      <div class="tool">
        <div class="panel">
          <h2>Données de la facture</h2>
          <p class="sub">Les réductions commerciales s'appliquent en cascade. L'escompte se calcule sur le Net commercial.</p>
          <div class="field"><label for="f-mb">Montant brut (F CFA)</label><input class="input" id="f-mb" type="number" min="0" step="1000"></div>
          <div class="field-row">
            <div class="field"><label for="f-rabais">Rabais</label><div class="input-suffix"><input class="input" id="f-rabais" type="number" min="0" max="100" step="0.5"><span>%</span></div></div>
            <div class="field"><label for="f-ristourne">Ristourne</label><div class="input-suffix"><input class="input" id="f-ristourne" type="number" min="0" max="100" step="0.5"><span>%</span></div></div>
          </div>
          <div class="field">
            <label>Remise(s)</label>
            <div class="remise-list" id="f-remises"></div>
            <button class="link-btn" id="f-add" type="button">${icon("plus", "ic-sm")} Ajouter une remise</button>
          </div>
          <div class="field-row">
            <div class="field"><label for="f-esc">Escompte</label><div class="input-suffix"><input class="input" id="f-esc" type="number" min="0" max="100" step="0.5"><span>%</span></div></div>
            <div class="field"><label for="f-port">Port HT (F CFA)</label><input class="input" id="f-port" type="number" min="0" step="1000"></div>
          </div>
          <div class="field"><label for="f-tva">Taux de TVA</label><div class="input-suffix"><input class="input" id="f-tva" type="number" min="0" max="100" step="0.5"><span>%</span></div></div>
          <div class="field"><label>Exemples</label>
            <div class="presets">
              <button class="chip" data-preset="abc" type="button">Facture ABC vers BAC (cours)</button>
              <button class="chip" data-preset="cascade" type="button">Remises en cascade</button>
              <button class="chip" data-preset="zero" type="button">Tout effacer</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="invoice-head"><h2>Facture de doit</h2><span class="pill brand" id="f-tvapill"></span></div>
          <div class="invoice" id="f-out"></div>
          <div class="journal-box">
            <div class="invoice-head" style="flex-wrap:wrap;gap:12px">
              <h3>Écriture au journal</h3>
              <div class="seg" id="f-view" style="width:100%;max-width:380px">
                <button type="button" data-v="client">Chez le client</button>
                <button type="button" data-v="fournisseur">Chez le fournisseur</button>
                <button type="button" data-v="miroir">Vue Miroir (2 colonnes)</button>
              </div>
            </div>
            <div id="f-journal"></div>
          </div>
        </div>
      </div>`;

    const ids = ["mb", "rabais", "ristourne", "esc", "port", "tva"];
    const fill = () => {
      ids.forEach((k) => { $("#f-" + k).value = s[k] || ""; });
      $("#f-remises").innerHTML = s.remises.map((r, k) => `
        <div class="remise-item">
          <div class="input-suffix"><input class="input" data-remise="${k}" type="number" min="0" max="100" step="0.5" value="${r}" aria-label="Remise ${k + 1}"><span>%</span></div>
          <button class="icon-btn" data-del="${k}" type="button" aria-label="Supprimer la remise ${k + 1}">${icon("trash", "ic-sm")}</button>
        </div>`).join("") || `<p class="t-empty" style="padding:0">Aucune remise.</p>`;
      compute();
    };

    const row = (cls, lbl, val, sub = "") => `<div class="invoice-row ${cls}"><span class="lbl">${lbl}${sub ? `<small>${sub}</small>` : ""}</span><span class="val">${val}</span></div>`;

    const compute = () => {
      let base = s.mb, html = row("", "Montant brut", fmt(s.mb));
      const reduce = (name, pct) => {
        if (!pct) return;
        const amt = base * pct / 100;
        html += row("minus", `${name} ${pct} %`, "− " + fmt(amt), `sur ${fmt(base)}`);
        base -= amt;
      };
      reduce("Rabais", s.rabais);
      s.remises.forEach((r, k) => reduce(s.remises.length > 1 ? `Remise ${k + 1}` : "Remise", r));
      reduce("Ristourne", s.ristourne);
      const nc = base;
      html += row("total", "Net commercial", fmt(nc));
      const escompte = nc * s.esc / 100;
      if (s.esc) html += row("minus", `Escompte ${s.esc} %`, "− " + fmt(escompte), "sur le Net commercial");
      const nf = nc - escompte;
      if (s.esc) html += row("total", "Net financier", fmt(nf));
      if (s.port) html += row("plus", "Port HT", "+ " + fmt(s.port));
      const ht = nf + s.port;
      if (s.port) html += row("total", "Sous-total HT", fmt(ht));
      const tva = ht * s.tva / 100;
      html += row("plus", `TVA ${s.tva} %`, "+ " + fmt(tva));
      const nap = ht + tva;
      html += row("nap", "Net à payer", fmt(nap));
      $("#f-out").innerHTML = html;
      $("#f-tvapill").textContent = "TVA " + s.tva + " %";

      const linesClient = [
        ["d", "601", "Achats de marchandises", nc],
        ["d", "6015", "Frais sur achats (port)", s.port],
        ["d", "445", "État, TVA récupérable", tva],
        ["c", "401", "Fournisseurs", nap],
        ["c", "773", "Escomptes obtenus", escompte]
      ];
      const linesFournisseur = [
        ["d", "411", "Clients", nap],
        ["d", "673", "Escomptes accordés", escompte],
        ["c", "701", "Ventes de marchandises", nc],
        ["c", "707", "Produits accessoires (port)", s.port],
        ["c", "443", "État, TVA facturée", tva]
      ];

      const renderTable = (lines) => {
        const shown = lines.filter((l) => Math.round(l[3]) !== 0);
        const td = shown.filter((l) => l[0] === "d").reduce((a, l) => a + l[3], 0);
        const tc = shown.filter((l) => l[0] === "c").reduce((a, l) => a + l[3], 0);
        return `
          <table class="journal-table">
            <thead><tr><th>Compte</th><th>Intitulé</th><th style="text-align:right">Débit</th><th style="text-align:right">Crédit</th></tr></thead>
            <tbody>
              ${shown.map((l) => `<tr class="${l[0] === "c" ? "cr" : ""}"><td class="acc">${l[1]}</td><td>${l[2]}</td>
                <td class="num">${l[0] === "d" ? fmt(l[3]) : ""}</td><td class="num">${l[0] === "c" ? fmt(l[3]) : ""}</td></tr>`).join("")}
              <tr><td></td><td><b>Totaux</b></td><td class="num"><b>${fmt(td)}</b></td><td class="num"><b>${fmt(tc)}</b></td></tr>
            </tbody>
          </table>`;
      };

      if (nap <= 0) {
        $("#f-journal").innerHTML = `<p class="t-empty">Saisissez un montant brut pour générer l'écriture.</p>`;
      } else if (view === "miroir") {
        $("#f-journal").innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:16px">
            <div>
              <span class="pill" style="font-size:11px;font-weight:700;margin-bottom:8px;background:var(--brand-soft);color:var(--brand)">Livre-journal de l'Acheteur (Client)</span>
              ${renderTable(linesClient)}
            </div>
            <div>
              <span class="pill" style="font-size:11px;font-weight:700;margin-bottom:8px;background:var(--ok-soft);color:var(--ok)">Livre-journal du Vendeur (Fournisseur)</span>
              ${renderTable(linesFournisseur)}
            </div>
          </div>`;
      } else {
        $("#f-journal").innerHTML = renderTable(view === "client" ? linesClient : linesFournisseur);
      }
      $$("#f-view button").forEach((b) => b.classList.toggle("on-d", b.dataset.v === view));
    };

    ids.forEach((k) => $("#f-" + k).addEventListener("input", (e) => { s[k] = num(e.target.value); compute(); }));
    $("#f-remises").addEventListener("input", (e) => {
      if (e.target.dataset.remise !== undefined) { s.remises[+e.target.dataset.remise] = num(e.target.value); compute(); }
    });
    $("#f-remises").addEventListener("click", (e) => {
      const b = e.target.closest("[data-del]");
      if (b) { s.remises.splice(+b.dataset.del, 1); fill(); }
    });
    $("#f-add").addEventListener("click", () => {
      s.remises.push(5); fill();
      const inputs = $$("#f-remises input"); inputs[inputs.length - 1].focus();
    });
    el.addEventListener("click", (e) => {
      const p = e.target.closest("[data-preset]");
      if (p) { s = JSON.parse(JSON.stringify(PRESETS[p.dataset.preset])); fill(); }
      const v = e.target.closest("#f-view button");
      if (v) { view = v.dataset.v; compute(); }
    });
    fill();
  }

  /* ── Simulateur de compte en T ───────────────────────────── */
  function toolCompteT(el) {
    const ACCOUNTS = {
      "52": { l: "Banques", type: "actif" },
      "57": { l: "Caisse", type: "actif" },
      "411": { l: "Clients", type: "actif" },
      "401": { l: "Fournisseurs", type: "passif" },
      "10": { l: "Capital", type: "passif" },
      "601": { l: "Achats de marchandises", type: "charge" },
      "701": { l: "Ventes de marchandises", type: "produit" }
    };
    const RULES = {
      actif: "Compte d'actif : il augmente au débit et diminue au crédit. Son solde est normalement débiteur.",
      passif: "Compte de passif : il augmente au crédit et diminue au débit. Son solde est normalement créditeur.",
      charge: "Compte de charges : il s'enregistre au débit. Son solde est normalement débiteur.",
      produit: "Compte de produits : il s'enregistre au crédit. Son solde est normalement créditeur."
    };
    const EXAMPLES = [
      { l: "Apport en capital", v: 2000000, s: "d" },
      { l: "Vente encaissée", v: 450000, s: "d" },
      { l: "Achat de marchandises", v: 350000, s: "c" },
      { l: "Paiement des salaires", v: 200000, s: "c" },
      { l: "Règlement fournisseur", v: 2100000, s: "c" }
    ];
    let acc = "52", entries = [], side = "d";

    el.innerHTML = `
      <div class="tool">
        <div class="panel">
          <h2>Nouvelle opération</h2>
          <p class="sub" id="t-rule"></p>
          <div class="field"><label for="t-acc">Compte</label>
            <select class="input" id="t-acc">${Object.entries(ACCOUNTS).map(([n, a]) => `<option value="${n}">${n} — ${a.l}</option>`).join("")}</select>
          </div>
          <div class="field"><label for="t-lbl">Libellé</label><input class="input" id="t-lbl" type="text" placeholder="Ex : vente au comptant" style="font-family:var(--sans)"></div>
          <div class="field-row">
            <div class="field"><label for="t-val">Montant (F CFA)</label><input class="input" id="t-val" type="number" min="0" step="1000" placeholder="0"></div>
            <div class="field"><label>Sens</label>
              <div class="seg" id="t-side"><button type="button" data-s="d">Débit</button><button type="button" data-s="c">Crédit</button></div>
            </div>
          </div>
          <button class="btn btn-primary" id="t-add" type="button" style="width:100%">${icon("plus", "ic-sm")} Passer l'opération</button>
          <div class="field" style="margin-top:22px"><label>Exemples sur le compte Banques</label>
            <div class="presets">${EXAMPLES.map((x, k) => `<button class="chip" data-ex="${k}" type="button">${x.l} (${x.s === "d" ? "D" : "C"} ${fmt(x.v)})</button>`).join("")}</div>
          </div>
        </div>

        <div class="panel">
          <div class="t-sim">
            <div class="t-sim-title" id="t-title"></div>
            <div class="t-sim-grid">
              <div><div class="t-side d">Débit</div><div id="t-d"></div></div>
              <div><div class="t-side c">Crédit</div><div id="t-c"></div></div>
            </div>
            <div class="t-totals"><div id="t-td"></div><div id="t-tc"></div></div>
            <div id="t-solde"></div>
            <div style="display:flex;justify-content:flex-end;margin-top:14px">
              <button class="btn btn-ghost btn-sm" id="t-reset" type="button">${icon("refresh", "ic-sm")} Vider le compte</button>
            </div>
          </div>
        </div>
      </div>`;

    const render = () => {
      const a = ACCOUNTS[acc];
      $("#t-title").textContent = `${acc} — ${a.l}`;
      $("#t-rule").textContent = RULES[a.type];
      $$("#t-side button").forEach((b) => { b.className = b.dataset.s === side ? (side === "d" ? "on-d" : "on-c") : ""; });
      const list = (s) => {
        const items = entries.map((e, k) => ({ ...e, k })).filter((e) => e.s === s);
        return items.length ? items.map((e) => `
          <div class="t-entry"><span class="l" title="${esc(e.l)}">${esc(e.l)}</span><span style="display:flex;gap:6px;align-items:center"><span class="v">${fmt(e.v)}</span>
          <button type="button" data-rm="${e.k}" aria-label="Supprimer">${icon("x", "ic-sm")}</button></span></div>`).join("")
          : `<div class="t-empty">Aucune opération</div>`;
      };
      $("#t-d").innerHTML = list("d");
      $("#t-c").innerHTML = list("c");
      const td = entries.filter((e) => e.s === "d").reduce((x, e) => x + e.v, 0);
      const tc = entries.filter((e) => e.s === "c").reduce((x, e) => x + e.v, 0);
      $("#t-td").textContent = "TD " + fmt(td);
      $("#t-tc").textContent = "TC " + fmt(tc);

      let html = "";
      if (entries.length) {
        const diff = td - tc;
        if (diff === 0) {
          html = `<div class="t-solde"><span>Compte soldé (TD = TC)</span><b>0</b></div>`;
        } else {
          const deb = diff > 0;
          const normalDeb = a.type === "actif" || a.type === "charge";
          let note = deb ? "TD > TC : pour arrêter le compte, on inscrit le solde au crédit." : "TC > TD : pour arrêter le compte, on inscrit le solde au débit.";
          if (deb !== normalDeb) {
            note += acc === "52"
              ? " Un compte Banques créditeur correspond à un découvert (trésorerie-passif)."
              : " Attention : ce sens de solde est inhabituel pour ce type de compte.";
          }
          html = `<div class="t-solde ${deb ? "" : "cr"}"><div><div style="font-weight:600">Solde ${deb ? "débiteur" : "créditeur"}</div><div style="font-size:13px;color:var(--muted)">${note}</div></div><b>${fmt(Math.abs(diff))}</b></div>`;
        }
      }
      $("#t-solde").innerHTML = html;
    };

    const add = (l, v, s) => {
      if (!(v > 0)) { toast("Indiquez un montant supérieur à zéro."); return false; }
      entries.push({ l: l || (s === "d" ? "Opération au débit" : "Opération au crédit"), v, s });
      render();
      return true;
    };

    $("#t-acc").addEventListener("change", (e) => { acc = e.target.value; entries = []; render(); });
    $("#t-side").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { side = b.dataset.s; render(); } });
    $("#t-add").addEventListener("click", () => {
      if (add($("#t-lbl").value.trim(), num($("#t-val").value), side)) { $("#t-lbl").value = ""; $("#t-val").value = ""; $("#t-lbl").focus(); }
    });
    $("#t-val").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#t-add").click(); });
    $("#t-reset").addEventListener("click", () => { entries = []; render(); });
    el.addEventListener("click", (e) => {
      const x = e.target.closest("[data-ex]");
      if (x) {
        if (acc !== "52") { acc = "52"; entries = []; $("#t-acc").value = "52"; }
        const ex = EXAMPLES[+x.dataset.ex];
        add(ex.l, ex.v, ex.s);
      }
      const rm = e.target.closest("[data-rm]");
      if (rm) { entries.splice(+rm.dataset.rm, 1); render(); }
    });
    render();
  }

  /* ── Fiches du plan comptable ────────────────────────────── */
  function toolFiches(el) {
    let cls = "all", mode = "n2l", deck = [], pos = 0, known = 0, again = 0, unique = 0, flipped = false;

    el.innerHTML = `
      <div class="tool">
        <div class="flash-wrap">
          <div class="flash-controls">
            <select class="input" id="fc-cls" style="width:auto" aria-label="Classe">
              <option value="all">Toutes les classes</option>
              ${Object.entries(C.classNames).map(([k, v]) => `<option value="${k}">Classe ${k} — ${v}</option>`).join("")}
            </select>
            <div class="seg" id="fc-mode" style="width:100%;max-width:340px">
              <button type="button" data-m="n2l">Numéro → intitulé</button>
              <button type="button" data-m="l2n">Intitulé → numéro</button>
            </div>
          </div>
          <div id="fc-body" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:20px"></div>
        </div>
      </div>`;

    const build = () => {
      deck = shuffle(C.accounts.filter((a) => cls === "all" || String(a.c) === cls));
      pos = 0; known = 0; again = 0; unique = deck.length; flipped = false;
      render();
    };

    const render = () => {
      $$("#fc-mode button").forEach((b) => b.classList.toggle("on-d", b.dataset.m === mode));
      const body = $("#fc-body");
      if (pos >= deck.length) {
        const pct = unique ? Math.round((known / unique) * 100) : 0;
        body.innerHTML = `
          <div class="panel" style="text-align:center;max-width:520px;width:100%">
            <div class="ring" style="margin:0 auto 14px">${ring(pct, 26, pct + "%")}</div>
            <h2>Série terminée</h2>
            <p class="sub" style="margin-top:6px">${known} compte${known > 1 ? "s" : ""} sur ${unique} reconnu${known > 1 ? "s" : ""} du premier coup${again ? `, ${again} carte${again > 1 ? "s" : ""} revue${again > 1 ? "s" : ""}` : ""}.</p>
            <button class="btn btn-primary" id="fc-restart" type="button">${icon("refresh", "ic-sm")} Nouvelle série</button>
          </div>`;
        $("#fc-restart").addEventListener("click", build);
        if (pct >= 80) confetti();
        return;
      }
      const a = deck[pos];
      const front = mode === "n2l"
        ? `<div class="flash-num">${a.n}</div><small>Classe ${a.c} — ${C.classNames[a.c]}</small>`
        : `<div class="flash-label" style="font-family:var(--serif);font-size:26px;line-height:1.25">${esc(a.l)}</div><small>Classe ${a.c} — ${C.classNames[a.c]}</small>`;
      const back = mode === "n2l"
        ? `<div class="flash-label">${esc(a.l)}</div><small>Compte ${a.n}</small>`
        : `<div class="flash-num" style="color:inherit">${a.n}</div><small>${esc(a.l)}</small>`;
      body.innerHTML = `
        <div class="flash-score"><span>Carte <b>${pos + 1}</b> / ${deck.length}</span><span>Reconnues <b>${known}</b></span><span>À revoir <b>${again}</b></span></div>
        <div class="flashcard ${flipped ? "flipped" : ""}" id="fc-card" role="button" tabindex="0" aria-label="Retourner la carte">
          <div class="flash-inner">
            <div class="flash-face front">${front}<span class="flash-hint">Cliquez ou appuyez sur Espace pour retourner</span></div>
            <div class="flash-face back">${back}</div>
          </div>
        </div>
        <div class="flash-controls">
          <button class="btn btn-again" id="fc-again" type="button">${icon("refresh", "ic-sm")} À revoir <kbd>1</kbd></button>
          <button class="btn btn-know" id="fc-know" type="button">${icon("check", "ic-sm")} Je savais <kbd>2</kbd></button>
        </div>`;
      $("#fc-card").addEventListener("click", flip);
      $("#fc-again").addEventListener("click", () => answer(false));
      $("#fc-know").addEventListener("click", () => answer(true));
    };

    const flip = () => { flipped = !flipped; const c = $("#fc-card"); if (c) c.classList.toggle("flipped", flipped); };
    const answer = (ok) => {
      if (pos >= deck.length) return;
      const card = deck[pos];
      if (ok) { if (!card._seen) known++; }
      else { again++; card._seen = true; deck.push(card); }
      pos++; flipped = false; render();
    };

    $("#fc-cls").addEventListener("change", (e) => { cls = e.target.value; build(); });
    $("#fc-mode").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { mode = b.dataset.m; flipped = false; render(); } });

    const onKey = (e) => {
      if (e.target.matches("input, select, textarea") || !$("#searchModal").hidden) return;
      if (e.code === "Space") { e.preventDefault(); flip(); }
      else if (e.key === "1") answer(false);
      else if (e.key === "2") answer(true);
    };
    document.addEventListener("keydown", onKey);
    build();
    return () => document.removeEventListener("keydown", onKey);
  }

  /* ── Classer au bilan ────────────────────────────────────── */
  function toolBilan(el) {
    let items, placed, errors, picked;

    el.innerHTML = `
      <div class="tool">
        <div class="sort-wrap">
          <p class="sub" style="color:var(--muted);margin-bottom:14px">Glissez chaque poste dans la bonne colonne, ou touchez un poste puis une colonne. L'actif regroupe les emplois, le passif les ressources.</p>
          <div class="sort-pool" id="sb-pool"></div>
          <div class="sort-zones">
            <div class="zone actif" data-zone="actif"><h3><span>Actif — Emplois</span><span id="sb-na"></span></h3><div class="items"></div></div>
            <div class="zone passif" data-zone="passif"><h3><span>Passif — Ressources</span><span id="sb-np"></span></h3><div class="items"></div></div>
          </div>
          <div class="sort-foot">
            <p id="sb-status"></p>
            <button class="btn btn-outline btn-sm" id="sb-reset" type="button">${icon("refresh", "ic-sm")} Recommencer</button>
          </div>
        </div>
      </div>`;

    const reset = () => {
      items = shuffle(C.bilanItems).map((x, k) => ({ ...x, k }));
      placed = new Set(); errors = 0; picked = null;
      render();
    };

    const chip = (it, cls = "") => `<div class="sort-item ${cls}" data-k="${it.k}" ${cls ? "" : 'draggable="true" tabindex="0" role="button"'}>${esc(it.l)}</div>`;

    const render = () => {
      const pool = items.filter((it) => !placed.has(it.k));
      $("#sb-pool").innerHTML = pool.length ? pool.map((it) => chip(it, picked === it.k ? "picked" : "").replace('class="sort-item picked"', 'class="sort-item picked" draggable="true" tabindex="0" role="button"')).join("")
        : `<span style="color:var(--muted);font-size:14px">Tous les postes sont classés.</span>`;
      ["actif", "passif"].forEach((z) => {
        $(`[data-zone="${z}"] .items`).innerHTML = items.filter((it) => placed.has(it.k) && it.s === z).map((it) => chip(it, "right")).join("");
      });
      const na = items.filter((it) => it.s === "actif"), np = items.filter((it) => it.s === "passif");
      $("#sb-na").textContent = `${na.filter((it) => placed.has(it.k)).length}/${na.length}`;
      $("#sb-np").textContent = `${np.filter((it) => placed.has(it.k)).length}/${np.length}`;
      const done = placed.size === items.length;
      $("#sb-status").innerHTML = done
        ? `<b style="color:var(--ok)">Exercice terminé</b> avec ${errors} erreur${errors > 1 ? "s" : ""}.`
        : `${placed.size} sur ${items.length} postes classés · ${errors} erreur${errors > 1 ? "s" : ""}`;
    };

    const tryPlace = (k, zone) => {
      const it = items.find((x) => x.k === k);
      if (!it || placed.has(k)) return;
      picked = null;
      if (it.s === zone) {
        placed.add(k);
        render();
        if (placed.size === items.length) { toast(errors ? `Terminé avec ${errors} erreur${errors > 1 ? "s" : ""}.` : "Sans faute, bravo."); if (!errors) confetti(); }
      } else {
        errors++;
        render();
        const node = $(`#sb-pool [data-k="${k}"]`);
        if (node) { node.classList.add("wrong"); setTimeout(() => node.classList.remove("wrong"), 600); }
        toast(`« ${it.l} » : emploi ou ressource ? Réessayez.`);
      }
    };

    const pool = $("#sb-pool");
    pool.addEventListener("click", (e) => {
      const n = e.target.closest(".sort-item");
      if (!n) return;
      const k = +n.dataset.k;
      picked = picked === k ? null : k;
      render();
    });
    pool.addEventListener("keydown", (e) => {
      const n = e.target.closest(".sort-item");
      if (!n) return;
      if (e.key === "ArrowLeft") tryPlace(+n.dataset.k, "actif");
      if (e.key === "ArrowRight") tryPlace(+n.dataset.k, "passif");
      if (e.key === "Enter") n.click();
    });
    pool.addEventListener("dragstart", (e) => {
      const n = e.target.closest(".sort-item");
      if (!n) return;
      e.dataTransfer.setData("text/plain", n.dataset.k);
      n.classList.add("dragging");
    });
    pool.addEventListener("dragend", (e) => { const n = e.target.closest(".sort-item"); if (n) n.classList.remove("dragging"); });

    $$(".zone", el).forEach((z) => {
      z.addEventListener("dragover", (e) => { e.preventDefault(); z.classList.add("over"); });
      z.addEventListener("dragleave", () => z.classList.remove("over"));
      z.addEventListener("drop", (e) => { e.preventDefault(); z.classList.remove("over"); tryPlace(+e.dataTransfer.getData("text/plain"), z.dataset.zone); });
      z.addEventListener("click", () => { if (picked !== null) tryPlace(picked, z.dataset.zone); });
    });
    $("#sb-reset").addEventListener("click", reset);
    reset();
  }


  /* ============================================================
     EXERCICES INTERACTIFS GUIDÉS
     ============================================================ */
  function viewExercises(exId) {
    if (exId) {
      if (!(C.exercises || []).some(e => e.id === exId)) {
        const foundLvl = LEVEL_ORDER.find(l => (LEVELS_MAP[l].exercises || []).some(e => e.id === exId));
        if (foundLvl && foundLvl !== currentLevelId) setLevelInternal(foundLvl);
      }
      return renderSingleExercise(exId);
    }

    const exs = C.exercises || [];
    const doneCount = exs.filter(e => state.exDone.has(e.id)).length;
    const hp = readPublicParams();
    let q = hp.get("q") || "";
    let typeFilter = hp.get("type") || "";
    let etatFilter = hp.get("etat") || "";
    let sortBy = hp.get("sort") || "position";
    let page = Math.max(1, Number(hp.get("page")) || 1);
    const PER_PAGE = 6;

    app.innerHTML = `
      <div class="wrap">
        <div class="page-head fade-in">
          <span class="eyebrow">Entraînement · ${esc(C.short)}</span>
          <h1>Exercices d'application — ${esc(C.title)}</h1>
          <p>Mettez en pratique vos acquis sur des cas pratiques conformes au SYSCOHADA révisé. Vos réponses sont corrigées automatiquement.</p>
          <div style="margin-top:14px;font-size:14px;color:var(--muted)">
            Progression : <strong style="color:var(--brand)">${doneCount} / ${exs.length}</strong> exercices réussis
          </div>
        </div>

        <div class="filter-bar fade-in" style="margin-bottom:20px;display:grid;grid-template-columns:repeat(auto-fit, minmax(170px, 1fr));gap:10px;align-items:center">
          <input class="input" id="exSearch" type="search" value="${esc(q)}" placeholder="Rechercher un exercice..." aria-label="Rechercher un exercice" />
          <select class="input" id="exType" aria-label="Filtrer par type">
            <option value="" ${typeFilter === "" ? "selected" : ""}>Tous les types</option>
            <option value="journal" ${typeFilter === "journal" ? "selected" : ""}>Journal</option>
            <option value="facture" ${typeFilter === "facture" ? "selected" : ""}>Facture</option>
            <option value="compte" ${typeFilter === "compte" ? "selected" : ""}>Compte en T</option>
            <option value="bilan" ${typeFilter === "bilan" ? "selected" : ""}>Bilan</option>
          </select>
          <select class="input" id="exEtat" aria-label="Filtrer par statut">
            <option value="" ${etatFilter === "" ? "selected" : ""}>Tous les états</option>
            <option value="todo" ${etatFilter === "todo" ? "selected" : ""}>À faire</option>
            <option value="done" ${etatFilter === "done" ? "selected" : ""}>Validés</option>
          </select>
          <select class="input" id="exSort" aria-label="Trier les exercices">
            <option value="position" ${sortBy === "position" ? "selected" : ""}>Ordre du programme</option>
            <option value="title" ${sortBy === "title" ? "selected" : ""}>Titre (A-Z)</option>
          </select>
        </div>

        <div id="exResultsMeta" style="font-size:13px;color:var(--muted);margin-bottom:12px"></div>
        <div class="ex-grid fade-in" id="exGrid"></div>
        <div id="exPager" style="display:flex;justify-content:center;align-items:center;gap:12px;margin-top:22px;flex-wrap:wrap"></div>
      </div>`;

    const drawEx = () => {
      writePublicParams("exercices", { q, type: typeFilter, etat: etatFilter, sort: sortBy, page }, { sort: "position", page: 1 });
      const nq = norm(q);
      let list = exs.filter((e) => {
        if (typeFilter && e.type !== typeFilter) return false;
        const isDone = state.exDone.has(e.id);
        if (etatFilter === "done" && !isDone) return false;
        if (etatFilter === "todo" && isDone) return false;
        if (nq) {
          const chObj = C.chapters.find(c => c.id === e.ch);
          const hay = norm(`${e.title} ${e.source || ""} ${e.type || ""} ${chObj ? chObj.title : ""}`);
          if (!hay.includes(nq)) return false;
        }
        return true;
      });

      if (sortBy === "title") {
        list = list.slice().sort((a, b) => a.title.localeCompare(b.title, "fr"));
      }

      const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
      if (page > totalPages) page = totalPages;
      const slice = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

      const metaEl = $("#exResultsMeta");
      if (metaEl) metaEl.textContent = `${list.length} exercice${list.length > 1 ? "s" : ""} trouvé${list.length > 1 ? "s" : ""}`;

      const grid = $("#exGrid");
      if (!slice.length) {
        grid.innerHTML = `<div class="panel" style="grid-column:1/-1;text-align:center;padding:28px"><p style="margin:0 0 12px;color:var(--muted)">Aucun exercice ne correspond à vos critères.</p><button class="btn btn-outline btn-sm" id="exResetFilters" type="button">Réinitialiser les filtres</button></div>`;
        const rst = $("#exResetFilters");
        if (rst) rst.addEventListener("click", () => {
          q = ""; typeFilter = ""; etatFilter = ""; sortBy = "position"; page = 1;
          $("#exSearch").value = ""; $("#exType").value = ""; $("#exEtat").value = ""; $("#exSort").value = "position";
          drawEx();
        });
      } else {
        grid.innerHTML = slice.map((e) => {
          const isDone = state.exDone.has(e.id);
          const chObj = C.chapters.find(c => c.id === e.ch);
          return `
            <a class="ex-card" href="#/exercices/${e.id}">
              <div>
                <div class="ex-meta" style="margin-bottom:10px">
                  <span class="ex-badge ${isDone ? 'done' : ''}">${isDone ? icon('check', 'ic-sm') + ' Validé' : 'Niveau ' + e.level}</span>
                  <span style="color:var(--muted)">${e.source || 'Cours'}</span>
                </div>
                <h3>${esc(e.title)}</h3>
                <p style="margin-top:8px">${chObj ? esc(chObj.title) : ''}</p>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px">
                <span style="font-size:13px;color:var(--brand);font-weight:600">Type : ${e.type.toUpperCase()}</span>
                <span class="btn btn-outline btn-sm">${isDone ? 'Refaire' : 'Résoudre'}</span>
              </div>
            </a>`;
        }).join('');
      }

      const pager = $("#exPager");
      if (totalPages > 1) {
        pager.innerHTML = `
          <button class="btn btn-outline btn-sm" id="exPrev" type="button" ${page <= 1 ? "disabled" : ""}>Précédent</button>
          <span style="font-size:13px;color:var(--muted)">Page ${page} / ${totalPages}</span>
          <button class="btn btn-outline btn-sm" id="exNext" type="button" ${page >= totalPages ? "disabled" : ""}>Suivant</button>`;
        $("#exPrev").addEventListener("click", () => { if (page > 1) { page--; drawEx(); } });
        $("#exNext").addEventListener("click", () => { if (page < totalPages) { page++; drawEx(); } });
      } else {
        pager.innerHTML = "";
      }
    };

    const debouncedEx = debounce(() => { page = 1; drawEx(); }, 250);
    $("#exSearch").addEventListener("input", (e) => { q = e.target.value.trim(); debouncedEx(); });
    $("#exType").addEventListener("change", (e) => { typeFilter = e.target.value; page = 1; drawEx(); });
    $("#exEtat").addEventListener("change", (e) => { etatFilter = e.target.value; page = 1; drawEx(); });
    $("#exSort").addEventListener("change", (e) => { sortBy = e.target.value; page = 1; drawEx(); });
    drawEx();
  }

  function renderSingleExercise(exId) {
    const ex = (C.exercises || []).find(e => e.id === exId);
    if (!ex) {
      location.hash = '#/exercices';
      return;
    }

    app.innerHTML = `
      <div class="wrap ex-view fade-in">
        <div style="margin-bottom:20px">
          <a class="btn btn-ghost btn-sm" href="#/exercices">${icon('arrowL', 'ic-sm')} Retour aux exercices</a>
        </div>
        <div class="ex-panel">
          <div class="ex-header">
            <span class="eyebrow">Exercice ${ex.type.toUpperCase()} · ${ex.source || 'SYSCOHADA'}</span>
            <h2>${esc(ex.title)}</h2>
          </div>
          <div class="ex-context">${ex.context || ''}</div>
          <div id="ex-runner"></div>
        </div>
      </div>`;

    const runner = $('#ex-runner');
    if (ex.type === 'journal') renderExerciseJournal(runner, ex);
    else if (ex.type === 'facture') renderExerciseFacture(runner, ex);
    else if (ex.type === 'compte') renderExerciseCompte(runner, ex);
    else if (ex.type === 'bilan') renderExerciseBilan(runner, ex);
  }

  function renderExerciseJournal(runner, ex) {
    let currentOpIdx = 0;
    const ops = ex.ops || [];

    const renderStep = () => {
      if (currentOpIdx >= ops.length) {
        state.exDone.add(ex.id);
        saveExDone();
        checkBadges();
        confetti();
        runner.innerHTML = `
          <div style="text-align:center;padding:30px 10px">
            <div style="font-size:48px;color:var(--ok);margin-bottom:12px">${icon('check')}</div>
            <h3>Exercice validé avec succès !</h3>
            <p style="color:var(--muted);margin-top:6px">Toutes les opérations ont été correctement imputées au journal.</p>
            <div style="margin-top:24px;display:flex;gap:12px;justify-content:center">
              <a class="btn btn-primary" href="#/exercices">Liste des exercices</a>
              <button class="btn btn-outline" id="ex-restart">Recommencer</button>
            </div>
          </div>`;
        $('#ex-restart').addEventListener('click', () => { currentOpIdx = 0; renderStep(); });
        return;
      }

      const op = ops[currentOpIdx];
      runner.innerHTML = `
        <div style="margin-bottom:20px">
          <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:14px;color:var(--muted)">
            <span>Opération <b>${currentOpIdx + 1} / ${ops.length}</b></span>
            <span>Date : <b>${op.date}</b></span>
          </div>
          <p style="font-size:16px;font-weight:600;margin-bottom:16px">${esc(op.text)}</p>
          <div id="op-lines" style="display:flex;flex-direction:column;gap:10px"></div>
          <div style="margin-top:14px">
            <button class="btn btn-ghost btn-sm" id="btn-add-line" type="button">${icon('plus', 'ic-sm')} Ajouter une ligne</button>
          </div>
          <div id="op-feedback" style="margin-top:16px"></div>
          <div style="margin-top:24px;display:flex;justify-content:flex-end">
            <button class="btn btn-primary" id="btn-val-op" type="button">Vérifier l'écriture</button>
          </div>
        </div>`;

      const linesBox = $('#op-lines');
      const addLine = (side = 'd') => {
        const row = document.createElement('div');
        row.className = 'journal-entry-row';
        row.innerHTML = `
          <select class="input j-side">
            <option value="d" ${side === 'd' ? 'selected' : ''}>DÉBIT</option>
            <option value="c" ${side === 'c' ? 'selected' : ''}>CRÉDIT</option>
          </select>
          <input class="input j-acc" type="text" placeholder="N° compte (ex: 601)" list="dl-accounts" />
          <input class="input j-deb" type="number" placeholder="Montant Débit" ${side === 'c' ? 'disabled' : ''} />
          <input class="input j-cred" type="number" placeholder="Montant Crédit" ${side === 'd' ? 'disabled' : ''} />
          <button class="icon-btn j-del" type="button">${icon('trash', 'ic-sm')}</button>`;

        const sSelect = row.querySelector('.j-side');
        const dIn = row.querySelector('.j-deb');
        const cIn = row.querySelector('.j-cred');
        sSelect.addEventListener('change', () => {
          if (sSelect.value === 'd') { dIn.disabled = false; cIn.disabled = true; cIn.value = ''; }
          else { dIn.disabled = true; cIn.disabled = false; dIn.value = ''; }
        });
        row.querySelector('.j-del').addEventListener('click', () => {
          if ($$('.journal-entry-row', linesBox).length > 2) row.remove();
          else toast('Une écriture comporte au moins 2 lignes.');
        });
        linesBox.appendChild(row);
      };

      // Initialise deux lignes de saisie par défaut (une au débit, une au crédit)
      addLine('d');
      addLine('c');

      $('#btn-add-line').addEventListener('click', () => addLine('d'));

      $('#btn-val-op').addEventListener('click', () => {
        const rows = $$('.journal-entry-row', linesBox);
        const entries = rows.map(r => {
          const side = r.querySelector('.j-side').value;
          const acc = r.querySelector('.j-acc').value.trim();
          const amt = num(side === 'd' ? r.querySelector('.j-deb').value : r.querySelector('.j-cred').value);
          return { side, acc, amt };
        });

        // Contrôle de complétude et d'équilibre de la partie double
        const totD = entries.filter(e => e.side === 'd').reduce((s, e) => s + e.amt, 0);
        const totC = entries.filter(e => e.side === 'c').reduce((s, e) => s + e.amt, 0);

        if (totD === 0 || totC === 0) {
          toast("Veuillez saisir les montants de l'écriture.");
          return;
        }

        if (totD !== totC) {
          $('#op-feedback').innerHTML = `<div class="feedback ko"><b>${icon('x', 'ic-sm')} Écriture non équilibrée</b><p>Total Débit (${fmt(totD)}) &ne; Total Crédit (${fmt(totC)}). La partie double impose Débit = Crédit.</p></div>`;
          return;
        }

        // Vérification de la conformité des comptes et des montants avec le corrigé
        const expected = op.lines || [];
        let ok = true;
        for (const exp of expected) {
          const found = entries.find(e => (e.acc.startsWith(exp.a) || exp.a.startsWith(e.acc)) && Math.abs(e.amt - (exp.d || exp.c)) < 5);
          if (!found) { ok = false; break; }
        }

        if (ok) {
          $('#op-feedback').innerHTML = `
            <div class="feedback ok">
              <b>${icon('check', 'ic-sm')} Parfait ! Écriture exacte.</b>
              <p>${esc(op.note || '')}</p>
            </div>`;
          $('#btn-val-op').disabled = true;
          setTimeout(() => { currentOpIdx++; renderStep(); }, 1400);
        } else {
          $('#op-feedback').innerHTML = `
            <div class="feedback ko">
              <b>${icon('x', 'ic-sm')} Erreur d'imputation</b>
              <p>Vérifiez les numéros de comptes et les montants attribués à chaque compte.</p>
              ${op.note ? `<small style="color:var(--muted)">Indice : ${esc(op.note)}</small>` : ''}
            </div>`;
        }
      });
    };

    renderStep();
  }

  function renderExerciseFacture(runner, ex) {
    const lines = ex.lines || [];
    runner.innerHTML = `
      <div style="max-width:600px;margin:0 auto">
        <p style="color:var(--muted);font-size:14px;margin-bottom:18px">Complétez les montants de la facture en appliquant la cascade des réductions :</p>
        <div class="invoice" id="ex-fac-table">
          ${lines.map((l, i) => `
            <div class="invoice-row ${l.op === '-' ? 'minus' : l.op === '+' ? 'plus' : ''} ${l.total ? 'total' : ''}">
              <span class="lbl">${esc(l.l)}</span>
              <span class="val">
                ${l.given
                  ? `<b>${fmt(l.v)}</b>`
                  : `<input class="input" style="width:130px;height:34px;text-align:right" data-idx="${i}" type="number" placeholder="?" />`
                }
              </span>
            </div>`).join('')}
        </div>
        <div id="fac-feedback" style="margin-top:20px"></div>
        <div style="margin-top:24px;text-align:right">
          <button class="btn btn-primary" id="btn-val-fac">Vérifier la facture</button>
        </div>
      </div>`;

    $('#btn-val-fac').addEventListener('click', () => {
      const inputs = $$('#ex-fac-table input');
      let allCorrect = true;
      inputs.forEach(inp => {
        const idx = +inp.dataset.idx;
        const target = lines[idx].v;
        const val = num(inp.value);
        if (Math.abs(val - target) > 2) {
          allCorrect = false;
          inp.style.borderColor = 'var(--bad)';
        } else {
          inp.style.borderColor = 'var(--ok)';
        }
      });

      if (allCorrect) {
        state.exDone.add(ex.id);
        saveExDone();
        checkBadges();
        confetti();
        $('#fac-feedback').innerHTML = `<div class="feedback ok"><b>${icon('check', 'ic-sm')} Bravo ! Facture exacte.</b><p>Tous les calculs en cascade correspondent parfaitement à la solution du professeur.</p></div>`;
      } else {
        $('#fac-feedback').innerHTML = `<div class="feedback ko"><b>${icon('x', 'ic-sm')} Certains montants sont incorrects</b><p>Rappelez-vous : les remises se calculent en cascade, et l'escompte se calcule sur le Net commercial.</p></div>`;
      }
    });
  }

  function renderExerciseCompte(runner, ex) {
    runner.innerHTML = `
      <div style="text-align:center;padding:20px">
        <p style="margin-bottom:16px">Cet exercice utilise notre simulateur de compte avec les données de l'exercice <strong>${esc(ex.title)}</strong>.</p>
        <a class="btn btn-primary" href="#/outils/compte-t">Ouvrir dans le simulateur de compte ${icon('arrowR', 'ic-sm')}</a>
      </div>`;
  }

  function renderExerciseBilan(runner, ex) {
    runner.innerHTML = `
      <div style="text-align:center;padding:20px">
        <p style="margin-bottom:16px">Cet exercice interactif permet d'ajuster les postes du bilan <strong>${esc(ex.title)}</strong>.</p>
        <a class="btn btn-primary" href="#/outils/bilan">S'exercer sur le classement du bilan ${icon('arrowR', 'ic-sm')}</a>
      </div>`;
  }

  /* ============================================================
     FICHES MÉMO & RÉSUMÉS IMPRIMABLES
     ============================================================ */
  function viewFichesSummary() {
    const hp = readPublicParams();
    let q = hp.get("q") || "";
    let catSlug = hp.get("category") || "";
    let sortBy = hp.get("sort") || "position";
    let page = Math.max(1, Number(hp.get("page")) || 1);
    const apiEnabled = !!(window.PUBLIC_API && window.PUBLIC_API.isEnabled());

    app.innerHTML = `
      <div class="wrap">
        <div class="page-head fade-in">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:16px">
            <div>
              <span class="eyebrow">Fiches de synthèse</span>
              <h1>Les indispensables pour réussir</h1>
              <p>Toutes les formules clés, principes SYSCOHADA et schémas d'écritures réunis sur une seule page prête à imprimer.</p>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button class="btn btn-primary" id="btn-antiseche-a4" type="button" title="Télécharger l'antisèche officielle 1 page A4">
                <svg class="ic" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                Antisèche officielle A4 (PDF)
              </button>
              <button class="btn btn-outline" onclick="window.print()" type="button">
                <svg class="ic" viewBox="0 0 24 24"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                Imprimer les résumés complets
              </button>
            </div>
          </div>
        </div>

        <div class="filter-bar fade-in" style="margin-bottom:14px;display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:10px;align-items:center">
          <input class="input" id="fichesSearch" type="search" value="${esc(q)}" placeholder="Rechercher une fiche, annale (UAC, ENEAM, BTS)..." aria-label="Rechercher une fiche" />
          ${apiEnabled ? `<select class="input" id="fichesCat" aria-label="Filtrer par catégorie"><option value="">Toutes les catégories</option></select>` : ""}
          <select class="input" id="fichesSort" aria-label="Trier les fiches">
            <option value="position" ${sortBy === "position" ? "selected" : ""}>Ordre du programme</option>
            <option value="title" ${sortBy === "title" ? "selected" : ""}>Titre (A-Z)</option>
          </select>
        </div>

        <div class="fade-in" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px" role="group" aria-label="Filtres rapides annales et filières">
          ${[
            { lbl: "Toutes", val: "" },
            { lbl: "Annales UAC / FASEG", val: "UAC" },
            { lbl: "Annales ENEAM / BTS", val: "ENEAM" },
            { lbl: "Licence", val: "Licence" },
            { lbl: "TVA & Factures", val: "TVA" }
          ].map((chip) => `<button type="button" class="btn ${q === chip.val ? "btn-primary" : "btn-outline"} btn-sm" data-fiche-chip="${esc(chip.val)}">${esc(chip.lbl)}</button>`).join("")}
        </div>

        <div id="apiFichesSection" class="fade-in" style="margin-bottom:24px" hidden></div>

        <div class="recap-grid fade-in" id="localRecapGrid"></div>
      </div>`;

    const btnAntiseche = $("#btn-antiseche-a4");
    if (btnAntiseche) btnAntiseche.addEventListener("click", generateAntisecheA4);

    const drawLocalRecaps = () => {
      const grid = $("#localRecapGrid");
      if (!grid) return;
      const nq = norm(q);
      let list = C.chapters.map((ch, idx) => ({ ch, idx }));
      if (nq) {
        list = list.filter(({ ch }) => norm(`${ch.title} ${(ch.recap || []).join(" ")}`).includes(nq));
      }
      if (sortBy === "title") {
        list = list.slice().sort((a, b) => a.ch.title.localeCompare(b.ch.title, "fr"));
      }
      if (!list.length) {
        grid.innerHTML = `<div class="recap-card" style="grid-column:1/-1"><p style="margin:0;color:var(--muted)">Aucune fiche locale ne correspond à « ${esc(q)} ».</p></div>`;
        return;
      }
      grid.innerHTML = list.map(({ ch, idx }) => `
        <div class="recap-card">
          <h3>${String(idx + 1).padStart(2, '0')}. ${esc(ch.title)}</h3>
          <ul>
            ${(ch.recap || []).map(r => `<li>${r}</li>`).join('')}
          </ul>
        </div>`).join('');
    };

    const loadApiFiches = () => {
      if (!apiEnabled) return;
      const box = $("#apiFichesSection");
      if (!box) return;
      box.hidden = false;
      box.innerHTML = `<div class="recap-card"><p style="margin:0;color:var(--muted)">Chargement des fiches pédagogiques publiées...</p></div>`;
      const lvlAtCall = currentLevelId;
      window.PUBLIC_API.fetchFichesPage({ level: lvlAtCall, category: catSlug, q, sort: sortBy, dir: "asc", page, perPage: 6 }).then((res) => {
        if (!box.isConnected || lvlAtCall !== currentLevelId) return;
        if (!res.ok) {
          box.innerHTML = `<div class="recap-card"><p style="margin:0;color:var(--muted)">Fiches en ligne temporairement indisponibles. Les fiches locales restent accessibles ci-dessous.</p></div>`;
          return;
        }
        const items = Array.isArray(res.data) ? res.data : [];
        const meta = res.meta || null;
        if (!items.length) {
          if (q || catSlug) {
            box.innerHTML = `<div class="recap-card"><p style="margin:0;color:var(--muted)">Aucune fiche publiée ne correspond aux filtres sélectionnés.</p></div>`;
          } else {
            box.hidden = true;
          }
          return;
        }
        const pagerHtml = meta && meta.last_page > 1 ? `
          <div style="display:flex;justify-content:center;align-items:center;gap:12px;margin-top:16px">
            <button class="btn btn-outline btn-sm" id="apiFichesPrev" type="button" ${meta.current_page <= 1 ? "disabled" : ""}>Précédent</button>
            <span style="font-size:13px;color:var(--muted)">Page ${meta.current_page} / ${meta.last_page} (${meta.total})</span>
            <button class="btn btn-outline btn-sm" id="apiFichesNext" type="button" ${meta.current_page >= meta.last_page ? "disabled" : ""}>Suivant</button>
          </div>` : "";
        box.innerHTML = `
          <div style="margin-bottom:12px">
            <span class="eyebrow">Fiches publiées (API)</span>
            <h2 style="margin:4px 0 0;font-size:20px">Ressources complémentaires téléchargeables</h2>
          </div>
          <div class="recap-grid">
            ${items.map((f) => {
              const mediaList = Array.isArray(f.media) ? f.media.filter((m) => m && m.url) : [];
              const pdfLinks = mediaList.map((m) => `<a class="btn btn-outline" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer" style="margin-top:10px;display:inline-flex;align-items:center;gap:6px">Télécharger : ${esc(m.original_name || "Document PDF")}</a>`).join(" ");
              const pts = Array.isArray(f.key_points) && f.key_points.length
                ? `<ul>${f.key_points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`
                : "";
              return `
                <div class="recap-card">
                  ${f.category && f.category.name ? `<span class="eyebrow">${esc(f.category.name)}</span>` : ""}
                  <h3>${esc(f.title)}</h3>
                  ${f.description ? `<p style="color:var(--ink-2);font-size:14px">${esc(f.description)}</p>` : ""}
                  ${pts}
                  ${pdfLinks ? `<div>${pdfLinks}</div>` : ""}
                </div>`;
            }).join("")}
          </div>${pagerHtml}`;
        const prevB = $("#apiFichesPrev", box), nextB = $("#apiFichesNext", box);
        if (prevB) prevB.addEventListener("click", () => { if (page > 1) { page--; refreshFiches(); } });
        if (nextB) nextB.addEventListener("click", () => { page++; refreshFiches(); });
      });
    };

    const refreshFiches = () => {
      writePublicParams("fiches", { q, category: catSlug, sort: sortBy, page }, { sort: "position", page: 1 });
      drawLocalRecaps();
      loadApiFiches();
    };

    if (apiEnabled && window.PUBLIC_API.fetchCategories) {
      window.PUBLIC_API.fetchCategories().then((res) => {
        const sel = $("#fichesCat");
        if (!sel || !sel.isConnected || !res.ok) return;
        sel.innerHTML = `<option value="">Toutes les catégories</option>` + res.data.map((c) => `<option value="${esc(c.slug)}" ${c.slug === catSlug ? "selected" : ""}>${esc(c.name)}</option>`).join("");
      });
    }

    const debouncedFiches = debounce(() => { page = 1; refreshFiches(); }, 250);
    $("#fichesSearch").addEventListener("input", (e) => { q = e.target.value.trim(); debouncedFiches(); });
    $("#fichesSort").addEventListener("change", (e) => { sortBy = e.target.value; page = 1; refreshFiches(); });
    const catSel = $("#fichesCat");
    if (catSel) catSel.addEventListener("change", (e) => { catSlug = e.target.value; page = 1; refreshFiches(); });
    $$("[data-fiche-chip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        q = btn.dataset.ficheChip || "";
        $("#fichesSearch").value = q;
        $$("[data-fiche-chip]").forEach((b) => {
          b.className = `btn ${(b.dataset.ficheChip || "") === q ? "btn-primary" : "btn-outline"} btn-sm`;
        });
        page = 1;
        refreshFiches();
      });
    });

    refreshFiches();
  }

  /* ============================================================
     QUIZ
     ============================================================ */
  function viewQuiz() {
    app.innerHTML = `
      <div class="wrap">
        <div class="page-head fade-in" style="text-align:center">
          <span class="eyebrow">Quiz</span>
          <h1>Évaluez vos connaissances</h1>
          <p style="margin:0 auto">Questions et réponses mélangées à chaque partie. Répondez au clavier avec A, B, C, D puis Entrée.</p>
        </div>
        <div class="quiz" id="quiz"></div>
      </div>`;
    const root = $("#quiz");
    let Q = null;

    const MODES = [
      { id: "online-exam", icon: "target", title: "Composer en ligne (/20)", desc: "Épreuve complète chronométrée (QCM, Vrai/Faux, questions de cours et calculs) notée sur 20." },
      { id: "full", icon: "list", title: "Quiz complet", desc: `Les ${C.questions.length} questions du programme, dont des calculs.` },
      { id: "speed", icon: "bolt", title: "Speed-Coding (60s)", desc: "Défi chrono de 60 secondes pour taper les numéros de comptes à la vitesse de l'éclair." },
      { id: "truefalse", icon: "check", title: "Vrai ou Faux", desc: `Série de ${(C.trueFalse || []).length} affirmations clés du SYSCOHADA à juger.` },
      { id: "quick", icon: "clock", title: "Série rapide", desc: "10 questions tirées au hasard pour réviser en quelques minutes." },
      { id: "calc", icon: "calc", title: "Calculs", desc: "Questions chiffrées et applications numériques du programme." },
      { id: "exam", icon: "target", title: "QCM 20 questions", desc: "20 questions variées chronométrées avec notation sur 20." },
      { id: "direct", icon: "cards", title: "Questions de cours", desc: `Série de ${(C.directQuestions || []).length} questions fondamentales avec saisie et correction guidée.` },
      { id: "wrongs", icon: "refresh", title: "Mes erreurs", desc: `Revoir les ${state.wrongs.length} questions que vous avez précédemment ratées.` }
    ];

    const intro = () => {
      Q = null;
      root.innerHTML = `
        <div class="quiz-intro fade-in">
          ${MODES.map((m) => `
            <button class="mode-card" data-mode="${m.id}" type="button">
              <div class="feature-ic">${icon(m.icon)}</div>
              <h3>${m.title}</h3>
              <p>${m.desc}</p>
            </button>`).join("")}
        </div>
        <div id="serverQuizzesBox" style="margin-top:24px;text-align:left" hidden></div>
        <div class="panel" style="margin-top:24px;text-align:left">
          <h3>S'évaluer sur un chapitre spécifique</h3>
          <p class="sub">Sélectionnez le chapitre de votre choix pour tester directement vos connaissances :</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <select class="input" id="quiz-ch-select" style="max-width:380px">
              ${C.chapters.map((c, i) => `<option value="${c.id}">Ch. ${i + 1} : ${esc(c.title)}</option>`).join("")}
            </select>
            <button class="btn btn-primary" id="btn-quiz-ch" type="button">Lancer le quiz du chapitre</button>
          </div>
        </div>
        <p class="best">${state.best ? `Meilleur score : <b>${state.best.pct} %</b> (${state.best.score}/${state.best.total}) · ${state.attempts} quiz terminé${state.attempts > 1 ? "s" : ""}` : "Aucun quiz terminé pour l'instant."}</p>`;
      $$("[data-mode]", root).forEach((b) => b.addEventListener("click", () => start(b.dataset.mode)));
      const chBtn = $("#btn-quiz-ch", root);
      if (chBtn) chBtn.addEventListener("click", () => {
        const val = $("#quiz-ch-select", root).value;
        start("chapter", val);
      });

      // Chargement des quiz officiels publiés depuis l'API Laravel (/api/v1/quizzes)
      if (window.PUBLIC_API && window.PUBLIC_API.isEnabled() && window.PUBLIC_API.fetchQuizzes) {
        const sqBox = $("#serverQuizzesBox", root);
        const lvlAtCall = currentLevelId;
        window.PUBLIC_API.fetchQuizzes({ level: lvlAtCall, perPage: 8 }).then((res) => {
          if (!sqBox || !sqBox.isConnected || lvlAtCall !== currentLevelId || !res.ok || !res.data.length) return;
          sqBox.hidden = false;
          sqBox.innerHTML = `
            <div class="panel">
              <span class="eyebrow">Quiz officiels publiés (Correction serveur)</span>
              <h3 style="margin:4px 0 8px">Sujets & évaluations en ligne</h3>
              <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(240px, 1fr));gap:12px;margin-top:12px">
                ${res.data.map((qz) => `
                  <div style="padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2);display:flex;flex-direction:column;justify-content:space-between;gap:10px">
                    <div>
                      <strong style="font-size:15px;color:var(--fg)">${esc(qz.title)}</strong>
                      ${qz.description ? `<p style="font-size:13px;color:var(--muted);margin:6px 0 0">${esc(qz.description)}</p>` : ""}
                      <div style="font-size:12px;color:var(--muted);margin-top:8px">${qz.questions_count || 0} question(s) · ${qz.duration_minutes || 15} min · Seuil ${qz.passing_score || 60} %</div>
                    </div>
                    <button class="btn btn-primary btn-sm" type="button" data-server-quiz="${esc(qz.slug)}">Démarrer ce quiz</button>
                  </div>`).join("")}
              </div>
            </div>`;
          $$("[data-server-quiz]", sqBox).forEach((btn) => {
            btn.addEventListener("click", () => launchServerQuiz(btn.dataset.serverQuiz));
          });
        });
      }
    };

    const launchServerQuiz = async (slug) => {
      stopActiveTimer();
      root.innerHTML = `<div class="quiz-card fade-in"><p style="margin:0;color:var(--muted)">Chargement du quiz officiel...</p></div>`;
      const res = await window.PUBLIC_API.fetchQuizBySlug(slug);
      if (!res.ok || !res.data || !Array.isArray(res.data.questions) || !res.data.questions.length) {
        root.innerHTML = `<div class="quiz-card fade-in"><p>Ce quiz n'est pas encore disponible.</p><button class="btn btn-outline" id="sqBack" type="button">Retour aux quiz</button></div>`;
        $("#sqBack", root).addEventListener("click", intro);
        return;
      }
      const qz = res.data;
      root.innerHTML = `
        <div class="quiz-card fade-in" style="text-align:left">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
            <div>
              <span class="eyebrow">Quiz officiel · Correction serveur</span>
              <h2 style="margin:4px 0 0">${esc(qz.title)}</h2>
            </div>
            <button class="btn btn-ghost btn-sm" id="sqCancel" type="button">Retour</button>
          </div>
          <form id="serverQuizForm" style="display:grid;gap:16px">
            ${qz.questions.map((q, idx) => {
              const isMulti = q.type === "multiple_choice";
              const inpType = isMulti ? "checkbox" : "radio";
              return `
                <fieldset style="border:1px solid var(--line);border-radius:12px;padding:14px;margin:0">
                  <legend style="font-weight:600;font-size:14.5px;padding:0 6px">${idx + 1}. ${esc(q.prompt)} ${isMulti ? "(plusieurs réponses possibles)" : ""}</legend>
                  <div style="display:grid;gap:8px;margin-top:8px">
                    ${(q.answers || []).map((a) => `
                      <label style="display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;cursor:pointer">
                        <input type="${inpType}" name="sq_${esc(q.id)}" value="${esc(a.id)}" />
                        <span>${esc(a.label)}</span>
                      </label>`).join("")}
                  </div>
                </fieldset>`;
            }).join("")}
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button class="btn btn-primary" id="sqSubmit" type="submit">Valider et corriger sur le serveur</button>
            </div>
          </form>
          <div id="sqResult" style="margin-top:18px"></div>
        </div>`;
      $("#sqCancel", root).addEventListener("click", intro);
      $("#serverQuizForm", root).addEventListener("submit", async (e) => {
        e.preventDefault();
        const answers = qz.questions.map((q) => {
          const checked = $$(`input[name="sq_${q.id}"]:checked`, root).map((i) => i.value);
          return { question_id: q.id, answer_ids: checked };
        });
        const btn = $("#sqSubmit", root);
        btn.disabled = true; btn.textContent = "Évaluation serveur...";
        const sub = await window.PUBLIC_API.submitQuiz(slug, answers);
        btn.disabled = false; btn.textContent = "Valider et corriger sur le serveur";
        const out = $("#sqResult", root);
        if (!sub.ok || !sub.data) {
          out.innerHTML = `<div class="feedback ko"><b>Erreur</b><p>${esc(sub.message || "Évaluation impossible.")}</p></div>`;
          return;
        }
        const ev = sub.data;
        out.innerHTML = `
          <div class="feedback ${ev.passed ? "ok" : "ko"}">
            <b>${ev.passed ? "Quiz réussi !" : "À consolider"} — Score : ${ev.score} / ${ev.max_score} (${ev.percentage} %)</b>
            <p>Seuil de réussite : ${ev.passing_score} %.</p>
          </div>
          ${Array.isArray(ev.details) ? `<div style="display:grid;gap:8px;margin-top:12px">${ev.details.map((d, i) => `
            <div style="padding:10px 12px;border-radius:10px;border:1px solid ${d.is_correct ? "var(--ok)" : "var(--bad)"};background:${d.is_correct ? "var(--ok-soft)" : "var(--bad-soft)"}">
              <strong>Q${i + 1} : ${d.is_correct ? "Correct" : "Incorrect"} (${d.earned_points}/${d.max_points} pt)</strong>
              ${d.explanation ? `<p style="margin:4px 0 0;font-size:13px">${esc(d.explanation)}</p>` : ""}
            </div>`).join("")}</div>` : ""}`;
        if (ev.passed) confetti();
      });
    };

    let lastMode = "full";
    let activeExamTimer = null;
    const stopActiveTimer = () => { if (activeExamTimer) { clearInterval(activeExamTimer); activeExamTimer = null; } };

    const start = (mode, filterCh = null) => {
      stopActiveTimer();
      lastMode = mode;
      if (mode === "online-exam") {
        renderOnlineExam();
        return;
      }
      if (mode === "speed") {
        renderSpeedCoding();
        return;
      }
      if (mode === "direct") {
        renderDirectQuestions();
        return;
      }
      let pool = [];
      if (mode === "truefalse") {
        pool = (C.trueFalse || []).map(tf => ({
          q: tf.q,
          o: ["Vrai", "Faux"],
          a: tf.a,
          e: tf.e,
          ch: tf.ch,
          calc: false
        }));
      } else {
        pool = C.questions;
        if (filterCh) {
          pool = pool.filter((q) => q.ch === filterCh);
        } else if (mode === "calc") {
          pool = pool.filter((q) => q.calc);
        } else if (mode === "wrongs") {
          if (!state.wrongs.length) {
            toast("Aucune question enregistrée dans vos erreurs pour l'instant !");
            return;
          }
          pool = C.questions.filter((q) => state.wrongs.some((w) => w.q === q.q));
        } else if (mode === "exam") {
          pool = pool.slice(0);
        }
      }
      pool = shuffle(pool);
      if (mode === "quick") pool = pool.slice(0, 10);
      else if (mode === "exam") pool = pool.slice(0, 20);
      const items = pool.map((q) => {
        // Pour Vrai/Faux, garder l'ordre Vrai (A) et Faux (B) pour une clarté maximale
        if (mode === "truefalse") {
          return { ...q, opts: ["Vrai", "Faux"], ans: q.a };
        }
        const order = shuffle(q.o.map((_, k) => k));
        return { ...q, opts: order.map((k) => q.o[k]), ans: order.indexOf(q.a) };
      });
      Q = { items, i: 0, sel: null, sub: false, res: [], wrongs: [], t0: Date.now(), isTF: mode === "truefalse" };
      renderQ();
    };

    // Mode Examen Blanc Interactif en Ligne (Chronométré & Noté sur 20)
    const renderOnlineExam = () => {
      let durationMin = 30;

      const showConfig = () => {
        stopActiveTimer();
        root.innerHTML = `
          <div class="quiz-card fade-in" style="text-align:left">
            <span class="eyebrow">Examen Blanc Interactif · ${esc(C.short)}</span>
            <h2 style="margin:8px 0 8px 0">Composer en ligne (noté sur 20)</h2>
            <p class="sub" style="margin-bottom:18px">Cette épreuve combine 4 parties sur une même copie chronométrée : <strong>6 QCM (6 pts)</strong>, <strong>4 Vrai/Faux (4 pts)</strong>, <strong>3 Questions de cours (6 pts)</strong> et <strong>2 Calculs d'application (4 pts)</strong>.</p>
            <div class="field" style="max-width:360px">
              <label>Durée de l'épreuve</label>
              <div class="seg" id="oe-dur">
                <button type="button" data-d="30" class="on-d">30 min (Express)</button>
                <button type="button" data-d="60">1 heure</button>
                <button type="button" data-d="120">2 heures</button>
              </div>
            </div>
            <div style="display:flex;gap:12px;margin-top:22px;flex-wrap:wrap">
              <button class="btn btn-primary" id="btn-oe-start" type="button">Démarrer l'épreuve chronométrée</button>
              <button class="btn btn-outline" id="btn-oe-back" type="button">Retour au menu Quiz</button>
            </div>
          </div>`;
        $("#oe-dur").addEventListener("click", (e) => {
          const b = e.target.closest("button");
          if (b) {
            durationMin = +b.dataset.d;
            $$("#oe-dur button").forEach(x => x.classList.toggle("on-d", +x.dataset.d === durationMin));
          }
        });
        $("#btn-oe-start").addEventListener("click", beginExam);
        $("#btn-oe-back").addEventListener("click", intro);
      };

      const beginExam = () => {
        const calcPool = shuffle(C.questions.filter(q => q.calc)).slice(0, 2);
        const calcSet = new Set(calcPool.map(q => q.q));
        const qcmPool = shuffle(C.questions.filter(q => !calcSet.has(q.q))).slice(0, 6);
        const tfPool = shuffle([...(C.trueFalse || [])]).slice(0, 4);
        const directPool = shuffle([...(C.directQuestions || [])]).slice(0, 3);

        let secsLeft = durationMin * 60;
        const fmtChrono = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

        root.innerHTML = `
          <div class="fade-in" style="text-align:left">
            <div class="panel" style="position:sticky;top:calc(var(--topbar-h) + 46px);z-index:20;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 18px;margin-bottom:20px;border:1.5px solid var(--brand)">
              <div>
                <strong>Épreuve en cours — ${esc(C.title)} (${esc(C.short)})</strong>
                <span style="display:block;font-size:12.5px;color:var(--muted)">Barème total : 20 points</span>
              </div>
              <div style="display:flex;align-items:center;gap:12px">
                <span class="pill brand" style="font-family:var(--mono);font-size:15px;font-weight:700" id="oe-timer">${fmtChrono(secsLeft)}</span>
                <button class="btn btn-primary btn-sm" id="btn-oe-submit-top" type="button">Remettre ma copie</button>
              </div>
            </div>

            <div class="panel" style="margin-bottom:20px">
              <h3>Partie I — Questionnaire à Choix Multiple (${qcmPool.length} points)</h3>
              ${qcmPool.map((q, i) => `
                <div style="padding:14px 0;border-bottom:1px solid var(--line)">
                  <p style="font-weight:600;margin-bottom:10px">${i + 1}. ${esc(q.q)}</p>
                  <div style="display:flex;flex-direction:column;gap:6px">
                    ${q.o.map((opt, k) => `
                      <label style="display:flex;align-items:flex-start;gap:8px;cursor:pointer;font-size:14.5px">
                        <input type="radio" name="oe-qcm-${i}" value="${k}" style="margin-top:4px">
                        <span><strong>${String.fromCharCode(65 + k)}.</strong> ${esc(opt)}</span>
                      </label>`).join("")}
                  </div>
                </div>`).join("")}
            </div>

            <div class="panel" style="margin-bottom:20px">
              <h3>Partie II — Vrai ou Faux (${tfPool.length} points)</h3>
              ${tfPool.map((tf, i) => `
                <div style="padding:12px 0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
                  <span style="flex:1;min-width:240px;font-size:14.5px"><strong>${i + 1}.</strong> ${esc(tf.q)}</span>
                  <div style="display:flex;gap:14px">
                    <label style="cursor:pointer"><input type="radio" name="oe-tf-${i}" value="0"> Vrai</label>
                    <label style="cursor:pointer"><input type="radio" name="oe-tf-${i}" value="1"> Faux</label>
                  </div>
                </div>`).join("")}
            </div>

            <div class="panel" style="margin-bottom:20px">
              <h3>Partie III — Questions de cours (${directPool.length * 2} points)</h3>
              <p class="sub" style="margin-bottom:14px">Rédigez vos réponses de manière précise : la correction évalue automatiquement les mots-clés attendus.</p>
              ${directPool.map((dq, i) => `
                <div class="field" style="margin-bottom:16px">
                  <label for="oe-dir-${i}" style="font-weight:600;margin-bottom:6px;display:block">${i + 1}. ${esc(dq.q)} (2 pts)</label>
                  <textarea class="input" id="oe-dir-${i}" data-clarity-mask="true" rows="3" placeholder="Votre réponse rédigée..." style="width:100%;padding:10px;font-family:inherit"></textarea>
                </div>`).join("")}
            </div>

            <div class="panel" style="margin-bottom:20px">
              <h3>Partie IV — Applications chiffrées (${calcPool.length * 2} points)</h3>
              ${calcPool.map((q, i) => `
                <div style="padding:14px 0;border-bottom:1px solid var(--line)">
                  <p style="font-weight:600;margin-bottom:10px">${i + 1}. ${esc(q.q)} (2 pts)</p>
                  <div style="display:flex;flex-direction:column;gap:6px">
                    ${q.o.map((opt, k) => `
                      <label style="display:flex;align-items:flex-start;gap:8px;cursor:pointer;font-size:14.5px">
                        <input type="radio" name="oe-calc-${i}" value="${k}" style="margin-top:4px">
                        <span><strong>${String.fromCharCode(65 + k)}.</strong> ${esc(opt)}</span>
                      </label>`).join("")}
                  </div>
                </div>`).join("")}
            </div>

            <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:40px">
              <button class="btn btn-outline" id="btn-oe-cancel" type="button">Abandonner</button>
              <button class="btn btn-primary" id="btn-oe-submit" type="button">Remettre ma copie et afficher la note (/20)</button>
            </div>
          </div>`;

        const gradeExam = () => {
          stopActiveTimer();
          let pts = 0;
          const details = [];

          // Partie I : QCM (1 pt)
          qcmPool.forEach((q, i) => {
            const sel = root.querySelector(`input[name="oe-qcm-${i}"]:checked`);
            const chosen = sel ? +sel.value : -1;
            const ok = chosen === q.a;
            if (ok) pts += 1;
            details.push({ part: "QCM", q: q.q, ok, pts: ok ? 1 : 0, max: 1, good: q.o[q.a], exp: q.e });
          });

          // Partie II : Vrai / Faux (1 pt)
          tfPool.forEach((tf, i) => {
            const sel = root.querySelector(`input[name="oe-tf-${i}"]:checked`);
            const chosen = sel ? +sel.value : -1;
            const ok = chosen === tf.a;
            if (ok) pts += 1;
            details.push({ part: "Vrai/Faux", q: tf.q, ok, pts: ok ? 1 : 0, max: 1, good: tf.a === 0 ? "Vrai" : "Faux", exp: tf.e });
          });

          // Partie III : Questions de cours (2 pts par ratio de mots-clés)
          directPool.forEach((dq, i) => {
            const txt = ($("#oe-dir-" + i) ? $("#oe-dir-" + i).value : "").trim();
            const kws = dq.keywords || [];
            let earned = 0;
            if (txt && kws.length) {
              const found = kws.filter(kw => norm(txt).includes(norm(kw))).length;
              const ratio = found / Math.min(kws.length, 4);
              earned = Math.min(2, Math.round(ratio * 4) / 2); // arrondi à 0.5 pt
            }
            pts += earned;
            details.push({ part: "Cours", q: dq.q, ok: earned >= 1.5, pts: earned, max: 2, good: dq.r, exp: txt ? `Votre réponse : ${txt}` : "Aucune réponse saisie." });
          });

          // Partie IV : Calculs (2 pts)
          calcPool.forEach((q, i) => {
            const sel = root.querySelector(`input[name="oe-calc-${i}"]:checked`);
            const chosen = sel ? +sel.value : -1;
            const ok = chosen === q.a;
            if (ok) pts += 2;
            details.push({ part: "Calcul", q: q.q, ok, pts: ok ? 2 : 0, max: 2, good: q.o[q.a], exp: q.e });
          });

          const totalMax = qcmPool.length + tfPool.length + directPool.length * 2 + calcPool.length * 2;
          const note20 = Math.round((pts / totalMax) * 20 * 2) / 2;
          const mention = note20 >= 16 ? "Très Bien" : note20 >= 14 ? "Bien" : note20 >= 12 ? "Assez Bien" : note20 >= 10 ? "Passable" : "Insuffisant";

          if (!Array.isArray(state.examHistory)) state.examHistory = [];
          state.examHistory.unshift({
            date: new Date().toLocaleDateString("fr-FR"),
            score: note20,
            total: 20,
            mention,
            durationMin
          });
          state.examHistory = state.examHistory.slice(0, 20);
          saveExamHistory();

          if (note20 >= 14) confetti();

          root.innerHTML = `
            <div class="quiz-card result fade-in" style="text-align:left">
              <div style="text-align:center;margin-bottom:24px">
                <div class="ring" style="margin:0 auto 12px">${ring(Math.round((note20 / 20) * 100), 60, note20 + "/20")}</div>
                <h2>Copie corrigée — Mention : ${mention}</h2>
                <p class="sub">Note enregistrée dans votre historique de progression (${esc(C.short)}).</p>
              </div>
              <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:24px">
                ${details.map((d, idx) => `
                  <div style="padding:14px;border-radius:10px;border:1px solid ${d.ok ? 'var(--ok)' : 'var(--bad)'};background:var(--surface)">
                    <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">
                      <span class="pill" style="font-size:11px">${d.part} #${idx + 1}</span>
                      <strong style="color:${d.ok ? 'var(--ok)' : 'var(--bad)'}">${d.pts} / ${d.max} pt${d.max > 1 ? 's' : ''}</strong>
                    </div>
                    <p style="font-weight:600;margin-bottom:6px">${esc(d.q)}</p>
                    <p style="font-size:13.5px;color:var(--ok);margin-bottom:4px;white-space:pre-line"><strong>Réponse attendue :</strong> ${esc(d.good)}</p>
                    <p style="font-size:13px;color:var(--muted);margin:0">${esc(d.exp)}</p>
                  </div>`).join("")}
              </div>
              <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
                <button class="btn btn-primary" id="btn-oe-retry" type="button">${icon("refresh", "ic-sm")} Nouvelle épreuve</button>
                <a class="btn btn-outline" href="#/dashboard">Voir mon historique</a>
                <button class="btn btn-outline" id="btn-oe-menu" type="button">Menu Quiz</button>
              </div>
            </div>`;
          $("#btn-oe-retry").addEventListener("click", showConfig);
          $("#btn-oe-menu").addEventListener("click", intro);
        };

        activeExamTimer = setInterval(() => {
          secsLeft--;
          const elT = $("#oe-timer");
          if (elT) elT.textContent = fmtChrono(Math.max(0, secsLeft));
          if (secsLeft <= 0) {
            toast("Temps écoulé ! Votre copie est remise automatiquement.");
            gradeExam();
          }
        }, 1000);

        $("#btn-oe-submit").addEventListener("click", gradeExam);
        $("#btn-oe-submit-top").addEventListener("click", gradeExam);
        $("#btn-oe-cancel").addEventListener("click", () => { stopActiveTimer(); intro(); });
      };

      showConfig();
    };

    // Mode Speed-Coding (Défi chrono 60 secondes)
    const renderSpeedCoding = () => {
      const pool = shuffle([...(C.speedCoding || [])]);
      let current = 0;
      let score = 0;
      let timeLeft = 60;
      let timerId = null;

      const finish = () => {
        if (timerId) clearInterval(timerId);
        if (score >= 10) confetti();
        root.innerHTML = `
          <div class="quiz-card result fade-in">
            <div class="ring">${ring(Math.min(100, score * 10), 65, score)}</div>
            <h2>Défi Speed-Coding terminé !</h2>
            <p class="sub">Vous avez validé <strong>${score} comptes</strong> en 60 secondes chrono.</p>
            <div style="display:flex;gap:12px;justify-content:center;margin-top:20px">
              <button class="btn btn-primary" id="btn-speed-retry" type="button">${icon('refresh', 'ic-sm')} Recommencer</button>
              <button class="btn btn-outline" id="btn-speed-exit" type="button">Menu Quiz</button>
            </div>
          </div>`;
        $("#btn-speed-retry").addEventListener("click", renderSpeedCoding);
        $("#btn-speed-exit").addEventListener("click", intro);
      };

      const drawQuestion = () => {
        if (current >= pool.length) {
          finish();
          return;
        }
        const it = pool[current];
        root.innerHTML = `
          <div class="quiz-card fade-in">
            <div class="quiz-top">
              <span>Chrono : <b id="speed-time" style="color:var(--brand);font-size:18px">${timeLeft}s</b></span>
              <span>Score : <b id="speed-score" style="color:var(--ok);font-size:18px">${score}</b></span>
            </div>
            <div style="margin:24px 0;text-align:center">
              <span class="pill" style="font-size:12px;background:var(--bg-subtle);color:var(--muted);margin-bottom:8px">${esc(it.hint)}</span>
              <h2 style="font-size:22px;margin:8px 0 20px 0;line-height:1.4">${esc(it.prompt)}</h2>
              <div style="max-width:320px;margin:0 auto">
                <input class="input" id="speed-input" type="text" autocomplete="off" placeholder="Tapez le n° (ex: 401)" style="font-size:20px;text-align:center;font-family:var(--mono);padding:12px">
              </div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px">
              <button class="btn btn-outline" id="btn-speed-stop" type="button">Arrêter le défi</button>
              <button class="btn btn-primary" id="btn-speed-submit" type="button">Valider (Entrée)</button>
            </div>
          </div>`;

        const input = $("#speed-input");
        if (input) {
          input.focus();
          const check = () => {
            const val = input.value.trim().replace(/\s/g, "");
            if (!val) return;
            if (val === it.answer) {
              score++;
              current++;
              drawQuestion();
            } else {
              input.style.borderColor = "var(--bad)";
              setTimeout(() => {
                input.style.borderColor = "";
                input.value = "";
              }, 400);
            }
          };
          input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") check();
          });
          $("#btn-speed-submit").addEventListener("click", check);
          $("#btn-speed-stop").addEventListener("click", finish);
        }
      };

      timerId = setInterval(() => {
        timeLeft--;
        const timeEl = $("#speed-time");
        if (timeEl) timeEl.textContent = timeLeft + "s";
        if (timeLeft <= 0) finish();
      }, 1000);

      drawQuestion();
    };

    // Mode Questions-Réponses directes de cours avec réponse préalable obligatoire de l'étudiant
    const renderDirectQuestions = () => {
      const items = [...(C.directQuestions || [])];
      let currentIdx = 0;
      let evaluated = false;
      let studentAnswers = {};

      const draw = () => {
        const item = items[currentIdx];
        const chIdx = chapterIndex(item.ch);
        const prevAnswer = studentAnswers[currentIdx] || "";

        root.innerHTML = `
          <div class="quiz-card fade-in">
            <div class="quiz-top">
              <span>Question de cours <b>${currentIdx + 1}</b> / ${items.length}</span>
              <span class="pill" style="font-size:12px;background:var(--bg-subtle)">${chIdx >= 0 ? 'Ch. ' + (chIdx + 1) : 'SYSCOHADA'}</span>
            </div>
            <h2 class="quiz-q" style="margin-top:16px">${esc(item.q)}</h2>
            
            <div id="direct-answer-box" style="margin:20px 0">
              ${!evaluated ? `
                <div class="field" style="margin-bottom:12px">
                  <label for="student-direct-text" style="font-weight:600;font-size:14px;color:var(--fg);margin-bottom:6px;display:block">
                    Votre réponse (rédigez votre explication avant de valider) :
                  </label>
                  <textarea class="input" id="student-direct-text" data-clarity-mask="true" rows="4" placeholder="Saisissez ici les notions, règles, comptes et formules appropriés..." style="width:100%;resize:vertical;font-family:inherit;padding:12px;line-height:1.5">${esc(prevAnswer)}</textarea>
                </div>
                <div style="display:flex;justify-content:flex-end">
                  <button class="btn btn-primary" id="btn-submit-answer" type="button">
                    Valider et afficher la correction
                  </button>
                </div>` : `
                <!-- Comparatif entre la réponse de l'étudiant et la solution officielle -->
                <div class="fade-in" style="display:flex;flex-direction:column;gap:16px">
                  <div style="background:var(--surface-2);border:1px solid var(--line);border-radius:12px;padding:16px">
                    <span class="pill" style="font-size:11px;font-weight:700;color:var(--muted);margin-bottom:6px">Votre réponse rédigée</span>
                    <p style="margin:6px 0 0 0;font-size:14.5px;color:var(--fg);line-height:1.5;white-space:pre-line">${esc(prevAnswer || "(Aucune réponse saisie)")}</p>
                  </div>

                  <div class="feedback ok" style="border-left:4px solid var(--ok);padding:18px;margin:0">
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;gap:6px">
                      <span class="pill ok" style="font-size:11px;font-weight:700">Réponse type et barème officiel du professeur</span>
                    </div>
                    <p style="white-space:pre-line;line-height:1.6;font-size:15px;color:var(--ink-2);margin:0 0 10px 0">${esc(item.r)}</p>
                    
                    ${item.keywords && item.keywords.length ? `
                      <div style="border-top:1px dashed var(--line);padding-top:10px;margin-top:10px">
                        <small style="color:var(--muted);display:block;margin-bottom:6px;font-weight:600">Points-clés attendus dans votre rédaction :</small>
                        <div style="display:flex;gap:6px;flex-wrap:wrap">
                          ${item.keywords.map(kw => {
                            const found = norm(prevAnswer).includes(norm(kw));
                            return `<span class="pill ${found ? 'ok' : ''}" style="font-size:11px;${found ? 'background:var(--ok-soft);color:var(--ok)' : 'background:var(--surface);color:var(--muted);border:1px solid var(--line)'}">${found ? 'Mentionné : ' : 'À inclure : '} ${esc(kw)}</span>`;
                          }).join("")}
                        </div>
                      </div>` : ''}
                  </div>
                </div>`}
            </div>

            <div class="quiz-actions" style="display:flex;justify-content:space-between;align-items:center;margin-top:24px">
              <button class="btn btn-outline" id="btn-direct-prev" type="button" ${currentIdx === 0 ? 'disabled' : ''}>
                ${icon('arrowL', 'ic-sm')} Précédente
              </button>
              <button class="btn btn-outline" id="btn-direct-exit" type="button">
                Menu du Quiz
              </button>
              <button class="btn btn-primary" id="btn-direct-next" type="button" ${!evaluated ? 'disabled title="Veuillez d\'abord valider votre réponse"' : ''}>
                ${currentIdx < items.length - 1 ? `Question suivante ${icon('arrowR', 'ic-sm')}` : `Terminer`}
              </button>
            </div>
          </div>`;

        if (!evaluated) {
          const txtInput = $("#student-direct-text");
          $("#btn-submit-answer").addEventListener("click", () => {
            const val = txtInput.value.trim();
            if (!val) {
              alert("Veuillez saisir votre réponse avant de pouvoir afficher la correction.");
              txtInput.focus();
              return;
            }
            studentAnswers[currentIdx] = val;
            evaluated = true;
            draw();
          });
        }
        $("#btn-direct-prev").addEventListener("click", () => {
          if (currentIdx > 0) { currentIdx--; evaluated = !!studentAnswers[currentIdx]; draw(); }
        });
        $("#btn-direct-next").addEventListener("click", () => {
          if (currentIdx < items.length - 1) {
            currentIdx++;
            evaluated = !!studentAnswers[currentIdx];
            draw();
          } else {
            toast("Session de questions de cours terminée avec succès !");
            confetti();
            intro();
          }
        });
        $("#btn-direct-exit").addEventListener("click", intro);
      };
      draw();
    };

    const renderQ = () => {
      const it = Q.items[Q.i];
      const dots = Q.items.map((_, k) => `<i class="${k < Q.i ? (Q.res[k] ? "ok" : "ko") : k === Q.i ? "cur" : ""}"></i>`).join("");
      const score = Q.res.filter(Boolean).length;
      root.innerHTML = `
        <div class="quiz-card fade-in">
          <div class="quiz-top"><span>Question <b>${Q.i + 1}</b> / ${Q.items.length}</span><span>Score <b>${score}</b></span></div>
          <div class="quiz-dots">${dots}</div>
          <h2 class="quiz-q">${esc(it.q)}</h2>
          <div class="options" role="radiogroup">
            ${it.opts.map((o, k) => `
              <button class="option" data-k="${k}" type="button" role="radio" aria-checked="false">
                <span class="key">${String.fromCharCode(65 + k)}</span><span>${esc(o)}</span><span class="mark"></span>
              </button>`).join("")}
          </div>
          <div id="q-feedback"></div>
          <div class="quiz-actions">
            <span class="hint"><kbd>A</kbd><kbd>B</kbd><kbd>C</kbd><kbd>D</kbd> pour choisir, <kbd>Entrée</kbd> pour valider</span>
            <button class="btn btn-primary" id="q-main" type="button" disabled>Valider</button>
          </div>
        </div>`;
      $$(".option", root).forEach((b) => b.addEventListener("click", () => select(+b.dataset.k)));
      $("#q-main").addEventListener("click", main);
    };

    const select = (k) => {
      if (!Q || Q.sub || k >= Q.items[Q.i].opts.length) return;
      Q.sel = k;
      $$(".option", root).forEach((b, j) => { b.classList.toggle("selected", j === k); b.setAttribute("aria-checked", j === k); });
      $("#q-main").disabled = false;
    };

    const main = () => {
      if (!Q) return;
      if (!Q.sub) validate();
      else if (Q.i < Q.items.length - 1) { Q.i++; Q.sel = null; Q.sub = false; renderQ(); }
      else results();
    };

    const validate = () => {
      if (Q.sel === null) return;
      const it = Q.items[Q.i], ok = Q.sel === it.ans;
      Q.sub = true;
      Q.res[Q.i] = ok;
      if (!ok) {
        Q.wrongs.push({ q: it.q, sel: it.opts[Q.sel], good: it.opts[it.ans], e: it.e, ch: it.ch });
        if (!state.wrongs.some((w) => w.q === it.q)) {
          state.wrongs.push({ q: it.q, e: it.e, ch: it.ch });
          saveWrongs();
        }
      } else {
        // En cas de bonne réponse ultérieure, retire la question de la liste des erreurs
        const idxW = state.wrongs.findIndex((w) => w.q === it.q);
        if (idxW >= 0) { state.wrongs.splice(idxW, 1); saveWrongs(); }
      }
      $$(".option", root).forEach((b, j) => {
        b.disabled = true;
        b.classList.remove("selected");
        if (j === it.ans) { b.classList.add("correct"); b.querySelector(".mark").innerHTML = icon("check"); }
        else if (j === Q.sel) { b.classList.add("incorrect"); b.querySelector(".mark").innerHTML = icon("x"); }
      });
      const chI = chapterIndex(it.ch);
      $("#q-feedback").innerHTML = `
        <div class="feedback ${ok ? "ok" : "ko"}">
          <b>${icon(ok ? "check" : "x", "ic-sm")} ${ok ? "Bonne réponse" : "Mauvaise réponse"}</b>
          <p>${esc(it.e)}</p>
          ${!ok && chI >= 0 ? `<a href="#/cours/${it.ch}">Revoir le chapitre ${chI + 1} : ${esc(C.chapters[chI].title)}</a>` : ""}
        </div>`;
      const dot = $$(".quiz-dots i", root)[Q.i];
      dot.className = ok ? "ok" : "ko";
      $(".quiz-top b:last-child", root).textContent = Q.res.filter(Boolean).length;
      const btn = $("#q-main");
      btn.innerHTML = Q.i < Q.items.length - 1 ? `Question suivante ${icon("arrowR", "ic-sm")}` : `Voir les résultats ${icon("arrowR", "ic-sm")}`;
      btn.focus();
    };

    const results = () => {
      const total = Q.items.length, score = Q.res.filter(Boolean).length;
      const pct = Math.round((score / total) * 100);
      const secs = Math.round((Date.now() - Q.t0) / 1000);
      const time = `${Math.floor(secs / 60)} min ${String(secs % 60).padStart(2, "0")} s`;
      const [title, msg] =
        pct >= 80 ? ["Excellent travail", "Vous maîtrisez l'essentiel du programme."]
        : pct >= 60 ? ["Très bien", "Encore quelques notions à consolider."]
        : pct >= 40 ? ["Bon début", "Revoyez les chapitres signalés ci-dessous, puis retentez votre chance."]
        : ["Continuez vos efforts", "Reprenez le cours chapitre par chapitre, puis refaites le quiz."];

      state.attempts++;
      store.set("attempts", state.attempts);
      const isBest = !state.best || pct > state.best.pct;
      if (isBest) { state.best = { pct, score, total }; store.set("best", state.best); }
      if (pct === 100) unlockBadge("quiz_ace");
      if (state.attempts >= 1) unlockBadge("quiz_first");
      checkBadges();

      const toReview = [...new Set(Q.wrongs.map((w) => w.ch))].map(chapterIndex).filter((k) => k >= 0).sort((a, b) => a - b);

      root.innerHTML = `
        <div class="quiz-card result fade-in">
          <div class="ring">${ring(pct, 65, pct + "%")}</div>
          <h2>${title}</h2>
          <p>${msg}${isBest && state.attempts > 1 ? " Nouveau record personnel." : ""}</p>
          <div class="result-stats">
            <div><b style="color:var(--ok)">${score}</b><span>bonnes réponses</span></div>
            <div><b style="color:var(--bad)">${total - score}</b><span>erreurs</span></div>
            <div><b>${time}</b><span>temps total</span></div>
          </div>
          ${toReview.length ? `<p style="margin-bottom:20px;font-size:14px;color:var(--muted)">Chapitres à revoir : ${toReview.map((k) => `<a href="#/cours/${C.chapters[k].id}" style="color:var(--brand);font-weight:600">${k + 1}. ${esc(C.chapters[k].title)}</a>`).join(" · ")}</p>` : ""}
          ${Q.wrongs.length ? `
            <div class="review">
              <h3>Questions à revoir (${Q.wrongs.length})</h3>
              ${Q.wrongs.map((w) => `
                <div class="review-item">
                  <p class="q">${esc(w.q)}</p>
                  <div class="ans"><span class="ko">${icon("x", "ic-sm")} ${esc(w.sel)}</span><span class="ok">${icon("check", "ic-sm")} ${esc(w.good)}</span></div>
                  <p class="exp">${esc(w.e)}</p>
                </div>`).join("")}
            </div>` : ""}
          <div class="result-actions">
            <button class="btn btn-primary" id="q-again" type="button">${icon("refresh", "ic-sm")} Rejouer</button>
            <button class="btn btn-outline" id="q-modes" type="button">Changer de mode</button>
          </div>
        </div>`;
      Q = null;
      $("#q-again").addEventListener("click", () => start(lastMode));
      $("#q-modes").addEventListener("click", intro);
      if (pct >= 80) confetti();
    };

    const onKey = (e) => {
      if (!Q || e.target.matches("input, select, textarea") || !$("#searchModal").hidden) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const map = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 };
      if (k in map) { e.preventDefault(); select(map[k]); }
      else if (e.key === "Enter" && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); main(); }
    };
    document.addEventListener("keydown", onKey);
    intro();

    return () => { stopActiveTimer(); document.removeEventListener("keydown", onKey); };
  }

  /* ============================================================
     RECHERCHE
     ============================================================ */
  const search = (() => {
    const modal = $("#searchModal"), input = $("#searchInput"), out = $("#searchResults");
    let index = null, active = 0;

    const build = () => {
      const tmp = document.createElement("div");
      index = C.chapters.map((c, i) => {
        tmp.innerHTML = c.content;
        const text = tmp.textContent.replace(/\s+/g, " ").trim();
        return { c, i, text, ntext: norm(text), ntitle: norm(c.title + " " + c.summary) };
      });
    };

    const highlight = (str, q) => {
      const n = norm(str), at = n.indexOf(q);
      if (!q || at < 0 || n.length !== str.length) return esc(str);
      return esc(str.slice(0, at)) + "<mark>" + esc(str.slice(at, at + q.length)) + "</mark>" + esc(str.slice(at + q.length));
    };

    const snippet = (text, ntext, q) => {
      const at = ntext.indexOf(q);
      if (at < 0) return "";
      const s = Math.max(0, at - 40), e = Math.min(text.length, at + q.length + 70);
      return (s > 0 ? "…" : "") + highlight(text.slice(s, e), q) + (e < text.length ? "…" : "");
    };

    const renderResults = (raw) => {
      if (!index) build();
      const q = norm(raw.trim());
      let html = "";
      if (!q) {
        html = `<div class="search-group">Chapitres</div>` + index.map(({ c, i }) => `
          <a class="search-item" href="#/cours/${c.id}"><span class="acc">${String(i + 1).padStart(2, "0")}</span><span><span class="t">${esc(c.title)}</span><span class="s">${esc(c.summary)}</span></span></a>`).join("");
      } else {
        const accs = C.accounts.filter((a) => a.n.startsWith(q) || norm(a.l).includes(q)).slice(0, 6);
        const chs = index.filter((x) => x.ntitle.includes(q) || x.ntext.includes(q)).slice(0, 6);
        if (accs.length) {
          html += `<div class="search-group">Plan comptable</div>` + accs.map((a) => `
            <a class="search-item" href="#/cours/${accountChapter(a.n)}"><span class="acc">${highlight(a.n, q)}</span><span><span class="t">${highlight(a.l, q)}</span><span class="s">Classe ${a.c} — ${C.classNames[a.c]}</span></span></a>`).join("");
        }
        if (chs.length) {
          html += `<div class="search-group">Dans le cours</div>` + chs.map(({ c, i, text, ntext }) => `
            <a class="search-item" href="#/cours/${c.id}"><span class="acc">${String(i + 1).padStart(2, "0")}</span><span><span class="t">${highlight(c.title, q)}</span><span class="s">${snippet(text, ntext, q) || esc(c.summary)}</span></span></a>`).join("");
        }
        if (!html) html = `<div class="search-empty">Aucun résultat pour « ${esc(raw)} ».</div>`;
      }
      out.innerHTML = html;
      active = 0;
      setActive();
    };

    const setActive = () => {
      const items = $$(".search-item", out);
      items.forEach((el, k) => el.classList.toggle("active", k === active));
      if (items[active]) items[active].scrollIntoView({ block: "nearest" });
    };

    const open = () => { modal.hidden = false; input.value = ""; renderResults(""); setTimeout(() => input.focus(), 10); };
    const close = () => { modal.hidden = true; };

    input.addEventListener("input", () => renderResults(input.value));
    input.addEventListener("keydown", (e) => {
      const items = $$(".search-item", out);
      if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(items.length - 1, active + 1); setActive(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(0, active - 1); setActive(); }
      else if (e.key === "Enter" && items[active]) { e.preventDefault(); items[active].click(); }
    });
    out.addEventListener("click", (e) => { if (e.target.closest(".search-item")) close(); });
    modal.addEventListener("click", (e) => { if (e.target.hasAttribute("data-close")) close(); });
    $("#searchOpen").addEventListener("click", open);

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); modal.hidden ? open() : close(); }
      else if (e.key === "Escape" && !modal.hidden) close();
      else if (e.key === "/" && modal.hidden && !e.target.matches("input, select, textarea")) { e.preventDefault(); open(); }
    });
    return { open, close, reset: () => { index = null; } };
  })();

  
  /* ============================================================
     GLOSSAIRE & PIÈGES FRÉQUENTS
     ============================================================ */
  function viewGlossary() {
    const hp = readPublicParams();
    let q = hp.get("q") || "";
    let letter = (hp.get("letter") || "").toUpperCase().slice(0, 1);
    let dir = hp.get("dir") === "desc" ? "desc" : "asc";
    let tab = hp.get("tab") === "traps" ? "traps" : "glossary";
    let page = Math.max(1, Number(hp.get("page")) || 1);
    const PER_PAGE = 12;

    const allLetters = Array.from(new Set((C.glossary || []).map((g) => (g.term || "").trim().charAt(0).toUpperCase()).filter((c) => /[A-Z]/.test(c)))).sort();

    app.innerHTML = `
      <div class="wrap">
        <div class="page-head fade-in">
          <span class="eyebrow">Lexique & Conseils · ${esc(C.short)}</span>
          <h1>Glossaire & Pièges d'examen</h1>
          <p>Les ${(C.glossary || []).length} définitions incontournables et les ${(C.traps || []).length} erreurs classiques à éviter absolument le jour du contrôle (${esc(C.title)}).</p>
        </div>

        <div class="filter-bar fade-in" style="margin-bottom:18px;display:grid;grid-template-columns:repeat(auto-fit, minmax(170px, 1fr));gap:10px;align-items:center">
          <input class="input" id="glossarySearch" type="search" value="${esc(q)}" placeholder="Rechercher un terme, compte ou mot-clé..." aria-label="Rechercher dans le glossaire">
          <select class="input" id="glossaryLetter" aria-label="Filtrer par lettre">
            <option value="">Toutes les lettres</option>
            ${allLetters.map((L) => `<option value="${L}" ${letter === L ? "selected" : ""}>Lettre ${L}</option>`).join("")}
          </select>
          <select class="input" id="glossaryDir" aria-label="Ordre alphabétique">
            <option value="asc" ${dir === "asc" ? "selected" : ""}>Ordre A → Z</option>
            <option value="desc" ${dir === "desc" ? "selected" : ""}>Ordre Z → A</option>
          </select>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn ${tab === "glossary" ? "btn-primary" : "btn-outline"} btn-sm" id="tab-btn-glossary" type="button">Termes (${(C.glossary || []).length})</button>
            <button class="btn ${tab === "traps" ? "btn-primary" : "btn-outline"} btn-sm" id="tab-btn-traps" type="button">Pièges (${(C.traps || []).length})</button>
          </div>
        </div>

        <div id="glossarySection" class="fade-in" style="display:${tab === "glossary" ? "block" : "none"}">
          <div id="glossaryMeta" style="font-size:13px;color:var(--muted);margin-bottom:12px"></div>
          <div class="recap-grid" id="glossaryGrid"></div>
          <div id="glossaryPager" style="display:flex;justify-content:center;align-items:center;gap:12px;margin-top:22px;flex-wrap:wrap"></div>
        </div>

        <div id="trapsSection" class="fade-in" style="display:${tab === "traps" ? "block" : "none"}">
          <div class="traps-grid" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 290px), 1fr));gap:16px">
            ${(C.traps || []).map((t, idx) => `
              <div class="panel trap-card" style="border-left:4px solid var(--bad);padding:20px;background:var(--card-bg)">
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
                  <span style="background:var(--brand-soft);color:var(--brand);width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px">${idx + 1}</span>
                  <h3 style="margin:0;font-size:16px;color:var(--fg)">${esc(t.title)}</h3>
                </div>
                <div style="margin-bottom:8px">
                  <span class="pill" style="background:var(--bad-soft);color:var(--bad);font-weight:700;font-size:11px;margin-right:6px">Erreur classique</span>
                  <span style="color:var(--bad);font-size:14px;font-weight:500">${esc(t.wrong || t.trap || '')}</span>
                </div>
                <div style="margin-bottom:8px">
                  <span class="pill" style="background:var(--ok-soft);color:var(--ok);font-weight:700;font-size:11px;margin-right:6px">Règle exacte</span>
                  <span style="color:var(--ok);font-size:14px;font-weight:600">${esc(t.right || t.rule || '')}</span>
                </div>
                <p style="color:var(--muted);font-size:13px;line-height:1.5;margin:6px 0 0 0;border-top:1px dashed var(--line);padding-top:8px">${esc(t.tip || t.conseil || 'Appliquez strictement la logique des flux et la codification SYSCOHADA.')}</p>
              </div>`).join("")}
          </div>
        </div>
      </div>`;

    const gSearch = $("#glossarySearch");
    const gLetter = $("#glossaryLetter");
    const gDir = $("#glossaryDir");
    const gGrid = $("#glossaryGrid");
    const gMeta = $("#glossaryMeta");
    const gPager = $("#glossaryPager");
    const gSec = $("#glossarySection");
    const tSec = $("#trapsSection");
    const btnG = $("#tab-btn-glossary");
    const btnT = $("#tab-btn-traps");

    const drawGlossary = () => {
      writePublicParams("glossaire", { q, letter, dir, tab, page }, { dir: "asc", tab: "glossary", page: 1 });
      const nq = norm(q);
      let list = (C.glossary || []).filter((g) => {
        if (letter && norm(g.term || "").charAt(0).toUpperCase() !== letter) return false;
        if (nq && !norm(`${g.term} ${g.def} ${g.account || ""} ${g.example || ""}`).includes(nq)) return false;
        return true;
      });
      list = list.slice().sort((a, b) => {
        const cmp = (a.term || "").localeCompare(b.term || "", "fr");
        return dir === "desc" ? -cmp : cmp;
      });

      const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
      if (page > totalPages) page = totalPages;
      const slice = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

      if (gMeta) gMeta.textContent = `${list.length} terme${list.length > 1 ? "s" : ""} affiché${list.length > 1 ? "s" : ""}`;
      if (!slice.length) {
        gGrid.innerHTML = `<div class="recap-card" style="grid-column:1/-1;text-align:center"><p style="margin:0 0 10px;color:var(--muted)">Aucun terme ne correspond à votre recherche.</p><button class="btn btn-outline btn-sm" id="glReset" type="button">Réinitialiser</button></div>`;
        const rst = $("#glReset");
        if (rst) rst.addEventListener("click", () => {
          q = ""; letter = ""; dir = "asc"; page = 1;
          gSearch.value = ""; gLetter.value = ""; gDir.value = "asc";
          drawGlossary();
        });
      } else {
        gGrid.innerHTML = slice.map((g) => `
          <div class="recap-card term-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px">
              <h3 style="margin:0;color:var(--brand)">${esc(g.term)}</h3>
              <span class="badge-pill" style="font-size:11px;background:var(--bg-subtle);color:var(--muted);padding:2px 8px;border-radius:12px">${esc(g.account ? "Compte " + g.account : (g.badge || "SYSCOHADA"))}</span>
            </div>
            <p style="margin:0;font-size:14px;line-height:1.6;color:var(--fg-dim)">${esc(g.def)}</p>
            ${g.example ? `<p style="margin:8px 0 0;font-size:13px;color:var(--muted)"><strong>Exemple :</strong> ${esc(g.example)}</p>` : ""}
          </div>`).join("");
      }

      if (totalPages > 1) {
        gPager.innerHTML = `
          <button class="btn btn-outline btn-sm" id="glPrev" type="button" ${page <= 1 ? "disabled" : ""}>Précédent</button>
          <span style="font-size:13px;color:var(--muted)">Page ${page} / ${totalPages}</span>
          <button class="btn btn-outline btn-sm" id="glNext" type="button" ${page >= totalPages ? "disabled" : ""}>Suivant</button>`;
        $("#glPrev").addEventListener("click", () => { if (page > 1) { page--; drawGlossary(); } });
        $("#glNext").addEventListener("click", () => { if (page < totalPages) { page++; drawGlossary(); } });
      } else {
        gPager.innerHTML = "";
      }
    };

    btnG.addEventListener("click", () => {
      tab = "glossary";
      btnG.className = "btn btn-primary btn-sm";
      btnT.className = "btn btn-outline btn-sm";
      gSec.style.display = "block";
      tSec.style.display = "none";
      writePublicParams("glossaire", { q, letter, dir, tab, page }, { dir: "asc", tab: "glossary", page: 1 });
    });

    btnT.addEventListener("click", () => {
      tab = "traps";
      btnT.className = "btn btn-primary btn-sm";
      btnG.className = "btn btn-outline btn-sm";
      gSec.style.display = "none";
      tSec.style.display = "block";
      writePublicParams("glossaire", { q, letter, dir, tab, page }, { dir: "asc", tab: "glossary", page: 1 });
    });

    const debouncedGl = debounce(() => { page = 1; drawGlossary(); }, 250);
    gSearch.addEventListener("input", (e) => { q = e.target.value.trim(); debouncedGl(); });
    gLetter.addEventListener("change", (e) => { letter = e.target.value; page = 1; drawGlossary(); });
    gDir.addEventListener("change", (e) => { dir = e.target.value; page = 1; drawGlossary(); });

    drawGlossary();
  }

  // Ouvrir un document imprimable / PDF (Compatible 100% PC, Android et iOS)
  function printDocument(title, htmlContent, toastMsg) {
    let printWin = null;
    try {
      printWin = window.open("", "_blank");
    } catch(e) {}

    if (printWin && printWin.document) {
      printWin.document.open();
      printWin.document.write(htmlContent);
      printWin.document.close();
      toast(toastMsg || "Document généré avec succès !");
    } else {
      let printFrame = document.getElementById("examPrintIframe");
      if (!printFrame) {
        printFrame = document.createElement("iframe");
        printFrame.id = "examPrintIframe";
        printFrame.style.position = "fixed";
        printFrame.style.right = "0";
        printFrame.style.bottom = "0";
        printFrame.style.width = "0";
        printFrame.style.height = "0";
        printFrame.style.border = "0";
        document.body.appendChild(printFrame);
      }
      const frameDoc = printFrame.contentWindow || printFrame.contentDocument.document || printFrame.contentDocument;
      frameDoc.document.open();
      frameDoc.document.write(htmlContent);
      frameDoc.document.close();
      setTimeout(() => {
        try {
          printFrame.contentWindow.focus();
          printFrame.contentWindow.print();
          toast(toastMsg || "Boîte d'impression / export PDF ouverte !");
        } catch(err) {
          const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          location.href = url;
        }
      }, 300);
    }
  }

  // Tirage d'une session d'examen blanc (barème exact sur 20 points : 4 + 4 + 4 + 8)
  let currentExamData = null;
  function getOrCreateExamSession(forceNew = false) {
    if (!currentExamData || forceNew || currentExamData.levelId !== currentLevelId) {
      currentExamData = {
        levelId: currentLevelId,
        dateStr: new Date().toLocaleDateString("fr-FR"),
        questionsPool: [...C.questions].sort(() => 0.5 - Math.random()).slice(0, 4),
        tfPool: [...(C.trueFalse || [])].sort(() => 0.5 - Math.random()).slice(0, 4),
        directPool: [...(C.directQuestions || [])].sort(() => 0.5 - Math.random()).slice(0, 2)
      };
    }
    return currentExamData;
  }

  // Logo officiel Compta Guide (SVG inline Émeraude & Or pour impression PDF haute définition)
  const EXAM_BRAND_LOGO = `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="cgBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#064e3b"/>
        <stop offset="100%" stop-color="#047857"/>
      </linearGradient>
      <linearGradient id="cgGold" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fcd34d"/>
        <stop offset="100%" stop-color="#d97706"/>
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#cgBg)"/>
    <rect x="4.5" y="4.5" width="55" height="55" rx="12.5" stroke="url(#cgGold)" stroke-opacity="0.7" stroke-width="1.6"/>
    <rect x="14" y="15" width="36" height="4.5" rx="2.25" fill="url(#cgGold)"/>
    <path d="M16 23.5H48M32 23.5V49" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
    <path d="M17.5 32.5H26.5M17.5 39.5H24.5M37.5 32.5H46.5M39.5 39.5H46.5" stroke="#ffffff" stroke-opacity="0.88" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="32" cy="49" r="3" fill="url(#cgGold)"/>
  </svg>`;

  // Feuille de style académique prestige Compta Guide (Émeraude & Or, compatible impression N&B et couleur)
  const EXAM_ACADEMIC_CSS = `
    @page { size: A4 portrait; margin: 14mm 16mm; }
    * { box-sizing: border-box; }
    body {
      font-family: Georgia, "Times New Roman", "Liberation Serif", serif;
      margin: 28px auto;
      max-width: 800px;
      padding: 0 22px 36px 22px;
      color: #0f1f1a;
      background: #ffffff;
      font-size: 11pt;
      line-height: 1.5;
    }
    .actions-bar {
      position: sticky; top: 0; z-index: 100;
      background: linear-gradient(135deg, #051b15 0%, #064e3b 100%);
      color: #f3f7f5;
      padding: 11px 18px; margin: -28px -22px 24px -22px;
      display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap;
      font-family: system-ui, -apple-system, Arial, sans-serif; font-size: 10.5pt;
      border-bottom: 2px solid #d97706;
    }
    .btn-print {
      padding: 8px 18px; font-size: 10pt; font-weight: 700;
      background: linear-gradient(135deg, #fbbf24 0%, #d97706 100%);
      color: #051814; border: none; border-radius: 6px; cursor: pointer;
    }
    .btn-close {
      padding: 8px 14px; font-size: 10pt; font-weight: 600;
      background: rgba(255,255,255,0.1); color: #fff;
      border: 1px solid rgba(255,255,255,0.28); border-radius: 6px; cursor: pointer;
    }
    .official-header {
      border: 2px solid #064e3b;
      border-top: 5px solid #064e3b;
      border-radius: 10px;
      padding: 14px 18px 16px;
      margin-bottom: 18px;
      background: linear-gradient(180deg, #f8fbf9 0%, #ffffff 100%);
    }
    .brand-bar {
      display: flex; justify-content: space-between; align-items: center; gap: 14px;
      padding-bottom: 10px; margin-bottom: 10px;
      border-bottom: 1.5px solid #d97706;
    }
    .brand-id {
      display: flex; align-items: center; gap: 11px;
    }
    .brand-id-text strong {
      display: block; font-size: 13pt; color: #064e3b;
      letter-spacing: 0.6px; text-transform: uppercase;
    }
    .brand-id-text span {
      display: block; font-family: system-ui, Arial, sans-serif;
      font-size: 8.5pt; color: #5c7066; letter-spacing: 0.2px;
    }
    .header-top-right {
      text-align: right; font-family: system-ui, Arial, sans-serif;
      font-size: 8.8pt; color: #2d4239; line-height: 1.45;
    }
    .header-top-right strong { color: #064e3b; text-transform: uppercase; letter-spacing: 0.3px; }
    .header-center { text-align: center; padding-top: 2px; }
    .header-center h1 {
      margin: 6px 0 6px 0; font-size: 16pt; color: #064e3b;
      text-transform: uppercase; letter-spacing: 0.7px;
    }
    .header-center .sub-meta {
      font-family: system-ui, Arial, sans-serif;
      font-size: 9.8pt; color: #475569; margin: 2px 0;
    }
    .badge-bw {
      display: inline-block; background: #064e3b; color: #fcd34d;
      padding: 3px 12px; border-radius: 99px;
      font-family: system-ui, Arial, sans-serif;
      font-size: 8.5pt; font-weight: 700;
      letter-spacing: 0.8px; text-transform: uppercase; margin-bottom: 4px;
    }
    .top-grid {
      display: flex; gap: 14px; align-items: stretch; margin-bottom: 16px;
    }
    .candidate-box {
      flex: 1; border: 1.2px solid #cbd5ce; border-left: 4px solid #d97706;
      border-radius: 8px; padding: 11px 14px; font-size: 10pt; background: #fcfdfb;
    }
    .candidate-box .row { margin-bottom: 8px; display: flex; gap: 6px; align-items: baseline; }
    .candidate-box .row:last-child { margin-bottom: 0; }
    .candidate-box .dots { flex: 1; border-bottom: 1px dotted #64748b; }
    .grade-box {
      width: 210px; border: 1.5px solid #064e3b; border-radius: 8px; overflow: hidden;
      font-size: 9.2pt; font-family: system-ui, Arial, sans-serif;
      display: flex; flex-direction: column;
    }
    .grade-box .grade-head {
      background: #064e3b; color: #ffffff;
      text-align: center; font-weight: 700; padding: 5px 6px;
      text-transform: uppercase; font-size: 8.5pt; letter-spacing: 0.5px;
    }
    .grade-box table { width: 100%; border-collapse: collapse; margin: 0; font-size: 9pt; }
    .grade-box td { border-bottom: 1px solid #dfe6e1; padding: 4px 8px; }
    .grade-box tr:last-child td { border-bottom: none; font-weight: 700; background: #eef6f2; color: #064e3b; }
    .grade-box td.pts { text-align: right; font-family: "Courier New", monospace; white-space: nowrap; }
    .consignes {
      border: 1px solid #e5d5b5; border-left: 4px solid #d97706;
      border-radius: 6px; background: #fffbeb;
      padding: 8px 13px; font-size: 9.8pt; color: #451a03; margin-bottom: 18px;
    }
    .section-bar {
      display: flex; justify-content: space-between; align-items: center;
      border-radius: 7px;
      background: #064e3b; color: #ffffff;
      padding: 6px 12px; margin: 22px 0 11px 0;
      font-family: system-ui, Arial, sans-serif;
      font-size: 10.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px;
      page-break-after: avoid;
    }
    .section-bar .sec-pts {
      background: rgba(252, 211, 77, 0.2); color: #fcd34d;
      padding: 2px 9px; border-radius: 99px;
      font-size: 9.2pt; font-weight: 700; white-space: nowrap;
    }
    .sec-note { font-size: 10pt; font-style: italic; color: #475569; margin: 0 0 10px 0; }
    .q-item { margin-bottom: 13px; padding: 8px 11px; border: 1px solid #e6ece8; border-radius: 7px; page-break-inside: avoid; }
    .q-title { font-weight: bold; margin-bottom: 5px; color: #0c1a15; }
    .q-choices { list-style: none; padding-left: 10px; margin: 4px 0 0 0; }
    .q-choices li { margin-bottom: 4px; display: flex; align-items: flex-start; gap: 8px; }
    .chk {
      display: inline-block; width: 12px; height: 12px; border-radius: 2px;
      border: 1.3px solid #064e3b; margin-top: 3px; flex-shrink: 0; background: #fff;
    }
    .opt-let { font-weight: bold; color: #064e3b; min-width: 18px; }
    table.exam-table {
      width: 100%; border-collapse: collapse; margin: 8px 0 14px 0; font-size: 10pt;
      page-break-inside: auto;
    }
    table.exam-table tr { page-break-inside: avoid; }
    table.exam-table th, table.exam-table td {
      border: 1px solid #cbd5ce; padding: 6px 8px; text-align: left; vertical-align: top;
    }
    table.exam-table th {
      background: #064e3b; color: #ffffff;
      font-family: system-ui, Arial, sans-serif;
      font-weight: 700; text-transform: uppercase; font-size: 8.8pt; letter-spacing: 0.3px;
    }
    table.exam-table tbody tr:nth-child(even) td { background: #f8fbf9; }
    table.exam-table td.center, table.exam-table th.center { text-align: center; }
    table.exam-table td.right, table.exam-table th.right { text-align: right; }
    .write-lines { margin-top: 6px; }
    .write-lines div { border-bottom: 1px dotted #64748b; height: 22px; }
    .case-box {
      border: 1.2px solid #cbd5ce; border-top: 3px solid #064e3b;
      border-radius: 8px; padding: 13px 15px; margin-top: 6px; background: #fcfdfb;
    }
    .case-box p { margin: 0 0 8px 0; }
    .case-box ul, .case-box ol { margin: 6px 0 8px 20px; padding: 0; }
    .case-box li { margin-bottom: 3px; }
    .case-box table { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 9.8pt; }
    .case-box th, .case-box td { border: 1px solid #cbd5ce; padding: 5px 8px; }
    .case-box th { background: #eef6f2; color: #064e3b; font-weight: bold; }
    .ans-card {
      border: 1px solid #d7e6de; border-left: 4px solid #065f46;
      border-radius: 7px; padding: 8px 13px; margin-bottom: 12px;
      background: #f8fbf9; page-break-inside: avoid;
    }
    .ans-card .ans-head { font-weight: bold; color: #064e3b; margin-bottom: 4px; }
    .ans-card .ans-body { margin: 0; white-space: pre-line; font-size: 10.5pt; }
    .ans-card .ans-kw { margin-top: 6px; font-size: 9.2pt; font-style: italic; color: #475569; border-top: 1px dotted #94a3b8; padding-top: 4px; }
    .verdict {
      display: inline-block; border-radius: 99px; padding: 2px 9px;
      font-family: system-ui, Arial, sans-serif;
      font-weight: 700; font-size: 8.8pt; letter-spacing: 0.4px;
    }
    .verdict.vrai { background: #065f46; color: #ffffff; }
    .verdict.faux { background: #fef2f2; color: #b91c1c; border: 1px solid #fca5a5; }
    .exam-footer {
      margin-top: 26px; padding-top: 10px; border-top: 2px solid #064e3b;
      display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;
      font-family: system-ui, Arial, sans-serif; font-size: 8.8pt; color: #475569;
    }
    .exam-footer strong { color: #064e3b; text-transform: uppercase; letter-spacing: 0.4px; }
    @media print {
      .no-print { display: none !important; }
      body { margin: 0; padding: 0; max-width: none; }
      .official-header, .section-bar, .sec-pts, table.exam-table th, .grade-box .grade-head, .consignes, .ans-card, .badge-bw, .verdict.vrai, .verdict.faux, .candidate-box {
        -webkit-print-color-adjust: exact; print-color-adjust: exact;
      }
    }
  `;

  // 1. Générateur du Sujet d'Examen Blanc (Style Académique Classique Noir & Blanc)
  function generateExamPaper(forceNew = false) {
    const exam = getOrCreateExamSession(forceNew);
    const { questionsPool, tfPool, directPool, dateStr } = exam;
    const p1 = questionsPool.length;
    const p2 = tfPool.length;
    const p3 = directPool.length * 2;
    const p4 = 8;
    const totalPts = p1 + p2 + p3 + p4;

    const paperHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Épreuve d'Examen Blanc — ${esc(C.title)} (${esc(C.short)})</title>
  <style>${EXAM_ACADEMIC_CSS}</style>
</head>
<body>
  <div class="no-print actions-bar">
    <span><strong>Compta Guide · Épreuve d'Examen Blanc</strong> — Format Officiel A4</span>
    <button class="btn-print" onclick="window.print()">Imprimer / Enregistrer en PDF</button>
    <button class="btn-close" onclick="window.close()">Fermer</button>
  </div>

  <div class="official-header">
    <div class="brand-bar">
      <div class="brand-id">
        ${EXAM_BRAND_LOGO}
        <div class="brand-id-text">
          <strong>Compta Guide</strong>
          <span>Plateforme Académique SYSCOHADA · compta-guide.vercel.app</span>
        </div>
      </div>
      <div class="header-top-right">
        <strong>République du Bénin · Enseignement Supérieur</strong><br>
        Session d'Examen Blanc · Niveau : ${esc(C.short)} · Date : ${dateStr}
      </div>
    </div>
    <div class="header-center">
      <div class="badge-bw">Sujet d'Épreuve — Référentiel SYSCOHADA Révisé</div>
      <h1>Épreuve de ${esc(C.title)}</h1>
      <p class="sub-meta">Durée : 2 heures · Barème : ${totalPts} points · Calculatrice non programmable autorisée</p>
    </div>
  </div>

  <div class="top-grid">
    <div class="candidate-box">
      <div class="row"><strong>Nom &amp; Prénom(s) :</strong><span class="dots"></span></div>
      <div class="row"><strong>N° de table / Matricule :</strong><span class="dots"></span></div>
      <div class="row"><strong>Filière / Groupe :</strong><span class="dots"></span></div>
      <div class="row"><strong>Signature du candidat :</strong><span class="dots"></span></div>
    </div>
    <div class="grade-box">
      <div class="grade-head">Cadre réservé au jury</div>
      <table>
        <tr><td>Partie I (QCM)</td><td class="pts">...... / ${p1}</td></tr>
        <tr><td>Partie II (V/F)</td><td class="pts">...... / ${p2}</td></tr>
        <tr><td>Partie III (Cours)</td><td class="pts">...... / ${p3}</td></tr>
        <tr><td>Partie IV (Cas)</td><td class="pts">...... / ${p4}</td></tr>
        <tr><td>NOTE FINALE</td><td class="pts">...... / ${totalPts}</td></tr>
      </table>
    </div>
  </div>

  <div class="consignes">
    <strong>Consignes :</strong> Lisez attentivement chaque énoncé avant de répondre. Tout calcul doit être justifié. Les écritures au journal doivent respecter strictement la codification du SYSCOHADA révisé (numéros de comptes, intitulés et équilibre Débit = Crédit).
  </div>

  <!-- PARTIE I : QCM -->
  <div class="section-bar">
    <span>Partie I — Questionnaire à Choix Multiple</span>
    <span class="sec-pts">${p1} points</span>
  </div>
  <p class="sec-note">Pour chaque question, cochez d'une croix la seule case correspondant à la réponse exacte (1 point par bonne réponse).</p>

  ${questionsPool.map((q, idx) => {
    const opts = q.o || q.options || [];
    return `
    <div class="q-item">
      <div class="q-title">${idx + 1}. ${esc(q.q)}</div>
      <ul class="q-choices">
        ${opts.map((opt, k) => `<li><span class="chk"></span><span class="opt-let">${String.fromCharCode(65 + k)}.</span><span>${esc(opt)}</span></li>`).join("")}
      </ul>
    </div>`;
  }).join("")}

  <!-- PARTIE II : VRAI OU FAUX -->
  <div class="section-bar">
    <span>Partie II — Affirmations Vrai ou Faux</span>
    <span class="sec-pts">${p2} points</span>
  </div>
  <p class="sec-note">Pour chacune des propositions ci-dessous, cochez la colonne VRAI ou FAUX (1 point par réponse exacte).</p>

  <table class="exam-table">
    <thead>
      <tr>
        <th class="center" style="width:36px">N°</th>
        <th>Proposition</th>
        <th class="center" style="width:66px">Vrai</th>
        <th class="center" style="width:66px">Faux</th>
      </tr>
    </thead>
    <tbody>
      ${tfPool.map((tf, idx) => `
        <tr>
          <td class="center"><strong>${idx + 1}</strong></td>
          <td>${esc(tf.q)}</td>
          <td class="center"><span class="chk"></span></td>
          <td class="center"><span class="chk"></span></td>
        </tr>`).join("")}
    </tbody>
  </table>

  <!-- PARTIE III : QUESTIONS DE COURS -->
  <div class="section-bar">
    <span>Partie III — Questions de Réflexion et Définitions</span>
    <span class="sec-pts">${p3} points</span>
  </div>
  <p class="sec-note">Répondez de manière claire, structurée et précise en vous appuyant sur le référentiel SYSCOHADA (2 points par question).</p>

  ${directPool.map((dq, idx) => `
    <div class="q-item">
      <div class="q-title">Question ${idx + 1} : ${esc(dq.q)}</div>
      <div class="write-lines">
        <div></div><div></div><div></div><div></div>
      </div>
    </div>`).join("")}

  <!-- PARTIE IV : CAS PRATIQUE -->
  <div class="section-bar">
    <span>Partie IV — Cas Pratique de Synthèse</span>
    <span class="sec-pts">${p4} points</span>
  </div>
  <div class="case-box">
    ${C.examCase.statement}
  </div>

  <div style="margin-top:22px;padding:10px 14px;border:1px dashed #065f46;border-radius:8px;background:#f8fbf9;text-align:center;font-style:italic;color:#064e3b;font-size:10.5pt;page-break-inside:avoid">
    <strong>Bonne composition et excellente réussite !</strong> — Relisez attentivement vos calculs, vos numéros de comptes et l'équilibre Débit = Crédit.
  </div>
  <div class="exam-footer">
    <strong>Compta Guide · SYSCOHADA révisé</strong>
    <span>Fin de l'épreuve · Bonne chance !</span>
    <span>compta-guide.vercel.app</span>
  </div>
</body>
</html>`;

    printDocument("Épreuve d'Examen Blanc", paperHtml, "Sujet de l'épreuve généré avec succès !");
  }

  // 3. Générateur de l'Antisèche Officielle A4 Ultra-Dense (Adaptée aux 3 années)
  function generateAntisecheA4() {
    const bodyL2 = `
  <div class="grid-2">
    <div>
      <div class="box">
        <div class="box-title">1. Amortissements (Linéaire, Dégressif &amp; Composants)</div>
        <ul>
          <li><strong>Base amortissable :</strong> Valeur d'origine HT (VO) − Valeur résiduelle.</li>
          <li><strong>Linéaire :</strong> Taux = 100 / n ; Annuité = Base × Taux × (jours / 360) ou (mois / 12).</li>
          <li><strong>Dégressif fiscal :</strong> Taux dégressif = Taux linéaire × Coeff (<strong>1,5</strong> pour 3-4 ans ; <strong>2</strong> pour 5-6 ans ; <strong>2,5</strong> au-delà). Bascule en linéaire dès que 100 / années restantes &gt;= Taux dégressif.</li>
          <li><strong>Écriture (31/12) :</strong> Débit <span class="code">6813</span> Dotations amort. / Crédit <span class="code">28x</span> Amortissements.</li>
          <li><strong>VNC :</strong> VO − Cumul des amortissements.</li>
        </ul>
      </div>

      <div class="box">
        <div class="box-title">2. Cessions d'Immobilisations (3 étapes impératives)</div>
        <ol>
          <li><strong>Dotation complémentaire</strong> du 01/01 à la date de cession : Débit <span class="code">6813</span> / Crédit <span class="code">28x</span>.</li>
          <li><strong>Sortie de l'actif :</strong> Débit <span class="code">28x</span> (cumul total), Débit <span class="code">812</span> VNC des cessions / Crédit <span class="code">2x</span> (VO HT).</li>
          <li><strong>Prix de cession :</strong> Débit <span class="code">485</span> Créances sur cessions (ou <span class="code">521</span>) / Crédit <span class="code">822</span> Produits des cessions (+ <span class="code">4431</span> si TVA).</li>
        </ol>
        <p><strong>Résultat de cession :</strong> Prix de cession HT (<span class="code">822</span>) − VNC (<span class="code">812</span>) = Plus-value (+) ou Moins-value (−).</p>
      </div>

      <div class="box">
        <div class="box-title">3. Stocks &amp; Variations (Inventaire Intermittent)</div>
        <ul>
          <li><strong>Annulation Stock Initial (SI) :</strong> Débit <span class="code">6031</span> (m/ses) ou <span class="code">6032</span> (MP) / Crédit <span class="code">31</span> ou <span class="code">32</span>.</li>
          <li><strong>Constatation Stock Final (SF) :</strong> Débit <span class="code">31</span> ou <span class="code">32</span> / Crédit <span class="code">6031</span> ou <span class="code">6032</span>.</li>
          <li><strong>Produits finis (36) :</strong> Même mécanique avec le compte <span class="code">736</span> (Variation de stocks de produits finis).</li>
          <li><strong>Valorisation :</strong> CMUP (Coût Moyen Unitaire Pondéré) ou PEPS / FIFO (Premier Entré, Premier Sorti).</li>
        </ul>
      </div>
    </div>

    <div>
      <div class="box">
        <div class="box-title">4. Dépréciations &amp; Provisions pour Risques</div>
        <ul>
          <li><strong>Créances douteuses :</strong>
            1) Reclassement <strong>TTC</strong> : Débit <span class="code">416</span> / Crédit <span class="code">411</span>.<br>
            2) Dépréciation calculée sur le <strong>HT</strong> : Débit <span class="code">6594</span> / Crédit <span class="code">491</span> (Reprise : Débit <span class="code">491</span> / Crédit <span class="code">7594</span>).<br>
            3) Irrécouvrable : Débit <span class="code">651</span> (HT) + Débit <span class="code">4431</span> (TVA) / Crédit <span class="code">416</span> (TTC) + reprise totale de <span class="code">491</span>.</li>
          <li><strong>Stocks :</strong> Débit <span class="code">6593</span> / Crédit <span class="code">39x</span> (Reprise : <span class="code">7593</span>).</li>
          <li><strong>Provisions risques &amp; charges (&gt; 1 an) :</strong> Compte <span class="code">19x</span> avec <span class="code">6911</span> / <span class="code">7911</span> (Exploitation), <span class="code">6971</span> / <span class="code">7971</span> (Financier) ou <span class="code">854</span> / <span class="code">864</span> (HAO).</li>
        </ul>
      </div>

      <div class="box">
        <div class="box-title">5. Régularisations Charges / Produits (Extourne N+1)</div>
        <table>
          <tr><th>Nature</th><th>Écriture au 31/12/N</th></tr>
          <tr><td><strong>CCA</strong> (Charge constatée d'avance)</td><td>Débit <span class="code">476</span> / Crédit <span class="code">6x</span> (HT)</td></tr>
          <tr><td><strong>PCA</strong> (Produit constaté d'avance)</td><td>Débit <span class="code">7x</span> / Crédit <span class="code">477</span> (HT)</td></tr>
          <tr><td><strong>CAP</strong> (Facture non parvenue)</td><td>Débit <span class="code">6x</span> + <span class="code">4455</span> / Crédit <span class="code">408</span></td></tr>
          <tr><td><strong>PAR</strong> (Facture à établir)</td><td>Débit <span class="code">418</span> / Crédit <span class="code">7x</span> + <span class="code">4435</span></td></tr>
        </table>
      </div>

      <div class="box" style="border-color:#b91c1c;background:#fef2f2">
        <div class="box-title" style="color:#b91c1c">6. Cascade des SIG &amp; Pièges d'Inventaire</div>
        <p><strong>SIG SYSCOHADA :</strong> Marge Commerciale -&gt; Chiffre d'affaires -&gt; <strong>Valeur Ajoutée (VA)</strong> -&gt; <strong>EBE</strong> (VA − Frais personnel) -&gt; <strong>Résultat d'Exploitation (RE)</strong> -&gt; <strong>Résultat Financier (RF)</strong> -&gt; <strong>RAO</strong> (RE + RF) -&gt; <strong>RHAO</strong> -&gt; <strong>Résultat Net</strong>.</p>
        <p><span class="important">Pièges :</span> Dépréciation client TOUJOURS sur le HT (jamais TTC) ; ne jamais oublier la dotation complémentaire avant cession ; extourner les régularisations dès le 01/01/N+1.</p>
      </div>
    </div>
  </div>`;

    const bodyL3 = `
  <div class="grid-2">
    <div>
      <div class="box">
        <div class="box-title">1. Typologie des Sociétés Commerciales (AUSCGIE)</div>
        <table>
          <tr><th>Forme</th><th>Capital min.</th><th>Libération numéraire</th><th>Responsabilité</th></tr>
          <tr><td><strong>SNC / SCS</strong></td><td>Libre</td><td>Selon statuts</td><td>Indéfinie &amp; solidaire</td></tr>
          <tr><td><strong>SARL</strong></td><td>Libre (VN &gt;= 5 000)</td><td>50 % min. souscription</td><td>Limitée aux apports</td></tr>
          <tr><td><strong>SA</strong></td><td>10 000 000 F (APE : 100M)</td><td>25 % (1/4) min. souscription</td><td>Limitée aux apports</td></tr>
          <tr><td><strong>SAS</strong></td><td>Libre</td><td>Selon statuts</td><td>Limitée aux apports</td></tr>
        </table>
      </div>

      <div class="box">
        <div class="box-title">2. Schéma de Constitution (Libération partielle SA)</div>
        <ol>
          <li><strong>Promesse :</strong> Débit <span class="code">109</span> (non appelé) + <span class="code">4611</span> (nature) + <span class="code">4612</span> (numéraire appelé) / Crédit <span class="code">1011</span> (non appelé) + <span class="code">1012</span> (appelé non versé).</li>
          <li><strong>Réalisation :</strong> Débit Actifs (<span class="code">2x</span>, <span class="code">3x</span>) / Crédit <span class="code">4611</span> ; Débit <span class="code">521</span> (ou notaire <span class="code">4732</span>) / Crédit <span class="code">4612</span>.</li>
          <li><strong>Reclassement :</strong> Débit <span class="code">1012</span> / Crédit <span class="code">1013</span> Capital souscrit, appelé, versé.</li>
          <li><strong>Appel ultérieur :</strong> Débit <span class="code">467</span> / Crédit <span class="code">109</span> ET Débit <span class="code">1011</span> / Crédit <span class="code">1012</span>.</li>
          <li><strong>Frais de constitution :</strong> Enregistrés directement en charges par nature (SYSCOHADA révisé).</li>
        </ol>
      </div>

      <div class="box">
        <div class="box-title">3. Affectation du Résultat (Décision AGO)</div>
        <ul>
          <li><strong>Réserve légale (<span class="code">111</span>) :</strong> 10 % du bénéfice diminué des pertes antérieures (<span class="code">129</span>), <strong>plafonnée à 20 % du capital</strong>.</li>
          <li><strong>Bénéfice distribuable :</strong> Bénéfice net − Pertes ant. − Réserve légale + RAN créditeur (<span class="code">121</span>).</li>
          <li><strong>Dividendes :</strong> Intérêt statutaire (sur capital libéré non amorti, prorata temporis) + Superdividende.</li>
          <li><strong>Écriture :</strong> Débit <span class="code">1301</span> (+ <span class="code">121</span> ant.) / Crédit <span class="code">111</span>, <span class="code">112</span>, <span class="code">118</span>, <span class="code">465</span> (net), <span class="code">447</span> (IRVM), <span class="code">121</span> (nouveau).</li>
        </ul>
      </div>
    </div>

    <div>
      <div class="box">
        <div class="box-title">4. Augmentation de Capital &amp; Formules DPS / DA</div>
        <ul>
          <li><strong>Prime d'émission (<span class="code">1051</span>) :</strong> (Prix d'émission E − Valeur nominale VN) × N'. Toujours libérée <strong>intégralement</strong> à la souscription.</li>
          <li><strong>Valeur réelle après (V') :</strong> V' = (N × V + N' × E) / (N + N').</li>
          <li><strong>Droit Préférentiel de Souscription (DPS) :</strong> DPS = V − V' = (V − E) × [N' / (N + N')].</li>
          <li><strong>Incorporation de réserves (actions gratuites) :</strong> Débit <span class="code">118</span> / Crédit <span class="code">1013</span>. Droit d'Attribution : <strong>DA = V − V'</strong> avec E = 0.</li>
        </ul>
      </div>

      <div class="box">
        <div class="box-title">5. Réduction de Capital, Dissolution &amp; Liquidation</div>
        <ul>
          <li><strong>Réduction pour pertes :</strong> Débit <span class="code">1013</span> / Crédit <span class="code">129</span> (ou <span class="code">139</span>).</li>
          <li><strong>Réduction par remboursement :</strong> Débit <span class="code">1013</span> / Crédit <span class="code">4619</span> puis Débit <span class="code">4619</span> / Crédit <span class="code">521</span>.</li>
          <li><strong>Liquidation :</strong> 1) Cession de tous les actifs ; 2) Règlement de toutes les dettes ; 3) Résultat de liquidation (Boni ou Mali) ; 4) Partage des capitaux propres entre associés.</li>
        </ul>
      </div>

      <div class="box" style="border-color:#b91c1c;background:#fef2f2">
        <div class="box-title" style="color:#b91c1c">6. Les 6 Pièges Éliminatoires (3e année)</div>
        <ol style="font-size:7.5pt">
          <li><strong>Plafond réserve légale :</strong> Arrêter la dotation dès que le cumul atteint 20 % du capital social.</li>
          <li><strong>Libération de la prime d'émission :</strong> Intégrale dès la souscription, même si le capital est libéré au quart.</li>
          <li><strong>Apports en nature :</strong> Toujours libérés intégralement à la constitution (jamais partiellement).</li>
          <li><strong>Intérêt statutaire :</strong> Se calcule uniquement sur le capital <em>libéré</em> et prorata temporis pour les appels en cours d'année.</li>
          <li><strong>Frais de constitution :</strong> Plus d'immobilisation en frais d'établissement (compte 201 supprimé).</li>
          <li><strong>Égalité DPS :</strong> Pour un nouvel actionnaire : Prix d'émission + (N/N') × DPS = V'.</li>
        </ol>
      </div>
    </div>
  </div>`;

    const paperHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Antisèche Officielle — ${esc(C.title)} (${esc(C.short)})</title>
  <style>
    @page { size: A4 portrait; margin: 10mm 12mm; }
    body { font-family: "Helvetica Neue", Arial, sans-serif; font-size: 8.5pt; line-height: 1.3; color: #111; background: #fff; margin: 0; }
    .header { text-align: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 6px; margin-bottom: 8px; }
    .header h1 { margin: 2px 0; font-size: 13pt; text-transform: uppercase; color: #1e3a8a; letter-spacing: 0.5px; }
    .header p { margin: 1px 0; font-size: 8pt; color: #4b5563; font-weight: 600; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .box { border: 1px solid #94a3b8; border-radius: 4px; padding: 6px 8px; margin-bottom: 8px; page-break-inside: avoid; }
    .box-title { font-weight: bold; font-size: 9pt; color: #1e3a8a; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 5px; }
    table { width: 100%; border-collapse: collapse; font-size: 7.8pt; margin: 4px 0; }
    th, td { border: 1px solid #cbd5e1; padding: 3px 5px; text-align: left; }
    th { background: #f1f5f9; font-weight: bold; }
    .num { text-align: right; font-family: monospace; font-weight: bold; }
    .code { font-family: monospace; font-weight: bold; color: #0f766e; }
    .important { color: #b91c1c; font-weight: bold; }
    ul, ol { margin: 3px 0 3px 14px; padding: 0; }
    li { margin-bottom: 2px; }
    .actions-bar { position: sticky; top: 0; background: #fef08a; padding: 8px; text-align: center; border-bottom: 2px solid #facc15; font-family: sans-serif; font-size: 11pt; z-index: 100; }
    .btn-print { padding: 6px 14px; font-size: 11pt; font-weight: bold; background: #1e3a8a; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
    .btn-close { padding: 6px 12px; font-size: 11pt; margin-left: 8px; background: #fff; border: 1px solid #64748b; border-radius: 4px; cursor: pointer; }
    @media print { .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="no-print actions-bar">
    <strong>Antisèche Officielle 1 Page A4 (${esc(C.short)}) prête à imprimer.</strong>
    <button class="btn-print" onclick="window.print()">Imprimer en 1 Page A4 (PDF)</button>
    <button class="btn-close" onclick="window.close()">Fermer</button>
  </div>

  <div class="header">
    <h1>Antisèche Fondamentale — ${esc(C.title)} (${esc(C.short)})</h1>
    <p>RÉFÉRENTIEL SYSCOHADA RÉVISÉ (OHADA) · SYNTHÈSE TOTALE POUR CONTRÔLES ET EXAMENS</p>
  </div>

  ${currentLevelId === "l2" ? bodyL2 : currentLevelId === "l3" ? bodyL3 : `
  <div class="grid-2">
    <!-- COLONNE GAUCHE -->
    <div>
      <div class="box">
        <div class="box-title">1. Architecture des 9 Classes SYSCOHADA</div>
        <table>
          <tr><th>Classe & Rôle</th><th>Nature</th><th>Sens normal</th></tr>
          <tr><td><span class="code">Classe 1</span> Ressources durables</td><td>Capitaux propres & Dettes > 1 an</td><td>Créditeur (Passif)</td></tr>
          <tr><td><span class="code">Classe 2</span> Actif immobilisé</td><td>Biens durables (> 1 an)</td><td>Débiteur (Actif)</td></tr>
          <tr><td><span class="code">Classe 3</span> Stocks</td><td>Marchandises, Matières, Produits</td><td>Débiteur (Actif)</td></tr>
          <tr><td><span class="code">Classe 4</span> Comptes de tiers</td><td>Créances (41) / Dettes (40)</td><td>Débiteur ou Créditeur</td></tr>
          <tr><td><span class="code">Classe 5</span> Trésorerie</td><td>Banque (521), Caisse (571)</td><td>Débiteur (Liquidités)</td></tr>
          <tr><td><span class="code">Classe 6</span> Charges AO</td><td>Exploitation & Financières</td><td>Débit (Augmente)</td></tr>
          <tr><td><span class="code">Classe 7</span> Produits AO</td><td>Ventes & Produits financiers</td><td>Crédit (Augmente)</td></tr>
          <tr><td><span class="code">Classe 8</span> Comptes HAO</td><td>Hors Activités Ordinaires</td><td>Charges (81-85) / Prod. (82-86)</td></tr>
        </table>
        <small><strong>Constantes clés :</strong> 8 en 2e pos. = Amortissement (ex: 284) ; 9 en 2e pos. = Dépréciation (ex: 391) ; 9 en 3e pos. = Sens opposé (ex: 4091 créance sur fournisseur, 4191 dette client).</small>
      </div>

      <div class="box">
        <div class="box-title">2. Cascade de Facturation (Ordre Impératif)</div>
        <p><strong>1. Montant Brut HT</strong><br>
        <strong>2. - Réductions commerciales (Rabais, Remises, Ristournes)</strong> en cascade<br>
        <strong>= NET COMMERCIAL HT</strong> <span class="important">(Enregistrement en 601 ou 701, JAMAIS de 609 sur facture de doit !)</span><br>
        <strong>3. - Escompte de règlement (financier)</strong> calculé sur le Net commercial<br>
        <strong>= NET FINANCIER HT</strong> (Base de départ si escompte)<br>
        <strong>4. + Frais accessoires de port HT</strong> (Port forfaitaire 6015/7071)<br>
        <strong>= BASE HT IMPOSABLE À LA TVA</strong><br>
        <strong>5. + TVA à 18 %</strong> (sur Base HT = Net financier + Port)<br>
        <strong>= NET À PAYER TTC</strong></p>
      </div>

      <div class="box">
        <div class="box-title">3. Schéma Écritures Facture de Doit</div>
        <p><strong>Chez l'Acheteur (Client) :</strong><br>
        Débit <span class="code">601</span> Achats de m/ses (Net commercial)<br>
        Débit <span class="code">6015</span> Port forfaitaire refacturé<br>
        Débit <span class="code">4452</span> TVA récupérable sur achats<br>
        Crédit <span class="code">773</span> Escomptes obtenus (Produit)<br>
        Crédit <span class="code">401</span> Fournisseurs (Net à payer TTC)</p>
        <p><strong>Chez le Vendeur (Fournisseur) :</strong><br>
        Débit <span class="code">411</span> Clients (Net à payer TTC)<br>
        Débit <span class="code">673</span> Escomptes accordés (Charge)<br>
        Crédit <span class="code">701</span> Ventes de m/ses (Net commercial)<br>
        Crédit <span class="code">7071</span> Ports facturés (Produit accessoire)<br>
        Crédit <span class="code">4431</span> TVA facturée sur ventes</p>
      </div>
    </div>

    <!-- COLONNE DROITE -->
    <div>
      <div class="box">
        <div class="box-title">4. Liquidation Mensuelle de la TVA (Bénin 18 %)</div>
        <p><strong>Formule :</strong> TVA Due = TVA Facturée (443) - [TVA Déductible (445) + Crédit antérieur (4449)]</p>
        <ul>
          <li><strong>Si solde > 0 : TVA DUE À PAYER (Compte 4441 au crédit)</strong><br>
          Écriture : Débit 443 / Crédit 445, Crédit 4449, Crédit 4441 (TVA due).</li>
          <li><strong>Si solde < 0 : CRÉDIT DE TVA À REPORTER (Compte 4449 au débit)</strong><br>
          Écriture : Débit 443, Débit 4449 (Crédit TVA) / Crédit 445.</li>
        </ul>
      </div>

      <div class="box">
        <div class="box-title">5. Emballages & Effets de Commerce</div>
        <p><strong>Consignation d'emballages :</strong><br>
        - Opération HORS CHAMP de la TVA lors du prêt.<br>
        - Fournisseur : Crédit <span class="code">4194</span> Dette emballages consignés.<br>
        - Client : Débit <span class="code">4094</span> Créance emballages à rendre.<br>
        - Restitution avec retenue : Boni (<span class="code">7074</span>) chez vendeur avec TVA, Mali (<span class="code">6224</span>) chez client.</p>
        <p><strong>Effets de commerce (Lettre de change / Billet à ordre) :</strong><br>
        - Acceptation : Débit <span class="code">412</span> / Crédit <span class="code">411</span> (Vendeur) ; Débit <span class="code">401</span> / Crédit <span class="code">402</span> (Client).<br>
        - Remise à l'escompte : Net versé en banque <span class="code">521</span>, Intérêts en <span class="code">675</span>, Commissions en <span class="code">631</span>.</p>
      </div>

      <div class="box" style="border-color:#b91c1c;background:#fef2f2">
        <div class="box-title" style="color:#b91c1c">6. Les 6 Pièges Éliminatoires d'Examen</div>
        <ol style="font-size:7.5pt">
          <li><strong>Remises sur facture de doit :</strong> Ne pas créer de compte 609 ! Comptabiliser directement au Net commercial.</li>
          <li><strong>Base TVA sur transport :</strong> Le port forfaitaire fait partie intégrante de la base imposable à 18 %.</li>
          <li><strong>Port débours :</strong> Jamais de TVA sur le port débours chez le vendeur (simple avance de fonds).</li>
          <li><strong>Escompte financier :</strong> Se calcule toujours sur le Net commercial, jamais sur le montant brut.</li>
          <li><strong>Double égalité de la Balance :</strong> Mouvements D = Mouvements C (Journal) et Soldes D = Soldes C (Clôture).</li>
          <li><strong>Résultat net :</strong> Produits (Classes 7 & 82/86) - Charges (Classes 6 & 81/85).</li>
        </ol>
      </div>
    </div>
  </div>`}
</body>
</html>`;

    printDocument("Antisèche Officielle A4", paperHtml, "Antisèche officielle générée avec succès !");
  }

  // 4. Générateur du Certificat de Réussite Numérique (Format Paysage officiel)
  function generateCertificate() {
    const authUser = window.AUTH && window.AUTH.getUser();
    const defaultName = (authUser && authUser.fullName) ? authUser.fullName : "";
    let studentName = prompt("Entrez vos Nom et Prénom(s) pour la personnalisation du certificat :", defaultName);
    if (!studentName || !studentName.trim()) {
      studentName = "Étudiant(e) émérite";
    }
    studentName = studentName.trim();
    const dateStr = new Date().toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" });
    const bestPct = (state.best && state.best.pct) || 100;

    const certHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Certificat de Réussite — ${esc(C.title)} (${esc(C.short)})</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    body { font-family: "Georgia", serif; margin: 0; padding: 20px; background: #fff; color: #1e293b; text-align: center; }
    .cert-border { border: 12px double #1e3a8a; padding: 30px 40px; position: relative; background: #fafafa; border-radius: 8px; min-height: 85vh; display: flex; flex-direction: column; justify-content: space-between; }
    .header-sub { font-size: 11pt; text-transform: uppercase; letter-spacing: 2px; color: #64748b; font-weight: bold; margin-bottom: 5px; }
    h1 { font-size: 26pt; color: #1e3a8a; margin: 5px 0 15px 0; text-transform: uppercase; letter-spacing: 1px; }
    .cert-text { font-size: 13pt; color: #475569; margin: 10px 0; }
    .student-name { font-size: 24pt; font-family: "Times New Roman", serif; font-weight: bold; color: #0f172a; text-decoration: underline; margin: 15px 0; letter-spacing: 0.5px; }
    .mention-box { font-size: 14pt; font-style: italic; color: #047857; margin: 15px auto; max-width: 650px; line-height: 1.5; }
    .footer-cert { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 30px; padding: 0 40px; }
    .signature { text-align: center; }
    .sig-line { border-top: 1px solid #334155; width: 200px; margin-top: 40px; padding-top: 5px; font-size: 10pt; font-family: sans-serif; }
    .seal { width: 90px; height: 90px; border: 3px solid #047857; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px auto; color: #047857; font-size: 9pt; font-weight: bold; text-transform: uppercase; transform: rotate(-10deg); font-family: sans-serif; text-align: center; padding: 5px; box-sizing: border-box; }
    .actions-bar { position: sticky; top: 0; background: #e0e7ff; padding: 10px; text-align: center; margin: -20px -20px 20px -20px; border-bottom: 2px solid #c7d2fe; font-family: sans-serif; font-size: 12pt; z-index: 100; }
    .btn-print { padding: 8px 18px; font-size: 12pt; font-weight: bold; background: #1e3a8a; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
    .btn-close { padding: 8px 16px; font-size: 12pt; margin-left: 10px; background: #fff; border: 1px solid #6b7280; border-radius: 6px; cursor: pointer; }
    @media print { .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="no-print actions-bar">
    <strong>Certificat de Réussite officiel prêt à être imprimé ou exporté en PDF.</strong>
    <button class="btn-print" onclick="window.print()">Imprimer mon Certificat (Paysage A4)</button>
    <button class="btn-close" onclick="window.close()">Fermer</button>
  </div>

  <div class="cert-border">
    <div>
      <div class="header-sub">ENSEIGNEMENT SUPÉRIEUR & FORMATION PROFESSIONNELLE</div>
      <div class="header-sub">RÉFÉRENTIEL COMPTABLE OHADA / SYSCOHADA RÉVISÉ</div>
      <h1>CERTIFICAT DE RÉUSSITE & D'ASSIDUITÉ</h1>
      <p class="cert-text">Le présent certificat d'excellence académique est solennellement décerné à :</p>
      <div class="student-name">${esc(studentName)}</div>
      <div class="mention-box">
        Pour avoir validé avec succès l'intégralité du programme de <strong>${esc(C.title)} (${esc(C.short)})</strong> couvrant ${esc(C.certSummary)} avec un score remarquable de <strong>${bestPct} %</strong>.
      </div>
    </div>

    <div class="footer-cert">
      <div class="signature">
        <div style="font-size:10.5pt;font-weight:bold;color:#1e293b">Délivré le ${dateStr}</div>
        <div class="sig-line">Date de validation</div>
      </div>
      <div>
        <div class="seal">SYSCOHADA<br>VALIDÉ</div>
        <small style="font-family:sans-serif;font-size:8pt;color:#64748b">Certification PWA Numérique</small>
      </div>
      <div class="signature">
        <div style="font-size:10.5pt;font-weight:bold;color:#1e3a8a">Le Conseil Pédagogique</div>
        <div class="sig-line">Signature autorisée</div>
      </div>
    </div>
  </div>
</body>
</html>`;

    printDocument("Certificat de Réussite", certHtml, "Certificat généré avec succès !");
  }
  // 2. Générateur du Corrigé Officiel (Style Académique Classique Noir & Blanc)
  function generateExamCorrection() {
    const exam = getOrCreateExamSession(false);
    const { questionsPool, tfPool, directPool, dateStr } = exam;
    const p1 = questionsPool.length;
    const p2 = tfPool.length;
    const p3 = directPool.length * 2;
    const p4 = 8;
    const totalPts = p1 + p2 + p3 + p4;

    const correctionHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Corrigé Officiel & Barème — ${esc(C.title)} (${esc(C.short)})</title>
  <style>${EXAM_ACADEMIC_CSS}</style>
</head>
<body>
  <div class="no-print actions-bar">
    <span><strong>Compta Guide · Corrigé Officiel &amp; Barème</strong> — Format Officiel A4</span>
    <button class="btn-print" onclick="window.print()">Imprimer / Enregistrer en PDF</button>
    <button class="btn-close" onclick="window.close()">Fermer</button>
  </div>

  <div class="official-header">
    <div class="brand-bar">
      <div class="brand-id">
        ${EXAM_BRAND_LOGO}
        <div class="brand-id-text">
          <strong>Compta Guide</strong>
          <span>Plateforme Académique SYSCOHADA · compta-guide.vercel.app</span>
        </div>
      </div>
      <div class="header-top-right">
        <strong>Document Officiel de Correction</strong><br>
        République du Bénin · Niveau : ${esc(C.short)} · Date : ${dateStr}
      </div>
    </div>
    <div class="header-center">
      <div class="badge-bw">Corrigé Type &amp; Grille de Notation</div>
      <h1>Corrigé — ${esc(C.title)}</h1>
      <p class="sub-meta">Référentiel SYSCOHADA Révisé · Barème officiel sur ${totalPts} points</p>
    </div>
  </div>

  <table class="exam-table" style="margin-bottom:18px">
    <thead>
      <tr>
        <th class="center">Partie I — QCM</th>
        <th class="center">Partie II — Vrai / Faux</th>
        <th class="center">Partie III — Cours</th>
        <th class="center">Partie IV — Cas pratique</th>
        <th class="center">Total général</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="center">${p1} points (1 pt / Q)</td>
        <td class="center">${p2} points (1 pt / prop.)</td>
        <td class="center">${p3} points (2 pts / Q)</td>
        <td class="center">${p4} points</td>
        <td class="center"><strong>${totalPts} points</strong></td>
      </tr>
    </tbody>
  </table>

  <!-- CORRIGÉ PARTIE I : QCM -->
  <div class="section-bar">
    <span>Corrigé de la Partie I — Questionnaire à Choix Multiple</span>
    <span class="sec-pts">${p1} points</span>
  </div>

  <table class="exam-table">
    <thead>
      <tr>
        <th class="center" style="width:40px">N°</th>
        <th class="center" style="width:52px">Choix</th>
        <th>Réponse exacte et justification SYSCOHADA</th>
        <th class="center" style="width:58px">Barème</th>
      </tr>
    </thead>
    <tbody>
      ${questionsPool.map((q, idx) => {
        const opts = q.o || q.options || [];
        const goodIdx = typeof q.a === "number" ? q.a : (typeof q.good === "number" ? q.good : 0);
        const goodText = opts[goodIdx] || "";
        return `
        <tr>
          <td class="center"><strong>Q${idx + 1}</strong></td>
          <td class="center"><span class="verdict vrai">${String.fromCharCode(65 + goodIdx)}</span></td>
          <td>
            <strong>${esc(goodText)}</strong>
            ${q.e ? `<div style="margin-top:3px;font-size:10pt;font-style:italic">Justification : ${esc(q.e)}</div>` : ""}
          </td>
          <td class="center">1 pt</td>
        </tr>`;
      }).join("")}
    </tbody>
  </table>

  <!-- CORRIGÉ PARTIE II : VRAI OU FAUX -->
  <div class="section-bar">
    <span>Corrigé de la Partie II — Affirmations Vrai ou Faux</span>
    <span class="sec-pts">${p2} points</span>
  </div>

  <table class="exam-table">
    <thead>
      <tr>
        <th class="center" style="width:40px">N°</th>
        <th class="center" style="width:66px">Verdict</th>
        <th>Explication et règle applicable</th>
        <th class="center" style="width:58px">Barème</th>
      </tr>
    </thead>
    <tbody>
      ${tfPool.map((tf, idx) => `
        <tr>
          <td class="center"><strong>${idx + 1}</strong></td>
          <td class="center"><span class="verdict ${tf.a === 0 ? "vrai" : "faux"}">${tf.a === 0 ? "VRAI" : "FAUX"}</span></td>
          <td>${esc(tf.e)}</td>
          <td class="center">1 pt</td>
        </tr>`).join("")}
    </tbody>
  </table>

  <!-- CORRIGÉ PARTIE III : QUESTIONS DE COURS -->
  <div class="section-bar">
    <span>Corrigé de la Partie III — Questions de Réflexion et Définitions</span>
    <span class="sec-pts">${p3} points</span>
  </div>

  ${directPool.map((dq, idx) => `
    <div class="ans-card">
      <div class="ans-head">Question ${idx + 1} (2 points) — ${esc(dq.q)}</div>
      <p class="ans-body">${esc(dq.r)}</p>
      ${dq.keywords && dq.keywords.length ? `<div class="ans-kw">Éléments clés attendus pour l'attribution des points : ${esc(dq.keywords.join(", "))}.</div>` : ""}
    </div>`).join("")}

  <!-- CORRIGÉ PARTIE IV : CAS PRATIQUE -->
  <div class="section-bar">
    <span>Corrigé de la Partie IV — Cas Pratique de Synthèse</span>
    <span class="sec-pts">${p4} points</span>
  </div>
  <div class="case-box">
    ${C.examCase.solution}
  </div>

  <div style="margin-top:22px;padding:10px 14px;border:1px dashed #d97706;border-radius:8px;background:#fffbeb;text-align:center;font-style:italic;color:#78350f;font-size:10.5pt;page-break-inside:avoid">
    <strong>Bravo pour votre entraînement !</strong> — Comparez soigneusement chaque écriture et poursuivez vos révisions sur Compta Guide.
  </div>
  <div class="exam-footer">
    <strong>Compta Guide · Corrigé Officiel</strong>
    <span>Fin du corrigé — Barème total : ${totalPts} points</span>
    <span>compta-guide.vercel.app</span>
  </div>
</body>
</html>`;

    printDocument("Corrigé Officiel", correctionHtml, "Corrigé officiel généré avec succès !");
  }

  /* ============================================================
     TABLEAU DE BORD, GAMIFICATION & PROGRESSION
     ============================================================ */
  function viewDashboard() {
    checkBadges(true);
    const user = (window.AUTH && window.AUTH.getUser()) || null;
    const displayName = (user && (user.fullName || user.email)) || "Étudiant";
    const isPremium = !!(user && user.plan === "premium");
    const notesCount = state.notes ? Object.keys(state.notes).length : 0;
    const unlockedCount = state.badges ? state.badges.size : 0;
    const totalBadges = (C.badges || []).length;
    const streakDays = (state.streak && state.streak.count) || 0;
    const readCount = state.read ? state.read.size : 0;
    const totalChapters = C.chapters.length;
    const bestPct = (state.best && state.best.pct) || 0;

    app.innerHTML = `
      <div class="wrap">
        <div class="page-head fade-in">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:16px">
            <div>
              <span class="eyebrow">Espace Personnel · ${esc(C.short)}</span>
              <h1>Bonjour, ${esc(displayName)}</h1>
              <p>Tableau de bord de <strong>${esc(C.title)}</strong> : votre progression est synchronisée sur votre compte personnel.</p>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              ${readCount >= totalChapters && bestPct >= 80 ? `
                <button class="btn btn-primary" id="btn-certif-download" type="button" title="Télécharger mon certificat officiel" style="background:#047857;border-color:#047857">
                  <svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
                  Mon Certificat de Réussite (PDF)
                </button>` : ''}
              <button class="btn btn-primary" id="btn-exam-download" type="button" title="Générer le sujet d'épreuve PDF">
                <svg class="ic" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                Générer l'épreuve (Sujet PDF)
              </button>
              <button class="btn btn-outline" id="btn-correction-download" type="button" title="Générer le corrigé officiel PDF" style="background:var(--surface);border-color:var(--ok);color:var(--ok)">
                <svg class="ic" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                Générer le corrigé (PDF)
              </button>
              <button class="btn btn-outline" id="btn-exam-bundle" type="button" title="Générer le sujet et son corrigé officiel PDF" style="background:var(--surface);border-color:var(--gold);color:var(--gold)">
                <svg class="ic" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><polyline points="9 15 11 17 15 13"/></svg>
                Sujet + Corrigé (PDF)
              </button>
              <button class="btn btn-outline" id="btn-new-exam" type="button" title="Tirer un nouveau sujet aléatoire">
                <svg class="ic" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                Nouveau tirage
              </button>
            </div>
          </div>
        </div>
        <div id="pdfPaywallBox" class="panel fade-in" style="margin-bottom:24px;border:1.5px solid var(--brand)" hidden></div>

        <!-- Carte Profil Étudiant & Synchronisation Cloud -->
        ${user ? `
        <div class="panel fade-in" style="margin-bottom:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px">
          <div style="display:flex;align-items:center;gap:14px;min-width:0">
            <div style="width:48px;height:48px;border-radius:14px;background:var(--brand-grad);color:#fff;display:grid;place-items:center;font-family:var(--serif);font-size:20px;font-weight:700;flex-shrink:0">
              ${esc(displayName.charAt(0).toUpperCase())}
            </div>
            <div style="min-width:0">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="font-size:16px;color:var(--fg)">${esc(displayName)}</strong>
                <span class="pill ${isPremium ? 'ok' : 'brand'}" style="font-size:11px;font-weight:700">${isPremium ? 'Accès Premium' : 'Compte Gratuit'}</span>
                <span class="pill" style="font-size:11px;background:var(--ok-soft);color:var(--ok)">Cloud synchronisé</span>
              </div>
              <small style="color:var(--muted);display:block;margin-top:2px;overflow:hidden;text-overflow:ellipsis">${esc(user.email)} · ${notesCount} note${notesCount > 1 ? 's' : ''} personnelle${notesCount > 1 ? 's' : ''} sur ce niveau</small>
            </div>
          </div>
          <form id="formProfileName" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <input class="input" id="profileNameInput" type="text" value="${esc(user.fullName || "")}" placeholder="Nom & Prénom(s)" style="height:38px;width:min(100%, 220px);flex:1;min-width:150px;font-size:13.5px" data-clarity-mask="true">
            <button class="btn btn-outline btn-sm" id="btnSaveProfile" type="submit">Enregistrer le nom</button>
          </form>
        </div>` : ''}

        <!-- Carte Compte Étudiant & Synchronisation Cloud API Laravel -->
        <div class="panel fade-in" id="laravelStudentCloudBox" style="margin-bottom:24px"></div>

        <!-- Mode Révision guidée : 3 chapitres prioritaires (10 min) -->
        ${(() => {
          const wrongCounts = {};
          (state.wrongs || []).forEach((w) => {
            if (w && w.ch) wrongCounts[w.ch] = (wrongCounts[w.ch] || 0) + 1;
          });
          const ranked = C.chapters.map((ch, idx) => ({
            ch,
            idx,
            errors: wrongCounts[ch.id] || 0,
            unread: !state.read.has(ch.id)
          })).sort((a, b) => (b.errors - a.errors) || (Number(b.unread) - Number(a.unread)) || (a.idx - b.idx)).slice(0, 3);
          return `
          <div class="panel fade-in" style="margin-bottom:24px;border-left:4px solid var(--brand)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px">
              <div>
                <span class="eyebrow">Révision guidée · Séance 10 min</span>
                <h2 style="margin:4px 0 0;font-size:18px">Vos 3 chapitres prioritaires à consolider</h2>
              </div>
              <a class="btn btn-primary btn-sm" href="#/quiz">Lancer une séance ciblée (10 min)</a>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:10px">
              ${ranked.map((r) => `
                <a href="#/cours/${esc(r.ch.id)}" style="padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2);text-decoration:none;display:block">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
                    <span class="eyebrow">Chapitre ${r.idx + 1}</span>
                    <span class="pill ${r.errors > 0 ? "ko" : ""}" style="font-size:11px">${r.errors > 0 ? r.errors + " erreur(s)" : (r.unread ? "Non lu" : "À réviser")}</span>
                  </div>
                  <strong style="font-size:14px;color:var(--fg)">${esc(r.ch.title)}</strong>
                </a>`).join("")}
            </div>
          </div>`;
        })()}

        <!-- Reprendre là où je m'étais arrêté -->
        ${(() => {
          const lastId = store.get("last", "");
          const idx = chapterIndex(lastId);
          const resumeCh = idx >= 0 ? C.chapters[idx] : C.chapters[0];
          const resumeNum = (idx >= 0 ? idx : 0) + 1;
          const isStarted = idx >= 0;
          return resumeCh ? `
        <div class="resume-card fade-in">
          <div class="resume-card-info">
            <span class="eyebrow">${isStarted ? "Reprendre votre lecture" : "Commencer le programme"} · ${esc(C.short)}</span>
            <strong>Chapitre ${resumeNum} : ${esc(resumeCh.title)}</strong>
            <small>${resumeCh.minutes} min de lecture · ${state.read.has(resumeCh.id) ? "Déjà lu (révision)" : "En cours d'étude"}</small>
          </div>
          <a class="btn btn-primary" href="#/cours/${resumeCh.id}">
            ${isStarted ? "Reprendre le chapitre" : "Démarrer le chapitre 1"}
          </a>
        </div>` : "";
        })()}

        <!-- Vue globale des 3 années de l'utilisateur -->
        <div class="panel fade-in" style="margin-bottom:24px">
          <h2 style="margin:0 0 12px 0;font-size:18px">Votre parcours sur les 3 années</h2>
          <div class="level-cards-grid" style="margin-top:0">
            ${LEVEL_ORDER.map((lvlId) => {
              const lvl = LEVELS_MAP[lvlId];
              const st = getLevelStats(lvlId);
              const isCur = lvlId === currentLevelId;
              const masteryLabel = st.pct >= 100 ? "Maîtrisé" : st.pct >= 50 ? "Avancé" : st.pct > 0 ? "En cours" : "Non commencé";
              const masteryCls = st.pct >= 100 ? "is-done" : st.pct > 0 ? "is-active" : "";
              return `
                <button class="level-card ${isCur ? "active" : ""}" type="button" data-dash-level="${lvlId}">
                  <div class="level-card-top">
                    <span class="pill ${isCur ? "brand" : ""}">${esc(lvl.short)}</span>
                    <span style="font-size:12px;font-weight:600;color:var(--muted)">${st.read}/${st.total} ch. · Quiz ${st.best ? st.best.pct + " %" : "—"}</span>
                  </div>
                  <strong style="font-size:15px;color:var(--fg)">${esc(lvl.title)}</strong>
                  <div class="level-card-bar"><i style="width:${st.pct}%"></i></div>
                  <div class="level-mastery ${masteryCls}">
                    <b>${masteryLabel}</b>
                    <span>${st.pct} % du programme</span>
                  </div>
                </button>`;
            }).join("")}
          </div>
        </div>

        <!-- 4 KPI cartes -->
        <div class="stats-grid fade-in" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:16px;margin-bottom:28px">
          <div class="panel stat-card" style="text-align:center;padding:20px">
            <div style="display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:14px;background:var(--brand-soft);color:var(--brand);margin-bottom:8px">
              ${icon("clock", "ic-md")}
            </div>
            <div style="font-size:26px;font-weight:700;margin-bottom:2px;color:var(--fg)">${streakDays} j</div>
            <strong style="display:block;font-size:14px;color:var(--fg)">Jours consécutifs</strong>
            <small style="color:var(--muted)">Régularité d'étude</small>
          </div>
          <div class="panel stat-card" style="text-align:center;padding:20px">
            <div style="display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:14px;background:var(--gold-soft);color:var(--gold);margin-bottom:8px">
              ${icon("target", "ic-md")}
            </div>
            <div style="font-size:26px;font-weight:700;margin-bottom:2px;color:var(--fg)">${unlockedCount} / ${totalBadges}</div>
            <strong style="display:block;font-size:14px;color:var(--fg)">Trophées débloqués</strong>
            <small style="color:var(--muted)">Succès d'apprentissage</small>
          </div>
          <div class="panel stat-card" style="text-align:center;padding:20px">
            <div style="display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:14px;background:var(--ok-soft);color:var(--ok);margin-bottom:8px">
              ${icon("book", "ic-md")}
            </div>
            <div style="font-size:26px;font-weight:700;margin-bottom:2px;color:var(--fg)">${readCount} / ${totalChapters}</div>
            <strong style="display:block;font-size:14px;color:var(--fg)">Chapitres étudiés</strong>
            <small style="color:var(--muted)">${Math.round((readCount/totalChapters)*100)}% du programme</small>
          </div>
          <div class="panel stat-card" style="text-align:center;padding:20px">
            <div style="display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:14px;background:var(--brand-soft);color:var(--brand);margin-bottom:8px">
              ${icon("calc", "ic-md")}
            </div>
            <div style="font-size:26px;font-weight:700;margin-bottom:2px;color:var(--fg)">${bestPct}%</div>
            <strong style="display:block;font-size:14px;color:var(--fg)">Meilleur score Quiz</strong>
            <small style="color:var(--muted)">${state.attempts} tentative${state.attempts > 1 ? "s" : ""}</small>
          </div>
        </div>

        <!-- Section Trophées / Badges -->
        <div class="panel fade-in" style="margin-bottom:28px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:8px">
            <div>
              <h2 style="margin:0;font-size:20px">Trophées & Distinctions</h2>
              <p class="sub" style="margin:4px 0 0 0">Accomplissez les défis pour débloquer toutes les distinctions.</p>
            </div>
            <span style="font-weight:700;color:var(--brand)">${unlockedCount} validé${unlockedCount > 1 ? "s" : ""}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:16px">
            ${(C.badges || []).map(b => {
              const isUnlocked = state.badges ? state.badges.has(b.id) : false;
              return `
                <div class="panel badge-card" style="padding:16px;background:${isUnlocked ? 'var(--bg-subtle)' : 'var(--card-bg)'};border:1px solid ${isUnlocked ? 'var(--brand)' : 'var(--border)'};opacity:${isUnlocked ? '1' : '0.65'};display:flex;align-items:center;gap:14px;border-radius:12px">
                  <div style="width:40px;height:40px;border-radius:10px;background:${isUnlocked ? 'var(--brand-soft)' : 'var(--surface-2)'};color:${isUnlocked ? 'var(--brand)' : 'var(--muted)'};display:grid;place-items:center;flex-shrink:0">
                    ${icon(b.icon || "target", "ic-sm")}
                  </div>
                  <div style="flex:1">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <strong style="color:var(--fg);font-size:15px">${esc(b.title)}</strong>
                      ${isUnlocked ? '<span class="pill ok" style="font-size:11px;font-weight:700">Obtenu</span>' : '<span class="pill" style="font-size:11px;color:var(--muted)">Verrouillé</span>'}
                    </div>
                    <p style="margin:4px 0 0 0;font-size:13px;color:var(--muted);line-height:1.4">${esc(b.desc)}</p>
                  </div>
                </div>`;
            }).join("")}
          </div>
        </div>

        <!-- Compétences par chapitre -->
        <div class="panel fade-in" style="margin-bottom:28px">
          <h2 style="margin:0 0 8px 0;font-size:20px">Maîtrise du programme par chapitre</h2>
          <p class="sub" style="margin-bottom:20px">Suivi de vos lectures et des validations de vos connaissances.</p>
          <div style="display:flex;flex-direction:column;gap:12px">
            ${C.chapters.map((ch, idx) => {
              const isRead = state.read ? state.read.has(ch.id) : false;
              const pct = isRead ? 100 : 0;
              return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:4px">
                    <span><strong>Ch. ${idx + 1} :</strong> ${esc(ch.title)}</span>
                    <span style="font-weight:600;color:${isRead ? 'var(--ok)' : 'var(--muted)'}">${isRead ? 'Lu & validé (100%)' : 'À étudier (0%)'}</span>
                  </div>
                  <div style="height:8px;background:var(--bg-subtle);border-radius:4px;overflow:hidden">
                    <div style="width:${pct}%;height:100%;background:${isRead ? 'var(--brand)' : 'transparent'};transition:width 0.4s ease"></div>
                  </div>
                </div>`;
            }).join("")}
          </div>
        </div>

        <!-- Planificateur de révisions (Compte à rebours avant examen) -->
        <div class="panel fade-in" style="margin-bottom:28px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px">
            <div>
              <h2 style="margin:0;font-size:20px">Planificateur de Révisions (Compte à rebours)</h2>
              <p class="sub" style="margin:4px 0 0 0">Indiquez la date de votre prochain examen pour générer un planning quotidien automatique.</p>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <input class="input" id="exam-target-date" type="date" value="${esc(state.examDate || "")}" style="width:auto">
              <button class="btn btn-outline btn-sm" id="btn-clear-plan" type="button">Effacer</button>
            </div>
          </div>
          <div id="revision-plan-out"></div>
        </div>

        <!-- Historique des examens blancs en ligne -->
        <div class="panel fade-in" style="margin-bottom:28px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <div>
              <h2 style="margin:0;font-size:20px">Historique des Examens Blancs en Ligne</h2>
              <p class="sub" style="margin:4px 0 0 0">Suivez l'évolution de vos notes sur 20 pour ce niveau.</p>
            </div>
            <a class="btn btn-outline btn-sm" href="#/quiz">Composer en ligne (/20)</a>
          </div>
          ${(state.examHistory && state.examHistory.length) ? `
            <div style="overflow-x:auto">
              <table class="journal-table">
                <thead><tr><th>Date</th><th>Durée</th><th style="text-align:right">Note / 20</th><th>Mention</th></tr></thead>
                <tbody>
                  ${state.examHistory.map(h => `
                    <tr>
                      <td>${esc(h.date)}</td>
                      <td>${esc(String(h.durationMin || 30))} min</td>
                      <td class="num" style="font-weight:700;color:${h.score >= 10 ? 'var(--ok)' : 'var(--bad)'}">${h.score} / ${h.total || 20}</td>
                      <td><span class="pill ${h.score >= 10 ? 'ok' : ''}" style="font-size:11px">${esc(h.mention || '')}</span></td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>` : `<p style="color:var(--muted);font-size:14px;margin:0">Aucune épreuve en ligne terminée pour ce niveau. Rendez-vous dans Quiz -> Composer en ligne (/20).</p>`}
        </div>

        <!-- Pass Examen Mobile Money (FedaPay / KKiaPay) -->
        <div id="laravelPassExamenBox" class="panel fade-in" style="margin-bottom:28px" hidden></div>

        <!-- Données & Sauvegarde -->
        <div class="panel fade-in" style="margin-bottom:28px">
          <h2 style="margin:0 0 8px 0;font-size:20px">Sauvegarde & Synchronisation de vos révisions</h2>
          <p class="sub" style="margin-bottom:16px">Exportez votre progression sous forme de fichier JSON ou importez-la sur votre téléphone ou PC.</p>
          <div style="display:flex;gap:12px;flex-wrap:wrap">
            <button class="btn btn-outline" id="btn-export-json" type="button">
              <svg class="ic" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Exporter ma progression (.json)
            </button>
            <label class="btn btn-outline" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px">
              <svg class="ic" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Importer un fichier de sauvegarde
              <input type="file" id="file-import-json" accept=".json" style="display:none">
            </label>
            <button class="btn btn-outline" id="btn-reset-data" style="color:var(--bad);border-color:rgba(239, 68, 68, 0.4)" type="button">
              Réinitialiser ma progression
            </button>
          </div>
        </div>
      </div>`;

    // Compte étudiant unifié & Synchronisation Cloud sur Laravel /api/v1
    const renderStudentCloudBox = () => {
      const box = $("#laravelStudentCloudBox");
      if (!box) return;
      if (!window.PUBLIC_API || !window.PUBLIC_API.isEnabled() || !window.PUBLIC_API.student) {
        box.hidden = true;
        return;
      }
      const stApi = window.PUBLIC_API.student;
      const sUser = stApi.getUser();
      const serializeCurrentState = () => ({
        read: Array.from(state.read || []),
        best: state.best || null,
        attempts: state.attempts || 0,
        wrongs: state.wrongs || [],
        exDone: Array.from(state.exDone || []),
        badges: Array.from(state.badges || []),
        streak: state.streak || null,
        notes: state.notes || {},
        examHistory: state.examHistory || [],
        examDate: state.examDate || ""
      });

      if (stApi.isLoggedIn() && sUser) {
        box.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px">
            <div>
              <span class="eyebrow">Compte Étudiant · Synchro Cloud API</span>
              <div style="margin-top:4px"><strong style="font-size:16px">${esc(sUser.name || sUser.email)}</strong> <span class="pill" style="font-size:11px;background:var(--ok-soft);color:var(--ok)">Connecté</span></div>
              <small style="color:var(--muted)">${esc(sUser.email)} · Retrouvez votre progression entre téléphone et PC.</small>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-primary btn-sm" id="btnCloudPush" type="button">Sauvegarder dans le cloud</button>
              <button class="btn btn-outline btn-sm" id="btnCloudPull" type="button">Restaurer depuis le cloud</button>
              <button class="btn btn-ghost btn-sm" id="btnCloudLogout" type="button">Déconnexion</button>
            </div>
          </div>`;

        $("#btnCloudPush", box).addEventListener("click", async () => {
          const r = await stApi.saveProgress(currentLevelId, serializeCurrentState());
          toast(r.ok ? "Progression sauvegardée dans le cloud !" : (r.message || "Échec de sauvegarde."));
        });
        $("#btnCloudPull", box).addEventListener("click", async () => {
          const r = await stApi.fetchProgress();
          if (!r.ok || !r.data || !r.data[currentLevelId] || !r.data[currentLevelId].payload) {
            toast("Aucune sauvegarde cloud trouvée pour ce niveau.");
            return;
          }
          const p = r.data[currentLevelId].payload;
          if (Array.isArray(p.read)) { state.read = new Set(p.read); store.set("read", p.read); }
          if (Array.isArray(p.exDone)) { state.exDone = new Set(p.exDone); store.set("exDone", p.exDone); }
          if (Array.isArray(p.badges)) { state.badges = new Set(p.badges); store.set("badges", p.badges); }
          if (p.best) { state.best = p.best; store.set("best", p.best); }
          if (typeof p.attempts === "number") { state.attempts = p.attempts; store.set("attempts", p.attempts); }
          if (Array.isArray(p.wrongs)) { state.wrongs = p.wrongs; store.set("wrongs", p.wrongs); }
          if (p.notes && typeof p.notes === "object") { state.notes = p.notes; store.set("notes", p.notes); }
          if (Array.isArray(p.examHistory)) { state.examHistory = p.examHistory; store.set("examHistory", p.examHistory); }
          if (typeof p.examDate === "string") { state.examDate = p.examDate; store.set("examDate", p.examDate); }
          toast("Progression restaurée depuis le cloud !");
          render();
        });
        $("#btnCloudLogout", box).addEventListener("click", async () => {
          await stApi.logout();
          syncStudentAccountBar();
          toast("Session étudiant déconnectée.");
          renderStudentCloudBox();
          renderPassExamenBox();
        });
      } else {
        box.innerHTML = `
          <div>
            <span class="eyebrow">Compte Étudiant · Synchronisation Cloud (Optionnel)</span>
            <h2 style="margin:4px 0 6px;font-size:17px">Sauvegardez votre progression entre téléphone et PC</h2>
            <p style="font-size:13.5px;color:var(--muted);margin-bottom:12px">Sans compte, votre progression reste locale sur cet appareil. Connectez-vous pour la synchroniser dans le cloud.</p>
            <div style="display:flex;gap:8px;margin-bottom:10px">
              <button class="btn btn-primary btn-sm" id="stTabLogin" type="button">Connexion</button>
              <button class="btn btn-outline btn-sm" id="stTabReg" type="button">Créer un compte</button>
            </div>
            <form id="stAuthForm" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(170px, 1fr));gap:8px;align-items:center">
              <input class="input" id="stName" type="text" placeholder="Votre nom" aria-label="Votre nom" hidden />
              <input class="input" id="stEmail" type="email" required placeholder="Votre e-mail" aria-label="Votre e-mail" />
              <div class="pwd-wrap">
                <input class="input" id="stPass" type="password" required minlength="8" placeholder="Mot de passe (8+ car.)" aria-label="Mot de passe" />
                <button class="pwd-toggle" type="button" data-toggle-pwd="stPass" aria-label="Afficher le mot de passe" aria-pressed="false" title="Afficher / masquer"></button>
              </div>
              <button class="btn btn-primary btn-sm" id="stSubmit" type="submit">Se connecter</button>
            </form>
            <div id="stAuthErr" role="alert" style="color:var(--bad);font-size:13px;margin-top:8px" hidden></div>
          </div>`;

        let mode = "login";
        const nameInp = $("#stName", box);
        const submitBtn = $("#stSubmit", box);
        const errEl = $("#stAuthErr", box);
        $("#stTabLogin", box).addEventListener("click", () => {
          mode = "login"; nameInp.hidden = true; nameInp.required = false;
          submitBtn.textContent = "Se connecter";
          $("#stTabLogin", box).className = "btn btn-primary btn-sm";
          $("#stTabReg", box).className = "btn btn-outline btn-sm";
        });
        $("#stTabReg", box).addEventListener("click", () => {
          mode = "register"; nameInp.hidden = false; nameInp.required = true;
          submitBtn.textContent = "Créer mon compte";
          $("#stTabReg", box).className = "btn btn-primary btn-sm";
          $("#stTabLogin", box).className = "btn btn-outline btn-sm";
        });
        $("#stAuthForm", box).addEventListener("submit", async (e) => {
          e.preventDefault();
          errEl.hidden = true;
          submitBtn.disabled = true;
          const email = $("#stEmail", box).value.trim();
          const password = $("#stPass", box).value;
          const name = nameInp.value.trim();
          const r = mode === "register"
            ? await stApi.register({ name, email, password })
            : await stApi.login({ email, password });
          submitBtn.disabled = false;
          if (!r.ok) {
            errEl.textContent = r.message || "Identifiants invalides.";
            errEl.hidden = false;
            return;
          }
          toast(mode === "register" ? "Compte créé et connecté !" : "Connecté au cloud !");
          syncStudentAccountBar();
          renderStudentCloudBox();
          renderPassExamenBox();
        });
      }
    };

    // Pass Examen Mobile Money (FedaPay / KKiaPay)
    const renderPassExamenBox = async () => {
      const box = $("#laravelPassExamenBox");
      if (!box) return;
      if (!window.PUBLIC_API || !window.PUBLIC_API.isEnabled() || !window.PUBLIC_API.fetchPlans) {
        box.hidden = true;
        return;
      }
      const plansRes = await window.PUBLIC_API.fetchPlans();
      const allPlans = plansRes.ok && Array.isArray(plansRes.data) ? plansRes.data : [];
      const plans = allPlans.filter(p => Number(p.duration_days) > 0);
      if (!plans.length) {
        box.hidden = true;
        return;
      }

      const stApi = window.PUBLIC_API.student;
      const loggedIn = stApi && stApi.isLoggedIn();

      // Vérification silencieuse automatique au retour de SasPay (zéro bannière, zéro attente admin)
      if (loggedIn && stApi.verifyPayment) {
        try {
          const rawPending = localStorage.getItem("cg-pending-saspay");
          if (rawPending) {
            const pend = JSON.parse(rawPending);
            if (pend && pend.paymentId) {
              const vr = await stApi.verifyPayment(pend.paymentId);
              if (vr.ok && vr.data && vr.data.approved) {
                localStorage.removeItem("cg-pending-saspay");
                if (pend.type === "pass") {
                  toast("Paiement confirmé ! Votre Pass Examen est activé automatiquement.");
                } else if (pend.type === "pdf" && pend.offerCode) {
                  toast("Paiement confirmé ! Votre épreuve PDF est prête.");
                  setTimeout(() => {
                    const btnMap = { pdf_sujet: "#btn-exam-download", pdf_corrige: "#btn-correction-download", pdf_complet: "#btn-exam-bundle" };
                    const targetBtn = $(btnMap[pend.offerCode]);
                    if (targetBtn) targetBtn.click();
                  }, 350);
                }
              } else if (vr.ok && vr.data && vr.data.status === "failed") {
                localStorage.removeItem("cg-pending-saspay");
                toast("Le paiement Mobile Money n'a pas abouti.");
              }
            }
          }
        } catch (e) {}
      }

      let payState = { plan: "free", premium_until: null, payments: [] };
      if (loggedIn && stApi.fetchMyPayments) {
        const myRes = await stApi.fetchMyPayments();
        if (myRes.ok && myRes.data) payState = myRes.data;
      }

      const isPremium = payState.plan === "premium" && payState.premium_until && new Date(payState.premium_until).getTime() > Date.now();
      const expiryTxt = isPremium ? new Date(payState.premium_until).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }) : "";

      let selectedProvider = "saspay";
      try {
        if (localStorage.getItem("cg-pay-provider") === "sebpay") selectedProvider = "sebpay";
      } catch (_) {}

      box.hidden = false;
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:16px">
          <div>
            <span class="eyebrow">Mobile Money · MTN MoMo & Moov Money</span>
            <h2 style="margin:4px 0 4px;font-size:20px">Pass Révision Examen &amp; Tarifs PDF</h2>
            <p class="sub" style="margin:0">Tous les cours restent gratuits. Génération d'épreuve PDF à l'unité : <strong>50 F CFA</strong> (Sujet), <strong>50 F CFA</strong> (Corrigé), <strong>100 F CFA</strong> (Sujet + Corrigé) — ou illimité avec un Pass.</p>
          </div>
          <span class="pill ${isPremium ? "ok" : ""}" style="font-weight:700">
            ${isPremium ? `Pass actif jusqu'au ${esc(expiryTxt)}` : (loggedIn ? "Compte Gratuit" : "Connexion requise pour activer")}
          </span>
        </div>

        <div class="pricing-grid">
          ${plans.map(p => {
            const isFeatured = p.code === "semester_pass_120d";
            const perMonth = isFeatured ? "750 F / mois · Économisez 1 000 F" : "33 F / jour · Idéal période d'examens";
            return `
            <div class="pricing-card ${isFeatured ? "pricing-card-featured" : ""}">
              <div>
                <div class="pricing-head">
                  <span class="pricing-badge ${isFeatured ? "pricing-badge-gold" : ""}">${isFeatured ? "Meilleur choix · −25 %" : "Flexible · 30 jours"}</span>
                  <h3>${esc(p.name)}</h3>
                </div>
                <div class="pricing-price-row">
                  <span class="pricing-amount">${Number(p.amount_xof || 0).toLocaleString("fr-FR")}</span>
                  <span class="pricing-curr">F CFA</span>
                  ${isFeatured ? `<span class="pricing-strike">4 000 F</span>` : ""}
                </div>
                <div class="pricing-sub">${esc(perMonth)}</div>
                <ul class="pricing-features">
                  ${(p.features || []).map(f => `<li><span class="pricing-check" aria-hidden="true">✓</span><span>${esc(f)}</span></li>`).join("")}
                </ul>
              </div>
              <button class="btn ${isFeatured ? "btn-hero-gold btn-sheen" : "btn-primary"} mm-checkout-btn" type="button" data-plan="${esc(p.code)}" style="width:100%">
                ${isFeatured ? "Activer le Pass Semestre (3 000 F CFA)" : "Activer le Pass 30 jours (1 000 F CFA)"}
              </button>
            </div>`;
          }).join("")}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px">
          <span style="font-size:13px;font-weight:600;color:var(--muted)">Passerelle Mobile Money :</span>
          <div style="display:inline-flex;gap:6px" role="radiogroup" aria-label="Choisir la passerelle de paiement">
            <button type="button" class="btn btn-sm ${selectedProvider === "saspay" ? "btn-primary" : "btn-outline"} mm-prov-pick" data-provider="saspay">SasPay</button>
            <button type="button" class="btn btn-sm ${selectedProvider === "sebpay" ? "btn-primary" : "btn-outline"} mm-prov-pick" data-provider="sebpay">SebPay</button>
          </div>
        </div>

        <div class="pricing-trust">
          <span>Paiement sécurisé MTN MoMo, Moov &amp; Celtiis (SasPay / SebPay)</span>
          <span>Activation 100 % automatique</span>
          <span>Sans renouvellement caché</span>
        </div>

        <div id="mmCheckoutResult" style="margin-top:14px" hidden></div>

        ${(payState.payments && payState.payments.length) ? `
          <div style="margin-top:18px;overflow-x:auto">
            <strong style="display:block;font-size:14px;margin-bottom:8px;color:var(--fg)">Vos transactions récentes</strong>
            <table class="journal-table">
              <thead><tr><th>Référence</th><th>Offre</th><th>Passerelle</th><th style="text-align:right">Montant</th><th>Statut</th></tr></thead>
              <tbody>
                ${payState.payments.slice(0, 5).map(tx => `
                  <tr>
                    <td><code>${esc(tx.transaction_ref)}</code></td>
                    <td>${esc(tx.plan_code)}</td>
                    <td>${esc(tx.provider)}</td>
                    <td class="num">${Number(tx.amount_xof || 0).toLocaleString("fr-FR")} F CFA</td>
                    <td><span class="pill ${tx.status === "approved" ? "ok" : ""}" style="font-size:11px">${esc(tx.status)}</span></td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>` : ""}
      `;

      $$(".mm-prov-pick", box).forEach(pBtn => {
        pBtn.addEventListener("click", () => {
          selectedProvider = pBtn.dataset.provider === "sebpay" ? "sebpay" : "saspay";
          try { localStorage.setItem("cg-pay-provider", selectedProvider); } catch (_) {}
          renderPassExamenBox();
        });
      });

      $$(".mm-checkout-btn", box).forEach(btn => {
        btn.addEventListener("click", async () => {
          if (!loggedIn) {
            toast("Connectez-vous ou créez votre compte étudiant ci-dessus pour activer un Pass.");
            const cloudBox = $("#laravelStudentCloudBox");
            if (cloudBox) cloudBox.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
          }
          const planCode = btn.getAttribute("data-plan");
          const origLabel = btn.textContent;
          const provLabel = selectedProvider === "sebpay" ? "SebPay" : "SasPay";
          btn.disabled = true;
          btn.textContent = `Redirection vers ${provLabel}...`;
          const r = await stApi.checkout({ planCode, provider: selectedProvider });
          if (!r.ok || !r.data) {
            btn.disabled = false;
            btn.textContent = origLabel;
            if (r.status === 401) {
              toast("Votre session a expiré. Veuillez vous reconnecter ci-dessus.");
              syncStudentAccountBar();
              renderStudentCloudBox();
              renderPassExamenBox();
              const cloudBox = $("#laravelStudentCloudBox");
              if (cloudBox) cloudBox.scrollIntoView({ behavior: "smooth", block: "center" });
              return;
            }
            toast(r.message || "Impossible d'initialiser le paiement.");
            return;
          }
          if (r.data.checkout_url) {
            try {
              localStorage.setItem("cg-pending-saspay", JSON.stringify({
                paymentId: r.data.payment_id,
                type: "pass",
                planCode,
                provider: selectedProvider,
                ts: Date.now()
              }));
            } catch (e) {}
            window.location.href = r.data.checkout_url;
            return;
          }
          btn.disabled = false;
          btn.textContent = origLabel;
          toast(r.data.provider_notice || `Lien de paiement ${provLabel} indisponible pour le moment.`);
        });
      });
    };

    renderStudentCloudBox();
    renderPassExamenBox();

    // Planificateur de révisions (Compte à rebours)
    const renderRevisionPlan = () => {
      const out = $("#revision-plan-out");
      if (!out) return;
      if (!state.examDate) {
        out.innerHTML = `<p style="color:var(--muted);font-size:14px;margin:0">Choisissez une date d'examen ci-dessus pour obtenir votre programme jour par jour.</p>`;
        return;
      }
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const target = new Date(state.examDate + "T00:00:00");
      const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
      if (!isFinite(diffDays) || diffDays < 0) {
        out.innerHTML = `<p style="color:var(--bad);font-size:14px;margin:0">La date choisie est déjà passée. Sélectionnez une date future.</p>`;
        return;
      }
      const unread = C.chapters.filter(c => !state.read.has(c.id));
      const todoEx = (C.exercises || []).filter(e => !state.exDone.has(e.id));
      const tasks = [
        ...unread.map(c => ({ label: `Étudier le chapitre : ${c.title}`, href: `#/cours/${c.id}`, tag: "Cours" })),
        ...todoEx.map(e => ({ label: `Résoudre l'exercice : ${e.title}`, href: `#/exercices/${e.id}`, tag: "Exercice" })),
        { label: "Composer un examen blanc en ligne (/20)", href: "#/quiz", tag: "Examen" },
        { label: "Relire l'Antisèche officielle A4 et les pièges", href: "#/fiches", tag: "Synthèse" }
      ];
      const days = Math.max(1, Math.min(diffDays || 1, tasks.length));
      const perDay = Math.ceil(tasks.length / days);
      const schedule = [];
      for (let d = 0; d < days; d++) {
        const chunk = tasks.slice(d * perDay, (d + 1) * perDay);
        if (!chunk.length) break;
        const dt = new Date(today.getTime() + d * 86400000);
        schedule.push({ dayLabel: dt.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }), chunk });
      }
      out.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap">
          <span class="pill brand" style="font-size:14px;font-weight:700;padding:6px 14px">${diffDays === 0 ? "Jour J !" : "J − " + diffDays + " jour" + (diffDays > 1 ? "s" : "")}</span>
          <span style="font-size:14px;color:var(--muted)">${unread.length} chapitre${unread.length > 1 ? "s" : ""} restant${unread.length > 1 ? "s" : ""} · ${todoEx.length} exercice${todoEx.length > 1 ? "s" : ""} à valider</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(240px, 1fr));gap:10px">
          ${schedule.slice(0, 12).map((s, idx) => `
            <div style="padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2)">
              <strong style="font-size:13px;color:var(--brand);display:block;margin-bottom:6px">Jour ${idx + 1} — ${esc(s.dayLabel)}</strong>
              <ul style="margin:0;padding-left:16px;font-size:13px;line-height:1.5">
                ${s.chunk.map(t => `<li><a href="${t.href}" style="color:var(--fg);text-decoration:underline">${esc(t.label)}</a></li>`).join("")}
              </ul>
            </div>`).join("")}
        </div>`;
    };
    renderRevisionPlan();
    const dateInput = $("#exam-target-date");
    if (dateInput) dateInput.addEventListener("change", (e) => { state.examDate = e.target.value; saveExamDate(); renderRevisionPlan(); });
    const btnClearPlan = $("#btn-clear-plan");
    if (btnClearPlan) btnClearPlan.addEventListener("click", () => { state.examDate = ""; saveExamDate(); if (dateInput) dateInput.value = ""; renderRevisionPlan(); });

    // Gestion Export JSON
    $("#btn-export-json").addEventListener("click", () => {
      const exportable = {
        level: currentLevelId,
        read: Array.from(state.read),
        best: state.best,
        attempts: state.attempts,
        wrongs: state.wrongs,
        exDone: Array.from(state.exDone),
        badges: Array.from(state.badges),
        streak: state.streak,
        cardReviews: state.cardReviews,
        notes: state.notes || {},
        examHistory: state.examHistory || []
      };
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportable, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `compta_revision_backup_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      toast("Progression exportée avec succès !");
    });

    // Gestion Import JSON avec sanitisation et validation de schéma stricte
    $("#file-import-json").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      // Protection taille maximale de fichier (max 1 Mo)
      if (file.size > 1024 * 1024) {
        alert("Fichier trop volumineux. La taille maximale autorisée est de 1 Mo.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const imported = JSON.parse(evt.target.result);
          if (!imported || typeof imported !== "object" || Array.isArray(imported)) {
            throw new Error("Format de fichier JSON invalide.");
          }

          // Validation stricte de chaque champ
          if (Array.isArray(imported.read)) {
            const validChIds = new Set(C.chapters.map(c => c.id));
            state.read = new Set(imported.read.filter(id => typeof id === "string" && validChIds.has(id)));
          }
          if (Array.isArray(imported.exDone)) {
            state.exDone = new Set(imported.exDone.filter(id => typeof id === "string" && id.length <= 64));
          }
          if (Array.isArray(imported.badges)) {
            const validBadgeIds = new Set((C.badges || []).map(b => b.id));
            state.badges = new Set(imported.badges.filter(id => typeof id === "string" && validBadgeIds.has(id)));
          }
          if (imported.best && typeof imported.best === "object") {
            const pct = Number(imported.best.pct);
            const score = Number(imported.best.score);
            const total = Number(imported.best.total);
            if (isFinite(pct) && isFinite(score) && isFinite(total)) {
              state.best = { pct: Math.min(100, Math.max(0, pct)), score, total };
            }
          }
          if (typeof imported.attempts === "number" && isFinite(imported.attempts)) {
            state.attempts = Math.max(0, Math.floor(imported.attempts));
          }
          if (Array.isArray(imported.wrongs)) {
            state.wrongs = imported.wrongs.filter(w => w && typeof w.q === "string").slice(0, 100);
          }
          if (imported.streak && typeof imported.streak === "object") {
            const count = Math.max(1, Math.floor(Number(imported.streak.count) || 1));
            const last = typeof imported.streak.last === "string" ? imported.streak.last.slice(0, 10) : new Date().toISOString().slice(0, 10);
            state.streak = { count, last };
          }
          if (imported.cardReviews && typeof imported.cardReviews === "object") {
            state.cardReviews = imported.cardReviews;
          }
          if (imported.notes && typeof imported.notes === "object" && !Array.isArray(imported.notes)) {
            const validChIds = new Set(C.chapters.map(c => c.id));
            const cleanNotes = {};
            Object.entries(imported.notes).forEach(([k, v]) => {
              if (validChIds.has(k) && typeof v === "string") cleanNotes[k] = v.slice(0, 2500);
            });
            state.notes = cleanNotes;
          }
          if (Array.isArray(imported.examHistory)) {
            state.examHistory = imported.examHistory
              .filter(h => h && typeof h.score === "number" && isFinite(h.score))
              .slice(0, 20)
              .map(h => ({
                date: typeof h.date === "string" ? h.date.slice(0, 20) : "",
                score: Math.min(20, Math.max(0, h.score)),
                total: 20,
                mention: typeof h.mention === "string" ? h.mention.slice(0, 24) : "",
                durationMin: Number(h.durationMin) || 30
              }));
          }

          // Sauvegarder dans localStorage
          store.set("read", Array.from(state.read));
          store.set("exDone", Array.from(state.exDone));
          store.set("badges", Array.from(state.badges));
          store.set("best", state.best);
          store.set("attempts", state.attempts);
          store.set("wrongs", state.wrongs);
          store.set("streak", state.streak);
          store.set("cardReviews", state.cardReviews);
          store.set("notes", state.notes);
          store.set("examHistory", state.examHistory);

          toast("Progression validée et restaurée avec succès !");
          viewDashboard();
        } catch (err) {
          alert("Erreur lors de la validation du fichier de sauvegarde : " + err.message);
        }
      };
      reader.readAsText(file);
    });

    // Modification du nom de profil (Supabase)
    const formProfile = $("#formProfileName");
    if (formProfile && window.AUTH && window.AUTH.updateProfileName) {
      formProfile.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = $("#btnSaveProfile");
        const val = $("#profileNameInput").value;
        btn.disabled = true;
        const res = await window.AUTH.updateProfileName(val);
        btn.disabled = false;
        if (res.ok) {
          toast("Nom du profil mis à jour !");
          viewDashboard();
        } else {
          toast(res.error || "Impossible de mettre à jour le profil.");
        }
      });
    }

    // Bascule rapide de niveau depuis le dashboard
    $$("[data-dash-level]", app).forEach((btn) => {
      btn.addEventListener("click", () => {
        switchLevel(btn.dataset.dashLevel);
        pullCloudProgress(currentLevelId);
      });
    });

    // Réinitialisation (uniquement la progression du niveau actif de cet utilisateur)
    $("#btn-reset-data").addEventListener("click", () => {
      if (confirm(`Réinitialiser votre progression pour ${C.short} (${C.title}) ?`)) {
        state = {
          read: new Set(), best: null, attempts: 0, wrongs: [],
          exDone: new Set(), badges: new Set(), streak: state.streak,
          cardReviews: {}, notes: {}, examHistory: [], examDate: ""
        };
        store.set("read", []);
        store.set("best", null);
        store.set("attempts", 0);
        store.set("wrongs", []);
        store.set("exDone", []);
        store.set("badges", []);
        store.set("cardReviews", {});
        store.set("notes", {});
        store.set("examHistory", []);
        store.set("examDate", "");
        toast("Progression réinitialisée pour " + C.short + ".");
        viewDashboard();
      }
    });

    // Générateur d'épreuve et corrigé PDF (paiement obligatoire : 50 F sujet, 50 F corrigé, 100 F les deux, ou Pass actif)
    const btnCertif = $("#btn-certif-download");
    if (btnCertif) {
      btnCertif.addEventListener("click", () => {
        generateCertificate();
      });
    }

    const PDF_OFFERS = {
      pdf_sujet: { code: "pdf_sujet", label: "Sujet d'épreuve PDF", amount: 50, run: (forceNew) => generateExamPaper(forceNew) },
      pdf_corrige: { code: "pdf_corrige", label: "Corrigé officiel PDF", amount: 50, run: () => generateExamCorrection() },
      pdf_complet: { code: "pdf_complet", label: "Sujet + Corrigé officiel PDF", amount: 100, run: (forceNew) => { generateExamPaper(forceNew); setTimeout(() => generateExamCorrection(), 450); } }
    };

    const USED_TX_KEY = "cg-used-pdf-txs";
    const getUsedPdfTxs = () => { try { return JSON.parse(localStorage.getItem(USED_TX_KEY) || "[]"); } catch (e) { return []; } };
    const markPdfTxUsed = (id) => {
      try {
        const list = getUsedPdfTxs();
        if (!list.includes(id)) { list.push(id); localStorage.setItem(USED_TX_KEY, JSON.stringify(list)); }
      } catch (e) {}
    };

    async function checkPdfAccess(offerCode) {
      const stApi = window.PUBLIC_API && window.PUBLIC_API.student;
      if (!stApi || !stApi.isLoggedIn() || !stApi.fetchMyPayments) return { allowed: false, reason: "login" };
      const r = await stApi.fetchMyPayments();
      if (!r.ok || !r.data) return { allowed: false, reason: "error" };
      const d = r.data;
      if (d.plan === "premium" && d.premium_until && new Date(d.premium_until).getTime() > Date.now()) {
        return { allowed: true, via: "premium" };
      }
      const used = getUsedPdfTxs();
      const payments = Array.isArray(d.payments) ? d.payments : [];
      const matchingTx = payments.find(tx =>
        tx.status === "approved" &&
        !(tx.metadata && tx.metadata.consumed_at) &&
        !used.includes(tx.id) &&
        (tx.plan_code === offerCode || (tx.plan_code === "pdf_complet" && (offerCode === "pdf_sujet" || offerCode === "pdf_corrige")))
      );
      if (matchingTx) {
        return { allowed: true, via: "one_time", txId: matchingTx.id };
      }
      return { allowed: false, reason: "payment_required" };
    }

    async function requestPdfGeneration(offerCode, forceNew = false) {
      const offer = PDF_OFFERS[offerCode];
      if (!offer) return;

      const access = await checkPdfAccess(offerCode);
      if (access.allowed) {
        if (access.txId) {
          const stApiConsume = window.PUBLIC_API && window.PUBLIC_API.student;
          if (stApiConsume && stApiConsume.consumePayment) {
            const cRes = await stApiConsume.consumePayment(access.txId);
            if (!cRes.ok && cRes.status === 409) {
              markPdfTxUsed(access.txId);
              toast("Ce paiement PDF a déjà été utilisé.");
              return;
            }
          }
          markPdfTxUsed(access.txId);
        }
        const payBox = $("#pdfPaywallBox");
        if (payBox) payBox.hidden = true;
        offer.run(forceNew);
        if (forceNew) toast("Nouveau sujet d'examen tiré et généré !");
        return;
      }

      const payBox = $("#pdfPaywallBox");
      if (!payBox) return;
      const stApi = window.PUBLIC_API && window.PUBLIC_API.student;
      const loggedIn = stApi && stApi.isLoggedIn();

      payBox.hidden = false;
      payBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
          <div>
            <span class="eyebrow">Génération PDF · Paiement Mobile Money obligatoire</span>
            <h2 style="margin:4px 0 6px;font-size:18px">${esc(offer.label)} — ${offer.amount} F CFA</h2>
            <p style="margin:0;font-size:13.5px;color:var(--muted)">
              Tarif unitaire : <strong>50 F CFA</strong> (Sujet seul) · <strong>50 F CFA</strong> (Corrigé seul) · <strong>100 F CFA</strong> (Sujet + Corrigé).
              Gratuit et illimité avec le Pass 30 jours (1 000 F) ou 4 mois (3 000 F).
            </p>
          </div>
          <button class="btn btn-ghost btn-sm" id="btnClosePdfPaywall" type="button">Fermer</button>
        </div>

        ${!loggedIn ? `
          <div class="callout" style="margin-top:12px;margin-bottom:0">
            <strong>Connexion étudiant requise :</strong> votre session n'est pas active (ou a expiré). Connectez-vous ou créez un compte gratuit ci-dessous pour régler <strong>${offer.amount} F CFA</strong> et télécharger votre PDF.
          </div>` : `
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px">
            <button class="btn btn-primary btn-sm btn-pay-pdf-prov" type="button" data-pdf-provider="saspay">Payer ${offer.amount} F CFA sur SasPay</button>
            <button class="btn btn-outline btn-sm btn-pay-pdf-prov" type="button" data-pdf-provider="sebpay">Payer ${offer.amount} F CFA sur SebPay</button>
            <small style="color:var(--muted)">Redirection directe · Déblocage automatique dès paiement confirmé.</small>
          </div>
        `}`;

      payBox.scrollIntoView({ behavior: "smooth", block: "center" });
      $("#btnClosePdfPaywall", payBox).addEventListener("click", () => { payBox.hidden = true; });

      if (!loggedIn) {
        const cloudBox = $("#laravelStudentCloudBox");
        if (cloudBox) setTimeout(() => cloudBox.scrollIntoView({ behavior: "smooth", block: "center" }), 600);
        return;
      }

      $$(".btn-pay-pdf-prov", payBox).forEach((btn) => {
        btn.addEventListener("click", async () => {
          const prov = btn.dataset.pdfProvider === "sebpay" ? "sebpay" : "saspay";
          const provLabel = prov === "sebpay" ? "SebPay" : "SasPay";
          const origLabel = btn.textContent;
          $$(".btn-pay-pdf-prov", payBox).forEach((b) => { b.disabled = true; });
          btn.textContent = `Redirection vers ${provLabel}...`;
          const r = await stApi.checkout({ planCode: offer.code, provider: prov });
          if (!r.ok || !r.data) {
            $$(".btn-pay-pdf-prov", payBox).forEach((b) => { b.disabled = false; });
            btn.textContent = origLabel;
            if (r.status === 401) {
              toast("Votre session a expiré. Reconnectez-vous ci-dessous puis relancez le paiement.");
              syncStudentAccountBar();
              renderStudentCloudBox();
              renderPassExamenBox();
              requestPdfGeneration(offerCode, forceNew);
              return;
            }
            toast(r.message || "Impossible d'initialiser le paiement.");
            return;
          }
          if (r.data.checkout_url) {
            try {
              localStorage.setItem("cg-pending-saspay", JSON.stringify({
                paymentId: r.data.payment_id,
                type: "pdf",
                offerCode: offer.code,
                provider: prov,
                forceNew,
                ts: Date.now()
              }));
            } catch (e) {}
            window.location.href = r.data.checkout_url;
            return;
          }
          $$(".btn-pay-pdf-prov", payBox).forEach((b) => { b.disabled = false; });
          btn.textContent = origLabel;
          toast(r.data.provider_notice || `Lien de paiement ${provLabel} indisponible pour le moment.`);
        });
      });
    }

    $("#btn-exam-download").addEventListener("click", () => requestPdfGeneration("pdf_sujet", false));
    $("#btn-correction-download").addEventListener("click", () => requestPdfGeneration("pdf_corrige", false));
    $("#btn-exam-bundle").addEventListener("click", () => requestPdfGeneration("pdf_complet", false));
    $("#btn-new-exam").addEventListener("click", () => requestPdfGeneration("pdf_sujet", true));
  }

  /* ============================================================
     ADMINISTRATION MOBILE / PWA (CRUD COMPLET & API BDD)
     ============================================================ */
  function viewAdmin() {
    const user = (window.AUTH && window.AUTH.getUser()) || null;
    const isAdmin = !!(window.AUTH && window.AUTH.isAdmin());

    if (!isAdmin) {
      const emailHint = (user && user.email) ? user.email : "votre@email.com";
      app.innerHTML = `
        <div class="wrap">
          <div class="page-head fade-in">
            <span class="eyebrow">Administration · Plateforme Pédagogique</span>
            <h1>Accès réservé aux administrateurs</h1>
            <p>Votre compte actuel dispose du rôle <strong>${esc((user && user.role) || "student")}</strong>. La gestion CRUD des contenus et des utilisateurs nécessite le rôle <strong>admin</strong> ou <strong>teacher</strong>.</p>
          </div>
          <div class="panel fade-in">
            <h2 style="margin-top:0;font-size:17px">Activer votre compte administrateur</h2>
            <p style="color:var(--ink-2);font-size:14.5px">1. Exécutez le script <code>supabase/schema.sql</code> dans le <strong>SQL Editor</strong> de votre projet Supabase (création des tables pédagogiques et politiques RLS).</p>
            <p style="color:var(--ink-2);font-size:14.5px">2. Exécutez ensuite cette commande SQL pour promouvoir votre compte :</p>
            <pre class="admin-sql-box">update public.profiles set role = 'admin' where email = '${esc(emailHint)}';</pre>
            <p style="color:var(--muted);font-size:13.5px;margin-top:12px">Rechargez ensuite la page pour ouvrir l'interface d'administration mobile/PWA.</p>
            <div style="margin-top:16px">
              <a class="btn btn-outline" href="#/dashboard">Retour au tableau de bord</a>
            </div>
          </div>
        </div>`;
      return;
    }

    let adminTab = "chapters";
    let adminLevel = currentLevelId;
    let editingId = null;
    let items = [];
    let health = { connected: false, tablesReady: false, error: null };

    const TABS = [
      { id: "chapters", label: "Chapitres" },
      { id: "exercises", label: "Exercices" },
      { id: "quiz", label: "Quiz" },
      { id: "glossary", label: "Glossaire" },
      { id: "users", label: "Utilisateurs" }
    ];

    app.innerHTML = `
      <div class="wrap">
        <div class="page-head fade-in">
          <span class="eyebrow">Administration · API &amp; Base de données</span>
          <h1>Gestion pédagogique (CRUD)</h1>
          <p>Créez, modifiez, publiez ou supprimez les chapitres, exercices, questions de quiz, termes du glossaire et comptes utilisateurs.</p>
        </div>

        <div class="panel admin-toolbar fade-in">
          <div class="admin-status-row">
            <span class="pill" id="adminHealthBadge">Vérification API...</span>
            <select class="input" id="adminLevelSelect" aria-label="Niveau géré" style="height:38px;width:auto;padding:0 12px;font-size:13.5px">
              ${LEVEL_ORDER.map((id) => `<option value="${id}" ${id === adminLevel ? "selected" : ""}>${esc(LEVELS_MAP[id].short)} · ${esc(LEVELS_MAP[id].title)}</option>`).join("")}
            </select>
          </div>
          <div class="admin-status-row">
            <button class="btn btn-outline btn-sm" id="btnAdminSeed" type="button">Importer contenu local en BDD</button>
            <button class="btn btn-primary btn-sm" id="btnAdminNew" type="button">Nouvel élément</button>
          </div>
        </div>

        <nav class="tabs" id="adminTabs" aria-label="Sections d'administration">
          ${TABS.map((t) => `<button type="button" class="tab ${t.id === adminTab ? "active" : ""}" data-admin-tab="${t.id}">${t.label}</button>`).join("")}
        </nav>

        <div id="adminWorkspace" class="fade-in"></div>
      </div>`;

    const ws = $("#adminWorkspace");
    const healthBadge = $("#adminHealthBadge");

    const renderHealth = () => {
      if (!healthBadge) return;
      if (health.tablesReady) {
        healthBadge.className = "pill ok";
        healthBadge.textContent = "API & BDD opérationnelles";
      } else if (health.connected) {
        healthBadge.className = "pill";
        healthBadge.textContent = "Migration SQL requise";
        healthBadge.title = health.error || "";
      } else {
        healthBadge.className = "pill";
        healthBadge.textContent = "API hors-ligne";
      }
    };

    const loadCurrentTab = async () => {
      if (!ws || !window.API) return;
      ws.innerHTML = `<div class="panel"><p style="margin:0;color:var(--muted)">Chargement depuis la base de données...</p></div>`;
      let res;
      if (adminTab === "chapters") res = await window.API.chapters.list(adminLevel, { includeDrafts: true });
      else if (adminTab === "exercises") res = await window.API.exercises.list(adminLevel, { includeDrafts: true });
      else if (adminTab === "quiz") res = await window.API.quiz.list(adminLevel, { includeDrafts: true });
      else if (adminTab === "glossary") res = await window.API.glossary.list(adminLevel, { includeDrafts: true });
      else res = await window.API.users.list();

      if (!res.ok) {
        ws.innerHTML = `
          <div class="panel">
            <strong style="color:var(--bad)">Impossible de lire la table (${esc(res.error || "Erreur API")})</strong>
            <p style="color:var(--muted);font-size:14px;margin-top:8px">Vérifiez que le script <code>supabase/schema.sql</code> a bien été exécuté dans votre projet Supabase.</p>
          </div>`;
        return;
      }
      items = res.data || [];
      renderWorkspace();
    };

    const renderForm = () => {
      if (adminTab === "users") {
        return `
          <div class="panel">
            <h3 style="margin-top:0;font-size:16px">Gestion des rôles et accès</h3>
            <p style="font-size:13.5px;color:var(--muted);margin-bottom:0">Modifiez directement le rôle (<strong>Étudiant</strong>, <strong>Enseignant</strong>, <strong>Admin</strong>) ou le plan (<strong>Gratuit</strong> / <strong>Premium</strong>) depuis la liste ci-contre.</p>
          </div>`;
      }
      const cur = editingId ? items.find((x) => x._dbId === editingId) : null;

      if (adminTab === "chapters") {
        const recapText = cur && Array.isArray(cur.recap) ? cur.recap.join("\n") : "";
        return `
          <div class="panel">
            <h3 style="margin-top:0;font-size:16px">${cur ? "Modifier le chapitre" : "Créer un chapitre"}</h3>
            <form id="adminCrudForm" class="admin-form">
              <div class="field">
                <label for="fTitle">Titre du chapitre</label>
                <input class="input" id="fTitle" required value="${esc(cur ? cur.title : "")}" placeholder="Ex : Les amortissements dégressifs" />
              </div>
              <div class="admin-form-row">
                <div class="field">
                  <label for="fSlug">Identifiant (slug)</label>
                  <input class="input" id="fSlug" value="${esc(cur ? cur.id : "")}" placeholder="auto si vide" />
                </div>
                <div class="field">
                  <label for="fMinutes">Durée (min) / Position</label>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                    <input class="input" id="fMinutes" type="number" min="1" max="120" value="${cur ? cur.minutes : 10}" />
                    <input class="input" id="fPos" type="number" min="0" value="${cur ? cur.position : items.length}" />
                  </div>
                </div>
              </div>
              <div class="field">
                <label for="fSummary">Résumé</label>
                <input class="input" id="fSummary" value="${esc(cur ? cur.summary : "")}" placeholder="Résumé court affiché dans les cartes" />
              </div>
              <div class="field">
                <label for="fContent">Contenu du cours (HTML ou texte)</label>
                <textarea class="input" id="fContent" rows="6" placeholder="<h3>1. Introduction</h3><p>...</p>">${esc(cur ? cur.content : "")}</textarea>
              </div>
              <div class="field">
                <label for="fRecap">Points clés (1 ligne par point)</label>
                <textarea class="input" id="fRecap" rows="3" placeholder="Point clé 1&#10;Point clé 2">${esc(recapText)}</textarea>
              </div>
              <div style="display:flex;gap:16px;flex-wrap:wrap">
                <label class="admin-check"><input type="checkbox" id="fKey" ${cur && cur.key ? "checked" : ""} /> Chapitre essentiel</label>
                <label class="admin-check"><input type="checkbox" id="fPub" ${!cur || cur.published ? "checked" : ""} /> Publié</label>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button class="btn btn-primary" type="submit">${cur ? "Enregistrer les modifications" : "Créer le chapitre"}</button>
                ${cur ? `<button class="btn btn-ghost" type="button" id="btnCancelEdit">Annuler</button>` : ""}
              </div>
            </form>
          </div>`;
      }

      if (adminTab === "exercises") {
        const extraPayload = cur ? (() => {
          const { _dbId, id, type, ch, title, level, source, context, position, published, ...rest } = cur;
          return JSON.stringify(rest, null, 2);
        })() : '{\n  "analyse": "",\n  "ops": []\n}';
        return `
          <div class="panel">
            <h3 style="margin-top:0;font-size:16px">${cur ? "Modifier l'exercice" : "Créer un exercice"}</h3>
            <form id="adminCrudForm" class="admin-form">
              <div class="field">
                <label for="fTitle">Titre de l'exercice</label>
                <input class="input" id="fTitle" required value="${esc(cur ? cur.title : "")}" placeholder="Ex : Facture avec remise et port" />
              </div>
              <div class="admin-form-row">
                <div class="field">
                  <label for="fType">Type</label>
                  <select class="input" id="fType">
                    ${["journal", "bilan", "compte", "facture"].map((t) => `<option value="${t}" ${cur && cur.type === t ? "selected" : ""}>${t}</option>`).join("")}
                  </select>
                </div>
                <div class="field">
                  <label for="fDiff">Difficulté</label>
                  <input class="input" id="fDiff" value="${esc(cur ? cur.level : "Intermédiaire")}" />
                </div>
              </div>
              <div class="admin-form-row">
                <div class="field">
                  <label for="fCh">Chapitre lié (slug)</label>
                  <input class="input" id="fCh" value="${esc(cur ? cur.ch : "")}" placeholder="Ex : facture" />
                </div>
                <div class="field">
                  <label for="fSlug">Identifiant (slug)</label>
                  <input class="input" id="fSlug" value="${esc(cur ? cur.id : "")}" placeholder="auto si vide" />
                </div>
              </div>
              <div class="field">
                <label for="fContext">Énoncé / Contexte</label>
                <textarea class="input" id="fContext" rows="3">${esc(cur ? cur.context : "")}</textarea>
              </div>
              <div class="field">
                <label for="fPayload">Données structurées (JSON : ops, analyse...)</label>
                <textarea class="input" id="fPayload" rows="5" style="font-family:var(--mono);font-size:12.5px">${esc(extraPayload)}</textarea>
              </div>
              <label class="admin-check"><input type="checkbox" id="fPub" ${!cur || cur.published ? "checked" : ""} /> Publié</label>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button class="btn btn-primary" type="submit">${cur ? "Enregistrer" : "Créer l'exercice"}</button>
                ${cur ? `<button class="btn btn-ghost" type="button" id="btnCancelEdit">Annuler</button>` : ""}
              </div>
            </form>
          </div>`;
      }

      if (adminTab === "quiz") {
        const opts = cur && Array.isArray(cur.o) ? cur.o : ["", "", "", ""];
        return `
          <div class="panel">
            <h3 style="margin-top:0;font-size:16px">${cur ? "Modifier la question" : "Ajouter une question de quiz"}</h3>
            <form id="adminCrudForm" class="admin-form">
              <div class="field">
                <label for="fQ">Question</label>
                <textarea class="input" id="fQ" rows="2" required placeholder="Texte de la question...">${esc(cur ? cur.q : "")}</textarea>
              </div>
              <div class="admin-form-row">
                <div class="field"><label for="fO0">Choix A</label><input class="input" id="fO0" required value="${esc(opts[0] || "")}" /></div>
                <div class="field"><label for="fO1">Choix B</label><input class="input" id="fO1" required value="${esc(opts[1] || "")}" /></div>
              </div>
              <div class="admin-form-row">
                <div class="field"><label for="fO2">Choix C</label><input class="input" id="fO2" required value="${esc(opts[2] || "")}" /></div>
                <div class="field"><label for="fO3">Choix D</label><input class="input" id="fO3" required value="${esc(opts[3] || "")}" /></div>
              </div>
              <div class="admin-form-row">
                <div class="field">
                  <label for="fAns">Bonne réponse</label>
                  <select class="input" id="fAns">
                    <option value="0" ${cur && cur.a === 0 ? "selected" : ""}>Choix A</option>
                    <option value="1" ${cur && cur.a === 1 ? "selected" : ""}>Choix B</option>
                    <option value="2" ${cur && cur.a === 2 ? "selected" : ""}>Choix C</option>
                    <option value="3" ${cur && cur.a === 3 ? "selected" : ""}>Choix D</option>
                  </select>
                </div>
                <div class="field">
                  <label for="fCh">Chapitre lié (slug)</label>
                  <input class="input" id="fCh" value="${esc(cur ? cur.ch : "")}" placeholder="Ex : tva" />
                </div>
              </div>
              <div class="field">
                <label for="fExp">Explication pédagogique</label>
                <textarea class="input" id="fExp" rows="2">${esc(cur ? cur.e : "")}</textarea>
              </div>
              <div style="display:flex;gap:16px;flex-wrap:wrap">
                <label class="admin-check"><input type="checkbox" id="fCalc" ${cur && cur.calc ? "checked" : ""} /> Question de calcul</label>
                <label class="admin-check"><input type="checkbox" id="fPub" ${!cur || cur.published ? "checked" : ""} /> Publiée</label>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button class="btn btn-primary" type="submit">${cur ? "Enregistrer" : "Ajouter la question"}</button>
                ${cur ? `<button class="btn btn-ghost" type="button" id="btnCancelEdit">Annuler</button>` : ""}
              </div>
            </form>
          </div>`;
      }

      // Glossaire
      return `
        <div class="panel">
          <h3 style="margin-top:0;font-size:16px">${cur ? "Modifier le terme" : "Ajouter un terme au glossaire"}</h3>
          <form id="adminCrudForm" class="admin-form">
            <div class="admin-form-row">
              <div class="field">
                <label for="fTerm">Terme comptable</label>
                <input class="input" id="fTerm" required value="${esc(cur ? cur.term : "")}" placeholder="Ex : Escompte de règlement" />
              </div>
              <div class="field">
                <label for="fAcc">Compte SYSCOHADA (optionnel)</label>
                <input class="input" id="fAcc" value="${esc(cur ? cur.account : "")}" placeholder="Ex : 673 / 773" />
              </div>
            </div>
            <div class="field">
              <label for="fDef">Définition</label>
              <textarea class="input" id="fDef" rows="3" required>${esc(cur ? cur.def : "")}</textarea>
            </div>
            <label class="admin-check"><input type="checkbox" id="fPub" ${!cur || cur.published ? "checked" : ""} /> Publié</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-primary" type="submit">${cur ? "Enregistrer" : "Ajouter au glossaire"}</button>
              ${cur ? `<button class="btn btn-ghost" type="button" id="btnCancelEdit">Annuler</button>` : ""}
            </div>
          </form>
        </div>`;
    };

    const renderList = () => {
      if (!items.length) {
        return `
          <div class="panel">
            <p style="margin:0;color:var(--muted)">Aucun enregistrement en base de données pour cette section. Utilisez <strong>Importer contenu local en BDD</strong> ou le formulaire pour commencer.</p>
          </div>`;
      }
      if (adminTab === "users") {
        return `<div class="admin-list">${items.map((u) => `
          <div class="admin-item">
            <div class="admin-item-info">
              <strong>${esc(u.full_name || "Sans nom")}</strong>
              <small>${esc(u.email)} · Inscrit le ${u.created_at ? new Date(u.created_at).toLocaleDateString("fr-FR") : "—"}</small>
            </div>
            <div class="admin-item-actions">
              <select class="input" data-user-role="${u.id}" aria-label="Rôle" style="height:34px;width:auto;padding:0 8px;font-size:12.5px">
                <option value="student" ${u.role === "student" ? "selected" : ""}>Étudiant</option>
                <option value="teacher" ${u.role === "teacher" ? "selected" : ""}>Enseignant</option>
                <option value="admin" ${u.role === "admin" ? "selected" : ""}>Admin</option>
              </select>
              <select class="input" data-user-plan="${u.id}" aria-label="Plan" style="height:34px;width:auto;padding:0 8px;font-size:12.5px">
                <option value="free" ${u.plan === "free" ? "selected" : ""}>Gratuit</option>
                <option value="premium" ${u.plan === "premium" ? "selected" : ""}>Premium</option>
              </select>
              <button class="btn btn-outline btn-sm" type="button" data-save-user="${u.id}" style="height:34px;padding:0 10px;font-size:12.5px">Valider</button>
            </div>
          </div>`).join("")}</div>`;
      }

      return `<div class="admin-list">${items.map((it) => {
        const title = adminTab === "quiz" ? it.q : adminTab === "glossary" ? it.term : it.title;
        const sub = adminTab === "chapters"
          ? `slug: ${it.id} · ${it.minutes} min · ${it.published ? "Publié" : "Brouillon"}`
          : adminTab === "exercises"
            ? `${it.type} · ${it.level} · ${it.published ? "Publié" : "Brouillon"}`
            : adminTab === "quiz"
              ? `Chapitre : ${it.ch || "général"} · Réponse : ${["A", "B", "C", "D"][it.a] || "A"} · ${it.published ? "Publiée" : "Brouillon"}`
              : `${it.account ? "Compte " + it.account + " · " : ""}${(it.def || "").slice(0, 90)}`;
        return `
          <div class="admin-item">
            <div class="admin-item-info">
              <strong>${esc(title)}</strong>
              <small>${esc(sub)}</small>
            </div>
            <div class="admin-item-actions">
              <button class="btn btn-outline btn-sm" type="button" data-edit="${it._dbId}" style="height:34px;padding:0 10px;font-size:12.5px">Modifier</button>
              <button class="btn btn-ghost btn-sm" type="button" data-del="${it._dbId}" style="height:34px;padding:0 10px;font-size:12.5px;color:var(--bad)">Supprimer</button>
            </div>
          </div>`;
      }).join("")}</div>`;
    };

    const renderWorkspace = () => {
      if (!ws) return;
      ws.innerHTML = `<div class="admin-grid"><div>${renderForm()}</div><div>${renderList()}</div></div>`;

      const form = $("#adminCrudForm", ws);
      if (form) {
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          let res;
          if (adminTab === "chapters") {
            const payload = {
              levelId: adminLevel,
              title: $("#fTitle", form).value,
              slug: $("#fSlug", form).value,
              minutes: Number($("#fMinutes", form).value) || 10,
              position: Number($("#fPos", form).value) || 0,
              summary: $("#fSummary", form).value,
              content: $("#fContent", form).value,
              recap: $("#fRecap", form).value.split("\n").map((s) => s.trim()).filter(Boolean),
              key: $("#fKey", form).checked,
              published: $("#fPub", form).checked
            };
            res = editingId ? await window.API.chapters.update(editingId, payload) : await window.API.chapters.create(payload);
          } else if (adminTab === "exercises") {
            let parsedPayload = {};
            try {
              parsedPayload = JSON.parse($("#fPayload", form).value || "{}");
            } catch (err) {
              toast("JSON invalide dans les données structurées.");
              return;
            }
            const payload = {
              levelId: adminLevel,
              title: $("#fTitle", form).value,
              slug: $("#fSlug", form).value,
              type: $("#fType", form).value,
              level: $("#fDiff", form).value,
              ch: $("#fCh", form).value,
              context: $("#fContext", form).value,
              payload: parsedPayload,
              published: $("#fPub", form).checked
            };
            res = editingId ? await window.API.exercises.update(editingId, payload) : await window.API.exercises.create(payload);
          } else if (adminTab === "quiz") {
            const payload = {
              levelId: adminLevel,
              q: $("#fQ", form).value,
              o: [$("#fO0", form).value, $("#fO1", form).value, $("#fO2", form).value, $("#fO3", form).value],
              a: Number($("#fAns", form).value) || 0,
              ch: $("#fCh", form).value,
              e: $("#fExp", form).value,
              calc: $("#fCalc", form).checked,
              published: $("#fPub", form).checked
            };
            res = editingId ? await window.API.quiz.update(editingId, payload) : await window.API.quiz.create(payload);
          } else {
            const payload = {
              levelId: adminLevel,
              term: $("#fTerm", form).value,
              account: $("#fAcc", form).value,
              def: $("#fDef", form).value,
              published: $("#fPub", form).checked
            };
            res = editingId ? await window.API.glossary.update(editingId, payload) : await window.API.glossary.create(payload);
          }

          if (!res || !res.ok) {
            toast((res && res.error) || "Erreur lors de l'enregistrement.");
            return;
          }
          toast(editingId ? "Élément mis à jour." : "Élément créé en base de données.");
          editingId = null;
          await syncDynamicContent(adminLevel);
          await loadCurrentTab();
        });
      }

      const cancelBtn = $("#btnCancelEdit", ws);
      if (cancelBtn) {
        cancelBtn.addEventListener("click", () => { editingId = null; renderWorkspace(); });
      }

      $$("[data-edit]", ws).forEach((btn) => {
        btn.addEventListener("click", () => {
          editingId = btn.dataset.edit;
          renderWorkspace();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });

      $$("[data-del]", ws).forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!confirm("Supprimer définitivement cet élément de la base de données ?")) return;
          const id = btn.dataset.del;
          let res;
          if (adminTab === "chapters") res = await window.API.chapters.remove(id);
          else if (adminTab === "exercises") res = await window.API.exercises.remove(id);
          else if (adminTab === "quiz") res = await window.API.quiz.remove(id);
          else if (adminTab === "glossary") res = await window.API.glossary.remove(id);
          if (res && res.ok) {
            if (editingId === id) editingId = null;
            toast("Élément supprimé.");
            await syncDynamicContent(adminLevel);
            await loadCurrentTab();
          } else {
            toast((res && res.error) || "Erreur lors de la suppression.");
          }
        });
      });

      $$("[data-save-user]", ws).forEach((btn) => {
        btn.addEventListener("click", async () => {
          const uid = btn.dataset.saveUser;
          const role = $(`[data-user-role="${uid}"]`, ws).value;
          const plan = $(`[data-user-plan="${uid}"]`, ws).value;
          btn.disabled = true;
          const res = await window.API.users.updateRoleAndPlan(uid, { role, plan });
          btn.disabled = false;
          toast(res.ok ? "Profil utilisateur mis à jour." : (res.error || "Erreur de mise à jour."));
        });
      });
    };

    $$("[data-admin-tab]", app).forEach((btn) => {
      btn.addEventListener("click", () => {
        adminTab = btn.dataset.adminTab;
        editingId = null;
        $$("[data-admin-tab]", app).forEach((b) => b.classList.toggle("active", b.dataset.adminTab === adminTab));
        loadCurrentTab();
      });
    });

    $("#adminLevelSelect", app).addEventListener("change", (e) => {
      adminLevel = e.target.value;
      editingId = null;
      loadCurrentTab();
    });

    $("#btnAdminNew", app).addEventListener("click", () => {
      editingId = null;
      renderWorkspace();
    });

    $("#btnAdminSeed", app).addEventListener("click", async () => {
      const staticLvl = STATIC_LEVELS[adminLevel];
      if (!staticLvl) return;
      if (!confirm(`Importer les chapitres, exercices, quiz et glossaire locaux de ${LEVELS_MAP[adminLevel].short} vers la base PostgreSQL ?`)) return;
      const btn = $("#btnAdminSeed", app);
      btn.disabled = true;
      btn.textContent = "Importation...";
      const res = await window.API.seedLevel(adminLevel, staticLvl);
      btn.disabled = false;
      btn.textContent = "Importer contenu local en BDD";
      if (res.ok) {
        const c = res.counts;
        toast(`Import réussi : ${c.chapters} ch., ${c.exercises} ex., ${c.questions} quiz, ${c.glossary} termes.`);
        await syncDynamicContent(adminLevel);
        await loadCurrentTab();
      } else {
        toast(res.error || "Erreur lors de l'importation.");
      }
    });

    (async () => {
      if (window.API) {
        health = await window.API.checkHealth();
        renderHealth();
        await loadCurrentTab();
      }
    })();
  }

/* ============================================================
     ROUTAGE & INTERFACE GLOBALE
     ============================================================ */
  let cleanup = null, prevRoute = null;

  function render() {
    if (cleanup) { cleanup(); cleanup = null; }
    const parts = location.hash.replace(/^#\/?/, "").split("?")[0].split("/");
    const route = ["cours", "exercices", "outils", "quiz", "fiches", "glossaire", "dashboard", "admin"].includes(parts[0]) ? parts[0] : "home";

    $$(".nav a, #mobileTabbar a").forEach((a) => {
      const on = a.dataset.route === route;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    setMobileMenu(false);
    search.close();

    const titles = { home: "Accueil", cours: "Cours", exercices: "Exercices", outils: "Outils", quiz: "Quiz", fiches: "Fiches de synthèse", glossaire: "Glossaire & Pièges", dashboard: "Tableau de bord", admin: "Administration" };
    if (route === "cours") cleanup = viewCourse(parts[1]);
    else if (route === "exercices") cleanup = viewExercises(parts[1]);
    else if (route === "outils") cleanup = viewTools(parts[1]);
    else if (route === "quiz") cleanup = viewQuiz();
    else if (route === "fiches") cleanup = viewFichesSummary();
    else if (route === "glossaire") cleanup = viewGlossary();
    else if (route === "dashboard") cleanup = viewDashboard();
    else if (route === "admin") cleanup = viewAdmin();
    else cleanup = viewHome();
    cleanup = typeof cleanup === "function" ? cleanup : null;

    document.title = `${titles[route]} — ${C.title} (${C.short})`;
    if (!(route === "outils" && prevRoute === "outils")) window.scrollTo({ top: 0, behavior: "instant" });
    prevRoute = route;
  }

  function setLevelInternal(lvlId) {
    if (!LEVELS_MAP[lvlId]) return;
    currentLevelId = lvlId;
    C = LEVELS_MAP[lvlId];
    state = loadLevelState();
    currentExamData = null;
    if (search && search.reset) search.reset();
    try { localStorage.setItem("cg-level", lvlId); } catch (e) {}
    syncLevelUI();
  }

  function switchLevel(lvlId) {
    if (!LEVELS_MAP[lvlId] || lvlId === currentLevelId) return;
    setLevelInternal(lvlId);
    toast(`Niveau sélectionné : ${C.short} — ${C.title}`);
    const parts = location.hash.replace(/^#\/?/, "").split("?")[0].split("/");
    if ((parts[0] === "cours" || parts[0] === "exercices") && parts[1]) {
      location.hash = "#/" + parts[0];
    } else {
      render();
    }
  }

  // Sélecteur de niveau (barre supérieure)
  $$(".level-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchLevel(btn.dataset.level);
      pullCloudProgress(currentLevelId);
      syncDynamicContent(currentLevelId);
    });
  });
  syncLevelUI();

  const syncAdminNav = () => {
    const link = $("#navAdminLink");
    if (link) link.hidden = !(window.AUTH && typeof window.AUTH.isAdmin === "function" && window.AUTH.isAdmin());
  };
  syncAdminNav();

  // Synchronisation automatique dès qu'un utilisateur se connecte ou change de compte
  if (window.AUTH && typeof window.AUTH.onAuthChange === "function") {
    window.AUTH.onAuthChange((user) => {
      state = loadLevelState();
      syncAdminNav();
      if (user) {
        pullAllCloudProgress();
        syncDynamicContent(currentLevelId);
      } else {
        render();
      }
    });
  }

  // Mode Clair / Sombre automatique par défaut + bascule instantanée en 1 clic (Soleil / Lune)
  (function initThemeToggle() {
    const mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
    const getSaved = () => {
      try { const v = localStorage.getItem("cg1-theme"); return (v === "light" || v === "dark") ? v : null; } catch (_) { return null; }
    };
    const apply = (mode) => document.documentElement.setAttribute("data-theme", mode);
    const saved = getSaved();
    apply(saved || (mq && mq.matches ? "dark" : "light"));

    if (mq) {
      const onSysChange = (e) => { if (!getSaved()) apply(e.matches ? "dark" : "light"); };
      if (typeof mq.addEventListener === "function") mq.addEventListener("change", onSysChange);
      else if (typeof mq.addListener === "function") mq.addListener(onSysChange);
    }

    const btn = $("#themeToggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") || "light";
        const next = cur === "dark" ? "light" : "dark";
        apply(next);
        try { localStorage.setItem("cg1-theme", next); } catch (_) {}
      });
    }
  })();

  // Bouton discret Retour en haut
  const backToTopBtn = $("#backToTop");
  if (backToTopBtn) {
    const toggleBackTop = () => { backToTopBtn.hidden = window.scrollY < 420; };
    window.addEventListener("scroll", toggleBackTop, { passive: true });
    toggleBackTop();
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Pastille de statut hors-ligne / synchronisé
  const syncPill = $("#syncStatusPill");
  const syncText = $("#syncStatusText");
  const setSyncUI = (mode) => {
    if (!syncPill || !syncText) return;
    syncPill.classList.remove("is-synced", "is-syncing", "is-offline");
    if (!navigator.onLine || mode === "offline") {
      syncPill.classList.add("is-offline");
      syncText.textContent = "Hors-ligne";
      syncPill.title = "Mode hors-ligne : vos données sont conservées sur cet appareil";
    } else if (mode === "syncing") {
      syncPill.classList.add("is-syncing");
      syncText.textContent = "Synchro...";
      syncPill.title = "Synchronisation avec votre compte en cours";
    } else {
      const hasUser = !!(window.AUTH && window.AUTH.getUser && window.AUTH.getUser());
      syncPill.classList.add("is-synced");
      syncText.textContent = hasUser ? "Synchronisé" : "En ligne";
      syncPill.title = hasUser ? "Progression synchronisée sur votre compte" : "Connecté au réseau";
    }
  };
  setSyncUI();
  window.addEventListener("online", () => setSyncUI("synced"));
  window.addEventListener("offline", () => setSyncUI("offline"));
  window.addEventListener("auth:sync", (e) => setSyncUI(e.detail && e.detail.state));
  window.addEventListener("public-api:status", (e) => {
    const detail = (e && e.detail) || {};
    if (!syncPill || !syncText) return;
    if (detail.state === "loading") {
      syncPill.classList.remove("is-synced", "is-offline");
      syncPill.classList.add("is-syncing");
      syncText.textContent = "Synchro API...";
      syncPill.title = detail.message || "Chargement des contenus depuis l'API";
    } else if (detail.state === "ready") {
      syncPill.classList.remove("is-syncing", "is-offline");
      syncPill.classList.add("is-synced");
      syncText.textContent = "API synchronisée";
      syncPill.title = detail.message || "Contenus synchronisés depuis l'API";
    } else if (detail.state === "fallback") {
      syncPill.classList.remove("is-syncing", "is-synced");
      syncPill.classList.add("is-offline");
      syncText.textContent = "Cache local";
      syncPill.title = detail.message || "Repli sur le cache local";
    } else if (detail.state === "error") {
      syncPill.classList.remove("is-syncing", "is-synced");
      syncPill.classList.add("is-offline");
      syncText.textContent = "Contenu local";
      syncPill.title = detail.message || "API indisponible : contenu local affiché";
    }
  });
  if (window.AUTH && typeof window.AUTH.onAuthChange === "function") {
    window.AUTH.onAuthChange(() => setSyncUI("synced"));
  }

  // Menu mobile fiable (ouverture/fermeture propre, clic extérieur, Échap, clic lien)
  const navEl = $("#nav");
  const menuBtn = $("#menuToggle");
  const ICON_MENU = '<svg class="ic" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  const ICON_CLOSE = '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  function setMobileMenu(open) {
    if (!navEl || !menuBtn) return;
    const isOpen = !!open;
    navEl.classList.toggle("open", isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    menuBtn.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
    menuBtn.innerHTML = isOpen ? ICON_CLOSE : ICON_MENU;
  }

  if (menuBtn && navEl) {
    menuBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      setMobileMenu(!navEl.classList.contains("open"));
    });

    navEl.addEventListener("click", (e) => {
      if (e.target.closest("a")) setMobileMenu(false);
    });

    document.addEventListener("click", (e) => {
      if (!navEl.classList.contains("open")) return;
      if (e.target.closest("#nav") || e.target.closest("#menuToggle")) return;
      setMobileMenu(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navEl.classList.contains("open")) setMobileMenu(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && navEl.classList.contains("open")) setMobileMenu(false);
    });
  }

  // Modale Mentions Légales & Code du Numérique
  const legalModal = $("#legalModal");
  const openLegal = () => { if (legalModal) legalModal.hidden = false; };
  const closeLegal = () => { if (legalModal) legalModal.hidden = true; };

  const btnOpenLegal = $("#btnOpenLegal");
  if (btnOpenLegal) btnOpenLegal.addEventListener("click", openLegal);
  const legalClose = $("#legalClose");
  if (legalClose) legalClose.addEventListener("click", closeLegal);
  const legalBackdrop = $("#legalBackdrop");
  if (legalBackdrop) legalBackdrop.addEventListener("click", closeLegal);
  const legalOk = $("#legalOk");
  if (legalOk) legalOk.addEventListener("click", closeLegal);

  // Barre de compte étudiant & Déconnexion dans le header public (Laravel /api/v1)
  function syncStudentAccountBar() {
    const bar = $("#userAccountBar");
    const nameEl = $("#userAccountName");
    if (!bar) return;
    const stApi = window.PUBLIC_API && window.PUBLIC_API.student;
    if (stApi && stApi.isLoggedIn()) {
      const u = stApi.getUser();
      const label = (u && (u.name || u.email)) ? String(u.name || u.email).split(/\s+/)[0] : "Étudiant";
      if (nameEl) nameEl.textContent = label;
      bar.hidden = false;
    } else {
      bar.hidden = true;
    }
  }
  const btnHeaderLogout = $("#btnLogout");
  if (btnHeaderLogout) {
    btnHeaderLogout.addEventListener("click", async () => {
      const stApi = window.PUBLIC_API && window.PUBLIC_API.student;
      if (stApi) await stApi.logout();
      syncStudentAccountBar();
      toast("Session étudiant déconnectée.");
      if (location.hash.startsWith("#/dashboard")) render();
    });
  }
  syncStudentAccountBar();
  window.addEventListener("student-auth:expired", () => {
    syncStudentAccountBar();
    if (location.hash.startsWith("#/dashboard")) render();
  });

  // Bouton Afficher / Masquer le mot de passe (connexion & inscription)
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

  addEventListener("hashchange", render);

  // Barre de progression dorée liée au scroll (GPU scaleX, passive)
  (function initGlobalScrollBar() {
    const bar = $("#scrollScrubBar");
    if (!bar) return;
    let ticking = false;
    const paint = () => {
      ticking = false;
      const doc = document.documentElement;
      const max = Math.max(doc.scrollHeight - window.innerHeight, 0);
      const ratio = max > 20 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(paint); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("hashchange", () => setTimeout(paint, 80));
    paint();
  })();
  initParticles();
  render();
  if (window.PUBLIC_API && typeof window.PUBLIC_API.isEnabled === "function" && window.PUBLIC_API.isEnabled()) {
    syncDynamicContent(currentLevelId);
  }
})();
