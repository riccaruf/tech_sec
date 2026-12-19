/* tests/it-render.js — gira DENTRO la pagina jsdom (valutato da
   tests/run-it-render.js). Verifica che dopo il toggle a IT la UI e i
   contenuti dei moduli L1 siano in italiano, e che il ritorno a EN
   ripristini i contenuti inglesi. */
'use strict';
(() => {
  const out = [];
  const ok = (cond, label) => out.push((cond ? 'PASS ' : 'FAIL ') + label);
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const click = elm => elm.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const node = id => $('#roadmap-svg .node[data-id="' + id + '"]');
  const openModule = id => { click(node(id)); if (!document.querySelector('.modhead')) click(node(id)); };
  const hasIT = s => /è|à|ì|ù|ò|dz|zz|glie|gn|gli|ell'|dell'|dall'|nell'|quest|cui|degli|delle|nella|dalla/.test(s);

  try {
    /* 0 — stato di partenza: inglese */
    ok(I18N.lang() === 'en', 'lingua di partenza = en');
    ok(($('#lang-toggle').textContent || '').trim() === 'EN', 'toggle mostra EN a regime en');

    /* 1 — toggle lingua via click */
    click($('#lang-toggle'));
    ok(I18N.lang() === 'it', 'click sul toggle porta a it');
    ok(($('#lang-toggle').textContent || '').trim() === 'IT', 'toggle mostra IT a regime it');

    /* 2 — chrome UI in italiano (roadmap) */
    const body = document.body.textContent || '';
    ok(hasIT(body), 'la roadmap ha testo italiano');

    /* 3 — aprire networking-basics e verificare contenuto IT */
    openModule('networking-basics');
    const title = ($('.modhead h1') || {}).textContent || '';
    ok(title.indexOf('Come funziona davvero Internet') !== -1, 'titolo modulo in italiano: ' + title);

    const sections = $$('.section');
    ok(sections.length >= 3, 'sezioni renderizzate (' + sections.length + ')');
    const secText = sections.map(s => s.textContent).join(' ');
    ok(secText.indexOf('indirizzo IP') !== -1, 'sezioni contengono testo italiano su IP');
    ok(secText.indexOf('TCP/IP') !== -1, 'sezioni citano il modello TCP/IP');

    const objText = ($('.objectives') || {}).textContent || '';
    ok(objText.indexOf('Spiegare') !== -1 || objText.indexOf('Descrivere') !== -1, 'obiettivi in italiano');

    /* 4 — esercizio in italiano */
    const exText = ($('.exercise') || document.body).textContent || '';
    ok(exText.indexOf('Leggi la tua rete') !== -1 || exText.indexOf('terminale') !== -1, 'esercizio in italiano');

    /* 5 — quiz: avviare e controllare che le domande siano in italiano */
    click($('.quizfoot .btn.primary')); // Start quiz
    const qBody = document.body.textContent || '';
    ok(qBody.indexOf('Un utente segnala') !== -1 || qBody.indexOf('configurato male') !== -1, 'domanda quiz in italiano');
    const optText = $$('.opts .opt').map(o => o.textContent).join(' ');
    ok(optText.indexOf('indirizzo IP') !== -1 || optText.indexOf('porte') !== -1, 'opzioni quiz in italiano');

    /* 6 — risposta corretta evidenziata (la meccanica funziona in IT) */
    const mod = Curriculum.get('networking-basics');
    const q0 = mod.quiz[0];
    const opts = $$('.opts .opt');
    click(opts[q0.answer]);
    ok(opts[q0.answer].classList.contains('correct'), 'opzione corretta evidenziata dopo risposta (IT)');

    /* 7 — toggle di ritorno a EN ripristina i contenuti inglesi */
    // torniamo alla roadmap (breadcrumb o nav)
    const backBtn = $('.crumb') || $('#nav-roadmap');
    if (backBtn) click(backBtn);
    click($('#lang-toggle'));
    ok(I18N.lang() === 'en', 'toggle di ritorno porta a en');
    openModule('networking-basics');
    const titleEn = ($('.modhead h1') || {}).textContent || '';
    ok(titleEn.indexOf('How the Internet Actually Works') !== -1, 'titolo di nuovo in inglese: ' + titleEn);

  } catch (e) {
    ok(false, 'eccezione: ' + (e && e.message || e));
  }

  const pre = document.createElement('pre');
  pre.id = 'it-results';
  pre.textContent = out.join('\n') + '\n\n' + out.filter(l => l.startsWith('PASS')).length + ' pass, ' + out.filter(l => l.startsWith('FAIL')).length + ' fail';
  document.body.appendChild(pre);
})();
