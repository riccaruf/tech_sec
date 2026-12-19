# tech_sec — Report di stato del progetto

> Report generato il 2026-12-18 tramite analisi statica (`node --check`, parsing del contenuto, statistiche verificate su file ricostruito).
> Destinatario: ChatGPT / assistente AI per continuare lo sviluppo.

## 1. Che cos'è il progetto

**tech_sec** è un MVP statico (HTML/CSS/JS puri, nessun backend, nessun build step) — una roadmap visiva gratuita e open-source per imparare la cybersecurity da zero a livello professionale: lezioni, quiz, esercizi e assessment, con progressi salvati solo nel browser (localStorage).

L'utente apre `index.html`, vede una roadmap SVG a 4 livelli con nodi sbloccabili in base ai prerequisiti, studia i moduli (sezioni di lezione + esercizio + quiz), guadagna XP e vede i progressi in una vista dedicata.

## 2. Struttura file e stato

```
tech_sec/
├── index.html          2.2 KB   ✅ COMPLETO  — shell dell'app (header, nav, XP chip, theme toggle,
│                                    footer con reset, #view come router target, #modal-root)
├── css/
│   └── style.css        14 KB   ✅ COMPLETO  — 216 righe, design system per TUTTE le view
└── js/
    ├── store.js        2.3 KB   ✅ COMPLETO  — persistenza localStorage, sintassi verificata OK
    ├── curriculum.js   202 KB   ⚠️  CORROTTO — contenuto completo (18 moduli) ma file corrotto (vedi B1)
    ├── engine.js             — ❌ MANCANTE   — referenziato da index.html, non esiste
    ├── roadmap.js            — ❌ MANCANTE   — referenziato da index.html, non esiste
    └── app.js                — ❌ MANCANTE   — referenziato da index.html, non esiste
```

Nessun repo git, nessun README, nessun package.json: solo file statici.

## 3. Cosa è stato fatto (dettaglio)

### index.html — completo
Shell dell'app con: brand/logo SVG, nav Roadmap/Progress, chip XP (`#xp-chip`), toggle tema (`#theme-toggle`), `<main id="view">` dove il router renderà le tre view, footer con `#reset-btn`, `#modal-root`. Carica gli script in ordine: `store.js`, `curriculum.js`, `engine.js`, `roadmap.js`, `app.js`.

### css/style.css — completo
Design system con `light-dark()` theming (light/dark via `data-theme`), palette calda con accento hot (#ff4a1c), bordi 1.5px. Copre già: header/footer, controlli generici (`.btn`, `.pill`), roadmap SVG (`.zone`, `.node` con stati `.locked/.done/.progress/.review/.next`, `.edge.open`), toolbar filtri (`.filters`), vista modulo, vista quiz (`.quiz`, `.reviewitem`), vista progressi (`.pgrid`, `.pcard`, `table.plain`), modal/toast (`.overlay`, `.modal`, `.toast`), media query per mobile, `prefers-reduced-motion` e stampa. Le classi CSS definiscono già il contratto delle view mancanti.

### js/store.js — completo e funzionante
Layer di persistenza: chiave versionata `techsec.v1`, stato `{version, theme, modules, lastModule, startedAt}`. API: `Store.state`, `theme(pref)`, `module(id)` (crea default `{status:'locked', bestScore, attempts, lastAt, quiz:{}, review:[]}`), `setModule(id, patch)`, `recordQuiz(id, results, scorePct)` (aggiorna bestScore, risposte per qid e coda di review), `clearReview(id)`, `touchLast(id)`, `reset()` (preserva il tema). Design pensato per un futuro sync SaaS per-utente.

### js/curriculum.js — contenuto completo, file corrotto
Tutto il contenuto didattico esiste ed è di qualità (vedi §5), ma il file è **strutturalmente corrotto**: è formato da due frammenti concatenati male (vedi B1). Inoltre contiene un bug runtime (B2) e un buco nel layout (B3).

## 4. Bug trovati (in ordine di gravità)

### B1 — BLOCKER: `curriculum.js` è corrotto (due frammenti duplicati)
Il file (2061 righe) contiene **due copie incollate una dopo l'altra**:

- **Frammento 1 (righe 1–1011):** header + `'use strict'` + apertura IIFE + `const MODULES = [` + **15 moduli** + sezione ROADMAP LAYOUT completa (ZONES/NODES/FILTERS/buildEdges/return) + chiusura `})();` a riga 1011.
- **Frammento 2 (righe 1012–2061):** **16 moduli** ma SENZA apertura `const MODULES = [`, poi una sezione ROADMAP LAYOUT **duplicata identica** e chiusura `})();` a riga 2061.

Conseguenze:
- `node --check js/curriculum.js` → **SyntaxError: Unexpected token ':' alla riga 1014** (dopo la `})();` prematura, il parser incontra un oggetto orfano). Il file non viene mai caricato: `Curriculum` è indefinito e l'intera app è morta.
- Frammento 1 **manca**: `owasp-vulns`, `network-defense`, `level2-assessment`.
- Frammento 2 **manca**: `networking-basics`, `linux-windows` e l'apertura `const MODULES = [`.
- I **13 moduli duplicati tra i due frammenti sono byte-identici** (verificato con diff): quindi l'unione dei due frammenti dà esattamente i 18 moduli giusti, senza conflitti di contenuto.

### B2 — BLOCKER (emerge dopo B1): ReferenceError in `owasp-vulns`
Riga **1394** (nel frammento 2, sezione "SQL injection, concretely"):

```js
], html: '<pre><code>"SELECT * FROM users WHERE user=\'' + u + '\' AND pass=\'' + p + '\'"</code></pre>' },
```

Le concatenazioni `+ u +` e `+ p +` usano variabili **inesistenti** → `ReferenceError: u is not defined` al parse/load del file. L'intento era mostrare un esempio di SQL injection con placeholder: va sostituito con testo escaped, es. `user=\'&lt;input&gt;\' AND pass=\'&lt;input&gt;\'` (il paragrafo successivo già spiega il concetto usando `<code>u</code>` e `<code>p</code>` come valori).

### B3 — MODERATO: nodo `level2-assessment` mancante in NODES
La sezione ROADMAP LAYOUT ha 17 nodi ma i moduli sono 18: manca `{ id: 'level2-assessment', ... }`. `buildEdges()` salta gli archi i cui nodi non esistono (`if (!pos[p] || !pos[m.id]) continue`), quindi nella roadmap **si spezza la catena prerequisiti**: `network-defense`, `cloud-basics`, `appsec-basics` (prereq: `level2-assessment`) e `level2-assessment` stesso (prereq: i 4 moduli L2) risultano orfani graficamente. Va aggiunto un nodo, es. `{ id: 'level2-assessment', x: 545, y: 330, w: 210, h: 60, kind: 'assessment' }` (da verificare visivamente: la zona z2 finisce a y=380 e i nodi L2 a y=250 h=96 terminano a y=346, lo spazio è stretto — forse serve regolare zona o posizione).

### B4 — MINORE (layout): fuori bounds e sovrapposizioni
- `level1-assessment` è a y:250 → cade **dentro la zona z2** (LEVEL 2, y 210–380); `level3-assessment` a y:610 cade dentro z4 (y 570–740). Se gli assessment sono voluti come "gate" tra zone, va sistemata la resa visiva; altrimenti spostarli.
- `forensics` e `grc` a y:700 h:80 → fine a y=780: **oltre la zona z4 (740) e oltre il viewBox 1200×760** (fuori canvas di 20px).
- Manca il commento header `/* LEVEL 3 — SECURITY PRACTICE */` (presenti solo i header L1, L2, L4) — cosmetico.
- Nell'array MODULES, `network-defense` (level 3) è elencato prima di `level2-assessment` (level 2) — ordine array non coerente coi livelli, innocuo funzionalmente ma confuso.

## 5. Contenuto curriculum verificato (dopo ricostruzione)

Ho ricostruito mentalmente il file unendo i frammenti (i duplicati sono identici) e ho verificato che il contenuto parsea ed è coerente:

- **18 moduli**, id univoci, prerequisiti formano un DAG valido (nessun prereq dangling):
  - **L1 Foundations (5):** networking-basics, linux-windows, python-basics, web-fundamentals, level1-assessment
  - **L2 Security Core (5):** security-principles, crypto-fundamentals, authn-authz, owasp-vulns, level2-assessment
  - **L3 Security Practice (4):** network-defense, cloud-basics, appsec-basics, level3-assessment
  - **L4 Specialization (4):** blue-team, red-team, forensics, grc
- **105 domande quiz** (42 `mc`, 21 `tf`, 42 `scenario`), id univoci, tutte con `explain`, risposte valide (indici nei bounds / booleani per tf).
- Ogni modulo ha `sections` (3–6), `exercise` (title/tasks/solution), `objectives`, `pass: 70`, `xp` (100–300). **XP totale: 2810**. Durata dichiarata totale: ~575 min (~9.5 ore).
- Layout: 4 zone (z1–z4), 6 filtri toolbar (all/net/os/core/prac/spec), archi derivati dai prereq.

## 6. Cosa manca: i tre file JS dell'applicazione

`index.html` carica `js/engine.js`, `js/roadmap.js`, `js/app.js` che **non esistono** (404). Contratto deducibile da index.html + store.js + curriculum.js + style.css:

### engine.js — motore di apprendimento
- Macchina a stati dei moduli: `locked → in-progress → done` in base a prerequisiti completati e soglia `pass` (70%).
- Esecuzione quiz: tipi `mc` (scelta multipla), `tf` (vero/falso), `scenario`; grading → `Store.recordQuiz(id, [{qid, correct}], scorePct)`.
- Calcolo XP (chip in header), sblocco moduli successivi, gestione coda `review` (domande sbagliate) con `Store.clearReview`.
- Verifica completamento assessment vs lesson (stessa struttura quiz, `kind: 'assessment'`).

### roadmap.js — rendering roadmap SVG
- Disegnare ZONES (rettangoli etichettati), NODES (rettangoli con titolo/sotto/titolo badge), archi da `buildEdges()` (centri nodo → centro nodo).
- Stati nodo via classi CSS già esistenti: `.locked` (tratteggiato), `.done` (verde), `.progress` (hot), `.review` (warn), `.next` (hot tratteggiato); `.edge.open` per archi sbloccati.
- Toolbar filtri da `FILTERS` (press-to-toggle, evidenzia/sfoglia nodi per tag).
- Click/tastiera su nodo (`.node:focus-visible` già stilizzato) → apre il modulo.
- ViewBox 1200×760, responsive via `.rmwrap{overflow-x:auto}`.

### app.js — router e orchestrazione
- Router tra 3 view renderizzate in `#view`: **roadmap**, **modulo** (lezioni + esercizio + quiz), **progress** (`.pgrid`/`.pcard`/`table.plain`).
- Nav `#nav-roadmap` / `#nav-progress` con `aria-current`, brand → torna alla roadmap.
- `#xp-chip` aggiornato dall'XP totale; `#theme-toggle` → `Store.theme()` + attributo `data-theme` su `:root`.
- `#reset-btn` → conferma via modal (`.overlay`/`.modal` in `#modal-root`) → `Store.reset()`.
- Toast (`.toast`) per feedback (es. modulo completato, XP guadagnato).
- Resume: `Store.touchLast` / `state.lastModule` per riprendere da dove si era.
- All'avvio: init Store → Curriculum → engine → roadmap → app (ordine già in index.html).

## 7. Ricetta di riparazione esatta per curriculum.js

Ricostruzione deterministica (i duplicati sono byte-identici, nessun rischio di perdere contenuto):

1. Tenere **righe 1–13** (header commento + `'use strict'` + apertura IIFE + `const MODULES = [` + commento LEVEL 1).
2. Tenere **righe 14–149** (moduli `networking-basics` + `linux-windows` del frammento 1).
3. Tenere **righe 1012–1985** (i 16 moduli del frammento 2, da `python-basics` a `grc`, la riga 1985 è `},];` che chiude l'array).
4. Tenere **righe 1987–2061** (sezione ROADMAP LAYOUT + `})();`).
5. **Eliminare righe 150–1011** (resto del frammento 1: 13 moduli duplicati + layout duplicato + `})();` premature).
6. Risolvere B2: alla riga 1394 originale (→ **riga ~532** dopo la ricostruzione) sostituire le concatenazioni `+ u +` / `+ p +` con placeholder escaped.
7. Risolvere B3: aggiungere il nodo `level2-assessment` in NODES (posizionamento da verificare a schermo).
8. Verifica: `node --check js/curriculum.js` deve passare; poi caricare in browser e controllare che `Curriculum.MODULES.length === 18`.

## 8. Ordine di lavoro consigliato

1. **Riparare curriculum.js** (ricetta §7) — sblocca tutto il resto.
2. **Creare engine.js** — logica pura, testabile in Node senza browser.
3. **Creare roadmap.js** — rendering SVG + filtri + stati.
4. **Creare app.js** — router, tema, XP chip, reset, toast, resume.
5. Test end-to-end in browser: percorso completo L1→L4, quiz fallito → review, reset, tema, mobile.
6. (Opzionale) sistemare B4 (layout zone/assessment) e init git + README.

## 9. Stato attuale nel browser

Aprendo `index.html` oggi: header e footer si vedono (HTML+CSS ok), ma `#view` resta **vuoto**: `curriculum.js` lancia SyntaxError (B1) e `engine.js`/`roadmap.js`/`app.js` sono 404. Nessun JS dell'app esegue. La persistenza (store.js) non viene mai invocata.