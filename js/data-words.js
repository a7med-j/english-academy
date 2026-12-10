/* بيانات بنك الكلمات */
const PACKS=[
 {n:'المدرسة',W:[['pencil','قلم رصاص','✏️'],['book','كتاب','📕'],['teacher','معلم','🧑‍🏫'],['school','مدرسة','🏫'],['bag','شنطة','🎒'],['ruler','مسطرة','📏'],['homework','واجب','📝'],['computer','كمبيوتر','💻']]},
 {n:'الطعام',W:[['apple','تفاحة','🍎'],['bread','خبز','🍞'],['milk','حليب','🥛'],['rice','رز','🍚'],['chicken','دجاج','🍗'],['water','ماء','💧'],['egg','بيضة','🥚'],['dates','تمر','🌴']]},
 {n:'العائلة',W:[['mother','أم','👩'],['father','أب','👨'],['brother','أخ','👦'],['sister','أخت','👧'],['grandmother','جدة','👵'],['grandfather','جد','👴'],['baby','طفل رضيع','👶'],['cousin','ابن العم أو الخال','🧒']]},
 {n:'البيت',W:[['kitchen','مطبخ','🍳'],['bedroom','غرفة نوم','🛏️'],['door','باب','🚪'],['window','نافذة','🪟'],['garden','حديقة','🌳'],['bathroom','حمام','🛁'],['sofa','كنبة','🛋️'],['lamp','لمبة','💡']]},
 {n:'أفعال',W:[['run','يركض','🏃'],['eat','يأكل','🍽️'],['sleep','ينام','😴'],['write','يكتب','✍️'],['open','يفتح','🔓'],['jump','يقفز','🦘'],['listen','يستمع','👂'],['think','يفكر','🤔']]},
 {n:'المشاعر',W:[['happy','سعيد','😀'],['sad','حزين','😢'],['angry','غاضب','😠'],['tired','تعبان','🥱'],['scared','خائف','😨'],['excited','متحمس','🤩'],['hungry','جوعان','🤤'],['bored','طفشان','😐']]},
 {n:'🎮 كلمات الألعاب',W:[['escape','يهرب','🏃'],['collect','يجمع','🧺'],['treasure','كنز','💰'],['coins','عملات','🪙'],['level','مرحلة','📶'],['unlock','يفتح القفل','🔓'],['reward','جائزة','🎁'],['enemy','عدو','👾'],['health','صحة','❤️'],['speed','سرعة','⚡'],['upgrade','يطوّر','⬆️'],['shield','درع','🛡️']]}];
const STORIES=[
 {t:'A busy morning',ar:'صباح مزدحم',e:'🌅',x:"My name is Sara. Every morning, I [wake up|أصحى من النوم] at six o'clock. My [mother|أمي] makes [bread|خبز] and [eggs|بيض]. My little [brother|أخي] is always [hungry|جوعان]! After [breakfast|الفطور], I take my [bag|شنطتي] and go to [school|المدرسة]. My [teacher|معلمتي] is very [kind|طيبة].",
  Q:[['What does Sara\'s mother make?','bread and eggs',['rice and chicken','cake and milk']],['Who is always hungry?','her brother',['her teacher','her mother']],['What is the teacher like?','kind',['angry','lazy']]]},
 {t:'The talent show',ar:'عرض المواهب',e:'🎤',x:"Today is the [talent show|عرض المواهب] at our school. Omar is very [funny|مضحك]. He tells [jokes|نكت] and everyone [laughs|يضحك]. Ali is [good at|شاطر في] [painting|الرسم بالألوان]. His picture is [beautiful|جميلة]. Fahad is [shy|خجول], but today he is [brave|شجاع]. He does [magic tricks|خدع سحرية]! Who is the [winner|الفائز]? Everyone!",
  Q:[['What is Ali good at?','painting',['telling jokes','magic tricks']],['How is Fahad today?','brave',['lazy','angry']],['Who is the winner?','everyone',['only Omar','nobody']]]},
 {t:'In the garden',ar:'في الحديقة',e:'🌳',x:"It is a [sunny|مشمس] day. My [grandfather|جدي] is in the [garden|الحديقة]. He is [old|كبير في العمر], but he is very [strong|قوي]. We [water|نسقي] the [trees|الأشجار] together. A small [bird|عصفور] sits on the [window|النافذة]. Grandfather says, \"Birds are [happy|سعيدة] when there is water.\"",
  Q:[['Where is grandfather?','in the garden',['in the kitchen','at school']],['What do they do together?','water the trees',['play football','read books']],['Where does the bird sit?','on the window',['on the car','on the bed']]]},
 {t:'The lost treasure',ar:'الكنز المفقود',e:'💰',x:"Ali is playing a new [game|لعبة]. He must [escape|يهرب] from a dark [cave|كهف]. He [collects|يجمع] [coins|عملات] and finds a [key|مفتاح]. The key can [unlock|يفتح قفل] a big [door|باب]. Behind the door, there is a [treasure|كنز]! Ali gets a [reward|جائزة] and goes to the next [level|مرحلة].",
  Q:[['Where must Ali escape from?','a dark cave',['a big school','a garden']],['What can the key do?','unlock a door',['open a book','start a car']],['What is behind the door?','a treasure',['a monster','a cat']]]}];
const AROUND=[
 {p:'المطبخ',e:'🍳',w:'fridge oven cup plate spoon fork knife table chair sink kettle pot pan bowl glass bread milk water egg eggs rice apple window door lamp bottle juice tea coffee sugar salt microwave cupboard food dates light'},
 {p:'غرفة نومك',e:'🛏️',w:'bed pillow blanket lamp window door wardrobe cupboard desk chair book books clock mirror carpet rug curtain curtains toy toys bag shelf tablet phone computer pencil clothes shoes teddy picture table light fan'},
 {p:'شنطة المدرسة',e:'🎒',w:'pencil pen book books notebook ruler eraser rubber sharpener bag lunchbox bottle water crayons crayon glue scissors calculator paper tablet sandwich apple folder marker markers juice'},
 {p:'الشارع أو الحي',e:'🏙️',w:'car cars bus tree trees house road street shop mosque bike sky sun cat bird people man woman boy girl school park light lights sign taxi truck palm wall door building flower flowers dog moon'},
 {p:'جسمك',e:'🧍',w:'head eye eyes ear ears nose mouth hand hands arm arms leg legs foot feet finger fingers hair face teeth tooth knee back neck shoulder toe toes chin lips'},
 {p:'ملابسك',e:'👕',w:'shirt t-shirt trousers jeans dress skirt shoes socks hat cap jacket coat scarf abaya thobe ghutra shorts sweater jumper boots gloves pyjamas uniform belt glasses watch'}];
const FAMS=[
 ['happy','سعيد',[['unhappy','غير سعيد'],['happiness','السعادة'],['happily','بسعادة']]],
 ['kind','طيّب',[['unkind','غير لطيف'],['kindness','الطيبة'],['kindly','بلطف']]],
 ['help','يساعد',[['helpful','متعاون'],['unhelpful','غير متعاون'],['helper','مساعد']]],
 ['care','يهتم',[['careful','حذر'],['careless','مهمل'],['carefully','بحذر']]],
 ['friend','صديق',[['friendly','ودود'],['unfriendly','غير ودود'],['friendship','الصداقة']]],
 ['paint','يرسم بالألوان',[['painter','رسّام'],['painting','لوحة'],['paintbrush','فرشاة رسم']]],
 ['play','يلعب',[['player','لاعب'],['playful','مرِح'],['playground','ساحة اللعب']]],
 ['use','يستخدم',[['useful','مفيد'],['useless','ما له فايدة'],['user','مستخدم']]]];
const FAMQ=[['She smiled ___ at her friend.','happily',['happy','happiness']],['Be ___! The floor is wet.','careful',['careless','care']],['My uncle is a ___. He paints pictures.','painter',['painting','paint']],
 ['Thank you! You are very ___.','helpful',['help','helper']],['This old phone is ___. It doesn\'t work.','useless',['useful','use']],['Our ___ is strong. We are best friends.','friendship',['friendly','friend']],
 ['Ronaldo is a famous football ___.','player',['play','playful']],['He was ___ and broke the glass.','careless',['careful','care']],['Thank you for your ___.','kindness',['kindly','unkind']],['The kids are in the ___.','playground',['player','playful']]];
const OPP=[['big','كبير','small','صغير'],['hot','حار','cold','بارد'],['happy','سعيد','sad','حزين'],['fast','سريع','slow','بطيء'],['tall','طويل','short','قصير'],['open','يفتح','close','يقفل'],['clean','نظيف','dirty','وسخ'],['easy','سهل','difficult','صعب'],['strong','قوي','weak','ضعيف'],['early','بدري','late','متأخر'],['full','مليان','empty','فاضي'],['noisy','مزعج','quiet','هادي'],['day','نهار','night','ليل'],['win','يفوز','lose','يخسر'],['heavy','ثقيل','light','خفيف'],['buy','يشتري','sell','يبيع']];
const SYN=[['big','large','كبير'],['small','little','صغير'],['happy','glad','مبسوط'],['start','begin','يبدأ'],['finish','end','ينهي'],['fast','quick','سريع'],['clever','smart','ذكي'],['scared','afraid','خائف'],['gift','present','هدية'],['kind','nice','لطيف'],['shout','yell','يصرخ'],['difficult','hard','صعب']];
