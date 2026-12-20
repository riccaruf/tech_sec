# STATUS — tech_sec repair

## Fatto
- [x] Verifica completa progetto + REPORT.md (bug B1–B4, ricetta, contratti)
- [x] `js/curriculum.js` ricostruito (backup in `js/curriculum.js.bak`):
      18 moduli, 105 quiz, 2810 XP, 575 min — sintassi OK, DAG prerequisiti OK
- [x] B2 fix: placeholder `&lt;u&gt;`/`&lt;p&gt;` al posto di `u`/`p` indefiniti
- [x] B3 fix: node `level2-assessment` aggiunto a NODES (18 nodi = 18 moduli)
- [x] B4 fix: layout a 7 file, viewBox 1200×840, nessuna sovrapposizione/overflow
- [x] `js/engine.js` — macchina a stati, grading, XP derivato, review queue (no DOM)
- [x] `js/roadmap.js` — SVG (zone, nodi, archi Bézier, filtri, legenda, pannello dettaglio, tastiera)
- [x] `js/app.js` — router roadmap/modulo/progressi, chip XP, tema, reset, toast, resume, quiz runner
- [x] Bug trovati dai test e corretti:
      - roadmap.js: click singolo apriva sempre il modulo (`select()` sovrascriveva
        `selectedId` prima del confronto) → ora click = seleziona, secondo click/Enter = apre
      - roadmap.js: `update()` non era chiamato al primo render → stati/colori assenti
        all'avvio; ora `render()` termina con `update()`
- [x] Test engine: `tests/test-engine.js` — 47/47 PASS (stati, grading, soglia 70%,
      XP, review, sblocco a catena, reset, regressione 5b "riapre done senza downgrade")
- [x] Test E2E: `tests/e2e.js` + runner `tests/run-e2e.js` (jsdom + server HTTP locale)
      — 33/33 PASS (render, lock, apertura, quiz passato/fallito, review, progressi, tema, reset)
- [x] Mobile verificato: viewport meta, layout fluido (max-width/vw), media query 960px/760px,
      SVG con scroll orizzontale voluto (`.rmwrap{overflow-x:auto}`, min-width 1080px),
      touch target ≥40px (`.btn` 44px), `prefers-reduced-motion` rispettato
- [x] **i18n — infrastruttura completa:**
      - `js/store.js`: campo `lang` in defaults() + accessor `lang(pref)`, preservato al reset
      - `js/i18n.js`: dizionario EN/IT (115 chiavi allineate), `t(key,vars)` con fallback EN,
        plurali espliciti, `setLang/applyStatic/onChange/langs/lang/DICT`
      - `index.html`: bottone `#lang-toggle` accanto a `#theme-toggle`
      - `js/app.js` + `js/roadmap.js`: zero stringhe hardcoded, tutto via `I18N.t()`;
        cambio lingua ri-renderizza la vista corrente via `I18N.onChange`
- [x] **i18n — contenuti Level 1 in italiano (fase 1):**
      - `js/curriculum.js`: infra traduzioni (`registerTranslation`, getter `MODULES`
        language-aware con cache, fallback EN per modulo non tradotto)
      - `js/curriculum-it-1.js` (networking-basics, linux-windows),
        `js/curriculum-it-2.js` (python-basics, web-fundamentals),
        `js/curriculum-it-3.js` (level1-assessment) — 5 moduli, 30 domande
      - id domanda, tipo, ordine opzioni e indici risposta identici all'inglese
        (progresso salvato e coda di ripasso restano validi); blocchi di codice verbatim
- [x] Test coerenza traduzioni: `tests/test-i18n-content.js` — 229/229 PASS
      (fallback EN, sostituzione IT, struttura identica, metadati invariati, cache per lingua)
- [x] Test render IT end-to-end: `tests/run-it-render.js` + `tests/it-render.js` — 16/16 PASS
      (toggle EN↔IT, titolo/sezioni/obiettivi/esercizio/quiz in italiano, meccanica quiz OK,
      ritorno a EN ripristina i contenuti inglesi)
- [x] **Approfondimento contenuti Level 1 (H1b, fase 1 — fatto 2026-12-20):**
      - `js/curriculum.js` (EN): 5 moduli approfonditi — 105 → **119 quiz** totali.
        networking-basics e linux-windows: 6 sezioni ciascuno (nuove: porte da sapere
        a memoria, NAT/indirizzi privati; log/toolkit quotidiano, SSH/RDP); python-basics
        e web-fundamentals: paragrafi su pip/venv/typosquat, read-only-then-log, header,
        SameSite/Domain/Path, bearer token, 429/502/503/504, superficie d'attacco.
        Nuove domande: nb6-8, lw6-8, py6-8, wf6-8, l1a11-12 (id nuovi, ids esistenti
        e indici risposta invariati). Esercizio networking-basics: +1 task (`ss -tulpn`).
      - Specchio IT completo in `js/curriculum-it-1/2/3.js` (stessa struttura, stessi
        id/indici): test coerenza 229 → **305/305 PASS**.
      - `tests/test-engine.js`: atteso 105 → 119 domande.
- [x] Regressioni verdi dopo ogni fase: engine 47/47, i18n 305/305, E2E 33/33, render IT 16/16
- [x] **Quick win — pubblicazione e CI:**
      - repo pubblico https://github.com/riccaruf/tech_sec (commit iniziale 4dff3e4)
      - GitHub Pages attivo: https://riccaruf.github.io/tech_sec/ (branch main, path /)
      - CI GitHub Actions (`.github/workflows/ci.yml`): engine + coerenza i18n + E2E + render IT
      - `README.md` in italiano; test i18n spostati da /tmp/opencode dentro `tests/` (path relativi)
      - `.gitignore`: esclude `*.bak` (backup file corrotto) e node_modules

## Da fare
- [ ] **Piano di evoluzione** (accordato 2026-01-19, in ordine):
      - [x] H0 quick win: Pages + CI + README
      - [ ] H1a: traduzione IT Livelli 2–4 (13 moduli, 75 domande)
      - [ ] H1b: approfondimento contenuti (da ~450 a ~1500+ parole per lezione,
            quiz 5→8-10 domande) — **Level 1 fatto (EN+IT, 119 quiz)**; restano
            Livelli 2–4 da approfondire
      - [ ] H2: SRS sulla coda di ripasso, export/import progressi JSON,
            ricerca full-text, certificato per livello
      - [ ] H3: nuovi moduli (social engineering, IR, SIEM, container, mobile,
            OSINT), lab interattivi, nuovi tipi di domanda (ordina/abbina/completa)
      - [ ] H4: PWA offline + installabile, accessibilità
- [ ] Test manuale su device reali (iOS/Android) — jsdom copre la logica, non il rendering
- [ ] Valutare roadmap più "mobile-first" su schermi < 500px (ora: scroll orizzontale)
- [ ] Cancellare `js/curriculum.js.bak` quando la riparazione è confermata stabile

## Problemi
- nessuno aperto

## Come eseguire i test
```bash
# engine (logica pura, nessuna dipendenza)
node tests/test-engine.js
# coerenza traduzioni EN/IT (nessuna dipendenza)
node tests/test-i18n-content.js
# E2E + render IT (richiede jsdom: npm install jsdom --no-save)
NODE_PATH=/tmp/opencode/node_modules node tests/run-e2e.js
NODE_PATH=/tmp/opencode/node_modules node tests/run-it-render.js
```
In CI girano automaticamente tutte e quattro le suite a ogni push.

## Note
- Ordine di caricamento in index.html: store.js → i18n.js → curriculum.js →
  curriculum-it-1.js → curriculum-it-2.js → curriculum-it-3.js → engine.js → roadmap.js → app.js
- Stato: `{version, theme, modules:{id:{status,bestScore,attempts,lastAt,quiz,review}}, lastModule, startedAt}`
  in localStorage `techsec.v1`; XP sempre derivato dai moduli 'done', mai persistito.
- Regola AGENTS.md: file singoli < ~300 righe; edit con testo univoco; stop dopo 2 fallimenti uguali.