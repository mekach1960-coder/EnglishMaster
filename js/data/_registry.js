'use strict';
/* מאגר המילים — כל קובץ words-XX.js קורא ל-W(level, category, rows)
   שורה: [word, pos, hebrew, exampleEn, exampleHe]
   pos: n=שם עצם v=פועל adj=שם תואר adv=תואר הפועל prep=מילת יחס pron=כינוי conj=קישור det=קביעה num=מספר interj=קריאה phr=ביטוי modal=פועל עזר */
window.WORD_DATA = window.WORD_DATA || [];
function W(level, cat, rows) {
  for (const r of rows) window.WORD_DATA.push([r[0], r[1], r[2], r[3] || '', r[4] || '', level, cat]);
}
