/* My Teacher · MT-1-MATH-001 · The Magic of Making Ten
   Pure lesson logic: ten-frame states, bridge-to-20 model, mastery forms,
   scoring and the anonymous local passport record. No DOM, no network. */
(function (root) {
  "use strict";

  const LESSON_ID = "MT-1-MATH-001";
  const LESSON_VERSION = "0.1.0";
  const KNOWN_VERSIONS = Object.freeze(["0.1.0"]);
  const STORAGE_KEY = "my-teacher-mt-1-math-001-v1";
  const MAX_IMPORT_BYTES = 65536;
  const MAX_HISTORY = 200;
  const COMPETENCIES = Object.freeze(["knowledge", "application", "problemSolving", "reflection"]);
  const AWARD = "junior-number-detective";

  const isInt = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const isPlainObject = (o) => o !== null && typeof o === "object" && !Array.isArray(o);
  const pushHistory = (h, entry) => {
    const next = h.concat([entry]);
    return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
  };

  /* ---------- Discover Ten: one ten-frame, two groups ---------- */
  function discoverNew(a) {
    if (!isInt(a, 0, 10)) throw new RangeError("First group must be 0 to 10");
    return Object.freeze({ a, b: 0, history: [] });
  }
  function discoverApply(s, action) {
    let { a, b } = s;
    switch (action) {
      case "addSecond": if (a + b >= 10) return s; b++; break;
      case "removeSecond": if (b === 0) return s; b--; break;
      case "addFirst": if (a + b >= 10) return s; a++; break;
      case "removeFirst": if (a === 0) return s; a--; break;
      default: throw new Error("Unknown action");
    }
    return Object.freeze({ a, b, history: pushHistory(s.history, [s.a, s.b]) });
  }
  function discoverUndo(s) {
    if (!s.history.length) return s;
    const [a, b] = s.history[s.history.length - 1];
    return Object.freeze({ a, b, history: s.history.slice(0, -1) });
  }
  const discoverEmpty = (s) => 10 - s.a - s.b;
  const discoverFull = (s) => s.a + s.b === 10;

  /* ---------- Bridge to Twenty: two frames, move gems to fill ten ---------- */
  const bridgeEligible = (a, b) => isInt(a, 0, 10) && isInt(b, 0, 10) && a + b > 10;
  function bridgeNew(a, b) {
    if (!bridgeEligible(a, b)) throw new RangeError("Bridge needs a and b in 0..10 with a + b > 10");
    return Object.freeze({ a, b, m: 0, history: [] });
  }
  const bridgeMax = (s) => Math.min(s.b, 10 - s.a);
  function bridgeMove(s) {
    if (s.m >= bridgeMax(s)) return s;
    return Object.freeze({ a: s.a, b: s.b, m: s.m + 1, history: pushHistory(s.history, s.m) });
  }
  function bridgeMoveBack(s) {
    if (s.m <= 0) return s;
    return Object.freeze({ a: s.a, b: s.b, m: s.m - 1, history: pushHistory(s.history, s.m) });
  }
  function bridgeUndo(s) {
    if (!s.history.length) return s;
    return Object.freeze({ a: s.a, b: s.b, m: s.history[s.history.length - 1], history: s.history.slice(0, -1) });
  }
  function bridgeView(s) {
    const first = s.a + s.m, second = s.b - s.m, total = s.a + s.b, full = first === 10;
    return {
      first, second, total, full, moved: s.m, need: 10 - s.a,
      equation: full ? "10 + " + second + " = " + total : null,
      chain: full ? s.a + " + " + s.b + " = " + s.a + " + " + s.m + " + " + second + " = 10 + " + second + " = " + total : null
    };
  }

  /* ---------- Random helpers (rng injectable for tests) ---------- */
  function shuffle(list, rng) {
    const r = rng || Math.random, out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

  /* ---------- Mastery forms ---------- */
  const FIXED_FORMS = Object.freeze({
    knowledge: { A: [1, 3, 5, 7, 9], B: [0, 2, 4, 6, 8] },
    application: { A: [2, 4, 6, 8, 10], B: [1, 3, 5, 7, 9] },
    problemSolving: { A: [[8, 5], [9, 4], [6, 7]], B: [[7, 6], [8, 7], [9, 8]] },
    reflection: { A: [8, 5], B: [9, 8] }
  });
  const CONTEXTS = Object.freeze([
    { id: "train", first: "passengers ride on the first train", second: "passengers wait on the platform", unit: "passengers" },
    { id: "shells", first: "shells are in the first box", second: "shells are in a bucket", unit: "shells" },
    { id: "eggs", first: "eggs are in the first carton", second: "eggs are in a basket", unit: "eggs" },
    { id: "gems", first: "gems are in the treasure box", second: "gems are in a pouch", unit: "gems" },
    { id: "seeds", first: "seeds are in the first tray", second: "seeds are in a cup", unit: "seeds" }
  ]);
  // Fresh bridge items stay friendly for Grade 1: both addends 2..9, sum 11..17.
  const BRIDGE_POOL = Object.freeze(
    range(2, 9).flatMap((a) => range(2, 9).filter((b) => a + b > 10 && a + b <= 17).map((b) => [a, b]))
  );

  function pickChoices(correct, candidates, count, lo, hi, rng) {
    const set = [correct];
    for (const c of candidates) if (set.length < count && isInt(c, lo, hi) && !set.includes(c)) set.push(c);
    for (let n = lo; set.length < count && n <= hi; n++) if (!set.includes(n)) set.push(n);
    return shuffle(set, rng);
  }

  function knowledgeItem(a) { return { a, answer: 10 - a }; }
  function applicationItem(a) { return { a, answer: 10 - a }; }
  function problemItem(pair, ctx, rng) {
    const [a, b] = pair, move = 10 - a, leftover = b - move, total = a + b;
    return {
      a, b, context: ctx.id, story: ctx, move, leftover, total,
      leftoverChoices: pickChoices(leftover, [b, leftover + 1, leftover - 1, move], 4, 0, 10, rng),
      totalChoices: pickChoices(total, [10, total + 1, total - 1, 10 + b], 4, 10, 20, rng)
    };
  }
  function reflectionItem(pair, rng) {
    const [a, b] = pair, move = 10 - a, leftover = b - move, total = a + b;
    return {
      a, b, move, leftover, total,
      explanations: shuffle([
        { id: "fill", text: "Move just enough to fill ten, then count the leftovers." },
        { id: "discard", text: "Fill ten and throw the leftovers away." },
        { id: "extra", text: "Fill ten, then add another whole ten." }
      ], rng),
      diagrams: shuffle([
        { id: "fill", tens: 1, ones: leftover, total },
        { id: "discard", tens: 1, ones: 0, total: 10 },
        { id: "extra", tens: 2, ones: leftover, total: 20 + leftover }
      ], rng),
      answer: "fill"
    };
  }

  const itemKey = (kind, item) => (kind === "knowledge" || kind === "application") ? String(item.a) : item.a + "+" + item.b;

  /** attempt 0 → Form A, 1 → Form B, ≥2 → freshly sampled, avoiding the items just revealed. */
  function buildForm(kind, attempt, previousKeys, rng) {
    const prev = new Set(previousKeys || []);
    const ctxs = shuffle(CONTEXTS, rng);
    if (!COMPETENCIES.includes(kind)) throw new Error("Unknown competency");
    if (attempt < 2) {
      const f = FIXED_FORMS[kind][attempt === 0 ? "A" : "B"];
      if (kind === "knowledge") return { kind, form: attempt === 0 ? "A" : "B", items: f.map(knowledgeItem) };
      if (kind === "application") return { kind, form: attempt === 0 ? "A" : "B", items: f.map(applicationItem) };
      if (kind === "problemSolving") return { kind, form: attempt === 0 ? "A" : "B", items: f.map((p, i) => problemItem(p, ctxs[i % ctxs.length], rng)) };
      return { kind, form: attempt === 0 ? "A" : "B", items: [reflectionItem(f, rng)] };
    }
    if (kind === "knowledge" || kind === "application") {
      let pool = range(0, 10).filter((a) => !prev.has(String(a)));
      if (pool.length < 5) pool = range(0, 10);
      const chosen = shuffle(pool, rng).slice(0, 5);
      return { kind, form: "fresh", items: chosen.map(kind === "knowledge" ? knowledgeItem : applicationItem) };
    }
    let pool = BRIDGE_POOL.filter((p) => !prev.has(p[0] + "+" + p[1]));
    if (pool.length < 3) pool = BRIDGE_POOL.slice();
    pool = shuffle(pool, rng);
    if (kind === "reflection") return { kind, form: "fresh", items: [reflectionItem(pool[0], rng)] };
    // Prefer three different totals so the answers vary.
    const chosen = [];
    for (const p of pool) if (chosen.length < 3 && !chosen.some((c) => c[0] + c[1] === p[0] + p[1])) chosen.push(p);
    for (const p of pool) if (chosen.length < 3 && !chosen.includes(p)) chosen.push(p);
    return { kind, form: "fresh", items: chosen.map((p, i) => problemItem(p, ctxs[i % ctxs.length], rng)) };
  }

  /** responses: knowledge → number; application → second-group count; problemSolving → {moved, leftover, total};
      reflection → {explanation, diagram}. Returns null when any item is unanswered. */
  function scoreForm(form, responses) {
    if (!Array.isArray(responses) || responses.length !== form.items.length) return null;
    const results = [];
    for (let i = 0; i < form.items.length; i++) {
      const item = form.items[i], r = responses[i];
      if (r === undefined || r === null) return null;
      if (form.kind === "knowledge" || form.kind === "application") {
        if (!Number.isInteger(r)) return null;
        results.push(r === item.answer);
      } else if (form.kind === "problemSolving") {
        if (!Number.isInteger(r.leftover) || !Number.isInteger(r.total) || !Number.isInteger(r.moved)) return null;
        results.push(r.moved === item.move && r.leftover === item.leftover && r.total === item.total);
      } else {
        if (typeof r.explanation !== "string" || typeof r.diagram !== "string") return null;
        results.push(r.explanation === item.answer && r.diagram === item.answer);
      }
    }
    return { results, passed: results.every(Boolean) };
  }

  /* ---------- Anonymous local passport record ---------- */
  function emptyRecord() {
    return {
      lessonVersion: LESSON_VERSION,
      competencies: { knowledge: false, application: false, problemSolving: false, reflection: false },
      pairs: [], bridge: null, awards: []
    };
  }
  const isMastered = (rec) => COMPETENCIES.every((c) => rec.competencies[c] === true);

  function validBridge(x) {
    if (!isPlainObject(x)) return null;
    const { a, b, moved, remainder, total } = x;
    if (!bridgeEligible(a, b)) return null;
    if (moved !== 10 - a || remainder !== b - moved || total !== a + b) return null;
    return { a, b, moved, remainder, total };
  }

  /** Validates one lesson record; throws on anything malformed. Derived values are recomputed. */
  function validateRecord(raw) {
    if (!isPlainObject(raw)) throw new Error("Record must be an object");
    if (!KNOWN_VERSIONS.includes(raw.lessonVersion)) throw new Error("Unknown lesson version");
    const rec = emptyRecord();
    rec.lessonVersion = raw.lessonVersion;
    if (hasOwn(raw, "competencies")) {
      if (!isPlainObject(raw.competencies)) throw new Error("Bad competencies");
      for (const c of COMPETENCIES) {
        if (!hasOwn(raw.competencies, c)) continue;
        if (typeof raw.competencies[c] !== "boolean") throw new Error("Bad competency flag");
        rec.competencies[c] = raw.competencies[c];
      }
    }
    if (hasOwn(raw, "pairs")) {
      if (!Array.isArray(raw.pairs) || raw.pairs.length > 11) throw new Error("Bad pairs");
      const seen = new Set();
      for (const p of raw.pairs) {
        if (!Array.isArray(p) || p.length !== 2 || !isInt(p[0], 0, 10) || !isInt(p[1], 0, 10) || p[0] + p[1] !== 10) throw new Error("Bad pair");
        seen.add(p[0]);
      }
      rec.pairs = [...seen].sort((x, y) => x - y).map((a) => [a, 10 - a]);
    }
    if (hasOwn(raw, "bridge") && raw.bridge !== null) {
      const br = validBridge(raw.bridge);
      if (!br) throw new Error("Bad bridge");
      rec.bridge = br;
    }
    if (hasOwn(raw, "awards")) {
      if (!Array.isArray(raw.awards) || raw.awards.length > 5 || raw.awards.some((x) => x !== AWARD)) throw new Error("Bad awards");
    }
    // Awards are derived: only a mastered record carries the certificate award.
    rec.awards = isMastered(rec) ? [AWARD] : [];
    return rec;
  }

  /** Parses an exported passport file (text). Shape: {schemaVersion:1, mastered:[ids], lessons:{[LESSON_ID]: record}}. */
  function parsePassport(text) {
    if (typeof text !== "string" || text.length > MAX_IMPORT_BYTES) throw new Error("Invalid file size");
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error("Not a passport file"); }
    if (!isPlainObject(data) || data.schemaVersion !== 1) throw new Error("Unsupported passport");
    if (hasOwn(data, "mastered") && (!Array.isArray(data.mastered) || data.mastered.length > 1000)) throw new Error("Bad mastered list");
    if (!hasOwn(data, "lessons") || !isPlainObject(data.lessons) || !hasOwn(data.lessons, LESSON_ID)) throw new Error("No record for this lesson");
    return validateRecord(data.lessons[LESSON_ID]);
  }

  function mergeRecords(current, incoming) {
    const out = emptyRecord();
    for (const c of COMPETENCIES) out.competencies[c] = current.competencies[c] || incoming.competencies[c];
    const as = new Set(current.pairs.map((p) => p[0]).concat(incoming.pairs.map((p) => p[0])));
    out.pairs = [...as].sort((x, y) => x - y).map((a) => [a, 10 - a]);
    out.bridge = current.bridge || incoming.bridge || null;
    out.awards = isMastered(out) ? [AWARD] : [];
    return out;
  }

  function serializePassport(rec) {
    const r = validateRecord(rec);
    const lessons = {};
    lessons[LESSON_ID] = r;
    return JSON.stringify({ schemaVersion: 1, mastered: isMastered(r) ? [LESSON_ID] : [], lessons }, null, 2);
  }

  const api = Object.freeze({
    LESSON_ID, LESSON_VERSION, STORAGE_KEY, MAX_IMPORT_BYTES, COMPETENCIES, AWARD, FIXED_FORMS, BRIDGE_POOL,
    discoverNew, discoverApply, discoverUndo, discoverEmpty, discoverFull,
    bridgeEligible, bridgeNew, bridgeMax, bridgeMove, bridgeMoveBack, bridgeUndo, bridgeView,
    shuffle, buildForm, scoreForm, itemKey,
    emptyRecord, isMastered, validateRecord, parsePassport, mergeRecords, serializePassport
  });
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MakingTen = api;
})(typeof window !== "undefined" ? window : globalThis);
