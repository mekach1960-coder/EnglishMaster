/* English Master — שרת מקומי קטן (Node.js).
   נדרש כדי שהדפדפן יאפשר גישה למיקרופון: מיקרופון חסום בכתובות file://
   ומותר ב-http://localhost. אין כאן שום גישה לאינטרנט — הכול מקומי.

   לשונית "שיחה" משתמשת בעוד שני שירותים מקומיים, דרך השרת הזה:
     /ollama/...  → מודל השפה (Ollama, שכבר מותקן במחשב)
     /stt/...     → זיהוי דיבור (Whisper) — stt_server.py, שמופעל ברקע רק כשצריך
                    ונסגר יחד עם השרת. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), cp = require('child_process');

const ROOT = __dirname;
const PORT = parseInt(process.argv[2], 10) || 8777;
const STT_PORT = PORT + 2;
const OLLAMA = { host: '127.0.0.1', port: 11434 };
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm', '.gz': 'application/gzip', '.wav': 'audio/wav',
};

/* פעימת לב: הדף שולח סימן חיים כל 15 שניות.
   כשסוגרים את חלון התוכנה הפעימות נפסקות והשרת נסגר מעצמו —
   כך אין צורך בחלון מסוף פתוח ולא נשארים תהליכים תקועים. */
const IDLE_MS = 120000;
let lastSeen = Date.now();
const autoExit = process.argv.includes('--auto-exit');
if (autoExit) {
  /* שינה / מצב שינה עמוק של המחשב: הטיימר "קופא" ואז מתעורר עם פער גדול.
     זה לא אומר שהחלון נסגר — נותנים לדף הזדמנות לשלוח פעימה לפני שנסגרים.
     (בלי זה השרת נסגר מיד אחרי ההתעוררות, ורענון / החלפת פרופיל נכשלו) */
  let lastTick = Date.now();
  setInterval(() => {
    const now = Date.now();
    if (now - lastTick > 30000) lastSeen = now;
    lastTick = now;
    if (now - lastSeen > IDLE_MS) process.exit(0);
  }, 10000).unref();
}

/* ---------- העברת בקשה לשירות מקומי אחר ---------- */
function proxy(req, res, target, targetPath) {
  const headers = Object.assign({}, req.headers, { host: `${target.host}:${target.port}` });
  delete headers.origin; delete headers.referer;          // Ollama חוסם מקורות שהוא לא מכיר
  const up = http.request({ host: target.host, port: target.port, path: targetPath, method: req.method, headers }, r => {
    res.writeHead(r.statusCode, Object.assign({}, r.headers, { 'Cache-Control': 'no-store' }));
    r.pipe(res);
  });
  up.on('error', e => {
    if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'unreachable', detail: e.code || String(e) }));
  });
  req.on('aborted', () => up.destroy());
  req.pipe(up);
}
function sendJSON(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

/* ---------- ספריית שיחות להאזנה (library_server.js) ---------- */
const Library = require('./library_server.js')({ root: ROOT, keepAlive: () => { lastSeen = Date.now(); } });
function readBody(req, max = 2e6) {
  return new Promise((resolve, reject) => {
    let b = ''; req.setEncoding('utf8');
    req.on('data', d => { b += d; if (b.length > max) { req.destroy(); reject(new Error('too big')); } });
    req.on('end', () => resolve(b)); req.on('error', reject);
  });
}
async function handleLibrary(req, res, sub) {
  try {
    if (sub === '/list') return sendJSON(res, 200, Library.list());
    let m = sub.match(/^\/conv\/([cg]\d+)$/);
    if (m) { const c = Library.get(m[1]); return c ? sendJSON(res, 200, c) : sendJSON(res, 404, { error: 'not found' }); }
    m = sub.match(/^\/breakdown\/([cg]\d+)\/(\d+)$/);
    if (m) return sendJSON(res, 200, { w: await Library.breakdown(m[1], +m[2]) });
    if (sub === '/explain' && req.method === 'POST') { const b = JSON.parse(await readBody(req)); return sendJSON(res, 200, { he: await Library.explain(String(b.word || '').slice(0, 60), String(b.sentence || '').slice(0, 400)) }); }
    if (sub === '/gen/status') return sendJSON(res, 200, Library.status());
    if (sub === '/gen/start' && req.method === 'POST') return sendJSON(res, 200, Library.start());
    if (sub === '/gen/stop' && req.method === 'POST') return sendJSON(res, 200, Library.stop());
    sendJSON(res, 404, { error: 'not found' });
  } catch (e) { sendJSON(res, 400, { error: String(e.message || e) }); }
}

/* ---------- Ollama: רק הפעולות שהשיחה צריכה (בלי הורדה / מחיקה של מודלים) ---------- */
const OLLAMA_ALLOWED = ['/api/chat', '/api/generate', '/api/tags', '/api/ps', '/api/show'];

/* ---------- שירות זיהוי הדיבור (Whisper) ---------- */
const Stt = {
  proc: null, python: undefined, startedAt: 0, err: '', log: '',
  /** פייתון שמותקן בו faster-whisper. בודקים פעם אחת. */
  findPython() {
    if (this.python !== undefined) return this.python;
    const cands = [
      process.env.EM_PYTHON,
      path.join(ROOT, 'runtime', 'python', 'python.exe'),      // פייתון נייד שמגיע עם קובץ ההתקנה
      path.join(ROOT, 'stt-venv', 'Scripts', 'python.exe'),
      path.join(ROOT, '..', 'OpenWebUI', 'venv', 'Scripts', 'python.exe'),
      'python', 'py',
    ].filter(Boolean);
    for (const py of cands) {
      if (py.includes(path.sep) && !fs.existsSync(py)) continue;
      try {
        const r = cp.spawnSync(py, ['-c', 'import faster_whisper, numpy'], { timeout: 60000, windowsHide: true });
        if (r.status === 0) return (this.python = py);
      } catch (e) { /* ננסה את הבא */ }
    }
    return (this.python = null);
  },
  ensure() {
    if (this.proc) return true;
    if (!fs.existsSync(path.join(ROOT, 'models', 'whisper-small.en', 'model.bin'))) { this.err = 'model-missing'; return false; }
    const py = this.findPython();
    if (!py) { this.err = 'python-missing'; return false; }
    this.err = ''; this.log = ''; this.startedAt = Date.now();
    this.proc = cp.spawn(py, [path.join(ROOT, 'stt_server.py'), String(STT_PORT), '--parent', String(process.pid)],
      { cwd: ROOT, windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
    this.proc.stderr.on('data', d => { this.log = (this.log + d.toString()).slice(-2000); });
    this.proc.on('exit', code => { this.proc = null; if (code) this.err = 'crashed'; });
    return true;
  },
  stop() { if (this.proc) { try { this.proc.kill(); } catch (e) { /* ignore */ } this.proc = null; } },
};
process.on('exit', () => Stt.stop());
['SIGINT', 'SIGTERM', 'SIGBREAK'].forEach(s => process.on(s, () => process.exit(0)));

function handleStt(req, res, sub) {
  if (sub === '/health') {
    // קודם בודקים אם השירות כבר עונה; רק אם לא — מפעילים אותו
    const r = http.get({ host: '127.0.0.1', port: STT_PORT, path: '/health', timeout: 3000 }, up => {
      let b = ''; up.on('data', d => { b += d; }); up.on('end', () => { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(b); });
    });
    r.on('error', () => {
      if (!Stt.ensure()) return sendJSON(res, 200, { status: 'error', error: Stt.err, log: Stt.log });
      sendJSON(res, 200, { status: 'loading', since: Date.now() - Stt.startedAt });   // עלה ועוד לא מאזין
    });
    r.on('timeout', () => r.destroy());
    return;
  }
  if (sub === '/transcribe' && req.method === 'POST') return proxy(req, res, { host: '127.0.0.1', port: STT_PORT }, '/transcribe');
  sendJSON(res, 404, { error: 'not found' });
}

function handle(req, res) {
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { p = '/'; }
  lastSeen = Date.now();
  if (p === '/__alive') { res.writeHead(204); res.end(); return; }
  if (p.startsWith('/ollama/')) {
    const sub = p.slice('/ollama'.length);
    if (!OLLAMA_ALLOWED.includes(sub)) return sendJSON(res, 403, { error: 'forbidden' });
    if (sub !== '/api/tags' && sub !== '/api/ps') Library.userActivity();   // התוכנה צריכה את המודל — היוצר מפנה את הדרך
    return proxy(req, res, OLLAMA, sub);
  }
  if (p.startsWith('/library/')) return handleLibrary(req, res, p.slice('/library'.length));
  if (p.startsWith('/stt/')) return handleStt(req, res, p.slice('/stt'.length));
  if (p === '/' || p === '') p = '/index.html';
  const file = path.join(ROOT, path.normalize(p).replace(/^[\\/]+/, ''));
  const rel = file.slice(ROOT.length).replace(/\\/g, '/').toLowerCase();
  // לא מגישים: מפתחות ונתונים פרטיים, את הפייתון/Node הניידים, וקבצי בנייה
  if (!file.startsWith(ROOT) || /^\/(config\.json|profile\.txt|englishmaster-setup\.exe|runtime\/|installer\/|backup\/|\.git)/.test(rel)) {
    res.writeHead(403); res.end('forbidden'); return;
  }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}
http.createServer(handle).listen(PORT, '127.0.0.1', () => {
  console.log('English Master is running at:  http://localhost:' + PORT + '/');
  console.log('Close this window to stop the app.');
});
// גם ::1 — הדפדפן פותח את localhost דרך IPv6 קודם. בלי זה, שרת אחר שתופס את
// הפורט ב-IPv6 (למשל python -m http.server) "גונב" את התוכנה ומציג רשימת קבצים.
http.createServer(handle).on('error', () => { /* אין IPv6 או שהכתובת תפוסה — ממשיכים עם 127.0.0.1 */ }).listen(PORT, '::1');
