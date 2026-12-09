'use strict';
/* ============================================================
   NY English Master — בניית משפטים
   קורס דקדוק מדורג (24 שיעורים ב-5 שלבים), נעול לפי הסדר.
   נפרד לגמרי מאוצר המילים: ההתקדמות נשמרת ב-Store.state.grammar,
   והוא לא נוגע בלמידה, בחזרה או בתרגול של המילים.
   התוכן עצמו נמצא ב-js/data/grammar-*.js
   ============================================================ */

/* ---------- טקסט: השוואה סלחנית, קוביות, צבעים ---------- */
// קיצורים נפתחים בשני הצדדים, כך ש-don't = do not ו-I'm = I am
const G_CONTR = [
  [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'],
  [/\b(\w+)n't\b/g, '$1 not'], [/\bi'm\b/g, 'i am'],
  [/\b(you|we|they|who|what)'re\b/g, '$1 are'],
  [/\b(he|she|it|that|what|who|there|here|where|how)'s\b/g, '$1 is'],
  [/\b(i|you|we|they|who|would|could|should)'ve\b/g, '$1 have'],
  [/\b(i|you|he|she|it|we|they|that|there|who)'ll\b/g, '$1 will'],
  [/\b(i|you|he|she|it|we|they|who)'d\b/g, '$1 would'],
  [/\blet's\b/g, 'let us'],
];
/** צורה להשוואה: בלי אותיות גדולות, פיסוק וקיצורים. בכוונה בלי סלחנות לכתיב —
    בדקדוק אות אחת היא כל ההבדל (play / plays) */
function gNorm(s) {
  let t = String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").normalize('NFD').replace(/[̀-ͯ]/g, '');
  for (const [re, to] of G_CONTR) t = t.replace(re, to);
  return t.replace(/[^a-z0-9' ]+/g, ' ').replace(/(^|\s)'+|'+(?=\s|$)/g, '$1').replace(/\s+/g, ' ').trim();
}
/** מילה בלי הפיסוק שצמוד אליה ("home." → "home") */
function gCore(tok) { return String(tok || '').replace(/[’‘`]/g, "'").replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, ''); }
function gTokens(s) { return String(s || '').split(/\s+/).map(gCore).filter(Boolean); }
function gKey(tok) { return gCore(tok).toLowerCase(); }
function gAccepts(answer, list) { const a = gNorm(answer); return !!a && list.some(t => gNorm(t) === a); }
/** {s:She} {v:works} → צבעים לפי תפקיד במשפט */
function gMark(s) { return esc(s).replace(/\{([a-z]):([^}]*)\}/g, '<span class="gr gr-$1">$2</span>'); }
function gPlain(s) { return String(s || '').replace(/\{[a-z]:([^}]*)\}/g, '$1'); }
/** עוטף כל קטע אנגלי בתוך טקסט עברי ב-dir="ltr", כדי שהנקודה והמילים לא יקפצו
    לצד הלא נכון ("I study at home in the evening." באמצע משפט עברי) */
function gBidi(html) {
  // תגיות וישויות (&quot;) מוחלפות זמנית בתו "שמור" אחד, כדי שהחיפוש לא ייכנס לתוכן שלהן
  const keep = [];
  const P = String(html || '').replace(/<[^>]+>|&[#a-z0-9]+;/gi, m => { keep.push(m); return String.fromCharCode(0xE000 + keep.length - 1); });
  const isPh = c => c >= 0xE000 && c <= 0xF8FF;
  const soft = ch => { const c = ch.charCodeAt(0); if (!isPh(c)) return /[\s(\-~=+"']/.test(ch); const k = keep[c - 0xE000]; return k[0] === '&' || /^<br/i.test(k); };
  const out = P.replace(/[A-Za-z][A-Za-z0-9\s.,'’?!:;\/()\-~=+…-]*/g, run => {
    // לא חוצים תגית שנפתחה או נסגרה מחוץ לקטע
    let depth = 0, cut = run.length, lastOpen = -1;
    for (let i = 0; i < run.length; i++) {
      const c = run.charCodeAt(i); if (!isPh(c)) continue;
      const tag = keep[c - 0xE000]; if (tag[0] !== '<' || /^<br/i.test(tag)) continue;
      if (tag[1] === '/') { if (depth === 0) { cut = i; break; } depth--; } else { if (depth === 0) lastOpen = i; depth++; }
    }
    if (depth > 0 && cut === run.length) cut = lastOpen;
    let core = run.slice(0, cut), tail = run.slice(cut);
    while (core && soft(core[core.length - 1])) { tail = core[core.length - 1] + tail; core = core.slice(0, -1); }
    while (core.endsWith(')') && (core.match(/\)/g) || []).length > (core.match(/\(/g) || []).length) { core = core.slice(0, -1); tail = ')' + tail; }
    return core ? `<span dir="ltr">${core}</span>${tail}` : run;
  });
  return out.replace(/[-]/g, c => keep[c.charCodeAt(0) - 0xE000]);
}
/** תוכן הסבר (HTML שכתבנו בעצמנו) — ~~טקסט~~ = דוגמה שגויה */
function gRich(html) { return gBidi(String(html || '').replace(/~~([^~]+)~~/g, '<s class="gr-no">$1</s>')); }
/** טקסט רגיל (הערה / הסבר) עם מילים באנגלית */
function gText(s) { return gBidi(esc(s)); }
function gCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
const G_ROLES = { s: 'נושא', v: 'פועל', a: 'פועל עזר', o: 'השלמה', p: 'מקום', t: 'זמן', x: 'מילת מפתח' };
const G_FILLERS = ['is', 'are', 'do', 'does', 'did', 'the', 'a', 'to', 'not', 'will', 'was', 'have', 'it', 'of'];

/** מפענח שורת תרגיל מקובץ התוכן לאובייקט */
function gItem(raw) {
  switch (raw[0]) {
    case 'b': return { type: 'b', he: raw[1], en: raw[2], extras: raw[3] || [], alts: raw[4] || [] };
    case 'c': return { type: 'c', q: raw[1], opts: raw[2], he: raw[3] || '', why: raw[4] || '' };
    case 'e': return { type: 'e', en: raw[1], bad: raw[2], fixes: raw[3], he: raw[4] || '', why: raw[5] || '' };
    case 't': return { type: 't', task: raw[1], src: raw[2], en: raw[3], alts: raw[4] || [], extras: raw[5] || [] };
    case 'w': return { type: 'w', he: raw[1], en: raw[2], alts: raw[3] || [] };
  }
  return null;
}
/** המשפט הנכון המלא של תרגיל (להצגה ולהקראה) */
function gAnswerOf(it) {
  if (it.type === 'c') {
    if (it.q === '?') return it.opts[0];
    const o = it.opts[0] === '—' ? '' : it.opts[0];
    return gCap(it.q.replace('___', o).replace(/\s+([.,?!])/g, '$1').replace(/\s{2,}/g, ' ').trim());
  }
  if (it.type === 'e') return gFixed(it, it.fixes[0]);
  return it.en;
}
/** מצא-את-הטעות: המשפט אחרי החלפת המילה השגויה (או מחיקתה) */
function gBadIndex(it) { const w = it.en.split(' '); return w.findIndex(t => gKey(t) === it.bad.toLowerCase()); }
function gFixed(it, fix) {
  const w = it.en.split(' '), i = gBadIndex(it);
  if (i < 0) return it.en;
  if (fix === '') w.splice(i, 1); else w[i] = w[i].replace(gCore(w[i]), fix);
  return gCap(w.join(' '));
}
/** הקוביות של תרגיל סידור/הפיכה: מילות היעד + קוביות מיותרות */
function gTiles(it) {
  const target = gTokens(it.en);
  const have = new Set(target.map(t => t.toLowerCase()));
  const extra = [];
  const add = t => { const k = gCore(t); if (k && !have.has(k.toLowerCase())) { have.add(k.toLowerCase()); extra.push(k); } };
  // בתרגיל הפיכה: מילים מהמשפט המקורי שלא שייכות לתשובה הן המלכודת הטבעית
  if (it.type === 't') sample(gTokens(it.src), 99).forEach(t => { if (extra.length < 3) add(t); });
  (it.extras || []).forEach(t => { const k = gCore(t); if (k && !extra.includes(k)) extra.push(k); });
  let tiles = target.concat(extra), tries = 0;
  do { tiles = shuffle(tiles); tries++; } while (tries < 8 && tiles.slice(0, target.length).join(' ') === target.join(' '));
  return tiles;
}
/** השוואה מילה-מילה בין תשובת המשתמש לתשובה הנכונה (LCS) */
function gDiff(given, accepted) {
  const a = String(given || '').split(/\s+/).filter(Boolean);
  let best = null;
  for (const target of accepted) {
    const b = gTokens(target), ka = a.map(gKey), kb = b.map(gKey);
    const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = ka[i] === kb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    if (!best || L[0][0] > best.L[0][0]) best = { a, b, ka, kb, L };
  }
  const { b, ka, kb, L } = best;
  const inA = new Set(), inB = new Set();
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (ka[i] === kb[j]) { inA.add(i); inB.add(j); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  return {
    mine: a.map((t, k) => inA.has(k) ? esc(t) : `<span class="x">${esc(t)}</span>`).join(' '),
    right: b.map((t, k) => inB.has(k) ? esc(t) : `<span class="m">${esc(t)}</span>`).join(' '),
  };
}

/* ---------- מצב והתקדמות ---------- */
const Gram = {
  PASS: 80,
  st() { return Store.state.grammar; },
  stages() { return window.GRAMMAR_STAGES || []; },
  units() { return window.GRAMMAR_UNITS || []; },
  stageColor(id) { return (LEVELS[id] || LEVELS[1]).color; },
  /** הרצף הנעול: שיעורי שלב 1 ← מבחן שלב 1 ← שיעורי שלב 2 ... */
  nodes() {
    if (this._nodes) return this._nodes;
    const out = [];
    for (const st of this.stages()) {
      const us = this.units().filter(u => u.stage === st.id);
      if (!us.length) continue;
      us.forEach(u => out.push({ kind: 'unit', id: u.id, unit: u, stage: st, num: this.units().indexOf(u) + 1 }));
      out.push({ kind: 'test', id: 'test' + st.id, units: us, stage: st });
    }
    return (this._nodes = out);
  },
  node(id) { return this.nodes().find(n => n.id === id) || null; },
  rec(id) { return this.st().done[id] || null; },
  passed(id) { const r = this.rec(id); return !!(r && r.passed); },
  unlocked(id) { const ns = this.nodes(), i = ns.findIndex(n => n.id === id); return i === 0 || (i > 0 && this.passed(ns[i - 1].id)); },
  next() { return this.nodes().find(n => !this.passed(n.id)) || null; },
  after(id) { const ns = this.nodes(), i = ns.findIndex(n => n.id === id); return ns[i + 1] || null; },
  nodeTitle(n) { return n.kind === 'test' ? `מבחן סיכום — שלב ${n.stage.id}` : `שיעור ${n.num}: ${n.unit.title}`; },
  passedCount() { return this.nodes().filter(n => this.passed(n.id)).length; },
  unitsPassed() { return this.nodes().filter(n => n.kind === 'unit' && this.passed(n.id)).length; },
  testsPassed() { return this.nodes().filter(n => n.kind === 'test' && this.passed(n.id)).length; },
  freeUnlocked() { return this.passed('test1'); },

  /* --- חזרה על טעויות: מרווחים 10 דק' ← יום ← 3 ← 7, ואחרי 3 הצלחות רצופות יוצא מהתור --- */
  itemKey(u, i) { return u.id + ':' + i; },
  fromKey(key) {
    const [uid, i] = String(key).split(':'); const u = this.units().find(x => x.id === uid);
    const raw = u && u.items[+i]; return raw ? { it: gItem(raw), key, u } : null;
  },
  markWrong(key) { const r = this.st().review[key] ||= { n: 0, ok: 0, due: 0 }; r.n++; r.ok = 0; r.due = Date.now() + 10 * MIN; },
  markRight(key) {
    const q = this.st().review, r = q[key]; if (!r) return;
    r.ok++;
    if (r.ok >= 3) delete q[key]; else r.due = Date.now() + [1, 3, 7][r.ok - 1] * DAY;
  },
  reviewKeys(now = Date.now()) {
    return Object.entries(this.st().review).filter(([k, r]) => r.due <= now && this.fromKey(k)).sort((a, b) => a[1].due - b[1].due).map(([k]) => k);
  },
  reviewTotal() { return Object.keys(this.st().review).filter(k => this.fromKey(k)).length; },

  /* --- בחירת תרגילים לסשן --- */
  /** שיעור: 10 תרגילים, מתחילים קל (בחירה/קוביות) ומסיימים בתרגום חופשי */
  unitItems(u) {
    const byType = {};
    u.items.forEach((raw, i) => { const it = gItem(raw); if (it) (byType[it.type] ||= []).push({ it, key: this.itemKey(u, i), u }); });
    for (const k in byType) byType[k] = shuffle(byType[k]);
    const plan = ['c', 'b', 'b', 'e', 'c', 'b', 't', 'e', 'b', 'w'];
    const out = [];
    for (const t of plan) { const l = byType[t]; if (l && l.length) out.push(l.pop()); }
    const rest = shuffle(Object.values(byType).flat());
    while (out.length < 10 && rest.length) out.push(rest.pop());
    return out;
  },
  /** מבחן שלב: 15 תרגילים מכל שיעורי השלב, בערך שווה בשווה */
  testItems(units, n = 15) {
    const per = shuffle(units).map(u => shuffle(u.items.map((raw, i) => ({ it: gItem(raw), key: this.itemKey(u, i), u }))));
    const out = [];
    while (out.length < n && per.some(l => l.length)) for (const l of per) if (l.length && out.length < n) out.push(l.pop());
    return shuffle(out);
  },
  /** בנייה חופשית: סידור קוביות ממשפטי הדוגמה של המילון (לא נוגע בהתקדמות המילים) */
  freeItems(level, n = 10) {
    const ok = /^[A-Za-z0-9 ,.'?!-]+$/;
    const pool = Words.all.filter(w => {
      if (w.custom || w.level !== level || !w.exEn || !w.exHe || !ok.test(w.exEn)) return false;
      const k = gTokens(w.exEn).length; return k >= 4 && k <= 10;
    });
    return sample(pool, n).map(w => {
      const have = new Set(gTokens(w.exEn).map(t => t.toLowerCase()));
      return { it: { type: 'b', he: w.exHe, en: w.exEn, extras: sample(G_FILLERS.filter(f => !have.has(f)), 2), alts: [] }, key: null };
    });
  },

  start(nodeId) {
    const n = this.node(nodeId);
    if (!n || !this.unlocked(n.id)) { toast('השיעור הזה עדיין נעול 🔒', 'error'); return; }
    const items = n.kind === 'unit' ? this.unitItems(n.unit) : this.testItems(n.units);
    new GSession({ mode: n.kind, node: n, items, title: this.nodeTitle(n) }).render();
  },
  startReview() {
    const keys = this.reviewKeys().slice(0, 15);
    if (!keys.length) { toast('אין כרגע משפטים לחזרה 🎉', 'success'); return; }
    new GSession({ mode: 'review', items: keys.map(k => this.fromKey(k)), title: 'חזרה על טעויות' }).render();
  },
  startFree(level) {
    if (!this.freeUnlocked()) { toast('בנייה חופשית נפתחת אחרי מבחן שלב 1 🔒', 'error'); return; }
    const items = this.freeItems(level);
    if (items.length < 4) { toast('אין מספיק משפטים ברמה הזו', 'error'); return; }
    this.st().free.level = level;
    new GSession({ mode: 'free', items, title: `בנייה חופשית · ${LEVELS[level].code}` }).render();
  },

  /** כרטיס קטן למסך הסטטיסטיקה */
  statsCard() {
    const ns = this.nodes(); if (!ns.length) return '';
    const units = ns.filter(n => n.kind === 'unit');
    const tried = units.filter(n => this.rec(n.id));
    const weak = tried.filter(n => this.rec(n.id).best < 90).sort((a, b) => this.rec(a.id).best - this.rec(b.id).best).slice(0, 4);
    const nx = this.next();
    return `<div class="card mt"><div class="flex between"><h3>🧱 בניית משפטים</h3><button class="btn sm" data-nav="grammar">למפת הקורס</button></div>
      <div class="stats-row">
        <div class="stat"><div class="v">${this.unitsPassed()}/${units.length}</div><div class="l">שיעורים שעברת</div></div>
        <div class="stat"><div class="v">${this.testsPassed()}/${this.stages().length}</div><div class="l">מבחני שלב</div></div>
        <div class="stat"><div class="v">${this.reviewTotal()}</div><div class="l">משפטים בתור החזרה</div></div>
      </div>
      <div class="small muted mt">${nx ? `הבא בתור: <b>${esc(this.nodeTitle(nx))}</b>` : '🎉 סיימת את כל הקורס!'}</div>
      ${weak.length ? `<div class="small muted mt">כדאי לחזור על: ${weak.map(n => `<b>${esc(n.unit.title)}</b> (${this.rec(n.id).best}%)`).join(' · ')}</div>` : ''}
    </div>`;
  },
};

/* ---------- סשן תרגול ----------
   מתנהג כמו Session של המילים כלפי האפליקציה (Session.current, key, exit),
   כך שהניווט והמקלדת עובדים אותו דבר — אבל רושם רק להתקדמות של הקורס. */
class GSession {
  /* hooks — ללשוניות אחרות שמשתמשות במנוע (למשל "דקדוק"):
     onFinish({aborted, pct, session}), onAnswer(q, ok), onAgain(), back = שם המסך לחזרה, backLabel,
     mistakesNote, noRetry (בלי חזרה על טעות באותו סשן — למבחן אבחון), note(pct, aborted) = הערה בסיכום */
  constructor({ mode, node = null, items, title, hooks = null }) {
    this.mode = mode; this.node = node; this.title = title; this.hooks = hooks || {};
    this.queue = items.map((x, i) => ({ ...x, uid: i }));
    this.initial = this.queue.length;
    this.i = 0; this.first = new Map(); this.retried = new Set(); this.mistakes = [];
    this.done = false; this.answered = false; this.startTs = Date.now();
    Session.current = this;
  }
  render() {
    this._c = $('#main');
    this._c.innerHTML = `<div class="session">
      <div class="session-head">
        <button class="btn icon ghost" id="gx-exit" title="יציאה (Esc)">✕</button>
        <div class="progress"><i id="gx-bar" style="width:0%"></i></div>
        <span class="cnt" id="gx-cnt"></span>
      </div>
      <div id="gx-body"></div>
    </div>`;
    $('#gx-exit').onclick = () => this.exit();
    window.scrollTo({ top: 0 });
    this.show();
  }
  current() { return this.queue[this.i]; }
  show() {
    Speech.stopAll();
    $('#gx-bar').style.width = Math.round(100 * this.i / this.queue.length) + '%';
    $('#gx-cnt').textContent = `${this.i} / ${this.queue.length}`;
    this.answered = false; this._keys = null;
    const q = this.current(), body = $('#gx-body'); body.innerHTML = '';
    const ex = document.createElement('div'); ex.className = 'ex gx'; body.appendChild(ex); this.exEl = ex;
    GEx[q.it.type](this, q, ex);
  }
  /** טאג עליון בכל תרגיל */
  tag(icon, text) {
    const q = this.current();
    const from = q.u && this.mode !== 'unit' ? ` <span class="badge">${esc(q.u.title)}</span>` : '';
    return `<div class="prompt-type">${icon} ${text}${q.retry ? ' <span class="badge warn">חזרה על טעות</span>' : ''}${from}</div>`;
  }
  answer(ok, info = {}) {
    if (this.answered) return; this.answered = true;
    const q = this.current();
    if (!q.retry) this.first.set(q.uid, ok);
    if (ok) XP.add(q.retry ? 3 : 8);
    Hist.add('g');
    if (q.key) { if (!ok) Gram.markWrong(q.key); else if (this.mode === 'review') Gram.markRight(q.key); }
    if (this.mode === 'free') { const f = Gram.st().free; f.n++; if (ok) f.c++; }
    if (this.hooks.onAnswer && !q.retry) { try { this.hooks.onAnswer(q, ok); } catch (e) { /* ignore */ } }
    if (!ok) {
      this.mistakes.push(q);
      if (!q.retry && !this.retried.has(q.uid) && !this.hooks.noRetry) { this.retried.add(q.uid); this.queue.push({ ...q, retry: true }); }
    }
    Store.save();
    Sfx.play(ok ? 'correct' : 'wrong');
    this.feedback(ok, info);
  }
  feedback(ok, { given = '', title = '' } = {}) {
    const it = this.current().it, ans = gAnswerOf(it);
    const accepted = it.type === 'b' || it.type === 't' || it.type === 'w' ? [it.en, ...(it.alts || [])] : [ans];
    let yours = '';
    if (!ok && given) { const d = gDiff(given, accepted); yours = `<div class="gfb-yours small">התשובה שלך: <span dir="ltr" class="gdiff">${d.mine}</span></div><div class="gfb-right" dir="ltr"><span class="ans gdiff">${d.right}</span></div>`; }
    const he = it.he ? `<div class="muted">${esc(it.he)}</div>` : '';
    const fb = document.createElement('div'); fb.className = 'fb';
    fb.innerHTML = `<div class="fb-box ${ok ? 'ok' : 'bad'}">
        <div class="t">${title || (ok ? rnd(['✅ נכון!', '🎉 מצוין!', '👏 יפה מאוד!', '💪 כל הכבוד!']) : '❌ לא בדיוק')}</div>
        ${yours || `<div class="flex between"><span class="ans" dir="ltr">${esc(ans)}</span></div>`}
        <div class="flex between wrap">${he}<span class="flex">${smallSpeak(ans)}${Speech.available() ? '<button class="btn sm ghost" id="gx-say" title="קראו את המשפט בקול וקבלו ציון הגייה">🎤 בקול</button>' : ''}</span></div>
        <div id="gx-sayres" class="small"></div>
        ${it.why ? `<div class="gfb-why">💡 ${gText(it.why)}</div>` : ''}
      </div>
      <button class="btn primary block lg" id="gx-next">המשך <span class="kbd">Enter</span></button>`;
    this.exEl.appendChild(fb);
    fb.querySelectorAll('[data-say]').forEach(b => b.onclick = () => TTS.speak(b.dataset.say));
    const say = $('#gx-say', fb); if (say) say.onclick = () => gSayAloud(ans, say, $('#gx-sayres', fb));
    $('#gx-next').onclick = () => this.next();
    if (Store.state.settings.autoPlay) TTS.speak(ans);
    $('#gx-next').focus();
  }
  next() {
    if (this.done) return;
    this.i++;
    if (this.i >= this.queue.length) return this.finish(false);
    this.show();
  }
  key(e) {
    if (Modal.isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); this.exit(); return; }
    if (this.answered) { if (e.key === 'Enter') { e.preventDefault(); this.next(); } return; }
    if (e.target.matches('input,textarea')) { if (e.key === 'Enter' && this._keys) { e.preventDefault(); this._keys(e); } return; }
    if (this._keys) this._keys(e);
  }
  async exit() {
    if (this.done) return;
    const ok = await Modal.confirm('לצאת מהתרגול?', this.mode === 'unit' || this.mode === 'test' ? 'התוצאה לא תיספר, וצריך יהיה להתחיל את השיעור מחדש.' : 'מה שעשית עד עכשיו נשמר.', { okText: 'יציאה', danger: true });
    if (ok) this.finish(true);
  }
  finish(aborted) {
    if (this.done) return; this.done = true; Session.current = null;
    Speech.stopAll(); TTS.stop();
    const sec = Math.round((Date.now() - this.startTs) / 1000);
    Hist.day().sec += sec;
    const firsts = [...this.first.values()], correct = firsts.filter(Boolean).length;
    const pct = this.initial ? Math.round(100 * correct / this.initial) : 0;
    const graded = this.mode === 'unit' || this.mode === 'test';
    let pass = false, firstPass = false, stars = 0;
    if (!aborted) {
      XP.add(15);
      if (graded) {
        pass = pct >= Gram.PASS;
        stars = pct >= 100 ? 3 : pct >= 90 ? 2 : pct >= Gram.PASS ? 1 : 0;
        const r = Gram.st().done[this.node.id] ||= { best: 0, stars: 0, passed: false, tries: 0 };
        r.tries++; r.best = Math.max(r.best, pct); r.stars = Math.max(r.stars, stars); r.last = Date.now();
        if (pass && !r.passed) { firstPass = true; r.passed = true; r.at = Date.now(); XP.add(this.mode === 'test' ? 80 : 40); }
      }
    }
    if (this.hooks.onFinish) { try { this.hooks.onFinish({ aborted, pct, session: this }); } catch (e) { /* ignore */ } }
    Store.save();
    Achievements.check();
    if (!aborted) { Sfx.play('done'); if (pass || (!graded && pct >= 90)) confetti(); }
    this.summary({ aborted, pct, correct, sec, pass, firstPass, stars, graded });
  }
  summary({ aborted, pct, correct, sec, pass, firstPass, stars, graded }) {
    const nx = this.node && Gram.after(this.node.id);
    let emoji, head, sub = '';
    if (aborted) { emoji = '⏸'; head = 'התרגול הופסק'; }
    else if (!graded) { emoji = pct >= 90 ? '🌟' : pct >= 70 ? '😊' : '💪'; head = pct >= 90 ? 'מעולה!' : pct >= 70 ? 'יפה מאוד' : 'ממשיכים לתרגל'; }
    else if (pass) {
      emoji = this.mode === 'test' ? '🏆' : '🎉';
      head = this.mode === 'test' ? `עברת את מבחן שלב ${this.node.stage.id}!` : 'עברת את השיעור!';
      sub = firstPass && nx ? `נפתח: <b>${esc(Gram.nodeTitle(nx))}</b>` : firstPass && !nx ? 'סיימת את כל הקורס! 👑' : '';
    } else { emoji = '💪'; head = 'עוד קצת'; sub = `צריך ${Gram.PASS}% כדי לעבור. קראו שוב את ההסבר ונסו שוב — כל נסיון מחליף את התרגילים.`; }
    if (!sub && this.hooks.note) sub = this.hooks.note(pct, aborted) || '';
    const uniq = [...new Map(this.mistakes.map(q => [q.uid, q])).values()];
    const mist = uniq.length ? `<div class="card gx-mist mt"><h3>✏️ המשפטים שכדאי לזכור</h3>${uniq.map(q => { const a = gAnswerOf(q.it); return `<div class="gl-ex"><span class="en">${esc(a)}</span>${smallSpeak(a)}</div>`; }).join('')}
      <div class="small muted mt">${this.hooks.mistakesNote != null ? this.hooks.mistakesNote : this.mode === 'free' ? '' : 'המשפטים האלה נכנסו לתור "חזרה על טעויות".'}</div></div>` : '';
    const again = this.mode === 'review' ? 'עוד סבב חזרה' : this.mode === 'free' ? 'עוד 10 משפטים' : 'לנסות שוב';
    this._c.innerHTML = `<div class="session"><div class="card pad-lg summary">
        <div class="big">${emoji}</div>
        <div class="grade">${head}</div>
        <p class="muted">${esc(this.title)}</p>
        ${graded && !aborted ? `<div class="gx-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : ''}
        <div class="stats">
          <div class="stat"><div class="v">${pct}%</div><div class="l">נכון בנסיון ראשון</div></div>
          <div class="stat"><div class="v">${correct}/${this.initial}</div><div class="l">תרגילים</div></div>
          <div class="stat"><div class="v">${fmtTime(sec)}</div><div class="l">זמן</div></div>
        </div>
        ${sub ? `<div class="tip">${sub}</div>` : ''}
        <div class="flex wrap" style="justify-content:center;margin-top:1rem">
          ${pass && nx && Gram.unlocked(nx.id) ? `<button class="btn primary lg" id="gs-next">▶ ${esc(Gram.nodeTitle(nx))}</button>` : ''}
          <button class="btn lg ${pass && nx ? '' : 'primary'}" id="gs-again">🔄 ${again}</button>
          ${this.node && this.node.kind === 'unit' ? '<button class="btn lg" id="gs-learn">📖 להסבר</button>' : ''}
          <button class="btn lg" id="gs-map">${this.hooks.backLabel || '🗺 למפת הקורס'}</button>
        </div>
      </div>${mist}</div>`;
    this._c.querySelectorAll('[data-say]').forEach(b => b.onclick = () => TTS.speak(b.dataset.say));
    const gn = $('#gs-next'); if (gn) gn.onclick = () => App.navigate('grammar', { node: nx.id });
    $('#gs-again').onclick = () => {
      if (this.hooks.onAgain) return this.hooks.onAgain();
      if (this.mode === 'review') { if (Gram.reviewKeys().length) Gram.startReview(); else { toast('אין עוד משפטים לחזרה כרגע 🎉', 'success'); App.navigate('grammar'); } }
      else if (this.mode === 'free') Gram.startFree(Gram.st().free.level || 1);
      else Gram.start(this.node.id);
    };
    const gl = $('#gs-learn'); if (gl) gl.onclick = () => App.navigate('grammar', { node: this.node.id });
    $('#gs-map').onclick = () => App.navigate(this.hooks.back || 'grammar', this.hooks.backParams);
    App.renderNav();
  }
}

/** קריאה בקול של המשפט הנכון וציון הגייה (לא משפיע על הציון בשיעור) */
async function gSayAloud(sentence, btn, out) {
  if (btn._busy) { if (Speech.mode() === 'local') Local.stop(); else ASR.stop(); return; }
  btn._busy = true; btn.textContent = '⏹ סיימתי'; out.innerHTML = '🎙️ מקשיב… קראו את המשפט';
  const opts = { maxMs: 12000, onStatus: t => { out.innerHTML = t; }, onInterim: t => { out.textContent = '… ' + t; } };
  const r = Speech.mode() === 'local' ? await Local.listen({ ...opts, multi: true }) : await ASR.listen(opts);
  btn._busy = false; btn.textContent = '🎤 בקול';
  if (r.error === 'aborted' || !out.isConnected) return;
  if (!r.ok) { out.innerHTML = Speech.errText(r.error); return; }
  const sc = scoreSpoken(sentence, r.results, { sentence: true });
  const toks = spTokens(sentence).filter(t => t.norm);
  out.innerHTML = `<span class="gx-sayscore">הגייה: <b>${sc.score}%</b></span> <span class="sent-marks" dir="ltr">${toks.map((t, i) => { const s = sc.marks[i] ? sc.marks[i].score : 0; return `<span class="mk ${s >= 80 ? 'g' : s >= 50 ? 'y' : 'r'}">${esc(t.raw)}</span>`; }).join(' ')}</span>`;
}

/* ---------- סוגי התרגילים ---------- */
const GEx = {
  /* 🧱 סידור קוביות */
  b(s, q, el) {
    const it = q.it;
    gBuild(s, it, el, s.tag('🧱', 'סדרו את המילים למשפט באנגלית') + `<div class="big-he gx-he">${esc(it.he)}</div>`);
  },

  /* 🔄 הפיכה — אותו מנגנון קוביות, עם משפט מקור */
  t(s, q, el) {
    const it = q.it;
    gBuild(s, it, el, s.tag('🔄', esc(it.task)) + `<div class="gt-src" dir="ltr">${esc(it.src)} ${smallSpeak(it.src)}</div><div class="center muted small mt">בנו את המשפט החדש מהקוביות</div>`);
  },

  /* 📝 בחירה */
  c(s, q, el) {
    const it = q.it, full = it.q === '?';
    const opts = shuffle(it.opts.map((o, i) => ({ o, ok: i === 0 })));
    const label = o => o === '—' ? '<span class="muted">(בלי מילה)</span>' : esc(o);
    el.innerHTML = s.tag('📝', full ? 'איזה משפט נכון?' : 'בחרו את המילה שמשלימה את המשפט')
      + (full ? `<div class="big-he gx-he">${esc(it.he)}</div>`
        : `<div class="gc-sent" dir="ltr">${esc(it.q).replace('___', '<span class="gc-blank">&nbsp;?&nbsp;</span>')}</div>${it.he ? `<div class="center muted">${esc(it.he)}</div>` : ''}`)
      + `<div class="options ${full ? 'gc-full' : ''}">${opts.map((x, i) => `<button class="opt en" data-i="${i}"><span class="k">${i + 1}</span><span>${label(x.o)}</span></button>`).join('')}</div>`;
    const btns = $$('.opt', el);
    btns.forEach(b => b.onclick = () => {
      if (s.answered) return;
      const x = opts[+b.dataset.i];
      btns.forEach(y => { y.disabled = true; if (opts[+y.dataset.i].ok) y.classList.add('correct'); });
      if (!x.ok) b.classList.add('wrong');
      const blank = $('.gc-blank', el);
      if (blank) { blank.textContent = it.opts[0] === '—' ? '∅' : it.opts[0]; blank.classList.add('filled'); }
      s.answer(x.ok);
    });
    s._keys = e => { const b = btns[+e.key - 1]; if (b && /^[1-9]$/.test(e.key)) b.click(); };
  },

  /* 🔍 מצא את הטעות: שלב 1 — לוחצים על המילה, שלב 2 — בוחרים תיקון */
  e(s, q, el) {
    const it = q.it, words = it.en.split(' '), badI = gBadIndex(it);
    let hitFirst = null;
    el.innerHTML = s.tag('🔍', 'יש במשפט מילה אחת שגויה — לחצו עליה')
      + `<div class="ge-words" dir="ltr">${words.map((w, i) => `<button class="ge-w" data-w="${i}">${esc(w)}</button>`).join('')}</div>`
      + (it.he ? `<div class="center muted">${esc(it.he)}</div>` : '')
      + `<div id="ge-step2"></div>`;
    const wbtns = $$('.ge-w', el);
    const step2 = () => {
      wbtns.forEach(b => { b.disabled = true; });
      wbtns[badI].classList.add('bad');
      const fixes = shuffle(it.fixes.map((f, i) => ({ f, ok: i === 0 })));
      $('#ge-step2', el).innerHTML = `<div class="center mt"><b>${hitFirst ? '👍 נכון, זו המילה.' : `המילה השגויה היא <span class="en">${esc(gCore(words[badI]))}</span>.`}</b> במה להחליף אותה?</div>
        <div class="options">${fixes.map((x, i) => `<button class="opt en" data-f="${i}"><span class="k">${i + 1}</span><span>${x.f === '' ? '<span class="muted">🗑 למחוק את המילה</span>' : esc(x.f)}</span></button>`).join('')}</div>`;
      const fb = $$('[data-f]', el);
      fb.forEach(b => b.onclick = () => {
        if (s.answered) return;
        const x = fixes[+b.dataset.f];
        fb.forEach(y => { y.disabled = true; if (fixes[+y.dataset.f].ok) y.classList.add('correct'); });
        if (!x.ok) b.classList.add('wrong');
        s.answer(hitFirst && x.ok, { title: !hitFirst && x.ok ? '🟡 התיקון נכון — אבל בפעם הבאה מצאו את המילה בעצמכם' : '' });
      });
      s._keys = e => { const b = fb[+e.key - 1]; if (b && /^[1-9]$/.test(e.key)) b.click(); };
    };
    wbtns.forEach(b => b.onclick = () => {
      if (hitFirst !== null) return;
      const i = +b.dataset.w;
      hitFirst = i === badI;
      if (!hitFirst) { b.classList.add('miss'); Sfx.play('wrong'); } else Sfx.play('click');
      step2();
    });
    s._keys = null;
  },

  /* ⌨️ תרגום בהקלדה */
  w(s, q, el) {
    const it = q.it;
    el.innerHTML = s.tag('⌨️', 'כתבו את המשפט באנגלית')
      + `<div class="big-he gx-he">${esc(it.he)}</div>
      <div class="type-area">
        <input class="input big en" id="gw-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type the sentence..." dir="ltr">
        <div class="tools">
          <button class="btn" id="gw-hint">💡 רמז</button>
          <button class="btn" id="gw-skip">לא יודע/ת</button>
          <button class="btn primary" id="gw-check">בדיקה <span class="kbd">Enter</span></button>
        </div>
        <div class="center small muted" id="gw-hintout"></div>
      </div>`;
    const inp = $('#gw-in', el); inp.focus(); watchHebrew(inp);
    let hints = 0;
    const check = () => {
      if (s.answered) return;
      const v = inp.value.trim(); if (!v) { inp.focus(); return; }
      if (guardHebrew(inp)) return;          // נכתב בעברית — לא בודקים ולא נחשב טעות
      const ok = gAccepts(v, [it.en, ...it.alts]);
      inp.classList.add(ok ? 'correct' : 'wrong'); inp.disabled = true;
      s.answer(ok, { given: v });
    };
    $('#gw-check', el).onclick = check;
    $('#gw-skip', el).onclick = () => { if (s.answered) return; inp.disabled = true; s.answer(false, { given: inp.value.trim() }); };
    $('#gw-hint', el).onclick = () => {
      const toks = gTokens(it.en); hints = Math.min(toks.length, hints + 1);
      $('#gw-hintout', el).innerHTML = `<span dir="ltr" class="en">${esc(toks.slice(0, hints).join(' '))} …</span>`;
      if (hints === 1) XP.add(-2);
      inp.focus();
    };
    s._keys = e => { if (e.key === 'Enter') check(); };
  },
};

/** מנגנון הקוביות המשותף לסידור ולהפיכה */
function gBuild(s, it, el, head) {
  const pool = gTiles(it).map(t => ({ t, used: false }));
  const picked = [];
  el.innerHTML = head + `
    <div class="gb-answer" id="gb-ans" dir="ltr"></div>
    <div class="gb-pool" id="gb-pool" dir="ltr"></div>
    <div class="tools">
      <button class="btn" id="gb-clear">🧹 ניקוי</button>
      <button class="btn" id="gb-skip">לא יודע/ת</button>
      <button class="btn primary" id="gb-check">בדיקה <span class="kbd">Enter</span></button>
    </div>
    <div class="center small muted mt">מקלדת: מספר = בחירת מילה · Backspace = ביטול · Enter = בדיקה</div>`;
  const draw = () => {
    $('#gb-ans', el).innerHTML = picked.length
      ? picked.map((pi, k) => `<button class="gb-tile" data-k="${k}">${esc(pool[pi].t)}</button>`).join('')
      : '<span class="gb-ph">לחצו על המילים לפי הסדר</span>';
    $('#gb-pool', el).innerHTML = pool.map((p, i) => `<button class="gb-tile ${p.used ? 'used' : ''}" data-p="${i}" ${p.used ? 'tabindex="-1"' : ''}>${i < 10 ? `<span class="k">${(i + 1) % 10}</span>` : ''}${esc(p.t)}</button>`).join('');
    $$('[data-p]', el).forEach(b => b.onclick = () => pick(+b.dataset.p));
    $$('[data-k]', el).forEach(b => b.onclick = () => { if (s.answered) return; const [pi] = picked.splice(+b.dataset.k, 1); pool[pi].used = false; draw(); });
  };
  const pick = i => { if (s.answered) return; const p = pool[i]; if (!p || p.used) return; p.used = true; picked.push(i); Sfx.play('click'); draw(); };
  const check = () => {
    if (s.answered) return;
    if (!picked.length) { toast('בחרו קודם מילים'); return; }
    const given = picked.map(i => pool[i].t).join(' ');
    const ok = gAccepts(given, [it.en, ...(it.alts || [])]);
    $$('#gb-ans .gb-tile', el).forEach(b => b.classList.add(ok ? 'ok' : 'no'));
    s.answer(ok, { given });
  };
  $('#gb-clear', el).onclick = () => { if (s.answered) return; picked.length = 0; pool.forEach(p => { p.used = false; }); draw(); };
  $('#gb-skip', el).onclick = () => { if (s.answered) return; s.answer(false, { given: picked.map(i => pool[i].t).join(' ') }); };
  $('#gb-check', el).onclick = check;
  s._keys = e => {
    if (e.key === 'Enter') { e.preventDefault(); check(); return; }
    if (e.key === 'Backspace') { e.preventDefault(); const pi = picked.pop(); if (pi != null) { pool[pi].used = false; draw(); } return; }
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); pick(e.key === '0' ? 9 : +e.key - 1); }
  };
  draw();
}

/* ---------- המסכים ---------- */
Views.grammar = {
  render(el, params) {
    const n = params && params.node && Gram.node(params.node);
    if (n && Gram.unlocked(n.id)) return n.kind === 'unit' ? this.lesson(el, n) : this.test(el, n);
    this.map(el);
  },

  /** מפת הקורס */
  map(el) {
    const ns = Gram.nodes(), nx = Gram.next(), done = Gram.passedCount();
    const due = Gram.reviewKeys().length, inQueue = Gram.reviewTotal();
    const free = Gram.freeUnlocked(), fl = Gram.st().free.level || Store.state.settings.level || 1;
    const nodeBtn = n => {
      const r = Gram.rec(n.id), ok = Gram.passed(n.id), open = Gram.unlocked(n.id), isNext = nx && nx.id === n.id;
      const cls = ['gm-node', n.kind === 'test' ? 'test' : '', ok ? 'done' : '', isNext ? 'next' : ''].join(' ');
      const right = !open ? '🔒' : ok ? `<span class="gm-stars">${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</span>` : isNext ? '<span class="badge primary">הבא</span>' : '';
      const num = n.kind === 'test' ? '🏁' : ok ? '✓' : n.num;
      const txt = n.kind === 'test'
        ? `<b>מבחן סיכום — שלב ${n.stage.id}</b><span class="small muted">15 שאלות מכל השיעורים של השלב</span>`
        : `<b>${esc(n.unit.title)}</b><span class="small muted">${gText(n.unit.sub)}</span>`;
      return `<button class="${cls}" data-gnode="${n.id}" ${open ? '' : 'disabled'} title="${open ? '' : 'נפתח אחרי שעוברים את השלב הקודם'}"><span class="num">${num}</span><span class="txt">${txt}${r && !ok ? `<span class="small muted">הכי טוב: ${r.best}%</span>` : ''}</span><span class="st">${right}</span></button>`;
    };
    el.innerHTML = `<div class="view">
      <div class="page-head"><div><h1>🧱 בניית משפטים</h1>
        <p>קורס של ${ns.filter(n => n.kind === 'unit').length} שיעורים ב-${Gram.stages().length} שלבים: איך בונים משפט נכון באנגלית. כל שיעור נפתח אחרי שעוברים את הקודם ב-${Gram.PASS}% לפחות.</p></div></div>
      <div class="card gm-top">
        <div class="gm-prog"><div class="flex between small"><b>ההתקדמות שלך</b><span class="muted" dir="ltr">${done} / ${ns.length}</span></div>
          <div class="progress mt"><i style="width:${Math.round(100 * done / ns.length)}%"></i></div></div>
        <div class="flex wrap mt">
          ${nx ? `<button class="btn primary lg" data-gnode="${nx.id}">▶ ${done ? 'להמשיך' : 'להתחיל'}: ${esc(Gram.nodeTitle(nx))}</button>` : '<div class="tip">👑 סיימת את כל הקורס! אפשר לחזור לכל שיעור ולשפר כוכבים.</div>'}
          <button class="btn lg" id="gm-review" ${due ? '' : 'disabled'} title="${inQueue && !due ? 'המשפטים יחזרו בזמן שנקבע להם' : ''}">🔁 חזרה על טעויות${due ? ` (${due})` : inQueue ? ` · ${inQueue} בהמתנה` : ''}</button>
        </div>
        <div class="gm-free mt ${free ? '' : 'locked'}">
          <div><b>🧱 בנייה חופשית</b> <span class="small muted">${free ? 'סידור משפטים מתוך 9,000+ משפטי הדוגמה של המילון' : '🔒 נפתח אחרי מבחן שלב 1'}</span></div>
          ${free ? `<div class="flex"><select class="input" id="gm-flevel" style="width:auto">${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${l === fl ? 'selected' : ''}>${LEVELS[l].code} ${LEVELS[l].name}</option>`).join('')}</select><button class="btn" id="gm-free">▶ 10 משפטים</button></div>` : ''}
        </div>
      </div>
      ${Gram.stages().map(st => {
        const sn = ns.filter(n => n.stage.id === st.id), open = Gram.unlocked(sn[0].id);
        return `<div class="card mt gm-stage ${open ? '' : 'locked'}">
          <div class="gm-stage-head"><span class="badge lvl" style="background:${Gram.stageColor(st.id)}">${st.code}</span><h3>שלב ${st.id} · ${esc(st.name)}</h3><span class="small muted grow">${esc(st.desc)}</span><span class="small muted" dir="ltr">${sn.filter(n => Gram.passed(n.id)).length}/${sn.length}</span></div>
          <div class="gm-nodes">${sn.map(nodeBtn).join('')}</div></div>`;
      }).join('')}
    </div>`;
    $$('[data-gnode]', el).forEach(b => b.onclick = () => App.navigate('grammar', { node: b.dataset.gnode }));
    const rv = $('#gm-review', el); if (rv) rv.onclick = () => Gram.startReview();
    const fr = $('#gm-free', el); if (fr) fr.onclick = () => Gram.startFree(+$('#gm-flevel', el).value);
  },

  /** מסך ההסבר של שיעור */
  lesson(el, n) {
    const u = n.unit, r = Gram.rec(n.id);
    const roles = new Set(); u.examples.forEach(([s]) => { for (const m of s.matchAll(/\{([a-z]):/g)) roles.add(m[1]); });
    el.innerHTML = `<div class="view gl">
      <button class="btn ghost sm" data-nav="grammar">→ למפת הקורס</button>
      <div class="page-head mt"><div><div class="small muted">שלב ${n.stage.id} · ${esc(n.stage.name)} · שיעור ${n.num} מתוך ${Gram.units().length}</div>
        <h1>${esc(u.title)}</h1><p>${gText(u.sub)}</p></div>
        ${r ? `<div class="gm-stars big" title="התוצאה הכי טובה: ${r.best}%">${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</div>` : ''}</div>
      <div class="card">
        <div class="gl-intro">${gRich(u.intro)}</div>
        <div class="gl-formula" dir="ltr">${u.formula.split(/\s+·\s+/).map(row => `<div class="row-f">${gMark(row)}</div>`).join('')}</div>
        <div class="small muted center">סדר המילים באנגלית: משמאל לימין →</div>
      </div>
      <div class="grid c2 mt">
        <div class="card"><h3>⚠️ שונה מעברית</h3>
          ${u.diff.map(([bad, good, note]) => `<div class="gl-drow"><div><span class="gl-bad" dir="ltr">${esc(bad)}</span></div><div>✅ <span class="gl-good" dir="ltr">${esc(good)}</span> ${smallSpeak(good)}</div>${note ? `<div class="small muted">${gText(note)}</div>` : ''}</div>`).join('')}
        </div>
        <div class="card"><h3>📌 הכללים</h3><ul class="gl-tips">${u.tips.map(t => `<li>${gRich(t)}</li>`).join('')}</ul></div>
      </div>
      <div class="card mt"><h3>💬 דוגמאות</h3>
        ${u.examples.map(([en, he]) => `<div class="gl-ex"><div><div class="en" dir="ltr">${gMark(en)}</div><div class="small muted">${esc(he)}</div></div>${smallSpeak(gPlain(en))}</div>`).join('')}
        ${roles.size ? `<div class="gl-legend">${[...roles].map(k => `<span><span class="gr gr-${k}">■</span> ${G_ROLES[k]}</span>`).join('')}</div>` : ''}
      </div>
      <div class="card mt flex between wrap gl-go">
        <div><b>תרגול: 10 תרגילים</b><div class="small muted">${r && r.passed ? `עברת ✓ · הכי טוב: ${r.best}%. אפשר לתרגל שוב ולשפר כוכבים.` : `צריך ${Gram.PASS}% כדי לפתוח את ${Gram.after(n.id) ? esc(Gram.nodeTitle(Gram.after(n.id))) : 'הסוף'}.${r ? ` הכי טוב עד עכשיו: ${r.best}%.` : ''}`}</div></div>
        <button class="btn primary lg" id="gl-start">▶ לתרגול</button>
      </div>
    </div>`;
    el.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); TTS.speak(b.dataset.say); });
    $('#gl-start', el).onclick = () => Gram.start(n.id);
  },

  /** מסך לפני מבחן שלב */
  test(el, n) {
    const r = Gram.rec(n.id), nx = Gram.after(n.id);
    el.innerHTML = `<div class="view onboard card pad-lg">
      <div class="emoji">🏁</div><h1>מבחן סיכום — שלב ${n.stage.id}</h1>
      <p><b>${esc(n.stage.name)}</b>: ${n.units.map(u => esc(u.title)).join(' · ')}</p>
      <p>15 שאלות מעורבות מכל השיעורים של השלב. צריך ${Gram.PASS}% כדי ${nx ? `לפתוח את <b>שלב ${nx.stage.id}</b>` : 'לסיים את הקורס'}.</p>
      ${r ? `<p class="muted">הכי טוב עד עכשיו: ${r.best}%${r.passed ? ' · עברת ✓' : ''}</p>` : ''}
      <div class="flex wrap" style="justify-content:center"><button class="btn primary lg" id="gt-start">▶ להתחיל את המבחן</button><button class="btn lg" data-nav="grammar">למפת הקורס</button></div>
    </div>`;
    $('#gt-start', el).onclick = () => Gram.start(n.id);
  },
};
