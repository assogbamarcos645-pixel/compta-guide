/* ============================================================
   js/api.js — Couche API REST & CRUD complet (Supabase PostgREST)
   Gestion progressive du contenu pédagogique + fallback hors-ligne
   ============================================================ */

(() => {
  "use strict";

  const CACHE_PREFIX = "cg-api-cache-v1-";

  const getClient = () => (window.AUTH && typeof window.AUTH.getClient === "function" ? window.AUTH.getClient() : null);
  const getUserId = () => {
    const u = window.AUTH && typeof window.AUTH.getUser === "function" ? window.AUTH.getUser() : null;
    return u ? u.id : null;
  };

  const readCache = (key) => {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  };

  const writeCache = (key, value) => {
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(value));
    } catch (e) {}
  };

  const emitSync = (state) => {
    try {
      window.dispatchEvent(new CustomEvent("auth:sync", { detail: { state } }));
    } catch (e) {}
  };

  const slugify = (str) =>
    String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || ("item-" + Date.now());

  // Adaptateurs BDD <-> Format interne de l'application
  const mapChapterFromDb = (row) => ({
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

  const mapExerciseFromDb = (row) => {
    const extra = row.payload && typeof row.payload === "object" ? row.payload : {};
    return {
      ...extra,
      _dbId: row.id,
      id: row.slug,
      type: row.type || extra.type || "journal",
      ch: row.chapter_id || extra.ch || "",
      title: row.title,
      level: row.difficulty || extra.level || "Intermédiaire",
      source: row.source || extra.source || "",
      context: row.context || extra.context || "",
      position: Number(row.position) || 0,
      published: row.published !== false
    };
  };

  const mapQuestionFromDb = (row) => ({
    _dbId: row.id,
    q: row.question,
    o: Array.isArray(row.options) ? row.options : [],
    a: Number(row.answer_index) || 0,
    e: row.explanation || "",
    calc: !!row.is_calc,
    ch: row.chapter_id || "",
    published: row.published !== false
  });

  const mapGlossaryFromDb = (row) => ({
    _dbId: row.id,
    term: row.term,
    def: row.definition || "",
    account: row.account_ref || "",
    published: row.published !== false
  });

  const safeQuery = async (fn, fallbackVal) => {
    const client = getClient();
    if (!client) return { ok: false, data: fallbackVal, error: "Supabase non configuré" };
    try {
      const res = await fn(client);
      if (res.error) return { ok: false, data: fallbackVal, error: res.error.message || "Erreur API" };
      return { ok: true, data: res.data, error: null };
    } catch (e) {
      return { ok: false, data: fallbackVal, error: (e && e.message) || "Erreur réseau" };
    }
  };

  /* ── CRUD Chapitres ─────────────────────────────────────── */
  const chapters = {
    async list(levelId, { includeDrafts = false } = {}) {
      const res = await safeQuery((c) => {
        let q = c.from("chapters").select("*").eq("level_id", levelId).order("position", { ascending: true }).order("created_at", { ascending: true });
        if (!includeDrafts) q = q.eq("published", true);
        return q;
      }, []);
      if (res.ok) return { ok: true, data: (res.data || []).map(mapChapterFromDb), error: null };
      return res;
    },
    async create(payload) {
      emitSync("syncing");
      const row = {
        level_id: payload.levelId || "l1",
        slug: slugify(payload.slug || payload.title),
        position: Number(payload.position) || 0,
        title: String(payload.title || "").trim(),
        summary: String(payload.summary || "").trim(),
        minutes: Number(payload.minutes) || 10,
        is_key: !!payload.key,
        content_html: String(payload.content || ""),
        recap: Array.isArray(payload.recap) ? payload.recap : [],
        published: payload.published !== false,
        created_by: getUserId(),
        updated_at: new Date().toISOString()
      };
      const res = await safeQuery((c) => c.from("chapters").insert(row).select().single(), null);
      emitSync(res.ok ? "synced" : "offline");
      return res.ok ? { ok: true, data: mapChapterFromDb(res.data), error: null } : res;
    },
    async update(dbId, payload) {
      emitSync("syncing");
      const row = {
        slug: slugify(payload.slug || payload.title),
        position: Number(payload.position) || 0,
        title: String(payload.title || "").trim(),
        summary: String(payload.summary || "").trim(),
        minutes: Number(payload.minutes) || 10,
        is_key: !!payload.key,
        content_html: String(payload.content || ""),
        recap: Array.isArray(payload.recap) ? payload.recap : [],
        published: payload.published !== false,
        updated_at: new Date().toISOString()
      };
      const res = await safeQuery((c) => c.from("chapters").update(row).eq("id", dbId).select().single(), null);
      emitSync(res.ok ? "synced" : "offline");
      return res.ok ? { ok: true, data: mapChapterFromDb(res.data), error: null } : res;
    },
    async remove(dbId) {
      emitSync("syncing");
      const res = await safeQuery((c) => c.from("chapters").delete().eq("id", dbId), null);
      emitSync(res.ok ? "synced" : "offline");
      return res;
    }
  };

  /* ── CRUD Exercices ─────────────────────────────────────── */
  const exercises = {
    async list(levelId, { includeDrafts = false } = {}) {
      const res = await safeQuery((c) => {
        let q = c.from("exercises").select("*").eq("level_id", levelId).order("position", { ascending: true }).order("created_at", { ascending: true });
        if (!includeDrafts) q = q.eq("published", true);
        return q;
      }, []);
      if (res.ok) return { ok: true, data: (res.data || []).map(mapExerciseFromDb), error: null };
      return res;
    },
    async create(payload) {
      emitSync("syncing");
      const row = {
        level_id: payload.levelId || "l1",
        slug: slugify(payload.slug || payload.title),
        position: Number(payload.position) || 0,
        title: String(payload.title || "").trim(),
        type: ["journal", "bilan", "compte", "facture"].includes(payload.type) ? payload.type : "journal",
        chapter_id: String(payload.ch || "").trim(),
        difficulty: String(payload.level || "Intermédiaire").trim(),
        source: String(payload.source || "").trim(),
        context: String(payload.context || "").trim(),
        payload: payload.payload && typeof payload.payload === "object" ? payload.payload : {},
        published: payload.published !== false,
        created_by: getUserId(),
        updated_at: new Date().toISOString()
      };
      const res = await safeQuery((c) => c.from("exercises").insert(row).select().single(), null);
      emitSync(res.ok ? "synced" : "offline");
      return res.ok ? { ok: true, data: mapExerciseFromDb(res.data), error: null } : res;
    },
    async update(dbId, payload) {
      emitSync("syncing");
      const row = {
        slug: slugify(payload.slug || payload.title),
        position: Number(payload.position) || 0,
        title: String(payload.title || "").trim(),
        type: ["journal", "bilan", "compte", "facture"].includes(payload.type) ? payload.type : "journal",
        chapter_id: String(payload.ch || "").trim(),
        difficulty: String(payload.level || "Intermédiaire").trim(),
        source: String(payload.source || "").trim(),
        context: String(payload.context || "").trim(),
        payload: payload.payload && typeof payload.payload === "object" ? payload.payload : {},
        published: payload.published !== false,
        updated_at: new Date().toISOString()
      };
      const res = await safeQuery((c) => c.from("exercises").update(row).eq("id", dbId).select().single(), null);
      emitSync(res.ok ? "synced" : "offline");
      return res.ok ? { ok: true, data: mapExerciseFromDb(res.data), error: null } : res;
    },
    async remove(dbId) {
      emitSync("syncing");
      const res = await safeQuery((c) => c.from("exercises").delete().eq("id", dbId), null);
      emitSync(res.ok ? "synced" : "offline");
      return res;
    }
  };

  /* ── CRUD Quiz ──────────────────────────────────────────── */
  const quiz = {
    async list(levelId, { includeDrafts = false } = {}) {
      const res = await safeQuery((c) => {
        let q = c.from("quiz_questions").select("*").eq("level_id", levelId).order("created_at", { ascending: true });
        if (!includeDrafts) q = q.eq("published", true);
        return q;
      }, []);
      if (res.ok) return { ok: true, data: (res.data || []).map(mapQuestionFromDb), error: null };
      return res;
    },
    async create(payload) {
      emitSync("syncing");
      const row = {
        level_id: payload.levelId || "l1",
        chapter_id: String(payload.ch || "").trim(),
        question: String(payload.q || "").trim(),
        options: Array.isArray(payload.o) ? payload.o : [],
        answer_index: Number(payload.a) || 0,
        explanation: String(payload.e || "").trim(),
        is_calc: !!payload.calc,
        published: payload.published !== false,
        created_by: getUserId(),
        updated_at: new Date().toISOString()
      };
      const res = await safeQuery((c) => c.from("quiz_questions").insert(row).select().single(), null);
      emitSync(res.ok ? "synced" : "offline");
      return res.ok ? { ok: true, data: mapQuestionFromDb(res.data), error: null } : res;
    },
    async update(dbId, payload) {
      emitSync("syncing");
      const row = {
        chapter_id: String(payload.ch || "").trim(),
        question: String(payload.q || "").trim(),
        options: Array.isArray(payload.o) ? payload.o : [],
        answer_index: Number(payload.a) || 0,
        explanation: String(payload.e || "").trim(),
        is_calc: !!payload.calc,
        published: payload.published !== false,
        updated_at: new Date().toISOString()
      };
      const res = await safeQuery((c) => c.from("quiz_questions").update(row).eq("id", dbId).select().single(), null);
      emitSync(res.ok ? "synced" : "offline");
      return res.ok ? { ok: true, data: mapQuestionFromDb(res.data), error: null } : res;
    },
    async remove(dbId) {
      emitSync("syncing");
      const res = await safeQuery((c) => c.from("quiz_questions").delete().eq("id", dbId), null);
      emitSync(res.ok ? "synced" : "offline");
      return res;
    }
  };

  /* ── CRUD Glossaire ─────────────────────────────────────── */
  const glossary = {
    async list(levelId, { includeDrafts = false } = {}) {
      const res = await safeQuery((c) => {
        let q = c.from("glossary_terms").select("*").eq("level_id", levelId).order("term", { ascending: true });
        if (!includeDrafts) q = q.eq("published", true);
        return q;
      }, []);
      if (res.ok) return { ok: true, data: (res.data || []).map(mapGlossaryFromDb), error: null };
      return res;
    },
    async create(payload) {
      emitSync("syncing");
      const row = {
        level_id: payload.levelId || "l1",
        term: String(payload.term || "").trim(),
        account_ref: String(payload.account || "").trim(),
        definition: String(payload.def || "").trim(),
        published: payload.published !== false,
        created_by: getUserId(),
        updated_at: new Date().toISOString()
      };
      const res = await safeQuery((c) => c.from("glossary_terms").insert(row).select().single(), null);
      emitSync(res.ok ? "synced" : "offline");
      return res.ok ? { ok: true, data: mapGlossaryFromDb(res.data), error: null } : res;
    },
    async update(dbId, payload) {
      emitSync("syncing");
      const row = {
        term: String(payload.term || "").trim(),
        account_ref: String(payload.account || "").trim(),
        definition: String(payload.def || "").trim(),
        published: payload.published !== false,
        updated_at: new Date().toISOString()
      };
      const res = await safeQuery((c) => c.from("glossary_terms").update(row).eq("id", dbId).select().single(), null);
      emitSync(res.ok ? "synced" : "offline");
      return res.ok ? { ok: true, data: mapGlossaryFromDb(res.data), error: null } : res;
    },
    async remove(dbId) {
      emitSync("syncing");
      const res = await safeQuery((c) => c.from("glossary_terms").delete().eq("id", dbId), null);
      emitSync(res.ok ? "synced" : "offline");
      return res;
    }
  };

  /* ── Gestion des Utilisateurs (Admin) ───────────────────── */
  const users = {
    async list() {
      return safeQuery((c) =>
        c.from("profiles")
          .select("id, full_name, email, role, plan, created_at, updated_at")
          .order("created_at", { ascending: false })
          .limit(200),
      []);
    },
    async updateRoleAndPlan(userId, { role, plan }) {
      emitSync("syncing");
      const patch = { updated_at: new Date().toISOString() };
      if (["student", "teacher", "admin"].includes(role)) patch.role = role;
      if (["free", "premium"].includes(plan)) patch.plan = plan;
      const res = await safeQuery((c) => c.from("profiles").update(patch).eq("id", userId).select().single(), null);
      emitSync(res.ok ? "synced" : "offline");
      return res;
    }
  };

  /* ── Chargement dynamique d'un niveau (BDD -> cache -> fallback local) ── */
  async function loadLevelContent(levelId) {
    const cacheKey = "level-" + levelId;
    const [ch, ex, qz, gl] = await Promise.all([
      chapters.list(levelId),
      exercises.list(levelId),
      quiz.list(levelId),
      glossary.list(levelId)
    ]);
    if (ch.ok || ex.ok || qz.ok || gl.ok) {
      const bundle = {
        chapters: ch.ok ? ch.data : [],
        exercises: ex.ok ? ex.data : [],
        questions: qz.ok ? qz.data : [],
        glossary: gl.ok ? gl.data : [],
        loadedAt: Date.now()
      };
      writeCache(cacheKey, bundle);
      return { ok: true, source: "api", data: bundle };
    }
    const cached = readCache(cacheKey);
    if (cached) return { ok: true, source: "cache", data: cached };
    return { ok: false, source: "local", data: null };
  }

  /* ── Migration progressive : importer les données locales vers PostgreSQL ── */
  async function seedLevel(levelId, levelData) {
    const client = getClient();
    if (!client) return { ok: false, error: "Supabase non configuré." };
    const uid = getUserId();
    const now = new Date().toISOString();
    const counts = { chapters: 0, exercises: 0, questions: 0, glossary: 0 };

    try {
      emitSync("syncing");

      // 1. Chapitres
      const chRows = (levelData.chapters || []).map((c, idx) => ({
        level_id: levelId,
        slug: c.id || slugify(c.title),
        position: idx,
        title: c.title,
        summary: c.summary || "",
        minutes: Number(c.minutes) || 10,
        is_key: !!c.key,
        content_html: c.content || "",
        recap: Array.isArray(c.recap) ? c.recap : [],
        published: true,
        created_by: uid,
        updated_at: now
      }));
      if (chRows.length) {
        const { error } = await client.from("chapters").upsert(chRows, { onConflict: "level_id,slug" });
        if (error) throw error;
        counts.chapters = chRows.length;
      }

      // 2. Exercices
      const exRows = (levelData.exercises || []).map((e, idx) => {
        const { id, type, ch, title, level, source, context, ...rest } = e;
        return {
          level_id: levelId,
          slug: id || slugify(title),
          position: idx,
          title: title || "Exercice",
          type: ["journal", "bilan", "compte", "facture"].includes(type) ? type : "journal",
          chapter_id: ch || "",
          difficulty: level || "Intermédiaire",
          source: source || "",
          context: context || "",
          payload: rest,
          published: true,
          created_by: uid,
          updated_at: now
        };
      });
      if (exRows.length) {
        const { error } = await client.from("exercises").upsert(exRows, { onConflict: "level_id,slug" });
        if (error) throw error;
        counts.exercises = exRows.length;
      }

      // 3. Quiz (insérer uniquement si la table est vide pour ce niveau afin d'éviter les doublons)
      const existingQ = await client.from("quiz_questions").select("id", { count: "exact", head: true }).eq("level_id", levelId);
      if (!existingQ.error && (existingQ.count || 0) === 0 && (levelData.questions || []).length) {
        const qRows = levelData.questions.map((q) => ({
          level_id: levelId,
          chapter_id: q.ch || "",
          question: q.q,
          options: Array.isArray(q.o) ? q.o : [],
          answer_index: Number(q.a) || 0,
          explanation: q.e || "",
          is_calc: !!q.calc,
          published: true,
          created_by: uid,
          updated_at: now
        }));
        const { error } = await client.from("quiz_questions").insert(qRows);
        if (error) throw error;
        counts.questions = qRows.length;
      }

      // 4. Glossaire
      const glRows = (levelData.glossary || []).map((g) => ({
        level_id: levelId,
        term: g.term,
        account_ref: g.account || "",
        definition: g.def || "",
        published: true,
        created_by: uid,
        updated_at: now
      }));
      if (glRows.length) {
        const { error } = await client.from("glossary_terms").upsert(glRows, { onConflict: "level_id,term" });
        if (error) throw error;
        counts.glossary = glRows.length;
      }

      emitSync("synced");
      return { ok: true, counts, error: null };
    } catch (e) {
      emitSync("offline");
      return { ok: false, counts, error: (e && e.message) || "Erreur lors de l'importation." };
    }
  }

  async function checkHealth() {
    const client = getClient();
    if (!client) return { connected: false, tablesReady: false, error: "Client Supabase inactif" };
    try {
      const { error } = await client.from("chapters").select("id", { count: "exact", head: true });
      if (error) return { connected: true, tablesReady: false, error: error.message };
      return { connected: true, tablesReady: true, error: null };
    } catch (e) {
      return { connected: false, tablesReady: false, error: (e && e.message) || "Hors-ligne" };
    }
  }

  window.API = {
    chapters,
    exercises,
    quiz,
    glossary,
    users,
    loadLevelContent,
    seedLevel,
    checkHealth,
    slugify
  };
})();
