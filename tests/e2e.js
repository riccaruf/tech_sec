/* tests/e2e.js — end-to-end smoke test, run in a real browser (headless
   chromium, see tests/make-e2e.js + the run command in tests/README).
   Simulates a user through the DOM only: roadmap render, locked-node toast,
   pass a quiz, fail a quiz (review queue), revisit a done module, progress
   view, theme toggle, reset. Results land in <pre id="e2e-results"> so
   `chromium --dump-dom` can capture them. */
'use strict';
(() => {
  const out = [];
  const ok = (cond, label) => out.push((cond ? 'PASS ' : 'FAIL ') + label);
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const click = elm => elm.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const node = id => $('#roadmap-svg .node[data-id="' + id + '"]');
  // First click selects; a second click (only if the module did not open yet) opens it.
  const openModule = id => {
    click(node(id));
    if (!document.querySelector('.modhead')) click(node(id));
  };
  const correctPos = q => q.type === 'tf' ? (q.answer ? 0 : 1) : q.answer;
  const wrongPos = q => q.type === 'tf' ? (q.answer ? 1 : 0) : (q.answer + 1) % q.options.length;

  // Open a module (if not already open) and answer its whole quiz
  // (all-correct, or all-wrong).
  function runQuiz(id, wrong) {
    if (!document.querySelector('.modhead')) openModule(id);
    click($('.quizfoot .btn.primary')); // Start quiz
    const mod = Curriculum.get(id);
    for (const q of mod.quiz) {
      const opts = $$('.opts .opt');
      click(opts[wrong ? wrongPos(q) : correctPos(q)]);
      if (!opts[correctPos(q)].classList.contains('correct'))
        ok(false, id + '/' + q.id + ': correct option highlighted after answer');
      click($('.quizfoot .btn.primary')); // Next question / See results
    }
  }

  try {
    /* 1 — roadmap renders */
    ok(!!$('#roadmap-svg'), 'roadmap SVG rendered');
    ok($$('#roadmap-svg .node').length === 18, '18 module nodes');
    ok($$('#roadmap-svg .zone').length === 4, '4 level zones');
    ok($$('#roadmap-svg .edge').length === 24, '24 prereq edges');
    ok(($('#xp-chip').textContent || '').indexOf('0 /') !== -1, 'XP chip starts at 0');

    /* 2 — locked node: toast, no navigation */
    click(node('level2-assessment'));
    ok(!!$('.toast'), 'locked node shows toast');
    ok(!$('.modhead'), 'locked node does not open a module');

    /* 3 — select then open a ready module */
    click(node('networking-basics'));
    ok(($('#node-detail').textContent || '').indexOf('Internet') !== -1, 'detail panel populated on select');
    openModule('networking-basics');
    ok(!!$('.modhead'), 'module view opens on second click');
    ok(($('.modhead h1').textContent || '').indexOf('Internet') !== -1, 'module title shown');
    ok($$('.section').length >= 3, 'lesson sections rendered');
    ok(!!$('.objectives'), 'objectives box rendered');

    /* 4 — pass the quiz: 100%, XP awarded, node done */
    runQuiz('networking-basics', false);
    ok(!!$('.scorebig'), 'result screen shown');
    ok(($('.scorebig').textContent || '').indexOf('100%') !== -1, 'score is 100%');
    ok(($('#xp-chip').textContent || '').indexOf('100 /') !== -1, 'XP chip = 100 after pass');
    click($$('.modnav .btn')[0]); // Back to roadmap
    ok(node('networking-basics').classList.contains('done'), 'node marked done');
    ok(node('linux-windows').classList.contains('next'), 'sibling module unlocked');

    /* 5 — reopen a done module: must stay done (XP intact) */
    openModule('networking-basics');
    ok(!!$('.modhead'), 'done module reopens for review');
    click($('.crumb')); // back to roadmap
    ok(node('networking-basics').classList.contains('done'), 'still done after revisit');
    ok(($('#xp-chip').textContent || '').indexOf('100 /') !== -1, 'XP intact after revisit');

    /* 6 — fail the quiz: review queue */
    runQuiz('linux-windows', true);
    ok(($('.scorebig').textContent || '').indexOf('0%') !== -1, 'failed quiz scores 0%');
    click($$('.modnav .btn')[0]); // Back to roadmap
    ok(node('linux-windows').classList.contains('review'), 'node in review state');

    /* 7 — review block shown when reopening a module with queued questions */
    openModule('linux-windows');
    ok(!!$('.reviewlist'), 'review block rendered in module view');
    ok($$('.reviewitem').length > 0, 'review items listed');
    click($('.crumb'));

    /* 8 — progress view */
    click($('#nav-progress'));
    ok($$('table.plain').length === 4, 'progress: one table per level');
    ok(($('#view').textContent || '').indexOf('Needs review') !== -1, 'progress shows review status');
    ok(($('#xp-chip').textContent || '').indexOf('100 /') !== -1, 'XP chip still 100');

    /* 9 — theme toggle */
    click($('#theme-toggle'));
    ok(document.documentElement.hasAttribute('data-theme'), 'theme toggle sets data-theme');

    /* 10 — reset flow via confirm modal */
    click($('#reset-btn'));
    ok(!!$('.overlay .modal'), 'reset shows confirm modal');
    click($('.modal .actions .btn.primary'));
    ok(($('#xp-chip').textContent || '').indexOf('0 /') !== -1, 'XP reset to 0');
    ok(!!$('#roadmap-svg'), 'back on roadmap after reset');
    ok(node('networking-basics').classList.contains('next'), 'L1 module ready again');
    ok(node('blue-team').classList.contains('locked'), 'L4 module locked again');
  } catch (e) {
    out.push('FAIL exception: ' + (e && e.message));
    out.push(String(e && e.stack || '').split('\n').slice(0, 4).join('\n'));
  }

  const pre = document.createElement('pre');
  pre.id = 'e2e-results';
  pre.textContent = out.join('\n') + '\n' +
    (out.some(l => l.startsWith('FAIL')) ? 'E2E: FAILURES' : 'E2E: ALL PASSED (' + out.length + ' checks)');
  document.body.append(pre);
})();