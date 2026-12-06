'use strict';
/* ============================================================
   🎧 מבחן על שיחה: שומעים משפט, רואים אותו באנגלית, וכותבים תרגום לעברית.
   הבדיקה משווה לתרגום של השיחה ולפירוק מילה-מילה שלה (כך שגם מילה נרדפת
   שמופיעה בפירוק נחשבת), ובודקת שלא התהפכה השלילה.
   התוצאה: רמת בקיאות 1–5 שמוצגת על השיחה בספרייה.
   ============================================================ */

/* ---------- רמות סלחנות (הגדרות) ---------- */
const LB_STRICT = {
  5: { name: 'מחמיר מאוד', ok: 0.80, desc: 'כמעט כל המילים החשובות צריכות להופיע' },
  4: { name: 'מחמיר', ok: 0.70, desc: 'מותר לפספס מילה אחת קטנה' },
  3: { name: 'בינוני', ok: 0.60, desc: 'העיקר המשמעות, גם אם חסרים פרטים' },
  2: { name: 'סלחני', ok: 0.50, desc: 'מספיק שהבנת את רוב המשפט' },
  1: { name: 'סלחני מאוד', ok: 0.40, desc: 'מספיק שהבנת את הרעיון' },
};
const LB_MASTERY = [
  null,
  { name: 'מתחיל', min: 0 },
  { name: 'בסיסי', min: 40 },
  { name: 'טוב', min: 60 },
  { name: 'טוב מאוד', min: 75 },
  { name: 'שולט', min: 90 },
];
function lbMasteryOf(pct) { for (let l = 5; l >= 1; l--) if (pct >= LB_MASTERY[l].min) return l; return 1; }
function lbStrict() { const s = Store.state.settings.lbStrict; return s === 'manual' ? 'manual' : (LB_STRICT[s] ? +s : 5); }
/** אפשרויות לתיבת הבחירה (בהגדרות ובמסך הפתיחה של המבחן) */
function lbStrictOptions(cur) {
  return [5, 4, 3, 2, 1].map(l => `<option value="${l}" ${cur === l ? 'selected' : ''}>${l} · ${LB_STRICT[l].name}${l === 5 ? ' (ברירת מחדל)' : ''} — ${LB_STRICT[l].desc}</option>`).join('')
    + `<option value="manual" ${cur === 'manual' ? 'selected' : ''}>✋ בדיקה ידנית — אני מסמן בעצמי כמה צדקתי</option>`;
}

/* ---------- השוואת עברית ---------- */
const LBH_FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
// מילים שלא נושאות את המשמעות (כינויים, מיליות). השלילה נבדקת בנפרד.
const LBH_STOP = new Set(['את', 'אתה', 'אני', 'הוא', 'היא', 'אנחנו', 'אתם', 'אתן', 'הם', 'הן', 'של', 'זה', 'זאת', 'זו', 'הזה', 'הזאת', 'הזו', 'על', 'עם', 'גם', 'כי', 'או', 'אם', 'אז', 'רק', 'כבר', 'עוד', 'פה', 'כאן', 'יש', 'היה', 'היתה', 'הייתה', 'אותו', 'אותה', 'אותי', 'אותך', 'אותנו', 'אותם', 'לי', 'לך', 'לו', 'לה', 'לנו', 'להם', 'לכם', 'מה', 'ש', 'ה', 'ו', 'ב', 'ל', 'מ', 'כ']
  .map(w => w.replace(/[ךםןףץ]/g, c => LBH_FINAL[c])));
const LBH_NEG = /(^|\s)(לא|אל|אין|אינ\S*|בלי|אף|מעולם|שום|ללא)(?=\s|$)/;
function lbhNorm(s) {
  return String(s || '').replace(/[֑-ׇ]/g, '').replace(/[ךםןףץ]/g, c => LBH_FINAL[c])
    .toLowerCase().replace(/[^a-z0-9א-ת\s]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function lbhTokens(s) { return lbhNorm(s).split(' ').filter(Boolean); }
/** צורות אפשריות של מילה בלי אותיות שימוש בהתחלה: "וכשהלכתי" → כשהלכתי, שהלכתי, הלכתי */
function lbhForms(t) {
  const out = [t];
  let w = t;
  for (let k = 0; k < 3 && w.length > 2 && 'ושהבכלמ'.includes(w[0]); k++) { w = w.slice(1); out.push(w); }
  return out;
}
function lbhLev1(a, b) {          // מרחק עריכה ≤ 1
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, d = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++d > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return d + (a.length - i) + (b.length - j) <= 1;
}
/** שתי מילים "אותה מילה": אחרי הורדת אותיות שימוש, זהות / נבדלות בסיומת קצרה / בשגיאת הקלדה אחת */
function lbhSame(a, b) {
  for (const x of lbhForms(a)) for (const y of lbhForms(b)) {
    if (x === y) return true;
    const [s, l] = x.length <= y.length ? [x, y] : [y, x];
    if (s.length >= 3 && l.startsWith(s) && l.length - s.length <= 2) return true;      // עדכון / עדכונים
    if (s.length >= 4 && lbhLev1(s, l)) return true;                                     // שגיאת הקלדה
  }
  return false;
}
function lbhContent(tokens) { return tokens.filter(t => !LBH_STOP.has(t) && !lbhForms(t).some(f => LBH_STOP.has(f) && f.length === t.length)); }
/** המשמעויות של חלק בפירוק: "חשבתי/שיערתי" · "תגרום (לגרום ל)" · "(be — בעברית לא נאמר)" → מתעלמים */
function lbhMeanings(m) {
  const s = String(m || '');
  if (!s || s === '-' || /—|בעברית לא/.test(s)) return [];
  return s.split(/[\/,;()]|\sאו\s/).map(x => lbhContent(lbhTokens(x))).filter(x => x.length);
}
const LBH_ROLES = new Set(['n', 'v', 'adj', 'adv', 'num', 'q', 'phr', 'name']);

/**
 * ציון תרגום: 0–1, ופירוט מה פוספס.
 * משמעות = הכיסוי הטוב מבין: מילות התרגום של השיחה / החלקים החשובים בפירוק.
 * דיוק = כמה מהמילים שכתבת "מוסברות" ע"י התרגום או הפירוק (נגד ניחושים ארוכים).
 */
function lbhScore(user, line) {
  const u = lbhContent(lbhTokens(user));
  if (!u.length) return { s: 0, miss: [], neg: false };
  const ref = lbhContent(lbhTokens(line.he));
  const hit = t => u.some(x => lbhSame(x, t));
  const allMean = (line.w || []).flatMap(c => lbhMeanings(c[1]).flat());
  // מילה בתרגום שלא מופיעה באף חלק של המשפט האנגלי = תוספת של המתרגם ("נראה כמו") — שוקלת חצי
  const wt = t => !allMean.length || allMean.some(k => lbhSame(t, k)) ? 1 : 0.5;
  const tot = ref.reduce((a, t) => a + wt(t), 0);
  const R = tot ? ref.reduce((a, t) => a + (hit(t) ? wt(t) : 0), 0) / tot : 0;
  const chunks = (line.w || []).filter(c => LBH_ROLES.has(c[2])).map(c => ({ en: c[0], he: c[1], alts: lbhMeanings(c[1]) })).filter(c => c.alts.length);
  const covered = c => c.alts.some(a => a.filter(hit).length >= Math.ceil(a.length / 2));
  const cov = chunks.filter(covered);
  const C = chunks.length ? cov.length / chunks.length : 0;
  const known = ref.concat(allMean);
  const P = u.filter(x => known.some(k => lbhSame(x, k))).length / u.length;
  let s = Math.max(R, C) * (0.8 + 0.2 * P);
  const neg = LBH_NEG.test(lbhNorm(user)) !== LBH_NEG.test(lbhNorm(line.he));
  if (neg) s *= 0.5;                                       // "הלכתי" מול "לא הלכתי" — משמעות הפוכה
  const miss = chunks.filter(c => !covered(c)).map(c => [c.en, c.he]);
  return { s: Math.max(0, Math.min(1, s)), miss, neg };
}

/* ---------- מקלדת באנגלית בשדה שצריך עברית (vkho → שלום) ---------- */
const EN_KEYS = Object.fromEntries(Object.entries(HE_KEYS).map(([he, en]) => [en, he]));
function enLayoutToHe(s) { return String(s || '').split('').map(c => EN_KEYS[c.toLowerCase()] ?? c).join(''); }

/* ---------- הצעת מבחן (בסוף שיחה / מכפתור) ---------- */
function lbOfferTest(c, { after = false } = {}) {
  const cur = lbStrict(), t = Store.state.library.tests[c.id];
  const m = Modal.open(`<div class="modal-head"><h2>${after ? '🏁 סיימת את השיחה! כמה אתה יודע אותה?' : '📝 כמה אתה יודע את השיחה?'}</h2><button class="btn icon ghost" data-x>✕</button></div>
    ${t ? `<div class="tip">עד עכשיו: <b>${t.lvl}/5 · ${LB_MASTERY[t.lvl].name}</b> ${t.self ? '(דירוג ידני)' : `(מבחן: ${t.pct}%${t.best > t.pct ? ` · הכי טוב: ${t.best}%` : ''})`}</div>` : ''}
    <div class="lbo-sec"><h3>✋ דירוג ידני — בלי מבחן</h3>
      <div class="small muted">תבחר בעצמך כמה טוב אתה מכיר את השיחה. הדירוג יופיע עליה בספרייה.</div>
      <div class="lbo-rate">${[1, 2, 3, 4, 5].map(l => `<button class="btn ${t && t.lvl === l ? 'primary' : ''}" data-rate="${l}">${lbDots(l)}<span>${l} · ${LB_MASTERY[l].name}</span></button>`).join('')}</div></div>
    <div class="lbo-sec"><h3>📝 מבחן</h3>
    <p class="small">תשמע משפט מהשיחה ותראה אותו באנגלית — ותכתוב מה הוא אומר בעברית. בסוף תקבל רמת בקיאות 1–5 לפי התוצאה.</p>
    <div class="field mt"><label>אורך המבחן</label><div class="chips">
      <button class="chip" data-n="5">קצר · 5 משפטים</button><button class="chip active" data-n="10">רגיל · 10</button><button class="chip" data-n="0">כל השיחה</button></div></div>
    <div class="field"><label>בדיקת התרגום</label><select class="input" id="lt-strict">${lbStrictOptions(cur)}</select>
      <div class="hint">אפשר לשנות גם בהגדרות. בכל משפט אפשר לסמן "התרגום שלי נכון" אם הבדיקה לא הכירה מילה נרדפת.</div></div>
    <div class="flex wrap mt" style="justify-content:flex-end"><button class="btn" data-x>${after ? 'לא עכשיו' : 'ביטול'}</button><button class="btn primary lg" id="lt-go">▶ להתחיל מבחן</button></div></div>`);
  let n = 10;
  $$('[data-rate]', m).forEach(b => b.onclick = () => {
    const lvl = +b.dataset.rate, old = Store.state.library.tests[c.id];
    Store.state.library.tests[c.id] = { lvl, self: true, at: Date.now(), best: old ? old.best || 0 : 0, tries: old ? old.tries || 0 : 0 };
    Store.save(); Modal.close();
    toast(`נשמר: ${lvl}/5 · ${LB_MASTERY[lvl].name}`, 'success');
    if (Views.library._player instanceof LbPlayer) Views.library._player.render();
  });
  $$('[data-n]', m).forEach(b => b.onclick = () => { n = +b.dataset.n; $$('[data-n]', m).forEach(x => x.classList.toggle('active', x === b)); });
  $$('[data-x]', m).forEach(b => b.onclick = () => Modal.close());
  $('#lt-go', m).onclick = () => {
    const v = $('#lt-strict', m).value;
    Store.state.settings.lbStrict = v === 'manual' ? 'manual' : +v; Store.save();
    Modal.close();
    if (Views.library._player && Views.library._player.stop) Views.library._player.stop();
    const T = Views.library._player = new LbTest(c, $('#main'), n);
    T.render();
  };
}

/* ---------- המבחן ---------- */
class LbTest {
  constructor(c, el, n) {
    this.c = c; this.el = el; this.mode = lbStrict();
    const cand = c.lines.map((l, i) => i).filter(i => c.lines[i].en.split(/\s+/).length >= 4 && c.lines[i].he);
    const pool = cand.length >= 5 ? cand : c.lines.map((l, i) => i);
    const want = !n || n >= pool.length ? pool.length : n;
    // פרוסים לאורך כל השיחה, ולא רק מההתחלה
    this.items = Array.from({ length: want }, (_, k) => pool[Math.floor((k + 0.5) * pool.length / want)]);
    this.k = 0; this.res = []; this.answered = false; this.voices = lbVoices(c.speakers);
    this.speed = Store.state.library.speed || 0.9;
  }
  line() { return this.c.lines[this.items[this.k]]; }
  stop() { TTS.stop(); }
  say(rate) { const l = this.line(), v = this.voices[l.s] || {}; TTS.speak(l.en, { rate: rate || this.speed, voiceName: v.voiceName, pitch: v.pitch }); }
  modeName() { return this.mode === 'manual' ? '✋ בדיקה ידנית' : `סלחנות ${this.mode}/5 · ${LB_STRICT[this.mode].name}`; }
  render() {
    const l = this.line(), sp = this.c.speakers[l.s] || { name: '' };
    this.answered = false;
    this.el.innerHTML = `<div class="view lbt">
      <div class="session-head">
        <button class="btn icon ghost" id="lt-exit" title="יציאה (Esc)">✕</button>
        <div class="progress"><i style="width:${Math.round(100 * this.k / this.items.length)}%"></i></div>
        <span class="cnt">${this.k + 1} / ${this.items.length}</span>
      </div>
      <div class="card pad-lg lbt-card">
        <div class="flex between wrap small muted"><span>📝 <span class="en" dir="ltr">${esc(this.c.title)}</span></span><span>${this.modeName()}</span></div>
        <div class="lbt-who small muted mt">🗣️ <span dir="ltr">${esc(sp.name)}</span></div>
        <div class="lbt-en en" dir="ltr">${esc(l.en)}</div>
        <div class="flex" style="justify-content:center"><button class="btn" id="lt-say">🔊 שוב</button><button class="btn" id="lt-slow">🐢 לאט</button></div>
        <textarea class="input lbt-in" id="lt-in" dir="rtl" rows="2" placeholder="מה המשפט אומר? כתבו בעברית…"></textarea>
        <div id="lt-warn"></div>
        <div class="tools"><button class="btn" id="lt-skip">לא יודע/ת</button><button class="btn primary" id="lt-check">בדיקה <span class="kbd">Enter</span></button></div>
        <div id="lt-fb"></div>
      </div></div>`;
    const inp = $('#lt-in', this.el);
    $('#lt-exit', this.el).onclick = () => this.exit();
    $('#lt-say', this.el).onclick = () => this.say();
    $('#lt-slow', this.el).onclick = () => this.say(0.6);
    $('#lt-check', this.el).onclick = () => this.check();
    $('#lt-skip', this.el).onclick = () => { inp.value = ''; this.check(true); };
    inp.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (this.answered) this.next(); else this.check(); } };
    inp.oninput = () => this.layoutWarn(inp);
    inp.focus();
    window.scrollTo({ top: 0 });
    setTimeout(() => { if (Views.library._player === this && !this.answered) this.say(); }, 250);
  }
  /** הוקלד באנגלית (המקלדת לא הוחלפה) — מציעים להמיר לעברית */
  layoutWarn(inp) {
    const box = $('#lt-warn', this.el), v = inp.value;
    if (!/[a-z]{3}/i.test(v) || HE_RE.test(v)) { box.innerHTML = ''; return false; }
    const conv = enLayoutToHe(v);
    box.innerHTML = `<div class="he-warn">⌨️ המקלדת באנגלית — צריך לכתוב בעברית (<span class="kbd">Alt</span>+<span class="kbd">Shift</span>). <button type="button" class="btn sm">להשתמש ב: ${esc(conv)}</button></div>`;
    box.querySelector('button').onclick = () => { inp.value = conv; box.innerHTML = ''; inp.focus(); };
    return true;
  }
  check(skip = false) {
    if (this.answered) return;
    const inp = $('#lt-in', this.el), v = inp.value.trim(), l = this.line();
    if (!skip && !v) { inp.focus(); return; }
    if (!skip && this.layoutWarn(inp)) return;
    this.answered = true; inp.disabled = true;
    $$('#lt-check, #lt-skip', this.el).forEach(b => b.remove());
    const r = { i: this.items[this.k], user: v, s: 0, pts: 0 };
    this.res.push(r);
    const fb = $('#lt-fb', this.el);
    const refHtml = `<div class="lbt-ref"><div class="small muted">התרגום בשיחה</div><div>${esc(l.he)}</div></div>`;
    const bd = l.w ? `<details class="mt"><summary class="small">🔎 פירוק המשפט</summary>${LbPlayer.prototype.wHtml(l.w)}</details>` : '';
    if (skip || this.mode !== 'manual') {
      const sc = skip ? { s: 0, miss: [], neg: false } : lbhScore(v, l), thr = this.mode === 'manual' ? 0.8 : LB_STRICT[this.mode].ok;
      r.s = sc.s; r.pts = sc.s >= thr ? 1 : sc.s >= thr - 0.15 ? 0.5 : 0;
      if (skip) r.self = true;
      const verdict = r.pts === 1 ? '✅ נכון!' : r.pts ? '🟡 חלקית' : skip ? '⏭ דילגת' : '❌ לא מספיק';
      fb.innerHTML = `<div class="fb-box ${r.pts === 1 ? 'ok' : r.pts ? 'mid' : 'bad'}">
          <div class="flex between"><div class="t">${verdict}</div>${skip ? '' : `<span class="small muted">התאמה ${Math.round(sc.s * 100)}%</span>`}</div>
          ${refHtml}
          ${sc.neg ? '<div class="small mt">⚠️ שימו לב לשלילה (לא / אל / אין) — היא הופכת את המשמעות.</div>' : ''}
          ${sc.miss.length && r.pts < 1 ? `<div class="small mt">לא מצאתי בתרגום שלך: ${sc.miss.slice(0, 5).map(([en, he]) => `<span class="lbt-miss"><b class="en" dir="ltr">${esc(en)}</b> = ${esc(he)}</span>`).join(' ')}</div>` : ''}
          ${bd}
        </div>
        <div class="flex wrap mt">${r.pts < 1 && !skip ? '<button class="btn" id="lt-over" title="הבדיקה האוטומטית לא מכירה כל מילה נרדפת">✅ התרגום שלי נכון</button>' : ''}<button class="btn primary lg grow" id="lt-next">המשך <span class="kbd">Enter</span></button></div>`;
      const ov = $('#lt-over', fb);
      if (ov) ov.onclick = () => { r.pts = 1; r.over = true; ov.remove(); $('.fb-box .t', fb).textContent = '✅ סומן כנכון'; $('.fb-box', fb).className = 'fb-box ok'; $('#lt-next', fb).focus(); };
      $('#lt-next', fb).onclick = () => this.next();
      Sfx.play(r.pts === 1 ? 'correct' : r.pts ? 'click' : 'wrong');
      $('#lt-next', fb).focus();
    } else {
      // ידני: מראים את התרגום, ואתה מסמן בעצמך כמה צדקת
      fb.innerHTML = `<div class="fb-box">${refHtml}${bd}</div>
        <div class="center mt"><b>כמה צדקת?</b></div>
        <div class="options lbt-self"><button class="opt" data-p="1"><span class="k">1</span>✅ נכון</button><button class="opt" data-p="0.5"><span class="k">2</span>🟡 חלקית</button><button class="opt" data-p="0"><span class="k">3</span>❌ לא</button></div>`;
      $$('[data-p]', fb).forEach(b => b.onclick = () => { r.pts = +b.dataset.p; r.self = true; Sfx.play(r.pts === 1 ? 'correct' : r.pts ? 'click' : 'wrong'); this.next(); });
    }
  }
  next() {
    const r = this.res[this.k];
    if (!r || (this.mode === 'manual' && !r.self)) return;   // בבדיקה ידנית צריך לסמן קודם
    XP.add(r.pts === 1 ? 4 : r.pts ? 2 : 0);
    this.k++;
    if (this.k >= this.items.length) return this.finish();
    this.render();
  }
  key(e) {
    if (Modal.isOpen()) return false;
    if (e.key === 'Escape') { e.preventDefault(); this.exit(); return true; }
    if (e.target.matches('textarea,input,select')) return false;
    if (this.answered && e.key === 'Enter') { e.preventDefault(); this.next(); return true; }
    if (this.answered && this.mode === 'manual' && /^[1-3]$/.test(e.key)) { const b = $$('[data-p]', this.el)[+e.key - 1]; if (b) b.click(); return true; }
    return false;
  }
  async exit() {
    if (this.done) return;
    if (this.res.length && !(await Modal.confirm('לצאת מהמבחן?', 'התוצאה לא תישמר.', { okText: 'יציאה', danger: true }))) return;
    this.done = true; this.stop(); App.navigate('library', { id: this.c.id });
  }
  finish() {
    this.done = true; this.stop();
    const n = this.items.length, sum = this.res.reduce((a, r) => a + r.pts, 0);
    const pct = Math.round(100 * sum / n), lvl = lbMasteryOf(pct);
    const st = Store.state.library, old = st.tests[this.c.id];
    st.tests[this.c.id] = { lvl, pct, best: Math.max(pct, (old && old.best) || 0), at: Date.now(), n, tries: ((old && old.tries) || 0) + 1, mode: this.mode };
    XP.add(10); Store.save(); Achievements.check();
    Sfx.play('done'); if (lvl >= 5) confetti();
    this.el.innerHTML = `<div class="view lbt"><div class="card pad-lg summary">
        <div class="big">${['', '🌱', '📗', '👍', '🌟', '👑'][lvl]}</div>
        <div class="grade">רמת בקיאות ${lvl}/5 · ${LB_MASTERY[lvl].name}</div>
        <div class="lbt-dots">${lbDots(lvl)}</div>
        <p class="muted en" dir="ltr">${esc(this.c.title)}</p>
        <div class="stats">
          <div class="stat"><div class="v">${pct}%</div><div class="l">ציון</div></div>
          <div class="stat"><div class="v">${this.res.filter(r => r.pts === 1).length}/${n}</div><div class="l">משפטים נכונים</div></div>
          <div class="stat"><div class="v">${old ? `${old.lvl} ← ${lvl}` : '—'}</div><div class="l">לעומת הפעם הקודמת</div></div>
        </div>
        <div class="small muted">${this.modeName()} · הרמה מוצגת על השיחה בספרייה</div>
        <div class="flex wrap" style="justify-content:center;margin-top:1rem">
          <button class="btn primary lg" id="lt-listen">🎧 לשמוע שוב</button>
          <button class="btn lg" id="lt-again">🔄 מבחן נוסף</button>
          <button class="btn lg" data-nav="library">📁 לספרייה</button>
        </div></div>
      <div class="card mt"><h3>המשפטים</h3>${this.res.map(r => { const l = this.c.lines[r.i]; return `<div class="lbt-row ${r.pts === 1 ? 'ok' : r.pts ? 'mid' : 'bad'}">
          <span class="lbt-mark">${r.pts === 1 ? '✅' : r.pts ? '🟡' : '❌'}</span>
          <div class="grow"><div class="en" dir="ltr">${esc(l.en)}</div><div class="small">${esc(l.he)}</div>${r.user ? `<div class="small muted">כתבת: ${esc(r.user)}</div>` : ''}</div>${smallSpeak(l.en)}</div>`; }).join('')}</div></div>`;
    this.el.querySelectorAll('[data-say]').forEach(b => b.onclick = () => TTS.speak(b.dataset.say, { rate: this.speed }));
    $('#lt-listen', this.el).onclick = () => App.navigate('library', { id: this.c.id });
    $('#lt-again', this.el).onclick = () => lbOfferTest(this.c);
    window.scrollTo({ top: 0 });
  }
}
/** חמש נקודות של רמת הבקיאות */
function lbDots(lvl) { return `<span class="lb-dots l${lvl}" title="רמת בקיאות ${lvl}/5 · ${LB_MASTERY[lvl].name}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= lvl ? 'on' : ''}"></i>`).join('')}</span>`; }
