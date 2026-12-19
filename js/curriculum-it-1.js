/* curriculum-it-1.js — Traduzione italiana, Level 1 (moduli 1–2):
   networking-basics, linux-windows. Registra le traduzioni via
   Curriculum.registerTranslation('it', [...]).
   REGOLA: id delle domande, tipo, ordine delle opzioni e indici delle
   risposte devono restare identici all'inglese, altrimenti il progresso
   salvato e la coda di ripasso si disallineano. */
'use strict';

Curriculum.registerTranslation('it', [

  /* ============================ 1. FONDAMENTALI DI RETE ============================ */
  {
    id: 'networking-basics',
    title: 'Come funziona davvero Internet',
    short: 'Dispositivi, indirizzi IP e il modello TCP/IP che muove ogni pacchetto.',
    level: 1, kind: 'lesson', tags: ['networking'], prereq: [], minutes: 25, xp: 100, pass: 70,
    objectives: [
      'Spiegare cosa sono un indirizzo IP e una porta e come lavorano insieme',
      'Descrivere i livelli del modello TCP/IP e citare un protocollo per ciascuno',
      'Ripercorrere passo per passo cosa succede quando visiti un sito web',
      'Distinguere TCP da UDP e sapere quando si usa ciascuno',
    ],
    sections: [
      { h: 'Tutto è una conversazione tra indirizzi', p: [
        'Ogni dispositivo connesso a una rete ha un <b>indirizzo IP</b> — un\'etichetta numerica come <code>192.168.1.10</code> (privato, dentro casa tua) o <code>93.45.12.87</code> (pubblico, raggiungibile da Internet). Quando due dispositivi parlano, ogni pacchetto porta entrambi: il mittente e il destinatario.',
        'Un indirizzo IP da solo non basta. Un server web, un server di posta e un server di gioco possono vivere sulla stessa macchina. Ecco a cosa servono le <b>porte</b>: un numero da 0 a 65535 che identifica <i>quale servizio</i> della macchina deve ricevere i dati. Per convenzione, la porta 80 trasporta HTTP, la 443 HTTPS, la 22 SSH.',
        'Quindi "la connessione" è in realtà: <code>192.168.1.10:52314 → 93.45.12.87:443</code>. Il lavoro di sicurezza inizia nel momento in cui sai leggere con fluidezza queste coppie.',
      ]},
      { h: 'Il modello TCP/IP, in quattro livelli', p: [
        'Le reti si insegnano come quattro livelli, ognuno che risolve un problema diverso e incapsula quello inferiore:',
        '<b>1. Link</b> — spostare frame tra dispositivi sulla stessa rete locale (Ethernet, Wi-Fi). Gli indirizzi qui sono indirizzi MAC, saldati nell\'hardware.',
        '<b>2. Internet</b> — instradare pacchetti attraverso molte reti (IP). È qui che vive "l\'indirizzo".',
        '<b>3. Transport</b> — conversazioni end-to-end tra porte (TCP, UDP). TCP aggiunge ordinamento, ritrasmissioni e controllo di flusso; UDP invia datagrammi senza garanzie, il che è più veloce.',
        '<b>4. Application</b> — i protocolli che usi davvero: HTTP, DNS, SMTP, SSH.',
      ], html: null },
      { h: 'Cosa succede quando visiti un sito web', p: [
        'Scrivi <code>https://example.com</code> e premi Invio. In ordine:',
        '<b>1. Risoluzione DNS.</b> Il tuo computer chiede "che IP ha example.com?" — di solito tramite un resolver (il router, o 8.8.8.8). La risposta arriva come record A/AAAA.',
        '<b>2. Handshake TCP.</b> Il tuo sistema apre una connessione verso quell\'IP sulla porta 443 con un handshake in tre vie: SYN → SYN-ACK → ACK.',
        '<b>3. Handshake TLS.</b> Sopra TCP, client e server negoziano la crittografia perché nessuno in mezzo possa leggere il traffico.',
        '<b>4. Richiesta/risposta HTTP.</b> Il browser chiede <code>/</code>, il server risponde con HTML, e il browser lo renderizza.',
        'Ognuno di questi passi è un punto in cui le cose possono fallire, essere intercettate o contraffatte. Conoscere la sequenza è ciò che permette a uno studente di sicurezza di riconoscere gli attacchi più avanti.',
      ]},
      { h: 'TCP vs UDP, in una frase ciascuno', p: [
        '<b>TCP</b> è un flusso affidabile, ordinato e connection-oriented — usato quando perdere dati è inaccettabile (web, posta, SSH).',
        '<b>UDP</b> è datagrammi "lancia e dimentica" — usato quando la velocità conta più dell\'affidabilità (query DNS, videochiamate, giochi online, QUIC/HTTP3).',
      ]},
    ],
    exercise: {
      title: 'Leggi la tua rete',
      tasks: [
        'Apri un terminale ed esegui <code>ip addr</code> (Linux/macOS: <code>ifconfig</code>). Trova il tuo indirizzo IP privato e annotalo.',
        'Esegui <code>ping -c 4 1.1.1.1</code>. Annota i tempi di andata e ritorno — questo misura la raggiungibilità pura, senza TCP di mezzo.',
        'Esegui <code>nslookup example.com</code> (o <code>dig example.com</code>). Identifica quale server DNS ha risposto e che IP ha restituito.',
        'Scrivi a memoria i quattro passi tra premere Invio e vedere la pagina caricarsi. Confronta con la lezione.',
      ],
      solution: 'Dovresti aver visto: un indirizzo privato come 192.168.x.x (la tua LAN), quattro risposte ICMP echo con RTT bassi, e un record A per example.com risolto dal tuo server DNS configurato. L\'IP privato conferma che il tuo dispositivo è dietro NAT — il router traduce tra il tuo indirizzo privato e un indirizzo pubblico.',
    },
    quiz: [
      { id: 'nb1', type: 'mc', q: 'Un utente segnala "il sito si carica ma non riesco a inviare posta dalla stessa macchina". Il server web e il server di posta girano sullo stesso host. Cosa è più probabilmente configurato male?',
        options: ['L\'indirizzo IP della macchina', 'Il mapping delle porte per il servizio di posta', 'I server DNS root', 'L\'indirizzo MAC della scheda di rete'],
        answer: 1,
        explain: 'Entrambi i servizi condividono un IP, quindi IP e MAC vanno bene. Ogni servizio è distinto dalla sua porta (SMTP 25/587, IMAP 143/993). Se il web funziona ma la no, il sospettato è la porta/il servizio della posta.' },
      { id: 'nb2', type: 'tf', q: 'UDP garantisce che i pacchetti arrivino in ordine e ritrasmette qualsiasi cosa persa.',
        answer: false,
        explain: 'Questo descrive TCP. UDP invia datagrammi senza ordinamento, senza ritrasmissione, senza garanzia di consegna — ed è esattamente per questo che DNS e le app in tempo reale lo usano.' },
      { id: 'nb3', type: 'scenario', q: 'Visiti https://shop.example.com. Il tuo browser ha già in cache la risposta DNS, quindi nessuna query DNS viene inviata.',
        context: 'Ordina i passi rimanenti che devono comunque accadere prima che la pagina sia renderizzata.',
        options: [
          'Handshake TCP → handshake TLS → richiesta/risposta HTTP',
          'Handshake TLS → handshake TCP → risoluzione DNS → HTTP',
          'Richiesta HTTP → handshake TCP → handshake TLS',
          'Handshake TCP → richiesta HTTP → handshake TLS'],
        answer: 0,
        explain: 'Con DNS in cache, l\'ordine è: stabilire TCP (SYN/SYN-ACK/ACK) verso la porta 443, negoziare TLS sopra, poi inviare la richiesta HTTP. TLS non può accadere prima che TCP esista; HTTP non può accadere prima che TLS sia impostato (per HTTPS).' },
      { id: 'nb4', type: 'mc', q: 'Quale coppia identifica correttamente "la connessione" al livello transport?',
        options: ['Indirizzo MAC del router → indirizzo MAC del server', 'IP origine:porta origine → IP destinazione:porta destinazione', 'URL → versione HTTP', 'Nome DNS → record A'],
        answer: 1,
        explain: 'Il livello transport identifica le conversazioni con coppie IP + porta. Gli indirizzi MAC sono solo livello link; URL e nomi DNS sono concetti livello application.' },
      { id: 'nb5', type: 'scenario', q: 'Una videochiamata ha voce robotica e si blocca ogni pochi secondi, ma la navigazione web sulla stessa rete funziona bene. L\'app della chiamata usa UDP.',
        options: ['UDP è intrinsecamente non affidabile, quindi collegamenti con perdita/jitter lo penalizzano più della navigazione TCP — coerente con perdita di pacchetti sul percorso', 'UDP non può attraversare i router, quindi la chiamata è bloccata sulla LAN', 'L\'app della chiamata deve essere configurata male per usare TCP invece', 'Anche la navigazione usa UDP, quindi la rete non può essere la causa'],
        answer: 0,
        explain: 'La navigazione TCP ritrasmette silenziosamente i pacchetti persi, nascondendo la perdita. Il video UDP la mostra subito come blocchi/artefatti. Il pattern comportamentale (TCP bene, UDP degradato) indica perdita di pacchetti o jitter, non una configurazione errata del protocollo.' },
    ],
  },

  /* ============================ 2. LINUX E WINDOWS ============================ */
  {
    id: 'linux-windows',
    title: 'Fondamentali di Linux e Windows',
    short: 'I due sistemi operativi in cui vivrai: file, processi, utenti, servizi.',
    level: 1, kind: 'lesson', tags: ['os', 'linux', 'windows'], prereq: [], minutes: 30, xp: 100, pass: 70,
    objectives: [
      'Muoverti in un filesystem Linux e gestire file dalla CLI',
      'Capire utenti, gruppi e permessi (rwx, chmod)',
      'Elencare, ispezionare e fermare processi e servizi su entrambi i sistemi',
      'Leggere i log di base: journalctl su Linux, Event Viewer su Windows',
    ],
    sections: [
      { h: 'Un solo albero, non unità', p: [
        'Windows nasconde i file dietro lettere di unità (<code>C:\\</code>). Linux ha <b>un solo albero</b> che parte da <code>/</code>: tutto è montato sotto. <code>/etc</code> contiene le configurazioni, <code>/var/log</code> i log, <code>/home</code> i dati degli utenti, <code>/bin</code> i programmi.',
        'La shell è la vera interfaccia. Cinque comandi coprono l\'80% del lavoro quotidiano:',
      ], html: '<pre><code>pwd                 # where am I?\nls -la              # list files, including hidden, with details\ncd /var/log         # change directory\ncat file.conf       # print a file\ngrep -i "error" app.log   # search inside files</code></pre>' },
      { h: 'Utenti, gruppi, permessi', p: [
        'Ogni file appartiene a un utente e a un gruppo, e ha tre insiemi di permessi: <b>proprietario / gruppo / altri</b>, ciascuno con <b>r</b>ead (lettura), <b>w</b>rite (scrittura), e<b>x</b>ecute (esecuzione).',
        '<code>-rwxr-xr--</code> significa: il proprietario può leggere/scrivere/eseguire, il gruppo può leggere/eseguire, gli altri possono solo leggere. <code>chmod 755 file</code> imposta esattamente questo (rwx=7, r-x=5, r--=4).',
        'Linux separa <b>root</b> (amministratore onnipotente) dagli utenti normali — una scelta di progetto che limita i danni da un account compromesso. Windows ha amministratori e utenti standard con prompt UAC.',
      ]},
      { h: 'Processi e servizi', p: [
        'Un <b>processo</b> è un programma in esecuzione; un <b>servizio</b> (daemon) è un processo che gira in background dall\'avvio — server web, database, SSH.',
      ], html: '<pre><code># Linux\nps aux | grep nginx     # find a process\nkill 1234               # ask PID 1234 to stop\nsystemctl status ssh    # service state\njournalctl -u ssh -n 50 # last 50 log lines of ssh</code></pre>' },
      { h: 'Equivalenti Windows', p: [
        'Task Manager (o <code>tasklist</code> / <code>Get-Process</code> in PowerShell) elenca i processi; <code>services.msc</code> gestisce i servizi; <b>Event Viewer</b> è la console dei log — log Security per i login, System per eventi di driver/servizi.',
        'Gli oggetti PowerShell non sono righe di testo: <code>Get-Process | Where-Object {$_.CPU -gt 10}</code> filtra oggetti reali. Questo conta perché la maggior parte degli strumenti di sicurezza Windows si basa su PowerShell.',
      ]},
    ],
    exercise: {
      title: 'Chirurgia dei permessi (sicura, locale)',
      tasks: [
        'Crea una directory <code>~/sec-lab</code> e un file <code>notes.txt</code> al suo interno.',
        'Esegui <code>ls -l notes.txt</code> e decodifica a mano la stringa dei permessi: chi può leggere? scrivere? eseguire?',
        'Esegui <code>chmod 600 notes.txt</code>, poi <code>chmod 744 ~/sec-lab</code>. Prevedi ogni risultato prima di eseguire <code>ls -l</code> per verificare.',
        'Trova il PID della shell che stai usando (<code>echo $$</code>) e conferma che appaia nell\'output di <code>ps aux</code>.',
      ],
      solution: '600 = solo lettura/scrittura per il proprietario (nessun accesso gruppo/altri). 744 sulla directory = proprietario rwx, gruppo/altri r-- (senza execute su una directory non puoi elencarla né entrarci — una classica configurazione errata). Il PID della tua shell dovrebbe apparire come processo bash/zsh.',
    },
    quiz: [
      { id: 'lw1', type: 'mc', q: 'Un file mostra <code>-rw-r--r--</code>. Un utente del gruppo del file prova a modificarlo e salvarlo. Cosa succede e perché?',
        options: ['Funziona — il gruppo ha il permesso di scrittura', 'Fallisce — il gruppo ha solo lettura (r--), la scrittura è solo del proprietario', 'Funziona — chiunque può modificare qualsiasi file', 'Fallisce — il file è eseguibile da nessuno'],
        answer: 1,
        explain: 'rw- per il proprietario, r-- per gruppo e altri. Il membro del gruppo può leggere ma non scrivere, quindi il salvataggio fallisce. Servirebbe chmod g+w.' },
      { id: 'lw2', type: 'scenario', q: 'Un amministratore junior esegue <code>chmod -R 777 /var/www</code> per "aggiustare" un errore di upload web.',
        options: ['Ragionevole — 777 è la soluzione standard per le directory web', 'Pericoloso — concede a ogni utente locale scrittura+esecuzione su tutti i file web, un vettore di escalation comune; la soluzione corretta è la proprietà giusta (es. www-data) e 755/644', 'Innocuo — i permessi riguardano solo il server web', 'Pericoloso solo se il server è esposto su Internet'],
        answer: 1,
        explain: '777 = tutti possono leggere, scrivere E eseguire. Qualsiasi account a bassi privilegi compromesso ora può piazzare o modificare file che il server web serve. La vera soluzione mira alla proprietà, non ai permessi generalizzati.' },
      { id: 'lw3', type: 'tf', q: 'Su Linux, i file di configurazione di solito vivono sotto /etc e i log sotto /var/log.',
        answer: true,
        explain: 'Corretto. /etc = configurazione di sistema, /var/log = log (journalctl legge il journal di systemd, che integra questi file).' },
      { id: 'lw4', type: 'mc', q: 'Devi trovare tutti i tentativi di login falliti su un server Windows. Quale strumento apri?',
        options: ['Task Manager → scheda Services', 'Event Viewer → log Windows Security (filtro per event ID 4625)', 'msconfig', 'Resource Monitor → Network'],
        answer: 1,
        explain: 'I login falliti sono registrati nel log degli eventi Security; 4625 è "an account failed to log on". Task Manager e Resource Monitor mostrano l\'attività live, non lo storico.' },
      { id: 'lw5', type: 'scenario', q: 'Un servizio muore continuamente. <code>systemctl status myapp</code> mostra che è entrato in "failed" due secondi dopo l\'avvio, e il journal mostra "Permission denied" su /opt/myapp/config.env.',
        options: ['Il binario del servizio è corrotto — reinstallalo', 'Il servizio gira come utente dedicato che non può leggere il file di configurazione — sistema proprietà/permessi su config.env', 'Il journal è sempre fuorviante; ignoralo', 'Devi eseguire il servizio come root per risolvere'],
        answer: 1,
        explain: '"Permission denied" su un file specifico più fallimento immediato = l\'account del servizio non ha accesso in lettura. Eseguire come root maschererebbe il problema, non lo risolverebbe; reinstallare non cambia nulla.' },
    ],
  },
]);