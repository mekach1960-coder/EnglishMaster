'use strict';
/* ============================================================
   NY English Master — שיחה קולית עם AI מקומי
   מדברים באנגלית → Whisper (זיהוי דיבור מקומי) → Ollama (מודל השפה המקומי)
   → הקראה בקול. הכול רץ על המחשב, דרך server.js.
   נפרד מאוצר המילים: נשמר ב-Store.state.convo, משותפים רק XP ורצף הימים.
   ============================================================ */

/* ---------- תרחישים ---------- */
const CV_SCENARIOS = [
  { id: 'free', icon: '💬', title: 'שיחה חופשית', desc: 'על היום שלך, תחביבים ותוכניות',
    role: 'a friendly conversation partner. Chat casually about the learner\'s life: their day, hobbies, friends, plans and opinions.',
    opener: "Hi! It's nice to talk to you. How has your day been so far?" },
  { id: 'meet', icon: '🤝', title: 'היכרות בחו״ל', desc: 'פגשת מישהו חדש בהוסטל בלונדון',
    role: 'Sam, a friendly 22-year-old traveler from Toronto. You just met the learner in a hostel in London. Get to know each other: where you are from, why you are traveling, what you like doing.',
    opener: "Hey! I'm Sam, from Toronto. Are you staying here too? Where are you from?" },
  { id: 'cafe', icon: '☕', title: 'בבית קפה', desc: 'מזמינים שתייה ואוכל בניו יורק',
    role: 'a barista in a busy café in New York. Take the learner\'s order: drinks, size, milk, food, eating in or taking away, and payment. Suggest items when it fits.',
    opener: 'Hi there! Welcome to Blue Bean Café. What can I get for you today?' },
  { id: 'job', icon: '💼', title: 'ראיון עבודה', desc: 'ראיון למשרה ראשונה בחברת הייטק',
    role: 'an HR interviewer at a tech company, interviewing the learner for a junior position. Ask typical interview questions one at a time and react naturally to the answers.',
    opener: "Good morning, and thanks for coming in. Let's start with something easy: could you tell me a little about yourself?" },
  { id: 'airport', icon: '✈️', title: 'בשדה התעופה', desc: 'צ׳ק-אין, מזוודות ושער עלייה',
    role: 'an airline check-in agent at the airport. Ask for the passport and destination, ask about luggage and seat preference, and give the gate and boarding time.',
    opener: 'Good afternoon! Where are you flying to today? Can I see your passport, please?' },
  { id: 'doctor', icon: '🩺', title: 'אצל הרופא', desc: 'מסבירים מה כואב ומקבלים עצה',
    role: 'a kind doctor at a clinic abroad. Ask about the learner\'s symptoms, since when, and give simple advice. Nothing serious.',
    opener: 'Hello, please have a seat. So, what seems to be the problem today?' },
  { id: 'hotel', icon: '🏨', title: 'במלון', desc: 'צ׳ק-אין, שאלות ובעיה קטנה בחדר',
    role: 'a hotel receptionist. Help the learner check in and answer questions about breakfast, wifi and the area. At some point there is a small problem (for example, the room is not ready yet).',
    opener: 'Good evening, and welcome to the Harbor Hotel! Do you have a reservation with us?' },
  { id: 'shop', icon: '👕', title: 'בחנות בגדים', desc: 'מידות, צבעים, מחירים והחזרות',
    role: 'a shop assistant in a clothing store. Help the learner find clothes, sizes, colors and prices, or handle a return.',
    opener: 'Hi! Are you looking for anything special today?' },
  { id: 'directions', icon: '🗺️', title: 'לשאול על הדרך', desc: 'הלכת לאיבוד בעיר זרה',
    role: 'a friendly local in a city the learner is visiting. The learner is lost; give simple directions and recommend places to see.',
    opener: 'You look a bit lost. Can I help you find something?' },
  { id: 'plans', icon: '📱', title: 'מתכננים סופ״ש', desc: 'שיחת טלפון עם חבר דובר אנגלית',
    role: 'the learner\'s English-speaking friend, talking on the phone. Plan something fun for the weekend together: what to do, where and when to meet, who else is coming.',
    opener: "Hey, it's me! So, are you free this weekend? I thought we could do something fun." },
  { id: 'opinion', icon: '🤔', title: 'מה דעתך?', desc: 'טכנולוגיה, רשתות חברתיות, סרטים, ספורט',
    role: 'a curious conversation partner who discusses everyday topics (technology, social media, movies, sport, travel, music) and asks for the learner\'s opinion, with follow-up questions.',
    opener: 'Here is a question for you: do you think people spend too much time on their phones these days?' },
  { id: 'future', icon: '🚀', title: 'תוכניות לעתיד', desc: 'לימודים, עבודה, טיולים וחלומות',
    role: 'a friendly mentor who asks the learner about their plans for the next few years: studies, work, travel, dreams. Be encouraging and curious.',
    opener: 'So, what are your plans for the next few years? Studies, work, travel?' },
];
const CV_LEVEL_TEXT = {
  1: 'The learner is a beginner (A1). Use only very simple, common words and very short sentences (at most 8 words each).',
  2: 'The learner is elementary (A2). Use simple everyday words and short sentences (at most 12 words each).',
  3: 'The learner is intermediate (B1). Use clear, natural English, sentences of up to about 15 words, and avoid rare idioms.',
  4: 'The learner is upper-intermediate (B2). Use natural conversational English; common idioms are fine.',
  5: 'The learner is advanced (C1). Use fully natural, rich English.',
};
const CV_RATE = { 1: 0.8, 2: 0.85, 3: 0.9, 4: 1, 5: 1 };
const CV_TYPES = {
  tense: 'זמנים (עבר / הווה / עתיד)', verb_form: 'צורת הפועל', article: 'a / an / the', preposition: 'מילות יחס',
  word_order: 'סדר מילים', plural: 'יחיד / רבים', pronoun: 'כינויים (I / me / my)', word_choice: 'בחירת מילה',
  missing_word: 'מילה חסרה', other: 'אחר',
};
/* סוג טעות → שיעור מתאים בבניית משפטים */
const CV_TYPE_UNIT = { tense: 'u11', verb_form: 'u06', article: 'u03', preposition: 'u14', word_order: 'u15', plural: 'u04', pronoun: 'u18', missing_word: 'u02' };

/** מסיר תווים ממערכות כתב אחרות שמודלים מקומיים לפעמים "מדליפים" */
function cvClean(s) { return String(s || '').replace(/[Ѐ-ӿ؀-ۿ　-鿿가-힯＀-￯]+/g, '').replace(/\s{2,}/g, ' ').trim(); }
function cvWords(s) { return (String(s || '').match(/[A-Za-z']+/g) || []).length; }
function cvToks(s) { return (String(s || '').toLowerCase().match(/[a-z']+/g) || []); }
/** כמה מהמילים של a מופיעות (באותו סדר) ב-b — 0 עד 1 */
function cvOverlap(a, b) {
  const x = cvToks(a), y = cvToks(b);
  if (!x.length || !y.length) return 0;
  let prev = new Array(y.length + 1).fill(0);
  for (let i = 1; i <= x.length; i++) {
    const cur = [0];
    for (let j = 1; j <= y.length; j++) cur[j] = x[i - 1] === y[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return prev[y.length] / x.length;
}
/** מנקה לולאות של Whisper: משפט / ביטוי שחוזר שוב ושוב ברצף */
function cvDedupe(s) {
  const parts = String(s || '').split(/(?<=[.!?])\s+/), out = [];
  for (const p of parts) if (!out.length || out[out.length - 1].toLowerCase() !== p.toLowerCase()) out.push(p);
  let t = out.join(' ');
  // ביטוי של 2–6 מילים שחוזר 3 פעמים ויותר ברצף → פעם אחת
  for (let n = 6; n >= 2; n--) t = t.replace(new RegExp(`\\b((?:[\\w']+[,.!?]?\\s+){${n - 1}}[\\w']+[,.!?]?)(?:\\s+\\1){2,}`, 'gi'), '$1');
  const w = t.split(/\s+/);
  return w.length > 80 ? w.slice(0, 80).join(' ') + '…' : t;
}

/* ---------- מודל השפה (Ollama דרך /ollama) ---------- */
const CvLLM = {
  model: null, warm: false, warming: null, err: '',
  async models() {
    const r = await fetch('/ollama/api/tags', { cache: 'no-store' });
    if (!r.ok) throw new Error('ollama');
    const j = await r.json();
    if (j.error) throw new Error('ollama');
    return (j.models || []).map(m => m.name).filter(n => !/embed|whisper|vision-only/i.test(n));
  },
  async pick() {
    const list = await this.models();
    if (!list.length) throw new Error('no-models');
    const want = Store.state.settings.convoModel;
    this.model = list.includes(want) ? want : (list.find(n => /qwen3.*instruct/i.test(n)) || list.find(n => /qwen|llama|gemma|mistral/i.test(n)) || list[0]);
    return this.model;
  },
  /** טעינת המודל לזיכרון מראש — בפעם הראשונה זה לוקח עשרות שניות */
  warmUp() {
    if (this.warm) return Promise.resolve(true);
    if (this.warming) return this.warming;
    this.warming = (async () => {
      try {
        if (!this.model) await this.pick();
        // חשוב: אותו גודל הקשר (num_ctx) כמו בשיחה עצמה — אחרת Ollama טוען את המודל מחדש (עוד ~20 שניות)
        const r = await fetch('/ollama/api/generate', { method: 'POST', body: JSON.stringify({ model: this.model, prompt: '', keep_alive: '30m', options: { num_ctx: 4096 } }) });
        if (!r.ok) throw new Error('load');
        await r.json();
        this.warm = true; this.err = '';
        return true;
      } catch (e) { this.err = e.message || 'ollama'; return false; } finally { this.warming = null; }
    })();
    return this.warming;
  },
  body(messages, schema, opts = {}) {
    return JSON.stringify({ model: this.model, messages, format: schema, stream: !!opts.stream, keep_alive: '30m',
      options: { temperature: opts.temperature ?? 0.6, num_ctx: 4096, num_predict: opts.max || 220 } });
  },
  /** בקשה רגילה שמחזירה JSON */
  async json(messages, schema, opts = {}) {
    if (!this.model) await this.pick();
    const r = await fetch('/ollama/api/chat', { method: 'POST', body: this.body(messages, schema, opts), signal: opts.signal });
    const j = await r.json();
    if (j.error) throw new Error(j.error);
    return JSON.parse(j.message.content);
  },
  /** בקשה בזרימה: onText מקבל את כל הטקסט שהצטבר עד עכשיו */
  async stream(messages, schema, onText, opts = {}) {
    if (!this.model) await this.pick();
    const r = await fetch('/ollama/api/chat', { method: 'POST', body: this.body(messages, schema, { ...opts, stream: true }), signal: opts.signal });
    if (!r.ok || !r.body) throw new Error('ollama');
    const rd = r.body.getReader(), dec = new TextDecoder();
    let buf = '', acc = '';
    for (;;) {
      const { value, done } = await rd.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line) continue;
        const j = JSON.parse(line);
        if (j.error) throw new Error(j.error);
        if (j.message && j.message.content) { acc += j.message.content; onText(acc); }
      }
    }
    this.warm = true;
    return acc;
  },
};

/* ---------- זיהוי דיבור (Whisper דרך /stt) ---------- */
const CvSTT = {
  async health() {
    try { const r = await fetch('/stt/health', { cache: 'no-store' }); return await r.json(); }
    catch (e) { return { status: 'error', error: 'server' }; }
  },
  async transcribe(wav) {
    const r = await fetch('/stt/transcribe', { method: 'POST', body: wav, headers: { 'Content-Type': 'audio/wav' } });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error(j.error || 'stt');
    return j;
  },
  /** תמלולים שגויים טיפוסיים של Whisper על שקט / רעש */
  junk(res) {
    const t = (res.text || '').trim();
    if (!t || !/[a-z]/i.test(t)) return true;
    if (res.no_speech > 0.6 && res.logprob < -0.7) return true;
    // מילה או שתיים ש-Whisper לא בטוח בהן — לרוב שארית של הקול מהרמקולים או רעש
    if (cvWords(t) <= 2 && res.no_speech > 0.4 && res.logprob < -0.6) return true;
    return res.duration < 1.6 && /^(thank you\.?|thanks( for watching)?[.!]?|you\.?|bye\.?|okay\.?|so\.?)$/i.test(t) && res.logprob < -0.4;
  },
};

/* ---------- מיקרופון + זיהוי סוף דיבור ---------- */
const CvMic = {
  ctx: null, stream: null, node: null, src: null,
  armed: false, ptt: false, onUtter: null, onLevel: null, onSpeech: null,
  floor: 0.004, pre: [], chunks: [], inSpeech: false, speechMs: 0, silenceMs: 0, totalMs: 0,
  async open() {
    if (this.stream) return;
    this.stream = await cvGetMic();
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    this.src = this.ctx.createMediaStreamSource(this.stream);
    this.node = this.ctx.createScriptProcessor(2048, 2, 1);          // 2 ערוצים — ראו cvPick
    const mute = this.ctx.createGain(); mute.gain.value = 0;
    this.node.onaudioprocess = e => this.frame(cvPick(e.inputBuffer));
    this.src.connect(this.node); this.node.connect(mute); mute.connect(this.ctx.destination);
  },
  close() {
    this.armed = false;
    try { this.node.onaudioprocess = null; this.src.disconnect(); this.node.disconnect(); } catch (e) { /* ignore */ }
    try { this.stream.getTracks().forEach(t => t.stop()); } catch (e) { /* ignore */ }
    try { this.ctx.close(); } catch (e) { /* ignore */ }
    this.ctx = this.stream = this.node = this.src = null;
  },
  /** מתחילים להאזין. ptt = הקלטה ידנית עד שמשחררים.
      במצב רציף מחכים קודם לשקט אמיתי (settle): הקול של ה-AI עוד יכול להישמע ברמקולים
      רגע אחרי שההקראה "הסתיימה", ובלי ההמתנה הזו המיקרופון הקליט אותו כאילו אתם דיברתם. */
  arm(ptt = false) { this.armed = true; this.ptt = ptt; this.reset(); this.settled = ptt; this.quietMs = 0; this.settleMs = 0; this.peak = 0; if (ptt) { this.inSpeech = true; this.chunks = this.pre.slice(); } },
  disarm() { this.armed = false; this.reset(); },
  reset() { this.chunks = []; this.inSpeech = false; this.speechMs = 0; this.silenceMs = 0; this.totalMs = 0; },
  /** סיום ידני (שחרור לחיצה / "סיימתי") */
  release() { if (this.armed && this.inSpeech) this.emit(); else this.disarm(); },
  frame(buf) {
    let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    const rms = Math.sqrt(sum / buf.length), ms = 1000 * buf.length / this.ctx.sampleRate;
    if (this.onLevel) this.onLevel(Math.min(1, rms / 0.12));
    // טבעת קדם-הקלטה של ~0.4 שנייה — כדי לא לחתוך את תחילת המילה הראשונה
    this.pre.push(buf); if (this.pre.length > Math.ceil(400 / ms)) this.pre.shift();
    // רמת הרעש ברקע: יורדת מהר ועולה לאט, ולא לומדים אותה בזמן שה-AI מדבר —
    // אחרת הקול שלו מהרמקולים "מנפח" את הסף, והדיבור שלכם לא נקלט
    if (!CvVoice.playing) this.floor = rms < this.floor ? this.floor * 0.9 + rms * 0.1 : this.floor * 0.995 + rms * 0.005;
    if (!this.armed) return;
    if (rms > this.peak) this.peak = rms;          // העוצמה הכי גבוהה בהקלטה — לאבחון מיקרופון חלש / לא נכון
    const thr = Math.max(0.012, Math.min(0.08, this.floor * 3.2));
    if (this.ptt) { this.chunks.push(buf); this.totalMs += ms; if (this.totalMs > 45000) this.emit(); return; }
    if (!this.settled) {
      this.settleMs += ms;
      this.quietMs = rms < thr ? this.quietMs + ms : 0;
      if (this.quietMs >= 450 || this.settleMs > 5000) this.settled = true;
      return;
    }
    if (!this.inSpeech) {
      if (rms > thr) { this.speechMs += ms; if (this.speechMs >= 130) { this.inSpeech = true; this.chunks = this.pre.slice(); this.silenceMs = 0; this.totalMs = 0; if (this.onSpeech) this.onSpeech(); } }
      else { this.speechMs = 0; this.floor = this.floor * 0.95 + rms * 0.05; }
      return;
    }
    this.chunks.push(buf); this.totalMs += ms;
    if (rms < thr * 0.75) this.silenceMs += ms; else this.silenceMs = 0;
    const pause = 1000 * clamp(+Store.state.settings.convoPause || 1.5, 0.6, 4);
    if (this.silenceMs >= pause || this.totalMs > 30000) this.emit();
  },
  emit() {
    const chunks = this.chunks, rate = this.ctx.sampleRate, peak = this.peak || 0;
    this.disarm();
    const n = chunks.reduce((a, c) => a + c.length, 0);
    if (n / rate < 0.4) { if (this.onShort) this.onShort(); return; }       // קצר מדי
    const all = new Float32Array(n); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
    if (this.onUtter) this.onUtter(cvWav(all, rate), { peak, sec: n / rate });
  },
};
/** פתיחת המיקרופון שנבחר במסך הפתיחה (או ברירת המחדל של Windows) */
async function cvGetMic() {
  const id = Store.state.settings.convoMic;
  let label = '';
  try { const d = (await navigator.mediaDevices.enumerateDevices()).find(x => x.kind === 'audioinput' && x.deviceId === (id || 'default')); label = (d && d.label) || ''; } catch (e) { /* ignore */ }
  /* כרטיס קול (Focusrite וכדומה) מוצג כזוג כניסות "1 + 2". אם כרום מקבל אותו כמונו, הוא
     מערבב את הכניסה עם המיקרופון עם הכניסה הריקה — והעוצמה יורדת בחצי. לכן פותחים אותו
     בסטריאו, בלי העיבוד של כרום, ובוחרים את הערוץ שיש בו קול (cvPick). */
  const iface = /focusrite|scarlett|analog(ue)?\s*\d|\d\s*\+\s*\d|audio interface|behringer|umc\d|motu|steinberg|presonus|audient|m-audio|line in/i.test(label);
  const base = iface
    ? { channelCount: { ideal: 2 }, echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    : { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 };
  if (id && id !== 'default') {
    try { return await navigator.mediaDevices.getUserMedia({ audio: { ...base, deviceId: { exact: id } } }); }
    catch (e) { if (e && e.name === 'NotAllowedError') throw e; /* המיקרופון נותק — חוזרים לברירת המחדל */ }
  }
  return navigator.mediaDevices.getUserMedia({ audio: base });
}
/** מקטע אודיו → ערוץ אחד: אם יש כמה ערוצים, לוקחים את זה שיש בו הכי הרבה קול
    (במיקרופון שמחובר רק לכניסה 1 — זו כניסה 1, בלי לערבב עם השקט של כניסה 2) */
function cvPick(inputBuffer) {
  const n = inputBuffer.numberOfChannels;
  if (n === 1) return new Float32Array(inputBuffer.getChannelData(0));
  let best = 0, bestE = -1;
  for (let c = 0; c < n; c++) {
    const d = inputBuffer.getChannelData(c); let e = 0;
    for (let i = 0; i < d.length; i += 4) e += d[i] * d[i];
    if (e > bestE) { bestE = e; best = c; }
  }
  return new Float32Array(inputBuffer.getChannelData(best));
}
/** עוצמה (RMS) → מילים. ~0.01 ומטה = כמעט שקט */
function cvLevelText(peak) {
  if (peak < 0.006) return { ok: false, t: '🔇 כמעט לא נקלט קול — כנראה נבחר מיקרופון לא נכון, או שהוא מושתק' };
  if (peak < 0.02) return { ok: false, t: '🔈 חלש מאוד — דברו קרוב יותר, או הגבירו את המיקרופון / בחרו מיקרופון אחר' };
  if (peak < 0.05) return { ok: true, t: '🔉 קצת חלש, אבל אמור לעבוד' };
  return { ok: true, t: '🔊 עוצמה טובה' };
}
/** Float32 בכל קצב → WAV של 16 קילוהרץ, מונו, 16 ביט */
function cvWav(data, rate) {
  // הגברה אוטומטית: מביאים כל הקלטה לעוצמה אחידה (עד פי 10), כדי שגם מיקרופון חלש יזוהה טוב
  let peak = 0; for (let i = 0; i < data.length; i++) { const a = Math.abs(data[i]); if (a > peak) peak = a; }
  const gain = peak > 0 ? Math.min(10, 0.9 / peak) : 1;
  const g = gain > 1 ? gain : 1;
  const ratio = rate / 16000, len = Math.floor(data.length / ratio), pcm = new Int16Array(len);
  for (let i = 0; i < len; i++) {
    const a = Math.floor(i * ratio), b = Math.min(data.length, Math.floor((i + 1) * ratio));
    let s = 0; for (let k = a; k < b; k++) s += data[k];
    const v = Math.max(-1, Math.min(1, g * s / Math.max(1, b - a)));
    pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
  }
  const buf = new ArrayBuffer(44 + pcm.length * 2), dv = new DataView(buf);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); dv.setUint32(4, 36 + pcm.length * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, 16000, true);
  dv.setUint32(28, 32000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); str(36, 'data'); dv.setUint32(40, pcm.length * 2, true);
  new Int16Array(buf, 44).set(pcm);
  return new Blob([buf], { type: 'audio/wav' });
}

/* ---------- הקראת תשובות משפט-משפט (מתחילים לדבר לפני שהתשובה כולה מוכנה) ---------- */
const CvVoice = {
  q: [], playing: false, gen: 0, onIdle: null, rate: 0.9,
  push(t) { t = (t || '').trim(); if (!t) return; this.q.push(t); if (!this.playing) this.next(); },
  next() {
    const t = this.q.shift();
    if (!t) { this.playing = false; if (this.onIdle) this.onIdle(); return; }
    this.playing = true;
    if (!TTS.supported) { setTimeout(() => this.next(), 10); return; }
    const g = this.gen;
    TTS.speak(t, { rate: this.rate, onend: () => { if (g === this.gen) setTimeout(() => { if (g === this.gen) this.next(); }, 60); } });
  },
  stop() { this.gen++; this.q = []; this.playing = false; TTS.stop(); },
};

/* ---------- סשן שיחה ---------- */
/* Ollama כותב את השדות בסדר אלפביתי. לכן השמות נבחרו כך שהתשובה (answer) תיכתב
   ראשונה — וההקראה מתחילה בלי לחכות לתיקון. */
const CV_REPLY_SCHEMA = {
  type: 'object',
  properties: {
    answer: { type: 'string' }, correction: { type: 'string' }, hebrew_note: { type: 'string' },
    kind: { type: 'string', enum: [...Object.keys(CV_TYPES), 'none'] },
  },
  required: ['answer', 'correction', 'hebrew_note', 'kind'],
};
/** חילוץ השדה "answer" מתוך JSON שעדיין בזרימה */
function cvPartialReply(acc) {
  const m = acc.match(/"answer"\s*:\s*"((?:[^"\\]|\\.)*)(")?/);
  if (!m) return { text: '', done: false };
  let s = m[1].replace(/\\u[0-9a-fA-F]{0,3}$|\\$/, '');
  try { s = JSON.parse('"' + s + '"'); } catch (e) { s = s.replace(/\\n/g, ' ').replace(/\\"/g, '"'); }
  return { text: s, done: !!m[2] };
}

class ConvoSession {
  constructor(scn, level) {
    const st = Store.state.settings;
    this.scn = scn; this.level = level; this.turns = []; this.done = false; this.state = 'idle';
    this.mode = st.convoMode === 'ptt' ? 'ptt' : 'auto'; this.fixOn = st.convoFix !== false;
    this.startTs = Date.now(); this.abort = null; this.thinking = false;
    CvVoice.rate = Math.min(st.ttsRate || 0.9, CV_RATE[level] || 0.9);
    Session.current = this;
  }
  /* --- מבנה המסך --- */
  render() {
    this._c = $('#main');
    this._c.innerHTML = `<div class="cv">
      <div class="cv-head">
        <button class="btn icon ghost" id="cv-exit" title="סיום השיחה (Esc)">✕</button>
        <div class="cv-title"><span class="cv-ico">${this.scn.icon}</span><div><b>${esc(this.scn.title)}</b><div class="small muted">${LEVELS[this.level].code} · <span id="cv-time">0:00</span></div></div></div>
        <div class="flex">
          <button class="btn sm" id="cv-mode" title="החלפת אופן הדיבור">${this.mode === 'auto' ? '🔁 רציף' : '👆 לחיצה'}</button>
          <button class="btn sm primary" id="cv-end">🏁 סיום</button>
        </div>
      </div>
      <div class="cv-log" id="cv-log"></div>
      <div class="cv-bar">
        <div class="cv-helpers">
          <button class="btn sm" id="cv-hint">💡 מה אפשר לענות?</button>
          <button class="btn sm" id="cv-say">🇮🇱 איך אומרים...?</button>
          <button class="btn sm" id="cv-type">⌨️ להקליד</button>
        </div>
        <div id="cv-extra"></div>
        <div class="cv-mic-row">
          <button class="cv-mic" id="cv-mic" type="button"><span class="mi">🎤</span><i class="lvl" id="cv-lvl"></i></button>
          <div class="cv-status" id="cv-status"></div>
        </div>
      </div>
    </div>`;
    $('#cv-exit').onclick = () => this.exit();
    $('#cv-end').onclick = () => this.exit();
    $('#cv-mode').onclick = () => this.toggleMode();
    $('#cv-hint').onclick = () => this.hint();
    $('#cv-say').onclick = () => this.howToSay();
    $('#cv-type').onclick = () => this.typeBox();
    const mic = $('#cv-mic');
    mic.onclick = () => this.micClick();
    mic.onpointerdown = e => { if (this.mode === 'ptt') { e.preventDefault(); this.pttDown(); } };
    mic.onpointerup = mic.onpointerleave = () => { if (this.mode === 'ptt') this.pttUp(); };
    this._ku = e => { if (e.key === ' ' && this.mode === 'ptt' && !e.target.matches('input,textarea')) { e.preventDefault(); this.pttUp(); } };
    document.addEventListener('keyup', this._ku);
    this._tick = setInterval(() => { const el = $('#cv-time'); if (el) el.textContent = fmtTime(Math.round((Date.now() - this.startTs) / 1000)).replace(/ שנ'$/, ''); }, 1000);
  }
  async start() {
    this.render();
    CvLLM.warmUp();                                     // אם המודל עוד לא נטען — מתחילים לטעון כבר עכשיו
    CvMic.onLevel = v => { const l = $('#cv-lvl'); if (l) l.style.setProperty('--v', v.toFixed(2)); };
    CvMic.onSpeech = () => { if (this.state === 'listening') this.setState('hearing'); };
    CvMic.onUtter = (wav, info) => this.heard(wav, info);
    CvMic.onShort = () => { this.listen(); $('#cv-status').innerHTML = this.mode === 'ptt' ? 'ההקלטה קצרה מדי — החזיקו את הכפתור לאורך כל הדיבור' : 'לא נקלט דיבור — נסו שוב'; };
    CvVoice.onIdle = () => { if (!this.done && this.state === 'speaking' && !this.thinking) setTimeout(() => this.listen(), 600); };
    try { await CvMic.open(); }
    catch (e) {
      this.setState('paused', e && e.name === 'NotAllowedError' ? '🚫 הגישה למיקרופון חסומה. אפשרו מיקרופון (סמל המנעול בשורת הכתובת), או הקלידו.' : '🎤 לא נמצא מיקרופון. אפשר להקליד במקום.');
      this.noMic = true;
    }
    this.addAI(this.scn.opener, true);
    CvLLM.warmUp().then(ok => { if (ok) this.prime(); });
  }
  /* --- מצבים: listening · hearing · transcribing · thinking · speaking · paused --- */
  setState(s, msg) {
    this.state = s;
    const mic = $('#cv-mic'), st = $('#cv-status'); if (!mic) return;
    mic.className = 'cv-mic ' + s;
    const ico = { listening: '🎤', hearing: '🎙️', transcribing: '✍️', thinking: '💭', speaking: '🔊', paused: '⏸' }[s] || '🎤';
    mic.querySelector('.mi').textContent = ico;
    const def = {
      listening: this.mode === 'ptt' ? 'החזיקו את הכפתור (או רווח) ודברו' : 'מקשיב… דברו באנגלית',
      hearing: this.mode === 'ptt' ? 'מקליט… שחררו כשסיימתם' : '…שומע אתכם',
      transcribing: 'מתמלל…', thinking: 'חושב על תשובה…',
      speaking: 'מדבר… (לחיצה על המיקרופון = לקטוע ולדבר)', paused: 'מושהה — לחצו על המיקרופון כדי להמשיך',
    }[s];
    st.innerHTML = msg || def || '';
  }
  listen() {
    if (this.done || this.noMic) { if (this.noMic) this.setState('paused', 'אין מיקרופון — הקלידו את התשובה ⌨️'); return; }
    CvMic.disarm();
    this.setState('listening');
    if (this.mode === 'auto') CvMic.arm(false);
  }
  micClick() {
    if (this.mode === 'ptt') return;
    if (this.noMic) { this.typeBox(); return; }
    if (this.state === 'speaking') { CvVoice.stop(); this.listen(); return; }      // קוטעים את ה-AI
    if (this.state === 'listening' || this.state === 'hearing') { CvMic.disarm(); this.setState('paused'); return; }
    if (this.state === 'paused') this.listen();
  }
  pttDown() {
    if (this.noMic || this.thinking || this.state === 'transcribing') return;
    if (this.state === 'speaking') CvVoice.stop();
    CvMic.arm(true); this.setState('hearing');
  }
  pttUp() { if (this.mode === 'ptt' && CvMic.armed) { CvMic.release(); if (this.state === 'hearing') this.setState('listening'); } }
  toggleMode() {
    this.mode = this.mode === 'auto' ? 'ptt' : 'auto';
    Store.state.settings.convoMode = this.mode; Store.save();
    $('#cv-mode').textContent = this.mode === 'auto' ? '🔁 רציף' : '👆 לחיצה';
    toast(this.mode === 'auto' ? 'שיחה רציפה: מדברים, והתוכנה מזהה לבד שסיימתם' : 'לחיצה לדיבור: מחזיקים את המיקרופון (או רווח) בזמן הדיבור');
    if (this.state === 'listening' || this.state === 'hearing' || this.state === 'paused') this.listen();
  }
  /* --- תור המשתמש --- */
  /** הודעה עם כפתור להשמעת ההקלטה האחרונה — כדי לשמוע בעצמכם מה המיקרופון קלט */
  failMsg(html, wav) {
    this.listen();
    const st = $('#cv-status'); if (!st) return;
    st.innerHTML = `${html} <button class="btn sm ghost" id="cv-lastrec" title="להשמיע מה הוקלט">🎧 מה הוקלט</button>`;
    $('#cv-lastrec').onclick = () => { const a = new Audio(URL.createObjectURL(wav)); a.play().catch(() => {}); };
  }
  async heard(wav, info = {}) {
    if (this.done) return;
    // המיקרופון כמעט לא קלט קול — אין טעם לשלוח ל-Whisper
    if (info.peak != null && info.peak < 0.006) {
      this.failMsg('🔇 המיקרופון כמעט לא קלט קול. כנראה נבחר מיקרופון לא נכון — סיימו את השיחה ובחרו מיקרופון ב<b>בדיקת המיקרופון</b> במסך הפתיחה.', wav);
      return;
    }
    this.setState('transcribing');
    let res;
    try { res = await CvSTT.transcribe(wav); }
    catch (e) { this.setState('paused', `⚠️ זיהוי הדיבור לא זמין (${esc(e.message)}). לחצו על המיקרופון לנסות שוב, או הקלידו.`); return; }
    if (this.done) return;
    if (CvSTT.junk(res)) {
      const weak = info.peak != null && info.peak < 0.02;
      this.failMsg(weak ? '🔈 הקול שנקלט חלש מאוד, ולא זוהו מילים. דברו קרוב יותר למיקרופון, או בחרו מיקרופון אחר במסך הפתיחה.' : 'לא זוהו מילים ברורות — נסו שוב 🙂', wav);
      return;
    }
    const text = cvDedupe(res.text.trim());
    // הד: המיקרופון קלט את ה-AI מהרמקולים (התמלול כמעט זהה למה שהוא אמר)
    // תנאי מחמיר: כל המילים שנקלטו הופיעו אצל ה-AI. תשובה אמיתית שחוזרת על השאלה
    // ("I think people spend...") מכילה לפחות מילה אחת חדשה (I) ולא תיחשב הד.
    const echo = cvWords(text) >= 3 && this.turns.filter(t => t.r === 'ai').slice(-2).some(t => {
      const said = new Set(cvToks(t.t));
      return cvOverlap(text, t.t) >= 0.8 && cvToks(text).every(w => said.has(w));
    });
    if (echo) {
      this.echoes = (this.echoes || 0) + 1;
      this.listen();
      $('#cv-status').innerHTML = this.echoes >= 2
        ? '🔊 המיקרופון קולט את הקול של ה-AI מהרמקולים. מומלץ <b>אוזניות</b>, להנמיך את הרמקול, או לעבור ל-<b>👆 לחיצה לדיבור</b> (למעלה).'
        : 'נקלט הקול של ה-AI מהרמקולים — מתעלם. דברו עכשיו 🙂';
      return;
    }
    this.userSays(text, res, wav);
  }
  userSays(text, stt, wav) {
    const turn = { r: 'me', t: text, w: cvWords(text) };
    if (wav) turn.audio = URL.createObjectURL(wav);
    if (stt && stt.words) turn.unclear = stt.words.filter(w => w.p < 0.45 && /[a-z]/i.test(w.w)).map(w => w.w.replace(/[^\w']/g, ''));
    this.turns.push(turn);
    turn.el = this.bubble(turn);
    Hist.add('cv'); XP.add(3);
    this.think(turn);
  }
  /* --- תשובת ה-AI --- */
  sys() {
    return `You are ${this.scn.role}
You are talking with an Israeli learner of English (Hebrew is their native language) who is practicing spoken English. ${CV_LEVEL_TEXT[this.level]}
"answer" = what you say:
- Speak naturally, like a real person in this situation. Keep it SHORT: 1 to 3 sentences, usually ending with one question that keeps the conversation going.
- Stay in character. Never explain grammar and never say that you are correcting the learner.
- If the learner's message is unclear, ask them naturally to say it again.
- English only, no emojis, no lists.
The other fields are shown silently on the screen, never spoken:
- Check only the learner's LAST message. It was transcribed from speech, so ignore capitalization, punctuation, filler words (um, uh) and tiny transcription slips.
- If it has a real grammar or word-choice mistake: "correction" = the learner's message, corrected. "hebrew_note" = a short explanation WRITTEN IN HEBREW (max 12 words) of what was wrong and why, for example: "אתמול = זמן עבר: went ולא go" or "משהו שנמשך עד היום: have been studying". "kind" = tense (wrong tense), verb_form (wrong form, e.g. he go), article, preposition, word_order, plural, pronoun, word_choice, missing_word or other.
- If it is correct or only slightly unnatural: "correction" = "", "hebrew_note" = "", "kind" = "none".`;
  }
  /** טעינה מוקדמת של ההוראות לזיכרון של המודל: בלעדיה התור הראשון (ותור אחרי
      "מה אפשר לענות?") מחכה ~7 שניות לעיבוד ההוראות מחדש */
  prime() {
    if (this.done || !CvLLM.model) return;
    fetch('/ollama/api/chat', { method: 'POST', body: JSON.stringify({ model: CvLLM.model, messages: [{ role: 'system', content: this.sys() }, ...this.history()],
      stream: false, keep_alive: '30m', options: { num_ctx: 4096, num_predict: 1 } }) }).catch(() => { /* לא קריטי */ });
  }
  // היסטוריה ארוכה ויציבה: כל עוד ההתחלה לא משתנה, המודל מעבד רק את ההודעות החדשות
  history(limit = 40) {
    return this.turns.filter(t => t.r === 'ai' || t.r === 'me').slice(-limit).map(t => ({ role: t.r === 'ai' ? 'assistant' : 'user', content: t.t }));
  }
  lastAI() { const a = [...this.turns].reverse().find(t => t.r === 'ai'); return a ? a.t : ''; }
  async think(userTurn) {
    this.thinking = true; CvMic.disarm();
    this.setState('thinking', CvLLM.warm ? null : 'טוען את מודל השפה… (בפעם הראשונה זה לוקח עד דקה)');
    const ai = { r: 'ai', t: '' }; ai.el = this.bubble(ai, true);
    let spoken = 0, final = null;
    this.abort = new AbortController();
    const feed = acc => {
      const p = cvPartialReply(acc), text = cvClean(p.text);
      if (!text) return;
      ai.el.querySelector('.cv-b').textContent = text;
      this.scroll();
      // משפט שהסתיים → מקריאים אותו כבר עכשיו
      const re = /[^.!?]*[.!?]+["')\]]*(\s|$)/g; re.lastIndex = spoken; let m, upto = spoken;
      while ((m = re.exec(text)) && (m[1] !== '' || p.done)) { upto = re.lastIndex; if (re.lastIndex === m.index) break; }
      if (upto > spoken) { if (this.state !== 'speaking') this.setState('speaking'); CvVoice.push(text.slice(spoken, upto)); spoken = upto; }
    };
    try {
      const acc = await CvLLM.stream([{ role: 'system', content: this.sys() }, ...this.history()], CV_REPLY_SCHEMA, feed, { signal: this.abort.signal });
      this.lastRaw = acc;                                   // לאבחון תקלות
      let j = null; try { j = JSON.parse(acc); } catch (e) { /* JSON חלקי */ }
      final = j ? { reply: j.answer, fix: j.correction, why: j.hebrew_note, type: j.kind } : { reply: cvPartialReply(acc).text, fix: '', why: '', type: 'none' };
    } catch (e) {
      if (this.done) return;
      this.thinking = false;
      ai.el.remove();
      this.setState('paused', `⚠️ מודל השפה לא ענה (${esc(e.message || 'Ollama')}). ודאו ש-Ollama פועל, ולחצו על המיקרופון כדי לנסות שוב.`);
      this.retryTurn = userTurn;
      return;
    }
    if (this.done) return;
    this.thinking = false;
    ai.t = cvClean(final.reply) || "Sorry, could you say that again?";
    ai.el.querySelector('.cv-b').textContent = ai.t;
    ai.el.classList.remove('typing');
    this.turns.push(ai);
    if (spoken < ai.t.length) { this.setState('speaking'); CvVoice.push(ai.t.slice(spoken)); }
    else if (!CvVoice.playing) this.listen();
    // המודל לפעמים מזהה טעות אבל מעתיק את המשפט המקורי כ"תיקון" — אז בודקים שוב, בדייקנות
    const same = !cvClean(final.fix) || gNorm(final.fix) === gNorm(userTurn.t);
    if (final.type && final.type !== 'none' && same) this.recheck(userTurn);
    else this.applyFix(userTurn, final);
  }
  /** בדיקה ממוקדת של המשפט האחרון. ממשיכה את אותה שיחה (אותה התחלה) — כך המודל
      לא צריך לעבד את ההוראות מחדש, והיא רצה בזמן שה-AI מדבר */
  async recheck(turn) {
    try {
      const j = await CvLLM.json([{ role: 'system', content: this.sys() }, ...this.history(),
        { role: 'user', content: `(Teacher check — not part of the conversation.) Check this sentence of mine for grammar and word-choice mistakes: "${turn.t}"\nIf there is a mistake, "correction" = the full corrected sentence (it must be different), "hebrew_note" = a short explanation in Hebrew, "kind" = the kind of mistake. If it is correct: "correction" = "", "hebrew_note" = "", "kind" = "none".` }],
      { type: 'object', properties: { correction: { type: 'string' }, hebrew_note: { type: 'string' }, kind: { type: 'string', enum: [...Object.keys(CV_TYPES), 'none'] } }, required: ['correction', 'hebrew_note', 'kind'] },
      { temperature: 0, max: 120 });
      if (!this.done) this.applyFix(turn, { fix: j.correction, why: j.hebrew_note, type: j.kind });
    } catch (e) { /* בלי תיקון הפעם */ }
  }
  applyFix(turn, f) {
    if (!turn || !f) return;
    const fix = cvClean(f.fix), why = cvClean(f.why);
    if (!fix || f.type === 'none' || gNorm(fix) === gNorm(turn.t)) { XP.add(2); turn.el.classList.add('good'); return; }
    // תיקון אמיתי דומה למה שנאמר. אם לא — המודל התבלבל (למשל הכניס את התשובה שלו), ולא מציגים
    const ai = this.turns.filter(t => t.r === 'ai').pop();
    if (Math.min(cvOverlap(turn.t, fix), cvOverlap(fix, turn.t)) < 0.5 || (ai && gNorm(ai.t) === gNorm(fix))) return;
    turn.fix = fix; turn.why = why; turn.type = CV_TYPES[f.type] ? f.type : 'other';
    if (!this.fixOn) return;
    const d = gDiff(turn.t, [fix]);
    const box = document.createElement('div'); box.className = 'cv-fix';
    box.innerHTML = `<div class="cv-fix-en" dir="ltr">✏️ <span class="gdiff">${d.right}</span> ${smallSpeak(fix)}</div>${why ? `<div class="small">${gText(why)}</div>` : ''}`;
    box.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); CvVoice.stop(); TTS.speak(b.dataset.say, { rate: CvVoice.rate }); });
    turn.el.appendChild(box); this.scroll();
  }
  /* --- בועות --- */
  bubble(turn, typing = false) {
    const el = document.createElement('div');
    el.className = `cv-msg ${turn.r}${typing ? ' typing' : ''}`;
    if (turn.r === 'ai') {
      el.innerHTML = `<div class="cv-b" dir="ltr">${typing ? '<span class="cv-dots"><i></i><i></i><i></i></span>' : esc(turn.t)}</div>
        <div class="cv-tools"><button class="btn icon sm ghost" data-a="say" title="להשמיע שוב">🔊</button><button class="btn icon sm ghost" data-a="tr" title="תרגום לעברית">🇮🇱</button></div><div class="cv-tr small muted"></div>`;
      el.querySelector('[data-a=say]').onclick = () => { CvVoice.stop(); TTS.speak(el.querySelector('.cv-b').textContent, { rate: CvVoice.rate }); };
      el.querySelector('[data-a=tr]').onclick = () => this.translate(el);
    } else {
      const unclear = new Set((turn.unclear || []).map(w => w.toLowerCase()));
      el.innerHTML = `<div class="cv-b" dir="ltr">${turn.t.split(' ').map(w => unclear.has(w.replace(/[^\w']/g, '').toLowerCase()) ? `<span class="cv-unclear" title="המילה לא נקלטה בבירור — אולי כדאי לתרגל את ההגייה שלה">${esc(w)}</span>` : esc(w)).join(' ')}</div>
        ${turn.audio ? '<div class="cv-tools"><button class="btn icon sm ghost" data-a="rec" title="להשמיע מה המיקרופון הקליט">🎧</button></div>' : ''}`;
      const rb = el.querySelector('[data-a=rec]');
      if (rb) rb.onclick = () => { CvVoice.stop(); const a = new Audio(turn.audio); a.play().catch(() => {}); };
    }
    $('#cv-log').appendChild(el); this.scroll();
    return el;
  }
  scroll() { const l = $('#cv-log'); if (l) l.scrollTop = l.scrollHeight; }
  async translate(el) {
    const out = el.querySelector('.cv-tr'); if (out.textContent) { out.textContent = ''; return; }
    out.textContent = 'מתרגם…';
    try {
      const j = await this.ask([{ role: 'system', content: 'Translate the English text to natural Hebrew. Use only Hebrew letters (and Latin letters for names). Answer only with JSON: {"he": "..."}' },
        { role: 'user', content: el.querySelector('.cv-b').textContent }], { type: 'object', properties: { he: { type: 'string' } }, required: ['he'] }, { temperature: 0.2, max: 160 });
      out.textContent = cvClean(j.he);
    } catch (e) { out.textContent = 'התרגום נכשל'; }
  }
  /* --- עזרה --- */
  /** בקשת עזר למודל. אחריה מחזירים לזיכרון שלו את הוראות השיחה (prime) — אחרת התור הבא איטי */
  async ask(messages, schema, opts) {
    try { return await CvLLM.json(messages, schema, opts); } finally { this.prime(); }
  }
  extra(html) { const x = $('#cv-extra'); x.innerHTML = html; return x; }
  async hint() {
    const x = this.extra('<div class="cv-panel">💡 חושב על תשובות אפשריות…</div>');
    try {
      const j = await this.ask([
        { role: 'system', content: `You help an Israeli learner of English in a spoken conversation. ${CV_LEVEL_TEXT[this.level]} Suggest 3 different short, natural things the learner could say next (each at most 14 words), matching their level. Answer only with JSON: {"options": ["...", "...", "..."]}` },
        { role: 'user', content: this.history(8).map(m => (m.role === 'assistant' ? 'Partner: ' : 'Learner: ') + m.content).join('\n') }],
      { type: 'object', properties: { options: { type: 'array', items: { type: 'string' } } }, required: ['options'] }, { temperature: 0.8, max: 140 });
      const opts = (j.options || []).map(cvClean).filter(Boolean).slice(0, 3);
      x.innerHTML = `<div class="cv-panel"><div class="flex between"><b>💡 אפשר לענות למשל:</b><button class="btn icon sm ghost" data-x>✕</button></div>${opts.map(o => `<div class="cv-opt"><span dir="ltr">${esc(o)}</span>${smallSpeak(o)}</div>`).join('')}<div class="small muted">אמרו את זה בקול (אפשר גם בשינוי קטן)</div></div>`;
      this.bindExtra(x);
    } catch (e) { x.innerHTML = '<div class="cv-panel">לא הצלחתי להציע תשובות כרגע.</div>'; }
  }
  howToSay() {
    const x = this.extra(`<div class="cv-panel"><div class="flex between"><b>🇮🇱 איך אומרים באנגלית...?</b><button class="btn icon sm ghost" data-x>✕</button></div>
      <div class="flex"><input class="input" id="cv-he" placeholder="כתבו בעברית מה רציתם להגיד"><button class="btn primary" id="cv-he-go">תרגום</button></div><div id="cv-he-out"></div></div>`);
    this.bindExtra(x);
    const inp = $('#cv-he', x); inp.focus();
    const go = async () => {
      const he = inp.value.trim(); if (!he) return;
      const out = $('#cv-he-out', x); out.innerHTML = '<div class="small muted mt">מתרגם…</div>';
      try {
        const j = await this.ask([
          { role: 'system', content: `Translate what an Israeli learner wants to say from Hebrew to natural spoken English that fits this conversation. ${CV_LEVEL_TEXT[this.level]} Add a very short note in Hebrew only if something is tricky, otherwise "". Answer only with JSON: {"en": "...", "note": "..."}` },
          { role: 'user', content: `Conversation so far:\n${this.history(4).map(m => m.content).join('\n')}\n\nThe learner wants to say (Hebrew): ${he}` }],
        { type: 'object', properties: { en: { type: 'string' }, note: { type: 'string' } }, required: ['en', 'note'] }, { temperature: 0.3, max: 120 });
        const en = cvClean(j.en);
        out.innerHTML = `<div class="cv-opt mt"><span dir="ltr"><b>${esc(en)}</b></span>${smallSpeak(en)}</div>${j.note ? `<div class="small muted">${gText(cvClean(j.note))}</div>` : ''}<div class="small muted">עכשיו אמרו את זה בקול 🎤</div>`;
        this.bindExtra(x); TTS.speak(en, { rate: CvVoice.rate });
      } catch (e) { out.innerHTML = '<div class="small muted mt">התרגום נכשל</div>'; }
    };
    $('#cv-he-go', x).onclick = go;
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
  }
  typeBox() {
    const x = this.extra(`<div class="cv-panel"><div class="flex"><input class="input en" id="cv-txt" dir="ltr" placeholder="Type your answer in English..."><button class="btn primary" id="cv-txt-go">שליחה</button><button class="btn icon ghost" data-x>✕</button></div></div>`);
    this.bindExtra(x);
    const inp = $('#cv-txt', x); inp.focus(); watchHebrew(inp);
    const go = () => {
      const t = inp.value.trim(); if (!t || this.thinking) return;
      if (guardHebrew(inp)) return;          // נכתב בעברית — לא שולחים
      x.innerHTML = ''; CvVoice.stop(); CvMic.disarm(); this.userSays(t, null);
    };
    $('#cv-txt-go', x).onclick = go;
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
  }
  bindExtra(x) {
    x.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { x.innerHTML = ''; });
    x.querySelectorAll('[data-say]').forEach(b => b.onclick = () => { CvVoice.stop(); TTS.speak(b.dataset.say, { rate: CvVoice.rate }); });
  }
  addAI(text, speak) {
    const t = { r: 'ai', t: text }; t.el = this.bubble(t); this.turns.push(t);
    if (speak) { this.setState('speaking'); CvVoice.push(text); }
  }
  /* --- מקלדת --- */
  key(e) {
    if (Modal.isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); this.exit(); return; }
    if (e.target.matches('input,textarea')) return;
    if (e.key === ' ') {
      e.preventDefault();
      if (this.mode === 'ptt') { if (!e.repeat && !CvMic.armed) this.pttDown(); }
      else this.micClick();
    }
  }
  /* --- סיום וסיכום --- */
  async exit() {
    if (this.done) return;
    const mine = this.turns.filter(t => t.r === 'me').length;
    const ok = await Modal.confirm('לסיים את השיחה?', mine ? 'תקבלו סיכום: הטעויות, מילים שכדאי לזכור וטיפים.' : 'עוד לא אמרתם כלום בשיחה הזו.', { okText: mine ? 'סיום וסיכום' : 'יציאה' });
    if (ok) this.finish();
  }
  async finish() {
    if (this.done) return; this.done = true; Session.current = null;
    if (this.abort) try { this.abort.abort(); } catch (e) { /* ignore */ }
    CvVoice.stop(); CvVoice.onIdle = null; CvMic.onUtter = null; CvMic.close();
    clearInterval(this._tick); document.removeEventListener('keyup', this._ku);
    const sec = Math.round((Date.now() - this.startTs) / 1000);
    Hist.day().sec += sec;
    const mine = this.turns.filter(t => t.r === 'me'), fixes = mine.filter(t => t.fix);
    const words = mine.reduce((a, t) => a + t.w, 0);
    if (!mine.length) { Store.save(); App.navigate('convo'); return; }
    const S = Store.state.convo.stats;
    S.sessions++; S.turns += mine.length; S.words += words; S.sec += sec;
    if (mine.length >= 6) XP.add(20);
    const rec = {
      id: Date.now().toString(36), at: Date.now(), scn: this.scn.id, level: this.level, sec, words,
      turns: this.turns.map(t => { const o = { r: t.r, t: t.t }; if (t.fix) { o.fix = t.fix; o.why = t.why; o.type = t.type; } return o; }),
    };
    Store.state.convo.history.unshift(rec);
    Store.state.convo.history = Store.state.convo.history.slice(0, 30);
    Store.save(); Achievements.check(); App.renderNav(); Sfx.play('done');
    this._c.innerHTML = `<div class="cv-sum view"><div class="card pad-lg summary">
        <div class="big">${fixes.length <= 1 ? '🌟' : '💪'}</div>
        <div class="grade">כל הכבוד על השיחה!</div>
        <p class="muted">${this.scn.icon} ${esc(this.scn.title)} · ${LEVELS[this.level].code}</p>
        <div class="stats">
          <div class="stat"><div class="v">${mine.length}</div><div class="l">פעמים דיברת</div></div>
          <div class="stat"><div class="v">${words}</div><div class="l">מילים באנגלית</div></div>
          <div class="stat"><div class="v">${mine.length ? Math.round(words / mine.length) : 0}</div><div class="l">מילים בממוצע לתור</div></div>
          <div class="stat"><div class="v">${fmtTime(sec)}</div><div class="l">זמן</div></div>
        </div>
        <div id="cv-sum-ai" class="tip">✨ מכין טיפים אישיים…</div>
      </div>
      ${fixes.length ? `<div class="card mt"><h3>✏️ התיקונים מהשיחה (${fixes.length})</h3>${cvFixesHtml(fixes)}</div>` : '<div class="card mt"><h3>✏️ תיקונים</h3><p class="muted">לא נמצאו טעויות של ממש — יפה מאוד!</p></div>'}
      <div class="card mt" id="cv-sum-words"></div>
      <div class="flex wrap mt" style="justify-content:center">
        <button class="btn primary lg" id="cv-again">🔄 שיחה נוספת באותו נושא</button>
        <button class="btn lg" data-nav="convo">🗣️ לבחירת נושא</button>
      </div></div>`;
    this._c.querySelectorAll('[data-say]').forEach(b => b.onclick = () => TTS.speak(b.dataset.say));
    this._c.querySelectorAll('[data-gunit]').forEach(b => b.onclick = () => App.navigate('grammar', { node: b.dataset.gunit }));
    $('#cv-again').onclick = () => Convo.start(this.scn.id, this.level);
    window.scrollTo({ top: 0 });
    this.aiSummary(rec, fixes);
  }
  async aiSummary(rec, fixes) {
    const box = $('#cv-sum-ai'), wbox = $('#cv-sum-words');
    // מילים: מתוך מאגר המילים של התוכנה (תרגומים בדוקים), לא מהמודל — הוא טועה בתרגומים
    const vocab = cvVocabFrom(this.turns, this.level);
    if (vocab.length) { wbox.innerHTML = `<h3>📚 מילים מהשיחה שעוד לא למדת</h3>${cvVocabHtml(vocab)}<div class="small muted mt">⭐ = למועדפים, כדי לתרגל אותן בלשונית "תרגול".</div>`; cvBindVocab(wbox); }
    else wbox.remove();
    try {
      const schema = { type: 'object', properties: { tips: { type: 'array', items: { type: 'string' } } }, required: ['tips'] };
      const transcript = this.turns.map(t => (t.r === 'ai' ? 'Partner: ' : 'Learner: ') + t.t).join('\n');
      const j = await this.ask([
        { role: 'system', content: `You are an encouraging English teacher for an Israeli learner (level ${LEVELS[this.level].code}). Read the conversation and the corrections. Write in simple, correct Hebrew (Hebrew letters; English words or examples may appear in Latin letters):
- "tips": 2 short practical tips (each at most 18 words) about the learner's most important mistakes, each with a short English example.
Answer only with JSON.` },
        { role: 'user', content: `Conversation:\n${transcript}\n\nCorrections:\n${fixes.map(f => `"${f.t}" -> "${f.fix}"`).join('\n') || '(none)'}` }],
      schema, { temperature: 0.3, max: 220 });
      rec.tips = (j.tips || []).map(cvClean).filter(Boolean).slice(0, 3);
      Store.save();
      if (!box.isConnected) return;
      box.innerHTML = `<b>💡 טיפים לשיחה הבאה</b>${rec.tips.length ? `<ul class="cv-tips">${rec.tips.map(t => `<li>${gText(t)}</li>`).join('')}</ul>` : ''}`;
    } catch (e) {
      if (box.isConnected) box.innerHTML = 'הסיכום האישי לא זמין כרגע (מודל השפה לא ענה).';
    }
  }
}

/** רשימת התיקונים, מקובצת לפי סוג הטעות, עם קישור לשיעור המתאים */
function cvFixesHtml(fixes) {
  const groups = {};
  fixes.forEach(f => (groups[f.type || 'other'] ||= []).push(f));
  return Object.entries(groups).sort((a, b) => b[1].length - a[1].length).map(([type, list]) => {
    const unit = CV_TYPE_UNIT[type], n = unit && typeof Gram !== 'undefined' && Gram.node(unit);
    const link = n ? (Gram.unlocked(n.id) ? `<button class="btn sm soft" data-gunit="${n.id}">🧱 לשיעור: ${esc(n.unit.title)}</button>` : `<span class="small muted">🔒 בשיעור "${esc(n.unit.title)}" בבניית משפטים</span>`) : '';
    return `<div class="cv-group"><div class="flex between wrap"><b>${esc(CV_TYPES[type] || 'אחר')} <span class="badge">${list.length}</span></b>${link}</div>
      ${list.map(f => { const d = gDiff(f.t, [f.fix]); return `<div class="cv-fixrow"><div dir="ltr" class="gdiff cv-said">${d.mine}</div><div dir="ltr" class="cv-right">✓ <span class="gdiff">${d.right}</span> ${smallSpeak(f.fix)}</div>${f.why ? `<div class="small muted">${gText(f.why)}</div>` : ''}</div>`; }).join('')}</div>`;
  }).join('');
}

/** מילים שה-AI אמר ושכדאי ללמוד: נמצאות במאגר, עוד לא נלמדו, ומתאימות לרמה */
let CV_WORD_INDEX = null;
function cvVocabFrom(turns, level) {
  if (!CV_WORD_INDEX) {
    CV_WORD_INDEX = new Map();
    for (const w of Words.all) { const k = w.word.toLowerCase(); (CV_WORD_INDEX.get(k) || CV_WORD_INDEX.set(k, []).get(k)).push(w); }
  }
  const stop = typeof SP_FUNC !== 'undefined' ? SP_FUNC : new Set();
  const forms = t => {
    const out = [t];
    const add = s => { if (s && s.length > 2) out.push(s); };
    if (t.endsWith('ies')) add(t.slice(0, -3) + 'y');
    if (t.endsWith('ied')) add(t.slice(0, -3) + 'y');
    if (t.endsWith('es')) add(t.slice(0, -2));
    if (t.endsWith('s')) add(t.slice(0, -1));
    if (t.endsWith('ed')) { add(t.slice(0, -2)); add(t.slice(0, -1)); }
    if (t.endsWith('ing')) { add(t.slice(0, -3)); add(t.slice(0, -3) + 'e'); }
    const dbl = t.match(/^(.*)([bdgmnpt])\2(ed|ing)$/); if (dbl) add(dbl[1] + dbl[2]);
    return out;
  };
  const seen = new Set(), found = [];
  const consider = list => {
    for (const w of list || []) {
      if (seen.has(w.id) || w.custom) continue;
      if (w.level < Math.max(1, level - 1) || Prog.isLearned(w.id)) continue;
      seen.add(w.id); found.push(w); return true;
    }
    return false;
  };
  for (const t of turns.filter(x => x.r === 'ai')) {
    const toks = (t.t.toLowerCase().match(/[a-z']+/g) || []);
    for (let i = 0; i < toks.length; i++) {
      // ביטויים של 2–3 מילים קודם (look forward to, take care of)
      for (const n of [3, 2]) { const ph = toks.slice(i, i + n).join(' '); if (toks.length >= i + n && CV_WORD_INDEX.has(ph)) consider(CV_WORD_INDEX.get(ph)); }
      const tok = toks[i];
      if (tok.length < 3 || stop.has(tok)) continue;
      for (const f of forms(tok)) if (CV_WORD_INDEX.has(f) && consider(CV_WORD_INDEX.get(f))) break;
    }
  }
  // הקרובות ביותר לרמת השיחה קודם
  return found.sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level)).slice(0, 8);
}
function cvVocabHtml(list) {
  return `<div class="list">${list.map(w => `<div class="row" data-open="${esc(w.id)}"><span class="w">${esc(w.word)}</span><span class="he">${esc(w.he)}</span><span class="meta">${lvlBadge(w.level)}${smallSpeak(w.word)}<button class="btn icon sm ghost" data-fav="${esc(w.id)}" title="למועדפים">${Prog.isFav(w.id) ? '⭐' : '☆'}</button></span></div>`).join('')}</div>`;
}
function cvBindVocab(box) {
  box.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); TTS.speak(b.dataset.say); });
  box.querySelectorAll('[data-fav]').forEach(b => b.onclick = e => {
    e.stopPropagation();
    const on = Prog.toggleFav(b.dataset.fav); b.textContent = on ? '⭐' : '☆';
    if (on) toast('נוספה למועדפים ⭐ — אפשר לתרגל אותה בלשונית "תרגול"', 'success');
  });
}

/* ---------- ניהול ---------- */
const Convo = {
  scn(id) { return CV_SCENARIOS.find(s => s.id === id) || CV_SCENARIOS[0]; },
  start(id, level) {
    if (location.protocol === 'file:') { toast('שיחה קולית עובדת רק כשפותחים דרך הקיצור NY English Master', 'error', 5000); return; }
    new ConvoSession(this.scn(id), clamp(+level || Store.state.settings.level || 3, 1, 5)).start();
  },
};

/* ---------- המסך ---------- */
Views.convo = {
  level: 0,
  render(el) {
    const st = Store.state.settings;
    if (!this.level) this.level = clamp(st.level || 3, 1, 5);
    const S = Store.state.convo.stats, hist = Store.state.convo.history;
    el.innerHTML = `<div class="view">
      <div class="page-head"><div><h1>🗣️ שיחה</h1><p>שיחה קולית באנגלית עם AI שרץ על המחשב שלך. מדברים, הוא עונה בקול — והתיקונים מופיעים בשקט על המסך.</p></div></div>
      ${location.protocol === 'file:' ? '<div class="sp-note warn">⚠️ פתחתם את התוכנה כקובץ. שיחה קולית עובדת רק כשפותחים דרך הקיצור <b>NY English Master</b>.</div>' : ''}
      <div class="card cv-checks" id="cv-checks">
        <div class="cv-check" id="ck-llm"><span class="i">⏳</span><div><b>מודל השפה</b><div class="small muted">בודק…</div></div></div>
        <div class="cv-check" id="ck-stt"><span class="i">⏳</span><div><b>זיהוי דיבור</b><div class="small muted">בודק…</div></div></div>
        <div class="cv-check" id="ck-mic"><span class="i">⏳</span><div><b>מיקרופון</b><div class="small muted">בודק…</div></div></div>
      </div>
      <div class="card mt cv-micbox">
        <div class="flex between wrap"><h3>🎤 מיקרופון</h3><span class="small muted">אם השיחה לא קולטת אתכם — בחרו כאן את המיקרופון הנכון ובדקו</span></div>
        <div class="flex wrap">
          <select class="input" id="cv-mic-sel" style="flex:1;min-width:220px"><option value="default">ברירת המחדל של Windows</option></select>
          <button class="btn primary" id="cv-mic-test">🎙️ בדיקת מיקרופון (3 שניות)</button>
        </div>
        <div class="cv-meter mt"><i id="cv-mic-meter"></i></div>
        <div id="cv-mic-res" class="small mt"></div>
      </div>
      <div class="card mt">
        <div class="cv-opts">
          <div class="field"><label>רמה</label><div class="chips" id="cv-lv">${[1, 2, 3, 4, 5].map(l => `<button class="chip ${this.level === l ? 'active' : ''}" data-l="${l}">${LEVELS[l].code} ${LEVELS[l].name}</button>`).join('')}</div></div>
          <div class="field"><label>אופן הדיבור</label><div class="chips">
            <button class="chip ${st.convoMode !== 'ptt' ? 'active' : ''}" data-m="auto" title="מדברים, והתוכנה מזהה לבד שסיימתם">🔁 שיחה רציפה</button>
            <button class="chip ${st.convoMode === 'ptt' ? 'active' : ''}" data-m="ptt" title="מחזיקים את המיקרופון או רווח בזמן הדיבור">👆 לחיצה לדיבור</button></div></div>
          <div class="field"><label>כמה לחכות כשאני עוצר לחשוב</label><div class="chips">
            ${[[1, 'קצר'], [1.5, 'רגיל'], [2.3, 'ארוך']].map(([v, n]) => `<button class="chip ${+st.convoPause === v ? 'active' : ''}" data-p="${v}">${n} (${v} שנ')</button>`).join('')}</div></div>
          <div class="field"><label>תיקונים במהלך השיחה</label><div class="chips">
            <button class="chip ${st.convoFix !== false ? 'active' : ''}" data-f="1">✏️ להציג</button>
            <button class="chip ${st.convoFix === false ? 'active' : ''}" data-f="0">רק בסיכום</button></div></div>
        </div>
      </div>
      <h3 class="mt">על מה מדברים?</h3>
      <div class="cv-grid">${CV_SCENARIOS.map(s => `<button class="card clickable cv-scn" data-scn="${s.id}"><span class="cv-ico">${s.icon}</span><b>${esc(s.title)}</b><span class="small muted">${esc(s.desc)}</span></button>`).join('')}</div>
      ${S.sessions ? `<div class="card mt"><div class="flex between"><h3>📜 השיחות שלך</h3><span class="small muted">${S.sessions} שיחות · ${S.words.toLocaleString()} מילים · ${Math.round(S.sec / 60)} דקות</span></div>
        <div class="list">${hist.slice(0, 10).map((h, i) => { const s = this.scnOf(h.scn); const fx = h.turns.filter(t => t.fix).length; return `<div class="row" data-hist="${i}"><span class="w" dir="rtl">${s.icon} ${esc(s.title)}</span><span class="he small muted">${new Date(h.at).toLocaleDateString('he-IL')} · ${h.words} מילים</span><span class="meta"><span class="badge">${LEVELS[h.level].code}</span>${fx ? `<span class="badge warn">${fx} תיקונים</span>` : '<span class="badge success">בלי טעויות</span>'}</span></div>`; }).join('')}</div></div>` : ''}
      <details class="card mt cv-adv"><summary>⚙️ מתקדם</summary>
        <div class="field mt"><label>מודל שפה (Ollama)</label><select class="input" id="cv-model"><option value="">טוען…</option></select>
        <div class="hint">מודל גדול = אנגלית טבעית יותר אבל תגובה איטית יותר. ההמלצה היא המודל שכבר מוגדר.</div></div>
      </details>
    </div>`;
    $$('[data-l]', el).forEach(b => b.onclick = () => { this.level = +b.dataset.l; $$('[data-l]', el).forEach(x => x.classList.toggle('active', x === b)); });
    $$('[data-m]', el).forEach(b => b.onclick = () => { st.convoMode = b.dataset.m; Store.save(); $$('[data-m]', el).forEach(x => x.classList.toggle('active', x === b)); });
    $$('[data-p]', el).forEach(b => b.onclick = () => { st.convoPause = +b.dataset.p; Store.save(); $$('[data-p]', el).forEach(x => x.classList.toggle('active', x === b)); });
    $$('[data-f]', el).forEach(b => b.onclick = () => { st.convoFix = b.dataset.f === '1'; Store.save(); $$('[data-f]', el).forEach(x => x.classList.toggle('active', x === b)); });
    $$('[data-scn]', el).forEach(b => b.onclick = () => Convo.start(b.dataset.scn, this.level));
    $$('[data-hist]', el).forEach(r => r.onclick = () => this.showHistory(hist[+r.dataset.hist]));
    this.micBox(el);
    this.checks(el);
  },
  /** רשימת המיקרופונים במחשב + בדיקה: מקליטים 3 שניות, מודדים עוצמה, משמיעים ומתמללים */
  async micBox(el) {
    const sel = $('#cv-mic-sel', el), res = $('#cv-mic-res', el), meter = $('#cv-mic-meter', el), btn = $('#cv-mic-test', el);
    if (!sel || !navigator.mediaDevices || location.protocol === 'file:') return;
    const fill = async () => {
      let devs = [];
      try { devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); } catch (e) { /* ignore */ }
      const cur = Store.state.settings.convoMic || 'default';
      const named = devs.filter(d => d.deviceId !== 'default' && d.deviceId !== 'communications');
      const def = devs.find(d => d.deviceId === 'default');
      sel.innerHTML = `<option value="default">ברירת המחדל של Windows${def && def.label ? ` — ${esc(def.label.replace(/^Default - /i, ''))}` : ''}</option>`
        + named.map(d => `<option value="${esc(d.deviceId)}" ${d.deviceId === cur ? 'selected' : ''}>${esc(d.label || 'מיקרופון')}</option>`).join('');
      if (cur !== 'default' && !named.some(d => d.deviceId === cur)) sel.value = 'default';
      return named.length && named[0].label;           // בלי אישור, כרום לא חושף את שמות המכשירים
    };
    if (!(await fill())) res.innerHTML = '<span class="muted">שמות המיקרופונים יופיעו אחרי הבדיקה הראשונה (הדפדפן יבקש אישור).</span>';
    sel.onchange = () => { Store.state.settings.convoMic = sel.value; Store.save(); res.innerHTML = 'נבחר. לחצו "בדיקת מיקרופון" כדי לוודא שהוא קולט אתכם.'; };
    btn.onclick = async () => {
      if (btn.disabled) return; btn.disabled = true;
      Store.state.settings.convoMic = sel.value; Store.save();
      let stream, ctx;
      try { stream = await cvGetMic(); }
      catch (e) { res.innerHTML = e && e.name === 'NotAllowedError' ? '🚫 הגישה למיקרופון חסומה — לחצו על סמל המנעול בשורת הכתובת ואפשרו מיקרופון.' : '❌ לא הצלחתי לפתוח את המיקרופון הזה.'; btn.disabled = false; return; }
      const label = (stream.getAudioTracks()[0] || {}).label || '';
      await fill();
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream), node = ctx.createScriptProcessor(2048, 2, 1), mute = ctx.createGain(); mute.gain.value = 0;
      const bufs = []; let peak = 0;
      node.onaudioprocess = e => {
        const b = cvPick(e.inputBuffer); bufs.push(b);
        let s = 0; for (let i = 0; i < b.length; i++) s += b[i] * b[i];
        const rms = Math.sqrt(s / b.length); peak = Math.max(peak, rms);
        meter.style.width = Math.min(100, Math.round(100 * rms / 0.12)) + '%';
      };
      src.connect(node); node.connect(mute); mute.connect(ctx.destination);
      for (let s = 3; s > 0; s--) { res.innerHTML = `🎙️ מקליט… אמרו משפט באנגלית, למשל <span class="en">"I like to play the violin"</span> (${s})`; await new Promise(r => setTimeout(r, 1000)); }
      node.onaudioprocess = null; src.disconnect(); node.disconnect();
      stream.getTracks().forEach(t => t.stop());
      const rate = ctx.sampleRate; ctx.close(); meter.style.width = '0%';
      const n = bufs.reduce((a, b) => a + b.length, 0), all = new Float32Array(n); let o = 0; for (const b of bufs) { all.set(b, o); o += b.length; }
      const wav = cvWav(all, rate), lv = cvLevelText(peak);
      res.innerHTML = `<div><b>${esc(label || 'מיקרופון')}</b>: ${lv.t} <span class="muted">(${(peak * 100).toFixed(1)})</span></div>
        <div class="flex wrap mt"><button class="btn sm" id="cv-mic-play">▶ להשמיע את ההקלטה</button><span id="cv-mic-stt" class="muted">מתמלל…</span></div>`;
      $('#cv-mic-play', el).onclick = () => { const a = new Audio(URL.createObjectURL(wav)); a.play().catch(() => {}); };
      btn.disabled = false;
      try {
        const t = await CvSTT.transcribe(wav), out = $('#cv-mic-stt', el); if (!out) return;
        out.innerHTML = t.text && !CvSTT.junk(t) ? `Whisper הבין: <b class="en" dir="ltr">"${esc(t.text)}"</b> ✅` : `Whisper לא זיהה מילים${lv.ok ? ' — נסו לדבר ברור וקרוב יותר' : ' — נסו מיקרופון אחר מהרשימה'}`;
      } catch (e) { const out = $('#cv-mic-stt', el); if (out) out.textContent = 'זיהוי הדיבור עוד לא מוכן — נסו שוב בעוד כמה שניות'; }
    };
  },
  scnOf(id) { return Convo.scn(id); },
  /** בדיקות מוכנות + חימום המודל ושירות הזיהוי כבר במסך הזה, כדי שהשיחה תתחיל מהר */
  async checks(el) {
    const set = (id, icon, html) => { const c = $('#' + id, el); if (c) { c.querySelector('.i').textContent = icon; c.querySelector('.small').innerHTML = html; } };
    if (location.protocol === 'file:') { ['ck-llm', 'ck-stt', 'ck-mic'].forEach(id => set(id, '⚠️', 'זמין רק דרך הקיצור')); return; }
    // מיקרופון
    (async () => {
      try {
        const p = navigator.permissions && await navigator.permissions.query({ name: 'microphone' });
        if (p && p.state === 'denied') set('ck-mic', '🚫', 'חסום בדפדפן — סמל המנעול בשורת הכתובת');
        else set('ck-mic', '✅', p && p.state === 'granted' ? 'מאושר' : 'הדפדפן יבקש אישור בתחילת השיחה');
      } catch (e) { set('ck-mic', '✅', 'יאושר בתחילת השיחה'); }
    })();
    // מודל השפה
    (async () => {
      try {
        const list = await CvLLM.models();
        const sel = $('#cv-model', el);
        await CvLLM.pick();
        if (sel) {
          sel.innerHTML = list.map(n => `<option value="${esc(n)}" ${n === CvLLM.model ? 'selected' : ''}>${esc(n)}</option>`).join('');
          sel.onchange = () => { Store.state.settings.convoModel = sel.value; Store.save(); CvLLM.model = sel.value; CvLLM.warm = false; CvLLM.warmUp(); };
        }
        if (CvLLM.warm) { set('ck-llm', '✅', `מוכן · ${esc(CvLLM.model)}`); return; }
        set('ck-llm', '⏳', `טוען את ${esc(CvLLM.model)} לזיכרון… (בפעם הראשונה עד דקה)`);
        const ok = await CvLLM.warmUp();
        set('ck-llm', ok ? '✅' : '❌', ok ? `מוכן · ${esc(CvLLM.model)}` : 'Ollama לא ענה — ודאו שהוא פועל (האייקון שלו ליד השעון)');
      } catch (e) {
        set('ck-llm', '❌', e.message === 'no-models' ? 'אין מודלים ב-Ollama' : 'Ollama לא פועל — הפעילו אותו ונסו שוב (רענון הלשונית)');
      }
    })();
    // זיהוי דיבור
    (async () => {
      for (let i = 0; i < 90; i++) {
        const h = await CvSTT.health();
        if (!$('#ck-stt', el)) return;
        if (h.status === 'ready') { set('ck-stt', '✅', 'Whisper מוכן · מקומי, בלי אינטרנט'); return; }
        if (h.status === 'error') {
          const why = { 'model-missing': 'מודל Whisper חסר בתיקייה models/whisper-small.en', 'python-missing': 'לא נמצא Python עם faster-whisper', server: 'צריך להפעיל מחדש את התוכנה (השרת ישן)' }[h.error] || esc(h.error || 'שגיאה');
          set('ck-stt', '❌', why); return;
        }
        set('ck-stt', '⏳', 'מפעיל את Whisper… (כמה שניות)');
        await new Promise(r => setTimeout(r, 1500));
      }
    })();
  },
  showHistory(h) {
    if (!h) return;
    const s = this.scnOf(h.scn), vocab = cvVocabFrom(h.turns, h.level);
    const m = Modal.open(`<div class="modal-head"><h2>${s.icon} ${esc(s.title)}</h2><button class="btn icon ghost" id="ch-x">✕</button></div>
      <p class="small muted">${new Date(h.at).toLocaleString('he-IL')} · ${LEVELS[h.level].code} · ${h.words} מילים · ${fmtTime(h.sec)}</p>
      ${h.tips && h.tips.length ? `<div class="tip"><b>💡 טיפים</b><ul class="cv-tips">${h.tips.map(t => `<li>${gText(t)}</li>`).join('')}</ul></div>` : ''}
      <div class="cv-log static">${h.turns.map(t => `<div class="cv-msg ${t.r}"><div class="cv-b" dir="ltr">${esc(t.t)}</div>${t.fix ? `<div class="cv-fix"><div class="cv-fix-en" dir="ltr">✏️ <span class="gdiff">${gDiff(t.t, [t.fix]).right}</span></div>${t.why ? `<div class="small">${gText(t.why)}</div>` : ''}</div>` : ''}</div>`).join('')}</div>
      ${vocab.length ? `<h3 class="mt">📚 מילים מהשיחה שעוד לא למדת</h3><div id="ch-words">${cvVocabHtml(vocab)}</div>` : ''}
      <div class="modal-actions"><button class="btn primary" id="ch-again">🔄 שיחה חדשה בנושא הזה</button></div>`, { wide: true });
    $('#ch-x', m).onclick = () => Modal.close();
    $('#ch-again', m).onclick = () => { Modal.close(); Convo.start(h.scn, h.level); };
    const w = $('#ch-words', m); if (w) cvBindVocab(w);
  },
};
