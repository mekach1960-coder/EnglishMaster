'use strict';
/* ============================================================
   NY English Master — דיבור: זיהוי קולי, הקלטה וניקוד הגייה
   ============================================================ */

/* ---------- מפתח פונטי מקורב (Metaphone מפושט) ----------
   מטרה: "there" ו-"their" יקבלו מפתח זהה, וכך גם הגייה עם מבטא
   ישראלי שהמנוע תמלל במילה דומה. זה מה שמאפשר ניקוד סלחני-אך-הוגן. */
function phonKey(w) {
  let s = String(w || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!s) return '';
  s = s.replace(/^(kn|gn|pn)/, 'n').replace(/^wr/, 'r').replace(/^wh/, 'w').replace(/^x/, 's');
  s = s.replace(/x/g, 'ks')
    .replace(/tion/g, 'Xn').replace(/sion/g, 'Xn')
    .replace(/sch/g, 'sk').replace(/sh/g, 'X').replace(/ch/g, 'X')
    .replace(/ph/g, 'f').replace(/th/g, '0')
    .replace(/qu/g, 'kw').replace(/q/g, 'k')
    .replace(/dge/g, 'j').replace(/dg/g, 'j')
    .replace(/ough/g, 'o').replace(/augh/g, 'a').replace(/gh/g, '')
    .replace(/ck/g, 'k')
    .replace(/c([eiy])/g, 's$1').replace(/c/g, 'k')
    .replace(/g([eiy])/g, 'j$1')
    .replace(/z/g, 's').replace(/v/g, 'f')
    .replace(/mb$/, 'm').replace(/e$/, '');
  if (!s) return '';
  // כל רצף תנועות מצטמצם לתנועה הראשונה — כך "there"/"their" מתלכדות,
  // אבל "cat" ו-"cut" נשארות שונות (וזה בדיוק ההבדל שצריך לתרגל).
  s = s.replace(/([aeiouy])[aeiouy]*/g, (m, v, off) => (v === 'y' ? (off === 0 ? 'y' : 'i') : v));
  return s.replace(/(.)\1+/g, '$1');
}

/* ---------- עזרי טקסט ---------- */
const SP_FUNC = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'is', 'are', 'am', 'was', 'were', 'and', 'or',
  'for', 'it', 'its', 'he', 'she', 'they', 'i', 'you', 'we', 'my', 'his', 'her', 'their', 'our', 'your', 'that', 'this',
  'these', 'those', 'with', 'as', 'by', 'from', 'be', 'been', 'do', 'does', 'did', 'will', 'would', 'can', 'could',
  'has', 'have', 'had', 'not', 'but', 'so', 'if', 'than', 'then', 'there', 'here']);
const SP_NUM = { '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten' };

function spNorm(s) {
  return String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function spWords(s) {
  return spNorm(s).split(' ').filter(Boolean).map(t => SP_NUM[t] || t);
}
/** מפצל משפט לאסימונים תוך שמירת הטקסט המקורי (לצביעה מילה-מילה) */
function spTokens(sentence) {
  return String(sentence || '').split(/\s+/).filter(Boolean).map(raw => {
    const n = spNorm(raw);
    return { raw, norm: SP_NUM[n] || n };
  });
}
function simRatio(a, b) {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  if (a === b) return 1;
  const m = Math.max(a.length, b.length);
  return Math.max(0, 1 - levenshtein(a, b) / m);
}
function spStem(w) { return String(w || '').replace(/(ies|es|s|ed|ing|'s)$/, ''); }

/** דמיון בין שתי מילים: 0–100. משקלל כתיב והגייה, עם סלחנות לסיומות. */
function wordSim(a, b) {
  a = String(a || ''); b = String(b || '');
  if (!a || !b) return 0;
  if (a === b) return 100;
  const pa = phonKey(a), pb = phonKey(b);
  if (pa && pa === pb) return 96;
  const sa = spStem(a), sb = spStem(b);
  if (sa && sa === sb) return 88;
  if (sa && sb && phonKey(sa) === phonKey(sb)) return 85;
  const o = simRatio(a, b), p = simRatio(pa, pb);
  return Math.round(100 * Math.min(0.82, 0.35 * o + 0.65 * p));
}

/** יישור רצף מילים (Needleman–Wunsch) → התאמה לכל מילת מקור */
function alignSpeech(tgt, got) {
  const n = tgt.length, m = got.length, GAP = -0.4, BIAS = 0.32;
  const S = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  const P = Array.from({ length: n + 1 }, () => new Int8Array(m + 1));
  for (let i = 1; i <= n; i++) { S[i][0] = S[i - 1][0] + GAP; P[i][0] = 1; }
  for (let j = 1; j <= m; j++) { S[0][j] = S[0][j - 1] + GAP; P[0][j] = 2; }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const d = S[i - 1][j - 1] + (wordSim(tgt[i - 1], got[j - 1]) / 100 - BIAS);
      const u = S[i - 1][j] + GAP, l = S[i][j - 1] + GAP;
      if (d >= u && d >= l) { S[i][j] = d; P[i][j] = 0; }
      else if (u >= l) { S[i][j] = u; P[i][j] = 1; }
      else { S[i][j] = l; P[i][j] = 2; }
    }
  }
  const pairs = new Array(n).fill(null);
  let i = n, j = m;
  while (i > 0 || j > 0) {
    const p = (i > 0 && j > 0) ? P[i][j] : (i > 0 ? 1 : 2);
    if (p === 0) { pairs[i - 1] = got[j - 1]; i--; j--; }
    else if (p === 1) { i--; }
    else { j--; }
  }
  return pairs;
}

const SPEECH_PASS = { lenient: 55, normal: 72, strict: 88 };

/**
 * ניקוד אמירה מול טקסט יעד.
 * @param target  המילה/המשפט שהיה צריך לומר
 * @param alts    מערך תמלולים חלופיים מהמנוע
 * @returns {score, heard, marks}
 */
function scoreSpoken(target, alts, { sentence = false } = {}) {
  const list = (alts || []).map(a => (typeof a === 'string' ? a : a.t)).filter(Boolean);
  if (!list.length) return { score: 0, heard: '', marks: [] };
  const toks = spTokens(target).filter(t => t.norm);
  const tgt = toks.map(t => t.norm);
  if (!tgt.length) return { score: 0, heard: list[0], marks: [] };
  let best = { score: -1, heard: list[0], marks: [] };

  for (const raw of list) {
    const got = spWords(raw);
    if (!got.length) continue;
    let score, marks = [];

    if (!sentence) {
      // מילה/צירוף: מחפשים את היעד בתוך מה שנאמר (המנוע נוטה להוסיף מילים)
      let bestHit = 0;
      for (let i = 0; i + tgt.length <= got.length; i++) {
        let sum = 0;
        for (let k = 0; k < tgt.length; k++) sum += wordSim(tgt[k], got[i + k]);
        bestHit = Math.max(bestHit, sum / tgt.length);
      }
      if (got.length < tgt.length) {
        const pairs = alignSpeech(tgt, got);
        bestHit = Math.max(bestHit, tgt.reduce((a, t, k) => a + (pairs[k] ? wordSim(t, pairs[k]) : 0), 0) / tgt.length);
      }
      score = Math.round(bestHit);
      marks = tgt.map((t, k) => ({ i: k, score }));
    } else {
      const pairs = alignSpeech(tgt, got);
      let sum = 0, wsum = 0;
      marks = tgt.map((t, k) => {
        const s = pairs[k] ? wordSim(t, pairs[k]) : 0;
        const w = SP_FUNC.has(t) ? 0.45 : 1;
        sum += s * w; wsum += w;
        return { i: k, score: s, got: pairs[k] || '' };
      });
      score = Math.round(sum / (wsum || 1));
      // קנס קל על מילים מיותרות רבות (קריאה מגומגמת)
      const extra = Math.max(0, got.length - tgt.length);
      if (extra > tgt.length * 0.5) score = Math.round(score * 0.9);
    }
    if (score > best.score) best = { score, heard: raw, marks };
  }
  if (best.score < 0) best.score = 0;
  return best;
}

/* ---------- מנוע זיהוי הדיבור ---------- */
const ASR = {
  Ctor: window.SpeechRecognition || window.webkitSpeechRecognition || null,
  get supported() { return !!this.Ctor; },
  netBlocked: false,      // נדלק אם המנוע החזיר שגיאת רשת (אופליין/סינון)
  denied: false,          // נדלק אם המשתמש חסם מיקרופון
  emptyStreak: 0,         // כשלונות רצופים ללא תוצאה
  _rec: null,

  /** האזנה אחת. תמיד resolve — לעולם לא reject. */
  listen({ maxMs = 8000, onStart, onSpeech, onInterim } = {}) {
    return new Promise(resolve => {
      if (!this.Ctor) return resolve({ ok: false, error: 'unsupported' });
      this.abort();
      let done = false, results = [], heardSpeech = false, sawInterim = false, timer = null, stopTimer = null;
      const rec = new this.Ctor();
      this._rec = rec;
      const finish = r => {
        if (done) return; done = true;
        clearTimeout(timer); clearTimeout(stopTimer);
        try { rec.onresult = rec.onend = rec.onerror = rec.onstart = rec.onspeechstart = null; rec.abort(); } catch (e) { /* ignore */ }
        if (this._rec === rec) this._rec = null;
        if (r.error === 'network') this.netBlocked = true;
        if (r.error === 'not-allowed' || r.error === 'service-not-allowed') this.denied = true;
        // מעקב אחרי כשלונות רצופים — כדי להציע מעבר למצב הקלטה במקום להיתקע
        if (r.ok) this.emptyStreak = 0; else if (r.error !== 'aborted') this.emptyStreak++;
        if (this._finish === finish) this._finish = null;
        resolve(r);
      };
      this._finish = finish;
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 5;
      rec.continuous = false;
      rec.onstart = () => { this.denied = false; if (onStart) onStart(); };
      rec.onspeechstart = () => { heardSpeech = true; if (onSpeech) onSpeech(); };
      rec.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) { for (let j = 0; j < r.length; j++) results.push({ t: r[j].transcript, c: r[j].confidence }); }
          else { interim += r[0].transcript; sawInterim = true; }
        }
        if (interim && onInterim) onInterim(interim.trim());
        if (results.length) finish({ ok: true, results });
      };
      rec.onerror = e => {
        const err = e.error || 'error';
        if (err === 'no-speech' && results.length) return;         // יש כבר תוצאה
        finish({ ok: false, error: err });
      };
      /* הבחנה חשובה כשאין תוצאה:
         sawInterim = השירות ענה תוך כדי דיבור → הזיהוי עובד, פשוט לא הבין.
         heardSpeech בלבד = כרום זיהה קול מקומית אבל השירות לא החזיר כלום →
                            כמעט תמיד חסימת רשת (סינון/אופליין) ולא בעיית הגייה. */
      const emptyErr = () => (sawInterim ? 'no-match' : heardSpeech ? 'no-service' : 'no-speech');
      rec.onend = () => finish(results.length ? { ok: true, results } : { ok: false, error: emptyErr() });
      try { rec.start(); } catch (e) { return finish({ ok: false, error: 'start-failed' }); }
      timer = setTimeout(() => {
        try { rec.stop(); } catch (e) { /* ignore */ }
        stopTimer = setTimeout(() => finish(results.length ? { ok: true, results } : { ok: false, error: emptyErr() }), 1200);
      }, maxMs);
    });
  },
  /** סיום מוקדם יזום (המשתמש לחץ "סיימתי") */
  stop() { try { if (this._rec) this._rec.stop(); } catch (e) { /* ignore */ } },
  /** ביטול מיידי. ההאזנה הממתינה מסתיימת עם error:'aborted' (ולא נשארת תלויה) */
  abort() {
    if (this._finish) { const f = this._finish; this._finish = null; f({ ok: false, error: 'aborted' }); return; }
    try { if (this._rec) { const r = this._rec; this._rec = null; r.onend = r.onerror = r.onresult = null; r.abort(); } } catch (e) { /* ignore */ }
  },
};

/* ---------- זיהוי מקומי (Vosk) — רץ בתוך הדפדפן, בלי אינטרנט ובלי שרת חיצוני ----------
   נטען פעם אחת (ספרייה ~6MB + מודל ~41MB מהדיסק המקומי) ונשאר בזיכרון. */
const Local = {
  supported: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
  model: null, _loading: null, _busy: false,
  LIB: 'vendor/vosk.js', MODEL: 'models/vosk-en.tar.gz',

  loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = () => rej(new Error('script'));
      document.head.appendChild(s);
    });
  },
  /** טעינה חד-פעמית. onStatus מקבל טקסט להצגה למשתמש. */
  async init(onStatus) {
    if (this.model) return { ok: true };
    if (this._loading) return this._loading;
    this._loading = (async () => {
      try {
        if (onStatus) onStatus('טוען מנוע זיהוי מקומי… (פעם אחת, כמה שניות)');
        if (!window.Vosk) await this.loadScript(this.LIB);
        this.model = await window.Vosk.createModel(this.MODEL);
        return { ok: true };
      } catch (e) {
        this._loading = null;
        return { ok: false, error: 'local-failed' };
      }
    })();
    return this._loading;
  },
  /** האזנה דרך המיקרופון. מחזירה את אותו מבנה כמו ASR.listen */
  async listen({ maxMs = 8000, multi = false, onStatus, onSpeech, onInterim } = {}) {
    if (!this.supported) return { ok: false, error: 'unsupported' };
    if (this._busy) return { ok: false, error: 'busy' };
    // ביטול שקרה בזמן הטעינה / בקשת ההרשאה — לא מתחילים להאזין בשביל תרגיל שכבר נסגר
    const gen = this._gen;
    const init = await this.init(onStatus);
    if (!init.ok) return init;
    if (gen !== this._gen) return { ok: false, error: 'aborted' };
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    } catch (e) {
      const n = e && e.name;
      return { ok: false, error: n === 'NotAllowedError' ? 'not-allowed' : n === 'NotFoundError' ? 'no-device' : 'mic-failed' };
    }
    if (gen !== this._gen) { try { stream.getTracks().forEach(t => t.stop()); } catch (e) { /* ignore */ } return { ok: false, error: 'aborted' }; }
    this._busy = true;
    return new Promise(resolve => {
      let done = false, sawPartial = false, timer = null, graceTimer = null;
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const rec = new this.model.KaldiRecognizer(ctx.sampleRate);
      const src = ctx.createMediaStreamSource(stream);
      const node = ctx.createScriptProcessor(4096, 1, 1);
      const mute = ctx.createGain(); mute.gain.value = 0;   // מונע השמעה חוזרת לרמקולים
      const finish = r => {
        if (done) return; done = true;
        clearTimeout(timer); clearTimeout(graceTimer);
        try { node.onaudioprocess = null; src.disconnect(); node.disconnect(); mute.disconnect(); } catch (e) { /* ignore */ }
        try { rec.remove(); } catch (e) { /* ignore */ }
        try { stream.getTracks().forEach(t => t.stop()); } catch (e) { /* ignore */ }
        try { ctx.close(); } catch (e) { /* ignore */ }
        this._busy = false;
        this.stopFn = null; this.abortFn = null;
        resolve(r);
      };
      // ביטול מיידי (מעבר לתרגיל אחר / סגירת חלון) — בלי שהות העיבוד של 2 שניות,
      // כדי שהמיקרופון לא יישאר "עסוק" ושהתוצאה לא תגיע לתרגיל הבא
      this.abortFn = () => finish({ ok: false, error: 'aborted' });
      // הזיהוי רץ מאחורי האודיו, ובמשפט ארוך עלול להגיע בכמה מקטעים —
      // לכן אוספים את כל התוצאות ומחברים אותן, ולא נעצרים על הראשונה.
      const finals = [];
      rec.on('result', m => {
        const t = ((m.result && m.result.text) || '').trim();
        if (!t) return;
        finals.push(t);
        if (!multi) finish({ ok: true, results: [{ t, c: 1 }] });
      });
      rec.on('partialresult', m => {
        const p = ((m.result && m.result.partial) || '').trim();
        if (p) { if (!sawPartial && onSpeech) onSpeech(); sawPartial = true; if (onInterim) onInterim(p); }
      });
      node.onaudioprocess = e => { try { rec.acceptWaveform(e.inputBuffer); } catch (err) { /* ignore */ } };
      src.connect(node); node.connect(mute); mute.connect(ctx.destination);
      const wrapUp = () => {
        if (done) return;
        if (onStatus) onStatus('מעבד…');
        try { rec.retrieveFinalResult(); } catch (e) { /* ignore */ }
        // הזיהוי מפגר אחרי האודיו בכ-1–2 שניות, לכן נותנים לו שהות לסיים
        graceTimer = setTimeout(() => {
          const t = finals.join(' ').trim();
          finish(t ? { ok: true, results: [{ t, c: 1 }] }
                   : { ok: false, error: sawPartial ? 'no-match' : 'no-speech' });
        }, 2000);
      };
      this.stopFn = wrapUp;
      timer = setTimeout(wrapUp, maxMs);
    });
  },
  /** סיום יזום ("סיימתי לדבר") — מעבד את מה שנאמר עד עכשיו */
  stop() { if (this.stopFn) this.stopFn(); },
  _gen: 0,
  abort() { this._gen++; if (this.abortFn) this.abortFn(); },
};

/* ---------- חזית משותפת לתרגילי הדיבור ---------- */
const Speech = {
  /** 'local' = זיהוי מקומי במחשב · 'cloud' = השירות של גוגל · 'none' = לא זמין */
  mode() {
    const st = Store.state.settings;
    if (!st.speech) return 'none';
    if (st.speechMode === 'local') return Local.supported ? 'local' : 'none';
    if (st.speechMode === 'cloud') return ASR.supported ? 'cloud' : (Local.supported ? 'local' : 'none');
    // אוטומטי: מנסים את גוגל, ואם הוא חסום עוברים למקומי
    if (ASR.supported && !ASR.netBlocked) return 'cloud';
    return Local.supported ? 'local' : 'none';
  },
  available() { return this.mode() !== 'none'; },
  /** האם סביבת ההרצה עלולה לחסום מיקרופון (פתיחת קובץ ישירות) */
  insecure() { return location.protocol === 'file:'; },
  pass() { return SPEECH_PASS[Store.state.settings.speechStrict] || SPEECH_PASS.normal; },
  stars(score) { return score >= 92 ? 3 : score >= this.pass() ? 2 : score >= Math.max(35, this.pass() - 25) ? 1 : 0; },
  stopAll() { ASR.abort(); Local.abort(); },
  /** הודעת שגיאה ידידותית + עצה */
  errText(err) {
    const file = this.insecure();
    switch (err) {
      case 'not-allowed': case 'service-not-allowed':
        return file
          ? 'הדפדפן חסם את המיקרופון. כשפותחים את הקובץ ישירות, כרום לא מאפשר גישה למיקרופון — הפעילו את האפליקציה דרך הקיצור <b>NY English Master</b> שבתיקייה.'
          : 'הדפדפן חסם את המיקרופון. לחצו על סמל המנעול בשורת הכתובת ואפשרו מיקרופון לאתר.';
      case 'no-device': return 'לא נמצא מיקרופון מחובר.';
      case 'network':
        return 'הזיהוי המקוון של גוגל דורש אינטרנט ונחסם כרגע. עוברים למנוע הזיהוי המקומי, שעובד במחשב עצמו.';
      case 'no-speech': return 'לא שמעתי כלום — דברו קרוב יותר למיקרופון ונסו שוב.';
      case 'no-match': return 'קלטתי אתכם, אבל לא זוהתה מילה ברורה. <b>טיפ:</b> אמרו את המילה בתוך משפט קצר — למשל <span class="en">"a cat"</span> במקום <span class="en">"cat"</span>. זיהוי של מילה בודדת קשה בהרבה.';
      case 'no-service':
        return 'שירות הזיהוי של גוגל חסום ברשת שלכם. עוברים למנוע הזיהוי המקומי, שעובד במחשב עצמו בלי אינטרנט.';
      case 'local-failed': return 'לא הצלחתי לטעון את מנוע הזיהוי המקומי. ודאו שהתיקיות <b>vendor</b> ו-<b>models</b> נמצאות בתיקיית התוכנה.';
      case 'busy': return 'הזיהוי עדיין עסוק — רגע אחד ונסו שוב.';
      case 'unsupported': return 'הדפדפן הזה לא תומך בזיהוי דיבור. מומלץ Chrome או Edge.';
      case 'timeout': return 'לא נקלטה אמירה בזמן. נסו שוב.';
      default:
        return file
          ? 'לא הצלחתי להפעיל את המיקרופון. אם פתחתם את הקובץ ישירות — הפעילו דרך הקיצור <b>NY English Master</b>.'
          : 'לא הצלחתי להפעיל את המיקרופון. נסו שוב.';
    }
  },
};
