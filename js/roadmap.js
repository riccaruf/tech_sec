/* roadmap.js — renders the SVG roadmap view: zones, module nodes with state
   colors, prereq edges, tag filters, legend and a node detail panel.
   Pure view layer: reads Engine.statusOf for states, calls back into app.js
   for navigation (onOpen / onLocked). */
'use strict';

const Roadmap = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const VW = 1200, VH = 840;

  let mount = null, svg = null, detail = null;
  let onOpen = () => {}, onLocked = () => {};
  let selectedId = null, activeFilter = null;

  /* ---------- tiny DOM helpers ---------- */

  function svgEl(name, attrs = {}, ...kids) {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    for (const kid of kids) n.append(kid);
    return n;
  }
  function htmlEl(name, attrs = {}, ...kids) {
    const n = document.createElement(name);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v; else n.setAttribute(k, v);
    }
    for (const kid of kids) n.append(kid);
    return n;
  }
  function txt(s) { return document.createTextNode(s); }

  // Greedy word wrap for SVG titles; returns at most maxLines lines.
  function wrap(text, maxChars, maxLines) {
    const words = text.split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? cur + ' ' + w : w;
      if (next.length > maxChars && cur) { lines.push(cur); cur = w; }
      else cur = next;
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      lines.length = maxLines;
      lines[maxLines - 1] = lines[maxLines - 1].replace(/[,.;:]? ?\S*$/, '') + '…';
    }
    return lines;
  }

  /* ---------- geometry ---------- */

  const nodeById = id => Curriculum.NODES.find(n => n.id === id);
  const center = n => ({ x: n.x + n.w / 2, y: n.y + n.h / 2 });

  function edgePath(a, b) {
    const p = center(a), q = center(b), my = (p.y + q.y) / 2;
    return `M ${p.x} ${p.y} C ${p.x} ${my}, ${q.x} ${my}, ${q.x} ${q.y}`;
  }

  /* ---------- node content ---------- */

  const STATUS_LABEL = {
    locked: 'status.locked', next: 'status.nextFull', progress: 'status.progress',
    review: 'status.review', done: 'status.done',
  };

  function subText(mod, st) {
    const m = Store.module(mod.id);
    if (st === 'locked') return I18N.t('rm.subLocked');
    if (st === 'done') return I18N.t('rm.subBest', { s: m.bestScore });
    if (st === 'review') return I18N.t((m.review || []).length > 1 ? 'rm.subReviewN' : 'rm.subReview1',
      { n: (m.review || []).length });
    if (st === 'progress') return I18N.t('rm.subAnswered',
      { a: Engine.answeredCount(mod.id), t: mod.quiz.length });
    return I18N.t('rm.subMinXp', { m: mod.minutes, x: mod.xp });
  }

  function buildNode(n) {
    const mod = Curriculum.get(n.id);
    const st = Engine.statusOf(n.id);
    const isAssessment = n.kind === 'assessment';
    const cx = n.x + n.w / 2;
    // 8px per char is the real width of a 14.5px bold glyph; 7.3 overflowed
    // the rect and made neighbouring boxes look like they overlapped.
    const maxChars = Math.max(10, Math.floor((n.w - 24) / 8));
    const g = svgEl('g', {
      class: 'node', 'data-id': n.id, tabindex: '0', role: 'button',
      'aria-label': `${mod.title} — ${I18N.t(STATUS_LABEL[st])}`,
    });
    if (st === 'locked') g.setAttribute('aria-disabled', 'true');

    g.append(svgEl('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 9 }));

    if (isAssessment) {
      g.append(svgEl('text', {
        class: 'badge', x: cx, y: n.y + 20, 'text-anchor': 'middle',
      }, txt(I18N.t('rm.assessment'))));
    }
    const title = svgEl('text', { class: 't', 'text-anchor': 'middle' });
    const lines = wrap(mod.title, maxChars, isAssessment ? 2 : 3);
    const y0 = isAssessment ? n.y + 38 : n.y + 24;
    lines.forEach((line, i) => {
      title.append(svgEl('tspan', { x: cx, y: y0 + i * 16 }, txt(line)));
    });
    g.append(title);

    if (!isAssessment) {
      g.append(svgEl('text', {
        class: 's', x: cx, y: n.y + n.h - 12, 'text-anchor': 'middle',
      }, txt(subText(mod, st))));
    }

    g.addEventListener('click', () => activate(n.id));
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(n.id, true); }
    });
    return g;
  }

  // Single click selects (detail panel); re-click or Enter opens the module.
  // Locked nodes always give feedback via onLocked (toast), never navigate.
  function activate(id, forceOpen) {
    const wasSelected = selectedId === id;
    select(id);
    if (!Engine.canOpen(id)) { onLocked(id); return; }
    if (forceOpen || wasSelected) onOpen(id);
  }

  /* ---------- detail panel ---------- */

  function select(id) {
    selectedId = id;
    const mod = Curriculum.get(id);
    const st = Engine.statusOf(id);
    detail.innerHTML = '';
    detail.append(htmlEl('h3', {}, txt(mod.title)));

    const pills = htmlEl('div', { class: 'detailgrid' });
    const add = (label, cls) => pills.append(htmlEl('span', { class: 'pill' + (cls ? ' ' + cls : '') }, txt(label)));
    add(I18N.t('mod.level', { n: mod.level }), st === 'done' ? 'ok' : undefined);
    add(mod.kind === 'assessment' ? I18N.t('mod.assessment') : I18N.t('mod.lesson'));
    add(I18N.t('mod.min', { n: mod.minutes }));
    add(I18N.t('mod.xp', { n: mod.xp }));
    add(I18N.t('mod.pass', { p: mod.pass || 70 }));
    if (st === 'done') add(I18N.t('rm.donePill'), 'ok');
    if (st === 'review') add(I18N.t('rm.reviewPill'), 'warn');
    detail.append(pills);

    if ((mod.prereq || []).length) {
      const names = mod.prereq.map(p => Curriculum.get(p).title).join(', ');
      detail.append(htmlEl('p', { class: 'prereq' }, txt(I18N.t('mod.prereq', { names }))));
    }

    const btnRow = htmlEl('div', { class: 'modnav' });
    const openBtn = htmlEl('button', { class: 'btn primary' },
      txt(st === 'done' ? I18N.t('rm.revisit') : I18N.t('rm.open')));
    if (st === 'locked') { openBtn.disabled = true; openBtn.title = I18N.t('rm.finishPrereq'); }
    openBtn.addEventListener('click', () => {
      if (Engine.canOpen(id)) onOpen(id); else onLocked(id);
    });
    btnRow.append(openBtn);
    detail.append(btnRow);
  }

  /* ---------- filters ---------- */

  function matches(mod) {
    if (!activeFilter) return true;
    const f = Curriculum.FILTERS.find(x => x.key === activeFilter);
    return (mod.tags || []).some(t => f.tags.includes(t));
  }

  function applyFilter() {
    svg.classList.toggle('sel', !!activeFilter);
    const on = new Set();
    for (const n of Curriculum.NODES) {
      const hit = matches(Curriculum.get(n.id));
      if (hit) on.add(n.id);
      svg.querySelector(`.node[data-id="${n.id}"]`)?.classList.toggle('on', hit);
    }
    for (const e of Curriculum.buildEdges()) {
      svg.querySelector(`.edge[data-from="${e.from}"][data-to="${e.to}"]`)
        ?.classList.toggle('on', on.has(e.from) && on.has(e.to));
    }
    for (const b of svg.parentElement.parentElement.querySelectorAll('.filters button')) {
      b.setAttribute('aria-pressed', String(b.dataset.key === (activeFilter || 'all')));
    }
  }

  function buildFilters() {
    const bar = htmlEl('div', { class: 'filters', role: 'group', 'aria-label': I18N.t('rm.filterLabel') });
    for (const f of Curriculum.FILTERS) {
      const b = htmlEl('button', { 'data-key': f.key, 'aria-pressed': String(f.key === 'all') },
        txt(I18N.t('filter.' + f.key)));
      b.addEventListener('click', () => {
        activeFilter = f.key === 'all' ? null : (activeFilter === f.key ? null : f.key);
        applyFilter();
      });
      bar.append(b);
    }
    return bar;
  }

  /* ---------- build & update ---------- */

  function buildSvg() {
    svg = svgEl('svg', {
      id: 'roadmap-svg', viewBox: `0 0 ${VW} ${VH}`,
      role: 'group', 'aria-label': I18N.t('rm.svgLabel'),
    });

    for (const z of Curriculum.ZONES) {
      const mods = Curriculum.byLevel(z.level);
      const mins = mods.reduce((s, m) => s + m.minutes, 0);
      svg.append(svgEl('rect', { class: 'zone', x: z.x, y: z.y, width: z.w, height: z.h, rx: 12 }));
      svg.append(svgEl('text', { class: 'zt', x: z.x + 18, y: z.y + 28 }, txt(I18N.t('zone.' + z.level))));
      // Sub-label on the right of the header row: at z.x+18 it sat on the same
      // baseline as the first node and got covered by the node rect.
      svg.append(svgEl('text', { class: 'zs', x: z.x + z.w - 18, y: z.y + 28, 'text-anchor': 'end' },
        txt(I18N.t('rm.modulesMin', { n: mods.length, m: mins }))));
    }

    const edgeLayer = svgEl('g');
    for (const e of Curriculum.buildEdges()) {
      edgeLayer.append(svgEl('g', { class: 'edge', 'data-from': e.from, 'data-to': e.to },
        svgEl('path', { d: edgePath(nodeById(e.from), nodeById(e.to)) })));
    }
    svg.append(edgeLayer);

    const nodeLayer = svgEl('g');
    for (const n of Curriculum.NODES) nodeLayer.append(buildNode(n));
    svg.append(nodeLayer);
    return svg;
  }

  // Re-apply states/classes in place (after a quiz, when coming back).
  function update() {
    if (!svg) return;
    for (const n of Curriculum.NODES) {
      const g = svg.querySelector(`.node[data-id="${n.id}"]`);
      if (!g) continue;
      const st = Engine.statusOf(n.id);
      g.setAttribute('class', 'node ' + st);
      if (st === 'locked') g.setAttribute('aria-disabled', 'true');
      else g.removeAttribute('aria-disabled');
      const mod = Curriculum.get(n.id);
      g.setAttribute('aria-label', `${mod.title} — ${I18N.t(STATUS_LABEL[st])}`);
      const sub = g.querySelector('text.s');
      if (sub) sub.textContent = subText(mod, st);
    }
    for (const e of Curriculum.buildEdges()) {
      const g = svg.querySelector(`.edge[data-from="${e.from}"][data-to="${e.to}"]`);
      if (g) g.setAttribute('class', 'edge' + (Engine.statusOf(e.from) === 'done' ? ' open' : ''));
    }
    if (selectedId) select(selectedId);
    applyFilter();
  }

  function buildLegend() {
    const leg = htmlEl('div', { class: 'legend', 'aria-hidden': 'true' });
    for (const [cls, key] of [
      ['done', 'status.done'], ['next', 'status.next'], ['review', 'status.review'], ['locked', 'status.locked'],
    ]) {
      leg.append(htmlEl('span', {}, htmlEl('i', { class: 'sw ' + cls }), txt(I18N.t(key))));
    }
    return leg;
  }

  /* ---------- public API ---------- */

  function render(container, callbacks = {}) {
    mount = container;
    onOpen = callbacks.onOpen || onOpen;
    onLocked = callbacks.onLocked || onLocked;
    selectedId = null; activeFilter = null;

    mount.innerHTML = '';
    const head = htmlEl('div', { class: 'viewhead' });
    head.append(htmlEl('h1', {}, txt(I18N.t('rm.heading'))),
      htmlEl('p', {}, txt(I18N.t('rm.sub'))));
    mount.append(head, buildFilters());

    const wrapDiv = htmlEl('div', { class: 'rmwrap' });
    wrapDiv.append(buildSvg());
    mount.append(wrapDiv, buildLegend());

    detail = htmlEl('div', { id: 'node-detail' });
    detail.append(htmlEl('p', { class: 'prereq' }, txt(I18N.t('rm.detailHint'))));
    mount.append(detail);

    update(); // apply node/edge states on the initial render too
  }

  return { render, update };
})();