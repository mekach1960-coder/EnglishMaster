'use strict';
/* ============================================================
   NY English Master — אפליקציה: ניווט, ערכת נושא, מקלדת, אתחול
   ============================================================ */
const NAV = [
  { id: 'home', ico: '🏠', name: 'בית' },
  { id: 'learn', ico: '📚', name: 'למידה' },
  { id: 'review', ico: '🔁', name: 'חזרה' },
  { id: 'practice', ico: '✏️', name: 'תרגול' },
  { id: 'grammar', ico: '🧱', name: 'משפטים' },
  { id: 'grammar2', ico: '📘', name: 'דקדוק' },
  { id: 'convo', ico: '🗣️', name: 'שיחה' },
  { id: 'library', ico: '🎧', name: 'האזנה' },
  { id: 'dictionary', ico: '📕', name: 'מילון' },
  { id: 'stats', ico: '📈', name: 'סטטיסטיקה' },
  { id: 'settings', ico: '⚙️', name: 'הגדרות' },
];

const App = {
  view: 'home',
  navigate(view, params) {
    if (Session.current && !Session.current.done) {
      // leaving an active session: ask
      Session.current.exit().then(() => { if (Session.current === null) this.navigate(view, params); });
      return;
    }
    TTS.stop(); Modal.close();
    if (!Views[view]) view = 'home';
    this.view = view;
    const main = $('#main'); main.innerHTML = '';
    Views[view].render(main, params);
    this.renderNav();
    window.scrollTo({ top: 0 });
    try { history.replaceState(null, '', '#' + view); } catch (e) { /* file:// may block */ }
  },
  refresh() { if (Session.current && !Session.current.done) return; this.navigate(this.view); },
  refreshIfDict() { if (this.view === 'dictionary') { const q = $('#dc-q'); const v = q ? q.value : ''; Views.dictionary.state.q = v; this.navigate('dictionary'); } },
  renderNav() {
    const due = Prog.dueCount(); const streak = Hist.streak();
    $('#nav').innerHTML = NAV.map(n => `<button class="nav-btn ${this.view === n.id ? 'active' : ''}" data-nav="${n.id}"><span class="ico">${n.ico}</span><span>${n.name}</span>${n.id === 'review' && due ? `<span class="badge primary">${due > 99 ? '99+' : due}</span>` : ''}</button>`).join('');
    const foot = $('#nav-foot');
    if (foot) {
      const p = Profiles.active();
      const nm = (p && p.name) || Store.state.settings.name || 'לומד/ת';
      const multi = Profiles.list().length > 1;
      foot.innerHTML = `<button class="profile-btn" id="nav-profile" title="${multi ? 'החלפת פרופיל' : 'ניהול פרופילים'}">
          <span class="av">${p ? p.icon : '🧑‍🎓'}</span>
          <span class="who"><span class="nm">${esc(nm)}</span><span class="small">רמה ${XP.level()} · ${Store.state.xp.toLocaleString()} XP</span></span>
          <span class="streak-pill">🔥 ${streak}</span>
        </button>`;
      $('#nav-profile').onclick = () => ProfileUI.menu();
    }
  },
  applyTheme() {
    const st = Store.state.settings;
    const dark = st.theme === 'dark' || (st.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.fs = st.fontSize;
    const meta = $('meta[name=theme-color]'); if (meta) meta.content = dark ? '#171a23' : '#4f46e5';
  },
  /** סימן חיים לשרת המקומי — כשסוגרים את החלון השרת נסגר מעצמו */
  heartbeat() {
    if (location.protocol === 'file:') return;
    const ping = () => { fetch('/__alive', { cache: 'no-store' }).catch(() => { /* השרת נסגר — האפליקציה ממשיכה לעבוד מהזיכרון */ }); };
    ping();
    setInterval(ping, 15000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) ping(); });
  },
  init() {
    Profiles.init(); Store.load(); Words.build(); TTS.init(); this.applyTheme();
    const sub = $('#logo-sub'); if (sub) sub.textContent = `${Words.all.length.toLocaleString('en-US')} מילים · עברית ↔ אנגלית`;
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.applyTheme());
    // global delegation
    document.body.addEventListener('click', e => {
      const nav = e.target.closest('[data-nav]'); if (nav) { this.navigate(nav.dataset.nav); return; }
      const open = e.target.closest('[data-open]'); if (open && !e.target.closest('[data-say]')) { openWord(open.dataset.open); return; }
      const say = e.target.closest('[data-say]'); if (say && !say.onclick) { e.stopPropagation(); TTS.speak(say.dataset.say); return; }
      // רשת ביטחון לכפתור הרמקול הגדול: המאזין שלו נקשר בהשהיה, ואם מסיבה
      // כלשהי הוא לא נקשר — הלחיצה עדיין תעבוד דרך כאן.
      const sp = e.target.closest('[data-speak]'); if (sp && !sp.onclick) { e.stopPropagation(); TTS.speak(sp.dataset.speak, { btn: sp }); }
    });
    document.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (Modal.isOpen()) { if (e.key === 'Escape') Modal.close(); return; }
      if (Session.current && !Session.current.done) { Session.current.key(e); return; }
      if (this.view === 'placement' && Views.placement._keys) { Views.placement.key(e); return; }
      // מקשים של המסך הנוכחי (למשל רווח = נגן/עצור בנגן ההאזנה)
      if (Views[this.view] && Views[this.view].key && Views[this.view].key(e)) return;
      if (e.target.matches('input,textarea,select')) return;
      // quick nav: keys 1-9
      const k = +e.key, n = NAV[k - 1]; if (n && /^[1-9]$/.test(e.key)) this.navigate(n.id);
    });
    // resume voices list after they load (settings)
    if (TTS.supported) speechSynthesis.addEventListener('voiceschanged', () => { if (this.view === 'settings') this.refresh(); });
    // daily rollover: refresh nav badge periodically
    setInterval(() => { if (!Session.current) this.renderNav(); }, 60000);
    if (!Store.state.onboarded) this.navigate('onboarding');
    else if (Profiles.list().length > 1 && !sessionStorage.getItem('em.picked')) this.navigate('profiles');
    else { const h = (location.hash || '').slice(1); this.navigate(Views[h] && h !== 'onboarding' && h !== 'profiles' ? h : 'home'); }
    this.heartbeat();
    // touch first interaction for audio context
    document.body.addEventListener('pointerdown', () => { try { Sfx.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* ignore */ } }, { once: true });
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
