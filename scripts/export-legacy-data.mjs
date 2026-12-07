#!/usr/bin/env node
/**
 * scripts/export-legacy-data.mjs
 * Inventorie, audite (doublons, champs manquants) et exporte en JSON propre
 * les données pédagogiques actuellement présentes dans data/data-l1.js, data-l2.js et data-l3.js.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const SOURCES = [
  { level: "l1", file: "data/data-l1.js", globalName: "COURSE" },
  { level: "l2", file: "data/data-l2.js", globalName: "LEVELS.l2" },
  { level: "l3", file: "data/data-l3.js", globalName: "LEVELS.l3" }
];

const OUT_DIR = path.join(ROOT, "api", "storage", "app", "migration");
fs.mkdirSync(OUT_DIR, { recursive: true });

const sandbox = { window: {}, console };
sandbox.globalThis = sandbox;
sandbox.window.LEVELS = {};
const ctx = vm.createContext(sandbox);

for (const src of SOURCES) {
  const fullPath = path.join(ROOT, src.file);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Fichier source introuvable : ${src.file}`);
  }
  const code = fs.readFileSync(fullPath, "utf8");
  vm.runInContext(code, ctx, { filename: src.file });
}

const rawByLevel = {
  l1: {
    source: "data/data-l1.js",
    title: "Comptabilité Générale I",
    subtitle: "Initiation & opérations courantes",
    chapters: sandbox.window.COURSE?.chapters || [],
    exercises: sandbox.window.COURSE?.exercises || [],
    questions: sandbox.window.COURSE?.questions || [],
    glossary: sandbox.window.COURSE?.glossary || [],
    accounts: sandbox.window.COURSE?.accounts || [],
    traps: sandbox.window.COURSE?.traps || [],
    trueFalse: sandbox.window.COURSE?.trueFalse || [],
    directQuestions: sandbox.window.COURSE?.directQuestions || [],
    speedCoding: sandbox.window.COURSE?.speedCoding || []
  },
  l2: {
    source: "data/data-l2.js",
    title: sandbox.window.LEVELS?.l2?.title || "Comptabilité Générale II",
    subtitle: sandbox.window.LEVELS?.l2?.subtitle || "Travaux d'inventaire",
    chapters: sandbox.window.LEVELS?.l2?.chapters || [],
    exercises: sandbox.window.LEVELS?.l2?.exercises || [],
    questions: sandbox.window.LEVELS?.l2?.questions || [],
    glossary: sandbox.window.LEVELS?.l2?.glossary || [],
    accounts: sandbox.window.LEVELS?.l2?.extraAccounts || [],
    traps: sandbox.window.LEVELS?.l2?.traps || [],
    trueFalse: sandbox.window.LEVELS?.l2?.trueFalse || [],
    directQuestions: sandbox.window.LEVELS?.l2?.directQuestions || [],
    speedCoding: sandbox.window.LEVELS?.l2?.speedCoding || []
  },
  l3: {
    source: "data/data-l3.js",
    title: sandbox.window.LEVELS?.l3?.title || "Comptabilité des Sociétés",
    subtitle: sandbox.window.LEVELS?.l3?.subtitle || "Opérations de haut de bilan",
    chapters: sandbox.window.LEVELS?.l3?.chapters || [],
    exercises: sandbox.window.LEVELS?.l3?.exercises || [],
    questions: sandbox.window.LEVELS?.l3?.questions || [],
    glossary: sandbox.window.LEVELS?.l3?.glossary || [],
    accounts: sandbox.window.LEVELS?.l3?.extraAccounts || [],
    traps: sandbox.window.LEVELS?.l3?.traps || [],
    trueFalse: sandbox.window.LEVELS?.l3?.trueFalse || [],
    directQuestions: sandbox.window.LEVELS?.l3?.directQuestions || [],
    speedCoding: sandbox.window.LEVELS?.l3?.speedCoding || []
  }
};

const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const inventory = {
  generated_at: new Date().toISOString(),
  sources: {},
  totals: {
    courses: 3,
    chapters: 0,
    exercises: 0,
    quiz_questions: 0,
    glossary_terms: 0,
    accounts_local: 0,
    traps_local: 0,
    true_false_local: 0,
    direct_questions_local: 0,
    speed_coding_local: 0
  },
  duplicates: {
    chapter_slugs: [],
    exercise_slugs: [],
    glossary_terms: [],
    quiz_questions: []
  },
  missing_fields: {
    chapters: {},
    exercises: {},
    quiz_questions: {},
    glossary_terms: {}
  }
};

const bumpMissing = (entity, field) => {
  inventory.missing_fields[entity][field] = (inventory.missing_fields[entity][field] || 0) + 1;
};

const seenChapterSlugs = new Map();
const seenExerciseSlugs = new Map();
const seenGlossaryTerms = new Map();
const seenQuestions = new Map();

const exportPayload = {
  generated_at: inventory.generated_at,
  schema_version: 1,
  courses: [],
  chapters: [],
  exercises: [],
  quiz_questions: [],
  glossary_terms: []
};

for (const [lvl, data] of Object.entries(rawByLevel)) {
  inventory.sources[lvl] = {
    file: data.source,
    chapters: data.chapters.length,
    exercises: data.exercises.length,
    quiz_questions: data.questions.length,
    glossary_terms: data.glossary.length,
    accounts_local: data.accounts.length,
    traps_local: data.traps.length,
    true_false_local: data.trueFalse.length,
    direct_questions_local: data.directQuestions.length,
    speed_coding_local: data.speedCoding.length
  };

  inventory.totals.chapters += data.chapters.length;
  inventory.totals.exercises += data.exercises.length;
  inventory.totals.quiz_questions += data.questions.length;
  inventory.totals.glossary_terms += data.glossary.length;
  inventory.totals.accounts_local += data.accounts.length;
  inventory.totals.traps_local += data.traps.length;
  inventory.totals.true_false_local += data.trueFalse.length;
  inventory.totals.direct_questions_local += data.directQuestions.length;
  inventory.totals.speed_coding_local += data.speedCoding.length;

  exportPayload.courses.push({
    level_code: lvl,
    slug: `cours-${lvl}-syscohada`,
    title: data.title,
    summary: data.subtitle,
    description: `${data.title} — ${data.subtitle} (importé depuis ${data.source}).`,
    position: lvl === "l1" ? 1 : lvl === "l2" ? 2 : 3,
    status: "published",
    source_file: data.source
  });

  data.chapters.forEach((ch, idx) => {
    const slug = String(ch.id || "").trim();
    if (seenChapterSlugs.has(slug)) {
      inventory.duplicates.chapter_slugs.push({ slug, first: seenChapterSlugs.get(slug), duplicate: `${lvl}:${data.source}` });
    } else if (slug) {
      seenChapterSlugs.set(slug, `${lvl}:${data.source}`);
    }
    if (!ch.summary) bumpMissing("chapters", "summary");
    if (!ch.minutes) bumpMissing("chapters", "minutes");
    if (!Array.isArray(ch.recap) || ch.recap.length === 0) bumpMissing("chapters", "recap");
    if (!ch.content) bumpMissing("chapters", "content_html");

    exportPayload.chapters.push({
      level_id: lvl,
      course_slug: `cours-${lvl}-syscohada`,
      slug,
      position: idx + 1,
      title: ch.title || "",
      summary: ch.summary || "",
      minutes: Number(ch.minutes) || 10,
      is_key: !!ch.key,
      content_html: ch.content || "",
      recap: Array.isArray(ch.recap) ? ch.recap : [],
      status: "published",
      published: true,
      source_file: data.source
    });
  });

  data.exercises.forEach((ex, idx) => {
    const slug = String(ex.id || "").trim();
    if (seenExerciseSlugs.has(slug)) {
      inventory.duplicates.exercise_slugs.push({ slug, first: seenExerciseSlugs.get(slug), duplicate: `${lvl}:${data.source}` });
    } else if (slug) {
      seenExerciseSlugs.set(slug, `${lvl}:${data.source}`);
    }
    if (!ex.ch) bumpMissing("exercises", "chapter_slug");
    if (!ex.context) bumpMissing("exercises", "context");
    if (!ex.correction_html) bumpMissing("exercises", "correction_html");
    if (!ex.category) bumpMissing("exercises", "category_id");

    const { id, title, type, ch, level, source, context, ...extraPayload } = ex;
    exportPayload.exercises.push({
      level_id: lvl,
      course_slug: `cours-${lvl}-syscohada`,
      slug,
      chapter_slug: ch || "",
      type: type || "journal",
      difficulty: level || "Intermédiaire",
      source: source || "",
      title: title || "",
      context: context || "",
      statement_html: context || "",
      payload: extraPayload,
      position: idx + 1,
      status: "published",
      published: true,
      correction_public: true,
      source_file: data.source
    });
  });

  data.questions.forEach((q, idx) => {
    const key = norm(q.q);
    if (seenQuestions.has(key)) {
      inventory.duplicates.quiz_questions.push({ question: q.q, first: seenQuestions.get(key), duplicate: `${lvl}:${data.source}` });
    } else if (key) {
      seenQuestions.set(key, `${lvl}:${data.source}`);
    }
    if (!q.e) bumpMissing("quiz_questions", "explanation");
    if (!q.ch) bumpMissing("quiz_questions", "chapter_slug");

    exportPayload.quiz_questions.push({
      level_id: lvl,
      chapter_slug: q.ch || "",
      question: q.q || "",
      options: Array.isArray(q.o) ? q.o : [],
      answer_index: Number(q.a) || 0,
      explanation: q.e || "",
      is_calc: !!q.calc,
      position: idx + 1,
      published: true,
      source_file: data.source
    });
  });

  data.glossary.forEach((g) => {
    const key = norm(g.term);
    if (seenGlossaryTerms.has(key)) {
      inventory.duplicates.glossary_terms.push({ term: g.term, first: seenGlossaryTerms.get(key), duplicate: `${lvl}:${data.source}` });
    } else if (key) {
      seenGlossaryTerms.set(key, `${lvl}:${data.source}`);
    }
    if (!g.example) bumpMissing("glossary_terms", "example");
    if (!g.account) bumpMissing("glossary_terms", "account_ref");
    if (!g.category) bumpMissing("glossary_terms", "category_id");

    exportPayload.glossary_terms.push({
      level_id: lvl,
      term: g.term || "",
      definition: g.def || "",
      example: g.example || "",
      account_ref: g.account || "",
      status: "published",
      published: true,
      source_file: data.source
    });
  });
}

const exportFile = path.join(OUT_DIR, "legacy-export.json");
const reportFile = path.join(OUT_DIR, "legacy-inventory-report.json");
fs.writeFileSync(exportFile, JSON.stringify(exportPayload, null, 2), "utf8");
fs.writeFileSync(reportFile, JSON.stringify(inventory, null, 2), "utf8");

console.log(JSON.stringify({
  export_file: path.relative(ROOT, exportFile),
  inventory_report: path.relative(ROOT, reportFile),
  totals: inventory.totals,
  duplicates_count: {
    chapter_slugs: inventory.duplicates.chapter_slugs.length,
    exercise_slugs: inventory.duplicates.exercise_slugs.length,
    glossary_terms: inventory.duplicates.glossary_terms.length,
    quiz_questions: inventory.duplicates.quiz_questions.length
  },
  duplicates: inventory.duplicates,
  missing_fields: inventory.missing_fields
}, null, 2));
