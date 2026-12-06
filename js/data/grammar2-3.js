'use strict';
/* דקדוק — פעלים מיוחדים ומשפטים מורכבים (המבנה מתואר ב-grammar2-1.js) */

/* ---------- gerund / infinitive ---------- */
G2T({
  id: 'v1', cat: 'verbs', title: 'enjoy doing או want to do?', sub: 'פועל + ing או פועל + to',
  intro: 'כשפועל בא אחרי פועל אחר, באנגלית הוא מקבל צורה של <b>ing</b> או של <b>to + פועל</b> — וזה תלוי בפועל הראשון. בעברית תמיד אומרים "אני אוהב לשחק", "אני רוצה לנסוע", ולכן צריך פשוט ללמוד אילו פעלים לוקחים מה.',
  formula: '{v:enjoy / finish / mind / avoid / keep} + {o:...ing}  ·  {v:want / need / decide / hope / plan} + {o:to + פועל}',
  diff: [
    ['I enjoy to swim.', 'I enjoy swimming.', 'enjoy + ing.'],
    ['I want going home.', 'I want to go home.', 'want + to.'],
    ['I am interested in learn English.', 'I am interested in learning English.', 'אחרי מילת יחס — תמיד ing.'],
  ],
  tips: [
    '+ ing: enjoy, finish, mind, avoid, keep, stop, practice, suggest, miss, can\'t stand',
    '+ to: want, need, decide, hope, plan, agree, promise, learn, would like, forget',
    'אחרי <b>מילת יחס</b> (in, about, of, at, without, before, after) — תמיד <b>ing</b>: good <b>at</b> swimming',
    'like / love / hate / start — גם וגם: I like swimming = I like to swim',
    'stop + ing = להפסיק לעשות · stop + to = לעצור כדי לעשות',
  ],
  examples: [
    ['I {v:enjoy} {o:cooking} for my friends.', 'אני נהנה לבשל לחברים שלי.'],
    ['She {v:decided} {o:to study} medicine.', 'היא החליטה ללמוד רפואה.'],
    ['Do you {v:mind} {o:opening} the window?', 'אכפת לך לפתוח את החלון?'],
    ['I\'m thinking {x:about} {o:buying} a new phone.', 'אני חושב על לקנות טלפון חדש.'],
  ],
  items: [
    ['c', "I really enjoy ___ in the sea.", ['swimming', 'to swim', 'swim'], 'אני מאוד נהנה לשחות בים.', 'enjoy + ing.'],
    ['c', "We decided ___ a new car.", ['to buy', 'buying', 'buy'], 'החלטנו לקנות מכונית חדשה.', 'decide + to.'],
    ['c', "Have you finished ___ your homework?", ['doing', 'to do', 'do'], 'סיימת להכין שיעורי בית?', 'finish + ing.'],
    ['c', "I hope ___ you soon.", ['to see', 'seeing', 'see'], 'אני מקווה לראות אותך בקרוב.', 'hope + to.'],
    ['c', "She's good at ___ problems.", ['solving', 'to solve', 'solve'], 'היא טובה בפתרון בעיות.', 'אחרי at (מילת יחס) → ing.'],
    ['c', "Would you mind ___ the door?", ['closing', 'to close', 'close'], 'אכפת לך לסגור את הדלת?', 'mind + ing.'],
    ['e', "I want going to the beach.", 'going', ['to go', 'go', 'went'], 'אני רוצה ללכת לים.', 'want + to.'],
    ['e', "I enjoy cook for my family.", 'cook', ['cooking', 'to cook', 'cooked'], 'אני נהנה לבשל למשפחה שלי.', 'enjoy + ing.'],
    ['e', "Thank you for help me.", 'help', ['helping', 'to help', 'helped'], 'תודה שעזרת לי.', 'אחרי for → ing.'],
    ['b', 'אני רוצה ללמוד לנהוג.', "I want to learn to drive.", ['driving'], []],
    ['b', 'היא הפסיקה לעשן.', "She stopped smoking.", ['to'], []],
    ['w', 'אני נהנה לקרוא.', "I enjoy reading.", ["I enjoy reading books."]],
  ],
});

/* ---------- phrasal verbs ---------- */
G2T({
  id: 'v2', cat: 'verbs', title: 'Phrasal verbs: פועל + מילית', sub: 'get up · look for · give up · turn on',
  intro: 'Phrasal verb הוא פועל + מילה קטנה (up, on, off, out, for...), שביחד יוצרים <b>משמעות חדשה</b>: look = להסתכל, אבל look <b>for</b> = לחפש, look <b>after</b> = לשמור על. בדיבור משתמשים בהם כל הזמן, ולכן כדאי ללמוד אותם כמו מילים חדשות.',
  formula: '{v:get} + {x:up} = לקום  ·  {v:look} + {x:for} = לחפש  ·  {v:turn} + {x:on / off} = להדליק / לכבות',
  diff: [
    ['I search my keys.', "I'm looking for my keys.", '"לחפש" בדיבור — look for.'],
    ['Open the light.', 'Turn on the light.', '"לפתוח אור" — turn on.'],
    ['Turn off it.', 'Turn it off.', 'כינוי (it, them) בא באמצע.'],
  ],
  tips: [
    'get up = לקום · wake up = להתעורר · go out = לצאת (לבלות) · come back = לחזור',
    'look for = לחפש · look after = לשמור על · find out = לגלות · give up = לוותר',
    'turn on / off = להדליק / לכבות · put on = ללבוש · take off = להוריד (בגד) / להמריא',
    'pick up = להרים / לאסוף · call back = לחזור (בטלפון) · figure out = להבין / לפתור',
    'עם כינוי — באמצע: turn <b>it</b> off · pick <b>me</b> up (לא pick up me)',
  ],
  examples: [
    ['I {v:get} {x:up} at seven every day.', 'אני קם בשבע כל יום.'],
    ['Can you {v:look} {x:after} my dog this weekend?', 'אתה יכול לשמור על הכלב שלי בסוף השבוע?'],
    ['Don\'t {v:give} {x:up}! You can do it.', 'אל תוותר! אתה יכול.'],
    ['It\'s cold. {v:Put} your coat {x:on}.', 'קר. תלבש את המעיל.'],
  ],
  items: [
    ['c', "Can you ___ the light? It's dark.", ['turn on', 'open', 'turn up'], 'אתה יכול להדליק את האור? חשוך.', 'להדליק → turn on.'],
    ['c', "I'm ___ my glasses. Have you seen them?", ['looking for', 'looking after', 'looking at'], 'אני מחפש את המשקפיים שלי. ראית אותם?', 'לחפש → look for.'],
    ['c', "The exam is hard, but don't ___.", ['give up', 'give in', 'get up'], 'המבחן קשה, אבל אל תוותר.', 'לוותר → give up.'],
    ['c', "Who will ___ the kids while we're away?", ['look after', 'look for', 'look up'], 'מי ישמור על הילדים כשאנחנו לא פה?', 'לשמור על → look after.'],
    ['c', "I'll ___ you ___ at the station at six.", ['pick ... up', 'take ... off', 'look ... for'], 'אאסוף אותך בתחנה בשש.', 'לאסוף → pick up (הכינוי באמצע).'],
    ['c', '?', ["Turn it off, please.", "Turn off it, please.", "Off turn it, please."], 'תכבה את זה, בבקשה.', 'כינוי באמצע: turn it off.'],
    ['e', "Please open the TV.", 'open', ['turn on', 'put on', 'take on'], 'בבקשה תדליק את הטלוויזיה.', 'להדליק מכשיר → turn on.'],
    ['e', "I wake up at seven, but I get down at eight.", 'down', ['up', 'out', 'off'], 'אני מתעורר בשבע, אבל קם בשמונה.', 'לקום → get up.'],
    ['b', 'אני צריך לגלות מה קרה.', "I need to find out what happened.", ['search'], []],
    ['b', 'תלבש את המעיל שלך.', "Put on your coat.", ['wear'], ["Put your coat on."]],
    ['w', 'אל תוותר!', "Don't give up!", ["Do not give up!"]],
  ],
});

/* ---------- must / might / can't (השערה) ---------- */
G2T({
  id: 'v3', cat: 'verbs', course: 'u21', title: 'השערות: must, might, can\'t (have)', sub: 'He must be tired · She might have forgotten',
  intro: 'כשלא בטוחים במשהו ומנחשים לפי הסימנים: <b>must</b> = בטח (כמעט בטוח שכן), <b>might / may / could</b> = אולי, <b>can\'t</b> = בטח שלא. על העבר מוסיפים <b>have + V3</b>: He must <b>have left</b> = הוא בטח יצא.',
  formula: 'הווה: {a:must / might / can\'t} + {v:פועל}  ·  עבר: {a:must / might / can\'t} + {a:have} + {v:V3}',
  diff: [
    ['He must to be tired.', 'He must be tired.', 'אחרי must — בלי to.'],
    ["She mustn't be at home — the lights are off.", "She can't be at home — the lights are off.", 'בטח שלא → can\'t (לא mustn\'t).'],
    ['He must forgot.', 'He must have forgotten.', 'על העבר → must have + V3.'],
  ],
  tips: [
    '<b>must</b> = בטוח ב-90% שכן: You\'ve been working all day. You <b>must</b> be tired.',
    '<b>might / may / could</b> = אולי (50%): Take an umbrella. It <b>might</b> rain.',
    '<b>can\'t</b> = בטוח שלא: That <b>can\'t</b> be true!',
    'עבר: must <b>have gone</b> · might <b>have lost</b> · can\'t <b>have seen</b>',
    'בדיבור: must\'ve, might\'ve, could\'ve',
  ],
  examples: [
    ['You {a:must} {v:be} hungry after the trip.', 'אתה בטח רעב אחרי הטיול.'],
    ['I\'m not sure. It {a:might} {v:be} in the car.', 'אני לא בטוח. אולי זה באוטו.'],
    ['That {a:can\'t} {v:be} Dan. He\'s in London.', 'זה לא יכול להיות דן. הוא בלונדון.'],
    ['She\'s late. She {a:must have} {v:missed} the bus.', 'היא מאחרת. היא בטח פספסה את האוטובוס.'],
  ],
  items: [
    ['c', "You haven't eaten all day. You ___ be hungry.", ['must', "can't", 'might not'], 'לא אכלת כל היום. אתה בטח רעב.', 'כמעט בטוח שכן → must.'],
    ['c', "That ___ be true. It's impossible!", ["can't", 'must', 'might'], 'זה לא יכול להיות נכון. זה בלתי אפשרי!', 'בטוח שלא → can\'t.'],
    ['c', "Take a coat. It ___ get cold tonight.", ['might', "can't", 'must not'], 'קח מעיל. אולי יהיה קר הלילה.', 'אולי → might.'],
    ['c', "The ground is wet. It must ___ rained.", ['have', 'has', 'had'], 'הקרקע רטובה. בטח ירד גשם.', 'על העבר → must have + V3.'],
    ['c', "I can't find my keys. I might have ___ them at work.", ['left', 'leave', 'leaving'], 'אני לא מוצא את המפתחות. אולי השארתי אותם בעבודה.', 'might have + V3.'],
    ['e', "He must to be at home.", 'to', ['', 'be', 'have'], 'הוא בטח בבית.', 'אחרי must — בלי to.'],
    ['e', "She can't have saw the message.", 'saw', ['seen', 'see', 'seeing'], 'היא בטח לא ראתה את ההודעה.', 'can\'t have + V3 (seen).'],
    ['e', "You must have forget to lock the door.", 'forget', ['forgotten', 'forgot', 'forgetting'], 'בטח שכחת לנעול את הדלת.', 'must have + V3.'],
    ['b', 'הוא בטח עייף.', "He must be tired.", ['to'], []],
    ['b', 'אולי היא שכחה.', "She might have forgotten.", ['forgot'], ["She may have forgotten."]],
    ['w', 'זה לא יכול להיות!', "That can't be true!", ["That cannot be true!", "It can't be!", "It cannot be!", "That can't be!"]],
  ],
});

/* ---------- question tags ---------- */
G2T({
  id: 'v4', cat: 'verbs', title: 'Question tags: ..., isn\'t it?', sub: '"נכון?" בסוף המשפט',
  intro: 'בעברית מוסיפים "נכון?" או "לא?" בסוף משפט. באנגלית בונים שאלה קטנה מ<b>פועל העזר</b> של המשפט ו<b>הנושא</b>: משפט חיובי → שאלה שלילית, ומשפט שלילי → שאלה חיובית.',
  formula: '{o:משפט חיובי}, {a:פועל עזר + n\'t} + {s:כינוי}?  ·  {o:משפט שלילי}, {a:פועל עזר} + {s:כינוי}?',
  diff: [
    ["It's nice, no?", "It's nice, isn't it?", '"נכון?" → isn\'t it?'],
    ['You like pizza, isn\'t it?', "You like pizza, don't you?", 'פועל רגיל בהווה → do.'],
    ["She didn't come, didn't she?", "She didn't come, did she?", 'שלילי → tag חיובי.'],
  ],
  tips: [
    'be: It\'s cold, <b>isn\'t it</b>? · You\'re tired, <b>aren\'t you</b>?',
    'Present Simple: You live here, <b>don\'t you</b>? · She works here, <b>doesn\'t she</b>?',
    'Past Simple: They left, <b>didn\'t they</b>? · will / can: You\'ll come, <b>won\'t you</b>? · He can swim, <b>can\'t he</b>?',
    'בשלילה — tag חיובי: You don\'t smoke, <b>do you</b>?',
    'מיוחד: I\'m right, <b>aren\'t I</b>? · Let\'s go, <b>shall we</b>?',
  ],
  examples: [
    ['It\'s a beautiful day, {a:isn\'t} {s:it}?', 'יום יפה, נכון?'],
    ['You speak Hebrew, {a:don\'t} {s:you}?', 'אתה מדבר עברית, נכון?'],
    ['She didn\'t call, {a:did} {s:she}?', 'היא לא התקשרה, נכון?'],
    ['We can meet tomorrow, {a:can\'t} {s:we}?', 'אנחנו יכולים להיפגש מחר, נכון?'],
  ],
  items: [
    ['c', "It's very hot today, ___?", ["isn't it", "is it", "doesn't it"], 'חם מאוד היום, נכון?', 'חיובי עם is → isn\'t it.'],
    ['c', "You live in Haifa, ___?", ["don't you", "aren't you", "do you"], 'אתה גר בחיפה, נכון?', 'Present Simple חיובי → don\'t you.'],
    ['c', "She works with you, ___?", ["doesn't she", "don't she", "isn't she"], 'היא עובדת איתך, נכון?', 'she + פועל רגיל → doesn\'t she.'],
    ['c', "They didn't call, ___?", ['did they', "didn't they", 'do they'], 'הם לא התקשרו, נכון?', 'שלילי → tag חיובי.'],
    ['c', "You can drive, ___?", ["can't you", "don't you", "can you"], 'אתה יודע לנהוג, נכון?', 'can → can\'t you.'],
    ['c', "We went to the same school, ___?", ["didn't we", "don't we", "weren't we"], 'למדנו באותו בית ספר, נכון?', 'Past Simple → didn\'t.'],
    ['e', "You like coffee, aren't you?", "aren't", ["don't", "doesn't", "isn't"], 'אתה אוהב קפה, נכון?', 'like = פועל רגיל → don\'t you.'],
    ['e', "He isn't here, does he?", 'does', ['is', "isn't", "doesn't"], 'הוא לא פה, נכון?', 'המשפט עם is (לא do), והוא שלילי → is he.'],
    ['b', 'זה טוב, נכון?', "It's good, isn't it?", ['no'], ["It is good, isn't it?"]],
    ['w', 'אתה בא מחר, נכון?', "You're coming tomorrow, aren't you?", ["You are coming tomorrow, aren't you?", "You will come tomorrow, won't you?"]],
  ],
});

/* ---------- דיבור עקיף ---------- */
G2T({
  id: 's1', cat: 'complex', title: 'דיבור עקיף: He said that...', sub: 'לספר מה מישהו אמר',
  intro: 'כשמספרים מה מישהו אמר, בעברית לא משנים את הזמן: "הוא אמר שהוא עייף". באנגלית, אחרי <b>said</b> / <b>told</b> הזמן בדרך כלל <b>"זז אחורה"</b>: "I am tired" → He said that he <b>was</b> tired. ומשנים גם כינויים (I → he) וזמנים (tomorrow → the next day).',
  formula: 'am/is → {a:was}  ·  {v:Present Simple} → {v:Past Simple}  ·  {a:will} → {a:would}  ·  {a:can} → {a:could}  ·  {v:Past} → {a:had} + {v:V3}',
  diff: [
    ['He said me that he is tired.', 'He told me that he was tired.', 'say — בלי me; tell + מישהו. והזמן זז אחורה.'],
    ['She said she will come.', 'She said she would come.', 'will → would.'],
    ['He asked me where do I live.', 'He asked me where I lived.', 'בשאלה עקיפה — סדר של משפט רגיל.'],
  ],
  tips: [
    '<b>say</b> (something): He said that... · <b>tell</b> + מישהו: He told <b>me</b> that...',
    '"I like it" → She said (that) she <b>liked</b> it · "I\'ll help" → He said he <b>would</b> help',
    '"I can\'t swim" → She said she <b>couldn\'t</b> swim · "I saw it" → He said he <b>had seen</b> it',
    'שאלות: "Are you OK?" → He asked <b>if</b> I was OK · "Where do you live?" → He asked where I <b>lived</b>',
    'זמנים ומקומות: tomorrow → the next day · here → there · now → then',
  ],
  examples: [
    ['"I\'m busy." → She {v:said} that she {a:was} busy.', 'היא אמרה שהיא עסוקה.'],
    ['"I will call you." → He {v:told} me he {a:would} call me.', 'הוא אמר לי שהוא יתקשר אליי.'],
    ['"Do you like it?" → She {v:asked} {x:if} I {v:liked} it.', 'היא שאלה אם אני אוהב את זה.'],
  ],
  items: [
    ['c', '"I am hungry." → She said that she ___ hungry.', ['was', 'is', 'were'], 'היא אמרה שהיא רעבה.', 'am → was.'],
    ['c', '"I will help you." → He said he ___ help me.', ['would', 'will', 'can'], 'הוא אמר שהוא יעזור לי.', 'will → would.'],
    ['c', "She ___ me that she was moving to Tel Aviv.", ['told', 'said', 'asked'], 'היא סיפרה לי שהיא עוברת לתל אביב.', 'tell + מישהו → told me.'],
    ['c', "He ___ that the movie was great.", ['said', 'told', 'told to'], 'הוא אמר שהסרט היה מעולה.', 'בלי "מישהו" → said.'],
    ['c', '"Are you tired?" → She asked me ___ I was tired.', ['if', 'that', 'are'], 'היא שאלה אותי אם אני עייף.', 'שאלת כן/לא → if.'],
    ['c', '?', ["He asked me where I worked.", "He asked me where do I work.", "He asked me where did I work."], 'הוא שאל אותי איפה אני עובד.', 'בשאלה עקיפה — בלי do, סדר רגיל.'],
    ['e', "She said me that she was late.", 'said', ['told', 'asked', 'say'], 'היא אמרה לי שהיא מאחרת.', 'אם יש "לי" → told me.'],
    ['e', "She said she will call me, but she didn't.", 'will', ['would', 'can', 'does'], 'היא אמרה שהיא תתקשר אליי, אבל היא לא התקשרה.', 'בדיבור עקיף על העבר: will → would.'],
    ['b', 'הוא אמר לי שהוא עייף.', "He told me that he was tired.", ['said'], ["He told me he was tired."]],
    ['t', 'הפכו לדיבור עקיף: She said that...', "I like this song.", "She said that she liked that song.", ["She said she liked that song.", "She said that she liked this song.", "She said she liked this song."], ['like']],
    ['w', 'היא שאלה אם אני רוצה לבוא.', "She asked if I wanted to come.", ["She asked me if I wanted to come.", "She asked whether I wanted to come."]],
  ],
});

/* ---------- תנאי שלישי ו-wish ---------- */
G2T({
  id: 's2', cat: 'complex', course: 'u23', title: 'תנאי שלישי ו-wish', sub: 'If I had known... · I wish I had...',
  intro: 'לדבר על <b>עבר שלא קרה</b> ("אם הייתי יודע, הייתי בא") — <b>If + had + V3, would have + V3</b>. ומשאלות: על ההווה — <b>I wish + עבר</b> ("הלוואי שהיה לי"), ועל העבר — <b>I wish + had + V3</b> ("הלוואי שהייתי").',
  formula: '{x:If} + {a:had} + {v:V3}, {s:נושא} + {a:would have} + {v:V3}  ·  {x:I wish} + {v:עבר} (עכשיו)  ·  {x:I wish} + {a:had} + {v:V3} (עבר)',
  diff: [
    ['If I knew, I would come. (על אתמול)', 'If I had known, I would have come.', 'עבר שלא קרה → had known / would have come.'],
    ['I wish I have a car.', 'I wish I had a car.', 'wish על ההווה → עבר.'],
    ['If I would have studied, I would have passed.', 'If I had studied, I would have passed.', 'בחלק של if — had, לא would.'],
  ],
  tips: [
    'סוג 3 (עבר דמיוני): If I <b>had left</b> earlier, I <b>wouldn\'t have missed</b> the bus.',
    'קיצורים: I\'d have = I would have · If I\'d known = If I had known',
    'wish על ההווה: I wish I <b>were</b> taller · I wish I <b>had</b> more time · I wish I <b>could</b> fly',
    'wish על העבר (חרטה): I wish I <b>had studied</b> more · I wish I <b>hadn\'t said</b> that',
    'עדינות: <b>If only</b> = הלוואי (חזק יותר): If only I had listened!',
  ],
  examples: [
    ['{x:If} I {a:had} {v:known}, I {a:would have} {v:helped} you.', 'אם הייתי יודע, הייתי עוזר לך.'],
    ['{x:If} we {a:hadn\'t} {v:missed} the bus, we {a:would have} {v:arrived} on time.', 'אם לא היינו מפספסים את האוטובוס, היינו מגיעים בזמן.'],
    ['{x:I wish} I {v:had} more free time.', 'הלוואי שהיה לי יותר זמן פנוי.'],
    ['{x:I wish} I {a:had} {v:studied} harder.', 'הלוואי שהייתי לומד יותר קשה.'],
  ],
  items: [
    ['c', "If I ___ about the party, I would have come.", ['had known', 'knew', 'would know'], 'אם הייתי יודע על המסיבה, הייתי בא.', 'עבר דמיוני → had + V3.'],
    ['c', "If she had studied, she ___ the exam.", ['would have passed', 'would pass', 'had passed'], 'אם היא הייתה לומדת, היא הייתה עוברת את המבחן.', 'would have + V3.'],
    ['c', "I wish I ___ a bigger apartment.", ['had', 'have', 'will have'], 'הלוואי שהייתה לי דירה גדולה יותר.', 'wish על ההווה → עבר.'],
    ['c', "I wish I ___ that. I'm sorry.", ["hadn't said", "didn't say", "don't say"], 'הלוואי שלא הייתי אומר את זה. סליחה.', 'חרטה על העבר → hadn\'t + V3.'],
    ['c', "I wish I ___ speak Japanese.", ['could', 'can', 'will'], 'הלוואי שהייתי יודע לדבר יפנית.', 'wish + could.'],
    ['e', "If I left earlier, I would have caught the train.", 'left', ['had left', 'have left', 'would leave'], 'אם הייתי יוצא מוקדם יותר, הייתי תופס את הרכבת.', 'עבר שלא קרה: בחלק של if → had + V3.'],
    ['e', "I wish I have more money.", 'have', ['had', 'has', 'having'], 'הלוואי שהיה לי יותר כסף.', 'wish על ההווה → had.'],
    ['e', "If you had told me, I would have help you.", 'help', ['helped', 'helping', 'helps'], 'אם היית אומר לי, הייתי עוזר לך.', 'would have + V3.'],
    ['b', 'הלוואי שהייתי לומד יותר.', "I wish I had studied more.", ['have'], []],
    ['t', 'שנו לעבר שלא קרה (תנאי שלישי)', "If I see him, I will tell him.", "If I had seen him, I would have told him.", [], ['will']],
    ['w', 'הלוואי שהיה לי זמן.', "I wish I had time.", ["I wish I had more time.", "I wish I had the time."]],
  ],
});

/* ---------- שאלות עקיפות ---------- */
G2T({
  id: 's3', cat: 'complex', course: 'u16', title: 'שאלות מנומסות: Can you tell me where...?', sub: 'סדר מילים בשאלה עקיפה',
  intro: 'כדי לשאול בנימוס מתחילים ב-<b>Can you tell me...? / Do you know...?</b> — ואז החלק השני בנוי כמו <b>משפט רגיל</b>, בלי do ובלי היפוך: Where <b>is</b> the station? → Can you tell me where the station <b>is</b>?',
  formula: '{x:Can you tell me / Do you know} + {q:מילת שאלה} + {s:נושא} + {v:פועל}?  ·  שאלת כן/לא: {x:...} + {q:if} + {s:נושא} + {v:פועל}?',
  diff: [
    ['Do you know where is the bank?', 'Do you know where the bank is?', 'סדר של משפט רגיל: the bank is.'],
    ['Can you tell me what time does the train leave?', 'Can you tell me what time the train leaves?', 'בלי does — leaves.'],
    ['Do you know is she coming?', 'Do you know if she is coming?', 'שאלת כן/לא → if.'],
  ],
  tips: [
    'Where <b>is</b> it? → Do you know where it <b>is</b>?',
    'What time <b>does</b> it start? → Can you tell me what time it <b>starts</b>?',
    'Where <b>did</b> he go? → Do you know where he <b>went</b>?',
    'Is it open? → Do you know <b>if</b> it is open?',
    'אותו סדר גם אחרי I don\'t know: I don\'t know where he <b>lives</b>.',
  ],
  examples: [
    ['{x:Can you tell me} {q:where} {s:the toilet} {v:is}?', 'אתה יכול להגיד לי איפה השירותים?'],
    ['{x:Do you know} {q:what time} {s:the shop} {v:opens}?', 'אתה יודע באיזו שעה החנות נפתחת?'],
    ['{x:Do you know} {q:if} {s:he} {v:is} at home?', 'אתה יודע אם הוא בבית?'],
    ['I don\'t know {q:where} {s:I} {v:put} my keys.', 'אני לא יודע איפה שמתי את המפתחות.'],
  ],
  items: [
    ['c', '?', ["Do you know where the station is?", "Do you know where is the station?", "Do you know where does the station?"], 'אתה יודע איפה התחנה?', 'סדר רגיל: the station is.'],
    ['c', '?', ["Can you tell me what time the movie starts?", "Can you tell me what time does the movie start?", "Can you tell me what time starts the movie?"], 'אתה יכול להגיד לי מתי הסרט מתחיל?', 'בלי does: the movie starts.'],
    ['c', "Do you know ___ the shop is open today?", ['if', 'that', 'is'], 'אתה יודע אם החנות פתוחה היום?', 'שאלת כן/לא → if.'],
    ['c', '?', ["I don't know where he lives.", "I don't know where does he live.", "I don't know where lives he."], 'אני לא יודע איפה הוא גר.', 'סדר רגיל: he lives.'],
    ['c', '?', ["Do you know where she went?", "Do you know where did she go?", "Do you know where she did go?"], 'אתה יודע לאן היא הלכה?', 'בלי did: she went.'],
    ['c', '?', ["Can you tell me where the bank is?", "Can you tell me where is the bank?", "Can you tell me where does the bank is?"], 'אתה יכול להגיד לי איפה הבנק?', 'בסדר רגיל ה-is עובר לסוף: where the bank is.'],
    ['b', 'אתה יודע איפה היא גרה?', "Do you know where she lives?", ['does'], []],
    ['b', 'אתה יכול להגיד לי מה השעה?', "Can you tell me what time it is?", ['is it'], []],
    ['t', 'שאלו בנימוס: Do you know...', "Where is the hospital?", "Do you know where the hospital is?", [], []],
    ['t', 'שאלו בנימוס: Can you tell me...', "When does the bus come?", "Can you tell me when the bus comes?", [], []],
    ['w', 'אתה יודע אם הוא בבית?', "Do you know if he is at home?", ["Do you know if he's at home?", "Do you know whether he is at home?", "Do you know if he is home?"]],
  ],
});

/* ---------- make / let / have ---------- */
G2T({
  id: 's4', cat: 'complex', title: 'make / let / have / get someone do', sub: 'לגרום, להרשות, לדאוג שמישהו יעשה',
  intro: '<b>make</b> someone do = לגרום / להכריח. <b>let</b> someone do = להרשות. <b>have</b> something done = לדאוג שמישהו (מקצועי) יעשה בשבילך. אחרי make ו-let בא פועל <b>בסיסי בלי to</b> — וזו הטעות הנפוצה.',
  formula: '{v:make / let} + {s:מישהו} + {v:פועל בסיסי}  ·  {v:have / get} + {o:משהו} + {v:V3}  ·  {v:want / ask / tell} + {s:מישהו} + {v:to + פועל}',
  diff: [
    ['My boss made me to stay late.', 'My boss made me stay late.', 'make + פועל בלי to.'],
    ['Let me to help you.', 'Let me help you.', 'let + פועל בלי to.'],
    ['I cut my hair at the hairdresser.', 'I had my hair cut.', 'מישהו אחר עשה → have + V3.'],
  ],
  tips: [
    'make me <b>laugh</b> · let him <b>go</b> · help me <b>carry</b> (help — עם to או בלי)',
    'אבל: want / ask / tell / allow + מישהו + <b>to</b>: She asked me <b>to</b> wait.',
    'have / get something done: I\'m <b>having</b> my car <b>fixed</b>. · I need to <b>get</b> my phone <b>repaired</b>.',
    '"Let\'s" = let us — הצעה: Let\'s go!',
  ],
  examples: [
    ['This movie always {v:makes} {s:me} {v:cry}.', 'הסרט הזה תמיד גורם לי לבכות.'],
    ['My parents {v:let} {s:me} {v:stay} out late.', 'ההורים שלי מרשים לי להישאר בחוץ עד מאוחר.'],
    ['I {v:had} {o:my car} {v:washed} yesterday.', 'שטפו לי את המכונית אתמול (נתתי לשטוף).'],
    ['She {v:asked} {s:me} {v:to call} her.', 'היא ביקשה ממני להתקשר אליה.'],
  ],
  items: [
    ['c', "The teacher made us ___ the test again.", ['take', 'to take', 'taking'], 'המורה גרם לנו לעשות את המבחן שוב.', 'make + פועל בלי to.'],
    ['c', "My parents don't let me ___ my phone at dinner.", ['use', 'to use', 'using'], 'ההורים שלי לא מרשים לי להשתמש בטלפון בארוחה.', 'let + פועל בלי to.'],
    ['c', "She asked me ___ her with the boxes.", ['to help', 'help', 'helping'], 'היא ביקשה ממני לעזור לה עם הקרטונים.', 'ask + מישהו + to.'],
    ['c', "I'm going to have my hair ___ tomorrow.", ['cut', 'to cut', 'cutting'], 'מחר אני הולך להסתפר.', 'have + משהו + V3.'],
    ['c', "That joke made everyone ___.", ['laugh', 'to laugh', 'laughing'], 'הבדיחה הזאת הצחיקה את כולם.', 'make + פועל בלי to.'],
    ['e', "Let me to explain.", 'to', ['', 'for', 'me'], 'תן לי להסביר.', 'let + פועל בלי to.'],
    ['e', "He made me to wait for an hour.", 'to', ['', 'for', 'and'], 'הוא גרם לי לחכות שעה.', 'make + פועל בלי to.'],
    ['e', "I need to get my laptop repair.", 'repair', ['repaired', 'repairing', 'to repair'], 'אני צריך לתקן את המחשב הנייד (אצל טכנאי).', 'get + משהו + V3.'],
    ['b', 'תן לי לעזור לך.', "Let me help you.", ['to'], []],
    ['b', 'הסרט הזה גרם לי לבכות.', "This movie made me cry.", ['to'], ["The movie made me cry."]],
    ['w', 'היא ביקשה ממני לחכות.', "She asked me to wait.", []],
  ],
});
