/* curriculum.js — all learning content, separated from UI.
   Module shape:
     id, title, short, level, kind ('lesson'|'assessment'), tags[], prereq[],
     minutes, objectives[], sections[{h?, p[]|html}], exercise{title, tasks[], solution},
     quiz[{id,type,q,context?,options?,answer,multi?,explain}], pass (0-100), xp
   Question types: 'mc' (single choice), 'tf' (true/false), 'scenario'. */
'use strict';

const Curriculum = (() => {

const MODULES = [

/* ============================ LEVEL 1 — FOUNDATIONS ============================ */
{
  id: 'networking-basics',
  title: 'How the Internet Actually Works',
  short: 'Devices, IP addresses, and the TCP/IP model that moves every packet.',
  level: 1, kind: 'lesson', tags: ['networking'], prereq: [], minutes: 25, xp: 100, pass: 70,
  objectives: [
    'Explain what an IP address and a port are, and how they work together',
    'Describe the TCP/IP layers and name one protocol at each layer',
    'Trace what happens, step by step, when you visit a website',
    'Distinguish TCP from UDP and know when each is used',
    'Recognise private address ranges and explain what NAT does to them',
  ],
  sections: [
    { h: 'Everything is a conversation between addresses', p: [
      'Every device connected to a network has an <b>IP address</b> — a numeric label like <code>192.168.1.10</code> (private, inside your home) or <code>93.45.12.87</code> (public, reachable from the Internet). When two devices talk, each packet carries both: the sender and the receiver.',
      'An IP address alone is not enough. A web server, a mail server and a game server can live on the same machine. That is what <b>ports</b> are for: a number from 0 to 65535 that identifies <i>which service</i> on the machine should receive the data. By convention, port 80 carries HTTP, port 443 carries HTTPS, port 22 carries SSH.',
      'So “the connection” is really: <code>192.168.1.10:52314 → 93.45.12.87:443</code>. Security work starts the moment you can read these pairs fluently.',
    ]},
    { h: 'The TCP/IP model, in four layers', p: [
      'Networking is taught as four layers, each solving a different problem and wrapping the one below it:',
      '<b>1. Link</b> — moving frames between devices on the same local network (Ethernet, Wi-Fi). Addresses here are MAC addresses, burned into the hardware.',
      '<b>2. Internet</b> — routing packets across many networks (IP). This is where “the address” lives.',
      '<b>3. Transport</b> — end-to-end conversations between ports (TCP, UDP). TCP adds ordering, retransmission and flow control; UDP sends datagrams with no guarantees, which is faster.',
      '<b>4. Application</b> — the protocols you actually use: HTTP, DNS, SMTP, SSH.',
    ], html: null },
    { h: 'What happens when you visit a website', p: [
      'Type <code>https://example.com</code> and press Enter. In order:',
      '<b>1. DNS lookup.</b> Your computer asks “what IP is example.com?” — usually via a resolver (your router, or 8.8.8.8). The answer comes back as an A/AAAA record.',
      '<b>2. TCP handshake.</b> Your OS opens a connection to that IP on port 443 with a three-way handshake: SYN → SYN-ACK → ACK.',
      '<b>3. TLS handshake.</b> On top of TCP, client and server negotiate encryption so nobody in the middle can read the traffic.',
      '<b>4. HTTP request/response.</b> Your browser asks for <code>/</code>, the server replies with HTML, and the browser renders it.',
      'Every one of these steps is a place where things can fail, be intercepted, or be spoofed. Knowing the sequence is what lets a security student recognize attacks later.',
    ]},
    { h: 'TCP vs UDP, in one sentence each', p: [
      '<b>TCP</b> is a reliable, ordered, connection-oriented stream — used when losing data is unacceptable (web, email, SSH).',
      '<b>UDP</b> is fire-and-forget datagrams — used when speed matters more than reliability (DNS queries, video calls, online games, QUIC/HTTP3).',
      'Security angle: because UDP needs no handshake, spoofing its source address is cheap — that is the engine behind UDP floods and reflection-amplification DDoS (attackers send small queries to DNS/NTP servers with the victim’s address as source, and the replies storm the victim). TCP’s handshake, meanwhile, is what SYN-flood attacks exhaust.',
    ]},
    { h: 'The ports you should know by heart', p: [
      'Ports split into three ranges: <b>well-known</b> (0–1023, reserved for standard services), <b>registered</b> (1024–49151, for user applications), and <b>dynamic/ephemeral</b> (49152–65535, the temporary source ports your OS picks for outgoing connections).',
      'Memorise the ones that show up in every incident report: <b>22</b> SSH (remote shell), <b>25/587</b> SMTP (mail sending), <b>53</b> DNS (name resolution, over TCP and UDP), <b>80</b> HTTP, <b>443</b> HTTPS, <b>3389</b> RDP (Windows remote desktop), <b>445</b> SMB (Windows file sharing), <b>3306</b> MySQL, <b>5432</b> PostgreSQL, <b>8080/8443</b> alternative web ports.',
      'Every listening port is a door. Internet-wide scanners (Shodan, Censys, plain nmap) enumerate them continuously, so a forgotten test service on port 8080 is discovered within hours. When you harden a machine, the first question is always: which ports listen, which process owns them, and who should be allowed to reach them?',
    ]},
    { h: 'NAT and private address spaces', p: [
      'Almost no device on your home network has a real public IP. The ranges <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> and <code>192.168.0.0/16</code> are reserved for private use (RFC 1918): your phone might be 192.168.1.35, your laptop 192.168.1.12, the router’s LAN side 192.168.1.1. These addresses mean nothing outside your local network.',
      'NAT (network address translation) bridges the two worlds: the router rewrites the source address of every outgoing packet to its single public IP, and keeps a table mapping each internal connection to a port number so replies find their way back. That is how thousands of devices share one public address — and why port forwarding exists: to punch an explicit hole in the NAT table for one specific service.',
      'For security work this matters in both directions. From outside, NAT hides your devices — a poor man’s firewall, though UPnP and misconfigurations erode it — and internet-wide scanners only ever see the public edge. Inside a corporate network, however, moving laterally between hosts on private ranges is exactly what red teams practise.',
    ]},
  ],
  exercise: {
    title: 'Read your own network',
    tasks: [
      'Open a terminal and run <code>ip addr</code> (Linux/macOS: <code>ifconfig</code>). Find your private IP address and note it.',
      'Run <code>ping -c 4 1.1.1.1</code>. Note the round-trip times — this measures raw reachability, no TCP involved.',
      'Run <code>nslookup example.com</code> (or <code>dig example.com</code>). Identify which DNS server answered and what IP it returned.',
      'Write down, from memory, the four steps between pressing Enter and seeing a page load. Compare with the lesson.',
      'Run <code>ss -tulpn</code> (Linux) or <code>netstat -ano</code> (Windows). List the ports your machine listens on and guess which process owns each one.',
    ],
    solution: 'You should have seen: a private address like 192.168.x.x (your LAN), four ICMP echo replies with small RTT, and an A record for example.com resolved by your configured DNS server. The private IP confirms your device is behind NAT — the router translates between your private address and one public address. The listening-ports list is your attack surface in one command: every open port is a service someone could probe.',
  },
  quiz: [
    { id: 'nb1', type: 'mc', q: 'A user reports “the website loads but I can’t send email from the same machine”. The web server and mail server run on the same host. What is most likely misconfigured?',
      options: ['The IP address of the machine', 'The port mapping for the mail service', 'The DNS root servers', 'The MAC address of the NIC'],
      answer: 1,
      explain: 'Both services share one IP, so the IP and MAC are fine. Each service is distinguished by its port (SMTP 25/587, IMAP 143/993). If web works but mail doesn’t, the mail port/service is the suspect.' },
    { id: 'nb2', type: 'tf', q: 'UDP guarantees that packets arrive in order and retransmits anything lost.',
      answer: false,
      explain: 'That describes TCP. UDP sends datagrams with no ordering, no retransmission, no delivery guarantee — which is exactly why DNS and real-time apps use it.' },
    { id: 'nb3', type: 'scenario', q: 'You visit https://shop.example.com. Your browser has already cached the DNS answer, so no DNS query is sent.',
      context: 'Rank the remaining steps that must still happen before the page renders.',
      options: [
        'TCP handshake → TLS handshake → HTTP request/response',
        'TLS handshake → TCP handshake → DNS lookup → HTTP',
        'HTTP request → TCP handshake → TLS handshake',
        'TCP handshake → HTTP request → TLS handshake'],
      answer: 0,
      explain: 'With DNS cached, the order is: establish TCP (SYN/SYN-ACK/ACK) to port 443, negotiate TLS on top of it, then send the HTTP request. TLS cannot happen before TCP exists; HTTP cannot happen before TLS is set up (for HTTPS).' },
    { id: 'nb4', type: 'mc', q: 'Which pair correctly identifies “the connection” at the transport layer?',
      options: ['MAC address of router → MAC address of server', 'Source IP:source port → destination IP:destination port', 'URL → HTTP version', 'DNS name → A record'],
      answer: 1,
      explain: 'The transport layer identifies conversations by IP + port pairs. MAC addresses are link-layer only; URLs and DNS names are application-layer concepts.' },
    { id: 'nb5', type: 'scenario', q: 'A video call sounds robotic and freezes every few seconds, but web browsing on the same network is fine. The call app uses UDP.',
      options: ['UDP is unreliable by design, so lossy/jittery links hurt it more than TCP-based browsing — consistent with packet loss on the path', 'UDP cannot cross routers, so the call is stuck on the LAN', 'The call app must be misconfigured to use TCP instead', 'Browsing uses UDP too, so the network cannot be the cause'],
      answer: 0,
      explain: 'TCP browsing silently retransmits lost packets, hiding loss. UDP video shows it immediately as freezes/artifacts. The behavior pattern (TCP fine, UDP degraded) points to packet loss or jitter, not a protocol misconfiguration.' },
    { id: 'nb6', type: 'mc', q: 'Your laptop shows the address 192.168.1.35. What does that tell you?',
      options: ['It is a public address reachable from anywhere on the Internet', 'It is a private address; the router’s NAT translates it to the public IP', 'It belongs to your ISP’s backbone network', 'It is the address of the DNS server you use'],
      answer: 1,
      explain: '192.168.x.x is an RFC 1918 private range: it only means something inside your local network, and NAT maps it to the router’s single public address.' },
    { id: 'nb7', type: 'scenario', q: 'A server seems unreachable. You want to know whether the failure is on your side, in the middle of the Internet, or at the destination — hop by hop.',
      options: ['traceroute (or tracert on Windows) to the server', 'netstat -ano on your machine', 'nslookup the server’s MX records', 'ipconfig /flushdns'],
      answer: 0,
      explain: 'traceroute shows every router hop and where the path stops responding — exactly the tool for localising where connectivity breaks.' },
    { id: 'nb8', type: 'tf', q: 'Because UDP needs no handshake, it can be abused for flood and reflection-amplification attacks.',
      answer: true,
      explain: 'No handshake means almost no cost to send spoofed UDP datagrams — the basis of UDP floods and DNS/NTP reflection amplification.' },
  ],
},

{
  id: 'linux-windows',
  title: 'Linux & Windows Fundamentals',
  short: 'The two operating systems you will live in: files, processes, users, services.',
  level: 1, kind: 'lesson', tags: ['os', 'linux', 'windows'], prereq: [], minutes: 30, xp: 100, pass: 70,
  objectives: [
    'Navigate a Linux filesystem and manage files with the CLI',
    'Understand users, groups and permissions (rwx, chmod)',
    'List, inspect and stop processes and services on both OSes',
    'Read basic logs: journalctl on Linux, Event Viewer on Windows',
    'Reach servers remotely with SSH and RDP, and know why each is targeted',
  ],
  sections: [
    { h: 'One tree, not drives', p: [
      'Windows hides files behind drive letters (<code>C:\\</code>). Linux has <b>one tree</b> starting at <code>/</code>: everything is mounted under it. <code>/etc</code> holds configuration, <code>/var/log</code> holds logs, <code>/home</code> holds user data, <code>/bin</code> holds programs.',
      'Peek inside <code>/etc/passwd</code> and you see the user database as plain text: one line per user, colon-separated fields — login, user id, group id, description, home directory, shell. Password hashes live separately in <code>/etc/shadow</code>, readable only by root. Windows keeps the equivalent information in the Security Account Manager database — not a readable file, but queryable with <code>net user</code> and PowerShell.',
      'The shell is the real interface. Five commands cover 80% of daily work:',
    ], html: '<pre><code>pwd                 # where am I?\nls -la              # list files, including hidden, with details\ncd /var/log         # change directory\ncat file.conf       # print a file\ngrep -i "error" app.log   # search inside files</code></pre>' },
    { h: 'Users, groups, permissions', p: [
      'Every file belongs to a user and a group, and has three permission sets: <b>owner / group / other</b>, each with <b>r</b>ead, <b>w</b>rite, e<b>x</b>ecute.',
      '<code>-rwxr-xr--</code> means: owner can read/write/execute, group can read/execute, others can only read. <code>chmod 755 file</code> sets exactly that (rwx=7, r-x=5, r--=4).',
      'Linux separates <b>root</b> (all-powerful admin) from normal users — a design choice that limits damage from a compromised account. Windows has administrators and standard users with UAC prompts.',
      'Two details bite people: the <b>umask</b>, which subtracts permissions from everything newly created (a umask of 022 means new files are never group- or world-writable), and special bits — the sticky bit on <code>/tmp</code> stops users deleting each other’s files even though the directory is world-writable. When “who can write here?” comes up, check both.',
    ]},
    { h: 'Processes and services', p: [
      'A <b>process</b> is a running program; a <b>service</b> (daemon) is a process that runs in the background from boot — web servers, databases, SSH.',
    ], html: '<pre><code># Linux\nps aux | grep nginx     # find a process\nkill 1234               # ask PID 1234 to stop\nsystemctl status ssh    # service state\njournalctl -u ssh -n 50 # last 50 log lines of ssh</code></pre>' },
    { h: 'Windows equivalents', p: [
      'Task Manager (or <code>tasklist</code> / <code>Get-Process</code> in PowerShell) lists processes; <code>services.msc</code> manages services; <b>Event Viewer</b> is the log console — Security log for logins, System for driver/service events.',
      'PowerShell objects are not text lines: <code>Get-Process | Where-Object {$_.CPU -gt 10}</code> filters real objects. This matters because most Windows security tooling is PowerShell-based.',
      'Startup is the persistence side of the same coin: <code>services.msc</code> shows what launches at boot, Task Scheduler runs jobs on timers, and the Startup folder plus the registry Run keys launch programs at login. Anything that survives a reboot is usually listed in one of these four places — which is why analysts check all of them when hunting persistence.',
    ]},
    { h: 'Logs and the everyday toolkit', p: [
      'When something happens, the logs remember. Linux keeps them in <code>/var/log</code> (auth.log, syslog, per-service files) and in the systemd journal, read with <code>journalctl</code>: <code>-u ssh</code> for one service, <code>-n 50</code> for the last lines, <code>-f</code> to follow live. Windows records events in <b>Event Viewer</b>: the Security log for logins and object access, System for drivers and services, Application for programs.',
      'The daily commands are small and composable: <code>grep</code> to filter, <code>find</code> to locate files by name or age, <code>less</code> to page through output, <code>tail -f</code> to watch a log grow, <code>curl</code> to fetch URLs. PowerShell equivalents: <code>Select-String</code>, <code>Get-ChildItem</code>, <code>Get-Content -Wait</code>, <code>Invoke-WebRequest</code>. Fluency here is what turns “I have a 2 GB log” into “I have the twelve lines that matter”.',
    ]},
    { h: 'Remote access: SSH and RDP', p: [
      'Administrators reach servers over the network instead of carrying a monitor. On Linux that means <b>SSH</b> (port 22): prefer key-based authentication — a private key never travels, and a weak password can be guessed while a key cannot. On Windows it means <b>RDP</b> (port 3389), the remote desktop protocol.',
      'RDP is the single most targeted service in ransomware incidents: exposed 3389 ports with weak or reused passwords are scanned and brute-forced continuously. If you must expose remote access, put it behind a VPN, require keys or multi-factor authentication, and watch the logs — every successful login is an event worth reviewing.',
    ]},
  ],
  exercise: {
    title: 'Permission surgery (safe, local)',
    tasks: [
      'Create a directory <code>~/sec-lab</code> and a file <code>notes.txt</code> inside it.',
      'Run <code>ls -l notes.txt</code> and decode the permission string by hand: who can read? write? execute?',
      'Run <code>chmod 600 notes.txt</code>, then <code>chmod 744 ~/sec-lab</code>. Predict each result before running <code>ls -l</code> to check.',
      'Find the PID of the shell you are using (<code>echo $$</code>) and confirm it appears in <code>ps aux</code> output.',
    ],
    solution: '600 = owner read/write only (no group/other access). 744 on the directory = owner rwx, group/other r-- (no execute on a directory means you cannot list or enter it — a classic misconfiguration). Your shell PID should show up as a bash/zsh process.',
  },
  quiz: [
    { id: 'lw1', type: 'mc', q: 'A file shows <code>-rw-r--r--</code>. A user in the file’s group tries to edit and save it. What happens and why?',
      options: ['It works — group has write permission', 'It fails — group only has read (r--), write is owner-only', 'It works — anyone can edit any file', 'It fails — the file is executable by nobody'],
      answer: 1,
      explain: 'rw- for the owner, r-- for group and other. The group member can read but not write, so saving fails. chmod g+w would be needed.' },
    { id: 'lw2', type: 'scenario', q: 'A junior admin runs <code>chmod -R 777 /var/www</code> to “fix” a web upload error.',
      options: ['Reasonable — 777 is the standard fix for web directories', 'Dangerous — it grants every local user write+execute on all web files, a common escalation vector; proper fix is correct ownership (e.g. www-data) and 755/644', 'Harmless — permissions only affect the web server', 'Only dangerous if the server is internet-facing'],
      answer: 1,
      explain: '777 = everyone can read, write AND execute. Any compromised low-privilege account could now plant or modify files the web server serves. The real fix targets ownership, not blanket permissions.' },
    { id: 'lw3', type: 'tf', q: 'On Linux, configuration files traditionally live under /etc and logs under /var/log.',
      answer: true,
      explain: 'Correct. /etc = system configuration, /var/log = logs (journalctl reads the systemd journal, which supplements these files).' },
    { id: 'lw4', type: 'mc', q: 'You must find every failed login attempt on a Windows server. Which tool do you open?',
      options: ['Task Manager → Services tab', 'Event Viewer → Windows Security log (filter for event ID 4625)', 'msconfig', 'Resource Monitor → Network'],
      answer: 1,
      explain: 'Failed logins are recorded in the Security event log; 4625 is “an account failed to log on”. Task Manager and Resource Monitor show live activity, not history.' },
    { id: 'lw5', type: 'scenario', q: 'A service keeps dying. <code>systemctl status myapp</code> shows it entered “failed” two seconds after start, and the journal shows “Permission denied” on /opt/myapp/config.env.',
      options: ['The service binary is corrupted — reinstall it', 'The service runs as a dedicated user that cannot read the config file — fix ownership/permissions on config.env', 'The journal is always misleading; ignore it', 'You must run the service as root to fix this'],
      answer: 1,
      explain: '“Permission denied” on a specific file plus instant failure = the service account lacks read access. Running as root would mask the problem, not fix it; reinstalling changes nothing.' },
    { id: 'lw6', type: 'mc', q: 'Which file on a Linux server lists the local user accounts?',
      options: ['/etc/shadow', '/etc/passwd', '/etc/login.defs', '/var/log/auth.log'],
      answer: 1,
      explain: '/etc/passwd holds one line per user (login, uid, gid, home, shell); the password hashes are in /etc/shadow, readable only by root.' },
    { id: 'lw7', type: 'scenario', q: 'A Windows machine behaves strangely and you suspect something starts at every boot. Where do you look first?',
      options: ['services.msc, Task Scheduler and the Startup folder/registry Run keys', 'The Recycle Bin', 'Event Viewer’s Application log only', 'The hosts file'],
      answer: 0,
      explain: 'Anything that survives a reboot appears in one of the four classic persistence locations: services, scheduled tasks, Startup folder, registry Run keys.' },
    { id: 'lw8', type: 'tf', q: 'RDP (port 3389) exposed to the Internet with weak passwords is one of the most commonly brute-forced services in ransomware incidents.',
      answer: true,
      explain: 'Internet-wide scanners enumerate 3389 constantly; weak or reused passwords fall quickly. Put remote access behind a VPN or MFA, and watch the login events.' },
  ],
},
{
  id: 'python-basics',
  title: 'Python for Security People',
  short: 'The scripting language of security: variables, loops, requests, and reading data.',
  level: 1, kind: 'lesson', tags: ['python', 'scripting'], prereq: [], minutes: 35, xp: 120, pass: 70,
  objectives: [
    'Write small scripts with variables, conditionals and loops',
    'Read and write files, and parse structured data (JSON, CSV)',
    'Make HTTP requests and inspect responses',
    'Understand why Python is the default tool for security automation',
    'Manage script dependencies safely with pip and virtual environments',
  ],
  sections: [
    { h: 'Why Python, of all languages', p: [
      'Python wins in security because it reads like pseudocode, has a huge standard library, and every major tool (Nmap, Wireshark, Burp, Scapy, Impacket) exposes a Python API. You do not need to be a developer — you need to automate the boring 20% of an investigation.',
      'The ecosystem matters as much as the language: <code>pip</code> installs packages from PyPI, and a <b>virtual environment</b> (<code>python3 -m venv .venv</code>) gives each project its own isolated set of packages, so two scripts can depend on different versions of the same library without fighting. Security twist: package names are typosquatted (<code>reqeusts</code> instead of <code>requests</code>), so install from exact names, pin versions in a requirements file, and treat third-party packages as code you have not reviewed yet.',
    ]},
    { h: 'The five constructs you actually need', p: [
      'Variables, <code>if/elif/else</code>, <code>for</code>/<code>while</code> loops, lists/dicts, and functions cover almost every security script:',
    ], html: '<pre><code>hosts = ["10.0.0.1", "10.0.0.2"]\nfindings = {}\n\nfor host in hosts:\n    if host not in findings:\n        findings[host] = []\n    # ... check ports, append findings\n\nprint(findings)</code></pre>' },
    { h: 'Files and JSON', p: [
      'Scripts live or die by the data they read. Reports, scan results and logs are usually JSON or CSV:',
    ], html: '<pre><code>import json, csv\n\ndata = json.load(open("scan.json"))   # dict from JSON\nwith open("out.csv", "w", newline="") as f:\n    w = csv.writer(f)\n    w.writerow(["host", "port"])\n    w.writerows(rows)</code></pre>' },
    { h: 'Talking to the network with requests', p: [
      'The <code>requests</code> library turns HTTP into a few readable lines. This is the backbone of web security testing and of half the internal tooling you will read about:',
    ], html: '<pre><code>import requests\n\nr = requests.get("https://example.com", timeout=10)\nprint(r.status_code)          # 200\nprint(r.headers["Server"])    # what is serving it</code></pre>' },
    { h: 'The security mindset in code', p: [
      'When you write security scripts: always set <b>timeouts</b> (a hanging request must not freeze your scan), handle exceptions per-item (one bad host must not kill the run), and never hardcode credentials. These habits separate a toy script from a tool.',
      'Two more rules for scripts that touch real infrastructure: default to <b>read-only</b> operations (GET before POST, list before delete) so a bug cannot cause damage, and log what you did — timestamps, targets, actions — because your own scan is also an event someone may have to reconstruct afterwards.',
    ]},
  ],
  exercise: {
    title: 'Mini port-scan report (lab only)',
    tasks: [
      'Create <code>hosts.txt</code> with three IPs from your own lab VM network (or use 127.0.0.1 and two made-up addresses).',
      'Write a script that loops over the hosts, tries a TCP connection to port 22 with a 1-second timeout, and records open/closed in a dict.',
      'Extend it to write the results as CSV. Run it twice — the second run must not crash.',
      'Bonus: use <code>requests</code> against <code>http://localhost</code> of your lab and print the status code and Server header.',
    ],
    solution: 'A working script loops with try/except around socket.create_connection((host, 22), timeout=1), stores {"open": bool} per host, and writes host,port,state rows to CSV. Only hosts in your own lab or localhost should ever be scanned — scanning networks without written authorization is illegal.',
  },
  quiz: [
    { id: 'py1', type: 'mc', q: 'In the loop above, what does <code>findings[host] = []</code> guarantee before appending?',
      options: ['That the host is reachable', 'That each host has its own list, so appends do not overwrite other hosts’ data', 'That the CSV file is created', 'That port 22 is open'],
      answer: 1,
      explain: 'Initializing an empty list per host ensures each key gets a fresh list. Without it you would either crash on a missing key or share one list across hosts.' },
    { id: 'py2', type: 'scenario', q: 'A scan script processes 500 hosts. Host #237 returns malformed data and raises an exception; the script stops and no report is produced.',
      options: ['Correct behavior — fail fast so bad data is noticed', 'The bug is a missing per-host try/except: one bad item should be logged and skipped, not abort the whole run', 'The fix is to increase the timeout', 'The fix is to remove host 237 from the list'],
      answer: 1,
      explain: 'Batch tools must isolate failures per item. Catching exceptions inside the loop (and recording the error) lets the report finish with 499 successes and one flagged failure.' },
    { id: 'py3', type: 'tf', q: 'JSON and CSV are both text formats, but JSON preserves nested structure while CSV is flat rows of columns.',
      answer: true,
      explain: 'Correct. JSON maps to dicts/lists (nesting); CSV is a table. Scan tools often emit JSON; spreadsheets prefer CSV.' },
    { id: 'py4', type: 'mc', q: 'Why do security scripts always set explicit timeouts on network calls?',
      options: ['To make requests faster', 'Because a non-responding host would otherwise block the script indefinitely, stalling the whole scan', 'To avoid DNS lookups', 'Timeouts encrypt the connection'],
      answer: 1,
      explain: 'Without a timeout, a filtered/dropped packet can hang a connection for minutes. On 500 hosts that turns a 10-minute scan into a multi-day one.' },
    { id: 'py5', type: 'scenario', q: 'A colleague’s script contains <code>requests.get(url, verify=False)</code> and their admin password in plain text at the top.',
      options: ['Both are fine for internal tools', 'verify=False disables TLS certificate validation (MITM risk) and hardcoded passwords leak via repos/logs — use a secrets manager or env vars, keep verification on', 'Only verify=False is a problem', 'Only the password is a problem'],
      answer: 1,
      explain: 'Disabling certificate verification exposes you to man-in-the-middle attacks; hardcoded credentials leak through version control, process lists and error logs. Both are real findings in any code review.' },
    { id: 'py6', type: 'mc', q: 'Two of your scripts need different versions of the same library and keep breaking each other. What is the standard fix?',
      options: ['Install both versions globally and hope imports pick the right one', 'Give each project its own virtual environment (python3 -m venv) with pinned requirements', 'Rename the library in one script', 'Delete the older script'],
      answer: 1,
      explain: 'Virtual environments isolate dependencies per project; pinning versions in a requirements file makes them reproducible on any machine.' },
    { id: 'py7', type: 'scenario', q: 'A script opens a log file, processes it, and is run in a loop over hundreds of files. After a while it crashes with “Too many open files”. Most likely cause?',
      options: ['The log files are too large to read', 'The script opens files without closing them — use <code>with open(...)</code> so each file closes automatically, even on errors', 'Python has a bug with loops', 'The files are in the wrong directory'],
      answer: 1,
      explain: 'Each open() without a matching close() leaks a file descriptor; after enough leaks you hit the OS limit. The with statement guarantees the file is closed even if an exception is raised.' },
    { id: 'py8', type: 'tf', q: 'Installing a package named like a popular one (a “typosquat”, e.g. reqeusts instead of requests) is a realistic supply-chain risk.',
      answer: true,
      explain: 'Typosquatted packages can carry malware or exfiltrate data on install. Install exact names, pin versions, and review requirements files before running them.' },
  ],
},

{
  id: 'web-fundamentals',
  title: 'How the Web Works (and Breaks)',
  short: 'HTTP, requests/responses, cookies, sessions — the surface you will defend or test.',
  level: 1, kind: 'lesson', tags: ['web', 'http'], prereq: ['networking-basics'], minutes: 30, xp: 110, pass: 70,
  objectives: [
    'Read an HTTP request and response line by line',
    'Explain cookies, sessions and why HTTP is stateless',
    'Distinguish authentication from authorization in web terms',
    'Recognize the difference between 401, 403, 404 and 500',
    'Recognise why input validation and output encoding are the root of most web bugs',
  ],
  sections: [
    { h: 'HTTP is a letter, not a connection', p: [
      'Each HTTP request is an independent letter: a <b>method</b> (GET, POST, PUT, DELETE), a <b>path</b>, headers, and optionally a body. The server answers with a <b>status code</b>, headers and a body. Nothing remembers the previous letter — that is “stateless”.',
      'A few headers do the heavy lifting: <code>Host</code> (which site you want — one IP can host many domains), <code>Cookie</code> (your session token going out), <code>Authorization</code> (credentials or tokens), <code>Content-Type</code> (the body’s format — guessing it wrong is a classic bug), <code>User-Agent</code> (who is asking). Reading these five tells you most of what happened in a request.',
    ], html: '<pre><code>GET /account HTTP/1.1\nHost: example.com\nCookie: sessionid=abc123\n\nHTTP/1.1 200 OK\nSet-Cookie: sessionid=abc123; HttpOnly; Secure\nContent-Type: text/html</code></pre>' },
    { h: 'Cookies and sessions: memory for a stateless protocol', p: [
      'Because HTTP forgets, the web invented <b>sessions</b>: the server generates a random token (the session id), stores “token → user” in its database or cache, and hands the token to the browser as a <b>cookie</b>. The browser then presents it on every request.',
      'Two flags matter for security: <code>HttpOnly</code> (JavaScript cannot read the cookie — mitigates token theft via XSS) and <code>Secure</code> (only sent over HTTPS).',
      'A third, <code>SameSite</code>, controls when the browser sends the cookie on cross-site requests: <code>Strict</code> or <code>Lax</code> blocks it on requests triggered from other sites, which is the modern first line of defence against CSRF. Cookies also have a <code>Domain</code> and <code>Path</code> scope — a cookie set for <code>.example.com</code> is sent to every subdomain, which is why a compromised subdomain can be a stepping stone.',
    ]},
    { h: 'Authentication vs authorization', p: [
      '<b>Authentication</b> = who are you? (password, MFA, certificate). <b>Authorization</b> = what may you do? (roles, permissions). A 401 means “not authenticated”; a 403 means “authenticated, but not allowed”. Confusing these two is the root of many real breaches: a user logs in fine (auth OK) but can read another user’s invoice (authz broken).',
      'How identity travels matters too. Classic web apps use a <b>session cookie</b> (server keeps state, browser holds an opaque id). APIs increasingly use <b>bearer tokens</b> (often JWTs) sent in the <code>Authorization: Bearer …</code> header. The catch: a stolen bearer token works until it expires unless the server actively revokes it — so short lifetimes, refresh flows, and revocation lists are not optional extras.',
    ]},
    { h: 'Status codes you must know cold', p: [
      '<b>200</b> OK · <b>301/302</b> redirects · <b>400</b> bad request · <b>401</b> unauthenticated · <b>403</b> forbidden · <b>404</b> not found · <b>500</b> server error. When testing or debugging, the code tells you which layer failed and what to try next.',
      'A few more show up in real incidents: <b>429</b> Too Many Requests (rate limiting — you or a scanner tripped a threshold), and the gateway family <b>502</b> Bad Gateway / <b>503</b> Unavailable / <b>504</b> Gateway Timeout, which mean a reverse proxy (nginx, a load balancer) could not get a healthy answer from the upstream app. 502/503/504 usually point at the backend being down or overloaded, not at the proxy itself.',
    ]},
    { h: 'The attack surface in one page', p: [
      'Every web input is a potential injection point. Four failure patterns cover most real bugs. <b>XSS</b> (cross-site scripting): the app renders attacker-controlled script into a page, stealing sessions or defacing content. <b>SQL injection</b>: user input is concatenated into a database query, letting an attacker read or modify data. <b>CSRF</b>: a logged-in user is tricked into sending an authenticated request they did not intend. <b>Broken access control / IDOR</b>: the app fails to check that the requester may touch the requested object.',
      'The common root cause is <b>trusting user input</b>. The fixes are boring and reliable: validate and encode output (XSS), use parameterized queries instead of string building (SQLi), require anti-CSRF tokens and SameSite cookies (CSRF), and check object-level permissions on every request (IDOR). None of these are exotic — they are the difference between a toy app and a defensible one, and they reappear at every later level.',
    ]},
  ],
  exercise: {
    title: 'Read real traffic in DevTools',
    tasks: [
      'Open any site you own or a lab app, press F12 → Network tab, reload.',
      'Pick the first document request and identify: method, path, status code, one request header, one response header.',
      'Find a <code>Set-Cookie</code> in the response. Check whether HttpOnly/Secure flags are present.',
      'Log out (if the app has logout) and find the request that ends the session; note what changes in the cookie.',
    ],
    solution: 'You should see a GET / with 200, headers like User-Agent and Content-Type, and a Set-Cookie carrying the session token. After logout the server typically expires the cookie (Set-Cookie with a past date) or invalidates the token server-side — the difference matters: an expired-but-known token is useless only if the server also invalidated it.',
  },
  quiz: [
    { id: 'wf1', type: 'mc', q: 'A user is logged in, clicks another user’s invoice URL, and gets 200 OK with the other invoice. Which control failed?',
      options: ['Authentication', 'Authorization (object-level access control)', 'Transport encryption', 'Session expiry'],
      answer: 1,
      explain: 'The user is authenticated (they have a valid session) but the server did not check that this user may view this object. This is Broken Access Control / IDOR — the #1 item on the OWASP Top 10.' },
    { id: 'wf2', type: 'tf', q: 'HTTP/1.1 servers remember previous requests from the same client by default.',
      answer: false,
      explain: 'HTTP is stateless: each request stands alone. Any “memory” comes from application-layer mechanisms like cookies and sessions.' },
    { id: 'wf3', type: 'scenario', q: 'An API returns 401 for every request, even with a valid token. The token was issued yesterday and the server clock is correct.',
      options: ['The token must be sent in the Authorization header (or however the API defines it); a 401 across the board usually means the credential is missing/malformed, not expired', '401 always means expired — request a new token', 'The API is down', 'DNS is failing'],
      answer: 0,
      explain: '401 = unauthenticated. If a freshly-issued valid token still gets 401 everywhere, suspect the token is not being transmitted correctly (wrong header, wrong scheme, missing “Bearer ”). 403 would mean “seen but not allowed”.' },
    { id: 'wf4', type: 'mc', q: 'What do the HttpOnly and Secure cookie flags each prevent?',
      options: ['HttpOnly prevents CSRF; Secure prevents XSS', 'HttpOnly stops JavaScript from reading the cookie (XSS theft); Secure stops the cookie being sent over plain HTTP (eavesdropping)', 'They are identical flags with different names', 'HttpOnly encrypts the cookie; Secure signs it'],
      answer: 1,
      explain: 'HttpOnly = invisible to document.cookie, blunting token theft via injected scripts. Secure = HTTPS-only transmission. Neither replaces proper input validation or CSRF tokens.' },
    { id: 'wf5', type: 'scenario', q: 'You see: request → 302 to /login → after login → 302 back to /account → 200. Then you click “delete” and get 403.',
      options: ['The session is broken — restart it', 'Authentication succeeded (you reached /account); the delete action is refused because your role lacks permission — an authorization decision, working as designed or misconfigured', 'The server crashed', 'The redirect chain indicates a DDoS'],
      answer: 1,
      explain: 'The flow shows a healthy auth cycle. The 403 on delete means the identity is known but not permitted for that action — exactly what authorization codes are for.' },
    { id: 'wf6', type: 'mc', q: 'Why does a web application need sessions, given that HTTP is stateless?',
      options: ['Because HTTP cannot carry cookies', 'Because every request is independent, so the app needs a way to recognise “the same user” across requests — the session id links them', 'Because servers cannot store data', 'Because browsers block scripts'],
      answer: 1,
      explain: 'Stateless means each request stands alone; the session id is the glue that lets the server reconstruct who is asking on every new request.' },
    { id: 'wf7', type: 'scenario', q: 'A site “remembers” your shopping cart while you browse, but logs you out every time you open a new tab. What is the most likely cause?',
      options: ['The cookie has no Domain set', 'The session cookie is not persisted across tabs (no Max-Age/Expires, or a SameSite/Secure misconfiguration), so each tab starts without the session', 'The server returns 500', 'The browser does not support HTTP'],
      answer: 1,
      explain: 'A session cookie without an expiry lives only for one browser session; SameSite/Secure/Domain misconfiguration are the usual suspects when cookies behave inconsistently across tabs or sites.' },
    { id: 'wf8', type: 'tf', q: 'A 502 Bad Gateway response means the web application itself threw an unhandled error.',
      answer: false,
      explain: '502 means a gateway or reverse proxy could not get a valid response from the upstream server — the failure is between the proxy and the app, not necessarily inside the app. An unhandled app error is usually a 500.' },
  ],
},
{
  id: 'level1-assessment',
  title: 'Level 1 Assessment — Foundations',
  short: 'The gate exam: networking, OS, Python and web fundamentals in one run.',
  level: 1, kind: 'assessment', tags: ['assessment'], prereq: ['networking-basics', 'linux-windows', 'python-basics', 'web-fundamentals'], minutes: 20, xp: 250, pass: 70,
  objectives: [
    'Prove you can reason across all four foundation domains',
    'Identify the layer or component responsible in each scenario',
    'Reach the Security Core level with verified fundamentals',
  ],
  sections: [
    { h: 'How this assessment works', p: [
      'Twelve questions mixing multiple choice, true/false and scenarios from all Level 1 modules. You need <b>70%</b> to pass. Failed questions are collected for review — you can retake as many times as you want, and the roadmap will point you back to the specific module for anything you keep missing.',
    ]},
  ],
  exercise: {
    title: 'Self-check before you start',
    tasks: [
      'If you cannot explain NAT, permissions, a for-loop over hosts, and what a cookie is — revisit those modules first.',
      'Take the assessment in one sitting, without notes, to get an honest signal.',
    ],
    solution: 'There is no trick here: the assessment measures recall + reasoning. Retake it after reviewing weak areas; the review mode lists every missed question with its explanation.',
  },
  quiz: [
    { id: 'l1a1', type: 'mc', q: 'Which layer of the TCP/IP model does TLS operate at, conceptually?',
      options: ['Link', 'Internet (IP)', 'Transport — it runs on top of TCP, below application protocols', 'Application'],
      answer: 2,
      explain: 'TLS wraps a TCP connection (usually 443) to carry application data securely — between transport and application.' },
    { id: 'l1a2', type: 'scenario', q: 'A server has IP 10.2.3.4 and runs nginx on 443 and SSH on 22. A client at 192.168.0.5:51820 connects. What appears in the server’s connection table for the SSH session?',
      options: ['10.2.3.4:22 ↔ 192.168.0.5:51820', '10.2.3.4:443 ↔ 192.168.0.5:51820', 'Only the MAC addresses', '10.2.3.4 ↔ 192.168.0.5 with no ports'],
      answer: 0,
      explain: 'Each connection is a 4-tuple: server IP:port and client IP:port. The SSH session uses port 22 on the server side; the ephemeral client port distinguishes it from other connections.' },
    { id: 'l1a3', type: 'tf', q: 'chmod 644 makes a file readable and writable by everyone.',
      answer: false,
      explain: '644 = owner rw, group r, other r. Nobody outside the owner can write. 666 or 777 would be the “everyone” variants.' },
    { id: 'l1a4', type: 'mc', q: 'Which command shows the last 50 log entries of the ssh service on a systemd Linux?',
      options: ['tail -50 /var/log/ssh', 'journalctl -u ssh -n 50', 'dmesg | grep ssh | last', 'systemctl log ssh 50'],
      answer: 1,
      explain: 'journalctl -u <unit> -n <lines> is the systemd way. (On many distros ssh logs to /var/log/auth too, but the unit-based journal query is the canonical answer.)' },
    { id: 'l1a5', type: 'scenario', q: 'Python script: for i in range(3): print(i). What is printed?',
      options: ['1 2 3', '0 1 2', '0 1 2 3', '3 2 1'],
      answer: 1,
      explain: 'range(3) yields 0, 1, 2 — start at zero, stop before the end. Off-by-one errors like this are the most common scripting bug.' },
    { id: 'l1a6', type: 'mc', q: 'A request carries a valid session cookie but the server answers 403. The user claims “I’m logged in”. Who is right?',
      options: ['The user — a valid cookie means full access', 'Both: authenticated yes, authorized no — the server distinguishes the two', 'Neither — 403 is always a server bug', 'The cookie proves nothing'],
      answer: 1,
      explain: 'Valid cookie = authentication succeeded. 403 = the authenticated identity lacks permission for this action/resource. AuthN and AuthZ are independent.' },
    { id: 'l1a7', type: 'tf', q: 'UDP is preferred for DNS because queries are small and speed matters more than guaranteed delivery.',
      answer: true,
      explain: 'Correct — classic DNS uses UDP port 53 for speed; TCP is used for zone transfers and responses exceeding 512 bytes (and DNSSEC). QUIC/HTTP3 also runs over UDP.' },
    { id: 'l1a8', type: 'scenario', q: 'Your scan of 300 lab hosts finishes in 40 seconds. The same scan against the internet takes hours. The most likely cause?',
      options: ['Python is slower on remote hosts', 'Most internet hosts drop or filter unanswered probes (firewalls), so each waits for the full timeout; LAN hosts reply RST instantly', 'The script has a bug that only triggers on big networks', 'DNS resolution of IP addresses'],
      answer: 1,
      explain: 'Filtered ports cause timeouts (seconds each × many hosts), while closed ports on a responsive LAN return immediate RST. Timeout budgeting dominates scan duration.' },
    { id: 'l1a9', type: 'mc', q: 'Which header tells the server which page referred the browser here, and is also checked by some CSRF defenses?',
      options: ['User-Agent', 'Referer', 'Accept', 'Set-Cookie'],
      answer: 1,
      explain: 'Referer (historical misspelling) carries the originating page URL. Some frameworks use it as a weak CSRF signal — weak because clients can omit or forge it.' },
    { id: 'l1a10', type: 'scenario', q: 'A web app sets its session cookie without HttpOnly. An XSS vulnerability is found. What does the missing flag change?',
      options: ['Nothing — XSS is unrelated to cookies', 'Injected JavaScript can now read document.cookie and exfiltrate the session token, turning XSS into account takeover', 'The cookie becomes permanent', 'HTTPS stops working'],
      answer: 1,
      explain: 'HttpOnly exists precisely so injected scripts cannot steal session tokens. Without it, a single XSS can escalate to full account takeover — defense in depth in action.' },
    { id: 'l1a11', type: 'mc', q: 'Which combination of commands would you use to see which processes are listening on ports on a Windows machine?',
      options: ['ps aux | grep LISTEN', 'netstat -ano (or Get-NetTCPConnection -State Listen in PowerShell)', 'lsof -i -P', 'ss -tulpn'],
      answer: 1,
      explain: 'netstat -ano shows listening sockets with PIDs on Windows; ss/lsof/ps are Linux/macOS tools. On modern Windows, Get-NetTCPConnection is the PowerShell-native equivalent.' },
    { id: 'l1a12', type: 'scenario', q: 'A junior analyst runs a Python script that installs a package from PyPI, but mistypes the name and accidentally installs a look-alike package. The script then fails. What should they have done differently?',
      options: ['Typed faster', 'Verified the exact package name on pypi.org before installing, and pinned dependencies in a requirements.txt from a trusted source', 'Used a different programming language', 'Installed as root to avoid permission errors'],
      answer: 1,
      explain: 'Typosquatting is a real supply-chain risk: look-alike names on package registries can ship malware. Always verify the name, prefer pinned requirements from a vetted list, and install in a virtualenv.' },
  ],
},

/* ============================ LEVEL 2 — SECURITY CORE ============================ */
{
  id: 'security-principles',
  title: 'Security Principles & Threat Modeling',
  short: 'CIA, least privilege, defense in depth — and how to think like an attacker.',
  level: 2, kind: 'lesson', tags: ['theory', 'mindset'], prereq: ['level1-assessment'], minutes: 30, xp: 130, pass: 70,
  objectives: [
    'Apply the CIA triad to a real system design',
    'Explain least privilege, defense in depth and fail-safe defaults',
    'Build a simple threat model: assets → threats → controls',
    'Recognize security vs usability trade-offs',
  ],
  sections: [
    { h: 'The CIA triad', p: [
      '<b>Confidentiality</b> — only authorized parties can read data. <b>Integrity</b> — data is not altered by unauthorized parties. <b>Availability</b> — the system works when needed. Every control you will ever meet maps to at least one of these three. Encryption serves confidentiality; hashes and signatures serve integrity; redundancy and backups serve availability.',
    ]},
    { h: 'Four principles that shape every architecture', p: [
      '<b>Least privilege:</b> every user, process and service gets only the permissions it needs — nothing more. A compromised low-privilege component should stay contained.',
      '<b>Defense in depth:</b> multiple independent layers (firewall → MFA → patching → monitoring). No single failure should be catastrophic.',
      '<b>Fail-safe defaults:</b> access is denied unless explicitly granted; the system’s default state is safe.',
      '<b>Security through obscurity is not security:</b> hiding a port number delays attackers; it does not stop them. Real controls survive when the attacker knows your design.',
    ]},
    { h: 'Threat modeling in five minutes', p: [
      'You do not need a framework to start. Ask four questions about any system:',
      '<b>1. What are we protecting?</b> (assets: user data, keys, uptime). <b>2. What can go wrong?</b> (theft, tampering, outage). <b>3. What do we do about it?</b> (controls). <b>4. Did we do a good job?</b> (verify).',
      'Example — a small company’s password manager: asset = the vault database; threats = credential theft via phishing, server compromise, insider; controls = MFA, encryption at rest, audit logs, least-privilege admin access; verification = restore drills and log review.',
    ]},
    { h: 'The trade-off everything lives on', p: [
      'Security always costs something — time, money, convenience. A 20-character rotating password scheme that nobody can remember gets written on sticky notes; “security” theater loses to real usability. The professional skill is choosing controls whose cost is acceptable <i>and actually maintained</i>.',
    ]},
  ],
  exercise: {
    title: 'Threat-model your own laptop',
    tasks: [
      'List three assets on your laptop that would hurt to lose (not the hardware — the data).',
      'For each asset, name one realistic threat (theft, malware, lost device, cloud account takeover).',
      'Pick one control per threat that you could implement today, and one you cannot (e.g. full-disk encryption already on?).',
      'Write a 3-line summary: asset / threat / control. This is a mini STRIDE-style model.',
    ],
    solution: 'A good answer looks like: “Browser passwords — phishing steal — MFA + password manager”; “Work files — laptop theft — full-disk encryption (FileVault/BitLocker/LUKS) + remote wipe”; “Cloud account — credential reuse — unique password + MFA”. Notice every control maps to a CIA property.',
  },
  quiz: [
    { id: 'sp1', type: 'mc', q: 'A hospital encrypts patient records at rest but the backup server has no redundancy and failed last month. Which CIA properties are affected?',
      options: ['Only confidentiality', 'Confidentiality OK; availability compromised (backup failed), integrity at risk if restores are untested', 'All three are fine', 'Only availability'],
      answer: 1,
      explain: 'Encryption protects confidentiality. A failed, untested backup threatens availability — and an untested restore also puts integrity (can we trust what we recover?) in question.' },
    { id: 'sp2', type: 'scenario', q: 'A developer says: “Our admin panel URL is secret — nobody knows it, so it’s secure.”',
      options: ['Sound strategy — obscurity is a valid primary control', 'This is security through obscurity: URLs leak via logs, referrers, scans and brute force; real controls (authN/authZ, network restrictions) are required', 'Correct, but only for internal tools', 'Obscurity plus strong passwords equals full security'],
      answer: 1,
      explain: 'Kerckhoffs’s principle: a system must be secure even if the attacker knows its design. Hidden URLs are found by scanners in minutes; authentication and access control are the actual defense.' },
    { id: 'sp3', type: 'tf', q: 'Least privilege means a compromised web-server process should not be able to read the database’s config or other users’ files.',
      answer: true,
      explain: 'Exactly. Each component runs with minimal permissions, so a breach in one layer does not automatically own the whole system.' },
    { id: 'sp4', type: 'scenario', q: 'Startup choice: SSO with MFA for all employees (slightly slower login) vs. no SSO with simple passwords (faster onboarding). Which framing is correct?',
      options: ['Usability always wins — pick passwords', 'MFA removes the most common attack path (stolen credentials); the small friction cost is usually worth it — this is a deliberate risk trade-off, not a matter of taste', 'Both are equally secure', 'SSO is less secure because one key opens everything'],
      answer: 1,
      explain: 'Stolen/reused passwords cause the majority of breaches; MFA neutralizes them. SSO concentrates risk but with MFA + monitoring it is generally stronger than fragmented password logins.' },
    { id: 'sp5', type: 'mc', q: 'Which set correctly maps controls to CIA properties?',
      options: ['Encryption → integrity; backups → confidentiality; hashes → availability', 'Encryption → confidentiality; hashes/signatures → integrity; redundancy/backups → availability', 'Firewall → availability; MFA → integrity; VPN → confidentiality', 'All controls serve all three equally'],
      answer: 1,
      explain: 'The canonical mapping: confidentiality via encryption/access control, integrity via hashes/signatures/validation, availability via redundancy/backup/DC protection.' },
  ],
},
{
  id: 'crypto-fundamentals',
  title: 'Cryptography You Can Actually Use',
  short: 'Hashing, encryption, TLS and passwords — the concepts behind every secure system.',
  level: 2, kind: 'lesson', tags: ['crypto'], prereq: ['security-principles'], minutes: 35, xp: 130, pass: 70,
  objectives: [
    'Distinguish hashing from encryption from signing — and know when each applies',
    'Explain why passwords must be hashed slowly (bcrypt/argon2) and never encrypted',
    'Describe what TLS actually guarantees and what it does not',
    'Recognize the difference between secret, public and private keys',
  ],
  sections: [
    { h: 'Three tools, three jobs', p: [
      '<b>Hashing</b> is one-way: input → fixed-size fingerprint, impossible to reverse. SHA-256 of “hello” is always the same 64 hex chars; you cannot get “hello” back. Use: integrity checks, password storage (with a slow hash), commit identification.',
      '<b>Encryption</b> is two-way with a key: encrypt → ciphertext → decrypt with the right key. Use: keeping data secret at rest and in transit.',
      '<b>Digital signatures</b> use a private key to sign and a public key to verify: “this exact data came from the holder of the private key”. Use: software updates, certificates, JWTs.',
    ]},
    { h: 'Password storage: the only correct answer', p: [
      'Never store passwords. Store a <b>slow hash</b> of the password with a unique per-user <b>salt</b>: bcrypt, scrypt, or argon2id. “Slow” is the feature — it makes each guess cost milliseconds instead of nanoseconds, so a stolen database cannot be brute-forced at GPU speed.',
      'Fast hashes (MD5, plain SHA-256) are for integrity, not passwords. Encrypting passwords is never right: if you can decrypt them, an attacker with the key can too.',
    ]},
    { h: 'What TLS really does', p: [
      'TLS gives you three things on top of TCP: <b>confidentiality</b> (encryption), <b>integrity</b> (tamper detection), and <b>server authentication</b> (the certificate proves you reached the real example.com, signed by a trusted CA).',
      'What TLS does <i>not</i> do: it does not verify the server’s <i>software</i> is honest, does not protect data after it arrives (XSS still steals sessions), and does not hide metadata like which sites you visited (SNI/ESNI aside). “https://” in the address bar is a starting point, not a finish line.',
    ]},
    { h: 'Symmetric vs asymmetric, in one table', p: [
      '<b>Symmetric</b> (AES): one shared key, fast, used for bulk data. <b>Asymmetric</b> (RSA, ECC): public/private pair, slow, used to exchange the symmetric key or to sign. TLS uses both: asymmetric to agree, symmetric to transfer. That is why “end-to-end encryption” can be efficient at all.',
    ]},
  ],
  exercise: {
    title: 'Hash it, break it (locally)',
    tasks: [
      'Run <code>echo -n "hello" | sha256sum</code> and compare with an online SHA-256 of “hello” — identical? Now try "hello\\n" (with newline): different hash. Why does that matter for integrity checks?',
      'Install or use an online bcrypt tool: hash "password123" twice. Same output? Why?',
      'Compute SHA-256 of a 1 MB file, modify one byte, recompute. What property does this demonstrate, and what does it NOT tell you?',
    ],
    solution: 'Hashes are byte-exact: any change (even a newline) flips the digest — that is integrity checking. bcrypt salts each hash randomly, so identical passwords produce different hashes; verification extracts the salt from the stored hash. File hashing detects <i>that</i> data changed, not <i>what</i> changed or who did it — for that you need signatures.',
  },
  quiz: [
    { id: 'cf1', type: 'mc', q: 'A database of user passwords is stolen. The passwords were stored as SHA-256(password). What is the attacker’s best move?',
      options: ['They cannot do anything — hashes are unbreakable', 'Brute-force/dictionary-attack at GPU speed: unsalted fast hashes fall to rainbow tables and hardware in hours', 'They must decrypt first, which is impossible', 'They can only read the hashes, useless'],
      answer: 1,
      explain: 'SHA-256 is fast by design — billions of guesses/second on a GPU. Without a slow adaptive hash (bcrypt/argon2) and per-user salt, stored passwords fall quickly.' },
    { id: 'cf2', type: 'scenario', q: 'A developer stores passwords as AES(password, key) “so we can show users their password if they forget it”.',
      options: ['Fine — reversible storage is a feature', 'Wrong twice: reversible password storage means any key leak exposes every password, and “show me your password” is itself an anti-pattern — use reset flows, not retrieval', 'Only the second part is wrong', 'Acceptable if the key is on the same server'],
      answer: 1,
      explain: 'Passwords should be one-way (slow hash). If you can decrypt them, so can attackers who steal the DB + key. Modern practice: password reset emails, never password display.' },
    { id: 'cf3', type: 'tf', q: 'A valid TLS certificate means the website’s code is trustworthy.',
      answer: false,
      explain: 'The certificate proves you reached the real domain (CA-verified). It says nothing about the server software — a phishing site can have perfect TLS.' },
    { id: 'cf4', type: 'mc', q: 'Why does TLS use asymmetric cryptography at all if symmetric AES is so much faster?',
      options: ['AES cannot encrypt network traffic', 'To authenticate and securely exchange the symmetric session key over an insecure channel — then AES does the heavy lifting', 'Historical accident; modern TLS is symmetric-only', 'So browsers do not need certificates'],
      answer: 1,
      explain: 'The classic hybrid: asymmetric (or ECDHE) solves “how do we agree on a secret without meeting”, symmetric solves “how do we move gigabytes cheaply”.' },
    { id: 'cf5', type: 'scenario', q: 'A software update server signs each update with its private key; clients verify with the embedded public key. An attacker modifies the update binary but has no private key.',
      options: ['The modification is undetectable — signatures only prove origin, not content', 'Signature verification fails on the client: the tampered binary no longer matches the signature — integrity + origin both enforced', 'The attacker can re-sign with the public key', 'Clients ignore signatures on HTTPS downloads'],
      answer: 1,
      explain: 'A signature covers the exact bytes. Any modification invalidates it, and only the private key holder could produce a valid new signature. This is how package managers and OS updates work.' },
  ],
},

{
  id: 'authn-authz',
  title: 'Authentication & Authorization',
  short: 'Passwords, MFA, OAuth, sessions, RBAC — identity controls end to end.',
  level: 2, kind: 'lesson', tags: ['identity'], prereq: ['security-principles'], minutes: 30, xp: 120, pass: 70,
  objectives: [
    'Classify factors: something you know / have / are',
    'Explain MFA and why SMS is the weakest common second factor',
    'Describe OAuth 2.0 roles (client, resource owner, authorization, resource server) at a conceptual level',
    'Compare RBAC vs ABAC and pick correctly in scenarios',
  ],
  sections: [
    { h: 'Three factors, one rule', p: [
      '<b>Knowledge</b> (password, PIN), <b>possession</b> (phone, hardware key), <b>inherence</b> (fingerprint, face). MFA = two or more <i>different</i> factors. Two passwords are not MFA. A password + TOTP app is; a password + hardware security key (FIDO2/WebAuthn) is stronger still, because the key cryptographically binds to the real site — phishing-resistant.',
    ]},
    { h: 'Why SMS second factors are last-resort', p: [
      'SMS can be intercepted via SIM-swap, SS7 routing attacks, or malware on the phone. It is better than nothing, but TOTP apps or passkeys/FIDO2 are meaningfully stronger. If a service offers both, choose the stronger one.',
    ]},
    { h: 'OAuth 2.0 and OIDC without the headache', p: [
      'OAuth 2.0 answers: “how can app A get limited access to my data on service B, without me giving A my password?” The <b>authorization server</b> issues a scoped <b>access token</b>; the <b>resource server</b> accepts it. OpenID Connect adds identity (“who is logged in”) on top.',
      'The classic mistake: treating an access token as a user’s password, or granting “full account” scope when “read calendar only” exists. Least privilege applies to tokens too.',
    ]},
    { h: 'RBAC vs ABAC', p: [
      '<b>RBAC</b> (role-based): permissions attach to roles (“admin”, “editor”), roles attach to users. Simple, auditable, the default in most enterprises. <b>ABAC</b> (attribute-based): decisions use attributes (user dept, time, resource sensitivity, IP). Finer-grained, used for “edit this document only during business hours from corporate IP”. Real systems mix both.',
    ]},
  ],
  exercise: {
    title: 'Audit an OAuth flow (conceptual)',
    tasks: [
      'Click “Sign in with Google” on any site. After redirect, note which domains appear in the URL bar and what query parameters you can see (code, state, scope, redirect_uri).',
      'Find the service’s privacy/docs page and identify what scopes it requests. Are they minimal?',
      'Write one sentence: what does the third-party app receive, and what does it NOT receive (your Google password)?',
    ],
    solution: 'You should see a redirect to accounts.google.com with client_id, redirect_uri, scope and state parameters, then back to the app with a ?code=... The app exchanges the code server-side for tokens. It never sees your Google password — that is the entire point of OAuth.',
  },
  quiz: [
    { id: 'aa1', type: 'mc', q: 'Which combination counts as true multi-factor authentication?',
      options: ['Password + security question', 'Password + TOTP code from an authenticator app', 'PIN + fingerprint on the same device sensor', 'Two different passwords'],
      answer: 1,
      explain: 'Password = knowledge; TOTP app = possession (the registered device). Security questions are knowledge (often guessable); two passwords are one factor twice.' },
    { id: 'aa2', type: 'scenario', q: 'An employee receives a call: “IT helpdesk, we need your login code to verify your account.” The code arrives 30 seconds later.',
      options: ['Share it — IT asked', 'Refuse: any code sent to your phone is an authentication factor, and sharing it hands over your second factor. Real IT never asks for codes; this is MFA-fatigue/relay phishing', 'Share it only if they know your employee ID', 'Forward it to a colleague first'],
      answer: 1,
      explain: 'One-time codes are possessions, not secrets to share. This exact script powers push-bombing and helpdesk-impersonation attacks. Verify by calling IT back on a known number.' },
    { id: 'aa3', type: 'tf', q: 'In OAuth 2.0, the client application receives the user’s password from the authorization server.',
      answer: false,
      explain: 'Never. The client receives a scoped access token (after exchanging an authorization code). Password-based grant was deprecated for exactly this reason.' },
    { id: 'aa4', type: 'scenario', q: 'A hospital needs: “nurses can view assigned patients’ records; doctors can view and annotate; anyone outside the ward cannot, even with a valid role.”',
      options: ['Pure RBAC is sufficient', 'RBAC covers role differences, but the ward/location condition needs attributes — ABAC (or RBAC + contextual constraints) fits', 'No access control can express this', 'Only mandatory access control (MILS) can'],
      answer: 1,
      explain: 'Role alone cannot express “assigned patients” or “inside the ward”. Attribute-based rules (assignment, location) layer on top of roles — the realistic enterprise answer.' },
    { id: 'aa5', type: 'mc', q: 'What makes FIDO2/passkeys phishing-resistant where TOTP is not?',
      options: ['They are longer codes', 'The credential is bound to the genuine domain cryptographically; a fake site cannot get the key to sign for it', 'They work offline', 'They expire every 30 seconds'],
      answer: 1,
      explain: 'TOTP codes can be relayed in real time to a phishing proxy. FIDO2 signatures include the relying-party origin — a lookalike domain gets an unusable signature.' },
  ],
},
{
  id: 'owasp-vulns',
  title: 'Vulnerabilities & the OWASP Top 10',
  short: 'Injection, XSS, broken access control — the flaws behind most real breaches.',
  level: 2, kind: 'lesson', tags: ['web', 'owasp'], prereq: ['security-principles', 'web-fundamentals'], minutes: 40, xp: 140, pass: 70,
  objectives: [
    'Explain injection (SQLi) and how parameterized queries stop it',
    'Distinguish reflected, stored and DOM XSS and their impacts',
    'Recognize broken access control (IDOR) and why it is #1',
    'Map each vulnerability to its root cause, not just its symptom',
  ],
  sections: [
    { h: 'The root cause pattern', p: [
      'Most web vulnerabilities share one origin: <b>the application trusts user input it should not trust</b>. SQL injection trusts strings inside queries; XSS trusts strings inside pages; path traversal trusts strings inside filenames. Learn the pattern and the long list becomes a short one.',
    ]},
    { h: 'SQL injection, concretely', p: [
      'A login query built by concatenation:',
    ], html: '<pre><code>"SELECT * FROM users WHERE user=\'&lt;u&gt;\' AND pass=\'&lt;p&gt;\'"</code></pre>' },
    { p: ['If <code>u</code> is <code>admin\'--</code>, the query becomes <code>... WHERE user=\'admin\'--\' AND pass=...</code> — the comment swallows the password check. The fix is never “filter bad characters”; it is <b>parameterized queries</b> (prepared statements), where the database treats input as data, never as code:'], html: '<pre><code>cursor.execute("SELECT * FROM users WHERE user=%s AND pass=%s", (u, p))</code></pre>' },
    { h: 'XSS in three flavors', p: [
      '<b>Reflected:</b> malicious script rides in the URL and bounces off the page (phishing links). <b>Stored:</b> the script is saved (comment, profile) and runs for every visitor — the most damaging. <b>DOM-based:</b> the flaw lives entirely in client-side JavaScript handling the URL/storage.',
      'Impact: steal sessions, perform actions as the victim, deface, deliver malware. Defense: context-aware output encoding + CSP as a second layer.',
    ]},
    { h: 'Broken access control: the #1 problem', p: [
      'The OWASP Top 10’s first entry is not a fancy exploit — it is “the server forgot to check”. <b>IDOR</b> (insecure direct object reference): change <code>/invoice/1001</code> to <code>/invoice/1002</code> and read someone else’s data. No malware, no injection — just a missing ownership check.',
      'Why it tops the list: every app has object references, and access-control logic is easy to forget on one endpoint out of two hundred. Fix: centralized authz checks, deny by default, test every object reference.',
    ]},
    { h: 'The rest of the list, in one line each', p: [
      '<b>Cryptographic failures:</b> weak/no TLS, hardcoded keys. <b>Injection</b> beyond SQL: LDAP, OS command, NoSQL. <b>Insecure design:</b> flaws baked into architecture. <b>Security misconfiguration:</b> default creds, open buckets, verbose errors. <b>Vulnerable components:</b> old libraries with known CVEs. <b>Auth failures:</b> weak passwords, broken sessions. <b>Integrity failures:</b> unsigned updates, deserialization. <b>Logging failures:</b> no audit trail, no alerting.',
    ]},
  ],
  exercise: {
    title: 'Find the flaw (safe, local only)',
    tasks: [
      'Install or open a deliberately-vulnerable practice app locally: OWASP Juice Shop (docker or npm) or DVWA. Never practice on real sites.',
      'Complete two beginner challenges (e.g. “Classic SQLi” and an IDOR/access-control one).',
      'For each, write down: the input vector, what the server did wrong, and the fix a developer should apply.',
    ],
    solution: 'Juice Shop’s login bypass works exactly like the concatenation example above; its access-control challenges are IDORs (change an id in the URL/API). The fixes: parameterized queries everywhere; per-object authorization checks on every handler. If you cannot install anything, study the Juice Shop source on GitHub and trace one challenge by reading code.',
  },
  quiz: [
    { id: 'ov1', type: 'mc', q: 'Which fix actually prevents SQL injection?',
      options: ['Escaping single quotes in input', 'Parameterized queries / prepared statements', 'A WAF in front of the app', 'Hiding the database error messages'],
      answer: 1,
      explain: 'Parameterization separates code from data at the database driver level — injection becomes impossible by construction. Escaping is bypassable; WAFs filter patterns but miss novel encodings; hiding errors only reduces information leak.' },
    { id: 'ov2', type: 'scenario', q: 'A comment field on a forum stores whatever users type and renders it back to every visitor without encoding. An attacker posts <code>&lt;script&gt;...&lt;/script&gt;</code>.',
      options: ['Reflected XSS — the script bounces off one page', 'Stored XSS — the script is saved and executes for every visitor of that page', 'DOM XSS only', 'Nothing — browsers strip script tags from stored content'],
      answer: 1,
      explain: 'Persisted payload + executed on every load = stored XSS, the most damaging flavor (session theft, actions as victims). Browsers do not strip stored scripts; the app must encode output.' },
    { id: 'ov3', type: 'tf', q: 'IDOR is a form of broken access control where object references are not validated against the requesting user.',
      answer: true,
      explain: 'Correct. The server fulfills the request because it never checks “does this user own/see this object?” — the definition of broken object-level authorization.' },
    { id: 'ov4', type: 'mc', q: 'Why is “security misconfiguration” (default passwords, open storage, debug mode in prod) so common in real breaches?',
      options: ['Hackers are extremely lucky', 'It is not a coding flaw — it is an operational/attention failure: defaults ship insecure and nobody owns the hardening checklist', 'It only affects small companies', 'Misconfigurations are automatically patched by providers'],
      answer: 1,
      explain: 'No exploit needed: the door is open because nobody closed it. This is why cloud security tooling and baselines (CIS benchmarks) exist — to make “closed by default” the norm.' },
    { id: 'ov5', type: 'scenario', q: 'An app returns detailed stack traces with file paths and SQL on every 500 error, in production.',
      options: ['Harmless — only developers see errors', 'Information disclosure: stack traces reveal internals (framework, paths, query structure) that accelerate targeted attacks; production should show generic errors and log details server-side', 'Good practice for debugging', 'Only a problem if HTTPS is missing'],
      answer: 1,
      explain: 'Verbose errors are an attacker’s map. Keep diagnostics in server logs; return opaque error codes to clients. It is a small config change with real risk reduction.' },
  ],
},

{
  id: 'network-defense',
  title: 'Firewalls, Segmentation & Network Defense',
  short: 'Perimeters, zones, IDS/IPS and the controls that contain breaches.',
  level: 3, kind: 'lesson', tags: ['defense', 'networking'], prereq: ['level2-assessment'], minutes: 35, xp: 140, pass: 70,
  objectives: [
    'Explain what firewalls actually filter and the difference between stateful and stateless',
    'Describe network segmentation and why it limits lateral movement',
    'Distinguish IDS vs IPS and their deployment positions',
    'Apply zero-trust ideas: verify explicitly, least privilege, assume breach',
  ],
  sections: [
    { h: 'What a firewall really does', p: [
      'A firewall inspects traffic and applies rules: source/destination IP, port, protocol — and (stateful) the connection’s state. “Allow established responses, deny everything else inbound” is the classic baseline.',
      'Host firewalls (Windows Defender Firewall, iptables/nftables, uf w) matter too: they are the last layer before the service, and they can block lateral movement between machines on the same network.',
    ]},
    { h: 'Segmentation: containing the blast radius', p: [
      'One flat network means one compromised host can reach everything. <b>Segmentation</b> splits the network into zones (users, servers, DMZ, management, IoT/guest) with controlled inter-zone traffic.',
      'The point is not purity — it is <b>containment</b>: when the cash-register VLAN is popped, the attacker still cannot reach the database VLAN or the domain controllers. Every segment boundary is a place where lateral movement must be explicitly allowed or denied.',
    ]},
    { h: 'IDS vs IPS', p: [
      '<b>IDS</b> (intrusion detection system) passively monitors a copy of traffic and alerts — it cannot block, but it cannot break the network either. <b>IPS</b> (intrusion prevention system) sits inline and can drop/modify traffic in real time — stronger protection, but a false positive can take services down.',
      'Modern deployments often combine: IPS in “detection mode” first to tune, then enforced. Cloud equivalents: security groups, NACLs, WAF, cloud-native IDS.',
    ]},
    { h: 'Zero trust in one paragraph', p: [
      'Traditional perimeter security assumed “inside the network = trusted”. Zero trust rejects that: <b>verify every request explicitly</b> (identity, device health, context), grant <b>least-privilege</b> access per request, and <b>assume breach</b> — design as if the attacker is already inside, so segmentation, monitoring and micro-segmentation do the work.',
      'You do not need a vendor to start: MFA everywhere, segment the network, log everything, and never let “it’s internal” substitute for authorization.',
    ]},
  ],
  exercise: {
    title: 'Map your home/small-office network',
    tasks: [
      'List every device on your network (router admin page or <code>arp -a</code> / <code>ip neigh</code>).',
      'Identify which are IoT/smart devices vs computers/servers — and whether they could talk to each other.',
      'Check your router: is guest Wi-Fi enabled? Does it isolate clients from the main network?',
      'Write one segmentation improvement you could make today (guest SSID, VLAN, firewall rule).',
    ],
    solution: 'Typical findings: smart devices on the same flat network as laptops (a compromised IoT device can reach everything), guest Wi-Fi missing or not isolated. Enabling a guest SSID with client isolation is the cheapest real segmentation step available at home.',
  },
  quiz: [
    { id: 'nd1', type: 'mc', q: 'A stateful firewall’s key advantage over stateless filtering is:',
      options: ['It is faster', 'It tracks connection state, so it can allow return traffic for legitimate outbound connections without opening inbound ports', 'It encrypts traffic', 'It blocks all attacks automatically'],
      answer: 1,
      explain: 'Stateful inspection remembers “this inbound packet is the response to our outbound request” — the basis of NAT-era firewalling. Stateless rules must open ports explicitly, which is broader exposure.' },
    { id: 'nd2', type: 'scenario', q: 'An attacker compromises a reception printer (flat network) and from it scans every server, finding unpatched ones.',
      options: ['The printers were unlucky', 'Flat network = no containment; segmentation (separate VLANs, restricted inter-zone rules) would have blocked the scan path from the printer zone to server zones', 'Servers should not be patched anyway', 'IDS would have stopped the scan automatically'],
      answer: 1,
      explain: 'This is the segmentation lesson: the initial compromise was minor, but a flat network turned it into full reconnaissance. Zone boundaries + deny-by-default inter-zone traffic contain it.' },
    { id: 'nd3', type: 'tf', q: 'An IDS can block malicious traffic in real time.',
      answer: false,
      explain: 'IDS is passive (monitor + alert). Blocking inline is the IPS’s job — with the trade-off that false positives can disrupt legitimate traffic.' },
    { id: 'nd4', type: 'mc', q: 'Zero trust replaces which assumption?',
      options: ['Encryption is unnecessary inside the network', '“Inside the perimeter = trusted” — instead, every request is verified and granted least privilege regardless of location', 'MFA is only for internet users', 'Firewalls are useless'],
      answer: 1,
      explain: 'Zero trust’s core shift: location no longer implies trust. Identity, device and context are checked per request; access is minimal and monitored.' },
    { id: 'nd5', type: 'scenario', q: 'A company enables MFA but leaves all internal servers reachable from any workstation without restriction “because they’re internal”.',
      options: ['Fine — MFA covers identity', 'Contradicts zero trust and defense in depth: a compromised workstation can reach everything laterally; internal traffic still needs segmentation and least-privilege rules', 'MFA makes segmentation optional', 'Only affects cloud workloads'],
      answer: 1,
      explain: 'MFA protects the front door; segmentation protects the hallway. Attackers who steal a session or compromise a host move laterally — internal allow-lists are what stop that.' },
  ],
},{
  id: 'level2-assessment',
  title: 'Level 2 Assessment — Security Core',
  short: 'The gate exam: principles, crypto, identity and vulnerabilities in one run.',
  level: 2, kind: 'assessment', tags: ['assessment'], prereq: ['security-principles', 'crypto-fundamentals', 'authn-authz', 'owasp-vulns'], minutes: 25, xp: 280, pass: 70,
  objectives: [
    'Prove you can reason across all four Security Core domains',
    'Identify the control or flaw responsible in each scenario',
    'Reach Security Practice with verified core knowledge',
  ],
  sections: [
    { h: 'How this assessment works', p: [
      'Ten questions mixing multiple choice, true/false and scenarios from all Level 2 modules. You need <b>70%</b> to pass. Failed questions are collected for review — retake as many times as you want.',
    ]},
  ],
  exercise: {
    title: 'Self-check before you start',
    tasks: [
      'If you cannot explain CIA, slow password hashing, MFA factors, or IDOR — revisit those modules first.',
      'Take the assessment in one sitting, without notes, for an honest signal.',
    ],
    solution: 'The assessment measures recall + reasoning. Retake after reviewing weak areas; review mode lists every missed question with its explanation.',
  },
  quiz: [
    { id: 'l2a1', type: 'mc', q: 'Which control primarily serves integrity rather than confidentiality?',
      options: ['AES encryption at rest', 'TLS in transit', 'Digital signatures on software updates', 'MFA on admin accounts'],
      answer: 2,
      explain: 'Signatures prove the update came from the holder of the private key and was not modified — integrity + origin. Encryption serves confidentiality; MFA serves authentication.' },
    { id: 'l2a2', type: 'scenario', q: 'A password hash starts with <code>$2b$12$...</code> (bcrypt, cost 12). An attacker with the stolen database tries to reverse it.',
      options: ['They can decrypt it with the salt', 'Brute-forcing is deliberately expensive: cost factor 12 makes each guess ~milliseconds, so GPU clusters take years for strong passwords — this is why slow hashes are used', 'Hashes are unbreakable, nothing to worry about', 'They can look up any bcrypt hash online instantly'],
      answer: 1,
      explain: 'The $2b$ prefix identifies bcrypt; cost 12 = 2^12 iterations. Slow + salted = stolen DB is a long offline attack, not an instant one. Reversing is impossible by design.' },
    { id: 'l2a3', type: 'tf', q: 'A 403 response means the server understood the request but refuses to authorize it.',
      answer: true,
      explain: 'Correct — 401 = “who are you?” (unauthenticated), 403 = “I know you, but no” (unauthorized). The distinction drives debugging.' },
    { id: 'l2a4', type: 'mc', q: 'Which is the correct defense against SQL injection?',
      options: ['Filtering input for dangerous characters', 'Parameterized queries so input is never parsed as SQL code', 'Storing passwords with MD5', 'Returning generic error pages'],
      answer: 1,
      explain: 'Prepared statements make injection structurally impossible. Character filtering is a bypassable blacklist; the others are unrelated controls.' },
    { id: 'l2a5', type: 'scenario', q: 'An employee’s password is stolen via phishing on a site without MFA. The company has MFA everywhere else.',
      options: ['MFA would not have helped — passwords are too weak', 'MFA on that account would have blocked the attack: the stolen password alone is not enough without the second factor — this is why MFA coverage must be universal, not partial', 'The company is fine because other accounts have MFA', 'Phishing is unfixable'],
      answer: 1,
      explain: 'Stolen-credential attacks are the most common breach path; MFA neutralizes them. Partial MFA coverage leaves exactly the accounts attackers target.' },
    { id: 'l2a6', type: 'tf', q: 'OAuth 2.0 access tokens should be scoped to the minimum permissions needed.',
      answer: true,
      explain: 'Correct — least privilege applies to tokens: “read calendar” not “full account”. Over-scoped tokens turn any token leak into full account compromise.' },
    { id: 'l2a7', type: 'mc', q: 'A web app renders user profile bios without HTML encoding, and a user posts <code>&lt;img src=x onerror=...&gt;</code>. What is the flaw class?',
      options: ['SQL injection', 'Stored XSS — the payload is saved and executes in every viewer’s browser', 'CSRF', 'Broken authentication'],
      answer: 1,
      explain: 'Persisted script executed on render = stored XSS. The fix is context-aware output encoding (and CSP as defense in depth).' },
    { id: 'l2a8', type: 'scenario', q: 'Two systems: A stores passwords as salted bcrypt hashes; B stores them encrypted with a server-side key. Which is better practice and why?',
      options: ['B — encryption is stronger than hashing', 'A — one-way slow hashes mean a DB leak does not reveal passwords; B’s reversible storage means DB + key leak = all passwords exposed, and “retrievable passwords” is itself an anti-pattern', 'Both are equally secure', 'Neither — passwords should be stored in plain text for support'],
      answer: 1,
      explain: 'Passwords must be one-way (slow hash + salt). Reversible storage adds a key-management failure mode on top; modern practice is reset flows, never password retrieval.' },
    { id: 'l2a9', type: 'mc', q: 'Which statement about defense in depth is correct?',
      options: ['One strong firewall is enough if it is well configured', 'Multiple independent layers mean no single failure is catastrophic — each covers the others’ blind spots', 'It means installing as many security tools as possible', 'It only applies to cloud environments'],
      answer: 1,
      explain: 'Depth = independent layers (network, identity, application, data, people). Quantity of tools is not the goal; coverage of failure modes is.' },
    { id: 'l2a10', type: 'scenario', q: 'An API endpoint checks that the user is logged in, but not that the requested resource belongs to them. An attacker enumerates IDs and reads other users’ documents.',
      options: ['Authentication is working, so the API is secure', 'Broken object-level authorization (IDOR): authN ≠ authZ — every object access needs an ownership/permission check', 'The fix is stronger passwords', 'Only a problem if IDs are UUIDs'],
      answer: 1,
      explain: 'This is the #1 OWASP category in the wild. The check “is this user allowed to see THIS object?” must run on every handler — UUIDs make enumeration harder, not the flaw disappear.' },
  ],
},

{
  id: 'cloud-basics',
  title: 'Cloud Security Basics',
  short: 'Shared responsibility, IAM, buckets and security groups — where misconfiguration lives.',
  level: 3, kind: 'lesson', tags: ['cloud'], prereq: ['level2-assessment'], minutes: 35, xp: 140, pass: 70,
  objectives: [
    'Explain the shared responsibility model across IaaS/PaaS/SaaS',
    'Describe IAM users, roles and policies in cloud terms',
    'Recognize the classic cloud misconfigurations (public buckets, open security groups)',
    'Understand why cloud identity is the new perimeter',
  ],
  sections: [
    { h: 'Who secures what', p: [
      'The <b>shared responsibility model</b>: the cloud provider secures the infrastructure (data centers, hypervisors, network backbone); <b>you</b> secure everything you put in it — data, identity, configuration. In IaaS you also own the OS; in PaaS the platform handles runtime; in SaaS almost everything except your data and access.',
      'Most cloud breaches are not provider hacks — they are customer misconfigurations: public storage buckets, over-permissive IAM roles, exposed management interfaces.',
    ]},
    { h: 'IAM: the new perimeter', p: [
      'Cloud APIs are accessed with credentials (users, roles, keys). An <b>IAM policy</b> is a JSON document granting or denying actions on resources. Two rules prevent most disasters:',
      '<b>1.</b> Use <b>roles</b> with temporary credentials instead of long-lived access keys wherever possible (instances, lambdas, CI). <b>2.</b> Scope policies to the resources and actions actually needed — <code>s3:GetObject</code> on one bucket, not <code>s3:*</code> on <code>*</code>.',
    ]},
    { h: 'The four classic mistakes', p: [
      '<b>1. Public storage buckets:</b> a bucket marked public (or with a policy allowing anonymous read) leaks everything in it — databases, backups, uploads. Check with tools before launch.',
      '<b>2. Open security groups / firewall rules:</b> 0.0.0.0/0 to SSH/RDP or database ports. Restrict source ranges; use bastions or VPN for admin access.',
      '<b>3. Long-lived keys in code:</b> access keys committed to repos get scraped by bots within minutes of a push. Rotate, and prefer roles/short-lived credentials.',
      '<b>4. Over-trusted instance metadata / SSRF:</b> a server-side request forgery can reach cloud metadata endpoints and steal the instance role’s credentials. Block metadata access from untrusted code paths.',
    ]},
  ],
  exercise: {
    title: 'Read a cloud policy (conceptual)',
    tasks: [
      'Find any public cloud IAM policy documentation (AWS/Azure/GCP all publish examples).',
      'Read one policy and identify: who is it attached to, which actions are allowed, on which resources.',
      'Rewrite an <code>"Action": "*", "Resource": "*"</code> policy into a least-privilege version for “read objects from one bucket”.',
    ],
    solution: 'A least-privilege version names specific actions (s3:GetObject, s3:ListBucket) and specific ARNs (the one bucket). Wildcards are not evil — they are a trade-off — but every wildcard should be a conscious, documented decision.',
  },
  quiz: [
    { id: 'cb1', type: 'mc', q: 'A company runs a web app on VMs. The provider’s hypervisor is compromised at the physical layer. Under shared responsibility, who is primarily at fault for the breach?',
      options: ['The customer — they chose that provider', 'The provider — physical and hypervisor security is their responsibility; the customer owns what they put in the cloud', 'Both equally', 'Neither — it is an act of God'],
      answer: 1,
      explain: 'Shared responsibility draws the line at the infrastructure: provider secures “of the cloud”, customer secures “in the cloud”. A hypervisor escape is squarely the provider’s domain.' },
    { id: 'cb2', type: 'scenario', q: 'A startup pushes code to a public repo. Bots scrape an AWS access key from it within minutes and spin up crypto-mining instances.',
      options: ['The bots are too fast — nothing can be done', 'Preventable: use instance roles/short-lived credentials instead of static keys, add secret scanning to the repo, and alert on unusual API activity (new regions, spikes)', 'AWS should have detected it', 'Only a problem if the key was in a private repo'],
      answer: 1,
      explain: 'Static keys in code are the classic cloud leak. Roles eliminate the secret entirely; secret scanning catches mistakes pre-push; monitoring catches what slips through.' },
    { id: 'cb3', type: 'tf', q: 'A storage bucket with a policy allowing anonymous read is a misconfiguration even if it holds only “non-sensitive” images.',
      answer: true,
      explain: 'Public-read buckets leak metadata (names, structure), enable enumeration, and often accidentally include sensitive files. Public access should be explicit and reviewed, not default.' },
    { id: 'cb4', type: 'mc', q: 'Why are temporary credentials from an instance role better than a long-lived access key on the same VM?',
      options: ['They are faster', 'They expire automatically and are never written to disk or code — a stolen credential has a short lifetime and no secret to extract from the repo', 'They work offline', 'They bypass IAM policies'],
      answer: 1,
      explain: 'Role credentials rotate automatically and exist only in the instance’s memory/metadata service. There is no key file to leak into a backup or a git history.' },
    { id: 'cb5', type: 'scenario', q: 'An SSRF flaw in a web app lets an attacker make the server request its own cloud metadata endpoint and return the instance role’s credentials.',
      options: ['SSRF only affects internal websites — cloud is unrelated', 'The attacker obtains the instance role’s temporary credentials and can act with that role’s permissions — block metadata access from untrusted paths and scope roles tightly', 'Metadata endpoints are always blocked by providers', 'It only reads data, cannot use credentials'],
      answer: 1,
      explain: 'This is the cloud SSRF pattern: metadata → role credentials → API calls as that role. Defenses: restrict/require IMDSv2-style tokens, block outbound requests from app code to metadata IPs, least-privilege roles.' },
  ],
},{
  id: 'appsec-basics',
  title: 'Application Security Basics',
  short: 'Secure SDLC, threat models in code, and the tests that catch real bugs.',
  level: 3, kind: 'lesson', tags: ['appsec'], prereq: ['level2-assessment'], minutes: 30, xp: 140, pass: 70,
  objectives: [
    'Place security activities in the SDLC (design → code → test → release → operate)',
    'Explain SAST, DAST and SCA and when each applies',
    'Describe secure code review basics: input validation, output encoding, authz checks',
    'Know what a bug bounty / responsible disclosure is',
  ],
  sections: [
    { h: 'Security across the SDLC', p: [
      'Security is not a phase at the end. <b>Design:</b> threat model the feature (what can be abused?). <b>Code:</b> follow secure defaults, use vetted libraries. <b>Test:</b> SAST on every commit, DAST on staging. <b>Release:</b> dependency scanning, signed artifacts. <b>Operate:</b> logging, monitoring, incident response.',
      'The cost of fixing a defect rises sharply the later it is found — a design flaw caught in review costs hours; the same flaw in production costs an incident.',
    ]},
    { h: 'SAST vs DAST vs SCA', p: [
      '<b>SAST</b> (static) reads source/bytecode without running it — finds injection patterns, dangerous APIs. Fast, runs in CI, noisy.',
      '<b>DAST</b> (dynamic) attacks a running app from the outside — finds runtime issues SAST cannot see (authz gaps, misconfig). Slower, needs a deployed target.',
      '<b>SCA</b> (software composition analysis) inventories third-party dependencies and their known CVEs — most modern codebases are mostly dependencies, so this catches the majority of real exposure.',
    ]},
    { h: 'Three habits in code review', p: [
      '<b>1. Validate input, encode output.</b> Input validation rejects bad data at the boundary; output encoding (HTML/JS/SQL context-appropriate) makes stored data safe to render. Both, always.',
      '<b>2. Check authorization on every handler.</b> Not just “is logged in” but “may this identity do this to this object”. The #1 OWASP category is broken access control for a reason.',
      '<b>3. Never trust the client.</b> Prices, roles, IDs in requests can be edited by the attacker. Server-side state is the only truth.',
    ]},
    { h: 'Disclosure and bounties', p: [
      'Responsible disclosure: report vulnerabilities to the vendor privately, give them time to fix, publish after. Bug bounty programs pay researchers for findings under clear rules of engagement. Both exist so flaws get fixed instead of sold or leaked.',
    ]},
  ],
  exercise: {
    title: 'Review a snippet (paper audit)',
    tasks: [
      'Take any small open-source function that takes user input and queries a database or renders HTML.',
      'List every point where untrusted data enters, and where it is used.',
      'For each use, ask: is it parameterized/encoded? Is there an authz check before the action?',
      'Write one sentence per finding: “line X uses Y unsafely because Z”.',
    ],
    solution: 'A good review names data flows, not just lines: “user input → string concatenation into SQL → injection; no ownership check before DELETE → IDOR”. Findings with root cause + impact are what get fixed.',
  },
  quiz: [
    { id: 'as1', type: 'mc', q: 'A team wants to catch hardcoded secrets and injection patterns in every pull request, cheaply and automatically. Which tool class?',
      options: ['DAST', 'SAST (with secret scanning)', 'Penetration testing', 'Fuzzing'],
      answer: 1,
      explain: 'SAST runs on source in CI — fast, per-commit, no deployment needed. DAST needs a running app; pen tests are periodic and manual.' },
    { id: 'as2', type: 'scenario', q: 'An app checks “is the user logged in?” on every page but never checks which user owns the resource being requested.',
      options: ['Fine — authentication is the security control', 'Broken access control (IDOR): any logged-in user can access any object by changing IDs — authz must check ownership/role per object', 'The app is secure because login works', 'Only an issue if IDs are sequential'],
      answer: 1,
      explain: 'Authentication ≠ authorization. Object-level checks on every handler are the fix; sequential IDs just make exploitation easier, not the flaw itself.' },
    { id: 'as3', type: 'tf', q: 'Most real-world application vulnerabilities come from third-party dependencies rather than code the team wrote.',
      answer: true,
      explain: 'Modern apps are assembled from packages; SCA/CVE monitoring is therefore a core appsec activity, not optional.' },
    { id: 'as4', type: 'mc', q: 'Why does fixing a design-level security flaw cost less than fixing the same flaw in production?',
      options: ['Production fixes require overtime', 'The later a defect is found, the more surfaces, data and users are exposed while it ships — and the harder rollback/patching becomes', 'Design flaws are always smaller', 'It does not — costs are equal'],
      answer: 1,
      explain: 'Shift-left economics: design review hours vs incident response, emergency patches, customer impact and trust damage.' },
    { id: 'as5', type: 'scenario', q: 'A researcher finds a critical flaw in a fintech app. They tweet a full write-up with exploit code the same day.',
      options: ['Best practice — transparency forces fixes', 'Irresponsible: unpatched exploit code in the wild endangers users; the norm is private disclosure to the vendor, coordinated fix, then publication', 'Fine if they anonymize the company', 'Only wrong if the bug is minor'],
      answer: 1,
      explain: 'Responsible disclosure balances pressure on vendors with user safety: private report → fix window → coordinated publication. Day-one exploits get weaponized by others.' },
  ],
},{
  id: 'level3-assessment',
  title: 'Level 3 Assessment — Security Practice',
  short: 'The gate exam for specialization: defense, cloud and appsec in one run.',
  level: 3, kind: 'assessment', tags: ['assessment'], prereq: ['network-defense', 'cloud-basics', 'appsec-basics'], minutes: 25, xp: 300, pass: 70,
  objectives: [
    'Prove you can reason across defense-in-depth, cloud and application security',
    'Pick correct controls for realistic scenarios',
    'Unlock the specialization tracks',
  ],
  sections: [
    { h: 'How this assessment works', p: [
      'Ten questions from all Level 3 modules. You need <b>70%</b> to pass and unlock the specializations. Missed questions go to review mode with explanations.',
    ]},
  ],
  exercise: {
    title: 'Self-check before you start',
    tasks: [
      'If you cannot explain defense in depth, a public bucket risk, or an IDOR — revisit those modules first.',
      'Take it in one sitting for an honest signal.',
    ],
    solution: 'Retake after reviewing weak areas; review mode lists every missed question with its explanation.',
  },
  quiz: [
    { id: 'l3a1', type: 'mc', q: 'Which is the best example of defense in depth against credential theft?',
      options: ['A strong password policy only', 'MFA + anomaly detection + session controls + user training — multiple independent layers', 'A long password with special characters', 'Changing passwords every 30 days'],
      answer: 1,
      explain: 'Single controls fail; layered controls (each covering the others’ blind spots) are defense in depth.' },
    { id: 'l3a2', type: 'scenario', q: 'A firewall blocks port 3389 (RDP) from the internet but RDP is still reachable from anywhere.',
      options: ['The firewall rule is wrong', 'Something else exposes it — e.g. a VPN concentrator, an exposed remote-support tool, or a cloud instance with a public IP and open NSG — find the actual path', 'Impossible', 'DNS rebinding'],
      answer: 1,
      explain: 'If a blocked port is still reachable, traffic takes another route. Map exposure surface completely: every inbound path, not just the firewall rule you remember.' },
    { id: 'l3a3', type: 'tf', q: 'A WAF alone is sufficient protection against SQL injection.',
      answer: false,
      explain: 'WAFs filter known attack patterns but can be bypassed (encoding, unusual channels) and do not fix the root cause. Parameterized queries are the actual fix; WAF is a compensating layer.' },
    { id: 'l3a4', type: 'mc', q: 'An IAM policy allows s3:* on *. Why is this flagged?',
      options: ['Wildcards are never allowed in any policy', 'It violates least privilege — any compromise of that identity can read/write/delete every bucket in the account', 'It slows the account down', 'It is only a style issue'],
      answer: 1,
      explain: 'Unscoped wildcards turn one leaked credential into full data-store compromise. Scope actions and resources to what the workload actually needs.' },
    { id: 'l3a5', type: 'scenario', q: 'A web app returns different content to logged-in admins vs normal users, but the admin-only endpoint forgets the ownership check.',
      options: ['Secure — role check is enough', 'Broken object-level authorization: any authenticated user (or admin of lower scope) can access objects they should not — per-object authz is missing', 'Fine if HTTPS is on', 'Only a problem for unauthenticated users'],
      answer: 1,
      explain: 'Role checks and object-level checks are different layers. Both are required: “may this role call this endpoint” AND “may this user touch this object”.' },
    { id: 'l3a6', type: 'tf', q: 'Logging every authentication event (success and failure) with source IP is a baseline control for incident response.',
      answer: true,
      explain: 'Correct — without auth logs you cannot detect brute force, trace intrusions, or support forensics. Log authN events, protect log integrity, retain per policy.' },
    { id: 'l3a7', type: 'mc', q: 'Which correctly describes the shared responsibility model in IaaS?',
      options: ['Provider secures everything including your data', 'Provider secures the infrastructure; you secure OS, apps, data and identity', 'You secure everything including the hypervisor', 'Responsibility is shared equally on every layer'],
      answer: 1,
      explain: 'IaaS: provider = physical/hypervisor/network backbone; customer = guest OS onward. The line moves up in PaaS/SaaS but never disappears.' },
    { id: 'l3a8', type: 'scenario', q: 'A CI pipeline builds from a Dockerfile that runs as root and installs packages with curl | bash from the internet.',
      options: ['Standard practice, no concern', 'Two risks: root in the container (escape/blast radius) and unverified remote code execution (supply chain) — use non-root users, pinned dependencies, verified sources', 'Only the root part matters', 'Only the curl part matters'],
      answer: 1,
      explain: 'Both are real findings: run as non-root, pin and verify dependencies (hashes/signatures), avoid blind remote script execution in build pipelines.' },
    { id: 'l3a9', type: 'mc', q: 'What does SCA primarily protect against?',
      options: ['Injection flaws in your own code', 'Known vulnerabilities in third-party dependencies you ship with', 'Phishing of developers', 'Physical security'],
      answer: 1,
      explain: 'SCA inventories your dependency tree and matches it against CVE databases — the exposure most teams actually have.' },
    { id: 'l3a10', type: 'scenario', q: 'After a breach, logs show the attacker had valid credentials and moved laterally for 6 weeks before detection.',
      options: ['The attacker was too skilled — detection is luck', 'Missing layers: no MFA on some path, no anomaly detection on lateral movement, no log alerting — each missing layer extended dwell time; defense in depth is about shrinking every step', 'Valid credentials make it undetectable', 'Lateral movement is normal'],
      answer: 1,
      explain: 'Long dwell time = gaps in detection coverage. The fix is not one tool but layered telemetry + alerting + response so each stage of the attack is visible.' },
  ],
},

/* ============================ LEVEL 4 — SPECIALIZATION ============================ */
{
  id: 'blue-team',
  title: 'Blue Team: Defense & Response',
  short: 'SOC operations, log analysis, incident response — defending and recovering.',
  level: 4, kind: 'lesson', tags: ['blue', 'defense'], prereq: ['level3-assessment'], minutes: 40, xp: 160, pass: 70,
  objectives: [
    'Describe what a SOC does day to day (monitor, triage, escalate)',
    'Read logs to distinguish noise from real incidents',
    'Walk the incident response lifecycle: prep → identify → contain → eradicate → recover → lessons',
    'Know the basics of SIEM and EDR tooling',
  ],
  sections: [
    { h: 'The SOC job in one paragraph', p: [
      'A Security Operations Center watches telemetry (logs, alerts, netflow, EDR events) 24/7. Analysts <b>triage</b>: is this a true positive, a false positive, or something needing escalation? The goal is short <b>dwell time</b> — the gap between intrusion and detection — because every hour of undetected access is an hour of attacker freedom.',
    ]},
    { h: 'Logs: signal vs noise', p: [
      'A failed login is noise; 400 failed logins from one IP in a minute is a brute-force signal. A single admin login at 3am might be on-call work; the same login followed by mailbox rules forwarding everything externally is an account-takeover signal.',
      'The skill is <b>context</b>: baseline what normal looks like, then notice deviations. That is why logging authN events, keeping log integrity, and having a retention policy are prerequisites — you cannot detect what you never recorded.',
    ]},
    { h: 'Incident response lifecycle', p: [
      '<b>Preparation:</b> tooling, runbooks, contacts, tabletop exercises — done before the incident. <b>Identification:</b> confirm and scope. <b>Containment:</b> stop the bleeding (isolate host, disable account, block IP) — short-term and long-term. <b>Eradication:</b> remove the cause (malware, closed vuln, revoked keys). <b>Recovery:</b> restore safely, verify, monitor. <b>Lessons learned:</b> blameless post-incident review that changes controls.',
      'One rule dominates all of it: <b>preserve evidence</b> (memory, disk, logs) before rebuilding — a recovered system with no forensics teaches you nothing.',
    ]},
    { h: 'SIEM and EDR in one line each', p: [
      '<b>SIEM</b> (Splunk, Elastic, Sentinel) aggregates and correlates logs from everywhere into alerts and dashboards. <b>EDR</b> (CrowdStrike, Defender for Endpoint, Velociraptor) records endpoint behavior — processes, file changes, network — so analysts can reconstruct exactly what a compromised machine did.',
    ]},
  ],
  exercise: {
    title: 'Triage a fake alert (paper exercise)',
    tasks: [
      'Scenario: alert says “multiple failed logins then success for user jdoe from 203.0.113.9”. List the questions you would ask next.',
      'Check: is 203.0.113.9 in the company’s allowed ranges? Is jdoe in a different timezone (travel)? Did the success come right after the failures (brute force) or hours later (credential stuffing elsewhere)?',
      'Decide: false positive, true positive, or needs escalation — and write the one-line justification.',
    ],
    solution: 'A good triage answers: who is the user, where is the IP from, what is the time gap, what happened after success (new devices? mailbox rules? password change?). Failed-then-success from an unusual IP with follow-on activity = escalate as probable compromise; same-city office IP during work hours = likely typo, close with note.',
  },
  quiz: [
    { id: 'bt1', type: 'mc', q: 'An EDR alert shows powershell.exe spawning from winword.exe and making outbound connections. What does this pattern suggest?',
      options: ['Normal Office behavior', 'A document macro launching PowerShell — a classic malware delivery chain; investigate the document and the connection target', 'A Windows update', 'The user running a script they chose'],
      answer: 1,
      explain: 'Office apps spawning scripting engines is a top malware indicator (phishing docs → macro → payload). The outbound connection suggests C2 or exfiltration — contain and analyze.' },
    { id: 'bt2', type: 'scenario', q: 'During an active ransomware incident, the on-call engineer immediately rebuilds all servers from scratch to “be safe”.',
      options: ['Correct — speed is everything', 'Wrong order: containment and evidence preservation come first (isolate, image/memory capture, identify patient zero and spread), then rebuild. Rebuilding without forensics loses the ability to find how they got in and whether data was stolen', 'Rebuilding is always the right first step', 'Only correct if backups exist'],
      answer: 1,
      explain: 'IR lifecycle: contain → preserve evidence → eradicate → recover. Blind rebuilds destroy forensic artifacts, often miss the initial access vector, and can re-infect from the same flaw.' },
    { id: 'bt3', type: 'tf', q: 'A SIEM’s value comes mostly from correlating events across sources, not just collecting them.',
      answer: true,
      explain: 'Correct — log aggregation alone is storage. The security value is correlation: failed logins + new account + unusual download, each benign alone, together an incident.' },
    { id: 'bt4', type: 'mc', q: 'Which metric measures how quickly a team detects and responds to intrusions?',
      options: ['Mean time to install (MTTI)', 'Mean time to detect/respond (MTTD/MTTR)', 'Patches per month', 'Alert volume'],
      answer: 1,
      explain: 'Dwell time is bounded by MTTD (detection) and MTTR (response). Reducing either shrinks attacker freedom — the core SOC goal.' },
    { id: 'bt5', type: 'scenario', q: 'Post-incident review finds the attacker entered via a VPN account without MFA, then used valid credentials for 3 weeks. The team’s conclusion should be:',
      options: ['“Bad luck — attacks happen”', 'Actionable gaps: enforce MFA on all remote access, alert on impossible-travel/anomalous logins, shorten credential lifetime — each maps to a control that would have shortened dwell time', 'Replace the VPN vendor', 'Fire the analyst on duty'],
      answer: 1,
      explain: 'Blameless lessons-learned turns the incident into specific control changes. Every finding here has a known fix; the review exists to make those fixes happen.' },
  ],
},{
  id: 'red-team',
  title: 'Red Team: Offensive Fundamentals',
  short: 'Recon, scanning, exploitation concepts and reporting — attacking legally to defend better.',
  level: 4, kind: 'lesson', tags: ['red', 'offense'], prereq: ['level3-assessment'], minutes: 45, xp: 160, pass: 70,
  objectives: [
    'Describe the offensive lifecycle: recon → scanning → exploitation → post-exploitation → reporting',
    'Explain the legal/ethical boundary: authorization, scope, rules of engagement',
    'Understand what port scanning and vulnerability scanning actually measure',
    'Know why reporting and remediation advice are the real deliverable',
  ],
  sections: [
    { h: 'The offensive lifecycle, conceptually', p: [
      'Real engagements follow a loop: <b>reconnaissance</b> (gather info: domains, IPs, employees, exposed services) → <b>scanning</b> (find live hosts, open ports, service versions) → <b>exploitation</b> (gain access via a flaw) → <b>post-exploitation</b> (maintain access, move laterally, reach the objective) → <b>reporting</b>.',
      'You do not need tool proficiency to understand the flow — you need to know <i>why</i> each step exists and what evidence it produces. Tools change; the lifecycle does not.',
    ]},
    { h: 'The line you never cross', p: [
      '<b>Authorization is everything.</b> Testing systems without written permission is illegal in every jurisdiction (in Italy: art. 615-ter c.p., accesso abusivo a sistema informatico; similar laws everywhere). A real engagement defines: which IPs/domains are in scope, which techniques are allowed, what time windows, what to do if you find something critical, and who the emergency contact is.',
      'Labs exist for practice: TryHackMe, HackTheBox, picoCTF, OverTheWire, and vendor-provided ranges. Practice there — never on random internet hosts.',
    ]},
    { h: 'What scanning actually measures', p: [
      'A port scan sends probes to ports and classifies responses: <b>open</b> (service listening), <b>closed</b> (host replied, nothing there), <b>filtered</b> (no reply — firewall dropped it). The difference between closed and filtered matters: filtered means something is actively hiding the service.',
      'A vulnerability scanner matches banners/versions/fingerprints against known CVEs. It is a checklist, not an intelligence agency: it finds known flaws in known configurations, not business-logic abuse or zero-days.',
    ]},
    { h: 'The report is the product', p: [
      'A pentest without a good report is noise. Each finding needs: <b>what</b> was found, <b>where</b> (evidence: request/response, screenshot), <b>how bad</b> (risk rating with context, not just CVSS), <b>why it matters</b> (business impact), and <b>how to fix it</b> (actionable, prioritized).',
      'The client does not buy exploits — they buy reduced risk and a remediation plan. A red team that cannot explain its findings has failed regardless of what it popped.',
    ]},
  ],
  exercise: {
    title: 'Scope a legal practice engagement',
    tasks: [
      'Create a free account on TryHackMe or picoCTF (both are legal, authorized practice ranges).',
      'Before touching any machine, write down: what is in scope (the range), what is out of scope (everything else), and what you are allowed to do (attack the range only).',
      'Complete one beginner room/task and note which lifecycle steps it covered (recon? scanning? exploitation?).',
    ],
    solution: 'The point is internalizing the authorization boundary: ranges like THM/picoCTF exist precisely so practice is legal. Any target outside the written scope is off-limits — that habit is what keeps a career out of court.',
  },
  quiz: [
    { id: 'rt1', type: 'mc', q: 'A port scan shows a port as “filtered” rather than “closed”. What does this most likely mean?',
      options: ['The service is definitely vulnerable', 'A firewall is dropping the probes — the host may be listening but is hidden; absence of reply ≠ absence of service', 'The port does not exist', 'The scan failed'],
      answer: 1,
      explain: 'Closed = host actively refused (RST). Filtered = no response at all, typically a firewall drop. Filtered ports require different handling (timing, decoys) and may still hide services.' },
    { id: 'rt2', type: 'scenario', q: 'A student finds an open database port on a random internet host “while exploring” and looks at the data out of curiosity.',
      options: ['Fine — if you do not modify anything, it is legal', 'Not fine — accessing a system without authorization is illegal regardless of intent or modification; curiosity is not a defense', 'Only wrong if data is personal', 'Fine on weekends'],
      answer: 1,
      explain: 'Unauthorized access is the offense (Italy: art. 615-ter c.p.; CFAA analogues elsewhere). Intent to “just look” does not legalize entry — scope and authorization are everything.' },
    { id: 'rt3', type: 'tf', q: 'A vulnerability scanner reporting “no findings” means the system is secure.',
      answer: false,
      explain: 'Scanners cover known CVEs and misconfigurations only. Business-logic flaws, custom-code bugs, zero-days and social engineering are invisible to them. Clean scan ≠ secure.' },
    { id: 'rt4', type: 'mc', q: 'What is the primary deliverable of a professional penetration test?',
      options: ['The list of exploits used', 'A report with evidence, risk-rated findings and remediation advice', 'A demo of full system takeover', 'The scanned IP list'],
      answer: 1,
      explain: 'Clients buy risk reduction. The report — evidence, impact, prioritized fixes — is what gets acted on; exploits are means, not the product.' },
    { id: 'rt5', type: 'scenario', q: 'During an authorized engagement, a pentester discovers a critical flaw that allows full takeover of a production hospital system. The rules of engagement say “report critical findings within 24h”.',
      options: ['Exploit it fully first to prove impact, report later', 'Stop at proof-of-concept level, follow the RoE: notify the emergency contact immediately, document carefully, do not cross into data access or disruption without explicit approval', 'Ignore it — not your problem', 'Publish it after 24h regardless'],
      answer: 1,
      explain: 'Authorized ≠ unlimited. RoE define how far to go; critical findings in sensitive systems trigger immediate notification, and proving impact never justifies actual harm or data exposure.' },
  ],
},{
  id: 'forensics',
  title: 'Digital Forensics Intro',
  short: 'Evidence handling, disk/memory imaging, timelines and chain of custody.',
  level: 4, kind: 'lesson', tags: ['forensics', 'blue'], prereq: ['level3-assessment'], minutes: 35, xp: 150, pass: 70,
  objectives: [
    'Explain chain of custody and why evidence integrity matters legally',
    'Describe disk imaging (bit-for-bit copy) vs casual copying',
    'Understand volatile data: what is lost when a machine powers off',
    'Build a simple timeline from logs and file timestamps',
  ],
  sections: [
    { h: 'Chain of custody', p: [
      'Evidence is only useful if you can prove it was not altered. <b>Chain of custody</b> documents every person who handled the evidence, when, why, and how it was stored. Hashes (SHA-256) before and after any operation prove the copy is bit-identical.',
      'In court or disciplinary proceedings, a broken chain can invalidate entire investigations — technical skill means nothing if admissibility fails.',
    ]},
    { h: 'Imaging, not copying', p: [
      'A forensic <b>disk image</b> is a bit-for-bit copy of the whole device — including deleted files, slack space, unallocated areas that normal copy operations skip. Tools like dd (or commercial write-blockers + imaging suites) create the image; all analysis happens on the copy, never the original.',
      'A write-blocker (hardware or software) guarantees the evidence drive is never modified by the analysis itself.',
    ]},
    { h: 'Volatile data: the clock is ticking', p: [
      'When a machine is powered off, you lose: running processes, network connections, memory contents (encryption keys, injected code, clipboard), logged-in sessions. <b>Triage order</b>: capture memory and live state first (if safe), then disk, then power down.',
      'This is why “just restart it” destroys evidence — and why incident responders ask for memory captures before remediation.',
    ]},
    { h: 'Timelines tell the story', p: [
      'Forensics is often timeline construction: file creation/modification/access times, log entries, prefetch, registry keys, browser history — all sorted into one view. Gaps and anomalies (a file modified at 3am by a user who logs off at 6pm) are where incidents hide.',
      'Remember: timestamps can be tampered (timestomping) — cross-correlate multiple sources before trusting any single one.',
    ]},
  ],
  exercise: {
    title: 'Hash and verify (local, safe)',
    tasks: [
      'Create a test file, compute its SHA-256 (<code>sha256sum file</code>).',
      'Copy it with <code>cp</code>, hash the copy — identical? Now append one byte to the copy and re-hash: different.',
      'Write a 3-line chain-of-custody entry for the original: who, when, what hash, where stored.',
    ],
    solution: 'Identical hashes prove bit-for-bit copies; any change flips the digest. The custody entry (handler, timestamp, hash, location) is the minimum viable chain — in real cases it also records every transfer and access.',
  },
  quiz: [
    { id: 'fo1', type: 'mc', q: 'Why do forensic analysts image disks instead of copying files?',
      options: ['Imaging is faster', 'Images capture deleted files, slack space and unallocated areas that file copies miss — and preserve the original untouched', 'Copies are illegal', 'Images are smaller'],
      answer: 1,
      explain: 'Deleted data lives in unallocated/slack space until overwritten. A file-level copy only sees what the filesystem currently lists — exactly what an attacker wants you to miss.' },
    { id: 'fo2', type: 'scenario', q: 'An incident responder immediately reboots a compromised server to “stop the damage”, then starts investigating.',
      options: ['Correct order — stop first, analyze later', 'Wrong: reboot destroys volatile evidence (memory, connections, running processes) needed to know what happened; proper triage captures memory/live state first when safe', 'Rebooting is always safe for evidence', 'Only wrong on domain controllers'],
      answer: 1,
      explain: 'Volatile data is gone at power-off. Trade-off: if active exfiltration is ongoing, containment may justify the loss — but it must be a deliberate decision, documented, not a reflex.' },
    { id: 'fo3', type: 'tf', q: 'Chain of custody records who handled evidence, when, and how — to prove it was not altered.',
      answer: true,
      explain: 'Correct. Combined with before/after hashes, it is what makes digital evidence admissible and trustworthy.' },
    { id: 'fo4', type: 'mc', q: 'A file’s modified timestamp is 2024 but its content references events from 2026. What does this suggest?',
      options: ['The clock is wrong — ignore it', 'Possible timestomping or copy artifacts — timestamps alone are not trustworthy; cross-correlate with logs and other sources', 'The file is corrupted', 'Forensic tools cannot detect this'],
      answer: 1,
      explain: 'Attackers (and copy operations) can set arbitrary timestamps. Timeline analysis must correlate multiple independent sources — one timestamp is a claim, not a fact.' },
    { id: 'fo5', type: 'scenario', q: 'During triage you must choose: capture memory of a suspicious process (takes 10 min, machine stays running) or pull the disk image immediately (machine may be actively exfiltrating).',
      options: ['Always memory first, no exceptions', 'Risk-based decision: if active exfiltration is suspected, containment may come first; document the decision and what evidence was sacrificed — forensics is triage under constraints', 'Always disk first', 'Do nothing until legal approves'],
      answer: 1,
      explain: 'Real IR balances evidence preservation against ongoing harm. The professional move is a documented, justified decision — not a dogmatic order.' },
  ],
},{
  id: 'grc',
  title: 'GRC: Governance, Risk & Compliance',
  short: 'Frameworks, audits, policies and risk registers — security as a business discipline.',
  level: 4, kind: 'lesson', tags: ['grc'], prereq: ['level3-assessment'], minutes: 30, xp: 140, pass: 70,
  objectives: [
    'Explain what GRC covers and why organizations need it',
    'Describe the major frameworks: NIST CSF, ISO 27001, SOC 2, and (for EU) GDPR/NIS2/DORA',
    'Build a simple risk register entry: asset → threat → likelihood → impact → treatment',
    'Distinguish policy, standard, procedure and control',
  ],
  sections: [
    { h: 'What GRC actually is', p: [
      '<b>Governance:</b> who decides security direction, with what accountability (boards, CISO, policies). <b>Risk:</b> identify, assess, treat and accept risks in a structured way. <b>Compliance:</b> meet external obligations (laws, contracts, standards) and prove it to auditors.',
      'GRC is the bridge between technical work and business decisions: it turns “we have a firewall” into “we manage cyber risk to an acceptable level, and can prove it”.',
    ]},
    { h: 'The frameworks you will meet', p: [
      '<b>NIST CSF:</b> five functions — Identify, Protect, Detect, Respond, Recover. A common language for security posture, not a certification.',
      '<b>ISO 27001:</b> a certifiable ISMS (information security management system) — clauses + Annex A controls, audited by accredited bodies. Common in B2B contracts.',
      '<b>SOC 2:</b> an attestation report (not a cert) for service organizations, based on Trust Services Criteria (security, availability, confidentiality, processing integrity, privacy).',
      '<b>EU landscape:</b> GDPR (data protection, fines up to 4% global turnover), NIS2 (critical/important entities, management liability), DORA (financial sector operational resilience). Knowing which applies to your employer is half the job.',
    ]},
    { h: 'Risk register in four lines', p: [
      'Every entry: <b>asset</b> (what), <b>threat</b> (what can go wrong), <b>likelihood × impact</b> (how bad/how often), <b>treatment</b> (mitigate / transfer / accept / avoid) with an owner and review date.',
      'Example: “Customer DB — SQLi via legacy app — likelihood Medium, impact High — mitigate: WAF + parameterized query refactor, owner: app team, review: quarterly”. Risk acceptance is a management decision, documented — not silence.',
    ]},
    { h: 'Policy vs standard vs procedure vs control', p: [
      '<b>Policy:</b> high-level statement of intent (“all access is least-privilege”) — approved by leadership, changes rarely. <b>Standard:</b> mandatory specifics (“passwords ≥ 12 chars, MFA required”). <b>Procedure:</b> step-by-step how-to (“how to revoke access within 4h of termination”). <b>Control:</b> the actual mechanism enforcing it (IAM policy, MFA, process). Auditors walk this chain: policy → standard → procedure → evidence.',
    ]},
  ],
  exercise: {
    title: 'Write a risk register entry',
    tasks: [
      'Pick a system you know (a work tool, a home server, a university portal).',
      'Identify one asset, one realistic threat, estimate likelihood (Low/Med/High) and impact (Low/Med/High).',
      'Choose a treatment (mitigate/transfer/accept/avoid), name an owner, set a review date.',
      'Write it as one register row — this is the exact format auditors expect.',
    ],
    solution: 'Example row: “Home NAS — backup drive failure — L: Med, I: High — mitigate: 3-2-1 backups + quarterly restore test — owner: me — review: 2027-03”. The exercise trains the habit: every risk gets an owner and a date, or it does not get managed.',
  },
  quiz: [
    { id: 'gr1', type: 'mc', q: 'A vendor asks for your ISO 27001 certificate before signing a contract. What are they verifying?',
      options: ['That your firewalls are configured correctly', 'That you operate a certified information security management system — processes and controls audited by an accredited body', 'That your code is secure', 'That you have no incidents ever'],
      answer: 1,
      explain: 'ISO 27001 certifies the management system (risk treatment, policies, audits), not any specific technology. It is a trust signal in B2B procurement.' },
    { id: 'gr2', type: 'scenario', q: 'A company “accepts” the risk of running an unpatched legacy system with no documented decision-maker or review date.',
      options: ['Fine — accepting risk is always allowed', 'Risk acceptance must be a documented management decision with an owner and review — undocumented acceptance is just negligence with extra steps', 'Only fine for low-impact risks', 'Acceptance removes the need for any controls'],
      answer: 1,
      explain: 'Governance means someone accountable owns every accepted risk, with a date to revisit. Silent acceptance fails audits and leaves no one responsible when it blows up.' },
    { id: 'gr3', type: 'tf', q: 'GDPR fines can reach 4% of global annual turnover.',
      answer: true,
      explain: 'Correct — the upper band is €20M or 4% of worldwide turnover, whichever is higher. Data protection is a board-level financial risk, not just an IT issue.' },
    { id: 'gr4', type: 'mc', q: 'Which correctly orders the governance document hierarchy?',
      options: ['Procedure → policy → standard → control', 'Policy (intent) → standard (mandatory specifics) → procedure (steps) → control (mechanism + evidence)', 'Control → policy → procedure → standard', 'All are interchangeable'],
      answer: 1,
      explain: 'Auditors trace top-down: policy states intent, standards make it measurable, procedures operationalize, controls enforce and produce evidence.' },
    { id: 'gr5', type: 'scenario', q: 'A fintech startup must choose between SOC 2 and ISO 27001 for its first compliance effort, selling to US enterprises.',
      options: ['ISO 27001 is always better', 'Both are valid; SOC 2 is a report US buyers often expect (attestation vs certification), ISO 27001 is a certifiable ISMS with global recognition — the choice depends on buyer requirements and audit capacity, not prestige', 'Neither matters for fintech', 'SOC 2 is a certification like ISO'],
      answer: 1,
      explain: 'The real question is “what do our customers’ procurement teams require?” US enterprise sales often lean SOC 2; global/EU leans ISO 27001. Also note: SOC 2 is an attestation report, ISO is a certificate.' },
  ],
},];
/* ============================ ROADMAP LAYOUT ============================
   Node coordinates in a 1200×840 SVG viewBox. Zones group nodes by level;
   each zone holds its lessons plus the level's assessment gate.
   Edges are drawn from prereq node centers to dependent node centers. */

const ZONES = [
  { id: 'z1', label: 'LEVEL 1 · FOUNDATIONS',      x: 20, y: 16,  w: 1160, h: 200, level: 1 },
  { id: 'z2', label: 'LEVEL 2 · SECURITY CORE',    x: 20, y: 232, w: 1160, h: 200, level: 2 },
  { id: 'z3', label: 'LEVEL 3 · SECURITY PRACTICE', x: 20, y: 448, w: 1160, h: 200, level: 3 },
  { id: 'z4', label: 'LEVEL 4 · SPECIALIZATION',   x: 20, y: 664, w: 1160, h: 160, level: 4 },
];

const NODES = [
  // Level 1 — Foundations: lessons (y 52..136), then the gate (y 142..210)
  // Lesson boxes are 230 wide so wrapped titles stay inside the rect;
  // 40px gaps between nodes, 60px margins inside the 1160-wide zones.
  { id: 'networking-basics',  x: 80,  y: 52,  w: 230, h: 84 },
  { id: 'linux-windows',      x: 350, y: 52,  w: 230, h: 84 },
  { id: 'python-basics',      x: 620, y: 52,  w: 230, h: 84 },
  { id: 'web-fundamentals',   x: 890, y: 52,  w: 230, h: 84 },
  { id: 'level1-assessment',  x: 485, y: 142, w: 230, h: 68, kind: 'assessment' },

  // Level 2 — Security Core: lessons (y 268..352), then the gate (y 358..426)
  { id: 'security-principles', x: 80,  y: 268, w: 230, h: 84 },
  { id: 'crypto-fundamentals', x: 350, y: 268, w: 230, h: 84 },
  { id: 'authn-authz',         x: 620, y: 268, w: 230, h: 84 },
  { id: 'owasp-vulns',         x: 890, y: 268, w: 230, h: 84 },
  { id: 'level2-assessment',   x: 485, y: 358, w: 230, h: 68, kind: 'assessment' },

  // Level 3 — Security Practice: lessons (y 484..568), then the gate (y 574..642)
  { id: 'network-defense', x: 100, y: 484, w: 240, h: 84 },
  { id: 'cloud-basics',    x: 480, y: 484, w: 240, h: 84 },
  { id: 'appsec-basics',   x: 860, y: 484, w: 240, h: 84 },
  { id: 'level3-assessment', x: 485, y: 574, w: 230, h: 68, kind: 'assessment' },

  // Level 4 — Specialization: single row (y 700..784), no gate
  { id: 'blue-team',  x: 80,  y: 700, w: 230, h: 84 },
  { id: 'red-team',   x: 890, y: 700, w: 230, h: 84 },
  { id: 'forensics',  x: 350, y: 700, w: 230, h: 84 },
  { id: 'grc',        x: 620, y: 700, w: 230, h: 84 },
];

/* Filter groups for the toolbar (press-to-toggle, like the reference). */
const FILTERS = [
  { key: 'all',    label: 'All' },
  { key: 'net',    label: 'Networking', tags: ['networking', 'web', 'http'] },
  { key: 'os',     label: 'OS & Scripting', tags: ['os', 'linux', 'windows', 'python', 'scripting'] },
  { key: 'core',   label: 'Security Core', tags: ['theory', 'mindset', 'crypto', 'identity', 'owasp'] },
  { key: 'prac',   label: 'Practice', tags: ['defense', 'cloud', 'appsec', 'assessment'] },
  { key: 'spec',   label: 'Specialization', tags: ['blue', 'red', 'offense', 'forensics', 'grc'] },
];

/* Derive edges from prereq declarations. */
function buildEdges() {
  const byId = {};
  for (const m of MODULES) byId[m.id] = m;
  const pos = {};
  for (const n of NODES) pos[n.id] = n;
  const edges = [];
  for (const m of MODULES) {
    for (const p of (m.prereq || [])) {
      if (!pos[p] || !pos[m.id]) continue;
      edges.push({ from: p, to: m.id });
    }
  }
  return edges;
}

/* ============================ TRANSLATIONS ============================
   Per-language content files (js/curriculum-it-*.js) register translated
   modules via registerTranslation(). MODULES is a getter: for each module
   id the translated object replaces the English one when the active
   language has it; untranslated modules fall back to English. Translations
   MUST keep id, quiz ids, option order and answer indices identical so
   saved progress and review queues stay valid. */

const TRANSLATIONS = {};
let _modsCache = null;

function registerTranslation(lang, mods) {
  if (!TRANSLATIONS[lang]) TRANSLATIONS[lang] = {};
  for (const m of mods) TRANSLATIONS[lang][m.id] = m;
  _modsCache = null;
}

function activeLang() {
  return (typeof I18N !== 'undefined' && I18N && typeof I18N.lang === 'function')
    ? I18N.lang() : 'en';
}

function modulesFor(lang) {
  const dict = TRANSLATIONS[lang];
  if (!dict) return MODULES;
  return MODULES.map(m => dict[m.id] || m);
}

return {
  get MODULES() {
    const lang = activeLang();
    if (!_modsCache || _modsCache.lang !== lang) _modsCache = { lang, mods: modulesFor(lang) };
    return _modsCache.mods;
  },
  ZONES,
  NODES,
  FILTERS,
  buildEdges,
  registerTranslation,
  get(id) { return this.MODULES.find(m => m.id === id) || null; },
  byLevel(level) { return this.MODULES.filter(m => m.level === level); },
};

})();
