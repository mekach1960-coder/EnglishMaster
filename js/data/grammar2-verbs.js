'use strict';
/* פעלים חריגים — מחולקים לפי תבנית, כי קל יותר לזכור קבוצה שמתנהגת אותו דבר
   מאשר רשימה לפי א"ב. כל פועל: [בסיס, עבר, V3, עברית]. צורה חלופית אחרי "/" (got/gotten). */
window.G2_VERBS = [
  { id: 'aaa', name: 'שלושתן זהות', pat: 'A · A · A', rule: 'הכי קל: אותה מילה בכל הזמנים. cut – cut – cut.', verbs: [
    ['cut', 'cut', 'cut', 'לחתוך'], ['put', 'put', 'put', 'לשים'], ['let', 'let', 'let', 'להרשות'], ['hit', 'hit', 'hit', 'להכות / לפגוע'],
    ['set', 'set', 'set', 'לקבוע / להציב'], ['shut', 'shut', 'shut', 'לסגור'], ['cost', 'cost', 'cost', 'לעלות (מחיר)'], ['hurt', 'hurt', 'hurt', 'לכאוב / לפגוע'],
    ['quit', 'quit', 'quit', 'להפסיק / לעזוב'], ['spread', 'spread', 'spread', 'להפיץ / למרוח'], ['bet', 'bet', 'bet', 'להמר'], ['fit', 'fit', 'fit', 'להתאים (במידה)'],
    ['read', 'read', 'read', 'לקרוא (בעבר נהגה "רֶד")'], ['burst', 'burst', 'burst', 'להתפוצץ'], ['cast', 'cast', 'cast', 'להטיל / ללהק'],
  ] },
  { id: 'ought', name: 'נגמרות ב-ought / aught', pat: 'A · B · B', rule: 'עבר ו-V3 זהים ונשמעים "אוֹט": bought, thought, taught.', verbs: [
    ['buy', 'bought', 'bought', 'לקנות'], ['bring', 'brought', 'brought', 'להביא'], ['think', 'thought', 'thought', 'לחשוב'], ['fight', 'fought', 'fought', 'להילחם / לריב'],
    ['catch', 'caught', 'caught', 'לתפוס'], ['teach', 'taught', 'taught', 'ללמד'], ['seek', 'sought', 'sought', 'לחפש (רשמי)'],
  ] },
  { id: 't', name: 'מקבלות t בסוף', pat: 'A · B · B', rule: 'עבר ו-V3 זהים ונגמרים ב-t: sleep → slept, send → sent.', verbs: [
    ['sleep', 'slept', 'slept', 'לישון'], ['keep', 'kept', 'kept', 'לשמור / להמשיך'], ['feel', 'felt', 'felt', 'להרגיש'], ['meet', 'met', 'met', 'לפגוש'],
    ['leave', 'left', 'left', 'לעזוב / לצאת'], ['lose', 'lost', 'lost', 'לאבד / להפסיד'], ['mean', 'meant', 'meant', 'להתכוון'], ['deal', 'dealt', 'dealt', 'להתמודד / לחלק'],
    ['sweep', 'swept', 'swept', 'לטאטא'], ['send', 'sent', 'sent', 'לשלוח'], ['spend', 'spent', 'spent', 'לבלות / להוציא (כסף)'], ['build', 'built', 'built', 'לבנות'],
    ['lend', 'lent', 'lent', 'להשאיל'], ['bend', 'bent', 'bent', 'לכופף'], ['learn', 'learned/learnt', 'learned/learnt', 'ללמוד'],
  ] },
  { id: 'abb', name: 'עבר ו-V3 זהים', pat: 'A · B · B', rule: 'הקבוצה הגדולה: לומדים צורה אחת חדשה ומשתמשים בה פעמיים. make – made – made.', verbs: [
    ['have', 'had', 'had', 'שיש ל... / לאכול'], ['make', 'made', 'made', 'לעשות / להכין'], ['say', 'said', 'said', 'להגיד'], ['pay', 'paid', 'paid', 'לשלם'],
    ['lay', 'laid', 'laid', 'להניח'], ['sell', 'sold', 'sold', 'למכור'], ['tell', 'told', 'told', 'לספר / להגיד ל...'], ['find', 'found', 'found', 'למצוא'],
    ['stand', 'stood', 'stood', 'לעמוד'], ['understand', 'understood', 'understood', 'להבין'], ['hold', 'held', 'held', 'להחזיק'], ['sit', 'sat', 'sat', 'לשבת'],
    ['win', 'won', 'won', 'לנצח / לזכות'], ['get', 'got', 'got/gotten', 'לקבל / להשיג'], ['hear', 'heard', 'heard', 'לשמוע'], ['light', 'lit', 'lit', 'להדליק'],
    ['lead', 'led', 'led', 'להוביל'], ['feed', 'fed', 'fed', 'להאכיל'], ['shoot', 'shot', 'shot', 'לירות / לצלם'], ['hang', 'hung', 'hung', 'לתלות'],
    ['stick', 'stuck', 'stuck', 'להדביק / להיתקע'], ['dig', 'dug', 'dug', 'לחפור'],
  ] },
  { id: 'aba', name: 'V3 חוזר לבסיס', pat: 'A · B · A', rule: 'רק שלושה, וכדאי לזכור: come – came – come.', verbs: [
    ['come', 'came', 'come', 'לבוא'], ['become', 'became', 'become', 'להפוך ל...'], ['run', 'ran', 'run', 'לרוץ'],
  ] },
  { id: 'iau', name: 'i → a → u', pat: 'A · B · C', rule: 'אותה מנגינה: i בהווה, a בעבר, u ב-V3. sing – sang – sung.', verbs: [
    ['begin', 'began', 'begun', 'להתחיל'], ['drink', 'drank', 'drunk', 'לשתות'], ['sing', 'sang', 'sung', 'לשיר'], ['swim', 'swam', 'swum', 'לשחות'],
    ['ring', 'rang', 'rung', 'לצלצל'], ['sink', 'sank', 'sunk', 'לשקוע'],
  ] },
  { id: 'en', name: 'V3 נגמר ב-en', pat: 'A · B · C', rule: 'ה-V3 מקבל n / en בסוף: take – took – taken, write – wrote – written.', verbs: [
    ['take', 'took', 'taken', 'לקחת'], ['give', 'gave', 'given', 'לתת'], ['forgive', 'forgave', 'forgiven', 'לסלוח'], ['eat', 'ate', 'eaten', 'לאכול'],
    ['fall', 'fell', 'fallen', 'ליפול'], ['forget', 'forgot', 'forgotten', 'לשכוח'], ['see', 'saw', 'seen', 'לראות'], ['write', 'wrote', 'written', 'לכתוב'],
    ['ride', 'rode', 'ridden', 'לרכוב'], ['drive', 'drove', 'driven', 'לנהוג'], ['rise', 'rose', 'risen', 'לעלות / לזרוח'], ['hide', 'hid', 'hidden', 'להסתתר / להחביא'],
    ['bite', 'bit', 'bitten', 'לנשוך'], ['choose', 'chose', 'chosen', 'לבחור'], ['speak', 'spoke', 'spoken', 'לדבר'], ['break', 'broke', 'broken', 'לשבור'],
    ['steal', 'stole', 'stolen', 'לגנוב'], ['wake', 'woke', 'woken', 'להתעורר / להעיר'], ['freeze', 'froze', 'frozen', 'לקפוא'], ['shake', 'shook', 'shaken', 'לנער / לרעוד'],
    ['beat', 'beat', 'beaten', 'לנצח / להכות'],
  ] },
  { id: 'own', name: 'ew → own', pat: 'A · B · C', rule: 'עבר ב-ew, ו-V3 ב-own / awn / orn: know – knew – known.', verbs: [
    ['know', 'knew', 'known', 'לדעת / להכיר'], ['grow', 'grew', 'grown', 'לגדול / לגדל'], ['throw', 'threw', 'thrown', 'לזרוק'], ['blow', 'blew', 'blown', 'לנשוף'],
    ['fly', 'flew', 'flown', 'לעוף / לטוס'], ['draw', 'drew', 'drawn', 'לצייר'], ['show', 'showed', 'shown', 'להראות'], ['wear', 'wore', 'worn', 'ללבוש'],
    ['tear', 'tore', 'torn', 'לקרוע'],
  ] },
  { id: 'top', name: 'המיוחדים במיוחד', pat: '?!', rule: 'שלושת הפעלים הכי נפוצים — ואין להם שום תבנית. פשוט זוכרים.', verbs: [
    ['be', 'was/were', 'been', 'להיות'], ['go', 'went', 'gone', 'ללכת / לנסוע'], ['do', 'did', 'done', 'לעשות'],
  ] },
];
