'use strict';
/* ============================================================
   NY English Master — האזנה: ספריית שיחות עם תמלול, תרגום ופירוק מילה-מילה
   השיחות מגיעות מהשרת (library_server.js): שיחות שנכתבו מראש + שיחות ש-Gemini יוצר ברקע.
   ההשמעה היא בקולות של המחשב, דובר-דובר, עם האטה וחזרה על משפט.
   נפרד מאוצר המילים: ההתקדמות נשמרת ב-Store.state.library.
   ============================================================ */
const LB_TOPICS = {
  daily: 'יומיום', friends: 'חברים', family: 'משפחה', food: 'אוכל', shopping: 'קניות', travel: 'טיולים ונסיעות',
  work: 'עבודה', study: 'לימודים', health: 'בריאות', sport: 'ספורט', hobbies: 'תחביבים', tech: 'טכנולוגיה',
  city: 'עיר ושכנים', feelings: 'רגשות', plans: 'תוכניות', culture: 'תרבות', nature: 'טבע ומזג אוויר',
};
const LB_ROLES = {
  n: 'שם עצם', v: 'פועל', be: 'פועל be', aux: 'פועל עזר', adj: 'תואר', adv: 'תואר הפועל', pron: 'כינוי',
  prep: 'מילת יחס', det: 'מילית / יידוע', conj: 'מילת חיבור', int: 'קריאה', num: 'מספר', q: 'מילת שאלה',
  neg: 'שלילה', part: 'מילית', phr: 'ביטוי', name: 'שם',
};
const LB_SPEEDS = [0.6, 0.75, 0.9, 1];

/* ---------- נתונים מהשרת ---------- */
const Lib = {
  list: null, cache: new Map(),
  st() { return Store.state.library; },
  async loadList(force) {
    if (this.list && !force) return this.list;
    const r = await fetch('/library/list', { cache: 'no-store' });
    const list = await r.json();
    // מספור קבוע בתוך כל רמה: קודם השיחות שנכתבו ידנית, אחר כך לפי סדר היצירה.
    // שיחה חדשה תמיד מקבלת את המספר הבא — המספרים של הקיימות לא זזים.
    const rank = c => (c.src === 'core' ? '0' : '1') + c.id;
    list.sort((a, b) => a.level - b.level || (rank(a) < rank(b) ? -1 : 1));
    const cnt = {}; list.forEach(c => { c.num = cnt[c.level] = (cnt[c.level] || 0) + 1; });
    this.list = list;
    return this.list;
  },
  async conv(id) {
    if (this.cache.has(id)) return this.cache.get(id);
    const r = await fetch('/library/conv/' + id, { cache: 'no-store' });
    if (!r.ok) throw new Error('not found');
    const c = await r.json(); this.cache.set(id, c); return c;
  },
  heard(id) { return !!this.st().heard[id]; },
  test(id) { return this.st().tests[id] || null; },
  meta(id) { return (this.list || []).find(x => x.id === id) || null; },
  mins(words) { return Math.max(1, Math.round(words / 125)); },
  async genStatus() { try { return await (await fetch('/library/gen/status', { cache: 'no-store' })).json(); } catch (e) { return null; } },
  async genCmd(cmd) { try { return await (await fetch('/library/gen/' + cmd, { method: 'POST' })).json(); } catch (e) { return null; } },
};

/* ---------- קולות: קול שונה לכל דובר ---------- */
function lbVoices(speakers) {
  const vs = TTS.voices || [];
  const local = vs.filter(v => !TTS.isOnline(v)), pool = local.length ? local : vs;
  const F = /zira|aria|jenny|hazel|susan|samantha|libby|sonia|emma|ava|michelle|female|google us english|google uk english female/i;
  const M = /david|mark|guy|george|ryan|brian|andrew|christopher|eric|male|google uk english male/i;
  const fem = pool.filter(v => F.test(v.name)), mal = pool.filter(v => M.test(v.name) && !F.test(v.name));
  const used = new Set();
  return speakers.map((s, i) => {
    const prefer = s.g === 'f' ? fem : mal, other = pool.filter(v => !used.has(v.name));
    let v = prefer.find(x => !used.has(x.name)) || prefer[0] || other[0] || pool[0] || null;
    if (v) used.add(v.name);
    // אם אין קול מתאים, משנים את גובה הקול כדי להבדיל בין הדוברים
    const sameAsOther = i === 1 && v && used.size === 1;
    const pitch = (s.g === 'f' ? (fem.includes(v) ? 1 : 1.2) : (mal.includes(v) ? 1 : 0.8)) * (sameAsOther ? (s.g === 'f' ? 1.1 : 0.9) : 1);
    return { voiceName: v ? v.name : '', pitch };
  });
}

/* ---------- המסכים ---------- */
Views.library = {
  page: 60, filt: { level: 0, topic: '', hideHeard: false, q: '' },
  render(el, params) {
    if (params && params.id) return this.player(el, params.id, params.test);
    this.listView(el);
  },
  key(e) { return this._player ? this._player.key(e) : false; },

  /* ---- הספרייה ---- */
  async listView(el) {
    this._player = null;
    el.innerHTML = `<div class="view">
      <div class="page-head"><div><h1>🎧 האזנה</h1><p>שיחות אמיתיות באנגלית בכל הרמות, עם תמלול, תרגום לעברית ופירוק של כל מילה. אפשר להאט, לחזור על משפט וללחוץ על כל מילה.</p></div>
        <button class="btn primary lg" id="lb-random">🎲 שיחה אקראית</button></div>
      <div class="card lb-gen" id="lb-gen"><div class="muted small">בודק את מצב היצירה…</div></div>
      <div class="card mt lb-filters">
        <div class="chips" id="lb-lv"><button class="chip ${!this.filt.level ? 'active' : ''}" data-l="0">כל הרמות</button>${[1, 2, 3, 4, 5].map(l => `<button class="chip ${this.filt.level === l ? 'active' : ''}" data-l="${l}">${LEVELS[l].code} ${LEVELS[l].name}</button>`).join('')}</div>
        <div class="flex wrap mt">
          <select class="input" id="lb-topic" style="width:auto"><option value="">כל הנושאים</option>${Object.entries(LB_TOPICS).map(([k, v]) => `<option value="${k}" ${this.filt.topic === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <input class="input" id="lb-q" placeholder="🔍 חיפוש לפי שם או מספר השיחה" value="${esc(this.filt.q)}" style="flex:1;min-width:180px">
          <label class="flex" style="cursor:pointer"><input type="checkbox" id="lb-hide" ${this.filt.hideHeard ? 'checked' : ''}> להסתיר שיחות ששמעתי</label>
        </div>
      </div>
      <div id="lb-list" class="mt"><div class="muted">טוען…</div></div>
    </div>`;
    $$('[data-l]', el).forEach(b => b.onclick = () => { this.filt.level = +b.dataset.l; this.page = 60; this.listView(el); });
    $('#lb-topic', el).onchange = e => { this.filt.topic = e.target.value; this.page = 60; this.drawList(el); };
    $('#lb-hide', el).onchange = e => { this.filt.hideHeard = e.target.checked; this.page = 60; this.drawList(el); };
    $('#lb-q', el).oninput = debounce(e => { this.filt.q = e.target.value; this.page = 60; this.drawList(el); }, 250);
    $('#lb-random', el).onclick = () => {
      const pool = this.filtered().filter(c => !Lib.heard(c.id));
      const c = rnd(pool.length ? pool : this.filtered());
      if (c) App.navigate('library', { id: c.id }); else toast('אין שיחות בבחירה הזו');
    };
    try { await Lib.loadList(true); } catch (e) { $('#lb-list', el).innerHTML = '<div class="sp-note warn">לא הצלחתי לטעון את הספרייה. האזנה עובדת רק כשפותחים דרך הקיצור NY English Master (והשרת צריך להיות מעודכן — סגרו ופתחו את התוכנה).</div>'; return; }
    this.drawList(el);
    this.genPanel(el);
  },
  filtered() {
    const f = this.filt, q = f.q.trim().toLowerCase();
    return (Lib.list || []).filter(c => (!f.level || c.level === f.level) && (!f.topic || c.topic === f.topic) && (!f.hideHeard || !Lib.heard(c.id))
      && (!q || (c.title || '').toLowerCase().includes(q) || (c.titleHe || '').includes(q) || String(c.num) === q.replace('#', '')));
  },
  /** תיקייה לכל רמה, ובתוכה השיחות לפי המספר שלהן */
  open: new Set(), pages: {},
  card(c) {
    const t = Lib.test(c.id);
    return `<button class="card clickable lb-item ${Lib.heard(c.id) ? 'heard' : ''}" data-id="${c.id}">
          <div class="flex between"><span class="lb-num"><span class="badge lvl" style="background:${LEVELS[c.level].color}">${LEVELS[c.level].code}</span> <b dir="ltr">#${c.num}</b></span><span class="small muted">${c.src === 'core' ? '⭐ ' : ''}${Lib.mins(c.words)} דק'${Lib.heard(c.id) ? ' · ✓ נשמעה' : ''}</span></div>
          <b class="en" dir="ltr">${esc(c.title)}</b><span>${esc(c.titleHe || '')}</span>
          <div class="flex between"><span class="small muted">${esc(LB_TOPICS[c.topic] || c.topicHe || '')}</span>${t ? `<span class="lb-mast" title="${t.self ? 'דירוג ידני' : `מבחן: ${t.pct}%`}">${lbDots(t.lvl)} <span class="small">${t.self ? '✋ ' : ''}${LB_MASTERY[t.lvl].name}</span></span>` : '<span class="small muted lb-untested">טרם נבחנת</span>'}</div>
        </button>`;
  },
  drawList(el) {
    const box = $('#lb-list', el); if (!box) return;
    const all = this.filtered();
    const heardN = (Lib.list || []).filter(c => Lib.heard(c.id)).length;
    const levels = [1, 2, 3, 4, 5].filter(l => all.some(c => c.level === l));
    // בחרת רמה / חיפוש — התיקייה נפתחת לבד
    const autoOpen = !!this.filt.level || !!this.filt.q.trim() || levels.length === 1;
    box.innerHTML = `<div class="flex between wrap small muted mb"><span>${all.length.toLocaleString()} שיחות${heardN ? ` · שמעת ${heardN}` : ''}</span><span>⭐ = נכתבה ונבדקה ידנית · <span class="lb-dots l3"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i></span> = רמת הבקיאות שלך (✋ = דירוג ידני)</span></div>
      ${levels.length ? levels.map(l => {
        const cs = all.filter(c => c.level === l), open = autoOpen || this.open.has(l), page = this.pages[l] || 60;
        const heard = cs.filter(c => Lib.heard(c.id)).length, tested = cs.map(c => Lib.test(c.id)).filter(Boolean);
        const avg = tested.length ? (tested.reduce((a, t) => a + t.lvl, 0) / tested.length).toFixed(1) : '';
        return `<div class="card lb-folder ${open ? 'open' : ''}">
          <button class="lb-fhead" data-fold="${l}"><span class="lb-fico">${open ? '📂' : '📁'}</span><span class="badge lvl" style="background:${LEVELS[l].color}">${LEVELS[l].code}</span><b>${LEVELS[l].name}</b>
            <span class="grow small muted">${cs.length.toLocaleString()} שיחות${heard ? ` · שמעת ${heard}` : ''}${tested.length ? `  · מדורגות ${tested.length} (ממוצע ${avg}/5)` : ''}</span><span class="lb-farrow">${open ? '▲' : '▼'}</span></button>
          ${open ? `<div class="lb-grid mt">${cs.slice(0, page).map(c => this.card(c)).join('')}</div>
            ${cs.length > page ? `<div class="center mt"><button class="btn" data-more="${l}">הצג עוד (${cs.length - page})</button></div>` : ''}` : ''}
        </div>`;
      }).join('') : '<div class="empty"><div class="ico">🎧</div>אין שיחות בבחירה הזו (עדיין)</div>'}`;
    $$('[data-id]', box).forEach(b => b.onclick = () => App.navigate('library', { id: b.dataset.id }));
    $$('[data-fold]', box).forEach(b => b.onclick = () => { const l = +b.dataset.fold; if (this.open.has(l)) this.open.delete(l); else this.open.add(l); this.drawList(el); });
    $$('[data-more]', box).forEach(b => b.onclick = () => { const l = +b.dataset.more; this.pages[l] = (this.pages[l] || 60) + 120; this.drawList(el); });
  },
  /** לוח היוצר: כמה שיחות נוצרו, ומתג התחלה / עצירה */
  async genPanel(el) {
    const box = $('#lb-gen', el); if (!box) return;
    const s = await Lib.genStatus();
    if (!$('#lb-gen', el)) return;
    if (!s) { box.innerHTML = '<div class="muted small">היוצר לא זמין (צריך להפעיל מחדש את התוכנה).</div>'; return; }
    const pct = Math.round(100 * s.done / s.target);
    const state = !s.hasKey ? '⚠️ לא נמצא מפתח Gemini בהגדרות העוזר'
      : s.running ? (s.waiting === 'shabbat' ? '🕯️ שבת שלום — היצירה ממשיכה במוצאי שבת ב-20:00' : s.waiting === 'quota' ? `⏳ ${esc(s.err || 'הגענו למגבלה היומית של Gemini — ממשיך לבד כשהיא מתחדשת')}` : s.waiting ? `⏳ ${esc(s.err)}` : `✨ יוצר שיחות עכשיו${s.avgMs ? ` · כ-${Math.round(s.avgMs / 1000)} שניות לשיחה` : ''}`)
      : s.done >= s.target ? '🎉 כל השיחות נוצרו' : '⏸ היצירה עצורה';
    box.innerHTML = `<div class="flex between wrap"><div><b>שיחות שנוצרו: ${s.done.toLocaleString()} / ${s.target.toLocaleString()}</b>${s.today ? ` <span class="small muted">· היום: ${s.today}</span>` : ''}
        <div class="small muted">${state}</div>${s.err && !s.waiting && s.running ? `<div class="small">${esc(s.err)}</div>` : ''}</div>
      ${s.hasKey && s.done < s.target ? `<button class="btn ${s.running ? '' : 'primary'}" id="lb-gen-btn">${s.running ? '⏸ לעצור את היצירה' : '▶ להתחיל ליצור שיחות'}</button>` : ''}</div>
      <div class="progress mt"><i style="width:${pct}%"></i></div>
      <div class="small muted mt">השיחות נוצרות ב-Gemini (בחינם, דרך המפתח שבעוזר) — כ-13KB אינטרנט לשיחה, בלי להעמיס על המחשב. היצירה ממשיכה גם כשחלון התוכנה סגור או כשהמחשב נעול.</div>`;
    const b = $('#lb-gen-btn', el);
    if (b) b.onclick = async () => { b.disabled = true; await Lib.genCmd(s.running ? 'stop' : 'start'); this.genPanel(el); };
    clearTimeout(this._gt);
    this._gt = setTimeout(async () => {
      if (App.view !== 'library' || this._player) return;
      const before = s.done; await this.genPanel(el);
      const now = await Lib.genStatus();
      if (now && now.done !== before) { await Lib.loadList(true); this.drawList(el); }
    }, 15000);
  },

  /* ---- הנגן ---- */
  async player(el, id, test) {
    el.innerHTML = '<div class="view"><div class="muted">טוען את השיחה…</div></div>';
    let c;
    try { c = await Lib.conv(id); } catch (e) { el.innerHTML = '<div class="view"><div class="sp-note warn">השיחה לא נמצאה.</div><button class="btn mt" data-nav="library">← לספרייה</button></div>'; return; }
    if (!Lib.list) { try { await Lib.loadList(); } catch (e) { /* המספור פשוט לא יוצג */ } }
    const P = this._player = new LbPlayer(c, el);
    P.render();
    if (test) lbOfferTest(c);
  },
};

/* ---------- נגן שיחה ---------- */
class LbPlayer {
  constructor(c, el) {
    this.c = c; this.el = el; this.i = 0; this.playing = false; this.gen = 0;
    const st = Store.state.library;
    this.speed = st.speed || 0.9; this.mode = st.mode || 'cont';
    this.show = { en: st.showEn !== false, he: st.showHe !== false, w: !!st.showW };
    this.voices = lbVoices(c.speakers);
    this.played = new Set();
    const pos = st.pos[c.id]; if (pos != null && pos < c.lines.length) this.i = pos;
  }
  save() { const st = Store.state.library; st.speed = this.speed; st.mode = this.mode; st.showEn = this.show.en; st.showHe = this.show.he; st.showW = this.show.w; st.pos[this.c.id] = this.i; Store.save(); }
  render() {
    const c = this.c;
    this.el.innerHTML = `<div class="view lbp">
      <div class="flex between wrap"><button class="btn ghost sm" id="lbp-back">→ לספרייה</button>
        <span class="flex wrap"><span class="small muted">${c.src === 'core' ? '⭐ נכתבה ונבדקה ידנית' : 'נוצרה ב-Gemini'} · ${c.words} מילים · כ-${Lib.mins(c.words)} דק'</span>
        ${(() => { const t = Lib.test(c.id); return t ? `<span class="lb-mast" title="${t.self ? 'דירוג ידני' : `המבחן האחרון: ${t.pct}%`}">${lbDots(t.lvl)} <span class="small">${t.self ? '✋ ' : ''}${LB_MASTERY[t.lvl].name}</span></span>` : ''; })()}
        <button class="btn sm" id="lbp-test">📝 מבחן / דירוג</button></span></div>
      <div class="page-head mt"><div><div class="flex"><span class="badge lvl" style="background:${LEVELS[c.level].color}">${LEVELS[c.level].code}</span>${Lib.meta(c.id) ? `<b dir="ltr">#${Lib.meta(c.id).num}</b>` : ''}<span class="small muted">${esc(LB_TOPICS[c.topic] || c.topicHe || '')}</span></div>
        <h1 class="en" dir="ltr" style="text-align:right">${esc(c.title)}</h1><p>${esc(c.titleHe || '')}</p></div>
        <div class="lbp-speakers">${c.speakers.map((s, k) => `<span class="lbp-sp s${k}">${s.g === 'f' ? '👩' : '👨'} ${esc(s.name)}</span>`).join('')}</div></div>
      <div class="lbp-bar card">
        <div class="lbp-ctrl">
          <button class="btn icon" id="lbp-prev" title="המשפט הקודם (↑)">⏮</button>
          <button class="btn primary lbp-play" id="lbp-play" title="נגן / עצור (רווח)">▶</button>
          <button class="btn icon" id="lbp-next" title="המשפט הבא (↓)">⏭</button>
          <button class="btn icon" id="lbp-rep" title="לחזור על המשפט (R)">🔁</button>
        </div>
        <div class="chips">${LB_SPEEDS.map(s => `<button class="chip ${this.speed === s ? 'active' : ''}" data-sp="${s}">×${s}</button>`).join('')}</div>
        <div class="chips">
          <button class="chip ${this.mode === 'line' ? 'active' : ''}" id="lbp-mode" title="לעצור אחרי כל משפט">✋ משפט-משפט</button>
          <button class="chip ${this.show.en ? 'active' : ''}" data-tg="en">אנגלית</button>
          <button class="chip ${this.show.he ? 'active' : ''}" data-tg="he">עברית</button>
          <button class="chip ${this.show.w ? 'active' : ''}" data-tg="w">🔎 פירוק מילים</button>
        </div>
        <div class="progress thin"><i id="lbp-prog"></i></div>
      </div>
      <div class="lbp-lines" id="lbp-lines">${c.lines.map((l, k) => this.lineHtml(l, k)).join('')}</div>
      <div id="lbp-end"></div>
    </div>`;
    const $e = s => $(s, this.el);
    $e('#lbp-back').onclick = () => { this.stop(); App.navigate('library'); };
    $e('#lbp-test').onclick = () => { this.stop(); lbOfferTest(c); };
    $e('#lbp-play').onclick = () => this.toggle();
    $e('#lbp-prev').onclick = () => this.go(this.i - 1);
    $e('#lbp-next').onclick = () => this.go(this.i + 1);
    $e('#lbp-rep').onclick = () => this.go(this.i);
    $e('#lbp-mode').onclick = e => { this.mode = this.mode === 'line' ? 'cont' : 'line'; e.target.classList.toggle('active', this.mode === 'line'); this.save(); };
    $$('[data-sp]', this.el).forEach(b => b.onclick = () => { this.speed = +b.dataset.sp; $$('[data-sp]', this.el).forEach(x => x.classList.toggle('active', x === b)); this.save(); if (this.playing) this.go(this.i); });
    $$('[data-tg]', this.el).forEach(b => b.onclick = () => { const k = b.dataset.tg; this.show[k] = !this.show[k]; b.classList.toggle('active', this.show[k]); this.applyShow(); this.save(); });
    this.bindLines();
    this.applyShow();
    this.mark();
  }
  lineHtml(l, k) {
    const sp = this.c.speakers[l.s] || { name: '?' };
    const words = l.en.split(/(\s+)/).map(t => /\s/.test(t) ? t : `<span class="lbw" data-w="${esc(t)}">${esc(t)}</span>`).join('');
    return `<div class="lbp-line s${l.s}" data-i="${k}">
      <div class="lbp-who">${esc(sp.name)}</div>
      <div class="lbp-body">
        <div class="lbp-en" dir="ltr">${words}</div>
        <div class="lbp-he">${esc(l.he)}</div>
        <div class="lbp-w">${l.w ? this.wHtml(l.w) : `<button class="btn sm ghost" data-bd="${k}">🔎 לפרק את המשפט</button>`}</div>
      </div>
      <button class="btn icon sm ghost lbp-say" data-pl="${k}" title="להשמיע את המשפט">🔊</button>
    </div>`;
  }
  wHtml(w) { return `<div class="lbw-grid" dir="ltr">${w.map(x => `<span class="lbw-chip r-${x[2]}"><b>${esc(x[0])}</b><i>${esc(x[1])}</i><small>${LB_ROLES[x[2]] || ''}</small></span>`).join('')}</div>`; }
  bindLines() {
    $$('.lbw', this.el).forEach(s => s.onclick = e => { e.stopPropagation(); const k = +s.closest('.lbp-line').dataset.i; this.wordPopup(s.dataset.w, k); });
    $$('[data-pl]', this.el).forEach(b => b.onclick = e => { e.stopPropagation(); this.go(+b.dataset.pl, true); });
    $$('.lbp-line', this.el).forEach(r => r.onclick = () => this.go(+r.dataset.i, true));
    $$('[data-bd]', this.el).forEach(b => b.onclick = e => { e.stopPropagation(); this.fetchBreakdown(+b.dataset.bd, b); });
  }
  applyShow() { const b = $('#lbp-lines', this.el); if (!b) return; b.classList.toggle('no-en', !this.show.en); b.classList.toggle('no-he', !this.show.he); b.classList.toggle('show-w', this.show.w); }
  mark() {
    $$('.lbp-line', this.el).forEach(r => r.classList.toggle('cur', +r.dataset.i === this.i));
    const p = $('#lbp-prog', this.el); if (p) p.style.width = Math.round(100 * (this.i + (this.playing ? 0.5 : 0)) / this.c.lines.length) + '%';
    const pl = $('#lbp-play', this.el); if (pl) pl.textContent = this.playing ? '⏸' : '▶';
  }
  scrollTo() { const r = $(`.lbp-line[data-i="${this.i}"]`, this.el); if (r) r.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  /* --- השמעה --- */
  toggle() { if (this.playing) this.pause(); else this.go(this.i >= this.c.lines.length ? 0 : this.i); }
  pause() { this.playing = false; this.gen++; TTS.stop(); this.mark(); this.save(); }
  stop() { this.pause(); }
  go(k, single = false) {
    if (k < 0) k = 0;
    if (k >= this.c.lines.length) { this.finish(); return; }
    this.i = k; this.playing = true; this.single = single; this.save();
    const g = ++this.gen, l = this.c.lines[k], v = this.voices[l.s] || {};
    this.mark(); this.scrollTo();
    if (!TTS.supported) { toast('הדפדפן לא תומך בהקראה'); this.pause(); return; }
    TTS.speak(l.en, { rate: this.speed, voiceName: v.voiceName, pitch: v.pitch, onend: kind => {
      // נעצר / הוחלף בינתיים, או שעברו ללשונית אחרת
      if (g !== this.gen || App.view !== 'library' || Views.library._player !== this) return;
      this.played.add(k);
      if (this.single || this.mode === 'line') { this.playing = false; this.i = Math.min(k + 1, this.c.lines.length - 1); if (k === this.c.lines.length - 1) this.finish(); else { this.mark(); this.save(); } return; }
      setTimeout(() => { if (g === this.gen) this.go(k + 1); }, 450);
    } });
  }
  finish() {
    this.playing = false; this.gen++; this.mark();
    const st = Store.state.library, id = this.c.id, first = !st.heard[id];
    if (this.played.size >= Math.ceil(this.c.lines.length * 0.6) || this.played.has(this.c.lines.length - 1)) {
      if (first) { st.heard[id] = Date.now(); XP.add(15); Hist.add('ls'); Achievements.check(); App.renderNav(); }
    }
    st.pos[id] = 0; Store.save();
    const vocab = typeof cvVocabFrom === 'function' ? cvVocabFrom(this.c.lines.map(l => ({ r: 'ai', t: l.en })), this.c.level) : [];
    const next = (Lib.list || []).filter(x => x.level === this.c.level && x.id !== id && !Lib.heard(x.id));
    const box = $('#lbp-end', this.el); if (!box) return;
    box.innerHTML = `<div class="card mt lbp-endcard">
      <div class="flex between wrap"><h3>${Lib.heard(id) ? '✅ השיחה נשמעה' : '🏁 סוף השיחה'}</h3>
        <div class="flex wrap"><button class="btn primary" id="lbp-test2">📝 מבחן / דירוג</button><button class="btn" id="lbp-again">🔄 שוב מההתחלה</button>${next.length ? '<button class="btn" id="lbp-nextc">▶ שיחה הבאה באותה רמה</button>' : ''}</div></div>
      ${vocab.length ? `<h3 class="mt">📚 מילים מהשיחה שעוד לא למדת</h3>${cvVocabHtml(vocab)}<div class="small muted mt">⭐ = למועדפים, כדי לתרגל אותן בלשונית "תרגול".</div>` : ''}
    </div>`;
    $('#lbp-again', box).onclick = () => { box.innerHTML = ''; this.played.clear(); this.go(0); };
    const nb = $('#lbp-nextc', box); if (nb) nb.onclick = () => { const me = Lib.meta(id), after = me ? next.filter(x => x.num > me.num) : []; App.navigate('library', { id: (after[0] || next[0]).id }); };
    if (vocab.length) cvBindVocab(box);
    $('#lbp-test2', box).onclick = () => lbOfferTest(this.c);
    box.scrollIntoView({ block: 'start', behavior: 'smooth' });
    // שמעת את השיחה עד הסוף — קופצת הצעה למבחן
    if (Lib.heard(id) && this.played.size >= Math.ceil(this.c.lines.length * 0.6)) setTimeout(() => { if (Views.library._player === this && !Modal.isOpen()) lbOfferTest(this.c, { after: true }); }, 700);
  }
  /* --- פירוק לפי דרישה --- */
  async fetchBreakdown(k, btn) {
    btn.disabled = true; btn.textContent = 'מפרק…';
    try {
      const r = await fetch(`/library/breakdown/${this.c.id}/${k}`); const j = await r.json();
      if (!j.w) throw new Error(j.error || 'failed');
      this.c.lines[k].w = j.w;
      btn.closest('.lbp-w').innerHTML = this.wHtml(j.w);
    } catch (e) { btn.disabled = false; btn.textContent = '🔎 לנסות שוב'; toast('הפירוק לא הצליח כרגע (צריך אינטרנט)', 'error'); }
  }
  /* --- לחיצה על מילה --- */
  wordPopup(raw, k) {
    this.pause();
    const l = this.c.lines[k], word = raw.replace(/[^\w'’-]/g, '').replace(/’/g, "'");
    if (!word) return;
    const lw = word.toLowerCase();
    const chunk = (l.w || []).find(x => x[0].toLowerCase().split(/\s+/).map(t => t.replace(/[^\w'-]/g, '')).includes(lw));
    // מילון התוכנה: המילה עצמה או צורת הבסיס שלה (plays → play, studied → study)
    let entry = null;
    if (!CV_WORD_INDEX) cvVocabFrom([], 1);
    const forms = [lw, lw.replace(/'s$/, ''), lw.replace(/ies$/, 'y'), lw.replace(/es$/, ''), lw.replace(/s$/, ''), lw.replace(/ed$/, ''), lw.replace(/ed$/, 'e'), lw.replace(/ing$/, ''), lw.replace(/ing$/, 'e')];
    for (const f of forms) { const hit = CV_WORD_INDEX.get(f); if (hit && hit.length) { entry = hit[0]; break; } }
    const m = Modal.open(`<div class="modal-head"><h2 class="en" dir="ltr">${esc(word)}</h2><span class="flex">${smallSpeak(word)}<button class="btn icon ghost" id="wp-x">✕</button></span></div>
      ${chunk ? `<div class="wp-ctx"><div class="small muted">במשפט הזה</div><div><b class="en" dir="ltr">${esc(chunk[0])}</b> — ${esc(chunk[1])} <span class="badge">${LB_ROLES[chunk[2]] || ''}</span></div></div>` : ''}
      ${entry ? `<div class="wp-dict mt"><div class="small muted">במילון של התוכנה</div><div class="flex between wrap"><div><b class="en" dir="ltr">${esc(entry.word)}</b> — ${esc(entry.he)} <span class="badge">${POS[entry.pos] || ''}</span> ${lvlBadge(entry.level)}</div>
          <span class="flex"><button class="btn sm" id="wp-fav">${Prog.isFav(entry.id) ? '⭐ במועדפים' : '☆ למועדפים'}</button><button class="btn sm ghost" id="wp-open">פרטים</button></span></div></div>` : ''}
      <div class="wp-sent mt"><div class="small muted">המשפט</div><div class="en" dir="ltr">${esc(l.en)}</div><div class="small">${esc(l.he)}</div></div>
      <div id="wp-ai" class="mt"><button class="btn sm" id="wp-ask">🤖 הסבר בהקשר</button></div>`);
    m.querySelectorAll('[data-say]').forEach(b => b.onclick = () => TTS.speak(b.dataset.say, { rate: this.speed }));
    $('#wp-x', m).onclick = () => Modal.close();
    const fav = $('#wp-fav', m); if (fav) fav.onclick = () => { const on = Prog.toggleFav(entry.id); fav.textContent = on ? '⭐ במועדפים' : '☆ למועדפים'; };
    const op = $('#wp-open', m); if (op) op.onclick = () => openWord(entry.id);
    $('#wp-ask', m).onclick = async () => {
      const box = $('#wp-ai', m); box.innerHTML = '<span class="muted small">חושב…</span>';
      try {
        const r = await fetch('/library/explain', { method: 'POST', body: JSON.stringify({ word: chunk ? chunk[0] : word, sentence: l.en }) });
        const j = await r.json(); if (!j.he) throw new Error();
        box.innerHTML = `<div class="tip">${gText(j.he)}</div>`;
      } catch (e) { box.innerHTML = '<span class="small muted">ההסבר לא זמין כרגע (צריך אינטרנט).</span>'; }
    };
  }
  /* --- מקלדת --- */
  key(e) {
    if (Modal.isOpen() || e.target.matches('input,textarea,select')) return false;
    if (e.key === ' ') { e.preventDefault(); this.toggle(); return true; }
    if (e.key === 'ArrowDown') { e.preventDefault(); this.go(this.i + 1); return true; }
    if (e.key === 'ArrowUp') { e.preventDefault(); this.go(this.i - 1); return true; }
    if (e.key === 'r' || e.key === 'R' || e.key === 'ר') { this.go(this.i); return true; }
    return false;
  }
}
