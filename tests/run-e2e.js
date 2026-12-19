/* tests/run-e2e.js — runs tests/e2e.js inside jsdom against a local HTTP
   server (jsdom needs an http origin for localStorage).
   Usage:  node tests/run-e2e.js          (requires the `jsdom` package)
   Exit code 0 = all checks passed, 1 = failures. */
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
  '.json': 'application/json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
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
        // jsdom does not implement scrollTo; the app calls it on every
        // navigation. Stub it so it does not pollute the error log.
        window.scrollTo = () => {};
      },
    });
    // wait for the load event (scripts + CSS fetched)
    if (dom.window.document.readyState !== 'complete') {
      await new Promise(res => dom.window.addEventListener('load', res, { once: true }));
    }

    // run the E2E checks inside the page
    const code = fs.readFileSync(path.join(__dirname, 'e2e.js'), 'utf8');
    dom.window.eval(code);

    const pre = dom.window.document.getElementById('e2e-results');
    const text = pre ? pre.textContent : 'E2E: no results element (script crashed?)';
    console.log(text);
    if (pageErrors.length) {
      console.log('\nPage errors captured:');
      for (const e of pageErrors) console.log('  ' + e);
    }
    const failed = /FAIL/.test(text) || pageErrors.length > 0;
    server.close();
    dom.window.close();
    process.exit(failed ? 1 : 0);
  } catch (e) {
    console.error('Runner error:', e && e.stack || e);
    try { server.close(); } catch (_) {}
    process.exit(1);
  }
});