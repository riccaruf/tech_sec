/* engine.js — learning engine: module state machine, quiz grading, XP and
   review queue. Pure logic on top of Store + Curriculum, no DOM: testable
   in Node. State machine per module:
     locked → next → progress → (review) → done
   A module unlocks when every prereq module is 'done'; it becomes 'done'
   when a quiz attempt reaches the module pass threshold (default 70%). */
'use strict';

const Engine = (() => {
  const DEFAULT_PASS = 70;

  /* ---------- state machine ---------- */

  function get(id) {
    const mod = Curriculum.get(id);
    if (!mod) throw new Error('Unknown module: ' + id);
    return mod;
  }

  function prereqsDone(id) {
    return (get(id).prereq || []).every(p => statusOf(p) === 'done');
  }

  // 'done' | 'locked' | 'review' | 'progress' | 'next'
  function statusOf(id) {
    const m = Store.module(id);
    if (m.status === 'done') return 'done';
    if (!prereqsDone(id)) return 'locked';
    if ((m.review || []).length > 0) return 'review';
    if (m.status === 'in-progress' || m.attempts > 0) return 'progress';
    return 'next';
  }

  function canOpen(id) { return statusOf(id) !== 'locked'; }

  // Mark a module as started (idempotent; refuses locked modules).
  // Never demotes a 'done' module: reopening a completed lesson for review
  // must not erase its completion (and with it, its XP).
  function start(id) {
    if (!canOpen(id)) return false;
    if (Store.module(id).status !== 'done') Store.setModule(id, { status: 'in-progress' });
    Store.touchLast(id);
    return true;
  }

  /* ---------- grading ---------- */

  // answers: { qid: chosenIndex (mc/scenario) | boolean (tf) }
  function grade(question, answer) {
    if (question.type === 'tf') return answer === question.answer;
    return answer === question.answer; // mc & scenario: index equality
  }

  function buildResults(mod, answers) {
    return mod.quiz.map(q => ({ qid: q.id, correct: grade(q, answers[q.id]) }));
  }

  function scorePct(results) {
    if (!results.length) return 0;
    const ok = results.filter(r => r.correct).length;
    return Math.round((ok / results.length) * 100);
  }

  /* ---------- quiz submission ---------- */

  // Persists the attempt via Store.recordQuiz, promotes to 'done' when the
  // pass threshold is met. Returns a summary for the UI.
  function submitQuiz(id, answers) {
    const mod = get(id);
    const pass = mod.pass || DEFAULT_PASS;
    const results = buildResults(mod, answers);
    const pct = scorePct(results);
    const passed = pct >= pass;

    Store.recordQuiz(id, results, pct);
    if (passed) Store.setModule(id, { status: 'done' });

    return {
      scorePct: pct,
      passed,
      pass,
      correct: results.filter(r => r.correct).length,
      total: results.length,
      xp: passed ? mod.xp : 0,          // XP is awarded once, on completion
      reviewCount: Store.module(id).review.length,
    };
  }

  /* ---------- review queue ---------- */

  function reviewQuestions(id) {
    const mod = get(id);
    const set = new Set(Store.module(id).review || []);
    return mod.quiz.filter(q => set.has(q.id));
  }

  function clearReview(id) { Store.clearReview(id); }

  /* ---------- XP & progress ---------- */

  function xpEarned() {
    return Curriculum.MODULES
      .filter(m => Store.module(m.id).status === 'done')
      .reduce((s, m) => s + m.xp, 0);
  }

  function xpTotal() {
    return Curriculum.MODULES.reduce((s, m) => s + m.xp, 0);
  }

  // Answered-question count for the in-progress bar (per qid, last answer wins).
  function answeredCount(id) {
    return Object.keys(Store.module(id).quiz || {}).length;
  }

  // First not-started, unlocked module in level order (resume suggestion).
  function nextModule() {
    return Curriculum.MODULES.find(m => statusOf(m.id) === 'next') || null;
  }

  /* ---------- lifecycle ---------- */

  function reset() { Store.reset(); }

  return {
    get, statusOf, canOpen, prereqsDone, start,
    grade, submitQuiz,
    reviewQuestions, clearReview,
    xpEarned, xpTotal, answeredCount, nextModule,
    reset,
  };
})();