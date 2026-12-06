/* English Master — ספריית שיחות להאזנה (צד השרת)

   library/core.json         שיחות שנכתבו ונבדקו מראש (עם פירוק מילה-מילה)
   library/gen/g####.json    שיחות ש-Gemini יוצר ברקע, עד 3,000 (גם הן עם פירוק מלא)
   library/gen/index.json    רשימת השיחות שנוצרו
   library/gen/state.json    האם היוצר אמור לרוץ (כדי להמשיך אחרי הפעלה מחדש)

   היצירה רצה דרך Gemini עם המפתח שמוגדר בעוזר (../config.json → gemini_api_key).
   היא לא מעמיסה על המחשב (הכול בשרתים של Google), וכל שיחה היא כ-13KB של אינטרנט.
   במכסה החינמית יש מגבלה יומית — כשמגיעים אליה היוצר מחכה וממשיך לבד.
   בזמן שהיוצר רץ השרת נשאר פתוח גם אם סוגרים את חלון התוכנה. */
'use strict';
const fs = require('fs'), path = require('path'), https = require('https'), tls = require('tls');

module.exports = function createLibrary({ root, keepAlive }) {
  const LIB = path.join(root, 'library');
  const GEN = path.join(LIB, 'gen');
  const INDEX = path.join(GEN, 'index.json');
  const STATE = path.join(GEN, 'state.json');
  // מפתח Gemini: config.json בתיקיית התוכנה; אחרת ההגדרות של העוזר (תיקייה "עוזר AI"), ו-../config.json כגיבוי למבנה הישן
  const CONFIG = [path.join(root, 'config.json'), path.join(root, '..', 'עוזר AI', 'config.json'), path.join(root, '..', 'config.json')]
    .find(p => fs.existsSync(p)) || path.join(root, 'config.json');
  const TARGET = 3000, PARALLEL = 2;
  fs.mkdirSync(GEN, { recursive: true });

  /* נטפרי בודק חיבורים מאובטחים עם תעודה משלו, שמותקנת ב-Windows.
     Node לא סומך עליה מעצמו — לכן מוסיפים את תעודות המערכת. */
  let agent;
  try { agent = new https.Agent({ keepAlive: true, ca: [...tls.getCACertificates('bundled'), ...tls.getCACertificates('system')] }); }
  catch (e) { agent = new https.Agent({ keepAlive: true }); }

  /* ---------- קריאה ---------- */
  let core = null;
  function loadCore() {
    if (core) return core;
    try { core = JSON.parse(fs.readFileSync(path.join(LIB, 'core.json'), 'utf8')); } catch (e) { core = []; }
    return core;
  }
  function readJSON(file, def) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return def; } }
  function writeJSON(file, obj) { const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(obj)); fs.renameSync(tmp, file); }
  let indexCache = null;
  function genIndex() { if (!indexCache) indexCache = readJSON(INDEX, []); return indexCache; }
  function addToIndex(entry) { const idx = genIndex(); idx.push(entry); writeJSON(INDEX, idx); }
  const meta = c => ({ id: c.id, title: c.title, titleHe: c.titleHe, level: c.level, topic: c.topic, topicHe: c.topicHe, words: c.words, lines: c.lines ? c.lines.length : c.nLines, src: c.src });
  function list() { return loadCore().map(meta).concat(genIndex().filter(x => !x.skip)); }
  function get(id) {
    if (/^c\d+$/.test(id)) return loadCore().find(c => c.id === id) || null;
    if (!/^g\d+$/.test(id)) return null;
    return readJSON(path.join(GEN, id + '.json'), null);
  }

  /* ---------- פירוק מילה-מילה: "words~משמעות~תפקיד; ..." ---------- */
  const ROLES = ['n', 'v', 'be', 'aux', 'adj', 'adv', 'pron', 'prep', 'det', 'conj', 'int', 'num', 'q', 'neg', 'part', 'phr', 'name'];
  const coreTok = s => s.replace(/[’‘`]/g, "'").replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9'%]+$/g, '').replace(/^'+|'+$/g, '');
  const toks = s => String(s || '').replace(/[—–]/g, ' ').split(/\s+/).map(coreTok).filter(Boolean).map(t => t.toLowerCase());
  /** מחזיר מערך [מילים, משמעות, תפקיד] — או null אם הפירוק לא מכסה בדיוק את מילות המשפט */
  function parseBreakdown(en, w) {
    if (!w) return null;
    const out = String(w).split(';').map(s => s.trim()).filter(Boolean).map(ch => {
      const p = ch.split('~').map(s => s.trim());
      return [p[0] || '', (p[1] || '').slice(0, 80), ROLES.includes(p[2]) ? p[2] : 'n'];
    }).filter(x => x[0]);
    const a = toks(en), b = out.flatMap(x => toks(x[0]));
    return a.join(' ') === b.join(' ') ? cleanBreakdown(out) : null;
  }
  /* ניקוי הפירוק: בלי "מילים" שהן רק סימן פיסוק, ובלי משמעות באנגלית למילות עזר
     ("(untranslated)", "[not translated]") — במקומה הסבר קצר בעברית */
  const FUNC_HE = { will: '(עתיד)', would: '(תנאי / עתיד בעבר)', do: '(פועל עזר)', does: '(פועל עזר)', did: '(פועל עזר — עבר)', to: '(לפני פועל: ל...)',
    a: '-', an: '-', the: 'ה', been: '(זמן מושלם)', have: '(זמן מושלם)', has: '(זמן מושלם)', had: '(זמן מושלם)',
    am: '(be — בעברית לא נאמר)', is: '(be — בעברית לא נאמר)', are: '(be — בעברית לא נאמר)' };
  function cleanBreakdown(w) {
    return w.filter(x => /[A-Za-z0-9]/.test(x[0])).map(([word, m, r]) => {
      const s = String(m || '');
      if (/[֐-׿]/.test(s) || r === 'name' || r === 'num' || (s.match(/[A-Za-z]/g) || []).length <= 3) return [word, m, r];
      const k = word.toLowerCase();
      return [word, FUNC_HE[k] || (r === 'pron' ? '(מובן מהפועל)' : ['part', 'adv', 'phr'].includes(r) ? '(חלק מהפועל)' : '-'), r];
    });
  }

  /* ---------- מה ליצור: נושא, מצב, רמה ודוברים — שונים בכל שיחה ---------- */
  const TOPICS = [
    ['daily', 'how their day went', 'איך עבר היום'], ['daily', 'a busy morning before work or school', 'בוקר עמוס'],
    ['daily', 'doing chores at home', 'עבודות בית'], ['daily', 'a broken phone or computer', 'מכשיר שהתקלקל'],
    ['friends', 'planning a party', 'תכנון מסיבה'], ['friends', 'meeting an old friend by chance', 'פגישה מקרית עם חבר ישן'],
    ['friends', 'choosing a movie to watch together', 'בחירת סרט'], ['friends', 'a misunderstanding between friends', 'אי-הבנה בין חברים'],
    ['family', 'a family dinner', 'ארוחה משפחתית'], ['family', 'a younger brother or sister who needs help', 'לעזור לאח קטן'],
    ['family', 'planning a surprise for a parent', 'הפתעה להורים'], ['family', 'grandparents and their stories', 'סבא וסבתא'],
    ['food', 'ordering food in a restaurant', 'הזמנה במסעדה'], ['food', 'cooking a new recipe together', 'מבשלים מתכון חדש'],
    ['food', 'trying to eat healthier', 'אוכל בריא'], ['food', 'a coffee shop that just opened', 'בית קפה חדש'],
    ['shopping', 'buying new clothes', 'קניית בגדים'], ['shopping', 'returning something that does not work', 'החזרת מוצר'],
    ['shopping', 'buying a present for someone', 'קניית מתנה'], ['shopping', 'comparing prices online', 'השוואת מחירים'],
    ['travel', 'planning a trip abroad', 'תכנון טיול לחו״ל'], ['travel', 'at the airport, a flight is delayed', 'טיסה מתעכבת'],
    ['travel', 'getting lost in a new city', 'הלכנו לאיבוד'], ['travel', 'checking in at a hotel', 'צ׳ק-אין במלון'],
    ['travel', 'a road trip in the north of the country', 'טיול בצפון'], ['travel', 'telling about a trip that just ended', 'סיפור מטיול'],
    ['work', 'a first day at a new job', 'יום ראשון בעבודה'], ['work', 'a job interview', 'ראיון עבודה'],
    ['work', 'a problem with a coworker', 'בעיה עם עמית לעבודה'], ['work', 'asking the boss for a day off', 'לבקש יום חופש'],
    ['study', 'preparing for an important exam', 'לפני מבחן'], ['study', 'choosing what to study at university', 'מה ללמוד'],
    ['study', 'a group project that is not going well', 'עבודה בקבוצה'], ['study', 'learning a new language', 'לומדים שפה'],
    ['health', 'feeling sick and going to the doctor', 'אצל הרופא'], ['health', 'starting to go to the gym', 'מתחילים חדר כושר'],
    ['health', 'not sleeping well', 'שינה'], ['health', 'a small accident and a visit to the clinic', 'תאונה קטנה'],
    ['sport', 'watching a football match', 'משחק כדורגל'], ['sport', 'training for a race', 'מתאמנים לריצה'],
    ['sport', 'trying a new sport', 'ספורט חדש'], ['hobbies', 'learning to play an instrument', 'לומדים לנגן'],
    ['hobbies', 'a favorite series', 'סדרה אהובה'], ['hobbies', 'photography and a new camera', 'צילום'],
    ['hobbies', 'video games', 'משחקי מחשב'], ['hobbies', 'reading a good book', 'ספר טוב'],
    ['tech', 'a new app that everybody uses', 'אפליקציה חדשה'], ['tech', 'social media and its problems', 'רשתות חברתיות'],
    ['tech', 'artificial intelligence in everyday life', 'בינה מלאכותית'], ['tech', 'buying a new laptop', 'מחשב חדש'],
    ['city', 'looking for an apartment to rent', 'מחפשים דירה'], ['city', 'public transport problems', 'תחבורה ציבורית'],
    ['city', 'a new neighbor', 'שכן חדש'], ['city', 'a festival in the city', 'פסטיבל בעיר'],
    ['feelings', 'feeling stressed and how to relax', 'לחץ ורוגע'], ['feelings', 'good news to share', 'חדשות טובות'],
    ['feelings', 'missing someone who moved away', 'געגועים'], ['plans', 'plans after the army or after school', 'תוכניות אחרי הצבא'],
    ['plans', 'plans for the weekend', 'תוכניות לסופ״ש'], ['plans', 'saving money for something big', 'חוסכים כסף'],
    ['plans', 'a dream for the future', 'חלום לעתיד'], ['culture', 'a concert they went to', 'הופעה'],
    ['culture', 'holidays and traditions', 'חגים ומסורות'], ['culture', 'a museum visit', 'ביקור במוזיאון'],
    ['nature', 'a camping trip', 'קמפינג'], ['nature', 'the weather this week', 'מזג האוויר'],
    ['nature', 'a day at the beach', 'יום בים'], ['nature', 'adopting a pet', 'מאמצים חיית מחמד'],
  ];
  const TWISTS = [
    'one of them has a small problem and the other helps', 'they disagree a little and then find a solution',
    'one of them has surprising news', 'they make a concrete plan together', 'one asks the other for advice',
    'they remember something funny from the past', 'something unexpected happens in the middle', 'one of them is a bit nervous about it',
    'one of them tells a short story about something that happened', 'they compare two options and choose one',
  ];
  const RELATIONS = ['two friends', 'two coworkers', 'a brother and a sister', 'two neighbors', 'two classmates', 'a couple', 'two people who just met', 'a customer and a worker', 'two old friends', 'roommates'];
  const NAMES_F = ['Emma', 'Noa', 'Maya', 'Sarah', 'Lily', 'Olivia', 'Mia', 'Rachel', 'Anna', 'Sophie', 'Grace', 'Chloe', 'Tamar', 'Julia', 'Hannah', 'Zoe', 'Ella', 'Amy'];
  const NAMES_M = ['Jack', 'Dan', 'Tom', 'Ben', 'Noah', 'David', 'Sam', 'Leo', 'Adam', 'Ryan', 'Max', 'Itay', 'Ethan', 'Lucas', 'Oliver', 'Mark', 'Alex', 'Josh'];
  const LEVEL_TEXT = {
    1: 'A1 (beginner): only very common words, short simple sentences, mostly present tense — but natural and alive.',
    2: 'A2 (elementary): simple everyday words, short sentences, simple past and future, common phrases.',
    3: 'B1 (intermediate): clear natural English, some longer sentences, common phrasal verbs and expressions.',
    4: 'B2 (upper-intermediate): natural conversational English with idioms, phrasal verbs and varied grammar.',
    5: 'C1 (advanced): rich, fully natural English with idioms, nuance and humor.',
  };
  const WORDS = { 1: 280, 2: 330, 3: 380, 4: 420, 5: 450 };
  function spec(n) {
    const t = TOPICS[(n * 7) % TOPICS.length];
    const level = ((n - 1) % 5) + 1;
    const g1 = n % 2 ? 'f' : 'm', g2 = (n >> 1) % 2 ? 'm' : 'f';
    const nm = (g, k) => (g === 'f' ? NAMES_F : NAMES_M)[(n * k) % 18];
    const a = { name: nm(g1, 3), g: g1 };
    let b = { name: nm(g2, 5), g: g2 };
    if (b.name === a.name) b = { name: (g2 === 'f' ? NAMES_F : NAMES_M)[(n * 5 + 1) % 18], g: g2 };
    return { n, level, topic: t[0], topicEn: t[1], topicHe: t[2], twist: TWISTS[(n * 3) % TWISTS.length], relation: RELATIONS[(n * 11) % RELATIONS.length], speakers: [a, b], words: WORDS[level] };
  }
  const ROLE_HELP = 'n=noun, v=verb, be=the verb be (am/is/are/was/were), aux=helper or modal verb (do/does/did/can/will/should...), adj=adjective, adv=adverb, pron=pronoun, prep=preposition, det=determiner/article/possessive (the, a, my, this), conj=conjunction, int=interjection/greeting, num=number, q=question word, neg=negation, part=particle (to before a verb), phr=fixed phrase or idiom, name=proper name';
  function prompt(sp) {
    const [a, b] = sp.speakers, g = x => x.g === 'f' ? 'a woman' : 'a man';
    // ההנחיה המפורשת הזו נוספה אחרי שבדיקת מדגם מצאה פנייה במין הלא נכון ("אתה" לאישה)
    const you = x => x.g === 'f' ? 'feminine: את, את יודעת, תגידי, בואי' : 'masculine: אתה, אתה יודע, תגיד, בוא';
    const me = x => x.g === 'f' ? 'feminine: אני יודעת, אני חושבת' : 'masculine: אני יודע, אני חושב';
    return `Write a natural, realistic spoken English conversation for Israeli learners of English (native language Hebrew).
Speakers: A = ${a.name} (${g(a)}) and B = ${b.name} (${g(b)}) — ${sp.relation}.
Hebrew gender (very important — check every line):
- When ${a.name} speaks TO ${b.name}, "you" is ${you(b)}. When ${b.name} speaks TO ${a.name}, "you" is ${you(a)}.
- ${a.name} talks about herself/himself as ${me(a)}. ${b.name} talks about herself/himself as ${me(b)}.
- "They/them" about a group is plural (הם, להם, שלהם), not לו.
Start the conversation from the very beginning (an opening line or greeting) and give it a natural ending.
Topic: ${sp.topicEn}. In this conversation ${sp.twist}.
English level: ${LEVEL_TEXT[sp.level]}
Length: ${Math.round(sp.words / 9)} to ${Math.round(sp.words / 8)} lines, AT LEAST ${sp.words} words in total (about 3 minutes when spoken). Each line 1 to 3 sentences.
Make it sound like real speech: reactions, follow-up questions, small jokes, natural phrases (well, actually, you know, I mean, by the way). Keep it logical, specific and realistic. No profanity.

For every line give:
- "en": the English line.
- "he": a free, natural Hebrew translation, the way an Israeli would say it (correct Hebrew, matching each speaker's gender).
- "w": a word-by-word breakdown of the English line, as one string: chunks separated by "; ", each chunk "words~Hebrew meaning in this context~role".
  Cover EVERY word of the line, in order, with nothing left out (punctuation does not matter). Fixed phrases and idioms may be one chunk (for example "a lot of~הרבה~phr" or "Nice to meet you~נעים להכיר~phr").
  For inflected verbs show the base form, e.g. "went~הלכתי (go בעבר)~v". For am/is/are, which usually have no Hebrew word, write the meaning like "is~(be — בעברית לא נאמר)~be".
  Roles: ${ROLE_HELP}.

Also give "title" (max 6 words) and "title_he".`;
  }
  const SCHEMA = {
    type: 'OBJECT',
    properties: {
      title: { type: 'STRING' }, title_he: { type: 'STRING' },
      lines: { type: 'ARRAY', items: { type: 'OBJECT', properties: { s: { type: 'STRING', enum: ['A', 'B'] }, en: { type: 'STRING' }, he: { type: 'STRING' }, w: { type: 'STRING' } }, required: ['s', 'en', 'he', 'w'] } },
    },
    required: ['title', 'title_he', 'lines'],
  };
  const CJK = /[Ѐ-ӿ؀-ۿ　-鿿가-힯＀-￯]/;

  /* ---------- Gemini ---------- */
  /* במכסה החינמית יש ~20 בקשות ביום לכל מודל בנפרד — לכן עוברים בין כמה מודלים.
     קודם המודלים המלאים (איכות טובה יותר), ורק כשכולם נגמרו — המודלים הקלים (lite). */
  const MODELS_FULL = ['gemini-3.6-flash', 'gemini-3.7-flash', 'gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3-flash-preview', 'gemini-flash-latest'];
  const MODELS_LITE = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest'];
  const exhausted = new Map();            // מודל → עד מתי המכסה שלו נגמרה
  /** המכסה מתחדשת בחצות שעון קליפורניה */
  function nextReset() {
    const now = new Date();
    const pt = new Date(now.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
    const msToMidnight = ((24 - pt.getHours()) * 60 - pt.getMinutes()) * 60000;
    return now.getTime() + msToMidnight + 5 * 60000;
  }
  function config() { return readJSON(CONFIG, {}); }
  function models() {
    const m = config().gemini_model, now = Date.now();
    return [...new Set([m, ...MODELS_FULL, ...MODELS_LITE].filter(x => x && /flash/.test(x)))].filter(x => !(exhausted.get(x) > now));
  }
  function earliestReset() { return Math.min(...[...exhausted.values()], nextReset()); }
  /** בקשה אחת. מחזיר את הטקסט, או זורק שגיאה עם code: busy / quota / auth / net / bad */
  function gemini(model, text, schema, { thinking = 'low', temperature = 0.9, timeout = 150000 } = {}) {
    const key = config().gemini_api_key;
    if (!key) return Promise.reject(Object.assign(new Error('אין מפתח Gemini בהגדרות העוזר'), { code: 'auth' }));
    const body = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text }] }],
      generationConfig: { responseMimeType: 'application/json', ...(schema ? { responseSchema: schema } : {}), temperature,
        ...(model.startsWith('gemini-3') ? { thinkingConfig: { thinkingLevel: thinking } } : {}) },
    });
    return new Promise((resolve0, reject0) => {
      // כל בקשה חייבת להסתיים: אם החיבור נקטע באמצע התשובה (האינטרנט נפל לרגע),
      // Node לא תמיד מדווח על שגיאה — והיוצר היה מחכה לנצח בלי הודעה.
      let settled = false;
      const done = f => v => { if (settled) return; settled = true; clearTimeout(hard); f(v); };
      const resolve = done(resolve0), reject = done(reject0);
      const hard = setTimeout(() => { req.destroy(); reject(Object.assign(new Error('timeout'), { code: 'net' })); }, timeout + 15000);
      const req = https.request({ host: 'generativelanguage.googleapis.com', path: `/v1beta/models/${model}:generateContent`, method: 'POST', agent, timeout,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key, 'Content-Length': Buffer.byteLength(body) } }, res => {
        let b = ''; res.setEncoding('utf8'); res.on('data', d => { b += d; });
        const cut = () => reject(Object.assign(new Error('החיבור נקטע באמצע'), { code: 'net' }));
        res.on('aborted', cut); res.on('error', cut);
        res.on('close', () => { if (!res.complete) cut(); });
        res.on('end', () => {
          let j = null; try { j = JSON.parse(b); } catch (e) { /* ignore */ }
          if (res.statusCode === 418 || /netfree/i.test(b)) return reject(Object.assign(new Error('נחסם על ידי נטפרי'), { code: 'net' }));
          if (res.statusCode === 429) return reject(Object.assign(new Error((j && j.error && j.error.message) || 'quota'), { code: 'quota' }));
          if (res.statusCode === 503 || res.statusCode === 500) return reject(Object.assign(new Error('busy'), { code: 'busy' }));
          if (res.statusCode === 401 || res.statusCode === 403) return reject(Object.assign(new Error('המפתח נדחה'), { code: 'auth' }));
          if (!j || j.error) return reject(Object.assign(new Error((j && j.error && j.error.message) || 'HTTP ' + res.statusCode), { code: 'bad' }));
          try { resolve(j.candidates[0].content.parts.map(p => p.text || '').join('')); }
          catch (e) { reject(Object.assign(new Error('תשובה ריקה'), { code: 'bad' })); }
        });
      });
      req.on('timeout', () => req.destroy(Object.assign(new Error('timeout'), { code: 'net' })));
      req.on('error', e => reject(Object.assign(e, { code: e.code === 'net' ? 'net' : 'net' })));
      req.end(body);
    });
  }
  /** מנסה את המודלים לפי הסדר: מודל עמוס / שהמכסה שלו נגמרה / שלא קיים → הבא בתור */
  async function geminiAny(text, schema, opts) {
    let last = Object.assign(new Error('quota'), { code: 'quota' });
    for (const m of models()) {
      try { return { text: await gemini(m, text, schema, opts), model: m }; }
      catch (e) {
        last = e;
        if (e.code === 'quota') { exhausted.set(m, nextReset()); last = e; continue; }
        if (e.code === 'bad' && /not found|no longer available|not supported/i.test(e.message)) { exhausted.set(m, Date.now() + 7 * 86400000); continue; }
        // מודל עמוס / שלא עונה — לא מנסים אותו שוב ב-20 הדקות הקרובות (אחרת כל בקשה מחכה לו)
        if (e.code === 'busy' || (e.code === 'net' && /timeout/i.test(e.message))) { exhausted.set(m, Date.now() + 20 * 60000); continue; }
        if (e.code === 'bad') continue;
        throw e;
      }
    }
    if (!models().length) throw Object.assign(new Error('quota'), { code: 'quota' });
    throw last;
  }

  /* ---------- היוצר ---------- */
  const G = { running: false, made: 0, err: '', avgMs: 0, waitUntil: 0, waitWhy: '', workers: 0, taken: new Set(), dayCount: 0, day: '' };
  const today = () => new Date().toISOString().slice(0, 10);
  function nextN() {
    const used = new Set(genIndex().map(x => +x.id.slice(1)));
    for (const n of G.taken) used.add(n);
    let n = 1; while (used.has(n)) n++;
    return n;
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function makeOne(n) {
    const sp = spec(n), t0 = Date.now();
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await geminiAny(prompt(sp), SCHEMA, { temperature: 0.9 + attempt * 0.05 });
      let j = null; try { j = JSON.parse(r.text); } catch (e) { /* invalid JSON */ }
      if (!j || !Array.isArray(j.lines)) continue;
      const lines = j.lines.filter(l => l && /[A-Za-z]/.test(l.en || '') && /[֐-׿]/.test(l.he || '') && !CJK.test(l.en + l.he))
        .map(l => { const w = parseBreakdown(l.en, l.w); return w ? { s: l.s === 'B' ? 1 : 0, en: l.en.trim(), he: l.he.trim(), w } : { s: l.s === 'B' ? 1 : 0, en: l.en.trim(), he: l.he.trim() }; });
      const words = lines.reduce((a, l) => a + (l.en.match(/[A-Za-z']+/g) || []).length, 0);
      if (lines.length < 12 || words < sp.words * 0.6) continue;
      const id = 'g' + String(n).padStart(4, '0');
      const conv = { id, title: String(j.title || sp.topicEn).slice(0, 80), titleHe: String(j.title_he || sp.topicHe).slice(0, 80), level: sp.level,
        topic: sp.topic, topicHe: sp.topicHe, speakers: sp.speakers, lines, words, src: 'gemini', model: r.model, at: Date.now() };
      writeJSON(path.join(GEN, id + '.json'), conv);
      addToIndex(meta(conv));
      const ms = Date.now() - t0; G.avgMs = G.avgMs ? G.avgMs * 0.8 + ms * 0.2 : ms;
      return true;
    }
    return false;
  }
  /* שבת: לא יוצרים משיום שישי ב-15:00 עד מוצאי שבת ב-20:00 (שעון המחשב).
     זמנים שמרניים, שמכסים גם שעון קיץ וגם שעון חורף. */
  function shabbatUntil(now = new Date()) {
    const d = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
    if ((d === 5 && h >= 15) || (d === 6 && h < 20)) {
      const end = new Date(now); end.setDate(now.getDate() + (d === 5 ? 1 : 0)); end.setHours(20, 0, 0, 0);
      return end.getTime();
    }
    return 0;
  }
  async function worker() {
    G.workers++;
    try {
      while (G.running) {
        if (genIndex().filter(x => !x.skip).length >= TARGET) { G.running = false; saveState(); break; }
        const sh = shabbatUntil();
        if (sh) { G.waitUntil = sh; G.waitWhy = 'shabbat'; G.err = 'שבת שלום — היצירה ממשיכה במוצאי שבת ב-20:00'; await sleep(Math.min(10 * 60000, sh - Date.now())); continue; }
        if (G.waitWhy === 'shabbat') { G.waitWhy = ''; G.err = ''; G.waitUntil = 0; }
        if (Date.now() < G.waitUntil) { await sleep(Math.min(30000, G.waitUntil - Date.now())); continue; }
        const n = nextN(); G.taken.add(n);
        try {
          const ok = await makeOne(n);
          if (ok) { G.made++; G.err = ''; G.waitWhy = ''; if (G.day !== today()) { G.day = today(); G.dayCount = 0; } G.dayCount++; }
          else { addToIndex({ id: 'g' + String(n).padStart(4, '0'), skip: true }); }
        } catch (e) {
          if (e.code === 'quota') {
            // כל המודלים מיצו את המכסה של היום — מחכים עד שהיא מתחדשת
            G.waitUntil = models().length ? Date.now() + 10 * 60000 : earliestReset(); G.waitWhy = 'quota';
            G.err = `המכסה היומית של Gemini נגמרה בכל המודלים — ממשיך לבד ב-${new Date(G.waitUntil).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`;
          }
          else if (e.code === 'busy') { G.waitUntil = Date.now() + 5 * 60000; G.waitWhy = 'busy'; G.err = 'השרתים של Google עמוסים — מנסה שוב בעוד 5 דקות'; }
          else if (e.code === 'auth') { G.err = 'מפתח Gemini לא תקין — היצירה נעצרה'; G.running = false; saveState(); }
          else { G.waitUntil = Date.now() + 2 * 60000; G.waitWhy = 'net'; G.err = 'בעיית אינטרנט (' + e.message + ') — מנסה שוב בעוד 2 דקות'; }
        } finally { G.taken.delete(n); }
      }
    } finally { G.workers--; if (!G.workers) { clearInterval(G.ka); G.ka = null; } }
  }
  function saveState() { writeJSON(STATE, { running: G.running }); }
  function start() {
    if (!config().gemini_api_key) { G.err = 'לא נמצא מפתח Gemini בהגדרות העוזר'; return status(); }
    if (G.running) return status();
    G.running = true; G.err = ''; G.waitUntil = 0; saveState();
    // בזמן היצירה השרת לא נסגר מעצמו, גם אם החלון סגור
    if (!G.ka) G.ka = setInterval(keepAlive, 10000);
    for (let i = G.workers; i < PARALLEL; i++) worker();
    return status();
  }
  function stop() { G.running = false; saveState(); return status(); }
  function status() {
    const done = genIndex().filter(x => !x.skip).length;
    return { running: G.running, done, target: TARGET, made: G.made, today: G.day === today() ? G.dayCount : 0, avgMs: Math.round(G.avgMs),
      waiting: G.running && Date.now() < G.waitUntil ? G.waitWhy : '', err: G.err, hasKey: !!config().gemini_api_key };
  }
  // ממשיכים אם היצירה רצה לפני שהשרת נסגר / המחשב הופעל מחדש
  if (readJSON(STATE, {}).running) setTimeout(start, 3000);

  /* ---------- פירוק / הסבר לפי דרישה (לשורות בלי פירוק) ---------- */
  async function breakdown(id, lineIdx) {
    if (shabbatUntil()) throw new Error('shabbat');
    const c = get(id); if (!c || !c.lines[lineIdx]) throw new Error('not found');
    const l = c.lines[lineIdx];
    if (l.w) return l.w;
    const r = await geminiAny(`Give a word-by-word breakdown of this English sentence for an Israeli learner (Hebrew).
Sentence: "${l.en}"
Hebrew translation of the whole sentence: "${l.he}"
Return one string: chunks separated by "; ", each chunk "words~Hebrew meaning in this context~role". Cover EVERY word in order. Fixed phrases may be one chunk. For inflected verbs show the base form, e.g. "went~הלכתי (go בעבר)~v". Roles: ${ROLE_HELP}.`,
      { type: 'OBJECT', properties: { w: { type: 'STRING' } }, required: ['w'] }, { temperature: 0.2, timeout: 60000 });
    const w = parseBreakdown(l.en, JSON.parse(r.text).w);
    if (!w) throw new Error('breakdown mismatch');
    if (/^g\d+$/.test(id)) { l.w = w; writeJSON(path.join(GEN, id + '.json'), c); }
    return w;
  }
  async function explain(word, sentence) {
    if (shabbatUntil()) throw new Error('shabbat');
    const r = await geminiAny(`An Israeli learner of English asks about the word or phrase "${word}" in this sentence: "${sentence}".
In simple Hebrew (2–4 short sentences): what it means here, what its role is in the sentence, and one more short English example with its Hebrew translation.`,
      { type: 'OBJECT', properties: { he: { type: 'STRING' } }, required: ['he'] }, { temperature: 0.3, timeout: 60000 });
    return JSON.parse(r.text).he;
  }

  return { list, get, start, stop, status, breakdown, explain, userActivity() { /* Gemini לא משתמש במעבד — אין צורך לפנות לו מקום */ } };
};
