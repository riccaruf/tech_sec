/* store.js — local persistence layer. No account, no backend: everything
   lives in localStorage under a single versioned key. Shape is designed so a
   future SaaS can sync it per-user without changes to the engine. */
'use strict';

const Store = (() => {
  const KEY = 'techsec.v1';

  const defaults = () => ({
    version: 1,
    theme: null,                 // 'light' | 'dark' | null (follow system)
    lang: 'en',                  // 'en' | 'it'
    modules: {},                 // moduleId -> { status, bestScore, attempts, lastAt, quiz: {qid: bool}, review: [qid] }
    lastModule: null,            // resume point
    startedAt: null,
  });

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1) return Object.assign(defaults(), parsed);
      }
    } catch (e) { /* corrupted or unavailable storage: start fresh */ }
    return defaults();
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode etc. */ }
  }

  return {
    get state() { return state; },

    theme(pref) {
      if (pref !== undefined) { state.theme = pref; save(); }
      return state.theme;
    },

    lang(pref) {
      if (pref !== undefined) { state.lang = pref; save(); }
      return state.lang || 'en';
    },

    module(id) {
      if (!state.modules[id]) {
        state.modules[id] = { status: 'locked', bestScore: 0, attempts: 0, lastAt: null, quiz: {}, review: [] };
      }
      return state.modules[id];
    },

    setModule(id, patch) {
      const m = this.module(id);
      Object.assign(m, patch, { lastAt: Date.now() });
      save();
    },

    recordQuiz(id, results /* [{qid, correct}] */, scorePct) {
      const m = this.module(id);
      m.attempts += 1;
      m.lastAt = Date.now();
      if (scorePct > (m.bestScore || 0)) m.bestScore = scorePct;
      for (const r of results) {
        m.quiz[r.qid] = !!r.correct;
        const rev = new Set(m.review || []);
        if (!r.correct) rev.add(r.qid); else rev.delete(r.qid);
        m.review = [...rev];
      }
      save();
    },

    clearReview(id) { this.setModule(id, { review: [] }); },

    touchLast(id) { state.lastModule = id; save(); },

    reset() {
      const theme = state.theme;
      const lang = state.lang;
      state = defaults();
      state.theme = theme;
      state.lang = lang;
      save();
    },
  };
})();
