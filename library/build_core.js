/* בונה את library/core.json מהקבצים library/src/*.txt ובודק אותם.
   הפעלה:  node library/build_core.js

   מבנה קובץ מקור:
     === c001 | 1 | daily | Meeting a new neighbor | שכנה חדשה | שכן חדש
     @ Tom m | Lisa f
     A: Hi! Are you new here? || היי! את חדשה פה? || Hi; Are~האם (את)~be; you; new~חדשה~adj; here
   שורת כותרת: מזהה | רמה 1–5 | נושא | כותרת | כותרת בעברית | נושא בעברית
   כל שורת דיבור: דובר: אנגלית || תרגום חופשי || פירוק
   פירוק: קטעים מופרדים ב-";". קטע = מילים~משמעות בהקשר~תפקיד.
          קטע של מילה בלבד (בלי ~) נלקח מהטבלה FUNC (מילים קבועות וחד-משמעיות). */
'use strict';
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'src');
const ROLES = ['n', 'v', 'be', 'aux', 'adj', 'adv', 'pron', 'prep', 'det', 'conj', 'int', 'num', 'q', 'neg', 'part', 'phr', 'name'];
const FUNC = {
  i: ['אני', 'pron'], you: ['אתה / את / אתם', 'pron'], he: ['הוא', 'pron'], she: ['היא', 'pron'], we: ['אנחנו', 'pron'], they: ['הם', 'pron'],
  me: ['אותי / לי', 'pron'], him: ['אותו / לו', 'pron'], us: ['אותנו / לנו', 'pron'], them: ['אותם / להם', 'pron'],
  my: ['שלי', 'det'], your: ['שלך', 'det'], his: ['שלו', 'det'], our: ['שלנו', 'det'], their: ['שלהם', 'det'], its: ['שלו / שלה (של דבר)', 'det'],
  the: ['ה- (הידיעה)', 'det'], a: ['(אחד, לא מתורגם)', 'det'], an: ['(אחד — לפני תנועה)', 'det'],
  and: ['ו-', 'conj'], but: ['אבל', 'conj'], or: ['או', 'conj'], because: ['כי', 'conj'], if: ['אם', 'conj'],
  am: ['(אני) — be בהווה', 'be'], is: ['(הוא/היא/זה) — be בהווה', 'be'], are: ['(אתה/אנחנו/הם) — be בהווה', 'be'],
  was: ['היה / הייתה — be בעבר', 'be'], were: ['היו / היית — be בעבר', 'be'],
  not: ['לא', 'neg'], very: ['מאוד', 'adv'], really: ['באמת / ממש', 'adv'], also: ['גם', 'adv'], now: ['עכשיו', 'adv'],
  today: ['היום', 'adv'], tomorrow: ['מחר', 'adv'], yesterday: ['אתמול', 'adv'], always: ['תמיד', 'adv'], never: ['אף פעם', 'adv'],
  this: ['זה / הזה', 'det'], these: ['אלה / האלה', 'det'], those: ['ההם', 'det'],
  in: ['ב- / בתוך', 'prep'], on: ['על / ב-', 'prep'], at: ['ב- / אצל', 'prep'], with: ['עם', 'prep'], for: ['בשביל / ל-', 'prep'],
  from: ['מ-', 'prep'], of: ['של', 'prep'], about: ['על / בערך', 'prep'], into: ['לתוך', 'prep'], after: ['אחרי', 'prep'], before: ['לפני', 'prep'],
  yes: ['כן', 'int'], okay: ['בסדר', 'int'], ok: ['בסדר', 'int'], oh: ['אה / או', 'int'], hi: ['היי', 'int'], hello: ['שלום', 'int'], hey: ['היי', 'int'],
  thanks: ['תודה', 'int'], please: ['בבקשה', 'int'], wow: ['וואו', 'int'], well: ['טוב... / ובכן', 'int'], sorry: ['סליחה / מצטער', 'int'],
  what: ['מה', 'q'], where: ['איפה / לאן', 'q'], why: ['למה', 'q'], how: ['איך', 'q'], who: ['מי', 'q'],
  "i'm": ['אני (I am)', 'pron'], "you're": ['אתה / את (you are)', 'pron'], "he's": ['הוא (he is)', 'pron'], "she's": ['היא (she is)', 'pron'],
  "it's": ['זה (it is)', 'pron'], "that's": ['זה (that is)', 'pron'], "we're": ['אנחנו (we are)', 'pron'], "they're": ['הם (they are)', 'pron'],
  "i'll": ['אני (I will — עתיד)', 'pron'], "you'll": ['אתה (you will — עתיד)', 'pron'], "we'll": ['אנחנו (we will — עתיד)', 'pron'],
  "i've": ['אני (I have)', 'pron'], "i'd": ['אני (I would)', 'pron'], "let's": ['בוא / בואו נ... (let us)', 'phr'],
  "don't": ['לא (do not)', 'neg'], "doesn't": ['לא (does not)', 'neg'], "didn't": ['לא (did not — עבר)', 'neg'], "can't": ['לא יכול (cannot)', 'neg'],
  "won't": ['לא (will not — עתיד)', 'neg'], "isn't": ['לא (is not)', 'neg'], "aren't": ['לא (are not)', 'neg'], "wasn't": ['לא היה (was not)', 'neg'],
  "haven't": ['לא (have not)', 'neg'], "couldn't": ['לא יכולתי (could not)', 'neg'], "there's": ['יש (there is)', 'phr'], "what's": ['מה (what is)', 'q'],
};
const core = s => s.replace(/[’‘`]/g, "'").replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9'%]+$/g, '').replace(/^'+|'+$/g, '');
const toks = s => s.replace(/[—–]/g, ' ').split(/\s+/).map(core).filter(Boolean).map(t => t.toLowerCase());

const out = [], errors = [];
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.txt')).sort();
for (const f of files) {
  const lines = fs.readFileSync(path.join(DIR, f), 'utf8').split(/\r?\n/);
  let cur = null;
  lines.forEach((raw, i) => {
    const line = raw.trim(), where = `${f}:${i + 1}`;
    if (!line || line.startsWith('//')) return;
    if (line.startsWith('===')) {
      const [id, level, topic, title, titleHe, topicHe] = line.slice(3).split('|').map(s => s.trim());
      cur = { id, title, titleHe, level: +level, topic, topicHe, speakers: [], lines: [], words: 0, src: 'core' };
      out.push(cur); return;
    }
    if (!cur) { errors.push(`${where}: text before header`); return; }
    if (line.startsWith('@')) {
      cur.speakers = line.slice(1).split('|').map(s => { const [name, g] = s.trim().split(/\s+/); return { name, g: g === 'f' ? 'f' : 'm' }; });
      return;
    }
    const m = line.match(/^([AB]):\s*(.+?)\s*\|\|\s*(.+?)\s*\|\|\s*(.+)$/);
    if (!m) { errors.push(`${where}: bad line`); return; }
    const [, sp, en, he, bd] = m;
    const w = [];
    for (const chunk of bd.split(';').map(s => s.trim()).filter(Boolean)) {
      const parts = chunk.split('~').map(s => s.trim());
      if (parts.length === 1) {
        const k = core(parts[0]).toLowerCase(), d = FUNC[k];
        if (!d) { errors.push(`${where}: no default for "${parts[0]}" (${cur.id})`); w.push([parts[0], '?', 'n']); continue; }
        w.push([parts[0], d[0], d[1]]);
      } else {
        if (parts.length !== 3 || !ROLES.includes(parts[2])) { errors.push(`${where}: bad chunk "${chunk}" (${cur.id})`); }
        w.push([parts[0], parts[1] || '', parts[2] || 'n']);
      }
    }
    // המילים בפירוק חייבות להיות בדיוק המילים של המשפט, באותו סדר
    const a = toks(en), b = w.flatMap(x => toks(x[0]));
    if (a.join(' ') !== b.join(' ')) {
      let k = 0; while (k < a.length && a[k] === b[k]) k++;
      errors.push(`${where}: breakdown mismatch in ${cur.id} at word ${k + 1}: sentence "${a.slice(k, k + 4).join(' ')}" vs breakdown "${b.slice(k, k + 4).join(' ')}"`);
    }
    if (!/[֐-׿]/.test(he)) errors.push(`${where}: Hebrew translation missing`);
    cur.lines.push({ s: sp === 'B' ? 1 : 0, en, he, w });
    cur.words += a.length;
  });
}
const ids = new Set();
for (const c of out) {
  if (ids.has(c.id)) errors.push(`duplicate id ${c.id}`); ids.add(c.id);
  if (c.speakers.length !== 2) errors.push(`${c.id}: speakers missing`);
  if (!(c.level >= 1 && c.level <= 5)) errors.push(`${c.id}: bad level`);
}
fs.writeFileSync(path.join(__dirname, 'core.json'), JSON.stringify(out));
const byLevel = {}; out.forEach(c => { byLevel[c.level] = (byLevel[c.level] || 0) + 1; });
console.log(`conversations: ${out.length} | by level: ${JSON.stringify(byLevel)} | words: ${out.reduce((s, c) => s + c.words, 0)} (avg ${Math.round(out.reduce((s, c) => s + c.words, 0) / Math.max(1, out.length))})`);
out.forEach(c => console.log(`  ${c.id} L${c.level} ${c.words}w ${c.lines.length} lines  ${c.title}`));
if (errors.length) { console.log(`\n${errors.length} problems:`); errors.slice(0, 60).forEach(e => console.log('  ' + e)); process.exitCode = 1; }
else console.log('\nOK — no problems');
