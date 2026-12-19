/* app.js — application shell: router (roadmap / module / progress), header
   (XP chip, theme toggle, reset), toasts and confirm modal. The module view
   includes the lesson renderer and the quiz runner (one question at a time,
   instant feedback, atomic submission via Engine.submitQuiz). */
'use strict';

(() => {
  const $ = s => document.querySelector(s);
  const view = $('#view');

  /* ---------- helpers ---------- */

  function el(name, attrs = {}, ...kids) {
    const n = document.createElement(name);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null) continue;
      if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    }
    for (const kid of kids) if (kid != null) n.append(kid);
    return n;
  }
  const pill = (label, cls) => el('span', { class: 'pill' + (cls ? ' ' + cls : '') }, label);

  const STATUS_PILL = {
    done: ['status.done', 'ok'], review: ['status.review', 'warn'],
    progress: ['status.progress', null], next: ['status.next', 'hot'], locked: ['status.locked', 'mute'],
  };
  const statusPill = st => { const [key, cls] = STATUS_PILL[st]; return pill(I18N.t(key), cls); };

  let toastTimer = null;
  function toast(msg) {
    document.querySelector('.toast')?.remove();
    const t = el('div', { class: 'toast', role: 'status' }, msg);
    document.body.append(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 2600);
  }

  function confirmModal({ title, body, confirmLabel, onConfirm }) {
    const root = $('#modal-root');
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
    const box = el('div', { class: 'modal' }, el('h3', {}, title), el('p', {}, body));
    const cancel = el('button', { class: 'btn ghost' }, I18N.t('reset.cancel'));
    const ok = el('button', { class: 'btn primary' }, confirmLabel);
    const actions = el('div', { class: 'actions' }, cancel, ok);
    box.append(actions); overlay.append(box);
    const close = () => { document.removeEventListener('keydown', onKey); root.innerHTML = ''; };
    function onKey(e) { if (e.key === 'Escape') close(); }
    cancel.onclick = close;
    ok.onclick = () => { close(); onConfirm(); };
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKey);
    root.append(overlay);
    ok.focus();
  }

  /* ---------- header: XP chip + theme ---------- */

  function updateXp() {
    $('#xp-chip').textContent = `⚡ ${Engine.xpEarned()} / ${Engine.xpTotal()} XP`;
  }
  function effectiveTheme() {
    return Store.theme() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  function applyTheme() {
    const t = Store.theme();
    if (t) document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
    $('#theme-toggle').textContent = effectiveTheme() === 'dark' ? '☾' : '☀';
  }

  /* ---------- router ---------- */

  let currentView = { name: 'roadmap', param: null };

  function go(name, param) {
    currentView = { name, param: param || null };
    const setNav = (btn, on) => on ? btn.setAttribute('aria-current', 'page') : btn.removeAttribute('aria-current');
    setNav($('#nav-roadmap'), name === 'roadmap');
    setNav($('#nav-progress'), name === 'progress');
    view.innerHTML = '';
    if (name === 'module') moduleView(param);
    else if (name === 'progress') progressView();
    else roadmapView();
    updateXp();
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }

  function roadmapView() {
    Roadmap.render(view, {
      onOpen: id => go('module', id),
      onLocked: () => toast(I18N.t('toast.locked')),
    });
    const last = Store.state.lastModule;
    if (last && Curriculum.get(last) && Engine.canOpen(last)) {
      const banner = el('div', { class: 'viewhead' },
        el('button', { class: 'btn primary', onclick: () => go('module', last) },
          I18N.t('mod.resume', { title: Curriculum.get(last).title })));
      view.prepend(banner);
    }
  }

  /* ---------- module view ---------- */

  function moduleView(id) {
    const mod = Curriculum.get(id);
    if (!mod || !Engine.canOpen(id)) { toast(I18N.t('mod.locked')); roadmapView(); return; }
    Engine.start(id);

    const crumb = el('button', { class: 'crumb', onclick: () => go('roadmap') }, I18N.t('mod.back'));
    const head = el('div', { class: 'modhead' }, crumb, el('h1', {}, mod.title),
      el('div', { class: 'modmeta' },
        pill(I18N.t('mod.level', { n: mod.level })),
        pill(mod.kind === 'assessment' ? I18N.t('mod.assessment') : I18N.t('mod.lesson')),
        pill(I18N.t('mod.min', { n: mod.minutes })), pill(I18N.t('mod.xp', { n: mod.xp })),
        pill(I18N.t('mod.pass', { p: mod.pass || 70 })), statusPill(Engine.statusOf(id))));

    const lesson = el('div', { class: 'lesson' });
    lesson.append(el('div', { class: 'objectives' },
      el('h3', {}, I18N.t('mod.learn')),
      el('ul', {}, ...mod.objectives.map(o => el('li', {}, o)))));
    mod.sections.forEach((s, i) => {
      const sec = el('section', { class: 'section', id: 'sec-' + i });
      if (s.h) sec.append(el('h3', {}, s.h));
      for (const p of (s.p || [])) sec.append(el('p', { html: p }));
      if (s.html) sec.append(el('div', { html: s.html }));
      lesson.append(sec);
    });
    if (mod.exercise) {
      const ex = mod.exercise;
      lesson.append(el('div', { class: 'exercise' },
        el('span', { class: 'tag' }, I18N.t('mod.exercise')), el('h4', {}, ex.title),
        el('ul', {}, ...ex.tasks.map(t => el('li', { html: t }))),
        el('details', { class: 'solution' },
          el('summary', {}, I18N.t('mod.showSolution')), el('p', { html: ex.solution }))));
    }
    const reviewQs = Engine.reviewQuestions(id);
    if (reviewQs.length) lesson.append(reviewBlock(reviewQs));
    lesson.append(el('h2', { id: 'quiz' }, I18N.t('mod.check')));
    const card = el('div');
    lesson.append(card);

    const progFill = el('div');
    const progLabel = el('p', { class: 'prereq' }, I18N.t('mod.quizAnswered', { a: 0, t: mod.quiz.length }));
    const tocLinks = mod.sections.filter(s => s.h)
      .map((s, i) => el('li', {}, el('a', { href: '#sec-' + mod.sections.indexOf(s) }, s.h)));
    tocLinks.push(el('li', {}, el('a', { href: '#quiz' }, I18N.t('mod.quiz'))));
    const toc = el('aside', { class: 'toc' },
      el('h3', {}, I18N.t('mod.onThisPage')), el('ol', {}, ...tocLinks),
      el('div', { class: 'progline' }, progFill), progLabel);

    view.append(head, el('div', { class: 'modlayout' }, lesson, toc));
    buildQuiz(mod, card, sum => {
      updateXp();
      if (sum.passed) toast(sum.xp > 0 ? I18N.t('toast.moduleDoneXp', { xp: sum.xp }) : I18N.t('toast.moduleDone'));
      else toast(sum.reviewCount > 1 ? I18N.t('toast.qAddedN', { n: sum.reviewCount }) : I18N.t('toast.qAdded1'));
    }, (answered, total) => {
      progFill.style.width = Math.round((answered / total) * 100) + '%';
      progLabel.textContent = I18N.t('mod.quizAnswered', { a: answered, t: total });
    });
  }

  function answerText(q, val) {
    if (q.type === 'tf') return val ? I18N.t('quiz.true') : I18N.t('quiz.false');
    return q.options[val];
  }

  function reviewBlock(qs) {
    const box = el('div', { class: 'reviewlist' });
    box.append(el('h3', {}, qs.length > 1
      ? I18N.t('review.headingN', { n: qs.length })
      : I18N.t('review.heading1')));
    for (const q of qs) {
      box.append(el('div', { class: 'reviewitem' },
        el('div', { class: 'rq' }, q.q),
        el('div', { class: 'ra', html:
          `${I18N.t('review.correctAnswer')} <span class="right">${answerText(q, q.type === 'tf' ? q.answer : q.answer)}</span><br>${q.explain}` })));
    }
    return box;
  }

  /* ---------- quiz runner ---------- */

  const typeLabel = type => I18N.t('quiz.type.' + type);

  function buildQuiz(mod, card, afterSubmit, onProgress) {
    const qs = mod.quiz;
    let idx = 0;
    const answers = {}, results = [];

    function renderIntro() {
      const m = Store.module(mod.id);
      card.innerHTML = '';
      const box = el('div', { class: 'quiz' },
        el('div', { class: 'quizhead' },
          el('span', { class: 'qtype' }, I18N.t('quiz.countPass', { n: qs.length, p: mod.pass || 70 })),
          m.attempts > 0 ? pill(I18N.t(m.attempts > 1 ? 'quiz.bestN' : 'quiz.best1',
            { s: m.bestScore, n: m.attempts }),
            m.bestScore >= (mod.pass || 70) ? 'ok' : 'warn') : null),
        el('p', {}, m.attempts > 0
          ? I18N.t('quiz.retakeIntro')
          : I18N.t('quiz.freshIntro', { p: mod.pass || 70 })),
        el('div', { class: 'quizfoot' },
          el('button', { class: 'btn primary', onclick: renderQuestion },
            m.attempts > 0 ? I18N.t('quiz.retakeStart') : I18N.t('quiz.start'))));
      card.append(box);
    }

    function renderQuestion() {
      const q = qs[idx];
      card.innerHTML = '';
      const box = el('div', { class: 'quiz' });
      const dots = el('div', { class: 'qdots' });
      qs.forEach((_, i) => dots.append(el('span', {
        class: 'qdot' + (i === idx ? ' now' : '') + (results[i] ? (results[i].correct ? ' good' : ' badq') : ''),
      })));
      box.append(el('div', { class: 'quizhead' },
        el('span', { class: 'qtype' }, I18N.t('quiz.questionOf', { i: idx + 1, n: qs.length, type: typeLabel(q.type) })), dots));
      if (q.context) box.append(el('div', { class: 'qcontext', html: q.context }));
      box.append(el('div', { class: 'qtext' }, q.q));

      const opts = q.type === 'tf'
        ? [{ label: I18N.t('quiz.true'), val: true }, { label: I18N.t('quiz.false'), val: false }]
        : q.options.map((o, i) => ({ label: o, val: i }));
      const keys = q.type === 'tf' ? ['T', 'F'] : 'ABCDEFGH'.split('');
      const correctPos = q.type === 'tf' ? (q.answer ? 0 : 1) : q.answer;
      const optEls = [];
      const list = el('div', { class: 'opts' });
      opts.forEach((o, i) => {
        const b = el('button', { class: 'opt' },
          el('span', { class: 'key' }, keys[i]), el('span', {}, o.label));
        b.addEventListener('click', () => choose(i, o.val));
        optEls.push(b);
        list.append(b);
      });
      box.append(list);
      const foot = el('div', { class: 'quizfoot' });
      box.append(foot);
      card.append(box);

      function choose(pos, val) {
        answers[q.id] = val;
        const correct = Engine.grade(q, val);
        results[idx] = { qid: q.id, correct };
        optEls.forEach((b, i) => {
          b.disabled = true;
          if (i === correctPos) b.classList.add('correct');
          else if (i === pos && !correct) b.classList.add('wrong');
          else b.classList.add('dim');
        });
        box.append(el('div', { class: 'feedback ' + (correct ? 'good' : 'badfb') },
          el('b', {}, correct ? I18N.t('quiz.correct') : I18N.t('quiz.notQuite')), q.explain));
        foot.append(el('button', { class: 'btn primary', onclick: next },
          idx + 1 < qs.length ? I18N.t('quiz.nextQ') : I18N.t('quiz.seeResults')));
        onProgress(Object.keys(answers).length, qs.length);
      }
      function next() {
        idx += 1;
        if (idx < qs.length) renderQuestion();
        else finish();
      }
    }

    function finish() {
      const sum = Engine.submitQuiz(mod.id, answers);
      card.innerHTML = '';
      const box = el('div', { class: 'result' });
      box.append(el('div', { class: 'scorebig' },
        `${sum.scorePct}% `, el('small', {}, I18N.t('quiz.scoreLine', { c: sum.correct, t: sum.total, p: sum.pass }))));
      box.append(el('div', { class: 'detailgrid' },
        pill(sum.passed ? I18N.t('quiz.passed') : I18N.t('quiz.notPassed'), sum.passed ? 'ok' : 'bad'),
        sum.passed && sum.xp > 0 ? pill('+' + sum.xp + ' XP', 'hot') : null));
      if (!sum.passed) {
        box.append(el('p', {}, I18N.t('quiz.wrongKept')));
        const list = el('div', { class: 'reviewlist' });
        qs.forEach((q, i) => {
          if (results[i] && !results[i].correct) {
            list.append(el('div', { class: 'reviewitem' },
              el('div', { class: 'rq' }, q.q),
              el('div', { class: 'ra', html:
                `${I18N.t('quiz.yourAnswer')} <span class="yours">${answerText(q, answers[q.id])}</span> · ` +
                `${I18N.t('quiz.correctShort')} <span class="right">${answerText(q, q.answer)}</span><br>${q.explain}` })));
          }
        });
        box.append(list);
      }
      const btns = el('div', { class: 'modnav' },
        el('button', { class: 'btn', onclick: () => go('roadmap') }, I18N.t('quiz.backToRoadmap')),
        el('button', { class: 'btn', onclick: () => { idx = 0; answers && Object.keys(answers).forEach(k => delete answers[k]); results.length = 0; renderQuestion(); } },
          I18N.t('quiz.retakeBtn')));
      const nxt = sum.passed ? Engine.nextModule() : null;
      if (nxt) btns.append(el('button', { class: 'btn primary', onclick: () => go('module', nxt.id) },
        I18N.t('mod.next', { title: nxt.title })));
      box.append(btns);
      card.append(box);
      afterSubmit(sum);
    }

    renderIntro();
  }

  /* ---------- progress view ---------- */

  function progressView() {
    const mods = Curriculum.MODULES;
    const done = mods.filter(m => Store.module(m.id).status === 'done');
    const review = mods.filter(m => Engine.statusOf(m.id) === 'review');
    const ready = mods.filter(m => Engine.statusOf(m.id) === 'next');
    const minsDone = done.reduce((s, m) => s + m.minutes, 0);
    const minsTotal = mods.reduce((s, m) => s + m.minutes, 0);

    view.append(el('div', { class: 'viewhead' },
      el('h1', {}, I18N.t('prog.heading')),
      el('p', {}, I18N.t('prog.sub'))));

    const grid = el('div', { class: 'pgrid' });
    const fill = el('div', { style: `width:${Math.round((Engine.xpEarned() / Engine.xpTotal()) * 100)}%` });
    grid.append(
      el('div', { class: 'pcard' },
        el('div', { class: 'big' }, I18N.t('prog.xpBig', { n: Engine.xpEarned() })),
        el('p', {}, I18N.t('prog.xpOf', { t: Engine.xpTotal() })),
        el('div', { class: 'progline' }, fill)),
      el('div', { class: 'pcard' },
        el('div', { class: 'big' }, `${done.length} / ${mods.length}`),
        el('p', {}, I18N.t('prog.modsLine', { r: review.length, rdy: ready.length }))),
      el('div', { class: 'pcard' },
        el('div', { class: 'big' }, I18N.t('prog.minBig', { n: minsDone })),
        el('p', {}, I18N.t('prog.minLine', { t: minsTotal }))));
    view.append(grid);

    for (const z of Curriculum.ZONES) {
      const table = el('table', { class: 'plain' },
        el('tr', {}, el('th', {}, I18N.t('prog.thModule')), el('th', {}, I18N.t('prog.thStatus')),
          el('th', {}, I18N.t('prog.thBest')), el('th', {}, I18N.t('prog.thAttempts'))));
      for (const m of Curriculum.byLevel(z.level)) {
        const st = Engine.statusOf(m.id);
        const ms = Store.module(m.id);
        table.append(el('tr', {},
          el('td', {}, m.title), el('td', {}, statusPill(st)),
          el('td', {}, ms.bestScore ? ms.bestScore + '%' : '—'),
          el('td', {}, String(ms.attempts || 0))));
      }
      view.append(el('h2', { style: 'margin-top:30px' }, I18N.t('zone.' + z.level)), table);
    }
  }

  /* ---------- init ---------- */

  applyTheme();
  I18N.applyStatic();
  $('#theme-toggle').addEventListener('click', () => {
    Store.theme(effectiveTheme() === 'dark' ? 'light' : 'dark');
    applyTheme();
  });
  $('#lang-toggle').addEventListener('click', () => {
    I18N.setLang(I18N.lang() === 'en' ? 'it' : 'en');
    toast(I18N.t('toast.lang'));
  });
  I18N.onChange(() => go(currentView.name, currentView.param));
  $('#nav-roadmap').addEventListener('click', () => go('roadmap'));
  $('#nav-progress').addEventListener('click', () => go('progress'));
  $('#brand').addEventListener('click', () => go('roadmap'));
  $('#reset-btn').addEventListener('click', () => confirmModal({
    title: I18N.t('reset.title'),
    body: I18N.t('reset.body'),
    confirmLabel: I18N.t('reset.confirm'),
    onConfirm: () => { Engine.reset(); go('roadmap'); toast(I18N.t('toast.reset')); },
  }));
  go('roadmap');
})();