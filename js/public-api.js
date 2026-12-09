/* ============================================================
   js/public-api.js — Couche de services HTTP centralisée (/api/v1)
   Consommation progressive de l'API Laravel avec cache hors-ligne
   et repli transparent vers les données locales.
   ============================================================ */

(() => {
  "use strict";

  const STORAGE_URL_KEY = "cg-public-api-url";
  const CACHE_PREFIX = "cg-v2-api-cache-";
  const cfg = window.PUBLIC_API_CONFIG || {};

  function getBaseUrl() {
    try {
      const override = localStorage.getItem(STORAGE_URL_KEY);
      if (override && override.trim()) return override.trim().replace(/\/+$/, "");
    } catch (e) {}
    return String(cfg.baseUrl || "").trim().replace(/\/+$/, "");
  }

  function setBaseUrl(url) {
    const clean = String(url || "").trim().replace(/\/+$/, "");
    try {
      if (clean) localStorage.setItem(STORAGE_URL_KEY, clean);
      else localStorage.removeItem(STORAGE_URL_KEY);
    } catch (e) {}
    return clean;
  }

  function isEnabled() {
    return getBaseUrl().length > 0;
  }

  function emitStatus(detail) {
    try {
      window.dispatchEvent(new CustomEvent("public-api:status", { detail }));
    } catch (e) {}
  }

  function readCache(key) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeCache(key, value) {
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(value));
    } catch (e) {}
  }

  async function httpGet(path) {
    const base = getBaseUrl();
    if (!base) {
      return { ok: false, status: 0, code: "DISABLED", message: "API v1 non configurée.", data: null };
    }
    if (!navigator.onLine) {
      return { ok: false, status: 0, code: "OFFLINE", message: "Mode hors-ligne : utilisation du cache local.", data: null };
    }

    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeout = setTimeout(() => { if (controller) controller.abort(); }, Number(cfg.timeoutMs) || 6000);

    try {
      const res = await fetch(base + path, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller ? controller.signal : undefined
      });
      clearTimeout(timeout);

      let json = null;
      try { json = await res.json(); } catch (e) {}

      if (!res.ok) {
        const err = (json && json.error) || {};
        return {
          ok: false,
          status: res.status,
          code: err.code || "HTTP_ERROR",
          message: err.message || ("Erreur API (" + res.status + ")"),
          data: null
        };
      }

      return { ok: true, status: res.status, data: json ? json.data : null, meta: json ? json.meta : null };
    } catch (e) {
      clearTimeout(timeout);
      const isAbort = e && e.name === "AbortError";
      return {
        ok: false,
        status: 0,
        code: isAbort ? "TIMEOUT" : "NETWORK_ERROR",
        message: isAbort ? "Délai d'attente API dépassé." : "API inaccessible, repli sur le contenu local.",
        data: null
      };
    }
  }

  // Adaptateurs API Laravel (/api/v1) -> Format interne du frontend public
  const mapChapter = (row) => ({
    _dbId: row.id,
    id: row.slug,
    title: row.title,
    summary: row.summary || "",
    key: !!row.is_key,
    minutes: Number(row.minutes) || 10,
    content: row.content_html || "",
    recap: Array.isArray(row.recap) ? row.recap : [],
    position: Number(row.position) || 0,
    published: row.published !== false
  });

  const mapExercise = (row) => {
    const extra = row.payload && typeof row.payload === "object" ? row.payload : {};
    return {
      ...extra,
      _dbId: row.id,
      id: row.slug,
      type: row.type || extra.type || "journal",
      ch: row.chapter_slug || extra.ch || "",
      title: row.title,
      level: row.difficulty || extra.level || "Intermédiaire",
      source: row.source || extra.source || "",
      context: row.context || row.statement_html || extra.context || "",
      position: Number(row.position) || 0,
      published: row.published !== false
    };
  };

  const mapQuestion = (row) => ({
    _dbId: row.id,
    q: row.question,
    o: Array.isArray(row.options) ? row.options : [],
    a: Number(row.answer_index) || 0,
    e: row.explanation || "",
    calc: !!row.is_calc,
    ch: row.chapter_slug || "",
    published: row.published !== false
  });

  const mapGlossary = (row) => ({
    _dbId: row.id,
    term: row.term,
    def: row.definition || "",
    example: row.example || "",
    account: row.account_ref || "",
    published: row.published !== false
  });

  async function fetchLevelBundle(levelId) {
    if (!isEnabled()) {
      return { ok: false, source: "local", data: null, error: null };
    }

    const cacheKey = "bundle-" + levelId;
    emitStatus({ state: "loading", levelId, message: "Synchronisation du contenu..." });

    const res = await httpGet(`/levels/${encodeURIComponent(levelId)}/bundle`);
    if (res.ok && res.data) {
      const bundle = {
        chapters: Array.isArray(res.data.chapters) ? res.data.chapters.map(mapChapter) : [],
        exercises: Array.isArray(res.data.exercises) ? res.data.exercises.map(mapExercise) : [],
        questions: Array.isArray(res.data.quiz_questions) ? res.data.quiz_questions.map(mapQuestion) : [],
        glossary: Array.isArray(res.data.glossary_terms) ? res.data.glossary_terms.map(mapGlossary) : [],
        loadedAt: Date.now()
      };
      writeCache(cacheKey, bundle);
      emitStatus({ state: "ready", source: "laravel", levelId, message: "Contenu synchronisé depuis l'API." });
      return { ok: true, source: "laravel", data: bundle, error: null };
    }

    const cached = readCache(cacheKey);
    if (cached) {
      emitStatus({ state: "fallback", source: "cache", levelId, message: res.message });
      return { ok: true, source: "cache", data: cached, error: res.message };
    }

    emitStatus({ state: "error", source: "local", levelId, message: res.message });
    return { ok: false, source: "local", data: null, error: res.message };
  }

  async function fetchFiches(levelId) {
    const res = await fetchFichesPage({ level: levelId, perPage: 12, page: 1 });
    return { ok: res.ok, source: res.source, data: res.data, meta: res.meta };
  }

  async function fetchFichesPage({ level = "", category = "", q = "", sort = "position", dir = "asc", page = 1, perPage = 8 } = {}) {
    if (!isEnabled()) return { ok: false, source: "local", data: [], meta: null };
    const sp = new URLSearchParams({
      page: String(Math.max(1, Number(page) || 1)),
      per_page: String(Math.min(50, Math.max(1, Number(perPage) || 8))),
      sort: sort || "position",
      dir: dir === "desc" ? "desc" : "asc"
    });
    if (level) sp.set("level", level);
    if (category) sp.set("category", category);
    if (q && q.trim()) sp.set("q", q.trim());

    const cacheKey = "fiches-" + sp.toString();
    const res = await httpGet(`/fiches?${sp.toString()}`);
    if (res.ok && Array.isArray(res.data)) {
      writeCache(cacheKey, { data: res.data, meta: res.meta || null });
      return { ok: true, source: "laravel", data: res.data, meta: res.meta || null };
    }
    const cached = readCache(cacheKey);
    if (cached && Array.isArray(cached.data)) {
      return { ok: true, source: "cache", data: cached.data, meta: cached.meta || null };
    }
    return { ok: false, source: "local", data: [], meta: null };
  }

  async function fetchGlossaryPage({ level = "", category = "", q = "", letter = "", sort = "term", dir = "asc", page = 1, perPage = 12 } = {}) {
    if (!isEnabled()) return { ok: false, source: "local", data: [], meta: null };
    const sp = new URLSearchParams({
      page: String(Math.max(1, Number(page) || 1)),
      per_page: String(Math.min(50, Math.max(1, Number(perPage) || 12))),
      sort: sort || "term",
      dir: dir === "desc" ? "desc" : "asc"
    });
    if (level) sp.set("level", level);
    if (category) sp.set("category", category);
    if (letter) sp.set("letter", letter);
    if (q && q.trim()) sp.set("q", q.trim());

    const cacheKey = "glossary-" + sp.toString();
    const res = await httpGet(`/glossary?${sp.toString()}`);
    if (res.ok && Array.isArray(res.data)) {
      const mapped = res.data.map(mapGlossary);
      writeCache(cacheKey, { data: mapped, meta: res.meta || null });
      return { ok: true, source: "laravel", data: mapped, meta: res.meta || null };
    }
    const cached = readCache(cacheKey);
    if (cached && Array.isArray(cached.data)) {
      return { ok: true, source: "cache", data: cached.data, meta: cached.meta || null };
    }
    return { ok: false, source: "local", data: [], meta: null };
  }

  let categoriesMemCache = null;
  async function fetchCategories() {
    if (!isEnabled()) return { ok: false, data: [] };
    if (Array.isArray(categoriesMemCache)) return { ok: true, data: categoriesMemCache };
    const res = await httpGet("/categories");
    if (res.ok && Array.isArray(res.data)) {
      categoriesMemCache = res.data;
      writeCache("categories", res.data);
      return { ok: true, data: res.data };
    }
    const cached = readCache("categories");
    if (Array.isArray(cached)) {
      categoriesMemCache = cached;
      return { ok: true, data: cached };
    }
    return { ok: false, data: [] };
  }

  async function httpRequest(method, path, { body = null, token = "" } = {}) {
    const base = getBaseUrl();
    if (!base) {
      return { ok: false, status: 0, code: "DISABLED", message: "API v1 non configurée.", data: null };
    }
    if (!navigator.onLine) {
      return { ok: false, status: 0, code: "OFFLINE", message: "Connexion Internet requise pour cette opération.", data: null };
    }
    const headers = { Accept: "application/json" };
    if (body !== null) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = "Bearer " + token;

    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeout = setTimeout(() => { if (controller) controller.abort(); }, Number(cfg.timeoutMs) || 8000);

    try {
      const res = await fetch(base + path, {
        method,
        headers,
        body: body !== null ? JSON.stringify(body) : undefined,
        signal: controller ? controller.signal : undefined
      });
      clearTimeout(timeout);
      let json = null;
      try { json = await res.json(); } catch (e) {}
      if (!res.ok) {
        if (res.status === 401 && token && token === student.getToken()) {
          student._saveSession("", null);
          try { window.dispatchEvent(new CustomEvent("student-auth:expired")); } catch (e) {}
        }
        const err = (json && json.error) || {};
        return { ok: false, status: res.status, code: err.code || "HTTP_ERROR", message: err.message || ("Erreur API (" + res.status + ")"), details: err.details || null, data: null };
      }
      return { ok: true, status: res.status, data: json ? json.data : null, meta: json ? json.meta : null };
    } catch (e) {
      clearTimeout(timeout);
      return { ok: false, status: 0, code: "NETWORK_ERROR", message: "Impossible de joindre le serveur API.", data: null };
    }
  }

  async function fetchQuizzes({ level = "", q = "", page = 1, perPage = 10 } = {}) {
    if (!isEnabled()) return { ok: false, data: [], meta: null };
    const sp = new URLSearchParams({ page: String(page), per_page: String(perPage) });
    if (level) sp.set("level", level);
    if (q) sp.set("q", q);
    const res = await httpGet(`/quizzes?${sp.toString()}`);
    return { ok: res.ok, data: Array.isArray(res.data) ? res.data : [], meta: res.meta || null };
  }

  async function fetchQuizBySlug(slug) {
    if (!isEnabled()) return { ok: false, data: null };
    return httpGet(`/quizzes/${encodeURIComponent(slug)}`);
  }

  async function submitQuiz(slug, answers) {
    return httpRequest("POST", `/quizzes/${encodeURIComponent(slug)}/submit`, { body: { answers } });
  }

  const STUDENT_TOKEN_KEY = "cg-student-token";
  const STUDENT_USER_KEY = "cg-student-user";

  const student = {
    getToken() {
      try { return localStorage.getItem(STUDENT_TOKEN_KEY) || ""; } catch (e) { return ""; }
    },
    getUser() {
      try {
        const raw = localStorage.getItem(STUDENT_USER_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    },
    isLoggedIn() {
      return this.getToken().length > 0;
    },
    _saveSession(token, user) {
      try {
        if (token) localStorage.setItem(STUDENT_TOKEN_KEY, token);
        else localStorage.removeItem(STUDENT_TOKEN_KEY);
        if (user) localStorage.setItem(STUDENT_USER_KEY, JSON.stringify(user));
        else localStorage.removeItem(STUDENT_USER_KEY);
      } catch (e) {}
    },
    async register({ name, email, password }) {
      const res = await httpRequest("POST", "/auth/register", {
        body: { name, email, password, password_confirmation: password }
      });
      if (res.ok && res.data && res.data.token) {
        this._saveSession(res.data.token, res.data.user);
      }
      return res;
    },
    async login({ email, password }) {
      const res = await httpRequest("POST", "/auth/login", { body: { email, password } });
      if (res.ok && res.data && res.data.token) {
        this._saveSession(res.data.token, res.data.user);
      }
      return res;
    },
    async logout() {
      const tok = this.getToken();
      if (tok) await httpRequest("POST", "/auth/logout", { token: tok });
      this._saveSession("", null);
      return { ok: true };
    },
    async fetchProgress() {
      const tok = this.getToken();
      if (!tok) return { ok: false, data: null };
      return httpRequest("GET", "/student/progress", { token: tok });
    },
    async saveProgress(levelId, payload) {
      const tok = this.getToken();
      if (!tok) return { ok: false, data: null };
      return httpRequest("PUT", `/student/progress/${encodeURIComponent(levelId)}`, {
        token: tok,
        body: { payload }
      });
    },
    async fetchMyPayments() {
      const tok = this.getToken();
      if (!tok) return { ok: false, data: null };
      return httpRequest("GET", "/payments/me", { token: tok });
    },
    async checkout({ planCode, provider, phone = "", network = "" }) {
      const tok = this.getToken();
      if (!tok) return { ok: false, data: null, message: "Veuillez vous connecter à votre compte étudiant." };
      const body = { plan_code: planCode, provider };
      if (phone) body.phone = phone;
      if (network) body.network = network;
      return httpRequest("POST", "/payments/checkout", {
        token: tok,
        body
      });
    },
    async verifyPayment(paymentId) {
      const tok = this.getToken();
      if (!tok || !paymentId) return { ok: false, data: null };
      return httpRequest("POST", `/payments/${encodeURIComponent(paymentId)}/verify`, { token: tok });
    },
    async consumePayment(paymentId) {
      const tok = this.getToken();
      if (!tok || !paymentId) return { ok: false, data: null };
      return httpRequest("POST", `/payments/${encodeURIComponent(paymentId)}/consume`, { token: tok });
    }
  };

  async function fetchPlans() {
    if (!isEnabled()) return { ok: false, data: [] };
    const res = await httpGet("/plans");
    if (res.ok && Array.isArray(res.data)) {
      writeCache("plans", res.data);
      return { ok: true, data: res.data };
    }
    const cached = readCache("plans");
    if (Array.isArray(cached)) return { ok: true, data: cached };
    return { ok: false, data: [] };
  }

  async function health() {
    return httpGet("/health");
  }

  window.PUBLIC_API = {
    getBaseUrl,
    setBaseUrl,
    isEnabled,
    fetchLevelBundle,
    fetchFiches,
    fetchFichesPage,
    fetchGlossaryPage,
    fetchCategories,
    fetchQuizzes,
    fetchQuizBySlug,
    submitQuiz,
    fetchPlans,
    student,
    health
  };
})();
