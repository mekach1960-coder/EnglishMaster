'use strict';
/* דקדוק — שמות עצם, כמויות ותארים (המבנה מתואר ב-grammar2-1.js) */

/* ---------- רבים ---------- */
G2T({
  id: 'n1', cat: 'nouns', title: 'רבים: s, es, ies וחריגים', sub: 'children, people, knives',
  intro: 'ברוב המילים מוסיפים <b>s</b> כדי לעשות רבים. אבל יש כללי כתיב (box → box<b>es</b>, city → cit<b>ies</b>) וכמה מילים חריגות נפוצות מאוד שפשוט צריך לזכור: man → <b>men</b>, child → <b>children</b>, person → <b>people</b>.',
  formula: '{o:car} → {v:cars}  ·  {o:box} → {v:boxes}  ·  {o:city} → {v:cities}  ·  {o:knife} → {v:knives}  ·  {o:child} → {v:children}',
  diff: [
    ['two childs', 'two children', 'child → children.'],
    ['many peoples', 'many people', 'people כבר רבים.'],
    ['three persons are waiting', 'three people are waiting', 'בדיבור — people.'],
    ['the informations', 'the information', 'information לא בא ברבים.'],
  ],
  tips: [
    'אחרי s, sh, ch, x, z → <b>es</b>: bus<b>es</b>, dish<b>es</b>, watch<b>es</b>, box<b>es</b>',
    'עיצור + y → <b>ies</b>: baby → bab<b>ies</b>. אבל תנועה + y → s: day → day<b>s</b>, boy → boy<b>s</b>',
    'f / fe → <b>ves</b>: knife → kni<b>ves</b>, life → li<b>ves</b>, half → hal<b>ves</b>',
    'חריגים: man → <b>men</b> · woman → <b>women</b> · child → <b>children</b> · person → <b>people</b> · foot → <b>feet</b> · tooth → <b>teeth</b> · mouse → <b>mice</b>',
    'אותו דבר ביחיד וברבים: sheep, fish',
  ],
  examples: [
    ['There are three {v:buses} in the station.', 'יש שלושה אוטובוסים בתחנה.'],
    ['How many {v:children} do they have?', 'כמה ילדים יש להם?'],
    ['My {v:feet} hurt after the hike.', 'כואבות לי הרגליים אחרי הטיול.'],
    ['A lot of {v:people} live in big {v:cities}.', 'הרבה אנשים גרים בערים גדולות.'],
  ],
  items: [
    ['c', "I bought two new ___.", ['dresses', 'dresss', 'dressies'], 'קניתי שתי שמלות חדשות.', 'אחרי ss → es.'],
    ['c', "There are many ___ in this city.", ['parties', 'partys', 'partyes'], 'יש הרבה מסיבות בעיר הזאת.', 'עיצור + y → ies.'],
    ['c', "Be careful with those ___.", ['knives', 'knifes', 'knive'], 'תיזהר עם הסכינים האלה.', 'f → ves.'],
    ['c', "The dentist checked all my ___.", ['teeth', 'tooths', 'teeths'], 'רופא השיניים בדק את כל השיניים שלי.', 'tooth → teeth (חריג).'],
    ['c', "We stayed there for three ___.", ['days', 'daies', 'dayes'], 'נשארנו שם שלושה ימים.', 'תנועה + y → רק s.'],
    ['e', "Two childs are playing outside.", 'childs', ['children', 'childes', 'child'], 'שני ילדים משחקים בחוץ.', 'child → children.'],
    ['e', "There were many peoples at the concert.", 'peoples', ['people', 'persons', 'person'], 'היו הרבה אנשים בהופעה.', 'people כבר רבים.'],
    ['e', "Three womans work in the shop.", 'womans', ['women', 'womens', 'woman'], 'שלוש נשים עובדות בחנות.', 'woman → women.'],
    ['e', "I need some informations about the trip.", 'informations', ['information', 'informationes', 'an information'], 'אני צריך קצת מידע על הטיול.', 'information לא בא ברבים.'],
    ['b', 'יש שני עכברים בחדר.', "There are two mice in the room.", ['mouses'], []],
    ['t', 'הפכו לרבים', "The man is tired.", "The men are tired.", [], ['mans']],
    ['w', 'יש להם שלושה ילדים.', "They have three children.", ["They have got three children."]],
  ],
});

/* ---------- סופרים / לא סופרים ---------- */
G2T({
  id: 'n2', cat: 'nouns', title: 'much / many, a few / a little, some / any', sub: 'מה סופרים ומה לא',
  intro: 'באנגלית חשוב אם אפשר <b>לספור</b> את הדבר (two apples) או לא (water, money, time). זה קובע את המילה ל"הרבה" ול"מעט": לדברים שסופרים — <b>many / a few</b>, לדברים שלא סופרים — <b>much / a little</b>. בעברית "הרבה" ו"קצת" מתאימים לכל דבר, ולכן קל להתבלבל.',
  formula: 'סופרים: {o:many / a few} + {v:רבים}  ·  לא סופרים: {o:much / a little} + {v:יחיד}  ·  לשניהם: {o:a lot of / some / any}',
  diff: [
    ['How much people?', 'How many people?', 'אנשים סופרים → many.'],
    ['I have many money.', 'I have a lot of money.', 'כסף לא סופרים; בחיוב עדיף a lot of.'],
    ['Do you have some questions?', 'Do you have any questions?', 'בשאלה ובשלילה — any.'],
  ],
  tips: [
    'לא סופרים (בלי רבים, בלי a): water, money, time, information, advice, bread, music, homework, furniture',
    '<b>How many</b> + רבים (How many friends?) · <b>How much</b> + לא סופרים (How much time?) · מחיר: How much is it?',
    '<b>a few</b> = כמה (חיובי) · <b>few</b> = מעט מדי. אותו דבר <b>a little</b> / <b>little</b>',
    '<b>some</b> בחיוב · <b>any</b> בשאלה ובשלילה. בהצעה / בקשה — some: Would you like some tea?',
    'במשפט חיובי עדיף <b>a lot of</b> על much / many: I have a lot of work.',
  ],
  examples: [
    ['How {o:many} brothers do you have?', 'כמה אחים יש לך?'],
    ['I don\'t have {o:much} time today.', 'אין לי הרבה זמן היום.'],
    ['I have {o:a few} friends in London.', 'יש לי כמה חברים בלונדון.'],
    ['Can I have {o:a little} milk, please?', 'אפשר קצת חלב, בבקשה?'],
    ['Is there {o:any} bread? — Yes, there\'s {o:some} on the table.', 'יש לחם? — כן, יש קצת על השולחן.'],
  ],
  items: [
    ['c', "How ___ time do we have?", ['much', 'many', 'few'], 'כמה זמן יש לנו?', 'זמן לא סופרים → much.'],
    ['c', "How ___ students are in your class?", ['many', 'much', 'little'], 'כמה תלמידים יש בכיתה שלך?', 'תלמידים סופרים → many.'],
    ['c', "I need ___ advice about my car.", ['some', 'an', 'many'], 'אני צריך קצת עצה לגבי המכונית שלי.', 'advice לא סופרים, בלי a.'],
    ['c', "There aren't ___ eggs in the fridge.", ['any', 'some', 'much'], 'אין ביצים במקרר.', 'בשלילה → any.'],
    ['c', "We have ___ friends in this town, so we are not alone.", ['a few', 'few', 'a little'], 'יש לנו כמה חברים בעיר הזאת, אז אנחנו לא לבד.', 'חיובי + סופרים → a few.'],
    ['c', "Would you like ___ coffee?", ['some', 'any', 'many'], 'תרצה קפה?', 'בהצעה → some.'],
    ['e', "How much people came to the party?", 'much', ['many', 'lot', 'few'], 'כמה אנשים באו למסיבה?', 'people → many.'],
    ['e', "I don't have many money.", 'many', ['much', 'a few', 'lots'], 'אין לי הרבה כסף.', 'money → much.'],
    ['e', "Do you have some questions?", 'some', ['any', 'much', 'a'], 'יש לך שאלות?', 'בשאלה → any.'],
    ['b', 'אין לי הרבה זמן.', "I don't have much time.", ['many'], ["I do not have much time."]],
    ['b', 'יש לי כמה שאלות.', "I have a few questions.", ['little'], ["I have some questions."]],
    ['w', 'כמה זה עולה?', "How much is it?", ["How much does it cost?"]],
  ],
});

/* ---------- 's ---------- */
G2T({
  id: 'n3', cat: 'nouns', title: "של: 's או of", sub: "Dan's phone · the end of the movie",
  intro: 'כשמשהו שייך ל<b>אדם</b> (או חיה) — מוסיפים <b>\'s</b> לבעלים: Dan\'s car = המכונית של דן. כשמדובר ב<b>דברים</b> — בדרך כלל of: the end <b>of</b> the movie. הסדר הפוך מעברית: באנגלית הבעלים בא <b>קודם</b>.',
  formula: "{s:הבעלים} + {x:'s} + {o:הדבר}  ·  {o:the part} + {x:of} + {s:the thing}",
  diff: [
    ['the car of Dan', "Dan's car", "לאנשים → 's, והבעלים קודם."],
    ["my parents's house", "my parents' house", "רבים שנגמרים ב-s → רק גרש."],
    ['the movie end', 'the end of the movie', 'לדברים → of.'],
  ],
  tips: [
    "יחיד: the girl<b>'s</b> bag (התיק של הילדה)",
    "רבים עם s: the girls<b>'</b> bags (התיקים של הילדות) — רק גרש",
    "רבים חריגים: the children<b>'s</b> room · people<b>'s</b> ideas",
    "שני בעלים יחד: Dan and Noa<b>'s</b> apartment",
    "it's = it is · its = שלו/שלה (לדבר) — בלי גרש!",
  ],
  examples: [
    ["This is {s:Maya}{x:'s} {o:phone}.", 'זה הטלפון של מאיה.'],
    ["My {s:brother}{x:'s} {o:car} is red.", 'המכונית של אח שלי אדומה.'],
    ["The {s:students}{x:'} {o:exams} were easy.", 'המבחנים של התלמידים היו קלים.'],
    ['I didn\'t like {o:the end} {x:of} the book.', 'לא אהבתי את הסוף של הספר.'],
  ],
  items: [
    ['c', '?', ["This is my sister's room.", "This is the room of my sister.", "This is my sisters room."], 'זה החדר של אחותי.', "לאדם → 's."],
    ['c', '?', ["My parents' house is big.", "My parents's house is big.", "My parent's house is big."], 'הבית של ההורים שלי גדול.', 'parents (רבים עם s) → רק גרש.'],
    ['c', '?', ["The children's toys are everywhere.", "The childrens' toys are everywhere.", "The children toys are everywhere."], 'הצעצועים של הילדים בכל מקום.', "children (רבים חריג) → 's."],
    ['c', '?', ["I missed the beginning of the film.", "I missed the film's of beginning.", "I missed the film beginning of."], 'פספסתי את ההתחלה של הסרט.', 'לחלק של דבר → of.'],
    ['c', "The dog is eating ___ food.", ['its', "it's", 'it'], 'הכלב אוכל את האוכל שלו.', "its = שלו (בלי גרש)."],
    ['c', '?', ["This is Noa's bag.", "This is the bag of Noa.", "This is Noa bag."], 'זה התיק של נועה.', "לאדם → Noa's bag."],
    ['c', '?', ["The boys' room is upstairs.", "The boys's room is upstairs.", "The boys room's is upstairs."], 'החדר של הבנים למעלה.', "רבים שנגמרים ב-s → רק גרש: boys'."],
    ['b', 'הטלפון של דן על השולחן.', "Dan's phone is on the table.", ['of'], []],
    ['b', 'זה הסוף של הסיפור.', "This is the end of the story.", ["story's"], []],
    ['t', "כתבו עם 's", "the car of my father", "my father's car", [], ['of']],
    ['w', 'החדר של הילדים קטן.', "The children's room is small.", ["The kids' room is small."]],
  ],
});

/* ---------- כמתים ---------- */
G2T({
  id: 'n4', cat: 'nouns', title: 'all, both, each, every, either, neither', sub: 'כולם, שניהם, כל אחד, אף אחד',
  intro: 'מילים שאומרות <b>כמה</b> מתוך קבוצה. בעברית "כל" ו"שניהם" עושים הרבה עבודה; באנגלית יש מילה מדויקת לכל מצב: שניים → <b>both / either / neither</b>, הרבה → <b>all / every / each / none</b>.',
  formula: 'שניים: {x:both} (שניהם) · {x:either} (אחד מהשניים) · {x:neither} (אף אחד מהשניים)  ·  רבים: {x:all} · {x:every / each} + {o:יחיד} · {x:none}',
  diff: [
    ['Every students passed.', 'Every student passed.', 'every + יחיד.'],
    ['Both of them is here.', 'Both of them are here.', 'both = רבים.'],
    ["Neither of us didn't go.", 'Neither of us went.', 'neither כבר שלילה.'],
  ],
  tips: [
    '<b>every</b> / <b>each</b> + שם עצם ביחיד + פועל ביחיד: Every day <b>is</b> different.',
    '<b>all</b> + רבים: All the students <b>are</b> here.',
    '<b>both</b> = שניהם (חיובי) · <b>either</b> = אחד מהשניים / גם (בשלילה) · <b>neither</b> = אף אחד מהשניים',
    '<b>either ... or</b> = או... או · <b>neither ... nor</b> = לא... ולא',
    '<b>none of</b> = אף אחד מ- (מקבוצה גדולה)',
  ],
  examples: [
    ['{x:Both} my brothers live in Haifa.', 'שני האחים שלי גרים בחיפה.'],
    ['You can sit on {x:either} side.', 'אתה יכול לשבת בכל אחד מהצדדים.'],
    ['{x:Neither} answer is correct.', 'אף אחת משתי התשובות לא נכונה.'],
    ['{x:Every} room {v:has} a window.', 'בכל חדר יש חלון.'],
    ['{x:None of} my friends came.', 'אף אחד מהחברים שלי לא בא.'],
  ],
  items: [
    ['c', "___ my parents are teachers.", ['Both', 'Either', 'Every'], 'שני ההורים שלי מורים.', 'שניהם (חיובי) → both.'],
    ['c', "___ student has a laptop.", ['Every', 'All', 'Both'], 'לכל תלמיד יש מחשב נייד.', 'every + יחיד.'],
    ['c', "I like ___ of these songs. They are both great.", ['both', 'either', 'neither'], 'אני אוהב את שני השירים האלה. שניהם מעולים.', 'שניהם → both.'],
    ['c', "___ of the two movies was good. Both were boring.", ['Neither', 'Either', 'Both'], 'אף אחד משני הסרטים לא היה טוב. שניהם היו משעממים.', 'אף אחד מהשניים → neither.'],
    ['c', "You can pay ___ in cash or by card.", ['either', 'neither', 'both'], 'אפשר לשלם או במזומן או בכרטיס.', 'either ... or.'],
    ['c', "___ of my friends could come. They were all busy.", ['None', 'Neither', 'Every'], 'אף אחד מהחברים שלי לא יכול היה לבוא. כולם היו עסוקים.', 'מקבוצה גדולה → none of.'],
    ['e', "Every students must bring a book.", 'students', ['student', 'student\'s', 'studentes'], 'כל תלמיד חייב להביא ספר.', 'every + יחיד.'],
    ['e', "Both of my sisters is married.", 'is', ['are', 'was', 'be'], 'שתי האחיות שלי נשואות.', 'both = רבים → are.'],
    ['e', "All room has a balcony.", 'All', ['Every', 'Both', 'Many'], 'בכל חדר יש מרפסת.', 'room ביחיד + has → every.'],
    ['b', 'שני החברים שלי באו.', "Both my friends came.", ['Either'], ["Both of my friends came."]],
    ['w', 'אף אחד מהם לא ידע.', "None of them knew.", ["Neither of them knew.", "Nobody knew."]],
  ],
});

/* ---------- תואר הפועל ---------- */
G2T({
  id: 'a1', cat: 'adj', title: 'תואר או תואר הפועל: quick / quickly', sub: 'She sings beautifully',
  intro: '<b>תואר</b> מתאר <b>דבר</b> (a quick car). <b>תואר הפועל</b> מתאר <b>איך עושים</b> פעולה (he drives quickly) — ובדרך כלל מוסיפים לתואר <b>ly</b>. בעברית אומרים "הוא נוהג מהר" ו"הוא שר יפה" — באנגלית צריך drives <b>fast</b>, sings <b>beautifully</b>.',
  formula: '{o:תואר} + {s:דבר}: a careful driver  ·  {v:פועל} + {x:תואר הפועל}: drives carefully',
  diff: [
    ['She speaks English very good.', 'She speaks English very well.', 'good → well (איך היא מדברת).'],
    ['He drives careful.', 'He drives carefully.', 'איך הוא נוהג → ly.'],
    ['I feel badly.', 'I feel bad.', 'אחרי feel / look / be — תואר.'],
  ],
  tips: [
    'רוב המילים: slow → slow<b>ly</b> · careful → careful<b>ly</b> · quiet → quiet<b>ly</b>',
    'y → <b>ily</b>: easy → eas<b>ily</b>, happy → happ<b>ily</b>',
    'חריגים: good → <b>well</b> · fast → <b>fast</b> · hard → <b>hard</b> · late → <b>late</b> (hardly = כמעט לא!)',
    'אחרי be, feel, look, sound, taste, seem — <b>תואר</b>: You look tired. It sounds great.',
    'סדר: הפועל + המושא + תואר הפועל: She speaks English <b>well</b> (לא She speaks well English)',
  ],
  examples: [
    ['She {v:sings} {x:beautifully}.', 'היא שרה יפה.'],
    ['Please {v:drive} {x:slowly}. It\'s raining.', 'בבקשה תיסע לאט. יורד גשם.'],
    ['He {v:speaks} English very {x:well}.', 'הוא מדבר אנגלית טוב מאוד.'],
    ['You {v:look} {o:happy} today!', 'אתה נראה שמח היום!'],
  ],
  items: [
    ['c', "He plays the guitar very ___.", ['well', 'good', 'goodly'], 'הוא מנגן בגיטרה טוב מאוד.', 'איך הוא מנגן → well.'],
    ['c', "Please speak ___. The baby is sleeping.", ['quietly', 'quiet', 'quietful'], 'בבקשה דבר בשקט. התינוק ישן.', 'איך לדבר → quietly.'],
    ['c', "This soup tastes ___.", ['delicious', 'deliciously', 'deliciousness'], 'המרק הזה טעים.', 'אחרי taste → תואר.'],
    ['c', "She works very ___. She never stops.", ['hard', 'hardly', 'hardy'], 'היא עובדת מאוד קשה. היא אף פעם לא עוצרת.', 'hard (בלי ly). hardly = כמעט לא.'],
    ['c', "He passed the test ___.", ['easily', 'easy', 'easyly'], 'הוא עבר את המבחן בקלות.', 'easy → easily.'],
    ['c', '?', ["She speaks French very well.", "She speaks very well French.", "She speaks French very good."], 'היא מדברת צרפתית טוב מאוד.', 'פועל + מושא + well.'],
    ['e', "He drives very careful.", 'careful', ['carefully', 'carefuly', 'care'], 'הוא נוהג בזהירות רבה.', 'איך הוא נוהג → carefully.'],
    ['e', "You did that very good!", 'good', ['well', 'goodly', 'best'], 'עשית את זה מצוין!', 'איך עשית → well.'],
    ['e', "The music sounds loudly.", 'loudly', ['loud', 'louder', 'loudy'], 'המוזיקה נשמעת חזקה.', 'אחרי sound → תואר.'],
    ['b', 'היא שרה יפה מאוד.', "She sings very beautifully.", ['beautiful'], []],
    ['t', 'הפכו לתואר הפועל', "He is a slow driver.", "He drives slowly.", [], ['slow']],
    ['w', 'הוא רץ מהר.', "He runs fast.", ["He runs quickly."]],
  ],
});

/* ---------- too / enough / so / such ---------- */
G2T({
  id: 'a2', cat: 'adj', title: 'too, enough, so, such', sub: 'too hot · old enough · so nice · such a nice day',
  intro: 'ארבע מילים קטנות שמשנות הרבה: <b>too</b> = יותר מדי (בעיה). <b>enough</b> = מספיק — ובא <b>אחרי</b> התואר. <b>so</b> = כל כך + תואר. <b>such</b> = כזה / כל כך + (a) + תואר + שם עצם.',
  formula: '{x:too} + {o:תואר}  ·  {o:תואר} + {x:enough}  ·  {x:enough} + {s:שם עצם}  ·  {x:so} + {o:תואר}  ·  {x:such a} + {o:תואר} + {s:שם עצם}',
  diff: [
    ['He is enough old.', 'He is old enough.', 'enough אחרי התואר.'],
    ['It was so a nice day.', 'It was such a nice day.', 'לפני שם עצם → such.'],
    ['The coffee is very hot to drink.', 'The coffee is too hot to drink.', 'יותר מדי (אי אפשר) → too.'],
  ],
  tips: [
    '<b>too</b> = יותר מדי, יש בעיה: It\'s <b>too</b> expensive. I can\'t buy it.',
    '<b>very</b> = מאוד, בלי בעיה: It\'s <b>very</b> expensive, but I\'ll buy it.',
    'תואר + <b>enough</b>: tall enough · <b>enough</b> + שם עצם: enough money',
    '<b>so</b> + תואר: so beautiful · <b>such (a)</b> + תואר + שם עצם: such a beautiful city · such nice people',
    'too / enough + to + פועל: too tired <b>to</b> go · old enough <b>to</b> drive',
  ],
  examples: [
    ['This bag is {x:too} heavy. I can\'t carry it.', 'התיק הזה כבד מדי. אני לא יכול לשאת אותו.'],
    ['Are you old {x:enough} to drive?', 'אתה מספיק מבוגר כדי לנהוג?'],
    ['We don\'t have {x:enough} time.', 'אין לנו מספיק זמן.'],
    ['The view was {x:so} beautiful!', 'הנוף היה כל כך יפה!'],
    ['It was {x:such a} great party!', 'זאת הייתה מסיבה כל כך מעולה!'],
  ],
  items: [
    ['c', "This coffee is ___ hot. I can't drink it.", ['too', 'very', 'enough'], 'הקפה הזה חם מדי. אני לא יכול לשתות אותו.', 'יש בעיה → too.'],
    ['c', "He isn't old ___ to drive.", ['enough', 'too', 'so'], 'הוא לא מספיק מבוגר כדי לנהוג.', 'תואר + enough.'],
    ['c', "We don't have ___ chairs for everyone.", ['enough', 'too', 'such'], 'אין לנו מספיק כיסאות לכולם.', 'enough + שם עצם.'],
    ['c', "It was ___ a funny movie!", ['such', 'so', 'too'], 'זה היה סרט כל כך מצחיק!', 'a + תואר + שם עצם → such.'],
    ['c', "The test was ___ easy!", ['so', 'such', 'enough'], 'המבחן היה כל כך קל!', 'רק תואר → so.'],
    ['c', "They are ___ nice people.", ['such', 'so', 'too'], 'הם אנשים כל כך נחמדים.', 'תואר + שם עצם ברבים → such (בלי a).'],
    ['c', '?', ["She is tall enough to play basketball.", "She is enough tall to play basketball.", "She is tall to enough play basketball."], 'היא מספיק גבוהה כדי לשחק כדורסל.', 'enough בא אחרי התואר: tall enough.'],
    ['e', "It was so a beautiful day.", 'so', ['such', 'too', 'very'], 'זה היה יום כל כך יפה.', 'לפני a + שם עצם → such.'],
    ['e', "I am very tired to go out tonight.", 'very', ['too', 'so', 'enough'], 'אני עייף מדי כדי לצאת הערב.', 'יש בעיה → too.'],
    ['b', 'התיק הזה כבד מדי.', "This bag is too heavy.", ['enough'], []],
    ['t', 'כתבו עם such', "The city is so beautiful.", "It is such a beautiful city.", [], ['so']],
    ['w', 'אין לי מספיק כסף.', "I don't have enough money.", ["I do not have enough money."]],
  ],
});

/* ---------- -ed / -ing ---------- */
G2T({
  id: 'a3', cat: 'adj', title: 'bored או boring?', sub: 'תארים עם ed ו-ing',
  intro: 'אחד הבלבולים הנפוצים: <b>-ed</b> מתאר מה <b>אני מרגיש</b> (I\'m bored = משעמם לי), ו-<b>-ing</b> מתאר את <b>הדבר שגורם</b> להרגשה (The movie is boring = הסרט משעמם). אם תגיד I\'m boring — אמרת "אני בן אדם משעמם" 😅',
  formula: '{s:אדם} + {a:be} + {o:...ed} (מרגיש)  ·  {s:דבר} + {a:be} + {o:...ing} (גורם)',
  diff: [
    ["I'm boring in class.", "I'm bored in class.", 'מה שאני מרגיש → bored.'],
    ['The news was very surprised.', 'The news was very surprising.', 'החדשות גורמות להפתעה → surprising.'],
    ["I'm interesting in music.", "I'm interested in music.", 'interested in = מתעניין ב-.'],
  ],
  tips: [
    'bored / boring · tired / tiring · interested / interesting · excited / exciting',
    'surprised / surprising · confused / confusing · worried / worrying · annoyed / annoying',
    'אדם יכול להיות גם ing: He is <b>boring</b> = הוא אדם משעמם (גורם לשעמום אצל אחרים)',
    'מילות יחס: interested <b>in</b> · excited <b>about</b> · tired <b>of</b> · worried <b>about</b>',
  ],
  examples: [
    ['I\'m so {o:tired}. It was a {o:tiring} day.', 'אני כל כך עייף. זה היה יום מעייף.'],
    ['She\'s {o:excited} about the trip.', 'היא נרגשת לקראת הטיול.'],
    ['This book is really {o:interesting}.', 'הספר הזה ממש מעניין.'],
    ['We were {o:confused} by the instructions.', 'ההוראות בלבלו אותנו.'],
  ],
  items: [
    ['c', "The lesson was so ___ that I fell asleep.", ['boring', 'bored', 'bore'], 'השיעור היה כל כך משעמם שנרדמתי.', 'השיעור גורם → boring.'],
    ['c', "I'm ___ in learning Spanish.", ['interested', 'interesting', 'interest'], 'אני מתעניין בללמוד ספרדית.', 'מה שאני מרגיש → interested in.'],
    ['c', "We were ___ when we heard the news.", ['surprised', 'surprising', 'surprise'], 'הופתענו כששמענו את החדשות.', 'מה שהרגשנו → surprised.'],
    ['c', "The trip was long and ___.", ['tiring', 'tired', 'tire'], 'הטיול היה ארוך ומעייף.', 'הטיול גורם → tiring.'],
    ['c', "She's very ___ about her new job.", ['excited', 'exciting', 'excite'], 'היא מאוד נרגשת מהעבודה החדשה.', 'מה שהיא מרגישה → excited.'],
    ['e', "I'm very boring. Let's do something!", 'boring', ['bored', 'bore', 'bores'], 'משעמם לי. בוא נעשה משהו!', 'מה שאני מרגיש → bored.'],
    ['e', "The movie was very excited.", 'excited', ['exciting', 'excite', 'excitedly'], 'הסרט היה מאוד מרגש.', 'הסרט גורם → exciting.'],
    ['e', "These instructions are confused.", 'confused', ['confusing', 'confuse', 'confusion'], 'ההוראות האלה מבלבלות.', 'ההוראות גורמות → confusing.'],
    ['b', 'אני מאוד עייף.', "I am very tired.", ['tiring'], ["I'm very tired."]],
    ['b', 'הסרט היה מעניין.', "The movie was interesting.", ['interested'], ["The film was interesting."]],
    ['w', 'משעמם לי.', "I'm bored.", ["I am bored."]],
  ],
});
