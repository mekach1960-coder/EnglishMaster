'use strict';
/* ============================================================
   NY English Master — ליבה: קבועים, כלים, אחסון, מילים, SRS, הקראה, צלילים, הישגים
   ============================================================ */
const DAY = 86400000;
const MIN = 60000;

const LEVELS = {
  1: { code: 'A1', name: 'מתחילים', color: '#22c55e', desc: 'המילים הבסיסיות ביותר לשיחה יומיומית' },
  2: { code: 'A2', name: 'בסיסי', color: '#3b82f6', desc: 'הרחבת אוצר המילים לצרכים יומיומיים' },
  3: { code: 'B1', name: 'בינוני', color: '#8b5cf6', desc: 'שיחה שוטפת, עבודה, לימודים ונסיעות' },
  4: { code: 'B2', name: 'מתקדם', color: '#f59e0b', desc: 'טקסטים מורכבים, חדשות ודיונים' },
  5: { code: 'C1', name: 'גבוה', color: '#ef4444', desc: 'אנגלית אקדמית ומקצועית עשירה' },
};
const CATS = {
  basics: 'מילים בסיסיות', people: 'אנשים ומשפחה', body: 'גוף ובריאות', food: 'אוכל ושתייה',
  home: 'בית וחפצים', clothes: 'ביגוד ואופנה', city: 'עיר ומקומות', travel: 'נסיעות ותחבורה',
  nature: 'טבע ומזג אוויר', animals: 'בעלי חיים', time: 'זמן ומספרים', school: 'לימודים וחינוך',
  work: 'עבודה ועסקים', money: 'כסף וקניות', tech: 'טכנולוגיה ומדע', sports: 'ספורט ופנאי',
  feelings: 'רגשות ואופי', communication: 'תקשורת ושפה', society: 'חברה ופוליטיקה', law: 'חוק ופשע',
  arts: 'אמנות ותרבות', actions: 'פעולות יומיומיות', describe: 'תיאורים ותכונות', abstract: 'מושגים מופשטים',
};
const CAT_ICONS = {
  basics: '🔤', people: '👨‍👩‍👧', body: '🩺', food: '🍎', home: '🏠', clothes: '👕', city: '🏙️', travel: '✈️',
  nature: '🌳', animals: '🐾', time: '⏰', school: '🎓', work: '💼', money: '💰', tech: '💻', sports: '⚽',
  feelings: '💛', communication: '💬', society: '🏛️', law: '⚖️', arts: '🎨', actions: '🏃', describe: '✨', abstract: '💡',
};
const POS = {
  n: 'שם עצם', v: 'פועל', adj: 'שם תואר', adv: 'תואר הפועל', prep: 'מילת יחס', pron: 'כינוי',
  conj: 'מילת קישור', det: 'מילת קביעה', num: 'מספר', interj: 'קריאה', phr: 'ביטוי', modal: 'פועל עזר',
};
const STATUS = {
  new: { he: 'חדש', color: '#94a3b8' },
  learning: { he: 'בלמידה', color: '#f59e0b' },
  review: { he: 'בחזרה', color: '#3b82f6' },
  mastered: { he: 'נשלט', color: '#22c55e' },
  known: { he: 'ידוע', color: '#10b981' },
};

/* ---------- Utilities ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function sample(a, n) { return shuffle(a).slice(0, n); }
function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function pad2(n) { return String(n).padStart(2, '0'); }
function dayKey(d = new Date()) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function daysAgoKey(n) { const d = new Date(); d.setDate(d.getDate() - n); return dayKey(d); }
function keyToDate(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function normalize(s) { return String(s || '').trim().toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' '); }
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function levenshtein(a, b) {
  if (a === b) return 0; if (!a.length) return b.length; if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function plural(n, one, many) { return n === 1 ? one : many; }
function fmtDue(ts) {
  if (!ts) return '—';
  const now = Date.now();
  const diffDays = Math.round((keyToDate(dayKey(new Date(ts))) - keyToDate(dayKey())) / DAY);
  if (ts <= now) return 'עכשיו';
  if (diffDays <= 0) { const m = Math.max(1, Math.round((ts - now) / MIN)); return m < 60 ? `בעוד ${m} דק'` : 'היום'; }
  if (diffDays === 1) return 'מחר';
  if (diffDays < 30) return `בעוד ${diffDays} ימים`;
  if (diffDays < 365) return `בעוד ${Math.round(diffDays / 30)} חודשים`;
  return `בעוד ${(diffDays / 365).toFixed(1)} שנים`;
}
function fmtInterval(days) {
  if (days < 1) return '10 דק\'';
  if (days === 1) return 'יום';
  if (days < 30) return `${days} ימים`;
  if (days < 365) return `${Math.round(days / 30)} חוד'`;
  return `${(days / 365).toFixed(1)} שנים`;
}
function fmtTime(sec) { const m = Math.floor(sec / 60), s = sec % 60; return m ? `${m}:${pad2(s)}` : `${s} שנ'`; }
function highlightWord(sentence, word) {
  if (!sentence) return '';
  const re = new RegExp(`\\b(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\w*)`, 'i');
  return esc(sentence).replace(re, '<mark>$1</mark>');
}
function wordFormIn(sentence, word) {
  // returns exact form of word (as it appears) if sentence contains it as whole word (or with simple suffix)
  const re = new RegExp(`\\b(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'i');
  const m = sentence.match(re);
  return m ? m[1] : null;
}
/* ---------- מקלדת בעברית בשדה שצריך להיות באנגלית ----------
   במקום לסמן טעות — מתעלמים, מבקשים להחליף שפה, ומציעים את מה שהתכוונתם להקליד
   לפי מיקום המקשים (ישךךם → hallo). */
const HE_RE = /[֐-׿]/;
const HE_KEYS = { 'ש': 'a', 'נ': 'b', 'ב': 'c', 'ג': 'd', 'ק': 'e', 'כ': 'f', 'ע': 'g', 'י': 'h', 'ן': 'i', 'ח': 'j', 'ל': 'k', 'ך': 'l', 'צ': 'm', 'מ': 'n', 'ם': 'o', 'פ': 'p', '/': 'q', 'ר': 'r', 'ד': 's', 'א': 't', 'ו': 'u', 'ה': 'v', "'": 'w', 'ס': 'x', 'ט': 'y', 'ז': 'z', 'ת': ',', 'ץ': '.', 'ף': ';', ',': "'" };
function heLayoutToEn(s) { return String(s || '').split('').map(c => HE_KEYS[c] ?? c).join(''); }
/** מחזיר true אם בשדה יש עברית (ואז מציג הודעה ולא בודקים את התשובה) */
function guardHebrew(inp) {
  const box = inp.parentNode && inp.parentNode.querySelector('.he-warn');
  if (!HE_RE.test(inp.value)) { if (box) box.remove(); return false; }
  const conv = heLayoutToEn(inp.value);
  const el = box || document.createElement('div');
  el.className = 'he-warn';
  el.innerHTML = `⌨️ המקלדת בעברית — צריך לכתוב באנגלית. החליפו שפה (<span class="kbd">Alt</span>+<span class="kbd">Shift</span>) והקלידו שוב.
    ${/[a-z]/i.test(conv) && !HE_RE.test(conv) ? `<button type="button" class="btn sm">להשתמש ב: <span class="en" dir="ltr">${esc(conv)}</span></button>` : ''}`;
  if (!box) inp.insertAdjacentElement('afterend', el);
  const b = el.querySelector('button');
  if (b) b.onclick = () => { inp.value = conv; el.remove(); inp.focus(); inp.dispatchEvent(new Event('input')); };
  inp.focus();
  return true;
}
/** הצגת ההודעה כבר בזמן ההקלדה, לא רק כשלוחצים "בדיקה" */
function watchHebrew(inp) { inp.addEventListener('input', () => guardHebrew(inp)); }

function downloadFile(name, content, type = 'application/json') {
  const blob = new Blob([content], { type });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- Toast / Modal / Confetti ---------- */
function toast(msg, type = '', ms = 2600) {
  const root = $('#toast'); const el = document.createElement('div');
  el.className = 'toast ' + type; el.innerHTML = msg; root.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 300); }, ms);
}
const Modal = {
  open(html, { wide = false, onClose = null } = {}) {
    this.close();
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-bg"><div class="modal ${wide ? 'wide' : ''}" role="dialog">${html}</div></div>`;
    root.querySelector('.modal-bg').addEventListener('click', e => { if (e.target.classList.contains('modal-bg')) this.close(); });
    this._onClose = onClose;
    return root.querySelector('.modal');
  },
  close() { const root = $('#modal-root'); if (root.innerHTML) { root.innerHTML = ''; if (this._onClose) { const f = this._onClose; this._onClose = null; f(); } } },
  isOpen() { return !!$('#modal-root').innerHTML; },
  confirm(title, text, { okText = 'אישור', danger = false } = {}) {
    return new Promise(res => {
      const m = this.open(`<div class="modal-head"><h2>${esc(title)}</h2></div><p>${text}</p>
        <div class="modal-actions"><button class="btn" data-x="0">ביטול</button><button class="btn ${danger ? 'danger' : 'primary'}" data-x="1">${esc(okText)}</button></div>`);
      $$('[data-x]', m).forEach(b => b.onclick = () => { this._onClose = null; this.close(); res(b.dataset.x === '1'); });
      this._onClose = () => res(false);
    });
  }
};
function confetti(n = 80) {
  const colors = ['#4f46e5', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw'; c.style.background = rnd(colors);
    c.style.animationDuration = (1.8 + Math.random() * 1.6) + 's'; c.style.animationDelay = Math.random() * .6 + 's';
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(c); setTimeout(() => c.remove(), 4000);
  }
}

/* ---------- Profiles ----------
   כל לומד מקבל מפתח אחסון משלו: englishmaster.v1:<id>.
   רשימת הפרופילים והפרופיל הפעיל נשמרים במפתח נפרד. */
const EM_KEY = 'englishmaster.v1';
const PROFILE_ICONS = ['🧑‍🎓', '👩‍🎓', '👨‍🎓', '🧒', '👦', '👧', '🧔', '👩', '👨', '🦊', '🐼', '🦁', '🐧', '🐨', '🌟', '🚀'];

const Profiles = {
  KEY: 'englishmaster.profiles',
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) { this.data = null; }
    if (!this.data || !Array.isArray(this.data.list) || !this.data.list.length) this.data = null;
    return this.data;
  },
  save() {
    try {
      const json = JSON.stringify(this.data);
      localStorage.setItem(this.KEY, json);
      localStorage.setItem(this.KEY + '.bak', json);   // עותק גיבוי לרשימה עצמה
    } catch (e) { toast('שגיאה בשמירת הפרופילים', 'error'); }
  },
  newId() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); },
  /** כל נתוני הפרופילים ששמורים בפועל, כולל כאלה שאינם ברשימה.
      פרופיל "ריק" (נוצר אוטומטית ומעולם לא נעשה בו שימוש) מסומן ככזה,
      כדי שלא יצוף כלומד פנטום. */
  scan() {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || k.indexOf(EM_KEY + ':') !== 0) continue;
      let s = null;
      try { s = JSON.parse(localStorage.getItem(k)); } catch (e) { continue; }
      if (!s || !s.settings || !s.progress) continue;
      const n = Object.keys(s.progress).length;
      const empty = n === 0 && !s.onboarded && !(s.xp > 0) && !(s.custom || []).length;
      out.push({
        id: k.slice(EM_KEY.length + 1),
        name: (s.settings.name || '').trim() || 'לומד/ת',
        icon: '🧑‍🎓', created: s.created || Date.now(), last: 0,
        words: n, xp: s.xp || 0, empty,
      });
    }
    out.sort((a, b) => b.words - a.words);
    return out;
  },
  /** שחזור הרשימה מהנתונים — רק פרופילים עם תוכן אמיתי */
  recover() {
    return this.scan().filter(p => !p.empty).map(p => ({ id: p.id, name: p.name, icon: p.icon, created: p.created, last: 0 }));
  },
  /** נתונים שקיימים בדיסק אך חסרים מהרשימה (ויש בהם תוכן) */
  orphans() {
    const known = new Set(this.list().map(p => p.id));
    return this.scan().filter(p => !p.empty && !known.has(p.id));
  },
  /** ניקוי שרידים: נתונים ריקים שאינם ברשימה.
      נקרא רק כשהרשימה תקינה — אחרת "לא ברשימה" חסר משמעות.
      פרופיל ריק שכן מופיע ברשימה הוא לומד שנוצר ועוד לא התחיל, ולא ייגע בו. */
  cleanStrays() {
    if (!this.data || !this.list().length) return 0;
    const known = new Set(this.list().map(p => p.id));
    let n = 0;
    for (const p of this.scan()) {
      if (!p.empty || known.has(p.id)) continue;
      try { localStorage.removeItem(EM_KEY + ':' + p.id); n++; } catch (e) { /* ignore */ }
    }
    return n;
  },
  /** אתחול + העברה חד-פעמית מהגרסה שהייתה עם פרופיל יחיד */
  init() {
    this.load();
    /* הרשימה אבדה — משחזרים לפני שיוצרים פרופיל חדש.
       הנתונים השמורים הם מקור האמת לגבי אילו פרופילים קיימים; עותק הגיבוי
       משמש רק להשלמת שם ואייקון, כי הוא עלול להיות ישן. */
    if (!this.data) {
      const rec = this.recover();
      if (rec.length) {
        let bak = null;
        try { bak = JSON.parse(localStorage.getItem(this.KEY + '.bak')); } catch (e) { bak = null; }
        const meta = bak && Array.isArray(bak.list) ? bak.list : [];
        for (const p of rec) {
          const old = meta.find(x => x && x.id === p.id);
          if (old) { if (old.name) p.name = old.name; if (old.icon) p.icon = old.icon; if (old.created) p.created = old.created; }
        }
        const active = bak && rec.some(p => p.id === bak.active) ? bak.active : rec[0].id;
        this.data = { active, list: rec };
        this.save();
        setTimeout(() => toast(`שוחזרה רשימת הפרופילים (${rec.length})`, 'success', 4000), 500);
      }
    }
    if (!this.data) {
      const id = this.newId();
      let name = '', legacy = null;
      try { legacy = localStorage.getItem(EM_KEY); } catch (e) { legacy = null; }
      if (legacy) {
        try { const s = JSON.parse(legacy); name = (s && s.settings && s.settings.name) || ''; } catch (e) { /* ignore */ }
        try {
          localStorage.setItem(EM_KEY + ':' + id, legacy);
          // מוחקים את המפתח הישן רק אחרי שווידאנו שההעתקה הצליחה
          if (localStorage.getItem(EM_KEY + ':' + id) === legacy) localStorage.removeItem(EM_KEY);
        } catch (e) { /* אם ההעתקה נכשלה — הנתונים הישנים נשארים במקומם */ }
      }
      this.data = { active: id, list: [{ id, name: name || 'הפרופיל שלי', icon: '🧑‍🎓', created: Date.now(), last: Date.now() }] };
      this.save();
    }
    if (!this.list().some(p => p.id === this.data.active)) this.data.active = this.list()[0].id;
    this.cleanStrays();
    return this.data;
  },
  list() { return this.data ? this.data.list : []; },
  activeId() { return this.data ? this.data.active : null; },
  active() { return this.list().find(p => p.id === this.activeId()) || null; },
  get(id) { return this.list().find(p => p.id === id) || null; },
  add(name, icon) {
    const id = this.newId();
    this.data.list.push({ id, name: name || 'לומד/ת חדש/ה', icon: icon || rnd(PROFILE_ICONS), created: Date.now(), last: 0 });
    this.save();
    return id;
  },
  update(id, fields) {
    const p = this.get(id); if (!p) return;
    Object.assign(p, fields); this.save();
    if (id === this.activeId() && fields.name != null) { Store.state.settings.name = fields.name; Store.save(); }
  },
  remove(id) {
    if (this.list().length <= 1) return false;
    this.data.list = this.list().filter(p => p.id !== id);
    try { localStorage.removeItem(EM_KEY + ':' + id); } catch (e) { /* ignore */ }
    if (this.data.active === id) this.data.active = this.list()[0].id;
    this.save();
    return true;
  },
  /** מעבר בין פרופילים — טעינה מחדש כדי שלא יישארו שאריות של הפרופיל הקודם */
  switchTo(id) {
    if (!this.get(id) || id === this.activeId()) return;
    Store.saveNow();                 // שמירת הפרופיל הנוכחי לפני המעבר
    Store.suspended = true;          // מונע שמירה של הנתונים הישנים אל תוך החדש
    this.data.active = id;
    const p = this.get(id); if (p) p.last = Date.now();
    this.save();
    location.reload();
  },
  /** נתוני תצוגה לכרטיס הפרופיל, בלי לטעון את הפרופיל עצמו */
  statsFor(id) {
    const out = { learned: 0, streak: 0, xp: 0, due: 0 };
    let s = null;
    try { s = JSON.parse(localStorage.getItem(EM_KEY + ':' + id)); } catch (e) { return out; }
    if (!s) return out;
    const now = Date.now();
    for (const p of Object.values(s.progress || {})) {
      if (p.s !== 'new') out.learned++;
      if (p.s !== 'new' && p.s !== 'known' && p.due <= now) out.due++;
    }
    out.xp = s.xp || 0;
    if (s.streak && (s.streak.last === dayKey() || s.streak.last === daysAgoKey(1))) out.streak = s.streak.current || 0;
    return out;
  },
};

/* ---------- Store ---------- */
const Store = {
  KEY: EM_KEY,
  suspended: false,
  key() { const id = Profiles.activeId(); return id ? EM_KEY + ':' + id : EM_KEY; },
  state: null,
  defaults() {
    return {
      v: 1,
      settings: {
        name: '', dailyNew: 10, dailyReview: 50, learnBatch: 8, practiceCount: 15,
        ttsRate: 0.9, ttsVoice: '', autoPlay: true, sounds: true, theme: 'auto', fontSize: 'md',
        showExHe: true, typoTolerance: true, reviewFront: 'en', reviewMode: 'flash', retryWrong: true, level: 1,
        speech: true, speechMode: 'local', speechStrict: 'normal', speechAttempts: 3,
        convoMode: 'auto', convoPause: 1.5, convoFix: true, convoModel: '',
        lbStrict: 5,   // סלחנות בבדיקת התרגום במבחני ההאזנה: 5 = הכי מחמיר, 'manual' = בדיקה ידנית
      },
      progress: {}, custom: [], history: {}, achievements: {}, xp: 0, created: Date.now(),
      streak: { current: 0, best: 0, last: null }, placement: null, onboarded: false, totals: { reviews: 0, sessions: 0, perfect: 0 },
      // בניית משפטים — התקדמות נפרדת לגמרי מאוצר המילים
      grammar: { done: {}, review: {}, free: { n: 0, c: 0, level: 0 } },
      // שיחה קולית — היסטוריית שיחות וסטטיסטיקה (נפרד מאוצר המילים)
      convo: { history: [], stats: { sessions: 0, turns: 0, words: 0, sec: 0 } },
      // האזנה — שיחות ששמעתי ואיפה עצרתי
      library: { heard: {}, pos: {}, tests: {}, speed: 0.9, mode: 'cont', showEn: true, showHe: true, showW: false },
      // דקדוק (📘) — נושאים, תור טעויות, אבחון ופעלים חריגים
      g2: { done: {}, review: {}, diag: null, verbs: {} },
    };
  },
  load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(this.key())); } catch (e) { s = null; }
    const saved = s || {};
    // חשוב: Object.assign מחליף את האובייקטים המקוננים בשלמותם, ולכן צריך
    // למזג כל אחד מהם מול עותק טרי של ברירות המחדל. בלי זה, הגדרה חדשה
    // שנוספה בגרסה חדשה תישאר undefined אצל מי שכבר יש לו נתונים שמורים.
    this.state = Object.assign(this.defaults(), saved);
    this.state.settings = Object.assign(this.defaults().settings, saved.settings || {});
    if (!['local', 'cloud', 'auto'].includes(this.state.settings.speechMode)) this.state.settings.speechMode = 'local';
    this.state.streak = Object.assign(this.defaults().streak, saved.streak || {});
    this.state.totals = Object.assign(this.defaults().totals, saved.totals || {});
    const g = saved.grammar || {};
    this.state.grammar = { done: g.done || {}, review: g.review || {}, free: Object.assign(this.defaults().grammar.free, g.free || {}) };
    const cv = saved.convo || {};
    this.state.convo = { history: Array.isArray(cv.history) ? cv.history : [], stats: Object.assign(this.defaults().convo.stats, cv.stats || {}) };
    const lb = saved.library || {};
    this.state.library = Object.assign(this.defaults().library, lb, { heard: lb.heard || {}, pos: lb.pos || {}, tests: lb.tests || {} });
    const g2 = saved.g2 || {};
    this.state.g2 = { done: g2.done || {}, review: g2.review || {}, diag: g2.diag || null, verbs: g2.verbs || {} };
    return this.state;
  },
  saveNow() {
    if (this.suspended) return;   // באמצע מעבר בין פרופילים
    try { localStorage.setItem(this.key(), JSON.stringify(this.state)); }
    catch (e) { toast('שגיאה בשמירה — ייתכן שאחסון הדפדפן מלא', 'error'); }
  },
  exportJSON() {
    const p = Profiles.active();
    const who = p && p.name ? '-' + p.name.replace(/[\\/:*?"<>|]/g, '') : '';
    downloadFile(`english-master-backup${who}-${dayKey()}.json`, JSON.stringify(this.state, null, 1));
  },
  importJSON(text) {
    const s = JSON.parse(text);
    if (!s || typeof s !== 'object' || !s.progress || !s.settings) throw new Error('bad');
    localStorage.setItem(this.key(), JSON.stringify(s)); this.load();
  },
  reset() { localStorage.removeItem(this.key()); this.load(); },
};
Store.save = debounce(() => Store.saveNow(), 250);
window.addEventListener('beforeunload', () => Store.saveNow());

/* ---------- Words ---------- */
const Words = {
  all: [], byId: new Map(), byLevel: {}, byCat: {},
  build() {
    this.all = []; this.byId = new Map(); this.byLevel = {}; this.byCat = {};
    let idx = 0;
    const add = (r, custom) => {
      if (!r || !r[0] || !r[2]) return;
      const id = normalize(r[0]) + '|' + (r[1] || 'n');
      if (this.byId.has(id)) return;
      const w = { id, idx: idx++, word: String(r[0]).trim(), pos: r[1] || 'n', he: r[2], exEn: r[3] || '', exHe: r[4] || '', level: clamp(+r[5] || 1, 1, 5), cat: CATS[r[6]] ? r[6] : 'basics', custom };
      this.all.push(w); this.byId.set(id, w);
      (this.byLevel[w.level] ||= []).push(w); (this.byCat[w.cat] ||= []).push(w);
    };
    (window.WORD_DATA || []).forEach(r => add(r, false));
    (Store.state.custom || []).forEach(r => add(r, true));
  },
  get(id) { return this.byId.get(id); },
  search(q) {
    q = normalize(q); if (!q) return this.all;
    const isHe = /[֐-׿]/.test(q);
    const starts = [], contains = [];
    for (const w of this.all) {
      const hay = isHe ? w.he : w.word.toLowerCase();
      if (hay.startsWith(q) || (isHe && hay.split(/[,;] ?/).some(p => p.startsWith(q)))) starts.push(w);
      else if (hay.includes(q) || (!isHe && w.exEn.toLowerCase().includes(q))) contains.push(w);
    }
    return starts.concat(contains);
  },
  filter({ level = 0, cat = '', pos = '', status = '', q = '', fav = false } = {}) {
    let list = q ? this.search(q) : this.all;
    return list.filter(w => (!level || w.level === level) && (!cat || w.cat === cat) && (!pos || w.pos === pos)
      && (!status || status === 'fav' || Prog.status(w.id) === status || (status === 'difficult' && Prog.isDifficult(w.id)) || (status === 'learned' && Prog.status(w.id) !== 'new'))
      && (!fav || Prog.isFav(w.id)));
  },
  addCustom(row) {
    Store.state.custom.push(row); Store.save(); this.build();
    return this.get(normalize(row[0]) + '|' + row[1]);
  },
  updateCustom(id, row) {
    const w = this.get(id); if (!w || !w.custom) return;
    const i = Store.state.custom.findIndex(r => normalize(r[0]) + '|' + r[1] === id);
    if (i >= 0) Store.state.custom[i] = row;
    const newId = normalize(row[0]) + '|' + row[1];
    if (newId !== id && Store.state.progress[id]) { Store.state.progress[newId] = Store.state.progress[id]; delete Store.state.progress[id]; }
    Store.save(); this.build();
  },
  deleteCustom(id) {
    Store.state.custom = Store.state.custom.filter(r => normalize(r[0]) + '|' + r[1] !== id);
    delete Store.state.progress[id]; Store.save(); this.build();
  },
};

/* ---------- Progress & SRS ---------- */
const Prog = {
  get(id) { return Store.state.progress[id] || null; },
  ensure(id) { return Store.state.progress[id] ||= { s: 'new', ef: 2.5, iv: 0, reps: 0, due: 0, c: 0, w: 0, last: 0, lapses: 0, fav: false, note: '', added: Date.now() }; },
  status(id) { const p = this.get(id); return p ? p.s : 'new'; },
  isLearned(id) { return this.status(id) !== 'new'; },
  isFav(id) { const p = this.get(id); return !!(p && p.fav); },
  isDifficult(id) { const p = this.get(id); return !!(p && p.w >= 2 && p.w * 2 >= p.c); },
  isDue(id, now = Date.now()) { const p = this.get(id); return !!(p && p.s !== 'new' && p.s !== 'known' && p.due <= now); },
  dueList(now = Date.now()) { return Words.all.filter(w => this.isDue(w.id, now)).sort((a, b) => this.get(a.id).due - this.get(b.id).due); },
  dueCount(now = Date.now()) { let n = 0; for (const [id, p] of Object.entries(Store.state.progress)) if (p.s !== 'new' && p.s !== 'known' && p.due <= now && Words.byId.has(id)) n++; return n; },
  newCandidates({ level = 0, cat = '' } = {}) {
    return Words.all.filter(w => this.status(w.id) === 'new' && (!level || w.level === level) && (!cat || w.cat === cat));
  },
  previewInterval(id, q) {
    const p = this.get(id) || { ef: 2.5, iv: 0, reps: 0 };
    return this._calc(p, q).iv;
  },
  _calc(p, q) {
    // q: 0 = again, 1 = hard, 2 = good, 3 = easy
    let { ef, iv, reps } = p;
    if (q === 0) return { ef: Math.max(1.3, ef - 0.2), iv: 0, reps: 0 };
    if (reps === 0) iv = q === 1 ? 1 : q === 2 ? 1 : 4;
    else if (reps === 1) iv = q === 1 ? 2 : q === 2 ? 3 : 7;
    else iv = Math.round(iv * (q === 1 ? 1.2 : q === 2 ? ef : ef * 1.3));
    if (q === 3 && iv < 4) iv = 4;
    if (q === 1) ef = Math.max(1.3, ef - 0.15); else if (q === 3) ef = Math.min(3.0, ef + 0.15);
    return { ef, iv: Math.min(iv, 3650), reps: reps + 1 };
  },
  rate(id, q) {
    const p = this.ensure(id); const wasNew = p.s === 'new';
    const r = this._calc(p, q);
    const now = Date.now();
    p.ef = r.ef; p.iv = r.iv; p.reps = r.reps; p.last = now;
    if (q === 0) { p.due = now + 10 * MIN; p.w++; p.lapses++; p.s = 'learning'; }
    else {
      p.c++;
      // due at start of that day + 4:00 so all reviews for a day cluster
      const d = new Date(now + r.iv * DAY); d.setHours(4, 0, 0, 0); p.due = Math.max(d.getTime(), now + MIN);
      p.s = (r.iv >= 21 && r.reps >= 4) ? 'mastered' : (r.iv >= 7 ? 'review' : 'learning');
    }
    if (wasNew) { Hist.add('new'); XP.add(5); }
    Store.save();
    return p;
  },
  /** "טעות קטנה": המילה חוזרת לחזרה מחר — לא תוך 10 דקות כמו בטעות רגילה,
      ולא נספרת כטעות (לא נכנסת ל"מילים קשות") */
  soft(id) {
    const p = this.ensure(id), wasNew = p.s === 'new';
    p.c++; p.last = Date.now();
    p.ef = Math.max(1.3, p.ef - 0.1);
    p.iv = 1; p.reps = clamp(p.reps, 1, 2);
    const d = new Date(Date.now() + DAY); d.setHours(4, 0, 0, 0); p.due = Math.max(d.getTime(), Date.now() + MIN);
    p.s = 'learning';
    if (wasNew) { Hist.add('new'); XP.add(5); }
    Store.save();
  },
  markKnown(id) { const p = this.ensure(id); const wasNew = p.s === 'new'; p.s = 'known'; p.iv = 180; p.reps = Math.max(p.reps, 5); p.due = Date.now() + 180 * DAY; p.last = Date.now(); if (wasNew) Hist.add('new'); Store.save(); },
  /** "לא בטוח/ה במילה": חוזרת למצב "בלמידה" ומופיעה בחזרה הקרובה, בלי להיחשב טעות
      (ההיסטוריה — נכון/טעויות, מועדף, הערה — נשמרת) */
  canRelearn(id) { return ['review', 'mastered', 'known'].includes(this.status(id)); },
  toLearning(id) {
    const p = this.get(id); if (!p || p.s === 'new') return;
    p.s = 'learning'; p.iv = 0; p.reps = 0; p.ef = Math.max(1.3, p.ef - 0.15); p.due = Date.now(); p.last = Date.now();
    Store.save();
  },
  /** העברה ידנית של מילה בין מצבים. אילו יעדים אפשריים מכל מצב: */
  MOVES: { learning: ['review', 'known'], review: ['learning', 'known'], mastered: ['learning', 'known'], known: ['learning', 'review'] },
  canMove(id, to) { return (this.MOVES[this.status(id)] || []).includes(to); },
  /** "בחזרה": המילה יוצאת מהלמידה וחוזרת בעוד שבוע (days), ומשם המרווחים ממשיכים לגדול כרגיל */
  toReview(id, days = 7) {
    const p = this.get(id); if (!p || p.s === 'new') return;
    p.s = 'review'; p.iv = days; p.reps = 3; p.last = Date.now();
    const d = new Date(Date.now() + days * DAY); d.setHours(4, 0, 0, 0); p.due = d.getTime();
    Store.save();
  },
  move(id, to, days) {
    if (!this.canMove(id, to)) return false;
    if (to === 'known') this.markKnown(id); else if (to === 'review') this.toReview(id, days); else this.toLearning(id);
    return true;
  },
  reset(id) { const p = this.get(id); if (!p) return; const keep = { fav: p.fav, note: p.note }; delete Store.state.progress[id]; Object.assign(this.ensure(id), keep); Store.save(); },
  toggleFav(id) { const p = this.ensure(id); p.fav = !p.fav; Store.save(); return p.fav; },
  /* --- הגייה: pn = מס' אמירות, pa = ממוצע ציון, pb = הציון הטוב ביותר --- */
  recordSpeech(id, score) {
    const p = this.ensure(id);
    p.pn = (p.pn || 0) + 1;
    p.pa = Math.round(((p.pa || 0) * (p.pn - 1) + score) / p.pn);
    p.pb = Math.max(p.pb || 0, score);
    p.pl = Date.now();
    Store.save();
  },
  speechStats() {
    let n = 0, sum = 0, words = 0, weak = [];
    for (const [id, p] of Object.entries(Store.state.progress)) {
      if (!p.pn || !Words.byId.has(id)) continue;
      n += p.pn; sum += p.pa * p.pn; words++;
      if (p.pn >= 2 && p.pa < 70) weak.push({ w: Words.get(id), avg: p.pa, n: p.pn });
    }
    weak.sort((a, b) => a.avg - b.avg);
    return { attempts: n, words, avg: n ? Math.round(sum / n) : 0, weak };
  },
  setNote(id, note) { const p = this.ensure(id); p.note = note; Store.save(); },
  counts() {
    const c = { new: 0, learning: 0, review: 0, mastered: 0, known: 0, total: Words.all.length, learned: 0, difficult: 0, fav: 0 };
    for (const w of Words.all) { const s = this.status(w.id); c[s]++; if (s !== 'new') c.learned++; if (this.isDifficult(w.id)) c.difficult++; if (this.isFav(w.id)) c.fav++; }
    return c;
  },
  countsByLevel() {
    const out = {};
    for (const l of [1, 2, 3, 4, 5]) { out[l] = { total: 0, learned: 0, mastered: 0 }; }
    for (const w of Words.all) { const o = out[w.level]; o.total++; const s = this.status(w.id); if (s !== 'new') o.learned++; if (s === 'mastered' || s === 'known') o.mastered++; }
    return out;
  },
  countsByCat() {
    const out = {};
    for (const k of Object.keys(CATS)) out[k] = { total: 0, learned: 0 };
    for (const w of Words.all) { out[w.cat].total++; if (this.status(w.id) !== 'new') out[w.cat].learned++; }
    return out;
  },
  difficultList() { return Words.all.filter(w => this.isDifficult(w.id)).sort((a, b) => (this.get(b.id).w - this.get(b.id).c) - (this.get(a.id).w - this.get(a.id).c)); },
  accuracy() { let c = 0, w = 0; for (const p of Object.values(Store.state.progress)) { c += p.c; w += p.w; } return c + w ? Math.round(100 * c / (c + w)) : 0; },
};

/* ---------- History / Streak / XP ---------- */
const Hist = {
  // g = תרגילי בניית משפטים (נספרים בנפרד מתרגילי המילים)
  day(k = dayKey()) { return Store.state.history[k] ||= { rev: 0, new: 0, c: 0, w: 0, xp: 0, sec: 0, g: 0 }; },
  add(field, n = 1) { const d = this.day(); d[field] = (d[field] || 0) + n; this.touchStreak(); Store.save(); },
  touchStreak() {
    const st = Store.state.streak, today = dayKey();
    if (st.last === today) return;
    st.current = st.last === daysAgoKey(1) ? st.current + 1 : 1;
    st.best = Math.max(st.best, st.current); st.last = today;
  },
  streak() {
    const st = Store.state.streak;
    if (st.last === dayKey() || st.last === daysAgoKey(1)) return st.current;
    return 0;
  },
  last(n) { const out = []; for (let i = n - 1; i >= 0; i--) { const k = daysAgoKey(i); out.push({ key: k, ...(Store.state.history[k] || { rev: 0, new: 0, c: 0, w: 0, xp: 0, sec: 0 }) }); } return out; },
  activeDays() { return Object.values(Store.state.history).filter(h => h.rev + h.new + (h.g || 0) + (h.cv || 0) + (h.ls || 0) > 0).length; },
  totalSec() { return Object.values(Store.state.history).reduce((a, h) => a + (h.sec || 0), 0); },
};
const XP = {
  // XP לעולם לא יורד מתחת לאפס (קנס רמז בפרופיל חדש היה יוצר "רמה NaN")
  add(n) { const before = Store.state.xp; Store.state.xp = Math.max(0, before + n); Hist.day().xp += Store.state.xp - before; },
  level() { return Math.floor(Math.sqrt(Math.max(0, Store.state.xp) / 50)) + 1; },
  toNext() { const l = this.level(); return { need: l * l * 50, have: Store.state.xp, prev: (l - 1) * (l - 1) * 50 }; },
  titles: ['מתחיל', 'לומד', 'שקדן', 'מתקדם', 'בקיא', 'מומחה', 'וירטואוז', 'מאסטר', 'אלוף', 'אגדה'],
  title() { return this.titles[Math.min(this.titles.length - 1, Math.floor((this.level() - 1) / 3))]; },
};

/* ---------- TTS ---------- */
const TTS = {
  voices: [], supported: 'speechSynthesis' in window,
  ready: false, _pending: null, _timer: null, _watch: null, _keep: null,
  _runId: 0, _cur: null,
  init() {
    if (!this.supported) return;
    const load = () => {
      const all = speechSynthesis.getVoices() || [];
      if (!all.length) return false;
      // רק קולות אנגליים. אם אין אף אחד — עדיף להשאיר את הבחירה לדפדפן
      // מאשר להקריא אנגלית בקול עברי.
      this.voices = all.filter(v => /^en[-_]/i.test(v.lang));
      this._markReady();
      return true;
    };
    if (load()) return;
    speechSynthesis.addEventListener('voiceschanged', load);
    // בחלק מהגרסאות voiceschanged לא נורה כלל — בודקים גם בעצמנו.
    // אם רשימת הקולות לא נטענת בכלל, לא משאירים את ההקראה תקועה לנצח:
    // אחרי כ-6 שניות משמיעים בקול ברירת המחדל של הדפדפן.
    let n = 0;
    const iv = setInterval(() => {
      if (load()) { clearInterval(iv); return; }
      if (++n > 30) { clearInterval(iv); this._markReady(); }
    }, 200);
  },
  _markReady() {
    this.ready = true;
    // הקראה שהתבקשה לפני שהקולות נטענו — משמיעים אותה עכשיו, בקול הנכון
    if (this._pending) { const p = this._pending; this._pending = null; this._run(p.text, p.opts); }
  },
  /** קול מקוון (למשל Google US English) — כל הקראה עוברת דרך האינטרנט */
  isOnline(v) { return !!v && v.localService === false; },
  /** הקול המקומי הטוב ביותר (מותקן במחשב — מגיב מיד ולא תלוי ברשת) */
  bestLocal() {
    const pool = this.voices.filter(v => !this.isOnline(v));
    return pool.find(v => /en-US/i.test(v.lang) && /natural|neural|premium|enhanced/i.test(v.name))
      || pool.find(v => /en-US/i.test(v.lang)) || pool.find(v => /en-GB/i.test(v.lang)) || pool[0] || null;
  },
  pick({ localOnly = false } = {}) {
    const want = Store.state.settings.ttsVoice;
    const chosen = want && this.voices.find(v => v.name === want);
    if (chosen && !(localOnly && this.isOnline(chosen))) return chosen;
    // אוטומטי: קודם קול מקומי. קול מקוון רק אם אין שום קול מקומי באנגלית.
    const local = this.bestLocal();
    if (local || localOnly) return local;
    return this.voices.find(v => /en-US/i.test(v.lang)) || this.voices.find(v => /en-GB/i.test(v.lang)) || this.voices[0] || null;
  },
  speak(text, opts = {}) {
    if (!this.supported) { toast('הדפדפן לא תומך בהקראה קולית'); return; }
    if (!text) return;
    // לפני שרשימת הקולות נטענה, כרום בוחר קול ברירת מחדל של המערכת (לרוב גברי
    // ובמהירות אחרת). עדיף להמתין כמה עשיריות שנייה ולהשמיע בקול הנכון.
    if (!this.ready) { this._pending = { text, opts }; return; }
    this._run(text, opts);
  },
  MAX_TRIES: 3,
  /* כמה זמן מחכים שההשמעה תתחיל לפני שמנסים שוב.
     קול מקומי מתחיל תוך עשיריות שנייה. קול מקוון צריך סבב ברשת, ו-700ms
     (הערך הקודם) היו קצרים מדי: ההקראה בוטלה ונשלחה שוב סתם, ולפעמים נחתכה. */
  WAIT_LOCAL: 900, WAIT_ONLINE: 2500,
  log: [],
  _note(e) {
    const d = new Date(e.at);
    this.log.unshift({ t: `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`, ...e });
    if (this.log.length > 40) this.log.pop();
  },
  _run(text, { rate, btn, onend, voiceName, pitch } = {}) {
    const id = ++this._runId;
    const mine = () => this._runId === id;
    clearTimeout(this._timer); clearTimeout(this._watch); clearInterval(this._keep);
    if (this._cur) this._cur.replaced = true;          // ההקראה הקודמת מוחלפת בזו
    const run = { replaced: false, stopped: false }; this._cur = run;
    const off = () => { if (btn) btn.classList.remove('playing'); };
    $$('.speak-btn.playing').forEach(b => b.classList.remove('playing'));
    try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }

    const at = Date.now();
    let cur = null, started = false, tries = 0, done = false, vName = '', online = false, localOnly = false, t0 = 0, lat = null;
    const detach = () => { if (cur) cur.onstart = cur.onend = cur.onerror = null; };
    const finish = (ev, kind) => {
      if (done) return; done = true;
      // חשוב: רק ההקראה הנוכחית רשאית לנקות את הטיימרים. בעבר הקראה ישנה
      // שבוטלה ניקתה (באיחור) את שומר-התקיעה של ההקראה החדשה.
      if (mine()) { clearTimeout(this._watch); clearInterval(this._keep); if (this._cur === run) this._cur = null; }
      off();
      this._note({ at, text, ev, kind, tries, voice: vName, online, lat });
      if (onend) { try { onend(kind); } catch (e) { /* ignore */ } }
    };
    const cancelled = () => finish(run.replaced ? 'הוחלף בהקראה חדשה' : run.stopped ? 'נעצר' : 'בוטל', 'cancel');

    const attempt = () => {
      if (done) return;
      if (!mine()) { cancelled(); return; }
      tries++;
      const u = new SpeechSynthesisUtterance(text);
      // voiceName: קול מסוים (למשל לכל דובר בשיחה קול אחר)
      const forced = voiceName && this.voices.find(x => x.name === voiceName);
      const v = forced && !(localOnly && this.isOnline(forced)) ? forced : this.pick({ localOnly });
      vName = v ? v.name : '(ברירת מחדל)';
      online = this.isOnline(v);
      if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-US'; }
      u.rate = clamp(rate ?? Store.state.settings.ttsRate, 0.1, 2);
      u.pitch = clamp(pitch ?? 1, 0.5, 1.5); u.volume = 1;
      t0 = Date.now();
      u.onstart = () => { started = true; lat = Date.now() - t0; if (btn && mine()) btn.classList.add('playing'); };
      u.onend = () => finish(started ? (localOnly ? 'הושמע בקול מקומי (המקוון לא ענה)' : 'הושמע') : 'הסתיים בלי להתחיל', started ? 'ok' : 'bad');
      u.onerror = e => {
        const err = (e && e.error) || 'error';
        if (err === 'canceled' || err === 'interrupted') { cancelled(); return; }
        // תקלה רגעית של מנוע הקול — שווה נסיון נוסף. קול מקוון שנכשל → קול מקומי.
        if (tries < this.MAX_TRIES && mine()) { detach(); if (online) localOnly = true; setTimeout(attempt, 120); return; }
        finish('שגיאה: ' + err, 'bad');
      };
      cur = u;
      try { speechSynthesis.resume(); speechSynthesis.speak(u); }
      catch (e) { finish('נכשל בהפעלה', 'bad'); return; }

      // כרום נכנס לפעמים למצב "מושהה" באמצע — משחררים אותו
      clearInterval(this._keep);
      this._keep = setInterval(() => {
        try { if (speechSynthesis.paused) speechSynthesis.resume(); } catch (e) { /* ignore */ }
      }, 1000);

      /* שומר: אם ההשמעה לא התחילה בפועל — מנסים שוב.
         חשוב לא להסתמך על speechSynthesis.speaking, כי בתקיעה האופיינית של
         כרום הוא נשאר true בזמן שלא נשמע כלום — וזה בדיוק המצב שצריך לתקן. */
      clearTimeout(this._watch);
      this._watch = setTimeout(() => {
        if (done || started || !mine()) return;
        if (tries >= this.MAX_TRIES) { finish('נתקע — לא התחיל', 'bad'); return; }
        detach();
        try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
        if (online) localOnly = true;      // הקול המקוון לא ענה בזמן — עוברים לקול שבמחשב
        setTimeout(attempt, 150);
      }, online ? this.WAIT_ONLINE : this.WAIT_LOCAL);
    };
    // השהיה קצרה אחרי cancel: בלעדיה ההשמעה הבאה נבלעת
    this._timer = setTimeout(attempt, 70);
  },
  stop() {
    if (!this.supported) return;
    clearTimeout(this._timer); clearTimeout(this._watch); clearInterval(this._keep);
    this._pending = null;
    if (this._cur) this._cur.stopped = true;
    this._runId++;                       // נסיון חוזר שממתין לא ירוץ אחרי עצירה
    try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    $$('.speak-btn.playing').forEach(b => b.classList.remove('playing'));
  },
};

/* ---------- Sound effects ---------- */
const Sfx = {
  ctx: null,
  _tone(f, t0, dur, type = 'sine', vol = .18) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
    o.connect(g); g.connect(this.ctx.destination); o.start(t0); o.stop(t0 + dur + .05);
  },
  play(kind) {
    if (!Store.state.settings.sounds) return;
    try {
      this.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const t = this.ctx.currentTime;
      if (kind === 'correct') { this._tone(523, t, .12); this._tone(784, t + .1, .2); }
      else if (kind === 'wrong') { this._tone(220, t, .18, 'square', .08); this._tone(180, t + .15, .25, 'square', .08); }
      else if (kind === 'flip') { this._tone(600, t, .06, 'triangle', .08); }
      else if (kind === 'click') { this._tone(900, t, .04, 'triangle', .06); }
      else if (kind === 'done') { [523, 659, 784, 1047].forEach((f, i) => this._tone(f, t + i * .11, .3)); }
      else if (kind === 'achv') { [659, 880, 1047, 1319].forEach((f, i) => this._tone(f, t + i * .09, .35, 'triangle')); }
    } catch (e) { /* ignore */ }
  },
};

/* ---------- Achievements ---------- */
const ACHIEVEMENTS = [
  { id: 'first', icon: '🌱', name: 'צעד ראשון', desc: 'למדת את המילה הראשונה', test: s => s.learned >= 1 },
  { id: 'w50', icon: '📗', name: '50 מילים', desc: 'למדת 50 מילים', test: s => s.learned >= 50 },
  { id: 'w100', icon: '📘', name: 'מאה!', desc: 'למדת 100 מילים', test: s => s.learned >= 100 },
  { id: 'w250', icon: '📙', name: 'רבע אלף', desc: 'למדת 250 מילים', test: s => s.learned >= 250 },
  { id: 'w500', icon: '📚', name: 'חצי אלף', desc: 'למדת 500 מילים', test: s => s.learned >= 500 },
  { id: 'w1000', icon: '🏆', name: 'אלף מילים', desc: 'למדת 1,000 מילים', test: s => s.learned >= 1000 },
  { id: 'w2000', icon: '💎', name: 'אלפיים', desc: 'למדת 2,000 מילים', test: s => s.learned >= 2000 },
  { id: 'w3000', icon: '👑', name: 'שלושת אלפים', desc: 'למדת 3,000 מילים', test: s => s.learned >= 3000 },
  { id: 'm50', icon: '⭐', name: 'שליטה ראשונה', desc: '50 מילים ברמת שליטה', test: s => s.masteredAll >= 50 },
  { id: 'm300', icon: '🌟', name: 'שולט בעניינים', desc: '300 מילים ברמת שליטה', test: s => s.masteredAll >= 300 },
  { id: 'm1000', icon: '💫', name: 'מאסטר', desc: '1,000 מילים ברמת שליטה', test: s => s.masteredAll >= 1000 },
  { id: 's3', icon: '🔥', name: 'התחלה חמה', desc: 'רצף של 3 ימים', test: s => s.streakBest >= 3 },
  { id: 's7', icon: '🔥', name: 'שבוע מלא', desc: 'רצף של 7 ימים', test: s => s.streakBest >= 7 },
  { id: 's30', icon: '🌋', name: 'חודש שלם', desc: 'רצף של 30 ימים', test: s => s.streakBest >= 30 },
  { id: 's100', icon: '🚀', name: 'בלתי ניתן לעצירה', desc: 'רצף של 100 ימים', test: s => s.streakBest >= 100 },
  { id: 'perfect', icon: '🎯', name: 'מושלם', desc: 'סשן של 10+ תרגילים ללא טעויות', test: s => s.perfect >= 1 },
  { id: 'perfect10', icon: '🏹', name: 'צלף', desc: '10 סשנים מושלמים', test: s => s.perfect >= 10 },
  { id: 'r500', icon: '🔁', name: 'חזרה זה הכוח', desc: '500 חזרות', test: s => s.reviews >= 500 },
  { id: 'r5000', icon: '♾️', name: 'מכונת חזרות', desc: '5,000 חזרות', test: s => s.reviews >= 5000 },
  { id: 'xp1k', icon: '⚡', name: '1,000 XP', desc: 'צברת 1,000 נקודות', test: s => s.xp >= 1000 },
  { id: 'xp10k', icon: '🌠', name: '10,000 XP', desc: 'צברת 10,000 נקודות', test: s => s.xp >= 10000 },
  { id: 'early', icon: '🌅', name: 'ציפור מקדימה', desc: 'למדת לפני 7 בבוקר', test: s => s.early },
  { id: 'night', icon: '🦉', name: 'ינשוף לילה', desc: 'למדת אחרי 23:00', test: s => s.night },
  { id: 'placement', icon: '🧭', name: 'מצאת את הרמה', desc: 'סיימת מבחן רמה', test: s => s.placement },
  { id: 'custom', icon: '✍️', name: 'מילון אישי', desc: 'הוספת מילה משלך', test: s => s.custom >= 1 },
  { id: 'lvl1', icon: '🥉', name: 'A1 הושלם', desc: 'למדת את כל מילות A1', test: s => s.lvlDone[1] },
  { id: 'lvl3', icon: '🥈', name: 'B1 הושלם', desc: 'למדת את כל מילות B1', test: s => s.lvlDone[3] },
  { id: 'lvl5', icon: '🥇', name: 'C1 הושלם', desc: 'למדת את כל מילות C1', test: s => s.lvlDone[5] },
  { id: 'g1', icon: '🧱', name: 'משפט ראשון', desc: 'עברת את השיעור הראשון בבניית משפטים', test: s => s.gUnits >= 1 },
  { id: 'gs1', icon: '🏗️', name: 'יסודות חזקים', desc: 'עברת את מבחן שלב 1 בבניית משפטים', test: s => s.gTests >= 1 },
  { id: 'g12', icon: '🏢', name: 'חצי קורס', desc: 'עברת 12 שיעורים בבניית משפטים', test: s => s.gUnits >= 12 },
  { id: 'gall', icon: '🏰', name: 'אדריכל משפטים', desc: 'סיימת את כל קורס בניית המשפטים', test: s => s.gTests >= 5 },
  { id: 'cv1', icon: '🗣️', name: 'שיחה ראשונה', desc: 'ניהלת שיחה קולית באנגלית', test: s => s.cvSessions >= 1 },
  { id: 'cv10', icon: '🎙️', name: 'מדבר שוטף', desc: '10 שיחות קוליות', test: s => s.cvSessions >= 10 },
  { id: 'cvw1000', icon: '💬', name: 'אלף מילים בקול', desc: 'אמרת 1,000 מילים בשיחות', test: s => s.cvWords >= 1000 },
  { id: 'ls1', icon: '🎧', name: 'אוזן ראשונה', desc: 'האזנת לשיחה שלמה', test: s => s.lsHeard >= 1 },
  { id: 'ls25', icon: '🎶', name: 'מאזין קבוע', desc: 'האזנת ל-25 שיחות', test: s => s.lsHeard >= 25 },
  { id: 'ls100', icon: '📻', name: 'מאה שיחות', desc: 'האזנת ל-100 שיחות', test: s => s.lsHeard >= 100 },
  { id: 'gr1', icon: '📘', name: 'דקדוקן', desc: 'שלטת בנושא דקדוק ראשון', test: s => s.g2Topics >= 1 },
  { id: 'gr10', icon: '📗', name: 'עשרה נושאים', desc: 'שלטת ב-10 נושאי דקדוק', test: s => s.g2Topics >= 10 },
  { id: 'grall', icon: '🎓', name: 'פרופסור לדקדוק', desc: 'שלטת בכל נושאי הדקדוק', test: s => s.g2All > 0 && s.g2Topics >= s.g2All },
  { id: 'vb50', icon: '🔤', name: 'חמישים חריגים', desc: 'יודע 50 פעלים חריגים', test: s => s.g2Verbs >= 50 },
];
const Achievements = {
  snapshot() {
    const gd = (Store.state.grammar && Store.state.grammar.done) || {};
    const gDone = f => Object.entries(gd).filter(([k, r]) => f(k) && r && r.passed).length;
    const c = Prog.counts(), bl = Prog.countsByLevel(), h = new Date().getHours();
    const lvlDone = {}; for (const l in bl) lvlDone[l] = bl[l].total > 0 && bl[l].learned >= bl[l].total;
    return { learned: c.learned, masteredAll: c.mastered + c.known, streakBest: Store.state.streak.best, perfect: Store.state.totals.perfect,
      reviews: Store.state.totals.reviews, xp: Store.state.xp, early: h < 7, night: h >= 23, placement: !!Store.state.placement, custom: Store.state.custom.length, lvlDone,
      gUnits: gDone(k => k[0] === 'u'), gTests: gDone(k => k.startsWith('test')),
      cvSessions: (Store.state.convo && Store.state.convo.stats.sessions) || 0, cvWords: (Store.state.convo && Store.state.convo.stats.words) || 0,
      lsHeard: Store.state.library ? Object.keys(Store.state.library.heard).length : 0,
      g2Topics: Store.state.g2 ? Object.values(Store.state.g2.done).filter(r => r && r.best >= 80).length : 0,
      g2All: (window.G2_TOPICS || []).length,
      g2Verbs: Store.state.g2 ? Object.values(Store.state.g2.verbs).filter(r => r && r.lv >= 2).length : 0 };
  },
  check() {
    const s = this.snapshot(); const got = Store.state.achievements; let newOnes = [];
    for (const a of ACHIEVEMENTS) if (!got[a.id] && a.test(s)) { got[a.id] = Date.now(); newOnes.push(a); }
    if (newOnes.length) {
      Store.save();
      newOnes.forEach((a, i) => setTimeout(() => { toast(`🏅 הישג חדש: ${a.icon} ${esc(a.name)}`, 'achv', 3500); Sfx.play('achv'); }, i * 800));
    }
    return newOnes;
  },
};
