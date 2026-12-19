/* tests/run-it-render.js — esegue tests/it-render.js dentro jsdom contro un
   server HTTP locale (jsdom richiede un'origine http per il localStorage).
   Verifica che l'app renderizzi i contenuti in italiano dopo il toggle lingua.
   Uso:  node tests/run-it-render.js     (richiede il pacchetto `jsdom`)
   Exit code 0 = tutti i controlli passati, 1 = fallimenti. */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

let JSDOM, VirtualConsole;
try {
  ({ JSDOM, VirtualConsole } = require('jsdom'));
} catch (e) {
  console.error('Missing dependency: jsdom. Install it with:  npm install jsdom');
  process.exit(2);
}

const root = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
};

// --- tiny static file server ---
const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.join(root, p);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  res.end(fs.readFileSync(file));
});

server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  const vc = new VirtualConsole();
  const pageErrors = [];
  vc.on('jsdomError', e => pageErrors.push('jsdomError: ' + e.message));
  vc.on('error', (...a) => pageErrors.push('console.error: ' + a.join(' ')));

  let dom;
  try {
    dom = await JSDOM.fromURL(`http://127.0.0.1:${port}/`, {
      runScripts: 'dangerously',
      resources: 'usable',
      virtualConsole: vc,
      beforeParse(window) {
        // jsdom non implementa scrollTo; l'app lo chiama a ogni navigazione.
        window.scrollTo = () => {};
      },
    });
    if (dom.window.document.readyState !== 'complete') {
      await new Promise(res => dom.window.addEventListener('load', res, { once: true }));
    }

    // esegue i controlli IT-render dentro la pagina
    const code = fs.readFileSync(path.join(__dirname, 'it-render.js'), 'utf8');
    dom.window.eval(code);

    const pre = dom.window.document.getElementById('it-results');
    const text = pre ? pre.textContent : 'IT-RENDER: nessun elemento di risultato (script crashato?)';
    console.log(text);
    if (pageErrors.length) {
      console.log('\nErrori di pagina:');
      for (const e of pageErrors) console.log('  ' + e);
    }
    const failed = /FAIL/.test(text) || pageErrors.length > 0;
    server.close();
    dom.window.close();
    process.exit(failed ? 1 : 0);
  } catch (e) {
    console.error('Runner error:', (e && e.stack) || e);
    try { server.close(); } catch (_) { /* già chiuso */ }
    process.exit(1);
  }
});
