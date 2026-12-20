/* curriculum-it-3.js — Traduzione italiana, Level 1 (modulo 5):
   level1-assessment. Stesse regole: id, tipo, ordine opzioni e indici
   risposta identici all'inglese. */
'use strict';

Curriculum.registerTranslation('it', [

  /* ============================ 5. VERIFICA LIVELLO 1 ============================ */
  {
    id: 'level1-assessment',
    title: 'Verifica Livello 1 — Fondamenta',
    short: 'L\'esame di passaggio: reti, sistemi, Python e web in un colpo solo.',
    level: 1, kind: 'assessment', tags: ['assessment'], prereq: ['networking-basics', 'linux-windows', 'python-basics', 'web-fundamentals'], minutes: 20, xp: 250, pass: 70,
    objectives: [
      'Dimostrare di saper ragionare su tutti e quattro i domini fondativi',
      'Identificare il livello o la componente responsabile in ogni scenario',
      'Raggiungere il livello Security Core con fondamenta verificate',
    ],
    sections: [
      { h: 'Come funziona questa verifica', p: [
        'Dodici domande che mescolano scelta multipla, vero/falso e scenari da tutti i moduli del Livello 1. Ti serve il <b>70%</b> per passare. Le domande fallite vengono raccolte per il ripasso — puoi rifarla quante volte vuoi, e la roadmap ti rinvierà al modulo specifico per tutto ciò che continui a sbagliare.',
      ]},
    ],
    exercise: {
      title: 'Autovalutazione prima di iniziare',
      tasks: [
        'Se non sai spiegare NAT, i permessi, un ciclo for su host, e cos\'è un cookie — ripassa prima quei moduli.',
        'Sostieni la verifica in una sola seduta, senza appunti, per ottenere un segnale onesto.',
      ],
      solution: 'Non ci sono trucchetti qui: la verifica misura memoria + ragionamento. Rifallala dopo aver ripassato le aree deboli; la modalità ripasso elenca ogni domanda sbagliata con la sua spiegazione.',
    },
    quiz: [
      { id: 'l1a1', type: 'mc', q: 'A quale livello del modello TCP/IP opera concettualmente TLS?',
        options: ['Link', 'Internet (IP)', 'Transport — gira sopra TCP, sotto i protocolli applicativi', 'Application'],
        answer: 2,
        explain: 'TLS incapsula una connessione TCP (di solito 443) per trasportare dati applicativi in sicurezza — tra transport e application.' },
      { id: 'l1a2', type: 'scenario', q: 'Un server ha IP 10.2.3.4 e gira con nginx su 443 e SSH su 22. Un client a 192.168.0.5:51820 si connette. Cosa appare nella tabella delle connessioni del server per la sessione SSH?',
        options: ['10.2.3.4:22 ↔ 192.168.0.5:51820', '10.2.3.4:443 ↔ 192.168.0.5:51820', 'Solo gli indirizzi MAC', '10.2.3.4 ↔ 192.168.0.5 senza porte'],
        answer: 0,
        explain: 'Ogni connessione è una 4-upla: IP:porta del server e IP:porta del client. La sessione SSH usa la porta 22 lato server; la porta effimera del client la distingue dalle altre connessioni.' },
      { id: 'l1a3', type: 'tf', q: 'chmod 644 rende un file leggibile e scrivibile da tutti.',
        answer: false,
        explain: '644 = proprietario rw, gruppo r, altri r. Nessuno fuori dal proprietario può scrivere. 666 o 777 sarebbero le varianti "per tutti".' },
      { id: 'l1a4', type: 'mc', q: 'Quale comando mostra le ultime 50 voci di log del servizio ssh su un Linux systemd?',
        options: ['tail -50 /var/log/ssh', 'journalctl -u ssh -n 50', 'dmesg | grep ssh | last', 'systemctl log ssh 50'],
        answer: 1,
        explain: 'journalctl -u <unit> -n <righe> è il modo systemd. (Su molte distro ssh logga anche in /var/log/auth, ma la query journal basata sull\'unit è la risposta canonica.)' },
      { id: 'l1a5', type: 'scenario', q: 'Script Python: for i in range(3): print(i). Cosa viene stampato?',
        options: ['1 2 3', '0 1 2', '0 1 2 3', '3 2 1'],
        answer: 1,
        explain: 'range(3) produce 0, 1, 2 — parte da zero, si ferma prima della fine. Errori off-by-one come questo sono il bug di scripting più comune.' },
      { id: 'l1a6', type: 'mc', q: 'Una richiesta porta un cookie di sessione valido ma il server risponde 403. L\'utente sostiene "sono loggato". Chi ha ragione?',
        options: ['L\'utente — un cookie valido significa accesso completo', 'Entrambi: autenticato sì, autorizzato no — il server distingue i due', 'Nessuno — 403 è sempre un bug del server', 'Il cookie non prova nulla'],
        answer: 1,
        explain: 'Cookie valido = autenticazione riuscita. 403 = l\'identità autenticata non ha il permesso per questa azione/risorsa. AuthN e AuthZ sono indipendenti.' },
      { id: 'l1a7', type: 'tf', q: 'UDP è preferita per il DNS perché le query sono piccole e la velocità conta più della consegna garantita.',
        answer: true,
        explain: 'Corretto — il DNS classico usa UDP porta 53 per velocità; TCP si usa per i zone transfer e per risposte oltre 512 byte (e DNSSEC). QUIC/HTTP3 gira anch\'esso su UDP.' },
      { id: 'l1a8', type: 'scenario', q: 'La tua scansione di 300 host lab finisce in 40 secondi. La stessa scansione contro Internet richiede ore. La causa più probabile?',
        options: ['Python è più lento sugli host remoti', 'La maggior parte degli host Internet scarta o filtra le probe senza risposta (firewall), quindi ciascuna aspetta il timeout completo; gli host LAN rispondono RST istantaneamente', 'Lo script ha un bug che si innesca solo su reti grandi', 'Risoluzione DNS degli indirizzi IP'],
        answer: 1,
        explain: 'Le porte filtrate causano timeout (secondi ciascuno × molti host), mentre le porte chiuse su una LAN reattiva restituiscono RST immediato. Il budget dei timeout domina la durata della scansione.' },
      { id: 'l1a9', type: 'mc', q: 'Quale header dice al server quale pagina ha riferito il browser qui, ed è anche controllato da alcune difese CSRF?',
        options: ['User-Agent', 'Referer', 'Accept', 'Set-Cookie'],
        answer: 1,
        explain: 'Referer (storico errore di ortografia) porta l\'URL della pagina di origine. Alcuni framework lo usano come debole segnale CSRF — debole perché i client possono ometterlo o falsificarlo.' },
      { id: 'l1a10', type: 'scenario', q: 'Un\'app web imposta il suo cookie di sessione senza HttpOnly. Viene trovata una vulnerabilità XSS. Cosa cambia per l\'assenza del flag?',
        options: ['Nulla — XSS non c\'entra con i cookie', 'Il JavaScript iniettato ora può leggere document.cookie ed esfiltrare il token di sessione, trasformando XSS in takeover dell\'account', 'Il cookie diventa permanente', 'HTTPS smette di funzionare'],
        answer: 1,
        explain: 'HttpOnly esiste proprio perché gli script iniettati non possano rubare token di sessione. Senza, un solo XSS può escalare a takeover completo dell\'account — defense in depth in azione.' },
      { id: 'l1a11', type: 'mc', q: 'Quale combinazione di comandi useresti per vedere quali processi sono in ascolto su porte in una macchina Windows?',
        options: ['ps aux | grep LISTEN', 'netstat -ano (o Get-NetTCPConnection -State Listen in PowerShell)', 'lsof -i -P', 'ss -tulpn'],
        answer: 1,
        explain: 'netstat -ano mostra le socket in ascolto con i PID su Windows; ss/lsof/ps sono strumenti Linux/macOS. Su Windows moderno, Get-NetTCPConnection è l\'equivalente nativo PowerShell.' },
      { id: 'l1a12', type: 'scenario', q: 'Un analista junior esegue uno script Python che installa un pacchetto da PyPI, ma digita male il nome e installa per sbaglio un pacchetto simile. Poi lo script fallisce. Cosa avrebbe dovuto fare diversamente?',
        options: ['Digitare più veloce', 'Verificare il nome esatto del pacchetto su pypi.org prima di installarlo, e fissare le dipendenze in un requirements.txt da una fonte fidata', 'Usare un linguaggio di programmazione diverso', 'Installare come root per evitare errori di permessi'],
        answer: 1,
        explain: 'Il typosquatting è un rischio reale della supply chain: nomi simili sui registry dei pacchetti possono portare malware. Verifica sempre il nome, preferisci requirements fissati da una lista verificata, e installa in un virtualenv.' },
    ],
  },
]);