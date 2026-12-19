/* test-engine.js — Node regression harness for js/engine.js (+ store/curriculum).
   Loads the browser files with a localStorage stub and runs pure-logic tests.
   Usage: node /tmp/opencode/test-engine.js   (exit 0 = all pass) */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', 'js');

// --- localStorage stub ---
const mem = new Map();
globalThis.localStorage = {
  getItem: k => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: k => mem.delete(k),
  clear: () => mem.clear(),
};

// --- load browser files (const does not leak from eval: export explicitly) ---
function load(name) {
  const src = fs.readFileSync(path.join(ROOT, name), 'utf8');
  const globalName = name.replace(/\.js$/, '');
  const exported = globalName[0].toUpperCase() + globalName.slice(1); // files declare const Store/Curriculum/Engine
  eval(src + `\nglobalThis.${exported} = ${exported};`);
}
load('store.js');
load('curriculum.js');
load('engine.js');

// --- tiny test framework ---
let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('PASS ' + name); }
  catch (e) { fail++; console.log('FAIL ' + name + ' — ' + e.message); }
}
function eq(a, b, msg) {
  if (a !== b) throw new Error((msg || '') + ` expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
}
function ok(v, msg) { if (!v) throw new Error(msg || 'expected truthy'); }

const C = globalThis.Curriculum, E = globalThis.Engine, S = globalThis.Store;
const first = C.MODULES[0];                       // networking-basics (no prereq)
const locked = C.MODULES.find(m => (m.prereq || []).length > 0); // web-fundamentals
const allAnswers = (mod, wrong) => {
  const a = {};
  for (const q of mod.quiz) a[q.id] = wrong ? (q.type === 'tf' ? !q.answer : (q.answer + 1) % q.options.length) : q.answer;
  return a;
};

console.log('--- 1. initial state ---');
t('18 modules loaded', () => eq(C.MODULES.length, 18));
t('unique module ids', () => eq(new Set(C.MODULES.map(m => m.id)).size, 18));
t('total XP = 2810', () => eq(E.xpTotal(), 2810));
t('total questions = 105', () => eq(C.MODULES.reduce((s, m) => s + m.quiz.length, 0), 105));
t('prereq-free modules are next', () => {
  for (const m of C.MODULES.filter(x => !(x.prereq || []).length)) eq(E.statusOf(m.id), 'next', m.id);
});
t('modules with prereqs are locked', () => eq(E.statusOf(locked.id), 'locked'));
t('xpEarned starts at 0', () => eq(E.xpEarned(), 0));
t('nextModule returns a next-status module', () => ok(E.nextModule() && E.statusOf(E.nextModule().id) === 'next'));
t('canOpen: next yes, locked no', () => { ok(E.canOpen(first.id)); ok(!E.canOpen(locked.id)); });

console.log('--- 2. start() ---');
t('start(next) returns true', () => eq(E.start(first.id), true));
t('status becomes progress', () => eq(E.statusOf(first.id), 'progress'));
t('start is idempotent', () => { E.start(first.id); eq(E.statusOf(first.id), 'progress'); eq(S.module(first.id).attempts, 0); });
t('start(locked) refused', () => { eq(E.start(locked.id), false); eq(E.statusOf(locked.id), 'locked'); });
t('start updates lastModule', () => eq(S.state.lastModule, first.id));

console.log('--- 3. grade() ---');
const q = first.quiz;
const mc = q.find(x => x.type === 'mc'), tf = q.find(x => x.type === 'tf'), sc = q.find(x => x.type === 'scenario');
t('grade mc correct', () => eq(E.grade(mc, mc.answer), true));
t('grade mc wrong', () => eq(E.grade(mc, (mc.answer + 1) % mc.options.length), false));
t('grade tf correct', () => eq(E.grade(tf, tf.answer), true));
t('grade tf wrong', () => eq(E.grade(tf, !tf.answer), false));
t('grade scenario correct', () => eq(E.grade(sc, sc.answer), true));
t('grade missing answer is wrong', () => eq(E.grade(mc, undefined), false));

console.log('--- 4. submitQuiz ---');
t('all-correct passes at 100%', () => {
  const r = E.submitQuiz(first.id, allAnswers(first, false));
  eq(r.scorePct, 100); eq(r.passed, true); eq(r.xp, first.xp);
});
t('passing sets done', () => eq(E.statusOf(first.id), 'done'));
t('review empty after clean pass', () => eq(S.module(first.id).review.length, 0));
t('bestScore recorded', () => eq(S.module(first.id).bestScore, 100));
t('attempts counted', () => eq(S.module(first.id).attempts, 1));
t('all-wrong fails and fills review', () => {
  const r = E.submitQuiz(C.MODULES[1].id, allAnswers(C.MODULES[1], true));
  eq(r.passed, false); eq(r.reviewCount, C.MODULES[1].quiz.length);
});
t('pass threshold is exactly 70%', () => {
  // For any module: k = ceil(70% of n) correct → pass; k-1 → fail (when k>0).
  const mod = C.MODULES[1];
  const n = mod.quiz.length;
  const k = Math.ceil(n * 0.7);
  const a = allAnswers(mod, true);
  for (const q of mod.quiz.slice(0, k)) a[q.id] = q.answer;
  eq(E.submitQuiz(mod.id, a).passed, true, 'k correct');
  a[mod.quiz[k - 1].id] = allAnswers(mod, true)[mod.quiz[k - 1].id]; // undo one
  eq(E.submitQuiz(mod.id, a).passed, false, 'k-1 correct');
});

console.log('--- 5. reopen done module (regression 5b) ---');
const xpBefore = E.xpEarned();
t('start(done) allowed', () => eq(E.start(first.id), true));
t('done not demoted', () => eq(E.statusOf(first.id), 'done'));
t('XP intact after reopen', () => eq(E.xpEarned(), xpBefore));
t('lastModule updated on reopen', () => eq(S.state.lastModule, first.id));
t('re-passing does not double XP', () => {
  E.submitQuiz(first.id, allAnswers(first, false));
  eq(E.xpEarned(), xpBefore);
});

console.log('--- 6. review queue ---');
const m2 = C.get('python-basics'); // fresh module, no prereq, not yet submitted
t('reviewQuestions lists missed ones', () => {
  const missed = m2.quiz.slice(0, 2).map(x => x.id);
  const a = allAnswers(m2, true);
  for (const id of missed) a[id] = m2.quiz.find(x => x.id === id).answer; // fix 2, miss rest
  E.submitQuiz(m2.id, a);
  eq(E.reviewQuestions(m2.id).length, m2.quiz.length - 2);
});
t('status review when review non-empty', () => eq(E.statusOf(m2.id), 'review'));
t('clearReview empties queue', () => { E.clearReview(m2.id); eq(E.reviewQuestions(m2.id).length, 0); });
t('after clear, status progress (attempts>0)', () => eq(E.statusOf(m2.id), 'progress'));
t('re-answer correct removes from review', () => {
  const qid = m2.quiz[0].id;
  S.recordQuiz(m2.id, [{ qid, correct: false }], 0);
  ok(S.module(m2.id).review.includes(qid));
  S.recordQuiz(m2.id, [{ qid, correct: true }], 0);
  ok(!S.module(m2.id).review.includes(qid));
});

console.log('--- 7. unlock chain ---');
t('L1 prereqs done unlocks web-fundamentals', () => {
  for (const id of ['networking-basics', 'linux-windows', 'python-basics']) {
    if (E.statusOf(id) !== 'done') E.submitQuiz(id, allAnswers(C.get(id), false));
  }
  ok(E.canOpen('web-fundamentals'));
});
t('all L1 done unlocks level1-assessment', () => {
  E.submitQuiz('web-fundamentals', allAnswers(C.get('web-fundamentals'), false));
  ok(E.canOpen('level1-assessment'));
});
t('level1-assessment done unlocks security-principles only', () => {
  E.submitQuiz('level1-assessment', allAnswers(C.get('level1-assessment'), false));
  ok(E.canOpen('security-principles'));
  ok(!E.canOpen('crypto-fundamentals')); // also needs security-principles
});
t('security-principles done unlocks L2 branches', () => {
  E.submitQuiz('security-principles', allAnswers(C.get('security-principles'), false));
  for (const id of ['crypto-fundamentals', 'authn-authz', 'owasp-vulns']) {
    ok(E.canOpen(id), id + ' should be open');
  }
});
t('L3 stays locked until level2-assessment', () => {
  ok(!E.canOpen('network-defense'));
  ok(!E.canOpen('blue-team'));
});

console.log('--- 8. XP accounting ---');
t('xpEarned = sum of done modules', () => {
  const expected = C.MODULES.filter(m => E.statusOf(m.id) === 'done').reduce((s, m) => s + m.xp, 0);
  eq(E.xpEarned(), expected);
});
t('answeredCount tracks quiz map', () => {
  const id = 'crypto-fundamentals'; // unlocked but untouched
  eq(E.answeredCount(id), 0);
  S.recordQuiz(id, [{ qid: C.get(id).quiz[0].id, correct: true }], 0);
  eq(E.answeredCount(id), 1);
});

console.log('--- 9. reset ---');
t('reset clears progress', () => {
  E.reset();
  eq(E.xpEarned(), 0);
  eq(E.statusOf(first.id), 'next');
  eq(E.statusOf('blue-team'), 'locked');
});
t('reset keeps theme', () => {
  S.theme('dark');
  E.reset();
  eq(S.theme(), 'dark');
});
t('after reset L1 next again', () => eq(E.statusOf(first.id), 'next'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);