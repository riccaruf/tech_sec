/* curriculum-it-2.js — Traduzione italiana, Level 1 (moduli 3–4):
   python-basics, web-fundamentals. Stesse regole di curriculum-it-1.js:
   id, tipo, ordine opzioni e indici risposta identici all'inglese. */
'use strict';

Curriculum.registerTranslation('it', [

  /* ============================ 3. PYTHON PER LA SICUREZZA ============================ */
  {
    id: 'python-basics',
    title: 'Python per chi fa sicurezza',
    short: 'Il linguaggio di scripting della sicurezza: variabili, cicli, richieste e lettura dati.',
    level: 1, kind: 'lesson', tags: ['python', 'scripting'], prereq: [], minutes: 35, xp: 120, pass: 70,
    objectives: [
      'Scrivere piccoli script con variabili, condizionali e cicli',
      'Leggere e scrivere file, e analizzare dati strutturati (JSON, CSV)',
      'Effettuare richieste HTTP e ispezionare le risposte',
      'Capire perché Python è lo strumento di default per l\'automazione della sicurezza',
    ],
    sections: [
      { h: 'Perché Python, tra tutti i linguaggi', p: [
        'Python vince nella sicurezza perché si legge come pseudocodice, ha una libreria standard enorme, e ogni strumento principale (Nmap, Wireshark, Burp, Scapy, Impacket) espone un\'API Python. Non devi essere uno sviluppatore — devi automatizzare il 20% noioso di un\'indagine.',
      ]},
      { h: 'Le cinque costruzioni che ti servono davvero', p: [
        'Variabili, <code>if/elif/else</code>, cicli <code>for</code>/<code>while</code>, liste/dizionari e funzioni coprono quasi ogni script di sicurezza:',
      ], html: '<pre><code>hosts = ["10.0.0.1", "10.0.0.2"]\nfindings = {}\n\nfor host in hosts:\n    if host not in findings:\n        findings[host] = []\n    # ... check ports, append findings\n\nprint(findings)</code></pre>' },
      { h: 'File e JSON', p: [
        'Gli script vivono o muoiono in base ai dati che leggono. Report, risultati di scansioni e log sono di solito JSON o CSV:',
      ], html: '<pre><code>import json, csv\n\ndata = json.load(open("scan.json"))   # dict from JSON\nwith open("out.csv", "w", newline="") as f:\n    w = csv.writer(f)\n    w.writerow(["host", "port"])\n    w.writerows(rows)</code></pre>' },
      { h: 'Parlare con la rete con requests', p: [
        'La libreria <code>requests</code> trasforma HTTP in poche righe leggibili. È la spina dorsale del web security testing e di metà degli strumenti interni di cui leggerai:',
      ], html: '<pre><code>import requests\n\nr = requests.get("https://example.com", timeout=10)\nprint(r.status_code)          # 200\nprint(r.headers["Server"])    # what is serving it</code></pre>' },
      { h: 'La mentalità della sicurezza nel codice', p: [
        'Quando scrivi script di sicurezza: imposta sempre i <b>timeout</b> (una richiesta appesa non deve bloccare la scansione), gestisci le eccezioni per elemento (un host cattivo non deve uccidere l\'esecuzione) e non hardcodare mai credenziali. Queste abitudini separano uno script giocattolo da uno strumento.',
      ]},
    ],
    exercise: {
      title: 'Mini report di port-scan (solo lab)',
      tasks: [
        'Crea <code>hosts.txt</code> con tre IP della rete della tua VM lab (o usa 127.0.0.1 e due indirizzi inventati).',
        'Scrivi uno script che scorre gli host, prova una connessione TCP alla porta 22 con timeout di 1 secondo, e registra aperto/chiuso in un dizionario.',
        'Estendilo per scrivere i risultati come CSV. Eseguirlo due volte — la seconda esecuzione non deve crashare.',
        'Bonus: usa <code>requests</code> contro <code>http://localhost</code> della tua lab e stampa status code e header Server.',
      ],
      solution: 'Uno script funzionante fa ciclo con try/except attorno a socket.create_connection((host, 22), timeout=1), salva {"open": bool} per host, e scrive righe host,port,state su CSV. Solo host della tua lab o localhost dovrebbero mai essere scansionati — scansionare reti senza autorizzazione scritta è illegale.',
    },
    quiz: [
      { id: 'py1', type: 'mc', q: 'Nel ciclo qui sopra, cosa garantisce <code>findings[host] = []</code> prima dell\'append?',
        options: ['Che l\'host sia raggiungibile', 'Che ogni host abbia la sua lista, così gli append non sovrascrivono i dati degli altri host', 'Che il file CSV venga creato', 'Che la porta 22 sia aperta'],
        answer: 1,
        explain: 'Inizializzare una lista vuota per host assicura che ogni chiave riceva una lista nuova. Senza questo o crasheresti su una chiave mancante, o condivideresti una sola lista tra gli host.' },
      { id: 'py2', type: 'scenario', q: 'Uno script di scansione processa 500 host. L\'host #237 restituisce dati malformati e solleva un\'eccezione; lo script si ferma e nessun report viene prodotto.',
        options: ['Comportamento corretto — fail fast così i dati cattivi vengono notati', 'Il bug è un try/except per-host mancante: un elemento cattivo dovrebbe essere loggato e saltato, non abortire tutta l\'esecuzione', 'La soluzione è aumentare il timeout', 'La soluzione è rimuovere l\'host 237 dalla lista'],
        answer: 1,
        explain: 'Gli strumenti batch devono isolare i fallimenti per elemento. Catturare le eccezioni dentro il ciclo (e registrare l\'errore) permette al report di finire con 499 successi e un fallimento segnalato.' },
      { id: 'py3', type: 'tf', q: 'JSON e CSV sono entrambi formati di testo, ma JSON preserva la struttura nidificata mentre CSV è righe piatte di colonne.',
        answer: true,
        explain: 'Corretto. JSON fa mapping a dizionari/liste (nidificazione); CSV è una tabella. Gli strumenti di scansione emettono spesso JSON; i fogli di calcolo preferiscono CSV.' },
      { id: 'py4', type: 'mc', q: 'Perché gli script di sicurezza impostano sempre timeout espliciti sulle chiamate di rete?',
        options: ['Per rendere le richieste più veloci', 'Perché un host che non risponde bloccherebbe lo script all\'infinito, fermando tutta la scansione', 'Per evitare lookup DNS', 'I timeout crittografano la connessione'],
        answer: 1,
        explain: 'Senza timeout, un pacchetto filtrato/scartato può tenere appesa una connessione per minuti. Su 500 host questo trasforma una scansione di 10 minuti in una di più giorni.' },
      { id: 'py5', type: 'scenario', q: 'L\'script di un collega contiene <code>requests.get(url, verify=False)</code> e la sua password admin in chiaro in cima.',
        options: ['Entrambe vanno bene per strumenti interni', 'verify=False disabilita la validazione del certificato TLS (rischio MITM) e le password hardcodate trapelano via repo/log — usa un secrets manager o variabili d\'ambiente, mantieni la verifica attiva', 'Solo verify=False è un problema', 'Solo la password è un problema'],
        answer: 1,
        explain: 'Disabilitare la verifica del certificato ti espone a attacchi man-in-the-middle; le credenziali hardcodate trapelano tramite versionamento, liste di processi e log di errore. Entrambe sono rilevazioni reali in qualsiasi code review.' },
    ],
  },

  /* ============================ 4. COME FUNZIONA IL WEB ============================ */
  {
    id: 'web-fundamentals',
    title: 'Come funziona il web (e si rompe)',
    short: 'HTTP, richieste/risposte, cookie, sessioni — la superficie che difenderai o testerai.',
    level: 1, kind: 'lesson', tags: ['web', 'http'], prereq: ['networking-basics'], minutes: 30, xp: 110, pass: 70,
    objectives: [
      'Leggere una richiesta e una risposta HTTP riga per riga',
      'Spiegare cookie, sessioni e perché HTTP è stateless',
      'Distinguere autenticazione da autorizzazione in termini web',
      'Riconoscere la differenza tra 401, 403, 404 e 500',
    ],
    sections: [
      { h: 'HTTP è una lettera, non una connessione', p: [
        'Ogni richiesta HTTP è una lettera indipendente: un <b>metodo</b> (GET, POST, PUT, DELETE), un <b>path</b>, header, e opzionalmente un corpo. Il server risponde con uno <b>status code</b>, header e un corpo. Nulla ricorda la lettera precedente — questo è "stateless".',
      ], html: '<pre><code>GET /account HTTP/1.1\nHost: example.com\nCookie: sessionid=abc123\n\nHTTP/1.1 200 OK\nSet-Cookie: sessionid=abc123; HttpOnly; Secure\nContent-Type: text/html</code></pre>' },
      { h: 'Cookie e sessioni: memoria per un protocollo stateless', p: [
        'Poiché HTTP dimentica, il web ha inventato le <b>sessioni</b>: il server genera un token casuale (l\'id di sessione), salva "token → utente" nel suo database o cache, e consegna il token al browser come <b>cookie</b>. Il browser poi lo presenta a ogni richiesta.',
        'Due flag contano per la sicurezza: <code>HttpOnly</code> (JavaScript non può leggere il cookie — mitiga il furto di token via XSS) e <code>Secure</code> (inviato solo via HTTPS).',
      ]},
      { h: 'Autenticazione vs autorizzazione', p: [
        '<b>Autenticazione</b> = chi sei? (password, MFA, certificato). <b>Autorizzazione</b> = cosa puoi fare? (ruoli, permessi). Un 401 significa "non autenticato"; un 403 significa "autenticato, ma non permesso". Confondere queste due cose è la radice di molte violazioni reali: un utente fa login senza problemi (auth OK) ma può leggere la fattura di un altro utente (authz rotta).',
      ]},
      { h: 'Status code che devi sapere a memoria', p: [
        '<b>200</b> OK · <b>301/302</b> redirect · <b>400</b> bad request · <b>401</b> non autenticato · <b>403</b> vietato · <b>404</b> non trovato · <b>500</b> errore del server. Quando testisci o fai debugging, il code ti dice quale livello è fallito e cosa provare dopo.',
      ]},
    ],
    exercise: {
      title: 'Leggi traffico reale nei DevTools',
      tasks: [
        'Apri un sito che possiedi o un\'app lab, premi F12 → scheda Network, ricarica.',
        'Scegli la prima richiesta del documento e identifica: metodo, path, status code, un header di richiesta, un header di risposta.',
        'Trova un <code>Set-Cookie</code> nella risposta. Controlla se sono presenti i flag HttpOnly/Secure.',
        'Fai logout (se l\'app ha logout) e trova la richiesta che chiude la sessione; nota cosa cambia nel cookie.',
      ],
      solution: 'Dovresti vedere una GET / con 200, header come User-Agent e Content-Type, e un Set-Cookie che porta il token di sessione. Dopo il logout il server tipicamente fa scadere il cookie (Set-Cookie con una data passata) o invalida il token lato server — la differenza conta: un token scaduto ma noto è inutile solo se il server l\'ha anche invalidato.',
    },
    quiz: [
      { id: 'wf1', type: 'mc', q: 'Un utente ha fatto login, clicca sull\'URL della fattura di un altro utente, e riceve 200 OK con la fattura dell\'altro. Quale controllo ha fallito?',
        options: ['Autenticazione', 'Autorizzazione (controllo accessi a livello oggetto)', 'Crittografia del trasporto', 'Scadenza della sessione'],
        answer: 1,
        explain: 'L\'utente è autenticato (ha una sessione valida) ma il server non ha controllato che questo utente possa vedere questo oggetto. Questo è Broken Access Control / IDOR — il punto #1 dell\'OWASP Top 10.' },
      { id: 'wf2', type: 'tf', q: 'I server HTTP/1.1 ricordano per default le richieste precedenti dello stesso client.',
        answer: false,
        explain: 'HTTP è stateless: ogni richiesta sta in piedi da sola. Qualsiasi "memoria" viene da meccanismi a livello applicativo come cookie e sessioni.' },
      { id: 'wf3', type: 'scenario', q: 'Un\'API restituisce 401 per ogni richiesta, anche con un token valido. Il token è stato emesso ieri e l\'orologio del server è corretto.',
        options: ['Il token deve essere inviato nell\'header Authorization (o come l\'API definisce); un 401 generalizzato di solito significa credenziale mancante/malformata, non scaduta', '401 significa sempre scaduto — richiedi un nuovo token', 'L\'API è giù', 'Il DNS sta fallendo'],
        answer: 0,
        explain: '401 = non autenticato. Se un token valido appena emesso prende comunque 401 ovunque, sospetta che il token non venga trasmesso correttamente (header sbagliato, scheme sbagliato, "Bearer " mancante). 403 significherebbe "visto ma non permesso".' },
      { id: 'wf4', type: 'mc', q: 'Cosa prevengono rispettivamente i flag HttpOnly e Secure dei cookie?',
        options: ['HttpOnly previene CSRF; Secure previene XSS', 'HttpOnly impedisce a JavaScript di leggere il cookie (furto via XSS); Secure impedisce che il cookie venga inviato via HTTP semplice (intercettazione)', 'Sono flag identici con nomi diversi', 'HttpOnly crittografa il cookie; Secure lo firma'],
        answer: 1,
        explain: 'HttpOnly = invisibile a document.cookie, affilando il furto di token via script iniettati. Secure = trasmissione solo HTTPS. Nessuno sostituisce una corretta validazione input o i token CSRF.' },
      { id: 'wf5', type: 'scenario', q: 'Vedi: richiesta → 302 verso /login → dopo il login → 302 di ritorno su /account → 200. Poi clicchi "elimina" e ricevi 403.',
        options: ['La sessione è rotta — riavviala', 'L\'autenticazione è riuscita (sei arrivato su /account); l\'azione di elimina è rifiutata perché il tuo ruolo non ha il permesso — una decisione di autorizzazione, funzionante come progettata o configurata male', 'Il server è crashato', 'La catena di redirect indica un DDoS'],
        answer: 1,
        explain: 'Il flusso mostra un ciclo di auth sano. Il 403 sull\'elimina significa che l\'identità è nota ma non permessa per quell\'azione — esattamente a cosa servono i codici di autorizzazione.' },
    ],
  },
]);