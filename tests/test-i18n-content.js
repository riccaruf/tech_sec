/* tests/test-i18n-content.js — coerenza traduzioni curriculum EN/IT.
   Verifica: fallback EN, sostituzione IT, id/tipo/indice risposte identici,
   metadati invariati, cache per lingua.
   Uso: node tests/test-i18n-content.js   (nessuna dipendenza esterna) */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass++; }
  else { fail++; console.error('FAIL: ' + msg); }
}

// --- carica curriculum + traduzioni nello stesso scope ---
const curSrc = fs.readFileSync(path.join(ROOT, 'js/curriculum.js'), 'utf8');
eval(curSrc + '\n; globalThis.Curriculum = Curriculum;');
for (const f of ['curriculum-it-1.js', 'curriculum-it-2.js', 'curriculum-it-3.js']) {
  eval(fs.readFileSync(path.join(ROOT, 'js/' + f), 'utf8'));
}

// --- I18N finto con lingua commutabile ---
let currentLang = 'en';
globalThis.I18N = { lang: () => currentLang };

const C = globalThis.Curriculum;
const L1_IDS = ['networking-basics', 'linux-windows', 'python-basics', 'web-fundamentals', 'level1-assessment'];

// 1) lingua EN: tutto inglese (fallback)
currentLang = 'en';
ok(C.get('networking-basics').title === 'How the Internet Actually Works', 'EN: titolo networking-basics in inglese');
ok(C.MODULES.length === 18, 'EN: 18 moduli');

// 2) lingua IT: i 5 moduli L1 in italiano, il resto in inglese
currentLang = 'it';
ok(C.get('networking-basics').title === 'Come funziona davvero Internet', 'IT: titolo networking-basics tradotto');
ok(C.get('security-principles').title === 'Security Principles & Threat Modeling', 'IT: modulo non tradotto resta in inglese');
// cache: cambio lingua deve invalidare
currentLang = 'en';
ok(C.get('networking-basics').title === 'How the Internet Actually Works', 'cache: ritorno a EN funziona');
currentLang = 'it';
ok(C.get('networking-basics').title === 'Come funziona davvero Internet', 'cache: ritorno a IT funziona');

// 3) per ogni modulo L1 tradotto: struttura identica all'inglese
function enModules() { currentLang = 'en'; const r = C.MODULES.map(m => JSON.parse(JSON.stringify(m))); currentLang = 'it'; return r; }
const en = enModules();
currentLang = 'it';
const it = C.MODULES;

for (const id of L1_IDS) {
  const e = en.find(m => m.id === id);
  const t = it.find(m => m.id === id);
  ok(!!t, id + ': presente in IT');
  if (!t) continue;
  ok(t.level === e.level && t.xp === e.xp && t.minutes === e.minutes && t.pass === e.pass, id + ': metadati identici');
  ok(JSON.stringify(t.prereq) === JSON.stringify(e.prereq), id + ': prereq identici');
  ok(t.kind === e.kind, id + ': kind identico');
  ok(t.objectives.length === e.objectives.length, id + ': stesso numero di obiettivi');
  ok(t.sections.length === e.sections.length, id + ': stesso numero di sezioni');
  t.sections.forEach((s, i) => {
    ok((s.p || []).length === (e.sections[i].p || []).length, id + ' sez ' + i + ': stesso numero di paragrafi');
    ok(!!s.h, id + ' sez ' + i + ': ha titolo h');
  });
  ok(!!t.exercise.title && t.exercise.tasks.length === e.exercise.tasks.length && !!t.exercise.solution, id + ': exercise completo');
  ok(t.quiz.length === e.quiz.length, id + ': stesso numero di domande (' + t.quiz.length + ')');
  t.quiz.forEach((q, i) => {
    const eq = e.quiz[i];
    ok(q.id === eq.id, id + ' q' + i + ': id identico (' + q.id + ')');
    ok(q.type === eq.type, id + ' ' + q.id + ': tipo identico (' + q.type + ')');
    if (q.type === 'tf') {
      ok(typeof q.answer === 'boolean' && q.answer === eq.answer, id + ' ' + q.id + ': risposta tf identica');
    } else {
      ok(Array.isArray(q.options) && q.options.length === eq.options.length, id + ' ' + q.id + ': stesso numero di opzioni');
      ok(q.answer === eq.answer, id + ' ' + q.id + ': indice risposta identico (' + q.answer + ')');
    }
    ok(!!q.explain && q.explain.length > 10, id + ' ' + q.id + ': spiegazione presente');
    if (eq.context !== undefined) ok(q.context !== undefined, id + ' ' + q.id + ': context presente');
  });
}

// 4) nessuna stringa residua in inglese nelle domande tradotte (heuristica: opzioni IT)
currentLang = 'it';
const nb = C.get('networking-basics');
ok(nb.quiz[0].options[1] === 'Il mapping delle porte per il servizio di posta', 'IT: opzione nb1 tradotta');

// 5) sanity: il getter resta consultabile dopo tutti i cambi di lingua
ok(typeof C.MODULES.length === 'number' && C.MODULES.length === 18, 'sanità finale: 18 moduli in IT');

console.log('\n' + pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
