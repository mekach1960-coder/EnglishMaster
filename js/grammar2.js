'use strict';
/* ============================================================
   📘 דקדוק — נושאי דקדוק מעמיקים + פעלים חריגים.
   איך לומדים כאן (ולמה):
   • אבחון קצר בהתחלה — כדי להשקיע בנושאים שבאמת חלשים, לא במה שכבר יודעים.
   • הסבר קצר שמתחיל מההבדל מעברית, ומבקש לתקן לבד לפני שרואים את התשובה (שליפה פעילה).
   • תרגול מהקל לקשה: בחירה ← מציאת טעות ← בנייה ← תרגום חופשי, עם הסבר "למה" אחרי כל תשובה.
   • כל טעות חוזרת אחרי 10 דק' ← יום ← 3 ימים ← שבוע (חזרה מרווחת).
   • תרגול מעורב מכמה נושאים יחד — כדי ללמוד לזהות איזה כלל מתאים, לא רק להפעיל כלל ידוע.
   • פעלים חריגים לפי תבניות (sing–sang–sung), לא לפי א"ב.
   משתמש במנוע התרגילים של "בניית משפטים" (GSession / GEx), אבל ההתקדמות נפרדת: Store.state.g2
   ============================================================ */
const G2 = {
  PASS: 80,
  st() { return Store.state.g2; },
  topics() { return window.G2_TOPICS || []; },
  cats() { return window.G2_CATS || []; },
  topic(id) { return this.topics().find(t => t.id === id) || null; },
  rec(id) { return this.st().done[id] || null; },
  mastered(id) { const r = this.rec(id); return !!(r && r.best >= this.PASS); },
  masteredCount() { return this.topics().filter(t => this.mastered(t.id)).length; },
  stars(r) { return `${'★'.repeat(r ? r.stars : 0)}${'☆'.repeat(3 - (r ? r.stars : 0))}`; },

  /** נושאים שהאבחון מצא חלשים ועוד לא נשלטו — לפי סדר הלימוד */
  weak() {
    const d = this.st().diag; if (!d) return [];
    return this.topics().filter(t => d.res[t.id] === false && !this.mastered(t.id));
  },
  /** הנושא הבא המומלץ: קודם החלשים מהאבחון, אחר כך לפי הסדר */
  nextTopic() { return this.weak()[0] || this.topics().find(t => !this.mastered(t.id)) || null; },

  /* --- חזרה על טעויות (כמו בקורס): 10 דק' ← יום ← 3 ← 7, ו-3 הצלחות רצופות מוציאות מהתור --- */
  key(t, i) { return t.id + ':' + i; },
  fromKey(key) {
    const [tid, i] = String(key).split(':'); const t = this.topic(tid);
    const raw = t && t.items[+i]; return raw ? { it: gItem(raw), key: null, rk: key, u: t } : null;
  },
  markWrong(rk) { const r = this.st().review[rk] ||= { n: 0, ok: 0, due: 0 }; r.n++; r.ok = 0; r.due = Date.now() + 10 * MIN; },
  markRight(rk) {
    const q = this.st().review, r = q[rk]; if (!r) return;
    r.ok++;
    if (r.ok >= 3) delete q[rk]; else r.due = Date.now() + [1, 3, 7][r.ok - 1] * DAY;
  },
  reviewKeys(now = Date.now()) {
    return Object.entries(this.st().review).filter(([k, r]) => r.due <= now && this.fromKey(k)).sort((a, b) => a[1].due - b[1].due).map(([k]) => k);
  },
  reviewTotal() { return Object.keys(this.st().review).filter(k => this.fromKey(k)).length; },

  /* --- בחירת תרגילים --- */
  all(t) { return t.items.map((raw, i) => ({ it: gItem(raw), key: null, rk: this.key(t, i), u: t })).filter(x => x.it); },
  /** נושא: 10 תרגילים מהקל לקשה */
  topicItems(t) {
    const byType = {};
    this.all(t).forEach(x => (byType[x.it.type] ||= []).push(x));
    for (const k in byType) byType[k] = shuffle(byType[k]);
    const plan = ['c', 'c', 'e', 'b', 'c', 'e', 't', 'b', 'c', 'w'];
    const out = [];
    for (const k of plan) { const l = byType[k]; if (l && l.length) out.push(l.pop()); }
    const rest = shuffle(Object.values(byType).flat());
    while (out.length < 10 && rest.length) out.push(rest.pop());
    // הכתיבה החופשית תמיד בסוף — היא הכי קשה
    return out.filter(x => x.it.type !== 'w').concat(out.filter(x => x.it.type === 'w')).map(x => ({ ...x, u: null }));
  },
  /** תרגול מעורב: עד 6 נושאים שלמדת (החלשים והישנים קודם), 2 תרגילים מכל אחד, מעורבבים */
  mixedItems(n = 12) {
    const now = Date.now();
    const studied = this.topics().filter(t => this.rec(t.id));
    const score = t => { const r = this.rec(t.id); return r.best - Math.min(40, (now - (r.last || 0)) / DAY * 4) + Math.random() * 15; };
    const picked = studied.sort((a, b) => score(a) - score(b)).slice(0, 6);
    const per = picked.map(t => shuffle(this.all(t)));
    const out = [];
    while (out.length < n && per.some(l => l.length)) for (const l of per) if (l.length && out.length < n) out.push(l.pop());
    return shuffle(out);
  },
  /** אבחון: שאלת בחירה אחת מכל נושא */
  diagItems() {
    return this.topics().map(t => { const cs = this.all(t).filter(x => x.it.type === 'c'); return cs.length ? { ...rnd(cs), u: null } : null; }).filter(Boolean);   // בלי שם הנושא — שלא ירמוז
  },

  hooks(extra) {
    return Object.assign({
      back: 'grammar2', backLabel: '📘 לדקדוק',
      mistakesNote: 'המשפטים האלה נכנסו לתור "חזרה על טעויות" של הדקדוק.',
      onAnswer: (q, ok) => { if (!q.rk) return; if (!ok) this.markWrong(q.rk); },
    }, extra);
  },

  start(id) {
    const t = this.topic(id); if (!t) return;
    let fin = null;
    new GSession({ mode: 'g2', items: this.topicItems(t), title: t.title, hooks: this.hooks({
      backParams: { topic: t.id }, backLabel: '📖 לנושא',
      onFinish: ({ aborted, pct }) => {
        if (aborted) return;
        const r = this.st().done[t.id] ||= { best: 0, stars: 0, tries: 0 };
        const was = r.best >= this.PASS, stars = pct >= 100 ? 3 : pct >= 90 ? 2 : pct >= this.PASS ? 1 : 0;
        r.tries++; r.best = Math.max(r.best, pct); r.stars = Math.max(r.stars, stars); r.last = Date.now();
        if (!was && r.best >= this.PASS) XP.add(30);
        fin = { pct, stars, first: !was && r.best >= this.PASS };
      },
      note: () => {
        if (!fin) return '';
        const nx = this.nextTopic();
        if (fin.pct >= this.PASS) return `${fin.first ? '🎉 שלטת בנושא! ' : ''}${'★'.repeat(fin.stars)}${nx && nx.id !== t.id ? ` · הנושא הבא המומלץ: <b>${esc(nx.title)}</b>` : ''}`;
        return `צריך ${this.PASS}% כדי לסמן את הנושא כ"נשלט". כדאי לקרוא שוב את ההסבר ולנסות — התרגילים מתחלפים.`;
      },
      onAgain: () => this.start(t.id),
    }) }).render();
  },
  startMixed() {
    const items = this.mixedItems();
    if (items.length < 6) { toast('תרגול מעורב נפתח אחרי שמתרגלים לפחות 2 נושאים', 'error'); return; }
    new GSession({ mode: 'g2', items, title: 'תרגול מעורב', hooks: this.hooks({ onAgain: () => this.startMixed() }) }).render();
  },
  startReview() {
    const keys = this.reviewKeys().slice(0, 15);
    if (!keys.length) { toast('אין כרגע משפטים לחזרה 🎉', 'success'); return; }
    new GSession({ mode: 'g2', items: keys.map(k => this.fromKey(k)), title: 'חזרה על טעויות — דקדוק', hooks: this.hooks({
      onAnswer: (q, ok) => { if (ok) this.markRight(q.rk); else this.markWrong(q.rk); },
      onAgain: () => { if (this.reviewKeys().length) this.startReview(); else { toast('אין עוד משפטים לחזרה כרגע 🎉', 'success'); App.navigate('grammar2'); } },
    }) }).render();
  },
  startDiag() {
    const res = {};
    new GSession({ mode: 'g2', items: this.diagItems(), title: 'אבחון דקדוק', hooks: this.hooks({
      noRetry: true, mistakesNote: '',
      onAnswer: (q, ok) => { res[q.rk.split(':')[0]] = ok; },
      onFinish: ({ aborted }) => {
        if (Object.keys(res).length < (aborted ? 10 : 1)) return;   // אבחון שהופסק מוקדם — לא שומרים
        this.st().diag = { at: Date.now(), res };
      },
      note: () => { const w = this.weak().length; return w ? `מצאנו <b>${w}</b> נושאים שכדאי ללמוד — הם מסומנים "מומלץ" במסך הדקדוק.` : '👑 לא מצאנו נושא חלש. אפשר לעבור על הנושאים לפי הסדר ולאסוף כוכבים.'; },
      onAgain: () => this.startDiag(), backLabel: '📘 לתוצאות',
    }) }).render();
  },

  statsCard() {
    if (!this.topics().length) return '';
    const vk = V2.knownCount(), vt = V2.all().length;
    return `<div class="card mt"><div class="flex between"><h3>📘 דקדוק</h3><button class="btn sm" data-nav="grammar2">לדקדוק</button></div>
      <div class="stats-row">
        <div class="stat"><div class="v">${this.masteredCount()}/${this.topics().length}</div><div class="l">נושאים שנשלטו</div></div>
        <div class="stat"><div class="v">${vk}/${vt}</div><div class="l">פעלים חריגים</div></div>
        <div class="stat"><div class="v">${this.reviewTotal()}</div><div class="l">משפטים בתור החזרה</div></div>
      </div></div>`;
  },
};

/* ---------- פעלים חריגים ----------
   מצב לכל פועל: lv 0–4. הקלדה נכונה של שתי הצורות מעלה רמה ודוחה את החזרה (1 ← 3 ← 7 ← 21 ימים),
   טעות מחזירה ל-0. "יודע" = רמה 2 ומעלה (הצלחת פעמיים בימים שונים). */
const V2 = {
  groups() { return window.G2_VERBS || []; },
  all() { return this.groups().flatMap(g => g.verbs.map(v => ({ base: v[0], past: v[1], v3: v[2], he: v[3], g }))); },
  rec(base) { return this.st()[base] || null; },
  st() { return G2.st().verbs; },
  lv(base) { const r = this.rec(base); return r ? r.lv : 0; },
  known(base) { return this.lv(base) >= 2; },
  knownCount(list) { return (list || this.all()).filter(v => this.known(v.base)).length; },
  due(now = Date.now()) { return this.all().filter(v => { const r = this.rec(v.base); return r && r.due <= now; }); },
  forms(s) { return String(s).split('/'); },
  /** בדיקת צורה שהוקלדה: "was", "were" ו-"was/were" כולם נכונים ל-was/were */
  ok(given, right) {
    const g = String(given || '').toLowerCase().replace(/[^a-z/ ]/g, '').split(/[\s/]+/).filter(Boolean);
    const r = this.forms(right);
    return g.length > 0 && g.every(x => r.includes(x));
  },
  mark(base, ok, typed) {
    const r = this.st()[base] ||= { lv: 0, n: 0, due: Date.now() + DAY };   // ראה רק בבחירה — יחזור מחר
    r.n++;
    if (!ok) { r.lv = 0; r.due = Date.now() + 10 * MIN; return; }
    if (!typed) return;                                  // בחירה נכונה לא מעלה רמה — רק הקלדה
    if (r.due > Date.now() && r.lv > 0) return;          // לא מעלים פעמיים באותו יום
    r.lv = Math.min(4, r.lv + 1); r.due = Date.now() + [1, 3, 7, 21][r.lv - 1] * DAY;
  },
  regular(b) { return b.endsWith('e') ? b + 'd' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ied' : b + 'ed'; },
  /** שאלת בחירה: "go · ___ · gone" */
  choice(v) {
    const askPast = v.past !== v.v3 ? Math.random() < 0.5 : Math.random() < 0.6;
    const right = this.forms(askPast ? v.past : v.v3)[0];
    const pool = [this.regular(v.base), ...this.forms(v.past), ...this.forms(v.v3), v.base, v.base + 'en', this.regular(right)];
    const wrong = shuffle([...new Set(pool)].filter(x => !this.forms(askPast ? v.past : v.v3).includes(x))).slice(0, 2);
    const q = askPast ? `${v.base} · ___ · ${this.forms(v.v3)[0]}` : `${v.base} · ${this.forms(v.past)[0]} · ___`;
    return { it: { type: 'c', q, opts: [right, ...wrong], he: v.he, why: `${v.g.rule} (${v.g.pat})` }, key: null, vb: v, u: { title: askPast ? 'עבר' : 'V3' } };
  },
  /** הקלדה: שתי הצורות */
  typed(v) { return { it: { type: 'v', base: v.base, past: v.past, v3: v.v3, he: v.he, en: `${v.base} – ${v.past} – ${v.v3}`, why: `${v.g.rule} (${v.g.pat})` }, key: null, vb: v }; },
  /** סשן: קודם בחירה (היכרות), אחר כך הקלדה (שליפה) */
  session(verbs, title, again) {
    const vs = shuffle(verbs).slice(0, 7);
    const items = shuffle(vs.map(v => this.choice(v))).concat(shuffle(vs.map(v => this.typed(v))));
    new GSession({ mode: 'g2', items, title, hooks: G2.hooks({
      backParams: { verbs: 1 }, backLabel: '📋 לטבלת הפעלים', mistakesNote: 'הפעלים האלה יחזרו בחזרה הבאה.',
      onAnswer: (q, ok) => this.mark(q.vb.base, ok, q.it.type === 'v'),
      onAgain: again,
    }) }).render();
  },
  startGroup(id) {
    const g = this.groups().find(x => x.id === id); if (!g) return;
    // קודם מה שעוד לא יודעים
    const list = g.verbs.map(v => this.all().find(x => x.base === v[0]));
    const weak = list.filter(v => !this.known(v.base));
    this.session(weak.length >= 4 ? weak : list, `פעלים חריגים: ${g.name}`, () => this.startGroup(id));
  },
  startReview() {
    const d = this.due();
    if (!d.length) { toast('אין כרגע פעלים לחזרה 🎉', 'success'); return; }
    this.session(d, 'חזרה על פעלים חריגים', () => this.startReview());
  },
  startRandom() { this.session(sample(this.all(), 7), 'פעלים חריגים — ערבוב', () => this.startRandom()); },
};

/* 🔤 תרגיל הקלדת צורות — מצטרף לסוגי התרגילים של המנוע */
GEx.v = function (s, q, el) {
  const it = q.it;
  el.innerHTML = s.tag('🔤', 'כתבו את צורת העבר ואת ה-V3')
    + `<div class="big-he gx-he">${esc(it.he)}</div>
    <div class="g2v-row" dir="ltr">
      <div class="g2v-cell"><div class="small muted">base</div><div class="g2v-base">${esc(it.base)}</div></div>
      <div class="g2v-cell"><div class="small muted">past</div><input class="input en" id="g2v-p" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
      <div class="g2v-cell"><div class="small muted">V3</div><input class="input en" id="g2v-3" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    </div>
    <div class="tools">
      <button class="btn" id="g2v-skip">לא יודע/ת</button>
      <button class="btn primary" id="g2v-check">בדיקה <span class="kbd">Enter</span></button>
    </div>`;
  const p = $('#g2v-p', el), v3 = $('#g2v-3', el);
  p.focus(); watchHebrew(p); watchHebrew(v3);
  const check = () => {
    if (s.answered) return;
    if (!p.value.trim()) { p.focus(); return; }
    if (!v3.value.trim()) { v3.focus(); return; }
    if (guardHebrew(p) || guardHebrew(v3)) return;
    const okP = V2.ok(p.value, it.past), ok3 = V2.ok(v3.value, it.v3);
    p.classList.add(okP ? 'correct' : 'wrong'); v3.classList.add(ok3 ? 'correct' : 'wrong');
    p.disabled = v3.disabled = true;
    s.answer(okP && ok3, { title: okP !== ok3 ? `❌ ${okP ? 'העבר נכון, ה-V3 לא' : 'ה-V3 נכון, העבר לא'}` : '' });
  };
  $('#g2v-check', el).onclick = check;
  $('#g2v-skip', el).onclick = () => { if (s.answered) return; p.disabled = v3.disabled = true; s.answer(false); };
  s._keys = e => {
    if (e.key !== 'Enter') return;
    if (document.activeElement === p && !v3.value.trim()) { v3.focus(); return; }
    check();
  };
};

/* ---------- המסכים ---------- */
/** כלל שמתחיל באנגלית מוצג משמאל לימין — אחרת החץ (→) והסדר מתהפכים */
function g2Dir(html) { return /^(?:<[^>]+>|\s)*[A-Za-z"'(]/.test(html) ? ' dir="ltr" class="g2-ltr"' : ''; }

Views.grammar2 = {
  render(el, params) {
    params = params || {};
    const t = params.topic && G2.topic(params.topic);
    if (t) return this.topic(el, t);
    if (params.verbs) return this.verbs(el);
    this.home(el);
  },

  home(el) {
    const ts = G2.topics(), st = G2.st(), d = st.diag;
    const weak = new Set(G2.weak().map(t => t.id)), nx = G2.nextTopic();
    const due = G2.reviewKeys().length, inQ = G2.reviewTotal();
    const studied = ts.filter(t => G2.rec(t.id)).length, m = G2.masteredCount();
    const vAll = V2.all(), vk = V2.knownCount(), vDue = V2.due().length;
    const topicBtn = t => {
      const r = G2.rec(t.id), ok = G2.mastered(t.id);
      const right = ok ? `<span class="gm-stars">${G2.stars(r)}</span>` : weak.has(t.id) ? '<span class="badge warn">מומלץ</span>' : r ? `<span class="small muted">${r.best}%</span>` : '';
      return `<button class="gm-node ${ok ? 'done' : ''} ${nx && nx.id === t.id ? 'next' : ''}" data-g2t="${t.id}"><span class="num">${ok ? '✓' : '•'}</span><span class="txt"><b>${esc(t.title)}</b><span class="small muted">${gText(t.sub)}</span></span><span class="st">${right}</span></button>`;
    };
    el.innerHTML = `<div class="view">
      <div class="page-head"><div><h1>📘 דקדוק</h1>
        <p>${ts.length} נושאים שמשלימים את קורס "בניית משפטים" — הזמנים, הכמויות והמבנים שדוברי עברית מתבלבלים בהם — ועוד ${vAll.length} פעלים חריגים לפי תבניות. אפשר ללמוד בכל סדר.</p></div></div>
      ${d ? '' : `<div class="card g2-diag"><div><b>🩺 מתחילים באבחון קצר</b><div class="small muted">${ts.length} שאלות, בערך 5 דקות. בסוף נסמן לך אילו נושאים כדאי ללמוד — וכך לא מבזבזים זמן על מה שכבר יודעים.</div></div><button class="btn primary lg" id="g2-diag">▶ לאבחון</button></div>`}
      <div class="card gm-top ${d ? '' : 'mt'}">
        <div class="gm-prog"><div class="flex between small"><b>נושאים שנשלטו (${G2.PASS}% ומעלה)</b><span class="muted" dir="ltr">${m} / ${ts.length}</span></div>
          <div class="progress mt"><i style="width:${Math.round(100 * m / (ts.length || 1))}%"></i></div></div>
        <div class="flex wrap mt">
          ${nx ? `<button class="btn primary lg" data-g2t="${nx.id}">▶ ${weak.has(nx.id) ? 'מומלץ לך' : 'הבא'}: ${esc(nx.title)}</button>` : '<div class="tip">👑 שלטת בכל הנושאים! תרגול מעורב וחזרה ישמרו על זה.</div>'}
          <button class="btn lg" id="g2-review" ${due ? '' : 'disabled'} title="${inQ && !due ? 'המשפטים יחזרו בזמן שנקבע להם' : ''}">🔁 חזרה על טעויות${due ? ` (${due})` : inQ ? ` · ${inQ} בהמתנה` : ''}</button>
          <button class="btn lg" id="g2-mixed" ${studied >= 2 ? '' : 'disabled'} title="${studied >= 2 ? 'תרגילים מכמה נושאים יחד' : 'נפתח אחרי שמתרגלים 2 נושאים'}">🔀 תרגול מעורב</button>
          ${d ? `<button class="btn ghost" id="g2-diag" title="אבחון אחרון: ${new Date(d.at).toLocaleDateString('he-IL')}">🩺 אבחון חוזר</button>` : ''}
        </div>
      </div>
      <details class="card mt g2-how"><summary><b>💡 איך לומדים כאן כדי שזה באמת ייתפס</b></summary>
        <ol class="gl-tips">
          <li><b>קוראים הסבר קצר</b> — הוא מתחיל במה ששונה מעברית, כי שם נופלים.</li>
          <li><b>מנסים לתקן לבד</b> את הטעויות הנפוצות לפני שלוחצים "הצג תיקון". הנסיון לשלוף מהראש הוא מה שבונה זיכרון — גם כשטועים.</li>
          <li><b>10 תרגילים מהקל לקשה</b>, עם "למה" אחרי כל תשובה. משפט שטעיתם בו חוזר בסוף הסבב.</li>
          <li><b>חוזרים מחר.</b> כל טעות נכנסת לתור וחוזרת אחרי 10 דקות, יום, 3 ימים ושבוע. 10 דקות ביום עדיפות על שעתיים פעם בשבוע.</li>
          <li><b>תרגול מעורב</b> מערבב נושאים — ככה לומדים לזהות <i>איזה</i> כלל צריך, כמו בשיחה אמיתית.</li>
        </ol></details>
      ${G2.cats().map(c => {
        const ct = ts.filter(t => t.cat === c.id); if (!ct.length) return '';
        return `<div class="card mt gm-stage"><div class="gm-stage-head"><h3>${c.icon} ${esc(c.name)}</h3><span class="grow"></span><span class="small muted" dir="ltr">${ct.filter(t => G2.mastered(t.id)).length}/${ct.length}</span></div>
          <div class="gm-nodes">${ct.map(topicBtn).join('')}</div></div>`;
      }).join('')}
      <div class="card mt g2-verbs-card"><div class="gm-stage-head"><h3>🔤 פעלים חריגים</h3><span class="grow small muted">${V2.groups().length} תבניות · go – went – gone</span><span class="small muted" dir="ltr">${vk}/${vAll.length}</span></div>
        <div class="progress mt"><i style="width:${Math.round(100 * vk / (vAll.length || 1))}%"></i></div>
        <div class="flex wrap mt"><button class="btn primary" id="g2-verbs">📋 לטבלה ולתרגול</button>${vDue ? `<button class="btn" id="g2-vrev">🔁 חזרה על פעלים (${vDue})</button>` : ''}</div></div>
    </div>`;
    $$('[data-g2t]', el).forEach(b => b.onclick = () => App.navigate('grammar2', { topic: b.dataset.g2t }));
    $$('#g2-diag', el).forEach(b => b.onclick = () => G2.startDiag());
    const rv = $('#g2-review', el); if (rv) rv.onclick = () => G2.startReview();
    const mx = $('#g2-mixed', el); if (mx) mx.onclick = () => G2.startMixed();
    $('#g2-verbs', el).onclick = () => App.navigate('grammar2', { verbs: 1 });
    const vr = $('#g2-vrev', el); if (vr) vr.onclick = () => V2.startReview();
  },

  topic(el, t) {
    const r = G2.rec(t.id), cat = G2.cats().find(c => c.id === t.cat) || {};
    const ts = G2.topics(), i = ts.indexOf(t), nxt = ts[i + 1];
    const cu = t.course && typeof Gram !== 'undefined' ? Gram.node(t.course) : null;
    const roles = new Set(); t.examples.forEach(([s]) => { for (const mm of s.matchAll(/\{([a-z]):/g)) roles.add(mm[1]); });
    el.innerHTML = `<div class="view gl">
      <button class="btn ghost sm" data-nav="grammar2">→ לכל הנושאים</button>
      <div class="page-head mt"><div><div class="small muted">${cat.icon || ''} ${esc(cat.name || '')}${G2.st().diag && G2.st().diag.res[t.id] === false && !G2.mastered(t.id) ? ' · <span class="badge warn">מומלץ לפי האבחון</span>' : ''}</div>
        <h1>${esc(t.title)}</h1><p>${gText(t.sub)}</p></div>
        ${r ? `<div class="gm-stars big" title="התוצאה הכי טובה: ${r.best}%">${G2.stars(r)}</div>` : ''}</div>
      <div class="card">
        <div class="gl-intro">${gRich(t.intro)}</div>
        <div class="gl-formula" dir="ltr">${t.formula.split(/\s+·\s+/).map(row => `<div class="row-f">${gMark(row)}</div>`).join('')}</div>
      </div>
      <div class="card mt"><h3>⚠️ הטעויות של דוברי עברית — נסו לתקן בראש לפני שמציגים</h3>
        ${t.diff.map(([bad, good, note], k) => `<div class="gl-drow g2-fix"><div><span class="gl-bad" dir="ltr">${esc(bad)}</span></div>
          <div class="g2-ans hidden" id="g2a-${k}">✅ <span class="gl-good" dir="ltr">${esc(good)}</span> ${smallSpeak(good)}${note ? `<div class="small muted">${gText(note)}</div>` : ''}</div>
          <button class="btn sm" data-reveal="${k}">👁 הצג תיקון</button></div>`).join('')}
      </div>
      <div class="grid c2 mt">
        <div class="card"><h3>📌 כרטיס סיכום</h3><ul class="gl-tips">${t.tips.map(x => `<li${g2Dir(x)}>${gRich(x)}</li>`).join('')}</ul></div>
        <div class="card"><h3>💬 דוגמאות</h3>
          ${t.examples.map(([en, he]) => `<div class="gl-ex"><div><div class="en" dir="ltr">${gMark(en)}</div><div class="small muted">${esc(he)}</div></div>${smallSpeak(gPlain(en))}</div>`).join('')}
          ${roles.size ? `<div class="gl-legend">${[...roles].map(k => `<span><span class="gr gr-${k}">■</span> ${G_ROLES[k]}</span>`).join('')}</div>` : ''}
        </div>
      </div>
      ${cu ? `<div class="card mt flex between wrap"><div class="small">🧱 הבסיס של הנושא הזה בקורס "בניית משפטים": <b>${esc(Gram.nodeTitle(cu))}</b>${Gram.passed(cu.id) ? ' ✓' : ''}</div>${Gram.unlocked(cu.id) ? `<button class="btn sm" id="g2-course">לשיעור בקורס</button>` : '<span class="small muted">🔒 עדיין נעול בקורס</span>'}</div>` : ''}
      <div class="card mt flex between wrap gl-go">
        <div><b>תרגול: 10 תרגילים</b><div class="small muted">${r ? `הכי טוב: ${r.best}% · ${r.tries} נסיונות. ` : ''}${G2.mastered(t.id) ? 'נשלט ✓ — אפשר לתרגל שוב ולשפר כוכבים.' : `${G2.PASS}% ומעלה = הנושא נשלט.`}</div></div>
        <div class="flex">${nxt ? `<button class="btn" data-g2t="${nxt.id}" title="${esc(nxt.title)}">לנושא הבא ←</button>` : ''}<button class="btn primary lg" id="g2-start">▶ לתרגול</button></div>
      </div>
    </div>`;
    el.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); TTS.speak(b.dataset.say); });
    $$('[data-reveal]', el).forEach(b => b.onclick = () => { $('#g2a-' + b.dataset.reveal, el).classList.remove('hidden'); b.remove(); });
    $$('[data-g2t]', el).forEach(b => b.onclick = () => App.navigate('grammar2', { topic: b.dataset.g2t }));
    const gc = $('#g2-course', el); if (gc) gc.onclick = () => App.navigate('grammar', { node: cu.id });
    $('#g2-start', el).onclick = () => G2.start(t.id);
  },

  verbs(el) {
    const all = V2.all(), due = V2.due().length;
    const dot = base => { const lv = V2.lv(base), r = V2.rec(base); return `<span class="g2-dot l${lv}${r && !lv && r.n ? ' bad' : ''}" title="${['עוד לא', 'פעם אחת', 'יודע', 'יודע היטב', 'שולט'][lv]}"></span>`; };
    el.innerHTML = `<div class="view">
      <button class="btn ghost sm" data-nav="grammar2">→ לדקדוק</button>
      <div class="page-head mt"><div><h1>🔤 פעלים חריגים</h1>
        <p>${all.length} הפעלים החריגים הנפוצים, מחולקים ל-${V2.groups().length} תבניות. לומדים תבנית אחת בכל פעם: קודם מסתכלים בטבלה, אחר כך מסתירים ובודקים את עצמכם, ואז מתרגלים.</p></div></div>
      <div class="card gm-top">
        <div class="gm-prog"><div class="flex between small"><b>פעלים שאתה יודע</b><span class="muted" dir="ltr">${V2.knownCount()} / ${all.length}</span></div>
          <div class="progress mt"><i style="width:${Math.round(100 * V2.knownCount() / (all.length || 1))}%"></i></div>
          <div class="small muted mt">פועל נחשב "יודע" אחרי שהקלדת נכון את שתי הצורות בשני ימים שונים.</div></div>
        <div class="flex wrap mt">
          <button class="btn primary lg" id="g2v-rev" ${due ? '' : 'disabled'}>🔁 חזרה${due ? ` (${due})` : ''}</button>
          <button class="btn lg" id="g2v-rand">🎲 7 פעלים אקראיים</button>
          <label class="flex small g2-hidetoggle"><input type="checkbox" id="g2v-hide"> 🙈 להסתיר עבר ו-V3 (לבדיקה עצמית)</label>
        </div>
      </div>
      ${V2.groups().map(g => {
        const list = g.verbs.map(v => v[0]), kn = list.filter(b => V2.known(b)).length;
        return `<div class="card mt"><div class="gm-stage-head"><span class="badge">${esc(g.pat)}</span><h3>${esc(g.name)}</h3><span class="grow small muted">${gText(g.rule)}</span><span class="small muted" dir="ltr">${kn}/${list.length}</span><button class="btn sm primary" data-vg="${g.id}">▶ תרגול</button></div>
          <div class="g2-vtable" dir="ltr">${g.verbs.map(([b, p, v3, he]) => `<div class="g2-vr">${dot(b)}<span class="b">${esc(b)}</span><span class="f" data-f="1">${esc(p)}</span><span class="f" data-f="1">${esc(v3)}</span><span class="he" dir="rtl">${esc(he)}</span>${smallSpeak(`${b}, ${p.replace('/', ', ')}, ${v3.replace('/', ', ')}`)}</div>`).join('')}</div></div>`;
      }).join('')}
    </div>`;
    el.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); TTS.speak(b.dataset.say); });
    $$('[data-vg]', el).forEach(b => b.onclick = () => V2.startGroup(b.dataset.vg));
    $('#g2v-rev', el).onclick = () => V2.startReview();
    $('#g2v-rand', el).onclick = () => V2.startRandom();
    const hide = $('#g2v-hide', el);
    try { hide.checked = localStorage.getItem('em-g2-hide') === '1'; } catch (e) { /* ignore */ }
    const apply = () => { el.classList.toggle('g2-hiding', hide.checked); $$('.f', el).forEach(f => f.classList.remove('shown')); try { localStorage.setItem('em-g2-hide', hide.checked ? '1' : '0'); } catch (e) { /* ignore */ } };
    hide.onchange = apply; apply();
    $$('.f', el).forEach(f => f.onclick = () => f.classList.add('shown'));
  },
};
