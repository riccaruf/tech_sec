# Tech Sec — Roadmap per l'apprendimento della cybersecurity

App web statica e installabile che guida lo studio della cybersecurity attraverso
una **roadmap interattiva a 4 livelli**: 18 moduli, 105 domande di quiz con
spiegazioni, esercizi pratici e sistema XP. Funziona su **mobile e desktop**,
senza backend e senza build step.

**🔗 Demo online:** https://riccaruf.github.io/tech_sec/

## Caratteristiche

- 🗺️ **Roadmap SVG interattiva** — nodi sbloccabili in base ai prerequisiti,
  filtri per area (reti, OS, practically, special), pannello di dettaglio,
  navigazione da tastiera.
- 📚 **18 moduli su 4 livelli** — dai fondamenti (reti, Linux/Windows, Python,
  web) alla specializzazione (blue team, red team, forensics, GRC), con
  verifiche finali per livello.
- ❓ **Quiz con feedback immediato** — scelta multipla, vero/falso e scenari
  reali; ogni domanda ha una spiegazione. Soglia di promozione: 70%.
- 🔁 **Coda di ripasso** — le domande sbagliate finiscono in una coda da
  riprendere; il progresso e l'XP sono derivati dai moduli completati.
- 🌍 **Bilingue EN/IT** — interfaccia completa in inglese e italiano; i
  contenuti del Livello 1 sono tradotti, gli altri moduli hanno fallback
  automatico in inglese.
- 📱 **Mobile-first** — layout fluido, touch target ≥ 44px, tema chiaro/scuro.
- 💾 **Progresso locale** — salvato in `localStorage`, nessun account,
  nessun tracciamento.

## Struttura del progetto

```
index.html            pagina unica (router hash: roadmap/modulo/progressi)
css/style.css         stili (tema, layout, roadmap, quiz)
js/store.js           persistenza localStorage (stato, tema, lingua)
js/i18n.js            dizionario EN/IT + t(key, vars) con fallback
js/curriculum.js      contenuti EN (18 moduli) + infra traduzioni
js/curriculum-it-*.js traduzioni italiane (Livello 1)
js/engine.js          logica pura: stati, grading, XP, coda di ripasso
js/roadmap.js         render SVG roadmap (nodi, archi, filtri, dettaglio)
js/app.js             router, viste, quiz runner, toast, tema
tests/                test (engine, coerenza i18n, E2E jsdom, render IT)
```

## Eseguire in locale

Nessun build: serve solo un server statico qualsiasi.

```bash
python3 -m http.server 8000
# poi apri http://localhost:8000
```

## Test

```bash
# logica engine (nessuna dipendenza)
node tests/test-engine.js

# coerenza traduzioni EN/IT (nessuna dipendenza)
node tests/test-i18n-content.js

# E2E + render italiano (richiede jsdom: npm install jsdom)
npm install jsdom --no-save
node tests/run-e2e.js
node tests/run-it-render.js
```

La CI (GitHub Actions) esegue tutte le suite a ogni push:
`.github/workflows/ci.yml`.

## Contratti dei dati

- **Stato** (`localStorage["techsec.v1"]`): merging automatico con i default,
  quindi compatible tra versioni; la lingua e il tema sopravvivono al reset.
- **Quiz**: gli `id` delle domande sono stabili tra le lingue — le traduzioni
  non disallineano mai progresso e coda di ripasso.
- **XP**: mai persistito, sempre derivato dai moduli in stato `done`.

## Roadmap di evoluzione

Vedi [STATUS.md](STATUS.md) per lo stato corrente. Prossimi passi:
traduzione completa IT (livelli 2–4), approfondimento dei contenuti,
ripetizione dilazionata, export dei progressi, PWA offline.

## Licenza

Da definire.
