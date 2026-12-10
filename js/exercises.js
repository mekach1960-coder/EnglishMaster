'use strict';
/* ============================================================
   NY English Master — מנוע תרגילים וסשנים
   ============================================================ */

const EX_TYPES = {
  mc_en_he: { name: 'אנגלית ← עברית', icon: '📖', desc: 'רואים מילה באנגלית ובוחרים את התרגום' },
  mc_he_en: { name: 'עברית ← אנגלית', icon: '🔤', desc: 'רואים תרגום ובוחרים את המילה באנגלית' },
  listen: { name: 'האזנה', icon: '🎧', desc: 'שומעים את המילה ובוחרים את הכתיב הנכון' },
  type: { name: 'הקלדה', icon: '⌨️', desc: 'רואים תרגום ומקלידים את המילה באנגלית' },
  blank: { name: 'השלמת משפט', icon: '📝', desc: 'משלימים את המילה החסרה במשפט' },
  scramble: { name: 'ערבול אותיות', icon: '🔀', desc: 'מסדרים את האותיות למילה הנכונה' },
  say: { name: 'אמירת מילה', icon: '🎤', desc: 'רואים תרגום ואומרים את המילה באנגלית', speech: true },
  repeat: { name: 'חזרה אחרי הקריין', icon: '🗣️', desc: 'שומעים מילה וחוזרים עליה — תרגול הגייה', speech: true },
  read: { name: 'קריאת משפט בקול', icon: '📢', desc: 'קוראים משפט שלם ומקבלים ניקוד מילה-מילה', speech: true },
  match: { name: 'התאמת זוגות', icon: '🧩', desc: 'מתאימים מילים לתרגומים שלהן' },
  flash: { name: 'כרטיסיות', icon: '🃏', desc: 'כרטיסייה עם דירוג עצמי (חזרה מרווחת)' },
  mixed: { name: 'מעורב', icon: '🎲', desc: 'שילוב אקראי של כל סוגי התרגילים' },
};
const MIX_POOL = ['mc_en_he', 'mc_he_en', 'listen', 'type', 'blank', 'scramble'];
const SPEECH_TYPES = ['say', 'repeat', 'read'];
/** האם מילה מתאימה לתרגיל דיבור מסוים (מילים קצרות מדי לא מזוהות אמין) */
function speechFits(type, w) {
  if (type === 'read') return !!(w.exEn && w.exEn.split(/\s+/).length >= 3);
  return w.word.replace(/[^a-z]/gi, '').length >= 3;
}
/* תרגילי דיבור הם תמיד בחירה מפורשת בלשונית "תרגול" — הם לעולם לא
   מופיעים מעצמם בלמידה, בחזרה או במצב "מעורב", כדי שלא יידרש מיקרופון
   מחובר בכל סשן רגיל. */

/* ---------- helpers ---------- */
/** המשמעויות הנפרדות של תרגום: "אציל / נעלה" → ["אציל","נעלה"] (בלי הערות בסוגריים) */
function heParts(he) {
  return String(he || '').replace(/\([^)]*\)/g, ' ').split(/[,;\/]/).map(p => p.trim()).filter(Boolean);
}
/** צורה "רכה" להשוואה: בלי פיסוק ובלי סימני הטעמה */
function looseForm(s) {
  return normalize(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
/** שתי מילים שאסור להציג יחד כאפשרויות, כי שתיהן יהיו תשובה נכונה */
function sameMeaning(a, b) {
  if (a.word.toLowerCase() === b.word.toLowerCase()) return true;
  const pa = heParts(a.he), pb = heParts(b.he);
  return pb.some(p => pa.includes(p));
}
function distractors(w, n, field) {
  const val = field === 'he' ? w.he : w.word.toLowerCase();
  const seen = new Set([val]);
  const out = [];
  const wKey = field === 'en' ? phonKey(w.word) : '';
  const tryAdd = c => {
    const v = field === 'he' ? c.he : c.word.toLowerCase();
    if (c.id === w.id || seen.has(v)) return false;
    // מילה נרדפת (someone/somebody, maybe/perhaps) = תשובה נכונה שנייה
    if (sameMeaning(w, c)) return false;
    if (field === 'he' && c.he.split(/[,;] ?/).some(p => w.he.includes(p))) return false;
    // מילים שנשמעות אותו דבר (there/their) — בלתי אפשרי להבחין ביניהן בהאזנה
    if (wKey && phonKey(c.word) === wKey) return false;
    // אותה מילה עצמה צריכה להיות שונה גם מכל מסיח שכבר נבחר
    if (out.some(o => sameMeaning(o, c))) return false;
    seen.add(v); out.push(c); return true;
  };
  const tiers = [
    c => c.pos === w.pos && Math.abs(c.level - w.level) <= 1 && c.cat === w.cat,
    c => c.pos === w.pos && Math.abs(c.level - w.level) <= 1,
    c => c.pos === w.pos,
    c => Math.abs(c.level - w.level) <= 1,
    () => true,
  ];
  for (const t of tiers) {
    for (const c of shuffle(Words.all.filter(t))) { if (out.length >= n) break; tryAdd(c); }
    if (out.length >= n) break;
  }
  return out;
}
function speakBtn(text, { big = false, auto = false } = {}) {
  const id = 'sp' + Math.random().toString(36).slice(2, 8);
  setTimeout(() => {
    const b = document.getElementById(id); if (!b) return;
    b.onclick = e => { e.stopPropagation(); TTS.speak(text, { btn: b }); };
    if (auto && Store.state.settings.autoPlay) TTS.speak(text, { btn: b });
  }, 0);
  return `<button id="${id}" class="speak-btn ${big ? 'big' : ''}" title="הקראה (מקש P)" data-speak="${esc(text)}">🔊</button>`;
}
/** כפתורי העברה בין מצבים: הטקסט, ההסבר והמקש */
const MOVE_UI = {
  learning: { ico: '📖', btn: 'להחזיר ללמידה', done: 'הועברה ללמידה', key: 'L', tip: 'המילה תחזור למצב "בלמידה" ותופיע בחזרה הקרובה. ההתקדמות לא נמחקת.' },
  review: { ico: '🔁', btn: 'להעביר לחזרה', done: 'הועברה לחזרה', key: 'R', tip: 'המילה תעבור למצב "בחזרה" ותופיע שוב בעוד שבוע' },
  known: { ico: '✅', btn: 'להעביר לידועות', done: 'סומנה כידועה', key: 'K', tip: 'המילה תסומן כידועה ולא תופיע יותר בחזרות' },
};
function smallSpeak(text) {
  return `<button class="btn icon sm ghost" data-say="${esc(text)}" title="הקראה">🔊</button>`;
}
function posBadge(w) { return `<span class="badge">${POS[w.pos] || w.pos}</span>`; }
function lvlBadge(l) { return `<span class="badge lvl" style="background:${LEVELS[l].color}">${LEVELS[l].code}</span>`; }
function exampleBlock(w, { blank = false, showHe = true } = {}) {
  if (!w.exEn) return '';
  const en = blank ? esc(w.exEn).replace(new RegExp(`\\b${w.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), '_____') : highlightWord(w.exEn, w.word);
  const he = showHe && Store.state.settings.showExHe && w.exHe ? `<div class="he">${esc(w.exHe)}</div>` : '';
  return `<div class="example"><div class="en flex between"><span>${en}</span>${blank ? '' : smallSpeak(w.exEn)}</div>${he}</div>`;
}

/* ---------- Session ---------- */
class Session {
  /**
   * opts: { mode: 'learn'|'review'|'practice', items: [{type, w}|{type:'match', ws}], title, onDone, container, retry }
   */
  constructor(opts) {
    Object.assign(this, { mode: 'practice', title: '', retry: Store.state.settings.retryWrong }, opts);
    this.queue = opts.items.slice(); this.i = 0; this.results = []; this.retried = new Set(); this.moved = new Map();   // moved: מילים שהועברו ידנית — id → { prev, to }
    this.startTs = Date.now(); this.answered = false; this.wordStats = new Map(); this.done = false;
    this.initialCount = this.queue.length;
    Session.current = this;
  }
  get container() { return this._c; }
  set container(c) { this._c = c; }
  render() {
    this._c.innerHTML = `<div class="session">
      <div class="session-head">
        <button class="btn icon ghost" id="sx-exit" title="יציאה (Esc)">✕</button>
        <div class="progress"><i id="sx-bar" style="width:0%"></i></div>
        <span class="cnt" id="sx-cnt"></span>
      </div>
      <div id="sx-body"></div>
    </div>`;
    $('#sx-exit').onclick = () => this.exit();
    this.show();
  }
  async exit() {
    if (this.done) return;
    const ok = await Modal.confirm('לצאת מהסשן?', 'ההתקדמות עד כה נשמרה. התרגילים שנותרו יבוטלו.', { okText: 'יציאה', danger: true });
    if (ok) this.finish(true);
  }
  updateHead() {
    const done = this.i, total = this.queue.length;
    $('#sx-bar').style.width = Math.round(100 * done / total) + '%';
    $('#sx-cnt').textContent = `${done} / ${total}`;
  }
  current() { return this.queue[this.i]; }
  show() {
    this.updateHead();
    Speech.stopAll();
    const it = this.current(); this.answered = false; this.hintLevel = 0;
    const body = $('#sx-body'); body.innerHTML = '';
    const ex = document.createElement('div'); ex.className = 'ex'; body.appendChild(ex);
    this.exEl = ex;
    Exercises[it.type].render(this, it, ex);
    ex.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); TTS.speak(b.dataset.say); });
  }
  /** per-word bookkeeping */
  recordWord(w, correct, { quality = null, silent = false, soft = false } = {}) {
    const st = this.wordStats.get(w.id) || { c: 0, w: 0 };
    if (correct) st.c++; else st.w++;
    if (soft) st.soft = true;                 // "טעות קטנה" — בסוף הלמידה המילה תתוזמן למחר
    this.wordStats.set(w.id, st);
    this.results.push({ id: w.id, correct });
    Store.state.totals.reviews++;
    Hist.add('rev'); Hist.add(correct ? 'c' : 'w');
    if (correct) XP.add(quality === 1 ? 6 : 10);
    if (this.mode !== 'learn') {
      // learn mode applies SRS at end (per word summary)
      const mv = this.moved.get(w.id);
      if (!correct) this.moved.delete(w.id);      // טעו במילה אחרי שהועברה — הטעות קובעת
      if (correct && soft) Prog.soft(w.id);   // טעות קטנה: חוזרת מחר, בלי להיחשב קשה
      else if (correct && mv && mv.to !== 'learning') { Prog.ensure(w.id).c++; Store.save(); }   // המשתמש כבר קבע את המצב
      else if (correct) {
        const s = Prog.status(w.id);
        if (s === 'new') Prog.rate(w.id, 2);
        else if (this.mode === 'review' || Prog.isDue(w.id)) Prog.rate(w.id, quality ?? 2);
        else { const p = Prog.ensure(w.id); p.c++; p.last = Date.now(); Store.save(); }
      } else Prog.rate(w.id, 0);
    }
    if (!silent) Sfx.play(correct ? 'correct' : 'wrong');
  }
  /** standard single-word exercise result → feedback panel */
  report(correct, { typed = '', almost = false, heard = '', score = null, skipped = false } = {}) {
    if (this.answered) return; this.answered = true;
    const it = this.current(), w = it.w;
    const typing = it.type === 'type' || it.type === 'blank';
    if (!correct && typing && typed && !skipped) {
      // טעות בהקלדה עוד לא נרשמת: עד שממשיכים אפשר לסמן "טעות קטנה" —
      // ואז המילה תחזור לחזרה מחר, במקום לחזור עוד 10 דקות ולהיכנס ל"מילים קשות"
      this.pending = { w, it, typo: false };
      Sfx.play('wrong');
    } else {
      this.recordWord(w, correct, { quality: almost ? 1 : 2 });
      if (!correct) this.queueRetry(it, w);
    }
    this.showFeedback(correct, almost, typed, { heard, score, typoOption: !!this.pending });
  }
  /** חזרה על מילה שטעו בה, בסוף הסשן */
  queueRetry(it, w) {
    // בתרגיל דיבור כבר היו 3 נסיונות — אין טעם בחזרה נוספת בסוף הסשן
    if (!this.retry || this.retried.has(w.id) || SPEECH_TYPES.includes(it.type)) return;
    this.retried.add(w.id);
    const alt = it.type === 'mc_en_he' ? 'mc_he_en' : it.type === 'type' ? 'mc_he_en' : 'type';
    this.queue.push({ type: MIX_POOL.includes(alt) ? alt : 'mc_he_en', w, isRetry: true });
  }
  /** רושמים את הטעות שחיכתה — או, אם סומנה "טעות קטנה", כחזרה למחר */
  commitPending() {
    const p = this.pending; if (!p) return; this.pending = null;
    if (p.typo) this.recordWord(p.w, true, { quality: 1, silent: true, soft: true });
    else { this.recordWord(p.w, false, { silent: true }); this.queueRetry(p.it, p.w); }
  }
  toggleTypo() {
    const p = this.pending, fb = this._fb; if (!p || !fb) return;
    p.typo = !p.typo;
    const box = fb.querySelector('.fb-box'), btn = fb.querySelector('#sx-typo'), inp = this.exEl.querySelector('#ty-in');
    box.classList.toggle('bad', !p.typo); box.classList.toggle('almost', p.typo);
    box.querySelector('.t').textContent = p.typo ? '👍 טעות קטנה — המילה תחזור לחזרה מחר' : '❌ לא נכון';
    btn.innerHTML = p.typo ? '↩ ביטול — זו כן טעות של ממש <span class="kbd">T</span>' : '✏️ טעות קטנה — לחזור על המילה מחר, לא כמילה קשה <span class="kbd">T</span>';
    if (inp) { inp.classList.toggle('wrong', !p.typo); inp.classList.toggle('correct', p.typo); }
    Sfx.play('click');
    $('#sx-next').focus();
  }
  /** המצב של המילה לפני שהועברה ידנית בסשן הזה (או המצב הנוכחי) */
  baseStatus(id) { const m = this.moved.get(id); return m ? m.prev.s : Prog.status(id); }
  /** העברה ידנית של מילה ל-to ("learning" / "review" / "known"). לחיצה שנייה על אותו יעד מבטלת ומחזירה את המצב הקודם */
  moveWord(w, to) {
    const m = this.moved.get(w.id);
    if (m) { Store.state.progress[w.id] = { ...m.prev }; this.moved.delete(w.id); Store.save(); }
    if (!m || m.to !== to) {
      const prev = { ...Prog.get(w.id) };
      if (Prog.move(w.id, to)) this.moved.set(w.id, { prev, to });
    }
    Sfx.play('click');
  }
  moveButtons(w, allowed) {
    const m = this.moved.get(w.id), tos = Prog.MOVES[this.baseStatus(w.id)] || [];
    return tos.filter(to => allowed.includes(to)).map(to => {
      const u = MOVE_UI[to], on = !!m && m.to === to;
      return `<button class="btn sm ${on ? 'moved' : ''}" data-move="${to}" title="${esc(u.tip)}">${on ? `✓ ${u.done} (לחיצה לביטול)` : `${u.ico} ${u.btn}`} <span class="kbd">${u.key}</span></button>`;
    }).join('');
  }
  showFeedback(correct, almost, typed, { heard = '', score = null, typoOption = false } = {}) {
    const w = this.current().w;
    const fb = document.createElement('div'); fb.className = 'fb';
    const spoken = score != null;
    const cls = correct ? (almost ? 'almost' : 'ok') : 'bad';
    const title = correct
      ? (almost ? (spoken ? '👍 יפה! עוד קצת תרגול והגייה תהיה מושלמת' : '👍 כמעט! שימו לב לאיות') : rnd(['✅ נכון!', '🎉 מצוין!', '👏 יפה מאוד!', '💪 כל הכבוד!', '✨ מדויק!']))
      : (spoken ? '🎤 ננסה שוב בפעם הבאה' : '❌ לא נכון');
    // אחרי טעות אין טעם להציע "לחזרה" / "לידועות"
    const moveTo = correct ? ['learning', 'review', 'known'] : ['learning'];
    const moveHtml = this.moveButtons(w, moveTo);
    fb.innerHTML = `<div class="fb-box ${cls}">
      <div class="t">${title}</div>
      <div class="flex between wrap"><div><span class="ans">${esc(w.word)}</span> <span class="muted small">${POS[w.pos] || ''}</span> — <b>${esc(w.he)}</b></div>${smallSpeak(w.word)}</div>
      ${typed && !correct ? `<div class="small muted">הקלדת: <span class="en">${esc(typed)}</span></div>` : ''}
      ${typoOption ? '<div class="mt"><button class="btn sm" id="sx-typo" title="המילה תחזור לחזרה מחר, ולא תיכנס לרשימת המילים הקשות">✏️ טעות קטנה — לחזור על המילה מחר, לא כמילה קשה <span class="kbd">T</span></button></div>' : ''}
      ${moveHtml ? `<div class="mt flex wrap" id="sx-move">${moveHtml}</div>` : ''}
      ${spoken ? `<div class="small muted">ציון הגייה: <b>${score}%</b>${heard ? ` · נשמע כמו <span class="en">${esc(heard)}</span>` : ''}</div>` : ''}
      ${w.exEn ? `<div class="ex-line">${highlightWord(w.exEn, w.word)}${Store.state.settings.showExHe && w.exHe ? `<div class="muted small">${esc(w.exHe)}</div>` : ''}</div>` : ''}
    </div>
    <button class="btn primary block lg" id="sx-next">המשך <span class="kbd">Enter</span></button>`;
    this.exEl.appendChild(fb); this._fb = fb;
    fb.querySelectorAll('[data-say]').forEach(b => b.onclick = () => TTS.speak(b.dataset.say));
    const tb = fb.querySelector('#sx-typo'); if (tb) tb.onclick = () => this.toggleTypo();
    const mb = fb.querySelector('#sx-move'); if (mb) mb.onclick = e => {
      const b = e.target.closest('[data-move]'); if (!b) return;
      this.moveWord(w, b.dataset.move); mb.innerHTML = this.moveButtons(w, moveTo); $('#sx-next').focus();
    };
    $('#sx-next').onclick = () => this.next();
    if (!correct && Store.state.settings.autoPlay) TTS.speak(w.word);
    $('#sx-next').focus();
  }
  next() {
    this.commitPending();                  // לפני שבודקים את אורך התור — אולי נוספה חזרה
    this.i++;
    if (this.i >= this.queue.length) return this.finish(false);
    this.show();
  }
  key(e) {
    if (Modal.isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); this.exit(); return; }
    // T (או א במקלדת עברית) = "זו רק טעות הקלדה"
    if (this.answered && this.pending && /^[tTא]$/.test(e.key)) { e.preventDefault(); this.toggleTypo(); return; }
    // העברת המילה: L (ך) = ללמידה · R (ר) = לחזרה · K (ל) = לידועות
    const mvTo = /^[lLך]$/.test(e.key) ? 'learning' : /^[rRר]$/.test(e.key) ? 'review' : /^[kKל]$/.test(e.key) ? 'known' : '';
    if (this.answered && mvTo && this._fb && !(e.target.matches && e.target.matches('input:not([disabled]):not([readonly]),textarea'))) { const b = this._fb.querySelector(`[data-move="${mvTo}"]`); if (b) { e.preventDefault(); b.click(); return; } }
    if (this.answered && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.next(); return; }
    if ((e.key === 'p' || e.key === 'P') && !e.target.matches('input,textarea')) { const b = this.exEl.querySelector('[data-speak]'); if (b) b.click(); return; }
    const it = this.current(); const ex = Exercises[it.type];
    if (ex.key) ex.key(this, e);
  }
  finish(aborted) {
    if (this.done) return;
    this.commitPending();                  // יציאה באמצע — הטעות האחרונה עדיין נרשמת
    this.done = true; Session.current = null;
    TTS.stop(); Speech.stopAll();
    const sec = Math.round((Date.now() - this.startTs) / 1000);
    Hist.day().sec += sec;
    const total = this.results.length, correct = this.results.filter(r => r.correct).length;
    const acc = total ? Math.round(100 * correct / total) : 0;
    const perfect = total >= 10 && correct === total;
    if (!aborted) { Store.state.totals.sessions++; XP.add(20); if (perfect) { Store.state.totals.perfect++; XP.add(30); } }
    // learn mode: apply SRS per word
    if (this.mode === 'learn') {
      for (const [id, st] of this.wordStats) {
        if (Prog.status(id) === 'known' || this.moved.has(id)) continue;
        if (st.w > 0) Prog.rate(id, 0);
        else if (st.soft) Prog.soft(id);        // הייתה "טעות קטנה" — חוזרת מחר
        else Prog.rate(id, 2);
      }
    }
    Store.save();
    const newAch = Achievements.check();
    if (this.onDone) this.onDone({ aborted, total, correct, acc, sec, perfect, newAch });
    if (!aborted) { Sfx.play('done'); if (acc >= 90 && total >= 5) confetti(); }
    this.renderSummary({ aborted, total, correct, acc, sec, perfect });
  }
  renderSummary({ aborted, total, correct, acc, sec, perfect }) {
    const grade = acc === 100 ? 'מושלם!' : acc >= 90 ? 'מעולה!' : acc >= 75 ? 'יפה מאוד' : acc >= 50 ? 'לא רע — ממשיכים' : 'זה קשה, אבל תרגול עושה את ההבדל';
    const emoji = acc === 100 ? '🏆' : acc >= 90 ? '🌟' : acc >= 75 ? '😊' : acc >= 50 ? '🙂' : '💪';
    const words = [...this.wordStats.entries()].map(([id, st]) => { const w = Words.get(id); return w ? `<span class="badge ${st.w ? 'danger' : 'success'}" title="${esc(w.he)}">${st.w ? '✗' : '✓'} ${esc(w.word)}</span>` : ''; }).join('');
    const xpGain = (Hist.day().xp);
    this._c.innerHTML = `<div class="session"><div class="card pad-lg summary">
      <div class="big">${emoji}</div>
      <div class="grade">${aborted ? 'הסשן הופסק' : grade}</div>
      <p class="muted">${esc(this.title)}</p>
      <div class="stats">
        <div class="stat"><div class="v">${acc}%</div><div class="l">דיוק</div></div>
        <div class="stat"><div class="v">${correct}/${total}</div><div class="l">תשובות נכונות</div></div>
        <div class="stat"><div class="v">${fmtTime(sec)}</div><div class="l">זמן</div></div>
        <div class="stat"><div class="v">${xpGain}</div><div class="l">XP היום</div></div>
      </div>
      ${perfect ? '<div class="tip">🎯 סשן מושלם! ללא אף טעות.</div>' : ''}
      <div class="word-res">${words}</div>
      <div class="flex wrap" style="justify-content:center;margin-top:1rem">
        <button class="btn primary lg" id="sum-again">${this.mode === 'learn' ? '📚 ללמוד עוד מילים' : this.mode === 'review' ? '🔁 להמשיך לחזור' : '🔄 סבב נוסף'}</button>
        ${this.wordStats.size && [...this.wordStats.values()].some(s => s.w) ? '<button class="btn lg" id="sum-wrong">✏️ לתרגל את הטעויות</button>' : ''}
        ${[...this.wordStats.keys()].some(id => Words.get(id) && Prog.MOVES[Prog.status(id)]) ? '<button class="btn lg" id="sum-move" title="להעביר מילים מהסבב ללמידה, לחזרה או לידועות">🔀 העברת מילים</button>' : ''}
        <button class="btn lg" id="sum-home">🏠 למסך הבית</button>
      </div>
    </div></div>`;
    $('#sum-home').onclick = () => App.navigate('home');
    $('#sum-again').onclick = () => { if (this.onAgain) this.onAgain(); else App.navigate(this.mode === 'learn' ? 'learn' : this.mode === 'review' ? 'review' : 'practice'); };
    const sw = $('#sum-wrong'); if (sw) sw.onclick = () => {
      const ws = [...this.wordStats.entries()].filter(([, s]) => s.w).map(([id]) => Words.get(id)).filter(Boolean);
      Practice.start({ words: ws, type: 'mixed', title: 'תרגול טעויות' });
    };
    const mv = $('#sum-move'); if (mv) mv.onclick = () => this.moveDialog();
  }
  /** סיכום הסבב: לכל מילה אפשר לבחור לאן להעביר אותה */
  moveDialog() {
    const ids = [...this.wordStats.keys()].filter(id => Words.get(id) && Prog.MOVES[this.baseStatus(id)]);
    const m = Modal.open(`<div class="modal-head"><h3 style="margin:0">🔀 העברת מילים</h3><button class="btn icon ghost" id="mv-close">✕</button></div>
      <p class="muted small">בוחרים ליד כל מילה לאן להעביר אותה. <b>בחזרה</b> — תופיע שוב בעוד שבוע. <b>ידוע</b> — לא תופיע יותר בחזרות. <b>בלמידה</b> — תופיע בחזרה הקרובה.</p>
      <div class="mv-list">${ids.map(id => { const w = Words.get(id), base = this.baseStatus(id), cur = this.moved.has(id) ? this.moved.get(id).to : ''; return `<div class="mv-row"><b class="en">${esc(w.word)}</b><span class="he">${esc(w.he)}</span><select class="input" data-id="${esc(id)}"><option value="">${STATUS[base].he} (בלי שינוי)</option>${Prog.MOVES[base].map(to => `<option value="${to}" ${cur === to ? 'selected' : ''}>← ${STATUS[to].he}</option>`).join('')}</select></div>`; }).join('')}</div>
      <div class="modal-actions"><button class="btn primary" id="mv-ok">שמירה</button><button class="btn" id="mv-cancel">ביטול</button></div>`);
    $('#mv-close', m).onclick = $('#mv-cancel', m).onclick = () => Modal.close();
    $('#mv-ok', m).onclick = () => {
      let n = 0;
      m.querySelectorAll('select[data-id]').forEach(sel => {
        const w = Words.get(sel.dataset.id); if (!w) return;
        const cur = this.moved.has(w.id) ? this.moved.get(w.id).to : '';
        if (sel.value !== cur) { this.moveWord(w, sel.value || cur); n++; }
      });
      Modal.close(); Achievements.check(); App.renderNav();
      toast(n ? (n === 1 ? 'מילה אחת עודכנה' : `${n} מילים עודכנו`) : 'לא שונה דבר', 'success');
    };
  }
}
Session.current = null;

/* ---------- Exercises ---------- */
const Exercises = {
  /* ---- intro card (learn) ---- */
  intro: {
    render(s, it, el) {
      const w = it.w;
      el.classList.add('intro-card');
      el.innerHTML = `<div class="prompt-type">📖 מילה חדשה ${lvlBadge(w.level)} <span class="badge">${CAT_ICONS[w.cat]} ${CATS[w.cat]}</span></div>
        <div class="big-word">${esc(w.word)}</div>
        <div class="pos">${POS[w.pos] || w.pos}</div>
        ${speakBtn(w.word, { auto: true })}
        <div class="big-he">${esc(w.he)}</div>
        ${exampleBlock(w)}
        <div class="flex wrap" style="justify-content:center;margin-top:1.4rem;gap:.8rem">
          <button class="btn lg" id="in-known" title="המילה תסומן כידועה ותדלג על התרגול">✅ אני כבר מכיר/ה</button>
          <button class="btn primary lg" id="in-next">הבנתי, הבא <span class="kbd">Enter</span></button>
        </div>`;
      $('#in-next').onclick = () => { s.answered = true; s.next(); };
      $('#in-known').onclick = () => {
        Prog.markKnown(w.id); XP.add(2);
        s.queue = s.queue.filter((q, i) => i <= s.i || q.w !== w);
        s.wordStats.set(w.id, { c: 0, w: 0, known: true });
        toast(`✓ <span class="en">${esc(w.word)}</span> סומנה כידועה`);
        s.answered = true; s.next();
      };
    },
    key(s, e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowLeft') { e.preventDefault(); $('#in-next').click(); } else if (e.key === 'k' || e.key === 'K') $('#in-known').click(); },
  },

  /* ---- multiple choice: EN → HE ---- */
  mc_en_he: {
    render(s, it, el) {
      const w = it.w;
      const opts = shuffle([w, ...distractors(w, 3, 'he')]);
      el.innerHTML = `<div class="prompt-type">📖 מה התרגום של המילה?${it.isRetry ? ' <span class="badge warn">חזרה על טעות</span>' : ''}</div>
        <div class="big-word">${esc(w.word)}</div><div class="pos">${POS[w.pos] || ''}</div>
        ${speakBtn(w.word, { auto: true })}
        <div class="options">${opts.map((o, i) => `<button class="opt" data-id="${o.id}"><span class="k">${i + 1}</span><span>${esc(o.he)}</span></button>`).join('')}</div>`;
      mcBind(s, el, w);
    },
    key: mcKey,
  },

  /* ---- multiple choice: HE → EN ---- */
  mc_he_en: {
    render(s, it, el) {
      const w = it.w;
      const opts = shuffle([w, ...distractors(w, 3, 'en')]);
      el.innerHTML = `<div class="prompt-type">🔤 איזו מילה באנגלית מתאימה?${it.isRetry ? ' <span class="badge warn">חזרה על טעות</span>' : ''}</div>
        <div class="big-he">${esc(w.he)}</div><div class="pos">${POS[w.pos] || ''}</div>
        <div class="options">${opts.map((o, i) => `<button class="opt en" data-id="${o.id}"><span class="k">${i + 1}</span><span>${esc(o.word)}</span></button>`).join('')}</div>`;
      mcBind(s, el, w, { speakOnAnswer: true });
    },
    key: mcKey,
  },

  /* ---- listening ---- */
  listen: {
    render(s, it, el) {
      const w = it.w;
      const opts = shuffle([w, ...distractors(w, 3, 'en')]);
      el.innerHTML = `<div class="prompt-type">🎧 הקשיבו ובחרו את המילה ששמעתם</div>
        ${speakBtn(w.word, { big: true, auto: true })}
        <div class="center small muted">לחצו על הרמקול כדי לשמוע שוב · <button class="btn sm ghost" id="ls-slow">🐢 לאט</button></div>
        <div class="options">${opts.map((o, i) => `<button class="opt en" data-id="${o.id}"><span class="k">${i + 1}</span><span>${esc(o.word)}</span></button>`).join('')}</div>`;
      $('#ls-slow').onclick = () => TTS.speak(w.word, { rate: 0.55 });
      mcBind(s, el, w);
    },
    key: mcKey,
  },

  /* ---- typing ---- */
  type: {
    render(s, it, el) {
      const w = it.w;
      el.innerHTML = `<div class="prompt-type">⌨️ הקלידו את המילה באנגלית${it.isRetry ? ' <span class="badge warn">חזרה על טעות</span>' : ''}</div>
        <div class="big-he">${esc(w.he)}</div><div class="pos">${POS[w.pos] || ''} · ${looseForm(w.word).replace(/[^a-z]/g, '').length} אותיות${w.word.includes("'") ? ' + גרש' : ''}</div>
        <div class="letter-hint" id="ty-hint"></div>
        <div class="type-area">
          <input class="input big en" id="ty-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type here..." dir="ltr">
          <div class="tools">
            <button class="btn" id="ty-hintbtn">💡 רמז</button>
            <button class="btn" id="ty-skip">לא יודע/ת</button>
            <button class="btn primary" id="ty-check">בדיקה <span class="kbd">Enter</span></button>
          </div>
        </div>`;
      const inp = $('#ty-in'); inp.focus(); watchHebrew(inp);
      $('#ty-check').onclick = () => typeCheck(s, w, inp);
      $('#ty-skip').onclick = () => { inp.classList.add('wrong'); inp.disabled = true; s.report(false, { typed: inp.value, skipped: true }); };
      $('#ty-hintbtn').onclick = () => typeHint(s, w);
    },
    key(s, e) { if (e.key === 'Enter' && !s.answered) { e.preventDefault(); $('#ty-check').click(); } },
  },

  /* ---- fill in the blank ---- */
  blank: {
    render(s, it, el) {
      const w = it.w;
      const form = wordFormIn(w.exEn, w.word) || w.word;
      const sentence = esc(w.exEn).replace(new RegExp(`\\b${form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`), `<span class="badge warn" style="font-size:1rem;vertical-align:middle">_____</span>`);
      el.innerHTML = `<div class="prompt-type">📝 השלימו את המילה החסרה</div>
        <div class="example" style="margin-top:0"><div class="en" style="font-size:1.25rem">${sentence}</div>${Store.state.settings.showExHe && w.exHe ? `<div class="he">${esc(w.exHe)}</div>` : ''}</div>
        <div class="center" style="margin-top:.8rem">רמז: <b>${esc(w.he)}</b> <span class="muted small">(${POS[w.pos] || ''}, ${form.length} אותיות)</span></div>
        <div class="letter-hint" id="ty-hint"></div>
        <div class="type-area">
          <input class="input big en" id="ty-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type here..." dir="ltr">
          <div class="tools">
            <button class="btn" id="ty-hintbtn">💡 רמז</button>
            <button class="btn" id="ty-skip">לא יודע/ת</button>
            <button class="btn primary" id="ty-check">בדיקה <span class="kbd">Enter</span></button>
          </div>
        </div>`;
      const inp = $('#ty-in'); inp.focus(); watchHebrew(inp);
      $('#ty-check').onclick = () => typeCheck(s, w, inp, form);
      $('#ty-skip').onclick = () => { inp.classList.add('wrong'); inp.disabled = true; s.report(false, { typed: inp.value, skipped: true }); };
      $('#ty-hintbtn').onclick = () => typeHint(s, w, form);
    },
    key(s, e) { if (e.key === 'Enter' && !s.answered) { e.preventDefault(); $('#ty-check').click(); } },
  },

  /* ---- scramble ---- */
  scramble: {
    render(s, it, el) {
      // café → cafe (בלי זה האות המוטעמת נמחקה והמילה הפכה ל-"caf")
      const w = it.w; const target = w.word.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z' -]/g, '');
      let letters = target.split(''); let tries = 0;
      do { letters = shuffle(letters); tries++; } while (letters.join('') === target && tries < 10 && target.length > 2);
      const state = { pool: letters.map((l, i) => ({ l, i, used: false })), slots: [] };
      el.innerHTML = `<div class="prompt-type">🔀 סדרו את האותיות למילה הנכונה</div>
        <div class="big-he">${esc(w.he)}</div><div class="pos">${POS[w.pos] || ''}</div>
        <div class="scr-slots" id="scr-slots"></div>
        <div class="scr-pool" id="scr-pool"></div>
        <div class="tools flex wrap" style="justify-content:center;margin-top:1rem">
          <button class="btn" id="scr-clear">🧹 ניקוי</button>
          <button class="btn" id="scr-skip">לא יודע/ת</button>
          <button class="btn primary" id="scr-check">בדיקה <span class="kbd">Enter</span></button>
        </div>
        <div class="center small muted mt">אפשר גם פשוט להקליד במקלדת</div>`;
      const draw = () => {
        $('#scr-slots').innerHTML = target.split('').map((_, i) => { const p = state.slots[i]; return `<button class="scr-letter ${p == null ? 'empty' : ''}" data-slot="${i}">${p == null ? '·' : esc(state.pool[p].l)}</button>`; }).join('');
        $('#scr-pool').innerHTML = state.pool.map(p => `<button class="scr-letter" data-p="${p.i}" ${p.used ? 'style="visibility:hidden"' : ''}>${esc(p.l)}</button>`).join('');
        $$('[data-p]', el).forEach(b => b.onclick = () => { const p = state.pool[+b.dataset.p]; if (p.used || state.slots.length >= target.length) return; p.used = true; state.slots.push(p.i); draw(); Sfx.play('click'); if (state.slots.length === target.length) check(); });
        $$('[data-slot]', el).forEach(b => b.onclick = () => { const i = +b.dataset.slot; if (state.slots[i] == null) return; const removed = state.slots.splice(i); removed.forEach(pi => state.pool[pi].used = false); draw(); });
      };
      const check = () => {
        if (s.answered) return;
        const typed = state.slots.map(i => state.pool[i].l).join('');
        const ok = typed === target;
        if (ok) $$('.scr-slots .scr-letter', el).forEach(b => b.classList.add('ok'));
        s.report(ok, { typed });
      };
      this._state = { state, draw, check, target };
      $('#scr-clear').onclick = () => { state.slots = []; state.pool.forEach(p => p.used = false); draw(); };
      $('#scr-skip').onclick = () => s.report(false, { typed: state.slots.map(i => state.pool[i].l).join('') });
      $('#scr-check').onclick = check;
      draw();
    },
    key(s, e) {
      if (s.answered) return;
      const st = this._state; if (!st) return;
      if (e.key === 'Enter') { e.preventDefault(); st.check(); return; }
      if (e.key === 'Backspace') { e.preventDefault(); const pi = st.state.slots.pop(); if (pi != null) st.state.pool[pi].used = false; st.draw(); return; }
      const k = e.key.toLowerCase();
      if (k.length === 1 && /[a-z' -]/.test(k)) { const p = st.state.pool.find(p => !p.used && p.l === k); if (p) { p.used = true; st.state.slots.push(p.i); st.draw(); Sfx.play('click'); if (st.state.slots.length === st.target.length) st.check(); } }
    },
  },

  /* ---- matching ---- */
  match: {
    render(s, it, el) {
      const ws = it.ws; const left = shuffle(ws), right = shuffle(ws);
      let sel = null, remaining = ws.length; const wrongOnce = new Set();
      el.innerHTML = `<div class="prompt-type">🧩 התאימו כל מילה לתרגום שלה</div>
        <div class="match-grid">
          <div class="flex col">${left.map(w => `<button class="match-item en" data-en="${w.id}">${esc(w.word)}</button>`).join('')}</div>
          <div class="flex col">${right.map(w => `<button class="match-item" data-he="${w.id}">${esc(w.he)}</button>`).join('')}</div>
        </div>`;
      const items = $$('.match-item', el);
      items.forEach(b => b.onclick = () => {
        if (s.answered) return;
        const side = b.dataset.en ? 'en' : 'he', id = b.dataset.en || b.dataset.he;
        if (side === 'en' && Store.state.settings.autoPlay) TTS.speak(Words.get(id).word);
        if (!sel) { sel = { side, id, b }; b.classList.add('sel'); Sfx.play('click'); return; }
        if (sel.side === side) { sel.b.classList.remove('sel'); sel = { side, id, b }; b.classList.add('sel'); return; }
        // compare
        const enId = side === 'en' ? id : sel.id, w = Words.get(enId);
        if (sel.id === id) {
          b.classList.add('done'); sel.b.classList.add('done'); sel.b.classList.remove('sel'); sel = null; remaining--;
          s.recordWord(w, !wrongOnce.has(id));
          if (remaining === 0) {
            s.answered = true;
            // אם בינתיים לחצו Enter והתקדמו — לא מתקדמים שוב (אחרת תרגיל שלם מדולג)
            const at = s.i; setTimeout(() => { if (!s.done && s.i === at) s.next(); }, 600);
          }
        } else {
          b.classList.add('bad'); sel.b.classList.add('bad'); const sb = sel.b; sel = null;
          wrongOnce.add(enId); Sfx.play('wrong');
          setTimeout(() => { b.classList.remove('bad'); sb.classList.remove('bad', 'sel'); }, 400);
        }
      });
    },
  },

  /* ---- speaking: say the word (HE → spoken EN) ---- */
  say: {
    render(s, it, el) {
      const w = it.w;
      speakRender(s, it, el, {
        icon: '🎤', title: 'אמרו את המילה באנגלית', target: w.word, sentence: false,
        head: `<div class="big-he">${esc(w.he)}</div><div class="pos">${POS[w.pos] || ''} · ${w.word.length} אותיות</div>
               <div class="hint-out" id="sp-hintout"></div>
               <div class="center small muted">אפשר לומר את המילה לבד או בתוך משפט קצר — שניהם ייחשבו</div>`,
        hint: { label: '💡 רמז — להשמיע את המילה', run: () => { $('#sp-hintout').innerHTML = `<span class="en">${esc(w.word)}</span>`; TTS.speak(w.word); } },
      });
    },
    key: speakKey,
  },

  /* ---- speaking: listen & repeat ---- */
  repeat: {
    render(s, it, el) {
      const w = it.w;
      speakRender(s, it, el, {
        icon: '🗣️', title: 'הקשיבו וחזרו אחרי הקריין', target: w.word, sentence: false,
        head: `<div class="big-word">${esc(w.word)}</div><div class="pos">${POS[w.pos] || ''} — ${esc(w.he)}</div>${speakBtn(w.word, { auto: true })}`,
        replay: w.word,
      });
    },
    key: speakKey,
  },

  /* ---- speaking: read a sentence aloud ---- */
  read: {
    render(s, it, el) {
      const w = it.w;
      speakRender(s, it, el, {
        icon: '📢', title: 'קראו את המשפט בקול רם', target: w.exEn, sentence: true,
        head: `<div class="read-sent" dir="ltr">${highlightWord(w.exEn, w.word)}</div>
               ${Store.state.settings.showExHe && w.exHe ? `<div class="center muted small">${esc(w.exHe)}</div>` : ''}`,
        replay: w.exEn,
      });
    },
    key: speakKey,
  },

  /* ---- flashcard (review) ---- */
  flash: {
    render(s, it, el) {
      const w = it.w; const p = Prog.get(w.id) || {};
      const frontEn = Store.state.settings.reviewFront === 'he' ? false : Store.state.settings.reviewFront === 'mix' ? Math.random() < .5 : true;
      el.style.minHeight = '0'; el.style.padding = '0'; el.style.border = '0'; el.style.background = 'transparent'; el.style.boxShadow = 'none';
      const front = frontEn ? `<div class="big-word">${esc(w.word)}</div><div class="pos">${POS[w.pos] || ''}</div>${speakBtn(w.word, { auto: true })}` : `<div class="big-he">${esc(w.he)}</div><div class="pos">${POS[w.pos] || ''}</div>`;
      const back = `<div class="big-word" style="font-size:2rem">${esc(w.word)}</div><div class="pos">${POS[w.pos] || ''}</div><div class="big-he" style="font-size:1.5rem">${esc(w.he)}</div>${exampleBlock(w)}${p.note ? `<div class="small muted">📝 ${esc(p.note)}</div>` : ''}`;
      el.innerHTML = `<div class="flash-wrap"><div class="flash" id="fl">
          <div class="face front">${front}<div class="hintflip">לחצו או רווח כדי להפוך</div></div>
          <div class="face back">${back}</div>
        </div></div>
        <div id="fl-rate" class="hidden">
          <div class="center small muted" style="margin-top:.8rem">עד כמה זכרתם?</div>
          <div class="rate-row">
            <button class="rate-btn again" data-q="0">שוב <small>${fmtInterval(Prog.previewInterval(w.id, 0))}</small><small class="kbd">1</small></button>
            <button class="rate-btn hard" data-q="1">קשה <small>${fmtInterval(Prog.previewInterval(w.id, 1))}</small><small class="kbd">2</small></button>
            <button class="rate-btn good" data-q="2">טוב <small>${fmtInterval(Prog.previewInterval(w.id, 2))}</small><small class="kbd">3</small></button>
            <button class="rate-btn easy" data-q="3">קל <small>${fmtInterval(Prog.previewInterval(w.id, 3))}</small><small class="kbd">4</small></button>
          </div>
        </div>
        <div class="center" style="margin-top:.8rem"><button class="btn primary lg" id="fl-flip">הפוך <span class="kbd">Space</span></button></div>`;
      const flip = () => {
        if (this.flipped) return; this.flipped = true;
        $('#fl').classList.add('flipped'); $('#fl-rate').classList.remove('hidden'); $('#fl-flip').classList.add('hidden'); Sfx.play('flip');
        if (!frontEn && Store.state.settings.autoPlay) TTS.speak(w.word);
      };
      this.flipped = false; this._flip = flip;
      $('#fl').onclick = flip; $('#fl-flip').onclick = flip;
      $$('[data-q]', el).forEach(b => b.onclick = () => this.rate(s, w, +b.dataset.q));
      el.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); TTS.speak(b.dataset.say); });
    },
    rate(s, w, q) {
      if (s.answered) return; s.answered = true;
      const correct = q > 0;
      s.results.push({ id: w.id, correct });
      const st = s.wordStats.get(w.id) || { c: 0, w: 0 }; if (correct) st.c++; else st.w++; s.wordStats.set(w.id, st);
      Store.state.totals.reviews++; Hist.add('rev'); Hist.add(correct ? 'c' : 'w');
      XP.add(q === 0 ? 2 : q === 1 ? 6 : 10);
      Prog.rate(w.id, q);
      Sfx.play(correct ? 'correct' : 'wrong');
      if (q === 0 && s.retry && !s.retried.has(w.id)) { s.retried.add(w.id); s.queue.push({ type: 'flash', w, isRetry: true }); }
      s.next();
    },
    key(s, e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!this.flipped) this._flip(); else if (e.key === 'Enter') this.rate(s, s.current().w, 2); return; }
      if (this.flipped && ['1', '2', '3', '4'].includes(e.key)) this.rate(s, s.current().w, +e.key - 1);
    },
  },
};

/* ---------- shared MC helpers ---------- */
function mcBind(s, el, w, { speakOnAnswer = false } = {}) {
  const btns = $$('.opt', el);
  btns.forEach(b => b.onclick = () => {
    if (s.answered) return;
    const ok = b.dataset.id === w.id;
    btns.forEach(x => { x.disabled = true; if (x.dataset.id === w.id) x.classList.add('correct'); });
    if (!ok) b.classList.add('wrong');
    if (speakOnAnswer && ok && Store.state.settings.autoPlay) TTS.speak(w.word);
    s.report(ok);
  });
}
function mcKey(s, e) {
  if (s.answered) return;
  if (['1', '2', '3', '4'].includes(e.key)) { const b = $$('.opt', s.exEl)[+e.key - 1]; if (b) b.click(); }
}
function typeCheck(s, w, inp, form) {
  if (s.answered) return;
  if (guardHebrew(inp)) return;            // נכתב בעברית — לא בודקים ולא נחשב טעות
  const target = normalize(form || w.word), typed = normalize(inp.value);
  if (!typed) { inp.focus(); return; }
  let ok = typed === target, almost = false;
  const alts = w.word.includes('/') ? w.word.split('/').map(normalize) : [];
  if (!ok && alts.includes(typed)) ok = true;
  // בביטויים ("How do you say...?") לא דורשים להקליד בדיוק את סימני הפיסוק, ו-cafe = café
  if (!ok && looseForm(typed) && looseForm(typed) === looseForm(target)) ok = true;
  if (!ok && Store.state.settings.typoTolerance && target.length >= 5 && levenshtein(typed, target) === 1) { ok = true; almost = true; }
  inp.classList.add(ok ? 'correct' : 'wrong'); inp.disabled = true;
  if (ok && Store.state.settings.autoPlay) TTS.speak(w.word);
  s.report(ok, { typed: inp.value, almost });
}
function typeHint(s, w, form) {
  const target = form || w.word; s.hintLevel = Math.min(target.length, (s.hintLevel || 0) + 1);
  const shown = target.split('').map((ch, i) => i < s.hintLevel ? ch : (ch === ' ' ? ' ' : '_')).join('');
  $('#ty-hint').textContent = shown;
  if (s.hintLevel === 1) XP.add(-2);
  $('#ty-in').focus();
}

/* ---------- speaking engine (משותף ל-say / repeat / read) ---------- */
function speakKey(s, e) {
  if (s.answered) return;
  if (e.key === ' ') { e.preventDefault(); const b = $('#sp-mic'); if (b && !b.disabled) b.click(); return; }
  if (e.key === 'Enter') { e.preventDefault(); const r = $('#sp-again') || $('#sp-give'); if (r) r.click(); }
}

function speakRender(s, it, el, cfg) {
  const w = it.w, set = Store.state.settings;
  const maxAtt = clamp(set.speechAttempts || 3, 1, 5);
  const st = { att: 0, best: 0, heard: '', marks: [], busy: false, hinted: false, rec: false, mode: Speech.mode() };

  el.innerHTML = `<div class="prompt-type">${cfg.icon} ${cfg.title}${it.isRetry ? ' <span class="badge warn">חזרה על טעות</span>' : ''}</div>
    ${cfg.head}
    <div class="speak-area">
      <button class="mic-btn" id="sp-mic" type="button" aria-label="דברו"><span class="mi">🎤</span><i class="pulse"></i></button>
      <div class="mic-msg" id="sp-msg"></div>
      <div class="heard" id="sp-heard" dir="ltr"></div>
      <div id="sp-res"></div>
    </div>
    <div class="tools" id="sp-tools">
      ${cfg.replay ? `<button class="btn" id="sp-replay">🔊 להשמיע שוב</button>` : ''}
      ${cfg.hint ? `<button class="btn" id="sp-hint">${cfg.hint.label}</button>` : ''}
      <button class="btn" id="sp-skip">${cfg.sentence || cfg.replay ? 'דילוג' : 'לא יודע/ת'}</button>
    </div>`;

  const mic = $('#sp-mic'), msg = $('#sp-msg'), heardEl = $('#sp-heard'), res = $('#sp-res');
  const idleMsg = () => `לחצו על המיקרופון ודברו <span class="kbd">רווח</span>`;
  msg.innerHTML = idleMsg();

  if (Speech.insecure()) {
    res.innerHTML = `<div class="sp-note warn">⚠️ פתחתם את הקובץ ישירות, ולכן ייתכן שהדפדפן יחסום את המיקרופון.
      אם זה קורה — סגרו והפעילו את הקיצור <b>NY English Master</b> שבתיקיית התוכנה.</div>`;
  }

  const setLive = on => { mic.classList.toggle('live', on); mic.querySelector('.mi').textContent = on ? '⏹' : '🎤'; };
  const tools = $('#sp-tools');

  /* --- סיום התרגיל --- */
  const finishEx = (ok, score) => {
    Speech.stopAll(); setLive(false); mic.disabled = true; tools.innerHTML = '';
    msg.innerHTML = st.att ? `הושלם ב-${st.att} ${st.att === 1 ? 'נסיון' : 'נסיונות'}` : '';
    heardEl.textContent = '';
    s.report(ok, { heard: st.heard, almost: ok && (st.att > 1 || st.hinted), score });
  };

  /* --- הצגת תוצאה --- */
  const showScore = r => {
    const pass = r.score >= Speech.pass(), stars = Speech.stars(r.score);
    const cls = pass ? 'ok' : r.score >= 45 ? 'mid' : 'bad';
    const lab = r.score >= 92 ? 'הגייה מצוינת!' : r.score >= Speech.pass() ? 'הגייה טובה' : r.score >= 45 ? 'קרוב — עוד נסיון' : 'לא זוהה נכון';
    let detail;
    if (cfg.sentence) {
      const toks = spTokens(cfg.target).filter(t => t.norm);
      detail = `<div class="sent-marks" dir="ltr">${toks.map((t, i) => {
        const sc = r.marks[i] ? r.marks[i].score : 0;
        return `<span class="mk ${sc >= 80 ? 'g' : sc >= 50 ? 'y' : 'r'}">${esc(t.raw)}</span>`;
      }).join(' ')}</div><div class="small muted">ירוק = נקלט נכון · אדום = לא נקלט</div>`;
    } else {
      detail = `<div class="small muted">נשמע כמו: <span class="en">${esc(r.heard) || '—'}</span></div>`;
    }
    res.innerHTML = `<div class="sp-score ${cls}">
        <div class="ring" style="--p:${r.score}"><span>${r.score}<i>%</i></span></div>
        <div class="sp-meta"><div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <div class="lab">${lab}</div>${detail}</div>
      </div>`;
    Sfx.play(pass ? 'correct' : 'wrong');
  };

  /* --- ניקוד ומעבר לשלב הבא --- */
  const grade = r => {
    if (r.score >= st.best) { st.best = r.score; st.heard = r.heard; st.marks = r.marks; }
    Prog.recordSpeech(w.id, r.score);
    showScore(r);
    const pass = r.score >= Speech.pass();
    if (pass) return finishEx(true, r.score);
    if (st.att >= maxAtt) return finishEx(false, st.best);
    msg.innerHTML = `נסיון ${st.att} מתוך ${maxAtt}`;
    tools.innerHTML = `<button class="btn primary" id="sp-again">🎤 נסיון נוסף <span class="kbd">Enter</span></button>
      <button class="btn" id="sp-model">🔊 איך זה נשמע נכון</button>
      <button class="btn" id="sp-give" >מספיק, המשך</button>`;
    $('#sp-again').onclick = () => { res.innerHTML = ''; heardEl.textContent = ''; msg.innerHTML = idleMsg(); tools.innerHTML = ''; attempt(); };
    $('#sp-model').onclick = () => TTS.speak(cfg.target, { rate: 0.75 });
    $('#sp-give').onclick = () => finishEx(false, st.best);
  };

  /* --- מהלך נסיון בודד --- */
  async function attempt() {
    if (st.busy || s.answered) return;
    st.busy = true; st.att++;
    setLive(true); heardEl.textContent = ''; res.innerHTML = '';
    msg.innerHTML = '🎙️ מקשיב… דברו עכשיו';
    const opts = {
      maxMs: cfg.sentence ? 15000 : 7000,
      onStatus: t => { msg.innerHTML = t; },
      onSpeech: () => { msg.innerHTML = '…שומע אתכם'; },
      onInterim: t => { heardEl.textContent = t; },
    };
    const r = st.mode === 'local'
      ? await Local.listen({ ...opts, multi: cfg.sentence })
      : await ASR.listen(opts);
    st.busy = false;
    // ההאזנה בוטלה, או שהמשתמש כבר דילג / עבר לתרגיל אחר בזמן ההאזנה —
    // התוצאה המאוחרת לא שייכת לכאן (בעבר היא נרשמה ועצרה את המיקרופון של התרגיל הבא)
    if (r.error === 'aborted' || s.done || s.answered || s.current() !== it) return;
    setLive(false);
    if (r.ok) return grade(scoreSpoken(cfg.target, r.results, { sentence: cfg.sentence }));
    // כשל: לא שורפים נסיון על בעיה טכנית
    st.att = Math.max(0, st.att - 1);
    // שירות הזיהוי לא מחזיר תשובה (חסום/אופליין) — אין טעם לנסות שוב
    if ((r.error === 'network' || r.error === 'no-service') && st.mode !== 'local' && Local.supported) {
      st.mode = 'local';
      Store.state.settings.speechMode = 'local'; Store.save();   // נשאר כך גם בהמשך
      toast('השירות של גוגל חסום — עוברים למנוע הזיהוי המקומי', 'warn', 5000);
      msg.innerHTML = idleMsg();
      res.innerHTML = `<div class="sp-note">${Speech.errText(r.error)}</div>`;
      st.att = Math.max(0, st.att - 1);
      attempt();            // ממשיכים מיד עם המנוע המקומי
      return;
    }
    msg.innerHTML = Speech.errText(r.error);
    if (['not-allowed', 'service-not-allowed', 'unsupported', 'start-failed'].includes(r.error)) {
      tools.innerHTML = `<button class="btn" id="sp-give">לדלג על התרגיל</button>`;
      $('#sp-give').onclick = () => finishEx(false, 0);
    } else if (ASR.emptyStreak >= 3 && st.mode !== 'local' && Local.supported) {
      // נכשל שוב ושוב — מציעים את המנוע המקומי במקום להשאיר אותו תקוע
      tools.innerHTML = `<button class="btn primary" id="sp-tolocal">💻 מעבר לזיהוי מקומי</button>
        <button class="btn" id="sp-give">דילוג</button>`;
      $('#sp-tolocal').onclick = () => {
        st.mode = 'local'; Store.state.settings.speechMode = 'local'; Store.save();
        ASR.emptyStreak = 0; res.innerHTML = ''; tools.innerHTML = '';
        msg.innerHTML = idleMsg();
        toast('עברנו למנוע הזיהוי המקומי', 'success');
      };
      $('#sp-give').onclick = () => finishEx(false, st.best);
    }
  }

  mic.onclick = () => {
    if (s.answered) return;
    if (st.busy) { if (st.mode === 'local') Local.stop(); else ASR.stop(); return; }   // סיום מוקדם
    attempt();
  };
  if ($('#sp-replay')) $('#sp-replay').onclick = () => TTS.speak(cfg.target);
  if ($('#sp-hint')) $('#sp-hint').onclick = e => {
    if (st.hinted) { cfg.hint.run(); return; }
    st.hinted = true; XP.add(-2); e.target.disabled = true; cfg.hint.run();
  };
  $('#sp-skip').onclick = () => finishEx(false, st.best);
}

/* ---------- Session builders ---------- */
const Learn = {
  start({ level, cat, count, title }) {
    const cand = Prog.newCandidates({ level, cat });
    if (!cand.length) { toast('אין מילים חדשות בבחירה הזו 🎉', 'success'); return false; }
    const batch = cand.slice(0, count);
    const items = batch.map(w => ({ type: 'intro', w }));
    // quiz phase: 2–3 exercises per word, interleaved
    const round1 = batch.map(w => ({ type: 'mc_en_he', w }));
    const round2 = batch.map(w => ({ type: rnd(['mc_he_en', 'listen']), w }));
    const round3 = batch.map(w => ({ type: (w.exEn && wordFormIn(w.exEn, w.word) && Math.random() < .5) ? 'blank' : (w.word.length <= 9 && Math.random() < .4 ? 'scramble' : 'type'), w }));
    items.push(...shuffle(round1), ...shuffle(round2), ...shuffle(round3));
    const s = new Session({ mode: 'learn', items, title: title || `למידה: ${count} מילים חדשות`, container: $('#main'), retry: true });
    s.onAgain = () => App.navigate('learn');
    s.render();
    return true;
  },
};
const Review = {
  start({ limit, mode } = {}) {
    let due = Prog.dueList();
    if (!due.length) { toast('אין מילים לחזרה כרגע 🎉', 'success'); return false; }
    // מילים שכבר עלו בשעה האחרונה (למשל בסבב הקודם) — לסוף התור, כדי שסבבים רצופים יביאו מילים אחרות.
    // הן עדיין יופיעו אם אין מספיק מילים אחרות לחזרה.
    const now = Date.now(), seenAt = w => (Prog.get(w.id) || {}).last || 0;
    due = [...due.filter(w => now - seenAt(w) > 60 * MIN), ...due.filter(w => now - seenAt(w) <= 60 * MIN).sort((a, b) => seenAt(a) - seenAt(b))];
    due = due.slice(0, limit || Store.state.settings.dailyReview);
    mode = mode || Store.state.settings.reviewMode;
    const items = due.map(w => ({ type: mode === 'flash' ? 'flash' : pickType(w), w }));
    const s = new Session({ mode: 'review', items, title: `חזרה: ${due.length} מילים`, container: $('#main') });
    s.onAgain = () => { if (!Review.start()) App.navigate('home'); };
    s.render();
    return true;
  },
};
function pickType(w) {
  const pool = MIX_POOL.filter(t => t !== 'blank' || (w.exEn && wordFormIn(w.exEn, w.word))).filter(t => t !== 'scramble' || w.word.length <= 10);
  return rnd(pool);
}
const Practice = {
  start({ words, type, title, count }) {
    if (!words || words.length < 4) { toast('צריך לפחות 4 מילים בשביל תרגול', 'error'); return false; }
    if (SPEECH_TYPES.includes(type)) {
      if (!Speech.available()) { toast('תרגילי דיבור אינם זמינים — בדקו את ההגדרות והמיקרופון', 'error', 4000); return false; }
      const fit = words.filter(w => speechFits(type, w));
      if (fit.length < 3) { toast(type === 'read' ? 'אין מספיק מילים עם משפט דוגמה בבחירה הזו' : 'אין מספיק מילים מתאימות לתרגיל דיבור', 'error', 4000); return false; }
      words = fit;
    }
    // קודם המילים שתורגלו הכי מזמן (או אף פעם) — כך סבבים רצופים עוברים על מילים אחרות ולא מגרילים שוב את אותן מילים
    const seenAt = w => (Prog.get(w.id) || {}).last || 0;
    words = shuffle(shuffle(words).sort((a, b) => seenAt(a) - seenAt(b)).slice(0, count || words.length));
    let items;
    if (type === 'match') {
      // קבוצות של עד 5, בלי שתי מילים עם אותו תרגום / אותו כתיב באותה קבוצה
      // (אחרת אי אפשר לדעת איזה תרגום שייך לאיזו מילה)
      const groups = [];
      for (const w of words) {
        let g = groups.find(g => g.length < 5 && !g.some(x => sameMeaning(x, w)));
        if (!g) groups.push(g = []);
        g.push(w);
      }
      items = groups.filter(g => g.length >= 3).map(g => ({ type: 'match', ws: g }));
      if (!items.length) items.push({ type: 'match', ws: groups.sort((a, b) => b.length - a.length)[0] });
    } else if (type === 'mixed') items = words.map(w => ({ type: pickType(w), w }));
    else items = words.map(w => ({ type: (type === 'blank' && !(w.exEn && wordFormIn(w.exEn, w.word))) ? 'type' : (type === 'scramble' && w.word.length > 12) ? 'type' : type, w }));
    const s = new Session({ mode: 'practice', items, title: title || `תרגול: ${EX_TYPES[type].name}`, container: $('#main') });
    s.onAgain = () => Practice.start({ words, type, title, count });
    s.render();
    return true;
  },
};
