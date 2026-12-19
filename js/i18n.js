/* i18n.js — UI translations (EN/IT). t(key, vars) returns the string for the
   current language with {var} interpolation; falls back to English, then to
   the key itself. setLang() persists via Store and asks app.js to re-render.
   Static <html> strings are applied by applyStatic() (called from app.js). */
'use strict';

const I18N = (() => {
  const DICT = {
    en: {
      // ---- static (index.html) ----
      'static.title': 'tech_sec — learn cybersecurity, step by step',
      'static.desc': 'A free, open-source visual roadmap for learning cybersecurity from zero to professional. Lessons, quizzes and labs.',
      'static.skip': 'Skip to content',
      'static.brandTitle': 'Back to the roadmap',
      'static.navRoadmap': 'Roadmap',
      'static.navProgress': 'Progress',
      'static.xpTitle': 'Your score',
      'static.themeLabel': 'Switch light/dark theme',
      'static.langLabel': 'Change language',
      'static.footer': 'tech_sec MVP — free & open source. Progress is stored only in your browser.',
      'static.reset': 'Reset all progress',

      // ---- shared status labels ----
      'status.done': 'Completed',
      'status.review': 'Needs review',
      'status.progress': 'In progress',
      'status.next': 'Ready',
      'status.nextFull': 'Ready to start',
      'status.locked': 'Locked',

      // ---- toasts ----
      'toast.locked': 'Locked — finish the prerequisites first',
      'toast.reset': 'All progress reset',
      'toast.lang': 'Language: English',
      'toast.moduleDoneXp': '✓ Module completed — +{xp} XP',
      'toast.moduleDone': '✓ Module completed',
      'toast.qAdded1': '1 question added to review',
      'toast.qAddedN': '{n} questions added to review',

      // ---- module view ----
      'mod.back': '← Back to roadmap',
      'mod.locked': 'That module is locked',
      'mod.level': 'Level {n}',
      'mod.assessment': 'Assessment',
      'mod.lesson': 'Lesson',
      'mod.min': '{n} min',
      'mod.xp': '{n} XP',
      'mod.pass': 'Pass ≥ {p}%',
      'mod.learn': 'What you’ll learn',
      'mod.exercise': 'Exercise',
      'mod.showSolution': 'Show solution',
      'mod.check': 'Check your understanding',
      'mod.quizAnswered': 'Quiz: {a}/{t} answered',
      'mod.onThisPage': 'On this page',
      'mod.quiz': 'Quiz',
      'mod.resume': 'Resume: {title} →',
      'mod.next': 'Next: {title} →',
      'mod.prereq': 'Prerequisites: {names}',
      'mod.reviewCta': 'Add to review queue',
      'mod.reviewRemove': 'Remove from review queue',

      // ---- quiz runner ----
      'quiz.type.mc': 'Multiple choice',
      'quiz.type.tf': 'True / False',
      'quiz.type.scenario': 'Scenario',
      'quiz.countPass': '{n} questions · pass ≥ {p}%',
      'quiz.best1': 'Best {s}% · 1 attempt',
      'quiz.bestN': 'Best {s}% · {n} attempts',
      'quiz.retakeIntro': 'Retake the quiz to improve your score. Questions you answer correctly leave the review queue.',
      'quiz.freshIntro': 'Answer every question, then submit once. You need {p}% to pass.',
      'quiz.start': 'Start quiz →',
      'quiz.retakeStart': 'Retake quiz →',
      'quiz.retakeBtn': 'Retake quiz',
      'quiz.questionOf': 'Question {i} / {n} · {type}',
      'quiz.true': 'True',
      'quiz.false': 'False',
      'quiz.correct': 'Correct!',
      'quiz.notQuite': 'Not quite.',
      'quiz.nextQ': 'Next question →',
      'quiz.seeResults': 'See results →',
      'quiz.scoreLine': '· {c}/{t} correct · pass ≥ {p}%',
      'quiz.passed': '✓ Passed',
      'quiz.notPassed': '✗ Not passed',
      'quiz.wrongKept': 'Wrong answers are kept in your review queue. Study them below, then retake.',
      'quiz.yourAnswer': 'Your answer:',
      'quiz.correctShort': 'Correct:',
      'quiz.backToRoadmap': 'Back to roadmap',

      // ---- review block ----
      'review.heading1': 'Review — 1 question to revisit',
      'review.headingN': 'Review — {n} questions to revisit',
      'review.correctAnswer': 'Correct answer:',

      // ---- roadmap view ----
      'rm.heading': 'Your roadmap',
      'rm.sub': 'Four levels from zero to specialization. Click a node for details, press Enter to open it. Green edges mean the prerequisite is done.',
      'rm.svgLabel': 'Learning roadmap',
      'rm.filterLabel': 'Filter modules by topic',
      'rm.modulesMin': '{n} modules · ~{m} min',
      'rm.assessment': 'ASSESSMENT',
      'rm.subLocked': 'finish prerequisites',
      'rm.subBest': '✓ best {s}%',
      'rm.subReview1': '1 question to review',
      'rm.subReviewN': '{n} questions to review',
      'rm.subAnswered': '{a}/{t} answered',
      'rm.subMinXp': '{m} min · {x} XP',
      'rm.open': 'Open module →',
      'rm.revisit': 'Revisit module →',
      'rm.finishPrereq': 'Finish the prerequisites first',
      'rm.donePill': '✓ done',
      'rm.reviewPill': 'review',
      'rm.detailHint': 'Select a node to see its details.',
      'zone.1': 'LEVEL 1 · FOUNDATIONS',
      'zone.2': 'LEVEL 2 · SECURITY CORE',
      'zone.3': 'LEVEL 3 · SECURITY PRACTICE',
      'zone.4': 'LEVEL 4 · SPECIALIZATION',
      'filter.all': 'All',
      'filter.net': 'Networking',
      'filter.os': 'OS & Scripting',
      'filter.core': 'Security Core',
      'filter.prac': 'Practice',
      'filter.spec': 'Specialization',

      // ---- progress view ----
      'prog.heading': 'Your progress',
      'prog.sub': 'Everything is stored locally in your browser — no account, no server.',
      'prog.xpBig': '{n} XP',
      'prog.xpOf': 'of {t} XP total',
      'prog.modsLine': 'modules completed · {r} in review · {rdy} ready to start',
      'prog.minBig': '{n} min',
      'prog.minLine': 'of ~{t} min estimated study time',
      'prog.thModule': 'Module',
      'prog.thStatus': 'Status',
      'prog.thBest': 'Best',
      'prog.thAttempts': 'Attempts',

      // ---- reset modal ----
      'reset.title': 'Reset all progress?',
      'reset.body': 'This erases every score, attempt and review queue stored in this browser. It cannot be undone.',
      'reset.confirm': 'Yes, reset everything',
      'reset.cancel': 'Cancel',
    },

    it: {
      // ---- static (index.html) ----
      'static.title': 'tech_sec — impara la cybersecurity, passo dopo passo',
      'static.desc': 'Una roadmap visiva gratuita e open source per imparare la cybersecurity da zero fino al livello professionale. Lezioni, quiz e laboratori.',
      'static.skip': 'Vai al contenuto',
      'static.brandTitle': 'Torna alla roadmap',
      'static.navRoadmap': 'Roadmap',
      'static.navProgress': 'Progressi',
      'static.xpTitle': 'Il tuo punteggio',
      'static.themeLabel': 'Cambia tema chiaro/scuro',
      'static.langLabel': 'Cambia lingua',
      'static.footer': 'tech_sec MVP — gratuito e open source. I progressi sono salvati solo nel tuo browser.',
      'static.reset': 'Azzera tutti i progressi',

      // ---- shared status labels ----
      'status.done': 'Completato',
      'status.review': 'Da ripassare',
      'status.progress': 'In corso',
      'status.next': 'Pronto',
      'status.nextFull': 'Pronto per iniziare',
      'status.locked': 'Bloccato',

      // ---- toasts ----
      'toast.locked': 'Bloccato — completa prima i prerequisiti',
      'toast.reset': 'Progressi azzerati',
      'toast.lang': 'Lingua: Italiano',
      'toast.moduleDoneXp': '✓ Modulo completato — +{xp} XP',
      'toast.moduleDone': '✓ Modulo completato',
      'toast.qAdded1': '1 domanda aggiunta al ripasso',
      'toast.qAddedN': '{n} domande aggiunte al ripasso',

      // ---- module view ----
      'mod.back': '← Torna alla roadmap',
      'mod.locked': 'Quel modulo è bloccato',
      'mod.level': 'Livello {n}',
      'mod.assessment': 'Verifica',
      'mod.lesson': 'Lezione',
      'mod.min': '{n} min',
      'mod.xp': '{n} XP',
      'mod.pass': 'Soglia ≥ {p}%',
      'mod.learn': 'Cosa imparerai',
      'mod.exercise': 'Esercizio',
      'mod.showSolution': 'Mostra la soluzione',
      'mod.check': 'Verifica la comprensione',
      'mod.quizAnswered': 'Quiz: {a}/{t} risposte',
      'mod.onThisPage': 'In questa pagina',
      'mod.quiz': 'Quiz',
      'mod.resume': 'Riprendi: {title} →',
      'mod.next': 'Successivo: {title} →',
      'mod.prereq': 'Prerequisiti: {names}',
      'mod.reviewCta': 'Aggiungi alla coda di ripasso',
      'mod.reviewRemove': 'Rimuovi dalla coda di ripasso',

      // ---- quiz runner ----
      'quiz.type.mc': 'Scelta multipla',
      'quiz.type.tf': 'Vero / Falso',
      'quiz.type.scenario': 'Scenario',
      'quiz.countPass': '{n} domande · soglia ≥ {p}%',
      'quiz.best1': 'Migliore {s}% · 1 tentativo',
      'quiz.bestN': 'Migliore {s}% · {n} tentativi',
      'quiz.retakeIntro': 'Riprova il quiz per migliorare il punteggio. Le domande risposte correttamente escono dalla coda di ripasso.',
      'quiz.freshIntro': 'Rispondi a ogni domanda, poi invia una sola volta. Serve {p}% per superare il quiz.',
      'quiz.start': 'Inizia il quiz →',
      'quiz.retakeStart': 'Riprova il quiz →',
      'quiz.retakeBtn': 'Riprova il quiz',
      'quiz.questionOf': 'Domanda {i} di {n} · {type}',
      'quiz.true': 'Vero',
      'quiz.false': 'Falso',
      'quiz.correct': 'Corretto!',
      'quiz.notQuite': 'Non proprio.',
      'quiz.nextQ': 'Domanda successiva →',
      'quiz.seeResults': 'Vedi i risultati →',
      'quiz.scoreLine': '· {c}/{t} corrette · soglia ≥ {p}%',
      'quiz.passed': '✓ Superato',
      'quiz.notPassed': '✗ Non superato',
      'quiz.wrongKept': 'Le risposte sbagliate restano nella coda di ripasso. Studiale qui sotto, poi riprova.',
      'quiz.yourAnswer': 'La tua risposta:',
      'quiz.correctShort': 'Corretta:',
      'quiz.backToRoadmap': 'Torna alla roadmap',

      // ---- review block ----
      'review.heading1': 'Ripasso — 1 domanda da rivedere',
      'review.headingN': 'Ripasso — {n} domande da rivedere',
      'review.correctAnswer': 'Risposta corretta:',

      // ---- roadmap view ----
      'rm.heading': 'La tua roadmap',
      'rm.sub': 'Quattro livelli, dal livello zero alla specializzazione. Clicca un nodo per i dettagli, premi Invio per aprirlo. Gli archi verdi indicano il prerequisito completato.',
      'rm.svgLabel': 'Roadmap di apprendimento',
      'rm.filterLabel': 'Filtra i moduli per argomento',
      'rm.modulesMin': '{n} moduli · ~{m} min',
      'rm.assessment': 'VERIFICA',
      'rm.subLocked': 'completa i prerequisiti',
      'rm.subBest': '✓ migliore {s}%',
      'rm.subReview1': '1 domanda da ripassare',
      'rm.subReviewN': '{n} domande da ripassare',
      'rm.subAnswered': '{a}/{t} risposte',
      'rm.subMinXp': '{m} min · {x} XP',
      'rm.open': 'Apri il modulo →',
      'rm.revisit': 'Ripassa il modulo →',
      'rm.finishPrereq': 'Completa prima i prerequisiti',
      'rm.donePill': '✓ completato',
      'rm.reviewPill': 'ripasso',
      'rm.detailHint': 'Seleziona un nodo per vederne i dettagli.',
      'zone.1': 'LIVELLO 1 · FONDAMENTI',
      'zone.2': 'LIVELLO 2 · NUCLEO DI SICUREZZA',
      'zone.3': 'LIVELLO 3 · PRATICA DI SICUREZZA',
      'zone.4': 'LIVELLO 4 · SPECIALIZZAZIONE',
      'filter.all': 'Tutti',
      'filter.net': 'Reti',
      'filter.os': 'OS & Scripting',
      'filter.core': 'Nucleo sicurezza',
      'filter.prac': 'Pratica',
      'filter.spec': 'Specializzazione',

      // ---- progress view ----
      'prog.heading': 'I tuoi progressi',
      'prog.sub': 'Tutto è salvato localmente nel tuo browser — nessun account, nessun server.',
      'prog.xpBig': '{n} XP',
      'prog.xpOf': 'su {t} XP totali',
      'prog.modsLine': 'moduli completati · {r} da ripassare · {rdy} pronti per iniziare',
      'prog.minBig': '{n} min',
      'prog.minLine': 'su ~{t} min di studio stimati',
      'prog.thModule': 'Modulo',
      'prog.thStatus': 'Stato',
      'prog.thBest': 'Migliore',
      'prog.thAttempts': 'Tentativi',

      // ---- reset modal ----
      'reset.title': 'Azzerare tutti i progressi?',
      'reset.body': 'Questo cancella ogni punteggio, tentativo e coda di ripasso salvati in questo browser. L’operazione non è reversibile.',
      'reset.confirm': 'Sì, azzera tutto',
      'reset.cancel': 'Annulla',
    },
  };

  const lang = () => (Store && Store.lang && Store.lang()) || 'en';

  function t(key, vars) {
    const l = lang();
    let s = (DICT[l] && DICT[l][key]) || DICT.en[key] || key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split('{' + k + '}').join(v);
    return s;
  }

  // Static strings that live in index.html; applied on load and on language change.
  function applyStatic() {
    const set = (sel, fn, val) => { const n = document.querySelector(sel); if (n) fn(n, val); };
    document.documentElement.lang = lang();
    document.title = t('static.title');
    set('meta[name="description"]', (n, v) => n.setAttribute('content', v), t('static.desc'));
    set('.skip', (n, v) => { n.textContent = v; }, t('static.skip'));
    set('#brand', (n, v) => n.setAttribute('title', v), t('static.brandTitle'));
    set('#nav-roadmap', (n, v) => { n.textContent = v; }, t('static.navRoadmap'));
    set('#nav-progress', (n, v) => { n.textContent = v; }, t('static.navProgress'));
    set('#xp-chip', (n, v) => n.setAttribute('title', v), t('static.xpTitle'));
    set('#theme-toggle', (n, v) => { n.setAttribute('aria-label', v); n.setAttribute('title', v); }, t('static.themeLabel'));
    set('#lang-toggle', (n, v) => {
      n.setAttribute('aria-label', v); n.setAttribute('title', v);
      n.textContent = lang().toUpperCase();
    }, t('static.langLabel'));
    set('.foot > span', (n, v) => { n.textContent = v; }, t('static.footer'));
    set('#reset-btn', (n, v) => { n.textContent = v; }, t('static.reset'));
  }

  let onLangChanged = null; // set by app.js: () => re-render current view
  function setLang(l) {
    if (!DICT[l] || l === lang()) return;
    Store.lang(l);
    applyStatic();
    if (onLangChanged) onLangChanged();
  }

  return { t, setLang, applyStatic, langs: Object.keys(DICT), lang, DICT,
           onChange: fn => { onLangChanged = fn; } };
})();