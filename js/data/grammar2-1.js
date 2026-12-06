'use strict';
/* דקדוק (לשונית 📘) — נושאים מעמיקים שמשלימים את קורס "בניית משפטים".
   אותו מבנה כמו ב-grammar-1.js (intro / formula / diff / tips / examples / items),
   ובנוסף: cat = קבוצת נושאים, course = שיעור קשור בקורס (אם יש). */
window.G2_CATS = [
  { id: 'tenses', name: 'זמנים', icon: '⏳' },
  { id: 'nouns', name: 'שמות עצם וכמויות', icon: '📦' },
  { id: 'adj', name: 'תארים ותיאורים', icon: '🎨' },
  { id: 'verbs', name: 'פעלים מיוחדים', icon: '⚙️' },
  { id: 'complex', name: 'משפטים מורכבים', icon: '🔗' },
];
window.G2_TOPICS = window.G2_TOPICS || [];
function G2T(t) { window.G2_TOPICS.push(t); }

/* ---------- עבר מתמשך ---------- */
G2T({
  id: 't1', cat: 'tenses', course: 'u11', title: 'עבר מתמשך: was / were + ing', sub: 'I was sleeping when you called',
  intro: 'עבר מתמשך מתאר פעולה <b>שהייתה באמצע</b> ברגע מסוים בעבר. בעברית אין לזה זמן מיוחד — "ישנתי כשהתקשרת" — ובאנגלית מבחינים: הפעולה הארוכה ברקע ב-<b>was / were + ing</b>, והפעולה הקצרה שקטעה אותה ב-Past Simple.',
  formula: '{s:נושא} + {a:was / were} + {v:פועל + ing}  ·  {x:when} + {v:Past Simple} (הקצרה)  ·  {x:while} + {v:was/were + ing} (הארוכה)',
  diff: [
    ['I slept when you called.', 'I was sleeping when you called.', 'הפעולה הארוכה (השינה) — במתמשך.'],
    ['While I watched TV, the phone was ringing.', 'While I was watching TV, the phone rang.', 'הארוכה במתמשך, הקצרה בפשוט.'],
    ['They was playing.', 'They were playing.', 'they → were.'],
  ],
  tips: [
    'I / he / she / it → <b>was</b> · you / we / they → <b>were</b>',
    '<b>when</b> + הפעולה הקצרה: I was cooking <b>when</b> he arrived.',
    '<b>while</b> + הפעולה הארוכה: <b>While</b> I was cooking, he arrived.',
    'שתי פעולות ארוכות במקביל — שתיהן במתמשך: I was reading while she was sleeping.',
    'פעלים של מצב (know, like, want) לא באים ב-ing גם כאן.',
  ],
  examples: [
    ['{s:I} {a:was} {v:walking} home {x:when} it {v:started} to rain.', 'הלכתי הביתה כשהתחיל לרדת גשם.'],
    ['{x:While} {s:we} {a:were} {v:eating}, the lights {v:went} out.', 'בזמן שאכלנו, החשמל נפל.'],
    ['What {a:were} {s:you} {v:doing} at ten last night?', 'מה עשית אתמול בעשר בלילה?'],
    ['{s:She} {a:wasn\'t} {v:listening}.', 'היא לא הקשיבה.'],
  ],
  items: [
    ['c', "I ___ a shower when you called.", ['was taking', 'took', 'am taking'], 'הייתי במקלחת כשהתקשרת.', 'הפעולה הארוכה (המקלחת) — עבר מתמשך.'],
    ['c', "While they ___ football, it started to rain.", ['were playing', 'played', 'was playing'], 'בזמן ששיחקו כדורגל, התחיל לרדת גשם.', 'while + הפעולה הארוכה; they → were.'],
    ['c', "She was reading when the phone ___.", ['rang', 'was ringing', 'rings'], 'היא קראה כשהטלפון צלצל.', 'הפעולה הקצרה שקטעה — Past Simple.'],
    ['c', '?', ["What were you doing at eight?", "What was you doing at eight?", "What did you doing at eight?"], 'מה עשית בשמונה?', 'שאלה: were + you + ing.'],
    ['e', "I was cook dinner when he arrived.", 'cook', ['cooking', 'cooked', 'cooks'], 'בישלתי ארוחת ערב כשהוא הגיע.', 'was + ing.'],
    ['e', "We was waiting for the bus.", 'was', ['were', 'are', 'did'], 'חיכינו לאוטובוס.', 'we → were.'],
    ['e', "When I arrived, they were eat.", 'eat', ['eating', 'ate', 'eaten'], 'כשהגעתי, הם אכלו.', 'were + ing.'],
    ['b', 'הם ישנו כשהגעתי.', "They were sleeping when I arrived.", ['slept'], ["When I arrived, they were sleeping."]],
    ['b', 'מה עשית אתמול בלילה?', "What were you doing last night?", ['did'], []],
    ['b', 'בזמן שהלכתי, ראיתי חבר ישן.', "While I was walking, I saw an old friend.", ['saw'], ["I saw an old friend while I was walking."]],
    ['t', 'שנו לעבר מתמשך', "I watch TV.", "I was watching TV.", [], ['watched']],
    ['w', 'היא לא הקשיבה.', "She was not listening.", ["She wasn't listening.", "She didn't listen.", "She did not listen."]],
  ],
});

/* ---------- עבר מושלם ---------- */
G2T({
  id: 't2', cat: 'tenses', title: 'עבר מושלם: had + V3', sub: 'When I arrived, the movie had started',
  intro: 'כשמספרים על העבר ורוצים להראות שמשהו קרה <b>עוד לפני</b> נקודה אחרת בעבר — משתמשים ב-<b>had + צורה שלישית</b>. בעברית אומרים פשוט "כשהגעתי, הסרט כבר התחיל". באנגלית ה"כבר לפני" הוא had started.',
  formula: '{s:נושא} + {a:had} + {v:V3}  ·  העבר הרחוק ← {a:had + V3} · העבר הקרוב ← {v:Past Simple}',
  diff: [
    ['When we arrived, the movie already started.', 'When we arrived, the movie had already started.', 'קרה קודם → had + V3.'],
    ['I had went there before.', 'I had gone there before.', 'had + V3 (gone).'],
  ],
  tips: [
    'had זהה בכל הגופים: I had / she had / they <b>had</b>',
    'מילים שמרמזות: already, before, by the time, after, never ... before',
    '<b>By the time</b> I got home, everyone <b>had eaten</b>.',
    'אם הסדר ברור (after / before), אפשר גם עבר פשוט — אבל had + V3 תמיד נכון.',
    'קיצור: I had = <b>I\'d</b>',
  ],
  examples: [
    ['When I got to the station, the train {a:had} {x:already} {v:left}.', 'כשהגעתי לתחנה, הרכבת כבר יצאה.'],
    ['She {v:was} hungry because she {a:hadn\'t} {v:eaten} all day.', 'היא הייתה רעבה כי לא אכלה כל היום.'],
    ['I {a:had} {x:never} {v:seen} snow before that trip.', 'אף פעם לא ראיתי שלג לפני הטיול ההוא.'],
    ['{x:By the time} we arrived, the party {a:had} {v:finished}.', 'עד שהגענו, המסיבה כבר נגמרה.'],
  ],
  items: [
    ['c', "When I arrived, the class ___ already started.", ['had', 'has', 'was'], 'כשהגעתי, השיעור כבר התחיל.', 'קרה לפני נקודה בעבר → had.'],
    ['c', "She was tired because she ___ well.", ["hadn't slept", "hasn't slept", "didn't slept"], 'היא הייתה עייפה כי לא ישנה טוב.', 'הסיבה קרתה קודם → hadn\'t + V3.'],
    ['c', "By the time we got there, they ___ all the pizza.", ['had eaten', 'ate', 'have eaten'], 'עד שהגענו, הם כבר אכלו את כל הפיצה.', 'by the time → had + V3.'],
    ['c', '?', ["I had never flown before that trip.", "I had never flew before that trip.", "I have never flown before that trip."], 'אף פעם לא טסתי לפני הטיול ההוא.', 'had + V3 (flown).'],
    ['e', "I had went home before the rain started.", 'went', ['gone', 'go', 'going'], 'הלכתי הביתה לפני שהגשם התחיל.', 'had + V3 → gone.'],
    ['e', "When we arrived, the bus has left.", 'has', ['had', 'have', 'was'], 'כשהגענו, האוטובוס כבר יצא.', 'בעבר → had.'],
    ['e', "He didn't know the answer because he hadn't study.", 'study', ['studied', 'studying', 'studies'], 'הוא לא ידע את התשובה כי לא למד.', 'hadn\'t + V3.'],
    ['b', 'הסרט כבר התחיל כשהגענו.', "The movie had already started when we arrived.", ['has'], ["When we arrived, the movie had already started."]],
    ['b', 'הוא אף פעם לא ראה ים לפני כן.', "He had never seen the sea before.", ['saw'], []],
    ['t', 'הראו שזה קרה קודם (had)', "When I called, she left.", "When I called, she had left.", [], ['has']],
    ['t', 'שנו לעבר מושלם', "They finish the work.", "They had finished the work.", [], ['have']],
    ['w', 'עד שהגעתי, כולם כבר הלכו.', "By the time I arrived, everyone had left.", ["By the time I arrived, everybody had left.", "By the time I got there, everyone had left."]],
  ],
});

/* ---------- Present Perfect מתמשך ---------- */
G2T({
  id: 't3', cat: 'tenses', course: 'u19', title: 'Present Perfect מתמשך', sub: "I've been waiting for an hour",
  intro: 'כשפעולה <b>התחילה בעבר, נמשכת עד עכשיו</b>, ומדגישים כמה זמן היא נמשכת — <b>have / has been + ing</b>. בעברית אומרים "אני מחכה כבר שעה" בהווה! באנגלית חייבים: I <b>have been waiting</b> for an hour.',
  formula: '{s:נושא} + {a:have / has been} + {v:פועל + ing} + {t:for / since}',
  diff: [
    ['I wait for an hour.', 'I have been waiting for an hour.', '"כבר שעה" → have been + ing.'],
    ['I am learning English since 2020.', 'I have been learning English since 2020.', 'since → Present Perfect.'],
    ['How long are you working here?', 'How long have you been working here?', ''],
  ],
  tips: [
    '<b>for</b> + משך זמן: for two hours, for a week · <b>since</b> + נקודת התחלה: since Monday, since 2019',
    'שאלה: <b>How long have you been</b> ...ing?',
    'he / she / it → <b>has been</b>',
    'פעלי מצב (know, like, have במובן "יש") — בלי ing: I <b>have known</b> him for years.',
    'הבדל מ-Present Perfect רגיל: I\'ve <b>read</b> the book (סיימתי) · I\'ve <b>been reading</b> the book (עדיין קורא)',
  ],
  examples: [
    ['{s:I} {a:have been} {v:waiting} {t:for twenty minutes}!', 'אני מחכה כבר עשרים דקות!'],
    ['{s:She} {a:has been} {v:working} here {t:since January}.', 'היא עובדת פה מינואר.'],
    ['How long {a:have} {s:you} {a:been} {v:studying} English?', 'כמה זמן אתה לומד אנגלית?'],
    ['{s:It} {a:has been} {v:raining} {t:all day}.', 'יורד גשם כל היום.'],
  ],
  items: [
    ['c', "I ___ for you for an hour!", ['have been waiting', 'am waiting', 'wait'], 'אני מחכה לך כבר שעה!', 'התחיל בעבר ונמשך → have been + ing.'],
    ['c', "She has been working here ___ 2021.", ['since', 'for', 'from'], 'היא עובדת פה מ-2021.', 'נקודת התחלה → since.'],
    ['c', "We have been living in Haifa ___ five years.", ['for', 'since', 'during'], 'אנחנו גרים בחיפה חמש שנים.', 'משך זמן → for.'],
    ['c', '?', ["How long have you been learning the violin?", "How long are you learning the violin?", "How long you have been learning the violin?"], 'כמה זמן אתה לומד כינור?', 'How long + have + you + been + ing.'],
    ['c', "I ___ him since we were kids.", ['have known', 'have been knowing', 'know'], 'אני מכיר אותו מאז שהיינו ילדים.', 'know הוא פועל מצב — בלי ing.'],
    ['e', "It has been rain all morning.", 'rain', ['raining', 'rained', 'rains'], 'יורד גשם כל הבוקר.', 'been + ing.'],
    ['e', "He have been studying for hours.", 'have', ['has', 'is', 'was'], 'הוא לומד כבר שעות.', 'he → has.'],
    ['e', "I am waiting here since ten o'clock.", 'am', ['have been', 'was', 'had'], 'אני מחכה פה מעשר.', 'since → have been + ing.'],
    ['b', 'אני לומד אנגלית שלוש שנים.', "I have been learning English for three years.", ['since'], ["I have been studying English for three years."]],
    ['b', 'כמה זמן את מחכה?', "How long have you been waiting?", ['are'], []],
    ['t', 'הוסיפו "כבר שעתיים"', "I am working.", "I have been working for two hours.", [], ['since']],
    ['w', 'היא מנגנת בפסנתר מאז שהייתה בת חמש.', "She has been playing the piano since she was five.", ["She has played the piano since she was five."]],
  ],
});

/* ---------- used to ---------- */
G2T({
  id: 't4', cat: 'tenses', title: 'used to: הרגלים מהעבר', sub: 'I used to play football every day',
  intro: '<b>used to</b> + פועל בסיסי מתאר משהו שהיה נכון או שעשינו באופן קבוע <b>בעבר — ועכשיו כבר לא</b>. בעברית: "פעם הייתי משחק כדורגל כל יום". חשוב לא לבלבל עם <b>be used to</b> (להיות רגיל ל-).',
  formula: '{s:נושא} + {a:used to} + {v:פועל בסיסי}  ·  שלילה: {a:didn\'t use to}  ·  שאלה: {a:Did} + {s:נושא} + {a:use to}...?',
  diff: [
    ['I use to play football.', 'I used to play football.', 'בחיוב: used (עם d).'],
    ["I didn't used to like coffee.", "I didn't use to like coffee.", 'אחרי did — use (בלי d).'],
    ['When I was a kid I was playing outside every day.', 'When I was a kid I used to play outside every day.', 'הרגל מהעבר → used to.'],
  ],
  tips: [
    'זהה בכל הגופים: I / she / they <b>used to</b>',
    'שלילה ושאלה עם did: I <b>didn\'t use to</b> · <b>Did</b> you <b>use to</b>...?',
    'רק לעבר! על הווה אומרים usually: I usually play.',
    '<b>be used to + ing</b> = להיות רגיל ל-: I\'m used to <b>waking</b> up early.',
  ],
  examples: [
    ['{s:I} {a:used to} {v:live} in Tel Aviv.', 'פעם גרתי בתל אביב.'],
    ['{s:We} {a:used to} {v:go} to the beach every summer.', 'היינו הולכים לים כל קיץ.'],
    ['{s:She} {a:didn\'t use to} {v:like} vegetables.', 'פעם היא לא אהבה ירקות.'],
    ['{a:Did} {s:you} {a:use to} {v:play} an instrument?', 'פעם ניגנת על כלי נגינה?'],
  ],
  items: [
    ['c', "When I was ten, I ___ play outside every day.", ['used to', 'use to', 'was used to'], 'כשהייתי בן עשר, הייתי משחק בחוץ כל יום.', 'הרגל מהעבר → used to.'],
    ['c', "I didn't ___ like coffee, but now I love it.", ['use to', 'used to', 'using to'], 'פעם לא אהבתי קפה, אבל עכשיו אני אוהב.', 'אחרי didn\'t → use to.'],
    ['c', "Did you ___ live in Jerusalem?", ['use to', 'used to', 'uses to'], 'פעם גרת בירושלים?', 'אחרי did → use to.'],
    ['c', "I'm used to ___ up early for work.", ['getting', 'get', 'got'], 'אני רגיל לקום מוקדם לעבודה.', 'be used to + ing (להיות רגיל ל-).'],
    ['c', '?', ["My grandfather used to tell us stories.", "My grandfather use to tell us stories.", "My grandfather used to told us stories."], 'סבא שלי היה מספר לנו סיפורים.', 'used to + פועל בסיסי.'],
    ['e', "We use to go camping every summer.", 'use', ['used', 'using', 'uses'], 'היינו יוצאים לקמפינג כל קיץ.', 'בחיוב → used to.'],
    ['e', "She used to plays the piano.", 'plays', ['play', 'playing', 'played'], 'היא הייתה מנגנת בפסנתר.', 'used to + פועל בסיסי.'],
    ['e', "I didn't used to eat meat.", 'used', ['use', 'using', 'uses'], 'פעם לא אכלתי בשר.', 'אחרי didn\'t → use.'],
    ['b', 'פעם גרתי בחיפה.', "I used to live in Haifa.", ['use'], []],
    ['b', 'פעם היא לא אהבה ספורט.', "She didn't use to like sports.", ['used'], ["She did not use to like sports."]],
    ['t', 'הפכו להרגל מהעבר (used to)', "I play the guitar.", "I used to play the guitar.", [], ['use']],
    ['w', 'פעם היינו הולכים לים כל יום.', "We used to go to the beach every day.", []],
  ],
});

/* ---------- צורות העתיד ---------- */
G2T({
  id: 't5', cat: 'tenses', course: 'u13', title: 'כל צורות העתיד', sub: 'will · going to · present continuous · future continuous',
  intro: 'באנגלית יש כמה דרכים לדבר על העתיד, וכל אחת אומרת משהו קצת אחר: <b>will</b> — החלטה של הרגע, הבטחה, ניחוש. <b>going to</b> — תוכנית או משהו שרואים שעומד לקרות. <b>Present continuous</b> — סידור קבוע עם זמן ומקום (פגישה, טיסה). <b>will be + ing</b> — משהו שיהיה באמצע ברגע מסוים בעתיד.',
  formula: '{a:will} + {v:פועל}  ·  {a:am/is/are going to} + {v:פועל}  ·  {a:am/is/are} + {v:ing} + {t:זמן}  ·  {a:will be} + {v:ing}',
  diff: [
    ['Tomorrow I meet my friends at five.', "Tomorrow I'm meeting my friends at five.", 'סידור קבוע → present continuous.'],
    ['Look at the clouds! It will rain.', "Look at the clouds! It's going to rain.", 'רואים שזה עומד לקרות → going to.'],
    ['The phone rings — I am going to answer it.', "The phone is ringing — I'll answer it.", 'החלטה של הרגע → will.'],
  ],
  tips: [
    '<b>I\'ll</b> help you! (הצעה / החלטה עכשיו) · I <b>won\'t</b> tell anyone. (הבטחה)',
    'I\'m <b>going to</b> study medicine. (תוכנית) · Watch out, you\'re <b>going to</b> fall! (רואים את זה)',
    'I\'m <b>flying</b> to London on Monday. (סידור עם תאריך)',
    'This time tomorrow I\'ll <b>be lying</b> on the beach. (באמצע ברגע בעתיד)',
    'לוחות זמנים — Present Simple: The train <b>leaves</b> at 8.',
  ],
  examples: [
    ['I\'m tired. I {a:think I\'ll} {v:go} to bed.', 'אני עייף. אני חושב שאלך לישון.'],
    ['{s:We} {a:are going to} {v:buy} a new car.', 'אנחנו הולכים לקנות מכונית חדשה.'],
    ['{s:I} {a:am} {v:meeting} Dana {t:at six tonight}.', 'אני נפגש עם דנה בשש הערב.'],
    ['{t:This time next week} {s:I} {a:will be} {v:sitting} on a plane.', 'בשבוע הבא בשעה הזאת אני אשב במטוס.'],
  ],
  items: [
    ['c', "The phone is ringing. — I ___ answer it.", ["will", "am going to", "am answering"], 'הטלפון מצלצל. — אני אענה.', 'החלטה של הרגע → will.'],
    ['c', "Look at those black clouds! It ___ rain.", ["is going to", "will be raining", "rains"], 'תראה את העננים השחורים! עומד לרדת גשם.', 'רואים שזה עומד לקרות → going to.'],
    ['c', "I ___ my grandmother on Saturday. It's all arranged.", ["am visiting", "visit", "will visit"], 'אני מבקר את סבתא שלי בשבת. הכול מסודר.', 'סידור קבוע → present continuous.'],
    ['c', "This time tomorrow I ___ on the beach.", ["will be lying", "lie", "am lying"], 'מחר בשעה הזאת אני אשכב על החוף.', 'באמצע ברגע בעתיד → will be + ing.'],
    ['c', "The bus ___ at 7:15 every morning.", ['leaves', 'will leave', 'is leaving'], 'האוטובוס יוצא ב-7:15 כל בוקר.', 'לוח זמנים → Present Simple.'],
    ['c', "She has decided. She ___ study law.", ['is going to', 'will', 'is studying'], 'היא החליטה. היא הולכת ללמוד משפטים.', 'תוכנית שכבר החליטו → going to.'],
    ['e', "Look at the sky! It will rain soon.", 'will', ['is going to', 'was', 'has'], 'תסתכל על השמיים! עוד מעט ירד גשם.', 'רואים שזה עומד לקרות → is going to.'],
    ['e', "Tomorrow I meet the doctor at ten.", 'meet', ['am meeting', 'met', 'meets'], 'מחר אני נפגש עם הרופא בעשר.', 'סידור קבוע → am meeting.'],
    ['b', 'אני אתקשר אליך אחר כך.', "I will call you later.", ['am'], ["I'll call you later."]],
    ['b', 'אנחנו טסים לרומא ביום ראשון.', "We are flying to Rome on Sunday.", ['will'], []],
    ['t', 'שנו ל"באמצע בעתיד" (will be + ing)', "At eight I will study.", "At eight I will be studying.", [], ['am']],
    ['w', 'עומד לרדת גשם.', "It is going to rain.", ["It's going to rain."]],
  ],
});

/* ---------- מפת הזמנים ---------- */
G2T({
  id: 't6', cat: 'tenses', title: 'מפת הזמנים: איזה זמן מתי?', sub: 'תרגול מעורב של כל הזמנים',
  intro: 'אחרי שלומדים כל זמן לבד, הקושי האמיתי הוא <b>לבחור</b> את הזמן הנכון בשיחה. השאלה לשאול: <b>מתי</b> זה קורה (עבר / הווה / עתיד), ו<b>איך</b> — פעם אחת, הרגל, באמצע, או "עד עכשיו". מילות הזמן במשפט הן הרמז הכי טוב.',
  formula: 'הרגל → {v:Present Simple}  ·  עכשיו → {v:am/is/are + ing}  ·  נגמר בעבר → {v:Past Simple}  ·  באמצע בעבר → {v:was/were + ing}  ·  עד עכשיו → {v:have/has + V3}',
  diff: [
    ['I am going to the gym every day.', 'I go to the gym every day.', 'every day = הרגל → Present Simple.'],
    ['I have seen him yesterday.', 'I saw him yesterday.', 'yesterday = נגמר בעבר.'],
    ['I know her since school.', 'I have known her since school.', 'since = עד עכשיו.'],
  ],
  tips: [
    '<b>every day, usually, always</b> → Present Simple',
    '<b>now, right now, Look!</b> → Present Continuous',
    '<b>yesterday, last week, ago, in 2020</b> → Past Simple',
    '<b>when / while</b> + פעולה באמצע → Past Continuous',
    '<b>for, since, ever, never, already, yet</b> → Present Perfect',
    '<b>tomorrow, next week</b> → will / going to / present continuous',
  ],
  examples: [
    ['I {v:usually} {v:drink} tea, but {x:today} I{a:\'m} {v:drinking} coffee.', 'בדרך כלל אני שותה תה, אבל היום אני שותה קפה.'],
    ['I {v:lost} my keys {x:yesterday}, and I {a:haven\'t} {v:found} them {x:yet}.', 'איבדתי את המפתחות אתמול, ועוד לא מצאתי אותם.'],
    ['{x:While} I {a:was} {v:driving}, I {v:saw} an accident.', 'בזמן שנהגתי, ראיתי תאונה.'],
  ],
  items: [
    ['c', "I ___ to work by bus every day.", ['go', 'am going', 'have gone'], 'אני נוסע לעבודה באוטובוס כל יום.', 'every day → Present Simple.'],
    ['c', "Shh! The baby ___.", ['is sleeping', 'sleeps', 'slept'], 'שקט! התינוק ישן.', 'עכשיו → Present Continuous.'],
    ['c', "We ___ that movie last weekend.", ['saw', 'have seen', 'see'], 'ראינו את הסרט הזה בסוף השבוע שעבר.', 'last weekend → Past Simple.'],
    ['c', "I ___ in this apartment since 2022.", ['have lived', 'live', 'lived'], 'אני גר בדירה הזאת מאז 2022.', 'since → Present Perfect.'],
    ['c', "He ___ TV when I came in.", ['was watching', 'watched', 'has watched'], 'הוא צפה בטלוויזיה כשנכנסתי.', 'באמצע בעבר → Past Continuous.'],
    ['c', "Have you ever ___ sushi?", ['eaten', 'ate', 'eat'], 'אכלת פעם סושי?', 'ever → Present Perfect (V3).'],
    ['c', "Don't worry, I ___ you tomorrow.", ["will call", 'called', 'call'], 'אל תדאג, אתקשר אליך מחר.', 'tomorrow + הבטחה → will.'],
    ['e', "I know her since we were kids.", 'know', ['have known', 'knew', 'am knowing'], 'אני מכיר אותה מאז שהיינו ילדים.', 'since → have known (know לא בא ב-ing).'],
    ['e', "She has finished her exam two hours ago.", 'has', ['', 'had', 'is'], 'היא סיימה את המבחן לפני שעתיים.', 'ago → Past Simple: She finished.'],
    ['e', "Yesterday I go to the beach.", 'go', ['went', 'gone', 'going'], 'אתמול הלכתי לים.', 'yesterday → Past Simple: went.'],
    ['b', 'בדרך כלל אני קם בשבע.', "I usually get up at seven.", ['am'], ["I usually wake up at seven."]],
    ['w', 'עוד לא אכלתי היום.', "I haven't eaten today.", ["I have not eaten today.", "I haven't eaten yet today.", "I have not eaten yet today."]],
  ],
});
