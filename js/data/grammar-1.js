'use strict';
/* ============================================================
   בניית משפטים — תוכן הקורס (שלב 1: היסודות)

   מבנה שיעור:
     intro    הסבר קצר (HTML)
     formula  נוסחה צבעונית. {s:..} נושא · {v:..} פועל · {a:..} פועל עזר · {o:..} השלמה
              {p:..} מקום · {t:..} זמן · {x:..} מילת מפתח.   "  ·  " מפריד בין שורות
     diff     טעויות נפוצות של דוברי עברית: [שגוי, נכון, הערה]
     tips     כללים קצרים (HTML, ~~טקסט~~ = מחוק)
     examples [משפט עם סימון צבעים, תרגום]
     items    תרגילים:
       ['b', עברית, אנגלית, [קוביות מיותרות], [תשובות נוספות שמתקבלות]]   סידור קוביות
       ['c', משפט עם ___ או '?', [תשובה נכונה, ...שגויות], עברית, הסבר]    בחירה
            '—' באפשרות = בלי מילה. '?' = "איזה משפט נכון?" והאפשרויות הן משפטים שלמים
       ['e', משפט שגוי, המילה השגויה, [תיקון נכון, ...שגויים], עברית, הסבר]  מצא את הטעות
            '' בתיקון = למחוק את המילה
       ['t', הוראה, משפט מקור, משפט יעד, [תשובות נוספות], [קוביות מיותרות]]  הפיכה
       ['w', עברית, אנגלית, [תשובות נוספות]]                                   תרגום בהקלדה
   ============================================================ */
window.GRAMMAR_STAGES = [
  { id: 1, code: 'A1', name: 'היסודות', desc: 'סדר המילים, am/is/are, a/an/the ותיאורים' },
  { id: 2, code: 'A1–A2', name: 'הווה', desc: 'הרגלים, דברים שקורים עכשיו, "יש" ו"יש לי"' },
  { id: 3, code: 'A2', name: 'עבר ועתיד', desc: 'מה קרה, מה לא קרה, ומה יקרה' },
  { id: 4, code: 'A2–B1', name: 'משפטים עשירים', desc: 'מילות יחס, סדר מתקדם, שאלות, חיבור משפטים וכינויים' },
  { id: 5, code: 'B1–B2', name: 'מתקדם', desc: 'Present Perfect, השוואה, can/must/should, who/which, תנאי וסביל' },
];
window.GRAMMAR_UNITS = window.GRAMMAR_UNITS || [];
function GU(u) { window.GRAMMAR_UNITS.push(u); }

/* ---------- 1 ---------- */
GU({
  id: 'u01', stage: 1, title: 'סדר המילים: מי עושה מה', sub: 'נושא ← פועל ← מושא, וחובה לשים נושא',
  intro: 'באנגלית לסדר המילים יש משמעות. המשפט בנוי כמעט תמיד כך: <b>מי</b> ← <b>עושה</b> ← <b>מה</b> ← <b>איפה</b> ← <b>מתי</b>.<br>ובניגוד לעברית — <b>חייבים נושא</b>. בעברית "הלכתי הביתה" מספיק, כי הפועל כבר מגלה מי הלך. באנגלית הפועל לא מגלה כלום, ולכן צריך <b>I</b>.',
  formula: '{s:מי} + {v:עושה} + {o:מה} + {p:איפה} + {t:מתי}',
  diff: [
    ['Went home.', 'I went home.', 'בעברית "הלכתי" כבר אומר מי. באנגלית חייבים I.'],
    ['Is raining.', 'It is raining.', 'גם למזג אוויר ולשעה צריך נושא: It.'],
    ['Coffee I drink every morning.', 'I drink coffee every morning.', 'המושא בא אחרי הפועל, לא לפניו.'],
  ],
  tips: [
    'המקום בא <b>לפני</b> הזמן: I study <b>at home</b> <b>in the evening</b>.',
    'על מזג אוויר, שעה ומרחק מדברים עם <b>It</b>: It is cold. It is late. It is far.',
    'את הזמן אפשר לשים גם בהתחלה: <b>Every day</b> I go to the gym.',
  ],
  examples: [
    ['{s:I} {v:play} {o:football} {t:every Friday}.', 'אני משחק כדורגל כל יום שישי.'],
    ['{s:Noa} {v:reads} {o:books} {p:on the bus}.', 'נועה קוראת ספרים באוטובוס.'],
    ['{s:We} {v:watched} {o:a movie} {t:yesterday}.', 'ראינו סרט אתמול.'],
    ['{s:It} {v:is} {o:very hot} {t:today}.', 'חם מאוד היום.'],
    ['{s:My brother} {v:works} {p:in Tel Aviv}.', 'אח שלי עובד בתל אביב.'],
  ],
  items: [
    ['b', 'אני אוהב פיצה.', "I love pizza.", ['me'], ["I like pizza."]],
    ['b', 'אנחנו משחקים כדורגל כל יום.', "We play football every day.", ['in'], ["Every day we play football."]],
    ['b', 'ראיתי את דן בקניון.', "I saw Dan at the mall.", ['him'], []],
    ['b', 'הם גרים בחיפה.', "They live in Haifa.", ['at'], []],
    ['b', 'ירד גשם אתמול.', "It rained yesterday.", ['was'], ["Yesterday it rained."]],
    ['b', 'אני לומד אנגלית בבית בערב.', "I study English at home in the evening.", ['on'], ["In the evening I study English at home."]],
    ['b', 'קר מאוד בחוץ.', "It is very cold outside.", ['has'], []],
    ['b', 'שתיתי קפה בבוקר.', "I drank coffee in the morning.", ['at'], ["In the morning I drank coffee."]],
    ['c', "___ is late. Let's go home.", ['It', 'Is', 'There'], 'מאוחר. בואו נלך הביתה.', 'על שעה וזמן אומרים It.'],
    ['c', "Yesterday ___ went to the beach.", ['we', 'us', 'our'], 'אתמול הלכנו לים.', 'הנושא של המשפט הוא we. את us שמים אחרי הפועל.'],
    ['c', "I ___ every morning.", ['run', 'running', 'to run'], 'אני רץ כל בוקר.', 'אחרי I בא הפועל בצורתו הבסיסית.'],
    ['c', '?', ["I watch TV every evening.", "Every evening watch TV.", "TV I watch every evening."], 'אני רואה טלוויזיה כל ערב.', 'חייבים נושא (I), והמושא (TV) בא אחרי הפועל.'],
    ['c', '?', ["It is raining.", "Is raining.", "Raining it."], 'יורד גשם.', 'במזג אוויר חייבים It בהתחלה.'],
    ['e', "Me like music.", 'Me', ['I', 'My', 'Mine'], 'אני אוהב מוזיקה.', 'הנושא (מי שעושה) הוא I, לא me.'],
    ['e', "Us live in Jerusalem.", 'Us', ['We', 'Our', 'Ours'], 'אנחנו גרים בירושלים.', '"אנחנו" כנושא = We.'],
    ['e', "This is raining again.", 'This', ['It', 'There', 'He'], 'שוב יורד גשם.', 'על מזג אוויר אומרים It.'],
    ['t', 'הוסיפו נושא: "אני"', "Love this song.", "I love this song.", [], ['me']],
    ['t', 'סדרו מחדש: המושא בא אחרי הפועל', "Pizza we ate last night.", "We ate pizza last night.", ["Last night we ate pizza."], ['us']],
    ['w', 'אני אוהב מוזיקה.', "I love music.", ["I like music."]],
    ['w', 'קר היום.', "It is cold today.", ["Today it is cold.", "It's cold today."]],
  ],
});

/* ---------- 2 ---------- */
GU({
  id: 'u02', stage: 1, title: 'am / is / are', sub: 'למה אי אפשר להגיד "I teacher"',
  intro: 'בעברית משפט כמו "אני מורה" או "הבית גדול" לא צריך פועל. באנגלית <b>חייבים</b> פועל בכל משפט — ובמשפטים כאלה הפועל הוא <b>be</b>: am / is / are. בלעדיו המשפט שבור.',
  formula: '{s:מי / מה} + {a:am / is / are} + {o:מה / איך / איפה}',
  diff: [
    ['I teacher.', 'I am a teacher.', 'חסר am (ובאנגלית גם a — בשיעור הבא).'],
    ['The house big.', 'The house is big.', '"הבית גדול" = The house is big.'],
    ['They in the park.', 'They are in the park.', 'גם "איפה" צריך be.'],
    ['I am agree.', 'I agree.', 'agree הוא כבר פועל — לא מוסיפים לו am.'],
  ],
  tips: [
    'I → <b>am</b>',
    'he / she / it / אדם או דבר אחד → <b>is</b>',
    'you / we / they / רבים → <b>are</b>',
    'בדיבור מקצרים: I<b>\'m</b>, she<b>\'s</b>, they<b>\'re</b>, it<b>\'s</b>',
    'גיל אומרים עם be: I <b>am</b> 19. (לא I have 19)',
  ],
  examples: [
    ['{s:I} {a:am} {o:19 years old}.', 'אני בן 19.'],
    ['{s:My sister} {a:is} {o:a student}.', 'אחותי סטודנטית.'],
    ['{s:We} {a:are} {o:tired}.', 'אנחנו עייפים.'],
    ['{s:The keys} {a:are} {p:on the table}.', 'המפתחות על השולחן.'],
    ['{s:Tel Aviv} {a:is} {o:expensive}.', 'תל אביב יקרה.'],
  ],
  items: [
    ['b', 'אני עייף.', "I am tired.", ['is'], []],
    ['b', 'היא בבית.', "She is at home.", ['are'], []],
    ['b', 'אנחנו חברים טובים.', "We are good friends.", ['is'], []],
    ['b', 'המבחן קשה.', "The test is hard.", ['are'], []],
    ['b', 'הטלפון שלי על המיטה.', "My phone is on the bed.", ['are'], []],
    ['b', 'הם בני 17.', "They are 17 years old.", ['is'], ["They are 17."]],
    ['b', 'אני בצבא.', "I am in the army.", ['is'], []],
    ['c', "My parents ___ at work.", ['are', 'is', 'am'], 'ההורים שלי בעבודה.', 'parents = רבים → are.'],
    ['c', "Itay ___ my best friend.", ['is', 'are', 'am'], 'איתי החבר הכי טוב שלי.', 'אדם אחד → is.'],
    ['c', "I ___ hungry.", ['am', 'is', 'are'], 'אני רעב.', 'עם I תמיד am.'],
    ['c', '?', ["The coffee is hot.", "The coffee hot.", "The coffee are hot."], 'הקפה חם.', 'חייבים פועל: is.'],
    ['c', '?', ["I agree with you.", "I am agree with you.", "I is agree with you."], 'אני מסכים איתך.', 'agree הוא פועל בעצמו — בלי am.'],
    ['e', "My friends is at the beach.", 'is', ['are', 'am', 'be'], 'החברים שלי בים.', 'friends = רבים → are.'],
    ['e', "I is ready.", 'is', ['am', 'are', 'be'], 'אני מוכן.', 'עם I → am.'],
    ['e', "She are my cousin.", 'are', ['is', 'am', 'be'], 'היא בת הדודה שלי.', 'she → is.'],
    ['e', "I am agree with Maya.", 'am', ['', 'is', 'are'], 'אני מסכים עם מאיה.', 'agree הוא פועל — לא צריך am. פשוט: I agree.'],
    ['t', 'שנו את הנושא ל-We', "I am ready.", "We are ready.", [], ['is']],
    ['t', 'שנו את הנושא ל-They', "He is busy.", "They are busy.", [], []],
    ['w', 'אני סטודנט.', "I am a student.", []],
    ['w', 'הבית גדול.', "The house is big.", []],
  ],
});

/* ---------- 3 ---------- */
GU({
  id: 'u03', stage: 1, title: 'a / an / the', sub: 'המילה הקטנה שדוברי עברית שוכחים',
  intro: 'באנגלית שם עצם ביחיד כמעט אף פעם לא עומד לבד. אם מדובר על משהו אחד, לא מסוים — שמים <b>a</b> (או <b>an</b> לפני צליל של תנועה). אם שני הצדדים יודעים על מה מדובר — <b>the</b>.<br>בעברית יש רק ה"א הידיעה, ולכן הכי קל לשכוח את a.',
  formula: '{x:a / an} + {o:דבר אחד כלשהו}  ·  {x:the} + {o:דבר מסוים}',
  diff: [
    ['I am student.', 'I am a student.', 'מקצוע או תפקיד ביחיד — עם a.'],
    ['I have a idea.', 'I have an idea.', 'idea מתחיל בצליל תנועה → an.'],
    ['The life is short.', 'Life is short.', 'על דברים באופן כללי — בלי the.'],
  ],
  tips: [
    '<b>a</b> לפני צליל עיצור: a car, a <b>u</b>niversity (נשמע "יו")',
    '<b>an</b> לפני צליל תנועה: an apple, an <b>h</b>our (ה-h שקטה)',
    '<b>the</b> — כשכבר הזכרנו או שברור על מה מדובר: I bought a shirt. <b>The</b> shirt is blue.',
    'לא שמים a לפני רבים או לפני דברים שלא סופרים: ~~a water~~ → water · ~~a friends~~ → friends',
    'מקצוע: I am <b>a</b> soldier. (בעברית פשוט "אני חייל")',
  ],
  examples: [
    ['I need {x:a} new phone.', 'אני צריך טלפון חדש.'],
    ['She is {x:an} engineer.', 'היא מהנדסת.'],
    ['{x:The} movie was great.', 'הסרט היה מעולה.'],
    ['Can you close {x:the} door?', 'אתה יכול לסגור את הדלת?'],
    ['I drink water every day.', 'אני שותה מים כל יום.'],
  ],
  items: [
    ['b', 'אני חייל.', "I am a soldier.", ['an'], []],
    ['b', 'יש לי רעיון.', "I have an idea.", ['a'], []],
    ['b', 'היא אחות בבית חולים.', "She is a nurse in a hospital.", ['an'], []],
    ['b', 'הסרט היה משעמם.', "The movie was boring.", ['An'], []],
    ['b', 'תסגור את החלון בבקשה.', "Close the window, please.", ['a'], ["Please close the window."]],
    ['b', 'אני צריך שעה.', "I need an hour.", ['a'], []],
    ['b', 'החיים יפים.', "Life is beautiful.", ['The'], []],
    ['c', "I bought ___ umbrella.", ['an', 'a', 'the'], 'קניתי מטרייה.', 'umbrella מתחיל בצליל תנועה → an.'],
    ['c', "My dad is ___ doctor.", ['a', 'an', '—'], 'אבא שלי רופא.', 'מקצוע ביחיד → a.'],
    ['c', "She studies at ___ university.", ['a', 'an', '—'], 'היא לומדת באוניברסיטה.', 'university נשמע "יו" — צליל עיצור → a.'],
    ['c', "I saw a dog. ___ dog was huge.", ['The', 'A', 'An'], 'ראיתי כלב. הכלב היה ענק.', 'כבר הזכרנו את הכלב → the.'],
    ['c', "I don't drink ___ coffee at night.", ['—', 'a', 'an'], 'אני לא שותה קפה בלילה.', 'קפה באופן כללי (לא כוס מסוימת) → בלי מילה.'],
    ['e', "He is an good teacher.", 'an', ['a', 'the', ''], 'הוא מורה טוב.', 'הצליל הראשון הוא g של good → a.'],
    ['e', "I want to be a actor.", 'a', ['an', 'the', ''], 'אני רוצה להיות שחקן.', 'actor מתחיל בצליל תנועה → an.'],
    ['e', "The money is not everything.", 'The', ['', 'A', 'An'], 'כסף זה לא הכול.', 'על כסף באופן כללי → בלי the.'],
    ['e', "She has a orange car.", 'a', ['an', 'the', ''], 'יש לה מכונית כתומה.', 'orange מתחיל בצליל תנועה → an.'],
    ['t', 'הוסיפו a או an', "I am engineer.", "I am an engineer.", [], ['a']],
    ['t', 'הוסיפו a או an', "She has car.", "She has a car.", [], ['an']],
    ['w', 'אני צריך מונית.', "I need a taxi.", ["I need a cab."]],
    ['w', 'השמש חמה.', "The sun is hot.", []],
  ],
});

/* ---------- 4 ---------- */
GU({
  id: 'u04', stage: 1, title: 'תיאור לפני הדבר', sub: 'a big house — ולא a house big',
  intro: 'בעברית התיאור בא אחרי הדבר: "בית <b>גדול</b>". באנגלית — הפוך: קודם התיאור, ואז הדבר: <b>a big house</b>.<br>ועוד שני דברים: שם התואר <b>לא משתנה לרבים</b> (big houses, לא bigs), ו-a / the באים לפני שם התואר.',
  formula: '{x:a / the} + {v:תיאור} + {o:הדבר}',
  diff: [
    ['a house big', 'a big house', 'התיאור לפני הדבר.'],
    ['two cars reds', 'two red cars', 'התואר לא מקבל s.'],
    ['the girl beautiful', 'the beautiful girl', ''],
  ],
  tips: [
    'a <b>new</b> phone · the <b>old</b> city · <b>good</b> friends',
    'שם התואר לא מקבל s: two <b>red</b> cars (~~reds~~)',
    'אחרי am / is / are התיאור בא בסוף, כמו בעברית: The car is <b>red</b>.',
    'כמה תיאורים ביחד: a <b>nice little</b> café — דעה לפני גודל.',
  ],
  examples: [
    ['I have {x:a} {v:new} {o:laptop}.', 'יש לי מחשב נייד חדש.'],
    ['We live in {x:a} {v:small} {o:apartment}.', 'אנחנו גרים בדירה קטנה.'],
    ['She has {v:long} {o:hair}.', 'יש לה שיער ארוך.'],
    ['These are {v:expensive} {o:shoes}.', 'אלה נעליים יקרות.'],
    ['{x:The} {o:food} is {v:amazing}.', 'האוכל מדהים.'],
  ],
  items: [
    ['b', 'יש לי חבר חדש.', "I have a new friend.", ['news'], []],
    ['b', 'אנחנו צריכים מכונית גדולה.', "We need a big car.", ['bigs'], []],
    ['b', 'יש לה שמלה שחורה.', "She has a black dress.", ['blacks'], []],
    ['b', 'זה סרט טוב.', "This is a good movie.", ['goods'], ["It is a good movie."]],
    ['b', 'הם קנו שני כלבים קטנים.', "They bought two small dogs.", ['smalls'], []],
    ['b', 'קראתי ספר מעניין.', "I read an interesting book.", ['a'], []],
    ['b', 'הקפה חם מדי.', "The coffee is too hot.", ['hots'], []],
    ['c', '?', ["She has blue eyes.", "She has eyes blue.", "She has blues eyes."], 'יש לה עיניים כחולות.', 'התואר לפני שם העצם, ובלי s.'],
    ['c', '?', ["It was a long day.", "It was a day long.", "It was long a day."], 'זה היה יום ארוך.', 'a + תואר + שם עצם.'],
    ['c', "I bought two ___ shirts.", ['white', 'whites', 'a white'], 'קניתי שתי חולצות לבנות.', 'התואר לא מקבל s.'],
    ['c', "He is ___.", ['tall', 'a tall', 'talls'], 'הוא גבוה.', 'אחרי is בא רק התואר — אין אחריו שם עצם, ולכן אין a.'],
    ['c', '?', ["We stayed in a cheap hotel.", "We stayed in a hotel cheap.", "We stayed in cheap a hotel."], 'נשארנו במלון זול.', 'a + תואר + שם עצם.'],
    ['e', "They have two bigs dogs.", 'bigs', ['big', 'bigger', 'a big'], 'יש להם שני כלבים גדולים.', 'התואר לא מקבל s.'],
    ['e', "She has a reds car.", 'reds', ['red', 'redes', 'the red'], 'יש לה מכונית אדומה.', 'התואר לא מקבל s.'],
    ['e', "These are goods friends.", 'goods', ['good', 'well', 'a good'], 'אלה חברים טובים.', 'good לא מקבל s, גם כשהחברים רבים.'],
    ['t', 'שנו לסדר של אנגלית', "I saw a movie funny.", "I saw a funny movie.", [], ['funnys']],
    ['t', 'הפכו לרבים', "This is a small room.", "These are small rooms.", [], ['smalls']],
    ['w', 'יש לי מחשב חדש.', "I have a new computer.", ["I have a new laptop."]],
    ['w', 'זה בית גדול.', "This is a big house.", ["It is a big house.", "That is a big house."]],
  ],
});

/* ---------- 5 ---------- */
GU({
  id: 'u05', stage: 1, title: 'שלילה ושאלה עם be', sub: 'Are you ready? / I am not ready',
  intro: 'עם am / is / are השלילה והשאלה פשוטות. <b>שלילה</b>: מוסיפים <b>not</b> אחרי be. <b>שאלה</b>: מעבירים את be <b>לפני</b> הנושא.<br>בעברית שאלה היא רק שינוי בטון ("אתה עייף?"). באנגלית משנים את סדר המילים.',
  formula: 'שלילה: {s:נושא} + {a:am/is/are} + {x:not}  ·  שאלה: {a:Am/Is/Are} + {s:נושא} + ...?',
  diff: [
    ['You are tired?', 'Are you tired?', 'בשאלה be עובר להתחלה.'],
    ['She not here.', 'She is not here.', 'not בא אחרי be — ו-be חייב להיות.'],
    ['Where the bathroom is?', 'Where is the bathroom?', 'גם עם מילת שאלה: be לפני הנושא.'],
  ],
  tips: [
    'קיצורים: is not → <b>isn\'t</b> · are not → <b>aren\'t</b> · I am not → <b>I\'m not</b>',
    'תשובה קצרה: Are you ready? — Yes, I <b>am</b>. / No, I\'m <b>not</b>.',
    'עם מילת שאלה: <b>Where is</b> the bus? · <b>Why are</b> you sad?',
  ],
  examples: [
    ['{s:I} {a:am} {x:not} {o:ready}.', 'אני לא מוכן.'],
    ["{s:It} {a:isn't} {o:far}.", 'זה לא רחוק.'],
    ['{a:Are} {s:you} {o:hungry}?', 'אתה רעב?'],
    ['{a:Is} {s:Dan} {p:at home}?', 'דן בבית?'],
    ['Where {a:are} {s:my keys}?', 'איפה המפתחות שלי?'],
  ],
  items: [
    ['b', 'אני לא עייף.', "I am not tired.", ['no'], []],
    ['b', 'היא לא בבית.', "She is not at home.", ['no'], []],
    ['b', 'אתה מוכן?', "Are you ready?", ['Do'], []],
    ['b', 'זה רחוק?', "Is it far?", ['Does'], []],
    ['b', 'איפה התחנה?', "Where is the station?", ['are'], []],
    ['b', 'למה אתם עצובים?', "Why are you sad?", ['is'], []],
    ['b', 'הם לא חברים שלי.', "They are not my friends.", ['no'], []],
    ['c', "___ your brother in the army?", ['Is', 'Are', 'Does'], 'אח שלך בצבא?', 'שאלה: Is + הנושא.'],
    ['c', "We ___ late. The bus is here.", ["aren't", "isn't", 'not'], 'אנחנו לא מאחרים. האוטובוס פה.', "we → are → aren't."],
    ['c', '?', ["Is the test tomorrow?", "The test is tomorrow?", "Is tomorrow the test?"], 'המבחן מחר?', 'בשאלה be בא לפני הנושא.'],
    ['c', '?', ["Where is my phone?", "Where my phone is?", "Where is phone my?"], 'איפה הטלפון שלי?', 'מילת שאלה + is + הנושא.'],
    ['c', "Are you cold? — No, I'm ___.", ['not', 'no', "don't"], 'קר לך? — לא.', "תשובה קצרה: No, I'm not."],
    ['e', "Is they at school?", 'Is', ['Are', 'Am', 'Do'], 'הם בבית הספר?', 'they → are.'],
    ['e', "Are she your sister?", 'Are', ['Is', 'Am', 'Does'], 'היא אחותך?', 'she → is.'],
    ['e', "We isn't ready.", "isn't", ["aren't", 'not', "don't"], 'אנחנו לא מוכנים.', "we → aren't."],
    ['t', 'הפכו לשאלה', "You are busy.", "Are you busy?", [], ['Is']],
    ['t', 'הפכו לשלילה', "The film is long.", "The film is not long.", [], ['no']],
    ['t', 'הפכו לשאלה', "It is expensive.", "Is it expensive?", [], ['Are']],
    ['w', 'אתה רעב?', "Are you hungry?", []],
    ['w', 'זה לא טוב.', "It is not good.", ["That is not good.", "This is not good."]],
  ],
});
