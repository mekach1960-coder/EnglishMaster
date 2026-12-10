'use strict';
/* ============================================================
   NY English Master — מסכים
   ============================================================ */
const Views = {};

function ringSVG(pct, label, sub, color) {
  const r = 52, c = 2 * Math.PI * r, off = c * (1 - clamp(pct, 0, 100) / 100);
  return `<div class="ring"><svg width="120" height="120" viewBox="0 0 120 120"><circle class="bgc" cx="60" cy="60" r="${r}"/><circle class="fgc" cx="60" cy="60" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${off}" ${color ? `style="stroke:${color}"` : ''}/></svg><div class="lbl">${label}<small>${sub}</small></div></div>`;
}
function greeting() {
  const h = new Date().getHours(); const n = Store.state.settings.name ? `, ${esc(Store.state.settings.name)}` : '';
  return (h < 5 ? 'לילה טוב' : h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : h < 21 ? 'ערב טוב' : 'לילה טוב') + n;
}
function wordOfDay() {
  const seed = hashStr(dayKey()); const rand = seeded(seed);
  const lvl = Store.state.settings.level;
  let pool = Words.all.filter(w => w.level === lvl && Prog.status(w.id) === 'new');
  if (!pool.length) pool = Words.all.filter(w => w.level === lvl);
  if (!pool.length) pool = Words.all;
  return pool[Math.floor(rand() * pool.length)];
}
function openWord(id) {
  const w = Words.get(id); if (!w) return;
  const p = Prog.get(w.id); const s = Prog.status(w.id);
  const m = Modal.open(`<div class="word-detail">
    <div class="modal-head"><div class="flex"><span class="w">${esc(w.word)}</span>${smallSpeak(w.word)}</div><button class="btn icon ghost" id="wd-close">✕</button></div>
    <div class="flex wrap" style="margin-bottom:.6rem">${posBadge(w)} ${lvlBadge(w.level)} <span class="badge">${CAT_ICONS[w.cat]} ${CATS[w.cat]}</span> <span class="badge" style="background:${STATUS[s].color}20;color:${STATUS[s].color}">● ${STATUS[s].he}</span> ${w.custom ? '<span class="badge info">מילה שלי</span>' : ''}</div>
    <div class="he">${esc(w.he)}</div>
    ${w.exEn ? `<div class="example"><div class="en flex between"><span>${highlightWord(w.exEn, w.word)}</span>${smallSpeak(w.exEn)}</div>${w.exHe ? `<div class="he" style="font-size:.95rem;font-weight:400;color:var(--muted)">${esc(w.exHe)}</div>` : ''}</div>` : ''}
    <div class="divider"></div>
    ${p && s !== 'new' ? `<dl class="kv"><dt>נכון / טעויות</dt><dd>${p.c} / ${p.w}</dd><dt>חזרה הבאה</dt><dd dir="rtl" style="text-align:right;font-family:var(--font)">${fmtDue(p.due)}</dd><dt>מרווח נוכחי</dt><dd dir="rtl" style="text-align:right;font-family:var(--font)">${fmtInterval(p.iv)}</dd><dt>נלמדה</dt><dd>${new Date(p.added).toLocaleDateString('he-IL')}</dd></dl>` : '<p class="muted small">המילה עדיין לא נלמדה.</p>'}
    <div class="field" style="margin-top:.8rem"><label>הערה אישית</label><textarea class="input" id="wd-note" placeholder="למשל: דומה למילה... / משפט משלי...">${esc(p ? p.note : '')}</textarea></div>
    <div class="modal-actions" style="justify-content:flex-start">
      <button class="btn" id="wd-fav">${Prog.isFav(w.id) ? '⭐ במועדפים' : '☆ הוסף למועדפים'}</button>
      ${s === 'new' ? '<button class="btn" id="wd-known">✅ אני מכיר/ה</button>' : '<button class="btn" id="wd-reset">↺ איפוס התקדמות</button>'}
      ${(Prog.MOVES[s] || []).map(to => `<button class="btn" data-move="${to}" title="${esc(MOVE_UI[to].tip)}">${MOVE_UI[to].ico} ${MOVE_UI[to].btn}</button>`).join('')}
      ${s !== 'new' && s !== 'known' ? '<button class="btn" id="wd-now">⏱ לחזרה עכשיו</button>' : ''}
      ${w.custom ? '<button class="btn" id="wd-edit">✏️ עריכה</button><button class="btn danger" id="wd-del">🗑 מחיקה</button>' : ''}
    </div></div>`);
  m.querySelectorAll('[data-say]').forEach(b => b.onclick = () => TTS.speak(b.dataset.say));
  $('#wd-close', m).onclick = () => Modal.close();
  $('#wd-note', m).onchange = e => { Prog.setNote(w.id, e.target.value.trim()); toast('ההערה נשמרה', 'success'); };
  $('#wd-fav', m).onclick = () => { const f = Prog.toggleFav(w.id); $('#wd-fav', m).textContent = f ? '⭐ במועדפים' : '☆ הוסף למועדפים'; App.refreshIfDict(); };
  const k = $('#wd-known', m); if (k) k.onclick = () => { Prog.markKnown(w.id); Achievements.check(); toast('סומנה כידועה', 'success'); Modal.close(); App.refresh(); };
  const r = $('#wd-reset', m); if (r) r.onclick = async () => { if (await Modal.confirm('איפוס מילה', 'ההתקדמות של המילה תימחק והיא תחזור למצב "חדש".', { danger: true, okText: 'איפוס' })) { Prog.reset(w.id); App.refresh(); } };
  $$('[data-move]', m).forEach(b => b.onclick = () => { const to = b.dataset.move; Prog.move(w.id, to); Achievements.check(); toast(`המילה ${MOVE_UI[to].done}`, 'success'); Modal.close(); App.refresh(); });
  const n = $('#wd-now', m); if (n) n.onclick = () => { Prog.ensure(w.id).due = Date.now(); Store.save(); toast('המילה תופיע בחזרה הבאה'); Modal.close(); App.refresh(); };
  const e = $('#wd-edit', m); if (e) e.onclick = () => customWordForm(w);
  const d = $('#wd-del', m); if (d) d.onclick = async () => { if (await Modal.confirm('מחיקת מילה', `למחוק את "${esc(w.word)}" מהמילון האישי?`, { danger: true, okText: 'מחיקה' })) { Words.deleteCustom(w.id); App.refresh(); } };
}
function customWordForm(w = null) {
  const m = Modal.open(`<div class="modal-head"><h2>${w ? 'עריכת מילה' : '➕ הוספת מילה משלי'}</h2><button class="btn icon ghost" id="cw-close">✕</button></div>
    <div class="grid c2">
      <div class="field"><label>המילה באנגלית *</label><input class="input en" id="cw-word" value="${esc(w ? w.word : '')}"></div>
      <div class="field"><label>חלק דיבר</label><select class="input" id="cw-pos">${Object.entries(POS).map(([k, v]) => `<option value="${k}" ${w && w.pos === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    </div>
    <div class="field"><label>תרגום לעברית *</label><input class="input" id="cw-he" value="${esc(w ? w.he : '')}" placeholder="אפשר כמה משמעויות מופרדות בפסיק"></div>
    <div class="field"><label>משפט דוגמה באנגלית</label><input class="input en" id="cw-ex" value="${esc(w ? w.exEn : '')}"></div>
    <div class="field"><label>תרגום המשפט</label><input class="input" id="cw-exhe" value="${esc(w ? w.exHe : '')}"></div>
    <div class="grid c2">
      <div class="field"><label>רמה</label><select class="input" id="cw-lvl">${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${(w ? w.level : Store.state.settings.level) === l ? 'selected' : ''}>${LEVELS[l].code} — ${LEVELS[l].name}</option>`).join('')}</select></div>
      <div class="field"><label>קטגוריה</label><select class="input" id="cw-cat">${Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${w && w.cat === k ? 'selected' : ''}>${CAT_ICONS[k]} ${v}</option>`).join('')}</select></div>
    </div>
    <div class="modal-actions"><button class="btn" id="cw-cancel">ביטול</button><button class="btn primary" id="cw-save">שמירה</button></div>`);
  $('#cw-close', m).onclick = $('#cw-cancel', m).onclick = () => Modal.close();
  $('#cw-word', m).focus();
  $('#cw-save', m).onclick = () => {
    const word = $('#cw-word', m).value.trim(), he = $('#cw-he', m).value.trim();
    if (!word || !he) { toast('יש למלא מילה ותרגום', 'error'); return; }
    if (!/^[A-Za-z][A-Za-z' \-./]*$/.test(word)) { toast('המילה צריכה להיות באותיות אנגליות', 'error'); return; }
    const row = [word, $('#cw-pos', m).value, he, $('#cw-ex', m).value.trim(), $('#cw-exhe', m).value.trim(), +$('#cw-lvl', m).value, $('#cw-cat', m).value];
    const id = normalize(word) + '|' + row[1];
    if (Words.byId.has(id) && (!w || w.id !== id)) { toast('המילה כבר קיימת במילון', 'error'); return; }
    if (w) Words.updateCustom(w.id, row); else Words.addCustom(row);
    Achievements.check(); Modal.close(); toast(w ? 'המילה עודכנה' : 'המילה נוספה למילון', 'success'); App.refresh();
  };
}

/* ================= HOME ================= */
Views.home = {
  render(el) {
    const c = Prog.counts(), due = Prog.dueCount(), today = Hist.day(), st = Store.state.settings;
    const goalPct = Math.min(100, Math.round(100 * today.new / st.dailyNew));
    const bl = Prog.countsByLevel(); const wotd = wordOfDay();
    const week = Hist.last(7); const maxW = Math.max(1, ...week.map(d => d.rev + d.new));
    const dayNames = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];
    const streak = Hist.streak();
    const xp = XP.toNext();
    const lvlNew = Prog.newCandidates({ level: st.level }).length;
    el.innerHTML = `<div class="view">
      <div class="hero">
        <div><h1>${greeting()} 👋</h1><p>${due ? `יש לך <b>${due}</b> מילים שמחכות לחזרה` : c.learned ? 'אין חזרות ממתינות — זמן טוב ללמוד מילים חדשות' : 'ברוכים הבאים! בואו נתחיל ללמוד את המילים הראשונות'}${today.new || today.rev ? ` · היום: ${today.new} חדשות, ${today.rev} תרגילים` : ''}</p></div>
        <div class="flex wrap">
          ${due ? `<button class="btn lg" id="h-review">🔁 חזרה (${due})</button>` : ''}
          <button class="btn lg ${due ? 'outline' : ''}" id="h-learn">📚 ${lvlNew ? 'ללמוד מילים חדשות' : 'ללמוד'}</button>
        </div>
      </div>
      <div class="grid c4 mt">
        <div class="card stat-card"><div class="ico-box">🔥</div><div class="stat"><div class="v">${streak}</div><div class="l">ימים ברצף${Store.state.streak.best > streak ? ` · שיא ${Store.state.streak.best}` : ''}</div></div></div>
        <div class="card stat-card"><div class="ico-box">📖</div><div class="stat"><div class="v">${c.learned}</div><div class="l">מילים נלמדו מתוך ${c.total.toLocaleString()}</div></div></div>
        <div class="card stat-card"><div class="ico-box">🏆</div><div class="stat"><div class="v">${c.mastered + c.known}</div><div class="l">מילים בשליטה מלאה</div></div></div>
        <div class="card stat-card"><div class="ico-box">⚡</div><div class="stat"><div class="v">${Store.state.xp.toLocaleString()}</div><div class="l">XP · רמה ${XP.level()} (${XP.title()})</div></div></div>
      </div>
      <div class="grid c3 mt">
        <div class="card flex" style="gap:1.2rem">
          ${ringSVG(goalPct, `${today.new}/${st.dailyNew}`, 'מילים חדשות', goalPct >= 100 ? '#22c55e' : '')}
          <div><h3>יעד יומי</h3><p class="small muted">${goalPct >= 100 ? '🎉 השגת את היעד להיום!' : `עוד ${st.dailyNew - today.new} מילים חדשות להשלמת היעד`}</p>
          <div class="small muted">חזרות היום: <b>${today.rev}</b> · דיוק: <b>${today.c + today.w ? Math.round(100 * today.c / (today.c + today.w)) : 0}%</b></div>
          <div class="progress thin mt" title="התקדמות לרמת XP הבאה"><i style="width:${Math.round(100 * (xp.have - xp.prev) / (xp.need - xp.prev))}%"></i></div><div class="small muted">${xp.need - xp.have} XP לרמה ${XP.level() + 1}</div></div>
        </div>
        <div class="card wotd">
          <h3>🌟 מילת היום</h3>
          <div class="flex between"><div class="w">${esc(wotd.word)}</div>${smallSpeak(wotd.word)}</div>
          <div class="muted small">${POS[wotd.pos]} · ${LEVELS[wotd.level].code}</div>
          <div style="font-size:1.2rem;font-weight:700;margin:.3rem 0">${esc(wotd.he)}</div>
          <div class="small muted en" style="direction:ltr">${highlightWord(wotd.exEn, wotd.word)}</div>
          <button class="btn sm soft mt" data-open="${wotd.id}">פרטים</button>
        </div>
        <div class="card">
          <h3>📅 השבוע</h3>
          <div class="bars">${week.map(d => { const v = d.rev + d.new; const isToday = d.key === dayKey(); return `<div class="b" title="${d.key}: ${d.new} חדשות, ${d.rev} תרגילים"><i class="${isToday ? 'today' : ''}" style="height:${Math.max(2, Math.round(100 * v / maxW))}%"></i><span>${dayNames[keyToDate(d.key).getDay()]}</span></div>`; }).join('')}</div>
        </div>
      </div>
      <div class="grid c2 mt">
        <div class="card">
          <h3>📊 התקדמות לפי רמה</h3>
          ${[1, 2, 3, 4, 5].map(l => `<div class="level-bar"><span class="lv" style="background:${LEVELS[l].color}">${LEVELS[l].code}</span><div class="progress"><i style="width:${bl[l].total ? Math.round(100 * bl[l].learned / bl[l].total) : 0}%;background:${LEVELS[l].color}"></i></div><span class="n">${bl[l].learned} / ${bl[l].total}</span></div>`).join('')}
        </div>
        <div class="card">
          <h3>🚀 פעולות מהירות</h3>
          <div class="grid c2" style="gap:.6rem">
            <button class="btn" data-nav="practice">✏️ תרגול חופשי</button>
            <button class="btn" data-nav="dictionary">📕 המילון</button>
            <button class="btn" id="h-diff" ${c.difficult ? '' : 'disabled'}>🧗 מילים קשות (${c.difficult})</button>
            <button class="btn" id="h-fav" ${c.fav >= 4 ? '' : 'disabled'}>⭐ מועדפים (${c.fav})</button>
            <button class="btn" id="h-placement">🧭 ${Store.state.placement ? 'מבחן רמה מחדש' : 'מבחן רמה'}</button>
            <button class="btn" data-nav="stats">📈 סטטיסטיקות</button>
          </div>
          ${!Store.state.placement && c.learned < 20 ? '<div class="tip mt">💡 טיפ: מבחן הרמה הקצר יעזור לדלג על מילים שאתם כבר מכירים.</div>' : ''}
        </div>
      </div>
    </div>`;
    const hr = $('#h-review'); if (hr) hr.onclick = () => Review.start();
    $('#h-learn').onclick = () => App.navigate('learn');
    $('#h-diff').onclick = () => Practice.start({ words: Prog.difficultList(), type: 'mixed', title: 'תרגול מילים קשות', count: st.practiceCount });
    $('#h-fav').onclick = () => Practice.start({ words: Words.filter({ fav: true }), type: 'mixed', title: 'תרגול מועדפים', count: st.practiceCount });
    $('#h-placement').onclick = () => App.navigate('placement');
  },
};

/* ================= LEARN ================= */
Views.learn = {
  state: { level: 0, cat: '' },
  render(el) {
    const st = Store.state.settings; const s = this.state; if (!s.level) s.level = st.level;
    const bl = Prog.countsByLevel();
    const remaining = Prog.newCandidates({ level: s.level, cat: s.cat }).length;
    const catCounts = {}; for (const k of Object.keys(CATS)) catCounts[k] = Prog.newCandidates({ level: s.level, cat: k }).length;
    const today = Hist.day();
    el.innerHTML = `<div class="view">
      <div class="page-head"><div><h1>📚 למידת מילים חדשות</h1><p>בחרו רמה (וקטגוריה, אם רוצים) ונתחיל. היום למדת ${today.new} מתוך יעד של ${st.dailyNew}.</p></div></div>
      <div class="card"><h3>רמה</h3><div class="grid c5" style="grid-template-columns:repeat(5,1fr);gap:.6rem" id="lv-grid">
        ${[1, 2, 3, 4, 5].map(l => `<div class="card clickable ${s.level === l ? 'selected' : ''}" data-lvl="${l}" style="padding:.8rem;text-align:center"><div style="font-family:var(--font-en);font-weight:800;font-size:1.3rem;color:${LEVELS[l].color}">${LEVELS[l].code}</div><div class="small">${LEVELS[l].name}</div><div class="progress thin mt"><i style="width:${bl[l].total ? Math.round(100 * bl[l].learned / bl[l].total) : 0}%;background:${LEVELS[l].color}"></i></div><div class="small muted" style="font-family:var(--font-en)">${bl[l].total - bl[l].learned} חדשות</div></div>`).join('')}
      </div><p class="small muted mt">${LEVELS[s.level].desc}</p></div>
      <div class="card mt"><h3>קטגוריה <span class="muted small">(לא חובה)</span></h3><div class="chips">
        <button class="chip ${!s.cat ? 'active' : ''}" data-cat="">הכל <span class="n">${Prog.newCandidates({ level: s.level }).length}</span></button>
        ${Object.entries(CATS).filter(([k]) => catCounts[k] > 0 || s.cat === k).map(([k, v]) => `<button class="chip ${s.cat === k ? 'active' : ''}" data-cat="${k}">${CAT_ICONS[k]} ${v} <span class="n">${catCounts[k]}</span></button>`).join('')}
      </div></div>
      <div class="card mt flex between wrap">
        <div class="field" style="margin:0"><label>מילים בסשן</label><select class="input" id="ln-count">${[4, 6, 8, 10, 12, 15, 20].map(n => `<option value="${n}" ${n === st.learnBatch ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="grow"><b>${remaining}</b> <span class="muted">מילים חדשות זמינות בבחירה</span>${remaining === 0 ? '<div class="small muted">כל המילים כאן כבר נלמדו — נסו רמה או קטגוריה אחרת</div>' : ''}</div>
        <button class="btn primary lg" id="ln-start" ${remaining ? '' : 'disabled'}>▶ התחלת למידה</button>
      </div>
      <div class="tip mt">איך זה עובד: כל מילה מוצגת עם תרגום, הקראה ומשפט דוגמה. אחר כך מתרגלים אותה ב-3 סוגי תרגילים שונים. המילים ייכנסו למערכת החזרה המרווחת ויופיעו שוב בזמן הנכון.</div>
    </div>`;
    $$('[data-lvl]', el).forEach(b => b.onclick = () => { s.level = +b.dataset.lvl; s.cat = ''; st.level = s.level; Store.save(); this.render(el); });
    $$('[data-cat]', el).forEach(b => b.onclick = () => { s.cat = b.dataset.cat; this.render(el); });
    $('#ln-count').onchange = e => { st.learnBatch = +e.target.value; Store.save(); };
    $('#ln-start').onclick = () => Learn.start({ level: s.level, cat: s.cat, count: st.learnBatch, title: `למידה · ${LEVELS[s.level].code}${s.cat ? ' · ' + CATS[s.cat] : ''}` });
  },
};

/* ================= REVIEW ================= */
Views.review = {
  render(el) {
    const due = Prog.dueList(); const st = Store.state.settings; const c = Prog.counts();
    const now = Date.now();
    const soon = Words.all.filter(w => { const p = Prog.get(w.id); return p && p.s !== 'new' && p.s !== 'known' && p.due > now && p.due < now + DAY; }).length;
    const tomorrow = Words.all.filter(w => { const p = Prog.get(w.id); return p && p.s !== 'new' && p.s !== 'known' && p.due >= now + DAY && p.due < now + 2 * DAY; }).length;
    el.innerHTML = `<div class="view">
      <div class="page-head"><div><h1>🔁 חזרה מרווחת</h1><p>המערכת מתזמנת כל מילה בדיוק כשאתם עומדים לשכוח אותה.</p></div>${c.learned ? '<button class="btn" id="rv-move" title="להעביר מילים מלמידה לחזרה או לידועות">🔀 העברת מילים</button>' : ''}</div>
      <div class="grid c3">
        <div class="card stat-card"><div class="ico-box">⏰</div><div class="stat"><div class="v">${due.length}</div><div class="l">ממתינות עכשיו</div></div></div>
        <div class="card stat-card"><div class="ico-box">🕐</div><div class="stat"><div class="v">${soon}</div><div class="l">ב-24 השעות הקרובות</div></div></div>
        <div class="card stat-card"><div class="ico-box">📆</div><div class="stat"><div class="v">${tomorrow}</div><div class="l">מחר</div></div></div>
      </div>
      ${due.length ? `<div class="card mt">
        <h3>אופן החזרה</h3>
        <div class="grid c2">
          <div class="card clickable mode-card ${st.reviewMode === 'flash' ? 'selected' : ''}" data-rm="flash"><div class="ico">🃏</div><div><b>כרטיסיות</b><div class="d">רואים את המילה, נזכרים, הופכים ומדרגים כמה זכרתם. הדירוג קובע מתי המילה תחזור.</div></div></div>
          <div class="card clickable mode-card ${st.reviewMode === 'mixed' ? 'selected' : ''}" data-rm="mixed"><div class="ico">🎲</div><div><b>תרגילים מעורבים</b><div class="d">בחירה, הקלדה, האזנה והשלמה — המערכת בודקת אתכם. תשובה נכונה = "טוב", טעות = "שוב".</div></div></div>
        </div>
        <div class="flex wrap mt between">
          <div class="field" style="margin:0"><label>צד קדמי בכרטיסייה</label><select class="input" id="rv-front"><option value="en" ${st.reviewFront === 'en' ? 'selected' : ''}>אנגלית (נזכרים בתרגום)</option><option value="he" ${st.reviewFront === 'he' ? 'selected' : ''}>עברית (נזכרים במילה)</option><option value="mix" ${st.reviewFront === 'mix' ? 'selected' : ''}>מעורב</option></select></div>
          <div class="field" style="margin:0"><label>מקסימום מילים בסשן</label><select class="input" id="rv-limit">${[10, 20, 30, 50, 75, 100, 200].map(n => `<option value="${n}" ${n === st.dailyReview ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
          <button class="btn primary lg" id="rv-start">▶ התחלת חזרה (${Math.min(due.length, st.dailyReview)})</button>
        </div>
      </div>` : `<div class="card mt empty"><div class="ico">🎉</div><h3>אין מילים לחזרה כרגע</h3><p>${c.learned ? 'כל הכבוד! חזרו מאוחר יותר או למדו מילים חדשות.' : 'עדיין לא למדת מילים. התחילו בלמידה והמילים יופיעו כאן לחזרה.'}</p><button class="btn primary" data-nav="learn">📚 ללמוד מילים חדשות</button></div>`}
      <div class="card mt"><h3>הבאות בתור</h3>
        ${due.length ? `<div class="list">${due.slice(0, 12).map(w => `<div class="row" data-open="${w.id}"><span class="w">${esc(w.word)}</span><span class="he">${esc(w.he)}</span><span class="meta">${lvlBadge(w.level)}<span class="badge">${STATUS[Prog.status(w.id)].he}</span></span></div>`).join('')}${due.length > 12 ? `<div class="small muted center mt">ועוד ${due.length - 12}...</div>` : ''}</div>` : '<p class="muted small">אין מילים ממתינות.</p>'}
      </div>
    </div>`;
    $$('[data-rm]', el).forEach(b => b.onclick = () => { st.reviewMode = b.dataset.rm; Store.save(); this.render(el); });
    const f = $('#rv-front'); if (f) f.onchange = e => { st.reviewFront = e.target.value; Store.save(); };
    const l = $('#rv-limit'); if (l) l.onchange = e => { st.dailyReview = +e.target.value; Store.save(); this.render(el); };
    const b = $('#rv-start'); if (b) b.onclick = () => Review.start();
    const mv = $('#rv-move'); if (mv) mv.onclick = () => Views.dictionary.startMove();
  },
};

/* ================= PRACTICE ================= */
Views.practice = {
  state: { type: 'mixed', source: 'learned', level: 0, cat: '' },
  pool() {
    const s = this.state;
    switch (s.source) {
      case 'learned': return Words.all.filter(w => Prog.isLearned(w.id));
      case 'review': return Words.all.filter(w => Prog.status(w.id) === 'review');
      case 'learning': return Words.all.filter(w => Prog.status(w.id) === 'learning');
      case 'level': return Words.all.filter(w => w.level === (s.level || Store.state.settings.level) && (s.allWords || Prog.isLearned(w.id)));
      case 'cat': return Words.all.filter(w => w.cat === s.cat && (s.allWords || Prog.isLearned(w.id)));
      case 'difficult': return Prog.difficultList();
      case 'fav': return Words.filter({ fav: true });
      case 'recent': return Words.all.filter(w => { const p = Prog.get(w.id); return p && p.s !== 'new' && Date.now() - p.added < 7 * DAY; });
      case 'mastered': return Words.all.filter(w => ['mastered', 'known'].includes(Prog.status(w.id)));
    }
    return [];
  },
  render(el) {
    const s = this.state, st = Store.state.settings; if (!s.level) s.level = st.level; if (!s.cat) s.cat = 'basics';
    if (s.source === 'due') s.source = 'review';
    const srcPool = this.pool(); const c = Prog.counts();
    const isSpeech = SPEECH_TYPES.includes(s.type);
    const pool = isSpeech ? srcPool.filter(w => speechFits(s.type, w)) : srcPool;
    const spOff = isSpeech && !Speech.available();
    el.innerHTML = `<div class="view">
      <div class="page-head"><div><h1>✏️ תרגול חופשי</h1><p>תשובה נכונה על מילה שמחכה לחזרה נספרת כחזרה, וטעות מחזירה את המילה לתור. במצב "אתגר", מילה חדשה שתורגלה נכנסת לרשימת המילים שנלמדו.</p></div></div>
      <div class="card"><h3>סוג תרגיל</h3><div class="grid c3" style="gap:.6rem">
        ${Object.entries(EX_TYPES).filter(([k]) => k !== 'flash').map(([k, v]) => `<div class="card clickable mode-card ${s.type === k ? 'selected' : ''}${v.speech && !Speech.available() ? ' dim' : ''}" data-type="${k}" style="padding:.8rem"><div class="ico">${v.icon}</div><div><b>${v.name}</b><div class="d">${v.desc}</div></div></div>`).join('')}
      </div>
      ${spOff ? `<div class="sp-note warn mt">תרגילי הדיבור אינם זמינים כרגע${Store.state.settings.speech ? '' : ' (כבויים בהגדרות)'}. <button class="btn sm" data-nav="settings">לפתיחת ההגדרות</button></div>` : ''}
      ${isSpeech && !spOff ? `<div class="sp-note mt">🎤 בתרגיל הזה תדברו למיקרופון. ${Speech.mode() === 'local' ? 'הזיהוי רץ במחשב שלכם, בלי אינטרנט.' : 'התוכנה תיתן ציון הגייה לכל אמירה.'}</div>` : ''}
      </div>
      <div class="card mt"><h3>אילו מילים?</h3>
        <div class="radio-list">
          <label><input type="radio" name="src" value="learned" ${s.source === 'learned' ? 'checked' : ''}> כל המילים שלמדתי <span class="muted small">(${c.learned})</span></label>
          <label><input type="radio" name="src" value="learning" ${s.source === 'learning' ? 'checked' : ''}> מילים בלמידה <span class="muted small">(${c.learning})</span></label>
          <label><input type="radio" name="src" value="review" ${s.source === 'review' ? 'checked' : ''}> מילים בחזרה <span class="muted small">(${c.review})</span></label>
          <label><input type="radio" name="src" value="mastered" ${s.source === 'mastered' ? 'checked' : ''}> מילים בשליטה (כולל ידועות) <span class="muted small">(${c.mastered + c.known})</span></label>
          <label><input type="radio" name="src" value="recent" ${s.source === 'recent' ? 'checked' : ''}> מילים מהשבוע האחרון</label>
          <label><input type="radio" name="src" value="difficult" ${s.source === 'difficult' ? 'checked' : ''}> מילים קשות לי <span class="muted small">(${c.difficult})</span></label>
          <label><input type="radio" name="src" value="fav" ${s.source === 'fav' ? 'checked' : ''}> מועדפים <span class="muted small">(${c.fav})</span></label>
          <label><input type="radio" name="src" value="level" ${s.source === 'level' ? 'checked' : ''}> לפי רמה: <select class="input" id="pr-level" style="width:auto;padding:.2rem .5rem">${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${s.level === l ? 'selected' : ''}>${LEVELS[l].code} ${LEVELS[l].name}</option>`).join('')}</select></label>
          <label><input type="radio" name="src" value="cat" ${s.source === 'cat' ? 'checked' : ''}> לפי קטגוריה: <select class="input" id="pr-cat" style="width:auto;padding:.2rem .5rem">${Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${s.cat === k ? 'selected' : ''}>${CAT_ICONS[k]} ${v}</option>`).join('')}</select></label>
        </div>
        ${['level', 'cat'].includes(s.source) ? `<label class="flex mt" style="cursor:pointer"><input type="checkbox" id="pr-all" ${s.allWords ? 'checked' : ''}> לכלול גם מילים שעוד לא למדתי (מצב "אתגר")</label>` : ''}
      </div>
      <div class="card mt flex between wrap">
        <div class="field" style="margin:0"><label>מספר תרגילים</label><select class="input" id="pr-count">${[5, 10, 15, 20, 30, 50].map(n => `<option value="${n}" ${n === st.practiceCount ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="grow"><b>${pool.length}</b> <span class="muted">מילים זמינות</span>${pool.length < 4 ? `<div class="small muted">${isSpeech && srcPool.length >= 4 ? 'אין מספיק מילים מתאימות לתרגיל דיבור בבחירה הזו.' : 'צריך לפחות 4 מילים. למדו עוד מילים או בחרו מקור אחר.'}</div>` : ''}</div>
        <button class="btn primary lg" id="pr-start" ${pool.length >= 4 && !spOff ? '' : 'disabled'}>▶ התחלת תרגול</button>
      </div>
    </div>`;
    $$('[data-type]', el).forEach(b => b.onclick = () => { s.type = b.dataset.type; this.render(el); });
    $$('input[name=src]', el).forEach(r => r.onchange = () => { s.source = r.value; this.render(el); });
    $('#pr-level').onchange = e => { s.level = +e.target.value; s.source = 'level'; this.render(el); };
    $('#pr-cat').onchange = e => { s.cat = e.target.value; s.source = 'cat'; this.render(el); };
    const all = $('#pr-all'); if (all) all.onchange = e => { s.allWords = e.target.checked; this.render(el); };
    $('#pr-count').onchange = e => { st.practiceCount = +e.target.value; Store.save(); };
    $('#pr-start').onclick = () => Practice.start({ words: pool, type: s.type, count: st.practiceCount, title: `תרגול: ${EX_TYPES[s.type].name}` });
  },
};

/* ================= DICTIONARY ================= */
Views.dictionary = {
  /* sel: מילים מסומנות במצב "העברת מילים" (null = לא במצב הזה) · undo: ההעברה האחרונה, לביטול */
  state: { q: '', level: 0, cat: '', pos: '', status: '', sort: 'level', shown: 100, sel: null, undo: null },
  /** כניסה למצב "העברת מילים". ברירת המחדל: המילים שבלמידה */
  startMove() { Object.assign(this.state, { q: '', level: 0, cat: '', pos: '', status: 'learning', shown: 100, sel: new Set(), undo: null }); App.navigate('dictionary'); },
  moveSelected(to) {
    const s = this.state, ids = [...s.sel].filter(id => Words.get(id) && Prog.canMove(id, to));
    if (!ids.length) { toast('אין בין המסומנות מילים שאפשר להעביר לשם'); return; }
    s.undo = [];
    ids.forEach((id, i) => {
      const prev = { ...Prog.get(id) };
      // הרבה מילים ביחד: מפזרים את החזרה על פני שבועיים, שלא יפלו כולן באותו יום
      Prog.move(id, to, ids.length > 15 ? 7 + i % 14 : 7);
      s.undo.push({ id, prev, last: Prog.get(id).last });
    });
    s.sel = new Set(); Achievements.check(); App.renderNav();
    const where = { learning: 'ללמידה', review: 'לחזרה', known: 'לידועות' }[to];
    s.undoText = ids.length === 1 ? `מילה אחת הועברה ${where}` : `${ids.length} מילים הועברו ${where}`;
    toast(s.undoText, 'success');
  },
  undoMove() {
    let n = 0;
    for (const u of this.state.undo || []) {
      const p = Prog.get(u.id);
      if (p && p.last === u.last) { Store.state.progress[u.id] = { ...u.prev, fav: p.fav, note: p.note }; n++; }
    }
    this.state.undo = null; Store.save(); App.renderNav(); toast(n === 1 ? 'המילה הוחזרה למצב הקודם' : `${n} מילים הוחזרו למצב הקודם`);
  },
  render(el) {
    const s = this.state;
    let list = Words.filter({ q: s.q, level: s.level, cat: s.cat, pos: s.pos, status: s.status, fav: s.status === 'fav' });
    if (!s.q) {
      if (s.sort === 'az') list = list.slice().sort((a, b) => a.word.localeCompare(b.word));
      else if (s.sort === 'recent') list = list.slice().sort((a, b) => ((Prog.get(b.id) || {}).last || 0) - ((Prog.get(a.id) || {}).last || 0));
      else if (s.sort === 'due') list = list.slice().sort((a, b) => ((Prog.get(a.id) || {}).due || 9e15) - ((Prog.get(b.id) || {}).due || 9e15));
    }
    const c = Prog.counts();
    const pickable = s.sel ? list.filter(w => Prog.status(w.id) !== 'new') : [];
    el.innerHTML = `<div class="view">
      <div class="page-head"><div><h1>📕 המילון</h1><p>${Words.all.length.toLocaleString()} מילים · ${c.learned} נלמדו · ${c.fav} מועדפים</p></div>
        <div class="flex wrap">${c.learned ? `<button class="btn ${s.sel ? 'primary' : ''}" id="dc-move" title="להעביר מילים מלמידה לחזרה או לידועות">${s.sel ? '✕ סיום העברה' : '🔀 העברת מילים'}</button>` : ''}<button class="btn" id="dc-add">➕ מילה משלי</button><button class="btn ghost" id="dc-export" title="ייצוא רשימת המילים לקובץ CSV">⬇ CSV</button></div></div>
      <div class="filters">
        <input class="input search" id="dc-q" placeholder="🔍 חיפוש באנגלית או בעברית..." value="${esc(s.q)}">
        <select class="input" id="dc-level"><option value="0">כל הרמות</option>${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${s.level === l ? 'selected' : ''}>${LEVELS[l].code} ${LEVELS[l].name}</option>`).join('')}</select>
        <select class="input" id="dc-cat"><option value="">כל הקטגוריות</option>${Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${s.cat === k ? 'selected' : ''}>${CAT_ICONS[k]} ${v}</option>`).join('')}</select>
        <select class="input" id="dc-status"><option value="">כל הסטטוסים</option><option value="new" ${s.status === 'new' ? 'selected' : ''}>חדש</option><option value="learned" ${s.status === 'learned' ? 'selected' : ''}>נלמדו</option><option value="learning" ${s.status === 'learning' ? 'selected' : ''}>בלמידה</option><option value="review" ${s.status === 'review' ? 'selected' : ''}>בחזרה</option><option value="mastered" ${s.status === 'mastered' ? 'selected' : ''}>נשלט</option><option value="known" ${s.status === 'known' ? 'selected' : ''}>ידוע</option><option value="difficult" ${s.status === 'difficult' ? 'selected' : ''}>קשות</option><option value="fav" ${s.status === 'fav' ? 'selected' : ''}>⭐ מועדפים</option></select>
        <select class="input" id="dc-sort"><option value="level" ${s.sort === 'level' ? 'selected' : ''}>מיון: לפי רמה</option><option value="az" ${s.sort === 'az' ? 'selected' : ''}>מיון: א-ב</option><option value="recent" ${s.sort === 'recent' ? 'selected' : ''}>מיון: נראו לאחרונה</option><option value="due" ${s.sort === 'due' ? 'selected' : ''}>מיון: חזרה קרובה</option></select>
      </div>
      <div class="flex between wrap mb"><span class="muted small">${list.length.toLocaleString()} תוצאות</span>
        <div class="chips">${Object.entries(POS).slice(0, 5).map(([k, v]) => `<button class="chip ${s.pos === k ? 'active' : ''}" data-pos="${s.pos === k ? '' : k}">${v}</button>`).join('')}</div>
        ${list.length >= 4 ? `<button class="btn sm" id="dc-practice">✏️ תרגול התוצאות</button>` : ''}</div>
      ${s.sel ? `<div class="card mv-bar">
        <div class="flex wrap between"><div class="flex wrap"><b id="mv-count"></b>
          <button class="btn sm" id="mv-all" ${pickable.length ? '' : 'disabled'}>☑ סימון כל התוצאות (${pickable.length.toLocaleString()})</button><button class="btn sm ghost" id="mv-none">ניקוי</button></div>
          <div class="flex wrap"><span class="muted small">להעביר:</span>
          <button class="btn sm" data-mv="review" title="${esc(MOVE_UI.review.tip)}">🔁 לחזרה</button>
          <button class="btn sm" data-mv="known" title="${esc(MOVE_UI.known.tip)}">✅ לידועות</button>
          <button class="btn sm" data-mv="learning" title="${esc(MOVE_UI.learning.tip)}">📖 ללמידה</button></div></div>
        ${s.undo ? `<div class="flex small mv-undo"><span>✓ ${s.undoText}</span><button class="btn sm" id="mv-undo">↩ ביטול ההעברה</button></div>` : `<div class="muted small mv-undo">מסמנים מילים ובוחרים לאן להעביר. <b>לחזרה</b> — יופיעו שוב בעוד שבוע. <b>לידועות</b> — לא יופיעו יותר בחזרות.</div>`}
      </div>` : ''}
      <div class="card" style="padding:.4rem .8rem"><div class="list" id="dc-list"></div>
        ${list.length > s.shown ? `<div class="center mt mb"><button class="btn" id="dc-more">הצג עוד (${list.length - s.shown} נוספות)</button></div>` : ''}
        ${!list.length ? '<div class="empty"><div class="ico">🔎</div>לא נמצאו מילים</div>' : ''}
      </div>
    </div>`;
    $('#dc-list').innerHTML = list.slice(0, s.shown).map(w => this.row(w)).join('');
    const q = $('#dc-q'); q.oninput = debounce(() => { s.q = q.value; s.shown = 100; this.render(el); $('#dc-q').focus(); const v = $('#dc-q'); v.setSelectionRange(v.value.length, v.value.length); }, 200);
    $('#dc-level').onchange = e => { s.level = +e.target.value; s.shown = 100; this.render(el); };
    $('#dc-cat').onchange = e => { s.cat = e.target.value; s.shown = 100; this.render(el); };
    $('#dc-status').onchange = e => { s.status = e.target.value; s.shown = 100; this.render(el); };
    $('#dc-sort').onchange = e => { s.sort = e.target.value; this.render(el); };
    $$('[data-pos]', el).forEach(b => b.onclick = () => { s.pos = b.dataset.pos; this.render(el); });
    const more = $('#dc-more'); if (more) more.onclick = () => { s.shown += 200; this.render(el); };
    $('#dc-add').onclick = () => customWordForm();
    $('#dc-export').onclick = () => {
      const csv = '﻿word,pos,hebrew,example,example_he,level,category,status\n' + list.map(w => [w.word, POS[w.pos], w.he, w.exEn, w.exHe, LEVELS[w.level].code, CATS[w.cat], STATUS[Prog.status(w.id)].he].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      downloadFile(`english-master-words-${dayKey()}.csv`, csv, 'text/csv;charset=utf-8');
    };
    const mvb = $('#dc-move'); if (mvb) mvb.onclick = () => { if (s.sel) { s.sel = s.undo = null; this.render(el); } else if (s.status === '' || s.status === 'new') { s.sel = new Set(); s.status = 'learning'; s.shown = 100; this.render(el); } else { s.sel = new Set(); this.render(el); } };
    if (s.sel) {
      const sync = () => {
        const n = s.sel.size; $('#mv-count').textContent = n === 0 ? 'לא סומנו מילים' : n === 1 ? 'מילה אחת מסומנת' : `${n.toLocaleString()} מילים מסומנות`;
        $$('[data-mv]', el).forEach(b => { const k = [...s.sel].some(id => Prog.canMove(id, b.dataset.mv)); b.disabled = !k; b.classList.toggle('primary', k); });
        $('#mv-none').disabled = !n;
      };
      sync();
      $('#dc-list').onchange = e => { const id = e.target.dataset.pick; if (!id) return; if (e.target.checked) s.sel.add(id); else s.sel.delete(id); sync(); };
      $('#mv-all').onclick = () => { pickable.forEach(w => s.sel.add(w.id)); this.render(el); };
      $('#mv-none').onclick = () => { s.sel.clear(); this.render(el); };
      $$('[data-mv]', el).forEach(b => b.onclick = () => { const y = window.scrollY; this.moveSelected(b.dataset.mv); this.render(el); window.scrollTo(0, y); });
      const un = $('#mv-undo'); if (un) un.onclick = () => { this.undoMove(); this.render(el); };
    }
    const pr = $('#dc-practice'); if (pr) pr.onclick = () => Practice.start({ words: list, type: 'mixed', count: Store.state.settings.practiceCount, title: 'תרגול מהמילון' });
  },
  row(w) {
    const s = Prog.status(w.id);
    const sel = this.state.sel, tag = sel ? 'label' : 'div';
    return `<${tag} class="row" ${sel ? '' : `data-open="${w.id}"`}>
      ${sel ? `<input type="checkbox" class="mv-pick" data-pick="${esc(w.id)}" ${sel.has(w.id) ? 'checked' : ''} ${s === 'new' ? 'disabled title="המילה עוד לא נלמדה"' : ''}>` : ''}
      <span class="dot" style="background:${STATUS[s].color}" title="${STATUS[s].he}"></span>
      <span class="w">${esc(w.word)}</span>
      <span class="he">${esc(w.he)}</span>
      <span class="meta">${Prog.isFav(w.id) ? '<span class="fav-star">⭐</span>' : ''}${Prog.isDifficult(w.id) ? '<span class="badge danger">קשה</span>' : ''}<span class="badge">${POS[w.pos]}</span>${sel ? `<span class="badge" style="background:${STATUS[s].color}20;color:${STATUS[s].color}">${STATUS[s].he}</span>` : ''}${lvlBadge(w.level)}${smallSpeak(w.word)}</span>
    </${tag}>`;
  },
};

/* ================= STATS ================= */
Views.stats = {
  render(el) {
    const c = Prog.counts(), bl = Prog.countsByLevel(), bc = Prog.countsByCat();
    const days = Hist.last(30); const maxD = Math.max(1, ...days.map(d => d.rev + d.new));
    const totalSec = Hist.totalSec(); const active = Hist.activeDays();
    const sp = Prog.speechStats();
    // heatmap: 16 weeks ending today, columns = weeks, rows = Sun..Sat
    const weeks = 16; const cells = []; const start = new Date(); start.setDate(start.getDate() - (weeks * 7 - 1) - start.getDay());
    for (let i = 0; i < weeks * 7 + new Date().getDay() + 1; i++) { const d = new Date(start); d.setDate(start.getDate() + i); if (d > new Date()) break; const k = dayKey(d); const h = Store.state.history[k]; const v = h ? h.rev + h.new + (h.g || 0) + (h.cv || 0) + (h.ls || 0) : 0; cells.push({ k, v }); }
    const lvlOf = v => v === 0 ? 0 : v < 15 ? 1 : v < 40 ? 2 : v < 80 ? 3 : 4;
    const donut = [['mastered', c.mastered + c.known], ['review', c.review], ['learning', c.learning], ['new', c.new]];
    let acc = 0; const R = 40, C = 2 * Math.PI * R;
    const donutSvg = `<svg width="130" height="130" viewBox="0 0 100 100" style="transform:rotate(-90deg)">${donut.map(([k, v]) => { const f = v / Math.max(1, c.total); const seg = `<circle cx="50" cy="50" r="${R}" fill="none" stroke="${STATUS[k].color}" stroke-width="16" stroke-dasharray="${f * C} ${C}" stroke-dashoffset="${-acc * C}"/>`; acc += f; return seg; }).join('')}</svg>`;
    const got = Store.state.achievements;
    const diff = Prog.difficultList().slice(0, 10);
    const upcoming = [0, 1, 2, 3, 4, 5, 6].map(i => { const from = i === 0 ? 0 : keyToDate(daysAgoKey(-i)).getTime(); const to = keyToDate(daysAgoKey(-i - 1)).getTime(); let n = 0; for (const p of Object.values(Store.state.progress)) if (p.s !== 'new' && p.s !== 'known' && p.due >= from && p.due < to) n++; return n; });
    el.innerHTML = `<div class="view">
      <div class="page-head"><div><h1>📈 סטטיסטיקות</h1><p>חבר/ה מאז ${new Date(Store.state.created).toLocaleDateString('he-IL')} · ${active} ימי פעילות · ${Math.round(totalSec / 60)} דקות למידה</p></div></div>
      <div class="grid c4">
        <div class="card stat"><div class="v">${c.learned}</div><div class="l">מילים נלמדו</div></div>
        <div class="card stat"><div class="v">${Prog.accuracy()}%</div><div class="l">דיוק כולל</div></div>
        <div class="card stat"><div class="v">${Store.state.totals.reviews.toLocaleString()}</div><div class="l">תרגילים נענו</div></div>
        <div class="card stat"><div class="v">${Store.state.streak.best}</div><div class="l">שיא רצף (ימים)</div></div>
      </div>
      <div class="card mt"><h3>🗓️ פעילות ב-16 השבועות האחרונים</h3>
        <div class="heatmap">${cells.map(x => `<i data-l="${lvlOf(x.v)}" title="${x.k}: ${x.v} תרגילים"></i>`).join('')}</div>
        <div class="small muted mt">כל ריבוע = יום. כהה יותר = יותר תרגול.</div></div>
      <div class="grid c2 mt">
        <div class="card"><h3>📅 30 הימים האחרונים</h3>
          <div class="bars" style="height:140px">${days.map(d => `<div class="b" title="${d.key}: ${d.new} חדשות, ${d.rev} תרגילים, דיוק ${d.c + d.w ? Math.round(100 * d.c / (d.c + d.w)) : 0}%"><i class="${d.key === dayKey() ? 'today' : ''}" style="height:${Math.max(2, Math.round(100 * (d.rev + d.new) / maxD))}%"></i></div>`).join('')}</div>
          <div class="flex between small muted"><span>לפני 30 יום</span><span>היום</span></div>
          <div class="divider"></div>
          <div class="small">סה"כ ב-30 יום: <b>${days.reduce((a, d) => a + d.new, 0)}</b> מילים חדשות · <b>${days.reduce((a, d) => a + d.rev, 0)}</b> תרגילים · <b>${Math.round(days.reduce((a, d) => a + d.sec, 0) / 60)}</b> דקות</div>
        </div>
        <div class="card"><h3>🧩 מצב אוצר המילים</h3>
          <div class="flex" style="gap:1.5rem">${donutSvg}<div class="donut-legend grow">${donut.map(([k, v]) => `<div><span class="dot" style="background:${STATUS[k].color}"></span>${k === 'mastered' ? 'בשליטה (כולל ידועות)' : STATUS[k].he}<b>${v}</b></div>`).join('')}</div></div>
          <div class="divider"></div>
          <h3 class="small">🔮 חזרות צפויות בשבוע הקרוב</h3>
          <div class="bars" style="height:70px">${upcoming.map((n, i) => `<div class="b" title="${n} חזרות"><i style="height:${Math.max(2, Math.round(100 * n / Math.max(1, ...upcoming)))}%"></i><span>${i === 0 ? 'היום' : i === 1 ? 'מחר' : '+' + i}</span></div>`).join('')}</div>
        </div>
      </div>
      <div class="grid c2 mt">
        <div class="card"><h3>📊 לפי רמה</h3>${[1, 2, 3, 4, 5].map(l => `<div class="level-bar"><span class="lv" style="background:${LEVELS[l].color}">${LEVELS[l].code}</span><div class="progress"><i style="width:${bl[l].total ? Math.round(100 * bl[l].mastered / bl[l].total) : 0}%;background:${LEVELS[l].color}"></i></div><span class="n">${bl[l].learned}/${bl[l].total}</span></div>`).join('')}<div class="small muted">הפס המלא = בשליטה · המספר = נלמדו/סה"כ</div></div>
        <div class="card"><h3>🗂️ לפי קטגוריה</h3><div style="max-height:260px;overflow:auto">${Object.entries(CATS).map(([k, v]) => `<div class="level-bar"><span style="width:150px;font-size:.85rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${CAT_ICONS[k]} ${v}</span><div class="progress thin"><i style="width:${bc[k].total ? Math.round(100 * bc[k].learned / bc[k].total) : 0}%"></i></div><span class="n">${bc[k].learned}/${bc[k].total}</span></div>`).join('')}</div></div>
      </div>
      <div class="card mt"><div class="flex between"><h3>🧗 המילים הכי קשות לי</h3>${diff.length >= 4 ? '<button class="btn sm" id="st-diff">תרגול</button>' : ''}</div>
        ${diff.length ? `<div class="list">${diff.map(w => { const p = Prog.get(w.id); return `<div class="row" data-open="${w.id}"><span class="w">${esc(w.word)}</span><span class="he">${esc(w.he)}</span><span class="meta"><span class="badge danger">${p.w} טעויות</span><span class="badge success">${p.c} נכון</span></span></div>`; }).join('')}</div>` : '<p class="muted small">אין עדיין מילים קשות. מילה נחשבת "קשה" אחרי 2 טעויות לפחות.</p>'}
      </div>
      ${sp.attempts ? `<div class="card mt"><div class="flex between"><h3>🎤 הגייה</h3>${sp.weak.length >= 4 ? '<button class="btn sm" id="st-sp">תרגול הגייה</button>' : ''}</div>
        <div class="stats-row">
          <div class="stat"><div class="v">${sp.avg}%</div><div class="l">ציון הגייה ממוצע</div></div>
          <div class="stat"><div class="v">${sp.words.toLocaleString()}</div><div class="l">מילים שנאמרו</div></div>
          <div class="stat"><div class="v">${sp.attempts.toLocaleString()}</div><div class="l">סה"כ אמירות</div></div>
        </div>
        ${sp.weak.length ? `<div class="small muted mt">המילים שהכי קשה לכם להגות:</div>
          <div class="list">${sp.weak.slice(0, 8).map(x => `<div class="row" data-open="${x.w.id}"><span class="w">${esc(x.w.word)}</span><span class="he">${esc(x.w.he)}</span><span class="meta"><span class="badge warn">${x.avg}% הגייה</span><span class="badge">${x.n} נסיונות</span></span></div>`).join('')}</div>`
        : '<p class="muted small mt">כל המילים שנאמרו נקלטו היטב 👏</p>'}
      </div>` : ''}
      ${typeof Gram !== 'undefined' ? Gram.statsCard() : ''}
      ${typeof G2 !== 'undefined' ? G2.statsCard() : ''}
      <div class="card mt"><h3>🏅 הישגים <span class="muted small">(${Object.keys(got).length}/${ACHIEVEMENTS.length})</span></h3>
        <div class="achv-grid">${ACHIEVEMENTS.map(a => `<div class="achv ${got[a.id] ? '' : 'locked'}" title="${got[a.id] ? 'הושג ב-' + new Date(got[a.id]).toLocaleDateString('he-IL') : 'עדיין לא הושג'}"><div class="ico">${a.icon}</div><div class="n">${a.name}</div><div class="d">${a.desc}</div></div>`).join('')}</div>
      </div>
    </div>`;
    const sd = $('#st-diff'); if (sd) sd.onclick = () => Practice.start({ words: Prog.difficultList(), type: 'mixed', title: 'תרגול מילים קשות', count: Store.state.settings.practiceCount });
    const ss = $('#st-sp'); if (ss) ss.onclick = () => Practice.start({ words: sp.weak.map(x => x.w), type: 'say', title: 'תרגול הגייה', count: Store.state.settings.practiceCount });
  },
};

/* ================= SETTINGS ================= */
Views.settings = {
  render(el) {
    const st = Store.state.settings;
    const sw = (key, lbl, desc) => `<div class="switch"><div><div class="lbl">${lbl}</div><div class="desc">${desc}</div></div><button class="toggle ${st[key] ? 'on' : ''}" data-toggle="${key}" aria-label="${lbl}"></button></div>`;
    el.innerHTML = `<div class="view">
      <div class="page-head"><div><h1>⚙️ הגדרות</h1><p>ההגדרות נשמרות אוטומטית בדפדפן הזה.</p></div></div>
      <div class="grid c2">
        <div class="card"><h3>👤 כללי</h3>
          <div class="field"><label>השם שלך</label><input class="input" id="s-name" value="${esc(st.name)}" placeholder="כדי שנוכל לומר שלום"></div>
          <div class="field"><label>רמה נוכחית</label><select class="input" id="s-level">${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${st.level === l ? 'selected' : ''}>${LEVELS[l].code} — ${LEVELS[l].name}</option>`).join('')}</select><div class="hint">משפיעה על מילת היום ועל ברירת המחדל בלמידה</div></div>
          <div class="field"><label>יעד יומי — מילים חדשות: <b id="s-dn-v">${st.dailyNew}</b></label><input type="range" id="s-dn" min="3" max="50" value="${st.dailyNew}"><div class="hint">מומלץ 10–15. יותר מדי מילים חדשות = הרבה חזרות בהמשך.</div></div>
          <div class="field"><label>ערכת נושא</label><select class="input" id="s-theme"><option value="auto" ${st.theme === 'auto' ? 'selected' : ''}>אוטומטי (לפי המערכת)</option><option value="light" ${st.theme === 'light' ? 'selected' : ''}>בהיר</option><option value="dark" ${st.theme === 'dark' ? 'selected' : ''}>כהה</option></select></div>
          <div class="field"><label>גודל טקסט</label><select class="input" id="s-fs"><option value="sm" ${st.fontSize === 'sm' ? 'selected' : ''}>קטן</option><option value="md" ${st.fontSize === 'md' ? 'selected' : ''}>רגיל</option><option value="lg" ${st.fontSize === 'lg' ? 'selected' : ''}>גדול</option><option value="xl" ${st.fontSize === 'xl' ? 'selected' : ''}>גדול מאוד</option></select></div>
        </div>
        <div class="card"><h3>🔊 הקראה וצלילים</h3>
          <div class="field"><label>קול הקראה</label><select class="input" id="s-voice"><option value="">אוטומטי (המומלץ)</option>${TTS.voices.map(v => `<option value="${esc(v.name)}" ${st.ttsVoice === v.name ? 'selected' : ''}>${esc(v.name)} (${v.lang})${TTS.isOnline(v) ? ' ☁️ מקוון' : ''}</option>`).join('')}</select><div class="hint">${TTS.supported ? (TTS.voices.length ? `${TTS.voices.length} קולות באנגלית זמינים · ☁️ = קול מקוון (דורש אינטרנט, מגיב לאט יותר)` : 'טוען קולות... (אם אין, נסו בדפדפן Edge או Chrome)') : 'הדפדפן לא תומך בהקראה'}</div></div>
          <div class="field"><label>מהירות הקראה: <b id="s-rate-v">${st.ttsRate}</b></label><input type="range" id="s-rate" min="0.5" max="1.3" step="0.05" value="${st.ttsRate}"></div>
          <div class="flex wrap"><button class="btn" id="s-test">▶ בדיקת קול</button><button class="btn" id="s-ttslog">🩺 אבחון הקראה</button></div>
          <div class="mt">
            ${sw('autoPlay', 'הקראה אוטומטית', 'המילה מוקראת אוטומטית כשהיא מוצגת')}
            ${sw('sounds', 'צלילי משוב', 'צליל קצר בתשובה נכונה / שגויה')}
          </div>
        </div>
        <div class="card"><h3>🎤 תרגילי דיבור</h3>
          ${sw('speech', 'תרגילי דיבור עם מיקרופון', 'שלושה תרגילים בלשונית "תרגול". לא מופיעים בלמידה, בחזרה או במצב מעורב — רק בבחירה מפורשת.')}
          <div class="field mt"><label>רמת קפדנות בבדיקת ההגייה</label>
            <select class="input" id="s-spstrict">
              <option value="lenient" ${st.speechStrict === 'lenient' ? 'selected' : ''}>סלחני — מספיק שיובן (${SPEECH_PASS.lenient}%)</option>
              <option value="normal" ${st.speechStrict === 'normal' ? 'selected' : ''}>רגיל — מומלץ (${SPEECH_PASS.normal}%)</option>
              <option value="strict" ${st.speechStrict === 'strict' ? 'selected' : ''}>קפדני — הגייה מדויקת (${SPEECH_PASS.strict}%)</option>
            </select></div>
          <div class="field"><label>שיטת בדיקה</label>
            <select class="input" id="s-spmode">
              <option value="local" ${st.speechMode === 'local' ? 'selected' : ''}>מקומי — רץ במחשב, בלי אינטרנט (מומלץ)</option>
              <option value="cloud" ${st.speechMode === 'cloud' ? 'selected' : ''}>מקוון — השירות של גוגל (מדויק יותר, דורש אינטרנט לא מסונן)</option>
              <option value="auto" ${st.speechMode === 'auto' ? 'selected' : ''}>אוטומטי — מנסה מקוון, ואם חסום עובר למקומי</option>
            </select>
            <div class="hint">המנוע המקומי (Vosk) מגיע עם התוכנה ועובד לגמרי בלי אינטרנט — שום דבר לא נשלח לשום מקום. בטעינה הראשונה בכל פתיחה הוא לוקח כמה שניות.</div>
          </div>
          <div class="field"><label>מספר נסיונות לכל מילה</label>
            <select class="input" id="s-spatt">${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${n === st.speechAttempts ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
          <div id="s-spstatus" class="sp-note">בודק זמינות מיקרופון…</div>
          <button class="btn primary mt" id="s-sptest">🎤 בדיקת מיקרופון</button>
        </div>
        <div class="card"><h3>🎧 מבחני האזנה</h3>
          <div class="field"><label>רמת הסלחנות בבדיקת התרגום לעברית</label>
            <select class="input" id="s-lbstrict">${typeof lbStrictOptions === 'function' ? lbStrictOptions(lbStrict()) : ''}</select>
            <div class="hint">במבחן שאחרי שיחה: שומעים משפט, רואים אותו באנגלית וכותבים תרגום. ברירת המחדל היא המחמירה ביותר (5). בבדיקה ידנית רואים את התרגום הנכון ומסמנים בעצמך: נכון / חלקית / לא.</div></div>
        </div>
        <div class="card"><h3>🎯 למידה ותרגול</h3>
          ${sw('showExHe', 'תרגום משפטי הדוגמה', 'הצגת התרגום לעברית מתחת למשפט באנגלית')}
          ${sw('typoTolerance', 'סלחנות לשגיאות כתיב', 'טעות של אות אחת במילה ארוכה נחשבת "כמעט נכון"')}
          ${sw('retryWrong', 'חזרה על טעויות בסוף הסשן', 'מילים שטעיתם בהן חוזרות פעם נוספת באותו סשן')}
          <div class="field mt"><label>מילים בסשן למידה</label><select class="input" id="s-batch">${[4, 6, 8, 10, 12, 15, 20].map(n => `<option value="${n}" ${n === st.learnBatch ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        </div>
        <div class="card"><h3>👥 פרופילים</h3>
          <p class="small muted">אפשר ללמוד כמה אנשים באותו מחשב — לכל אחד התקדמות, חזרות, הישגים והגדרות נפרדים.</p>
          <div class="profile-list">${Profiles.list().map(p => profileCard(p, { active: p.id === Profiles.activeId(), action: 'pick' })).join('')}</div>
          <div class="flex wrap mt"><button class="btn primary" id="s-pf-add">➕ פרופיל חדש</button><button class="btn" id="s-pf-manage">⚙️ ניהול פרופילים</button></div>
        </div>
        <div class="card"><h3>💾 גיבוי ונתונים</h3>
          <p class="small muted">הגיבוי הוא של הפרופיל הפעיל בלבד (<b>${esc((Profiles.active() || {}).name || '')}</b>). כל ההתקדמות נשמרת בדפדפן שלכם בלבד (localStorage) — מומלץ לגבות מדי פעם, במיוחד לפני ניקוי היסטוריית הדפדפן או מעבר מחשב.</p>
          <div class="flex wrap"><button class="btn primary" id="s-export">⬇ ייצוא גיבוי</button><label class="btn">⬆ ייבוא גיבוי<input type="file" id="s-import" accept=".json" class="hidden"></label></div>
          <div class="divider"></div>
          <div class="flex wrap"><button class="btn" id="s-resetprog">↺ איפוס התקדמות בלבד</button><button class="btn danger" id="s-reset">🗑 מחיקת הנתונים של הפרופיל</button></div>
          <div class="divider"></div>
          <div class="small muted">גרסה 1.3 · ${Words.all.length.toLocaleString()} מילים במאגר · ${Store.state.custom.length} מילים אישיות<br>קיצורי מקלדת: <span class="kbd">1-4</span> בחירה/דירוג · <span class="kbd">Enter</span> בדיקה/המשך · <span class="kbd">Space</span> הפיכת כרטיס · <span class="kbd">P</span> הקראה · <span class="kbd">Esc</span> יציאה</div>
        </div>
      </div>
    </div>`;
    const save = () => { Store.save(); };
    $('#s-name').onchange = e => { st.name = e.target.value.trim(); save(); App.renderNav(); };
    $('#s-level').onchange = e => { st.level = +e.target.value; Views.learn.state.level = st.level; save(); };
    $('#s-dn').oninput = e => { st.dailyNew = +e.target.value; $('#s-dn-v').textContent = st.dailyNew; save(); };
    $('#s-theme').onchange = e => { st.theme = e.target.value; save(); App.applyTheme(); };
    $('#s-fs').onchange = e => { st.fontSize = e.target.value; save(); App.applyTheme(); };
    $('#s-voice').onchange = e => { st.ttsVoice = e.target.value; save(); TTS.speak('Hello! This is your new voice.'); };
    $('#s-rate').oninput = e => { st.ttsRate = +e.target.value; $('#s-rate-v').textContent = st.ttsRate; save(); };
    $('#s-test').onclick = () => TTS.speak('The quick brown fox jumps over the lazy dog.');
    $('#s-ttslog').onclick = () => this.ttsDiag();
    $('#s-batch').onchange = e => { st.learnBatch = +e.target.value; save(); };
    $('#s-spstrict').onchange = e => { st.speechStrict = e.target.value; save(); };
    $('#s-lbstrict').onchange = e => { st.lbStrict = e.target.value === 'manual' ? 'manual' : +e.target.value; save(); };
    $('#s-spmode').onchange = e => { st.speechMode = e.target.value; ASR.netBlocked = false; save(); this.speechStatus(); };
    $('#s-spatt').onchange = e => { st.speechAttempts = +e.target.value; save(); };
    $('#s-sptest').onclick = () => this.micTest();
    $('#s-pf-add').onclick = () => ProfileUI.edit(null);
    $('#s-pf-manage').onclick = () => ProfileUI.manage();
    $$('[data-pick]', el).forEach(b => b.onclick = () => {
      const id = b.dataset.pick; if (id === Profiles.activeId()) return;
      sessionStorage.setItem('em.picked', '1'); Profiles.switchTo(id);
    });
    this.speechStatus();
    $$('[data-toggle]', el).forEach(b => b.onclick = () => { st[b.dataset.toggle] = !st[b.dataset.toggle]; b.classList.toggle('on', st[b.dataset.toggle]); save(); });
    $('#s-export').onclick = () => { Store.saveNow(); Store.exportJSON(); toast('קובץ הגיבוי הורד', 'success'); };
    $('#s-import').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      if (!await Modal.confirm('ייבוא גיבוי', 'הייבוא יחליף את כל הנתונים הנוכחיים בנתונים מהקובץ. להמשיך?', { okText: 'ייבוא' })) return;
      try { Store.importJSON(await f.text()); Words.build(); App.applyTheme(); toast('הגיבוי יובא בהצלחה', 'success'); App.navigate('home'); }
      catch (err) { toast('הקובץ אינו גיבוי תקין', 'error'); }
    };
    $('#s-resetprog').onclick = async () => { if (await Modal.confirm('איפוס התקדמות', 'כל ההתקדמות, ההיסטוריה וההישגים יימחקו. ההגדרות והמילים האישיות יישמרו.', { danger: true, okText: 'איפוס' })) { const d = Store.defaults(); Object.assign(Store.state, { progress: {}, history: {}, achievements: {}, xp: 0, streak: d.streak, totals: d.totals, placement: null, grammar: d.grammar, convo: d.convo, library: d.library, g2: d.g2 }); Store.saveNow(); toast('ההתקדמות אופסה'); App.navigate('home'); } };
    $('#s-reset').onclick = async () => { if (await Modal.confirm('מחיקת הנתונים של הפרופיל', `פעולה זו תמחק את כל הנתונים של <b>${esc((Profiles.active() || {}).name || '')}</b>: התקדמות, הגדרות ומילים אישיות. פרופילים אחרים לא ייפגעו. אי אפשר לבטל.`, { danger: true, okText: 'מחיקה מלאה' })) { Store.reset(); Words.build(); App.applyTheme(); location.reload(); } };
  },

  /** אבחון הקראה: מה קרה בכל נסיון השמעה אחרון */
  ttsDiag() {
    const ms = n => n == null ? '—' : n < 1000 ? `${n}ms` : `${(n / 1000).toFixed(1)}s`;
    const rows = TTS.log.length
      ? TTS.log.map(r => `<tr><td>${r.t}</td><td class="en" dir="ltr">${esc(r.text.slice(0, 28))}</td><td>${r.kind === 'bad' ? '⚠️ ' : ''}${esc(r.ev)}</td><td dir="ltr">${ms(r.lat)}</td><td>${r.tries}</td><td class="small">${esc(r.voice || '')}${r.online ? ' ☁️' : ''}</td></tr>`).join('')
      : '<tr><td colspan="6" class="muted">עוד לא בוצעה הקראה מאז פתיחת התוכנה</td></tr>';
    const bad = TTS.log.filter(r => r.kind === 'bad').length;
    const cancels = TTS.log.filter(r => r.kind === 'cancel').length;
    const lats = TTS.log.filter(r => r.lat != null).map(r => r.lat);
    const avgLat = lats.length ? Math.round(lats.reduce((a, b) => a + b, 0) / lats.length) : null;
    const cur = TTS.pick(), local = TTS.bestLocal();
    const onlineTip = TTS.isOnline(cur)
      ? `<div class="sp-note warn mt">☁️ הקול שנבחר (<b>${esc(cur.name)}</b>) הוא <b>קול מקוון</b>: כל מילה נשלחת לגוגל ברשת וחוזרת כהקלטה.
          לכן יש השהיה לפני כל הקראה${avgLat != null ? ` (בממוצע ${ms(avgLat)})` : ''}, וברשת מסוננת או איטית היא עלולה להיחתך או לא להישמע.
          ${local ? `קול מקומי (<b>${esc(local.name)}</b>) מותקן במחשב ומגיב מיד.<br><button class="btn sm primary mt" id="td-local">💻 מעבר לקול המקומי</button>` : ''}</div>`
      : '';
    const m = Modal.open(`<div class="modal-head"><h2>🩺 אבחון הקראה</h2></div>
      <p class="small muted">כל שורה = הקראה אחת. "הושמע" = תקין. "הוחלף בהקראה חדשה" = הוקראה מילה אחרת לפני שהקודמת הסתיימה (למשל מעבר מהיר לשאלה הבאה) — זה תקין.
        "השהיה" = הזמן מהבקשה ועד שהקול התחיל להישמע.</p>
      <div class="sp-note ${bad ? 'warn' : ''}">${bad ? `⚠️ ${bad} ${plural(bad, 'הקראה שלא הושמעה', 'הקראות שלא הושמעו')} מתוך ${TTS.log.length}` : `✅ אין הקראות שנכשלו (${TTS.log.length} בסך הכול${cancels ? `, ${cancels} הוחלפו/נעצרו` : ''})`}
        · השהיה ממוצעת: <b dir="ltr">${ms(avgLat)}</b>
        · קול נבחר: <b>${esc(cur ? cur.name : '(ברירת מחדל של הדפדפן)')}</b>${TTS.isOnline(cur) ? ' ☁️' : ''}
        · קולות אנגליים זמינים: <b>${TTS.voices.length}</b></div>
      ${onlineTip}
      <div style="max-height:320px;overflow:auto;margin-top:.6rem">
        <table class="diag"><thead><tr><th>שעה</th><th>טקסט</th><th>תוצאה</th><th>השהיה</th><th>נסיונות</th><th>קול</th></tr></thead><tbody>${rows}</tbody></table>
      </div>
      <div class="modal-actions"><button class="btn" id="td-copy">📋 העתקה</button><button class="btn" id="td-clear">ניקוי</button><button class="btn primary" id="td-close">סגירה</button></div>`, { wide: true });
    const tl = $('#td-local', m); if (tl) tl.onclick = () => {
      Store.state.settings.ttsVoice = local.name; Store.save();
      TTS.speak('Hello! This is your new voice.');
      toast('עברנו לקול המקומי', 'success');
      if (App.view === 'settings') App.refresh(); else this.ttsDiag();
    };
    $('#td-close', m).onclick = () => Modal.close();
    $('#td-clear', m).onclick = () => { TTS.log = []; this.ttsDiag(); };
    $('#td-copy', m).onclick = async () => {
      const txt = TTS.log.map(r => `${r.t} | ${r.text} | ${r.ev} | ${ms(r.lat)} | ${r.tries} | ${r.voice}${r.online ? ' (online)' : ''}`).join('\n');
      try { await navigator.clipboard.writeText(txt); toast('הועתק', 'success'); } catch (e) { toast('ההעתקה נכשלה', 'error'); }
    };
  },

  /** שורת מצב: מה בדיוק זמין במחשב הזה */
  async speechStatus() {
    const box = $('#s-spstatus'); if (!box) return;
    const st = Store.state.settings;
    const lines = [];
    let cls = 'ok';
    if (!st.speech) { box.className = 'sp-note'; box.innerHTML = 'תרגילי הדיבור כבויים.'; return; }
    const mode = Speech.mode();
    if (mode === 'none') { cls = 'warn'; lines.push('❌ <b>אין תרגילי דיבור זמינים</b> — אין גישה למיקרופון בדפדפן הזה.'); }
    else if (mode === 'local') lines.push('💻 <b>זיהוי מקומי פעיל</b> — רץ במחשב שלכם, בלי אינטרנט ובלי לשלוח שום דבר החוצה.');
    else lines.push('☁️ <b>זיהוי מקוון (גוגל) פעיל</b> — מדויק יותר, אבל דורש אינטרנט לא מסונן.');
    if (Speech.insecure()) { cls = 'warn'; lines.push('⚠️ האפליקציה נפתחה כקובץ מקומי, ולכן הדפדפן עלול לחסום את המיקרופון. להפעלה תקינה: הקיצור <b>NY English Master</b> שבתיקיית התוכנה.'); }
    try {
      if (navigator.permissions && navigator.permissions.query) {
        const p = await navigator.permissions.query({ name: 'microphone' });
        if (p.state === 'denied') { cls = 'warn'; lines.push('🚫 הרשאת המיקרופון חסומה בדפדפן. לחצו על סמל המנעול בשורת הכתובת ואפשרו מיקרופון.'); }
        else if (p.state === 'prompt') lines.push('ℹ️ בפעם הראשונה הדפדפן יבקש אישור לגישה למיקרופון — יש לאשר.');
      }
    } catch (e) { /* לא נתמך בכל הדפדפנים */ }
    box.className = 'sp-note ' + (cls === 'warn' ? 'warn' : '');
    box.innerHTML = lines.join('<br>');
  },

  /** בדיקת מיקרופון: אומרים משפט קבוע ומקבלים ציון */
  micTest() {
    const SENT = 'I am learning English every day.';
    const m = Modal.open(`<div class="modal-head"><h2>🎤 בדיקת מיקרופון</h2></div>
      <p>לחצו על המיקרופון ואמרו בקול:</p>
      <div class="read-sent" dir="ltr">${esc(SENT)}</div>
      <div class="speak-area">
        <button class="mic-btn" id="mt-mic"><span class="mi">🎤</span><i class="pulse"></i></button>
        <div class="mic-msg" id="mt-msg">ממתין…</div>
        <div class="heard" id="mt-heard" dir="ltr"></div>
        <div id="mt-res" style="width:100%"></div>
      </div>
      <div class="modal-actions"><button class="btn" id="mt-close">סגירה</button></div>`);
    const mic = $('#mt-mic', m), msg = $('#mt-msg', m), heard = $('#mt-heard', m), res = $('#mt-res', m);
    let busy = false;
    $('#mt-close', m).onclick = () => { Speech.stopAll(); Modal.close(); this.speechStatus(); };
    Modal._onClose = () => Speech.stopAll();
    mic.onclick = async () => {
      if (busy) { if (Speech.mode() === 'local') Local.stop(); else ASR.stop(); return; }
      res.innerHTML = ''; heard.textContent = '';
      busy = true; mic.classList.add('live'); mic.querySelector('.mi').textContent = '⏹';
      msg.textContent = '🎙️ מקשיב… דברו עכשיו';
      const opts = { maxMs: 12000, onStatus: t => msg.textContent = t, onInterim: t => heard.textContent = t };
      const r = Speech.mode() === 'local' ? await Local.listen({ ...opts, multi: true }) : await ASR.listen(opts);
      busy = false; mic.classList.remove('live'); mic.querySelector('.mi').textContent = '🎤';
      if (r.error === 'aborted') return;       // החלון נסגר באמצע
      if (!r.ok) {
        msg.innerHTML = Speech.errText(r.error);
        // אבחנה ברורה + כפתור פעולה, במקום להשאיר את המשתמש מנחש
        const verdict = r.error === 'no-service' ? { t: '🚫 השירות של גוגל חסום ברשת', c: 'warn', rec: true }
          : r.error === 'no-match' ? { t: '🎤 המיקרופון עובד — הזיהוי לא הבין', c: '', rec: false }
          : r.error === 'no-speech' ? { t: '🔇 לא נקלט קול כלל', c: 'warn', rec: false }
          : { t: '⚠️ הזיהוי לא זמין', c: 'warn', rec: true };
        const canLocal = verdict.rec && Local.supported && Speech.mode() !== 'local';
        res.innerHTML = `<div class="sp-note ${verdict.c}"><b>${verdict.t}</b>${canLocal ? `<br><button class="btn sm primary mt" id="mt-tolocal">💻 מעבר לזיהוי מקומי</button>` : ''}</div>`;
        const tr = $('#mt-tolocal', m);
        if (tr) tr.onclick = () => {
          Store.state.settings.speechMode = 'local'; Store.save();
          toast('עברנו למנוע הזיהוי המקומי', 'success');
          Speech.stopAll(); Modal.close(); App.refresh();
        };
        this.speechStatus(); return;
      }
      const sc = scoreSpoken(SENT, r.results, { sentence: true });
      msg.innerHTML = '✅ <b>המיקרופון וזיהוי הדיבור עובדים</b>';
      const toks = spTokens(SENT).filter(t => t.norm);
      res.innerHTML = `<div class="sp-score ${sc.score >= Speech.pass() ? 'ok' : 'mid'}">
        <div class="ring" style="--p:${sc.score}"><span>${sc.score}<i>%</i></span></div>
        <div class="sp-meta"><div class="lab">כך נקלטה האמירה:</div>
        <div class="sent-marks" dir="ltr">${toks.map((t, i) => { const s = sc.marks[i] ? sc.marks[i].score : 0; return `<span class="mk ${s >= 80 ? 'g' : s >= 50 ? 'y' : 'r'}">${esc(t.raw)}</span>`; }).join(' ')}</div></div></div>`;
    };
  },
};

/* ================= PLACEMENT TEST ================= */
Views.placement = {
  render(el) {
    el.innerHTML = `<div class="view onboard card pad-lg">
      <div class="emoji">🧭</div><h1>מבחן רמה</h1>
      <p>25 שאלות קצרות (כ-3 דקות). המבחן יעריך את הרמה שלכם ויציע לסמן מילים קלות יותר כ"ידועות", כדי שלא תבזבזו זמן על מילים שאתם כבר מכירים.</p>
      <p class="small muted">אם אתם לא בטוחים — עדיף לבחור "לא יודע/ת". המבחן לא משנה שום דבר בלי אישורכם.</p>
      <div class="flex wrap" style="justify-content:center"><button class="btn primary lg" id="pl-start">▶ התחלה</button><button class="btn lg" data-nav="home">אולי אחר כך</button></div>
    </div>`;
    $('#pl-start').onclick = () => this.run(el);
  },
  run(el) {
    // 5 words from each level, HE→EN multiple choice
    const qs = [];
    for (const l of [1, 2, 3, 4, 5]) { const pool = Words.all.filter(w => w.level === l && !w.custom && ['n', 'v', 'adj'].includes(w.pos)); qs.push(...sample(pool, 5).map(w => ({ w, l }))); }
    let i = 0; const score = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const show = () => {
      if (i >= qs.length) return this.result(el, score);
      const { w } = qs[i]; const opts = shuffle([w, ...distractors(w, 3, 'en')]);
      el.innerHTML = `<div class="session"><div class="session-head"><div class="progress"><i style="width:${Math.round(100 * i / qs.length)}%"></i></div><span class="cnt">${i + 1} / ${qs.length}</span></div>
        <div class="ex"><div class="prompt-type">🧭 מבחן רמה · איזו מילה באנגלית מתאימה?</div>
        <div class="placement-q">${esc(w.he)}</div><div class="pos">${POS[w.pos]}</div>
        <div class="options">${opts.map((o, k) => `<button class="opt en" data-id="${o.id}"><span class="k">${k + 1}</span><span>${esc(o.word)}</span></button>`).join('')}</div>
        <div class="center mt"><button class="btn ghost" id="pl-skip">לא יודע/ת</button></div></div></div>`;
      $$('.opt', el).forEach(b => b.onclick = () => { if (b.dataset.id === w.id) { score[qs[i].l]++; Sfx.play('correct'); } else Sfx.play('wrong'); i++; show(); });
      $('#pl-skip').onclick = () => { i++; show(); };
      this._keys = e => { if (['1', '2', '3', '4'].includes(e.key)) { const b = $$('.opt', el)[+e.key - 1]; if (b) b.click(); } };
    };
    show();
  },
  key(e) { if (this._keys) this._keys(e); },
  result(el, score) {
    this._keys = null;
    let est = 1; for (const l of [1, 2, 3, 4, 5]) { if (score[l] >= 4) est = l; else break; }
    const suggested = Math.min(5, est + (score[est] === 5 && (score[est + 1] || 0) >= 3 ? 1 : 0));
    Store.state.placement = { date: Date.now(), score, level: suggested }; Store.state.settings.level = suggested; Views.learn.state.level = suggested; Store.save();
    Achievements.check();
    const below = Words.all.filter(w => w.level < suggested && Prog.status(w.id) === 'new').length;
    el.innerHTML = `<div class="view onboard card pad-lg">
      <div class="emoji">🎯</div><h1>הרמה המוערכת שלך: <span style="color:${LEVELS[suggested].color};font-family:var(--font-en)">${LEVELS[suggested].code}</span> — ${LEVELS[suggested].name}</h1>
      <div class="flex wrap" style="justify-content:center;margin:1rem 0">${[1, 2, 3, 4, 5].map(l => `<span class="badge lvl" style="background:${LEVELS[l].color};font-size:.9rem">${LEVELS[l].code}: ${score[l]}/5</span>`).join('')}</div>
      <p>${LEVELS[suggested].desc}. הגדרנו את זו כרמה הנוכחית שלך.</p>
      ${below ? `<div class="tip" style="text-align:start">💡 יש <b>${below}</b> מילים ברמות שמתחת ל-${LEVELS[suggested].code} שעדיין לא סומנו. אפשר לסמן את כולן כ"ידועות" ולדלג עליהן — הן יופיעו רק בתרגול רענון נדיר. אפשר תמיד לאפס מילה בודדת מהמילון.</div>` : ''}
      <div class="flex wrap mt" style="justify-content:center">
        ${below ? `<button class="btn lg" id="pl-mark">✅ סמן ${below} מילים כידועות</button>` : ''}
        <button class="btn primary lg" data-nav="learn">📚 להתחיל ללמוד ב-${LEVELS[suggested].code}</button>
      </div></div>`;
    const pm = $('#pl-mark'); if (pm) pm.onclick = async () => {
      if (!await Modal.confirm('סימון מילים כידועות', `לסמן ${below} מילים ברמות ${[1, 2, 3, 4].filter(l => l < suggested).map(l => LEVELS[l].code).join(', ')} כידועות?`, { okText: 'כן, סמן' })) return;
      Words.all.filter(w => w.level < suggested && Prog.status(w.id) === 'new').forEach(w => { const p = Prog.ensure(w.id); p.s = 'known'; p.iv = 180; p.reps = 5; p.due = Date.now() + 180 * DAY; p.last = Date.now(); });
      Store.saveNow(); Achievements.check(); toast(`${below} מילים סומנו כידועות`, 'success'); App.navigate('learn');
    };
  },
};

/* ================= ONBOARDING ================= */
Views.onboarding = {
  render(el) {
    el.innerHTML = `<div class="view onboard card pad-lg">
      <div class="emoji">🎓</div><h1>ברוכים הבאים ל-NY English Master</h1>
      <p>תוכנה ללימוד <b>${Words.all.length.toLocaleString()} מילים באנגלית</b> עם תרגום לעברית, משפטי דוגמה, הקראה, ושיטת חזרה מרווחת שמתזמנת כל מילה בדיוק כשעומדים לשכוח אותה.</p>
      <div class="grid c3 mt" style="text-align:start">
        <div class="card" style="padding:.9rem"><b>📚 למידה</b><div class="small muted">מילים חדשות עם הסבר ותרגול מיידי</div></div>
        <div class="card" style="padding:.9rem"><b>🔁 חזרה</b><div class="small muted">כרטיסיות חכמות לפי אלגוריתם SM-2</div></div>
        <div class="card" style="padding:.9rem"><b>🎤 דיבור</b><div class="small muted">אמירה וקריאה בקול עם ניקוד הגייה</div></div>
      </div>
      <div class="field mt" style="max-width:320px;margin-inline:auto"><label>איך לקרוא לך?</label><input class="input" id="ob-name" placeholder="השם שלך (לא חובה)"></div>
      <div class="flex wrap mt" style="justify-content:center">
        <button class="btn primary lg" id="ob-placement">🧭 מבחן רמה קצר (מומלץ)</button>
        <button class="btn lg" id="ob-skip">להתחיל מהבסיס (A1)</button>
      </div>
      <p class="small muted mt">💾 כל ההתקדמות נשמרת בדפדפן הזה. אפשר לגבות ולשחזר מההגדרות.</p>
      <div class="sp-note mt" style="text-align:start">כבר למדתם בגרסה שנפתחה ישירות מהקובץ? ההתקדמות נשמרה שם בנפרד.
        פתחו את <b>index.html</b> כמו קודם, ייצאו גיבוי מההגדרות, וייבאו אותו כאן:
        <label class="btn sm">⬆ ייבוא גיבוי<input type="file" id="ob-import" accept=".json" class="hidden"></label></div>
    </div>`;
    const done = () => {
      const nm = $('#ob-name').value.trim();
      Store.state.settings.name = nm; Store.state.onboarded = true; Store.saveNow();
      const p = Profiles.active();
      if (p && nm) Profiles.update(p.id, { name: nm });
      App.renderNav();
    };
    $('#ob-placement').onclick = () => { done(); App.navigate('placement'); };
    $('#ob-skip').onclick = () => { done(); App.navigate('home'); };
    $('#ob-import').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { Store.importJSON(await f.text()); Words.build(); App.applyTheme(); toast('הגיבוי יובא — כל ההתקדמות חזרה', 'success'); App.navigate('home'); }
      catch (err) { toast('הקובץ אינו גיבוי תקין', 'error'); }
    };
    $('#ob-name').focus();
  },
};

/* ================= PROFILES ================= */
/** כרטיס פרופיל אחד (משמש גם במסך הבחירה וגם בחלון הניהול) */
function profileCard(p, { active = false, action = 'pick' } = {}) {
  const st = Profiles.statsFor(p.id);
  return `<button class="profile-card ${active ? 'active' : ''}" data-${action}="${p.id}">
      <span class="av">${p.icon}</span>
      <span class="info">
        <span class="nm">${esc(p.name)}${active ? ' <span class="badge success">פעיל</span>' : ''}</span>
        <span class="small muted">${st.learned.toLocaleString()} ${plural(st.learned, 'מילה', 'מילים')} · 🔥 ${st.streak} · ${st.xp.toLocaleString()} XP${st.due ? ` · <b>${st.due} לחזרה</b>` : ''}</span>
      </span>
    </button>`;
}

const ProfileUI = {
  /** תפריט מהיר מסרגל הצד */
  menu() {
    const list = Profiles.list(), act = Profiles.activeId();
    const m = Modal.open(`<div class="modal-head"><h2>👥 פרופילים</h2></div>
      <p class="small muted">לכל פרופיל התקדמות, חזרות, הישגים והגדרות נפרדים — הכול נשמר במחשב הזה.</p>
      <div class="profile-list">${list.map(p => profileCard(p, { active: p.id === act, action: 'pick' })).join('')}</div>
      <div class="modal-actions">
        <button class="btn" id="pf-manage">⚙️ ניהול</button>
        <button class="btn primary" id="pf-add">➕ פרופיל חדש</button>
      </div>`);
    $$('[data-pick]', m).forEach(b => b.onclick = () => {
      const id = b.dataset.pick;
      if (id === act) { Modal.close(); return; }
      sessionStorage.setItem('em.picked', '1');
      Profiles.switchTo(id);
    });
    $('#pf-add', m).onclick = () => this.edit(null);
    $('#pf-manage', m).onclick = () => this.manage();
  },

  /** ניהול: שינוי שם/אייקון ומחיקה */
  manage() {
    const list = Profiles.list(), act = Profiles.activeId();
    const m = Modal.open(`<div class="modal-head"><h2>⚙️ ניהול פרופילים</h2></div>
      <div class="profile-list">${list.map(p => `<div class="profile-row">
          ${profileCard(p, { active: p.id === act, action: 'pick' })}
          <span class="row-tools">
            <button class="btn icon sm" data-edit="${p.id}" title="שינוי שם ואייקון">✏️</button>
            <button class="btn icon sm danger" data-del="${p.id}" title="מחיקה" ${list.length <= 1 ? 'disabled' : ''}>🗑</button>
          </span>
        </div>`).join('')}</div>
      ${(() => { const o = Profiles.orphans(); return o.length ? `<div class="sp-note warn mt">נמצאו נתונים של ${o.length} ${plural(o.length, 'לומד/ת שאינו', 'לומדים שאינם')} ברשימה:
        ${o.map(p => `<b>${esc(p.name)}</b> (${p.words.toLocaleString()} ${plural(p.words, 'מילה', 'מילים')})`).join(' · ')}
        <button class="btn sm mt" id="pf-restore">↩ להוסיף לרשימה</button></div>` : ''; })()}
      <div class="sp-note mt">💾 גיבוי נעשה לכל פרופיל בנפרד: עוברים לפרופיל הרצוי → הגדרות → ייצוא גיבוי.</div>
      <div class="modal-actions"><button class="btn" id="pf-back">חזרה</button><button class="btn primary" id="pf-add2">➕ פרופיל חדש</button></div>`, { wide: true });
    $$('[data-pick]', m).forEach(b => b.onclick = () => {
      const id = b.dataset.pick; if (id === act) return;
      sessionStorage.setItem('em.picked', '1'); Profiles.switchTo(id);
    });
    $$('[data-edit]', m).forEach(b => b.onclick = () => this.edit(b.dataset.edit));
    $$('[data-del]', m).forEach(b => b.onclick = async () => {
      const p = Profiles.get(b.dataset.del); if (!p) return;
      const st = Profiles.statsFor(p.id);
      const ok = await Modal.confirm(`מחיקת הפרופיל "${p.name}"`,
        `כל ההתקדמות של הפרופיל הזה תימחק לצמיתות${st.learned ? ` (${st.learned.toLocaleString()} מילים שנלמדו)` : ''}. אי אפשר לבטל.<br>מומלץ לייצא גיבוי קודם.`,
        { danger: true, okText: 'מחיקה' });
      if (!ok) return;
      const wasActive = p.id === Profiles.activeId();
      Profiles.remove(p.id);
      if (wasActive) { Store.suspended = true; location.reload(); return; }
      toast('הפרופיל נמחק'); this.manage(); App.renderNav();
    });
    const rb = $('#pf-restore', m);
    if (rb) rb.onclick = () => {
      for (const o of Profiles.orphans()) Profiles.data.list.push({ id: o.id, name: o.name, icon: o.icon, created: o.created, last: 0 });
      Profiles.save(); toast('הנתונים נוספו לרשימה', 'success'); App.renderNav(); this.manage();
    };
    $('#pf-back', m).onclick = () => this.menu();
    $('#pf-add2', m).onclick = () => this.edit(null);
  },

  /** יצירה או עריכה */
  edit(id) {
    const p = id ? Profiles.get(id) : null;
    const cur = p ? p.icon : rnd(PROFILE_ICONS);
    const m = Modal.open(`<div class="modal-head"><h2>${p ? '✏️ עריכת פרופיל' : '➕ פרופיל חדש'}</h2></div>
      <div class="field"><label>שם</label><input class="input" id="pf-name" maxlength="20" value="${p ? esc(p.name) : ''}" placeholder="השם של הלומד/ת"></div>
      <div class="field"><label>אייקון</label>
        <div class="icon-pick">${PROFILE_ICONS.map(i => `<button class="ic ${i === cur ? 'sel' : ''}" data-ic="${i}">${i}</button>`).join('')}</div>
      </div>
      ${p ? '' : '<div class="sp-note mt">הפרופיל החדש מתחיל מאפס — מבחן רמה, אוצר מילים ויעדים משלו.</div>'}
      <div class="modal-actions"><button class="btn" id="pf-cancel">ביטול</button><button class="btn primary" id="pf-save">${p ? 'שמירה' : 'יצירה והתחלה'}</button></div>`);
    let icon = cur;
    $$('[data-ic]', m).forEach(b => b.onclick = () => { icon = b.dataset.ic; $$('[data-ic]', m).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); });
    $('#pf-cancel', m).onclick = () => this.menu();
    $('#pf-name', m).focus();
    const save = () => {
      const name = $('#pf-name', m).value.trim();
      if (!name) { toast('צריך למלא שם', 'error'); $('#pf-name', m).focus(); return; }
      if (p) {
        Profiles.update(p.id, { name, icon });
        Modal.close(); toast('הפרופיל עודכן', 'success'); App.renderNav();
      } else {
        const nid = Profiles.add(name, icon);
        sessionStorage.setItem('em.picked', '1');
        Profiles.switchTo(nid);       // טוען מחדש אל הפרופיל החדש
      }
    };
    $('#pf-save', m).onclick = save;
    $('#pf-name', m).onkeydown = e => { if (e.key === 'Enter') save(); };
  },
};

/** מסך פתיחה: מי לומד עכשיו (מוצג רק כשיש יותר מפרופיל אחד) */
Views.profiles = {
  render(el) {
    const act = Profiles.activeId();
    el.innerHTML = `<div class="view onboard card pad-lg">
      <div class="emoji">👥</div><h1>מי לומד עכשיו?</h1>
      <p class="muted">לכל אחד התקדמות וחזרות משלו.</p>
      <div class="profile-list mt">${Profiles.list().map(p => profileCard(p, { active: p.id === act, action: 'pick' })).join('')}</div>
      <div class="flex wrap mt" style="justify-content:center"><button class="btn" id="pf-new">➕ הוספת לומד/ת</button></div>
    </div>`;
    $$('[data-pick]', el).forEach(b => b.onclick = () => {
      const id = b.dataset.pick;
      sessionStorage.setItem('em.picked', '1');
      if (id === act) { App.navigate('home'); return; }
      Profiles.switchTo(id);
    });
    $('#pf-new').onclick = () => ProfileUI.edit(null);
  },
};
