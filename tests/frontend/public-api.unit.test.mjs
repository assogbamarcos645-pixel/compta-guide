import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const PUBLIC_API_SRC = fs.readFileSync(path.join(ROOT, "js", "public-api.js"), "utf8");

function loadPublicApi({ baseUrl = "http://api.test/api/v1", online = true, fetchImpl }) {
  const storage = new Map();
  const events = [];
  const sandbox = {
    URLSearchParams,
    AbortController,
    setTimeout,
    clearTimeout,
    navigator: { onLine: online },
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k)
    },
    CustomEvent: class CustomEvent {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    },
    fetch: fetchImpl || (async () => ({ ok: false, status: 500, json: async () => ({}) })),
    window: {}
  };
  sandbox.window = sandbox;
  sandbox.window.PUBLIC_API_CONFIG = { baseUrl, timeoutMs: 2000 };
  sandbox.window.dispatchEvent = (ev) => events.push(ev);

  vm.runInNewContext(PUBLIC_API_SRC, sandbox, { filename: "js/public-api.js" });
  return { api: sandbox.window.PUBLIC_API, storage, events };
}

test("fetchLevelBundle maps Laravel payload and emits loading -> ready statuses", async () => {
  const { api, events } = loadPublicApi({
    fetchImpl: async (url) => {
      assert.equal(url, "http://api.test/api/v1/levels/l1/bundle");
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: {
            chapters: [{ id: "1", slug: "bilan", title: "Le Bilan", summary: "Intro", is_key: true, minutes: 15, content_html: "<p>OK</p>", recap: ["R1"], position: 1, published: true }],
            exercises: [{ id: "2", slug: "ex-1", type: "journal", chapter_slug: "bilan", title: "Exo 1", difficulty: "Facile", context: "Ctx", position: 1, published: true }],
            quiz_questions: [{ id: "3", question: "Compte caisse ?", options: ["571", "521"], answer_index: 0, explanation: "Classe 5", is_calc: false, chapter_slug: "bilan", published: true }],
            glossary_terms: [{ id: "4", term: "Actif", definition: "Emploi", example: "Matériel", account_ref: "24", published: true }]
          }
        })
      };
    }
  });

  const res = await api.fetchLevelBundle("l1");
  assert.equal(res.ok, true);
  assert.equal(res.source, "laravel");
  assert.equal(res.data.chapters[0].id, "bilan");
  assert.equal(res.data.exercises[0].id, "ex-1");
  assert.equal(res.data.questions[0].q, "Compte caisse ?");
  assert.equal(res.data.glossary[0].term, "Actif");
  assert.deepEqual(events.map((e) => e.detail.state), ["loading", "ready"]);
});

test("fetchLevelBundle falls back to offline cache on network failure and emits error when cache empty", async () => {
  let shouldFail = false;
  const { api, events } = loadPublicApi({
    fetchImpl: async () => {
      if (shouldFail) throw new Error("Network down");
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: { chapters: [{ id: "1", slug: "ch-cache", title: "En cache" }], exercises: [], quiz_questions: [], glossary_terms: [] }
        })
      };
    }
  });

  // 1. Prime cache
  await api.fetchLevelBundle("l1");

  // 2. Network fails -> fallback to cache
  shouldFail = true;
  const cachedRes = await api.fetchLevelBundle("l1");
  assert.equal(cachedRes.ok, true);
  assert.equal(cachedRes.source, "cache");
  assert.equal(cachedRes.data.chapters[0].id, "ch-cache");
  assert.equal(events.at(-1).detail.state, "fallback");

  // 3. Uncached level with network error -> clean error state
  const errRes = await api.fetchLevelBundle("l2");
  assert.equal(errRes.ok, false);
  assert.equal(errRes.source, "local");
  assert.equal(events.at(-1).detail.state, "error");
});

test("fetchFichesPage and fetchGlossaryPage send clean pagination and filter query parameters", async () => {
  const seenUrls = [];
  const { api } = loadPublicApi({
    fetchImpl: async (url) => {
      seenUrls.push(url);
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: [], meta: { current_page: 2, last_page: 2, total: 0 } })
      };
    }
  });

  const fRes = await api.fetchFichesPage({ level: "l1", category: "tva", q: "facture", sort: "title", dir: "desc", page: 2, perPage: 6 });
  assert.equal(fRes.ok, true);
  assert.deepEqual(fRes.data, []);
  assert.match(seenUrls[0], /\/fiches\?.*page=2.*per_page=6.*sort=title.*dir=desc.*level=l1.*category=tva.*q=facture/);

  const gRes = await api.fetchGlossaryPage({ level: "l2", letter: "A", q: "amort", sort: "term", dir: "asc", page: 1, perPage: 12 });
  assert.equal(gRes.ok, true);
  assert.match(seenUrls[1], /\/glossary\?.*page=1.*per_page=12.*sort=term.*dir=asc.*level=l2.*letter=A.*q=amort/);
});
