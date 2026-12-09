import { IdiomComedyItem } from '@/types/learning';
import { VOCAB_BANK } from '@/data/vocab';

// Curated common English word list (3+ letters) for Wordshake Blitz validation
const BASE_WORDS = [
  'act','add','age','ago','aid','aim','air','all','and','ant','any','app','arm','art','ask','ate',
  'bad','bag','ban','bar','bat','bed','bee','beg','bet','big','bin','bit','box','boy','bug','bus','but','buy',
  'cab','can','cap','car','cat','cow','cry','cup','cut','dad','day','die','dig','dim','dog','dot','dry','due',
  'ear','eat','egg','end','era','eve','eye','fan','far','fat','fee','few','fig','fin','fit','fix','fly','fog','for','fox','fun','fur',
  'gap','gas','get','got','gum','gun','guy','gym','had','ham','has','hat','hen','her','hid','him','hip','his','hit','hog','hop','hot','how','hug','hut',
  'ice','ill','ink','inn','ion','its','jam','jar','jaw','jet','job','jog','joy','jug','key','kid','kin','kit',
  'lab','lad','lag','lap','law','lay','led','leg','let','lid','lie','lip','lit','log','lot','low','mad','man','map','mat','max','may','men','met','mid','mix','mob','mom','mop','mud','mug',
  'nap','net','new','nod','nor','not','now','nut','oak','odd','off','oil','old','one','opt','our','out','owe','owl','own',
  'pad','pan','pat','paw','pay','pea','pen','pet','pie','pig','pin','pit','pod','pop','pot','pro','pub','pun','put',
  'rag','ram','ran','rat','raw','ray','red','rib','rid','rig','rim','rip','rob','rod','rot','row','rub','rug','run','rut',
  'sad','sap','sat','saw','say','sea','see','set','sew','she','shy','sin','sip','sir','sit','six','ski','sky','sly','sob','son','soy','spa','spy','sub','sue','sum','sun',
  'tab','tag','tan','tap','tar','tax','tea','ten','the','tie','tin','tip','toe','ton','too','top','tow','toy','try','tub','tug','two',
  'urn','use','van','vat','vet','via','vow','wag','war','was','wax','way','web','wed','wet','who','why','wig','win','wit','woe','won','wow','yak','yam','yap','yaw','yes','yet','you','zip','zoo',
  'able','acid','acre','aged','aide','also','area','army','atom','aunt','auto','away','baby','back','bake','ball','band','bank','bare','bark','barn','base','bath','beam','bean','bear','beat','beef','been','beer','bell','belt','bend','best','bike','bill','bind','bird','bite','blow','blue','boat','body','boil','bold','bolt','bomb','bond','bone','book','boom','boot','bore','born','boss','both','bowl','bulk','bull','burn','bush','busy',
  'cafe','cage','cake','call','calm','came','camp','cane','cape','card','care','cart','case','cash','cast','cave','cell','chat','chef','chin','chip','chop','city','clad','clam','clan','clap','claw','clay','clip','club','clue','coal','coat','code','coil','coin','cold','come','cone','cook','cool','cope','copy','cord','core','corn','cost','cozy','crab','crew','crop','crow','cube','cure','curl','cute',
  'dale','dame','damp','dare','dark','dart','dash','data','date','dawn','dead','deaf','deal','dean','dear','debt','deck','deed','deep','deer','demo','deny','desk','dial','dice','diet','dime','dine','dirt','disc','dish','disk','dive','dock','does','doll','dome','done','doom','door','dose','down','drag','draw','drew','drip','drop','drug','drum','dual','duck','duel','duke','dull','dumb','dump','dune','dusk','dust','duty',
  'each','earn','ease','east','easy','echo','edge','edit','else','emit','epic','even','ever','evil','exam','exit',
  'face','fact','fade','fail','fair','fake','fall','fame','fare','farm','fast','fate','fear','feat','feed','feel','feet','fell','felt','file','fill','film','find','fine','fire','firm','fish','fist','five','flag','flat','flaw','fled','flew','flip','flow','foam','foil','fold','folk','fond','font','food','fool','foot','ford','fork','form','fort','foul','four','free','frog','from','fuel','full','fund','fuse',
  'gain','gala','gale','game','gang','gate','gave','gaze','gear','gene','gift','girl','give','glad','glow','glue','goal','goat','goes','gold','golf','gone','good','grab','gray','grew','grid','grim','grin','grip','grow','gulf','guru',
  'habit','hack','hail','hair','half','hall','halt','hand','hang','hard','harm','harp','hate','haul','have','hawk','haze','head','heal','heap','hear','heat','heel','held','hell','helm','help','herb','herd','here','hero','hide','high','hike','hill','hint','hire','hold','hole','holy','home','hood','hook','hope','horn','host','hour','huge','hull','hung','hunt','hurt',
  'icon','idea','idle','inch','info','into','iron','isle','item','jade','jail','jazz','jean','jeep','jerk','join','joke','jump','june','jury','just',
  'keen','keep','kept','kick','kill','kind','king','kiss','kite','knee','knew','knit','knob','knot','know',
  'lace','lack','lady','laid','lake','lamb','lame','lamp','land','lane','last','late','lava','lawn','lead','leaf','leak','lean','leap','left','lend','lens','less','levy','liar','lick','life','lift','like','limb','lime','limp','line','link','lion','list','live','load','loaf','loan','lock','loft','logo','lone','long','look','loop','lord','lore','lose','loss','lost','loud','love','luck','lump','lung','lure','lurk',
  'made','maid','mail','main','make','male','mall','malt','mane','many','mark','mars','mart','mash','mask','mass','mast','mate','math','maze','meal','mean','meat','meek','meet','asar','melt','memo','mend','menu','mere','mesh','mess','mice','mild','mile','milk','mill','mime','mind','mine','mint','miss','mist','moan','moat','mock','mode','mold','mole','monk','mood','moon','moor','more','moss','most','moth','move','much','mule','must','mute','myth',
  'nail','name','navy','near','neat','neck','need','nest','news','next','nice','nick','nine','node','none','noon','norm','nose','note','noun',
  'oath','obey','odds','omen','omit','once','only','onto','open','oral','oven','over','pace','pack','page','paid','pain','pair','pale','palm','pane','park','part','pass','past','path','ave','peak','pear','peat','peck','peel','peer','pelt','perk','pest','pick','pier','pike','pile','pill','pine','pink','pint','pipe','pity','plan','play','plea','plot','plow','plug','plum','plus','poem','poet','pole','poll','polo','pond','pony','pool','poor','pope','pork','port','pose','post','pour','pray','prep','prey','prop','pull','pulp','pump','punk','pure','push',
  'quit','quiz','race','rack','raft','rage','raid','rail','rain','rake','ramp','rang','rank','rare','rash','rate','rave','read','real','reap','rear','reed','reef','reel','rely','rent','rest','rice','rich','ride','rife','rift','ring','riot','ripe','rise','risk','rite','road','roam','roar','robe','rock','rode','role','roll','roof','room','root','rope','rose','ruin','rule','rush','rust',
  'sack','safe','saga','sage','said','sail','sake','sale','salt','same','sand','sane','sang','sank','save','scan','scar','seal','seam','seat','sect','seed','seek','seem','seen','self','sell','semi','send','sent','shed','shin','ship','shoe','shop','shot','show','shut','sick','side','sigh','sign','silk','sill','silo','sing','sink','site','size','skid','skim','skin','skip','slab','slam','slap','slat','slaw','slay','sled','slew','slid','slim','slip','slit','slot','slow','slug','slum','smog','snap','ip','snow','soak','soap','soar','sock','soda','sofa','soft','soil','sold','sole','solo','some','song','soon','sore','sort','soul','soup','sour','span','spar','spec','sped','spin','spit','spot','spun','spur','stab','stag','star','stay','stem','step','stew','stir','stop','stow','stub','stud','stun','such','suit','sulk','sung','sunk','sure','surf','swam','swan','swap','swim',
  'tabs','tack','tact','tail','take','tale','talk','tall','tame','tank','tape','task','taxi','team','tear','tech','teen','tell','temp','tend','tent','term','test','text','than','that','them','then','they','thin','this','thus','tick','tide','tidy','tier','tile','till','tilt','time','tint','tiny','tire','toad','toil','told','toll','tomb','tone','took','tool','tops','tore','torn','toss','tour','town','toys','trap','tray','tree','trek','trim','trio','trip','trot','true','tube','tuck','tuna','tune','turf','turn','twin','type',
  'ugly','undo','unit','unto','upon','urge','used','user','vain','vale','vane','vary','vase','vast','veil','vein','vent','verb','very','vest','veto','vial','vice','view','vile','vine','visa','void','volt','vote',
  'wade','wage','wail','wait','wake','walk','wall','wand','want','ward','warm','warn','warp','wash','wasp','wave','weak','weal','wean','wear','weed','week','weep','weld','well','welt','went','wept','were','west','what','when','whim','whip','whom','wide','wife','wild','will','wilt','wily','wind','wine','wing','wink','wipe','wire','wise','wish','with','woke','wolf','womb','wood','wool','word','wore','work','worm','worn','wrap','wren',
  'yard','yarn','yawn','year','yell','yoga','yoke','your','zeal','zero','zest','zinc','zone','zoom',
  // 5+ letter common bonus words
  'about','above','actor','acute','admit','adopt','adult','after','again','agent','agree','ahead','alarm','album','alert','alike','alive','allow','alone','along','alter','among','anger','angle','angry','apart','apple','apply','arena','argue','arise','array','aside','asset','audio','audit','avoid','award','aware',
  'brain','brand','brave','bread','break','breed','brief','bring','broad','broke','brown','build','built','buyer',
  'cable','carry','catch','cause','chain','chair','chart','chase','cheap','check','cheer','chest','chief','child','china','claim','class','clean','clear','click','clock','close','cloud','coach','coast','could','count','court','cover','craft','crash','cream','crime','cross','crowd','crown','curve','cycle',
  'daily','dance','dated','dealt','death','debut','delay','depth','doing','doubt','dozen','draft','drama','drawn','dream','dress','drill','drink','drive','drove',
  'eager','early','earth','eight','elite','empty','enemy','enjoy','enter','entry','equal','error','event','every','exact','exist','extra',
  'faith','false','fault','fiber','field','fifth','fifty','fight','final','first','fixed','flash','fleet','floor','fluid','focus','force','forth','forty','forum','found','frame','frank','fraud','fresh','front','fruit','fully','funny',
  'giant','given','glass','globe','going','grace','grade','grand','grant','grass','great','green','gross','group','grown','guard','guess','guest','guide',
  'happy','heart','heavy','hence','horse','hotel','house','human','ideal','image','index','inner','input','issue',
  'joint','judge','known','label','large','laser','later','laugh','layer','learn','lease','least','leave','legal','level','light','limit','links','lives','local','logic','loose','lower','lucky','lunch',
  'magic','major','maker','march','match','maybe','mayor','meant','media','metal','might','minor','minus','mixed','model','money','month','moral','motor','mount','mouse','mouth','movie','music',
  'needs','never','night','noise','north','noted','novel','nurse','occur','ocean','offer','often','order','other','ought',
  'paint','panel','paper','party','peace','phase','phone','photo','piece','pilot','pitch','place','plain','plane','plant','plate','point','pound','power','press','price','pride','prime','print','prior','prize','proof','proud','prove',
  'queen','quick','quiet','quite','queue','radio','raise','range','rapid','ratio','reach','react','ready','refer','right','rival','river','rough','round','route','royal','rural',
  'scale','scene','scope','score','sense','serve','seven','shall','shape','share','sharp','sheet','shelf','shell','shift','shine','shirt','shock','shoot','short','shown','sight','since','sixth','sixty','sized','skill','sleep','slide','small','smart','smile','smith','smoke','solid','solve','sorry','sound','south','space','spare','speak','speed','spend','spent','split','spoke','sport','staff','stage','stake','stand','start','state','steam','steel','stick','still','stock','stone','stood','store','storm','story','strip','stuck','study','stuff','style','sugar','suite','super','sweet',
  'table','taken','taste','taxes','teach','teeth','thank','theft','their','theme','there','these','thick','thing','think','third','those','three','threw','throw','tight','times','tired','title','today','topic','total','touch','tough','tower','track','trade','train','treat','trend','trial','tried','tries','truck','truly','trust','truth','twice',
  'under','undue','union','unity','until','upper','upset','urban','usage','usual','valid','value','video','virus','visit','vital','voice',
  'waste','watch','water','wheel','where','which','while','white','whole','whose','woman','women','world','worry','worse','worst','worth','would','wound','write','wrong','wrote','yield','young','youth',
];

// Include single-word entries from our VOCAB_BANK for 2x Oxford/BBC Bonus!
export const BONUS_VOCAB_WORDS = new Set(
  VOCAB_BANK.map((v) => v.word.toLowerCase().trim()).filter((w) => /^[a-z]{4,14}$/.test(w))
);

export const WORDSHAKE_DICTIONARY = new Set<string>([
  ...BASE_WORDS,
  ...Array.from(BONUS_VOCAB_WORDS),
]);

// Generate a vowel-rich 16-letter 4x4 grid with 2 seeded bonus words mixed in!
export function generateWordshakeGrid(): string[] {
  const seeds = ['QUEUE', 'CHEERS', 'UNWIND', 'RECEIPT', 'MITIGATE', 'BURNOUT', 'SMART', 'STORY', 'SPEAK', 'DREAM', 'TRAIN', 'CLEAN', 'BRAIN', 'POWER', 'HEART'];
  const pick1 = seeds[Math.floor(Math.random() * seeds.length)];
  const pick2 = seeds[Math.floor(Math.random() * seeds.length)];
  const vowels = 'AAEEIIOOU';
  const consonants = 'BCDFGHJKLMNPRSTVWXYZNRSTL';

  const chars: string[] = [];
  for (const ch of (pick1 + pick2).slice(0, 9)) {
    chars.push(ch.toUpperCase());
  }
  while (chars.length < 13) {
    chars.push(consonants[Math.floor(Math.random() * consonants.length)]);
  }
  while (chars.length < 16) {
    chars.push(vowels[Math.floor(Math.random() * vowels.length)]);
  }

  // Shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars;
}

// ============================================================================
// GAME 2: IDIOM DETECTIVE — LITERAL TRAP VS. REAL MEANING (FUNNY COMEDY QUIZ)
// ============================================================================
export const IDIOM_COMEDY_BANK: IdiomComedyItem[] = [
  {
    id: 'ic-1',
    idiom: 'Burn the midnight oil',
    emojiScene: '🦉🕯️📚',
    contextSentence: 'Minh had to burn the midnight oil before his final coding interview.',
    literalTrap: 'Đốt dầu ăn lúc 12h đêm để chiên phồng tôm chống đói 🍤',
    realMeaning: 'Thức khuya làm việc hoặc học bài chăm chỉ',
    distractors: ['Đi ngủ sớm từ 8 giờ tối để giữ gìn nhan sắc'],
    funnyRoastOnTrap: 'Ối! Đốt dầu ăn nửa đêm là báo cháy chung cư đấy! Nó nghĩa là thức khuya cày bài cơ! 😂',
    cheerOnSuccess: 'Chuẩn thám tử! Không một giọt dầu ăn nào bị lãng phí! 🕵️‍♂️',
    level: 'B2',
  },
  {
    id: 'ic-2',
    idiom: 'Under the weather',
    emojiScene: '🌧️🤧🍵',
    contextSentence: 'I am feeling a bit under the weather today, so I will rest.',
    literalTrap: 'Đứng dưới đám mây xem dự báo thời tiết VTV ⛅',
    realMeaning: 'Cảm thấy hơi mệt, sụt sịt không khỏe trong người',
    distractors: ['Trúng số độc đắc nên vui như mở hội'],
    funnyRoastOnTrap: 'Sập bẫy nghĩa đen rồi! Ai chẳng đứng dưới bầu trời/thời tiết, câu này là đang hơi ốm nhẹ nhé! 🤧',
    cheerOnSuccess: 'Tinh tường lắm! Tặng ngay một tách trà gừng ấm nóng! 🍵',
    level: 'B1',
  },
  {
    id: 'ic-3',
    idiom: 'Break the ice',
    emojiScene: '🧊🔨😄',
    contextSentence: 'The host told a funny travel story to break the ice at the meeting.',
    literalTrap: 'Cầm búa đập đá viên bỏ vào ly trà sữa trân châu 🧋',
    realMeaning: 'Phá tan bầu không khí ngượng ngùng khi mới gặp nhau',
    distractors: ['Làm hỏng tủ lạnh của văn phòng công ty'],
    funnyRoastOnTrap: 'Haha tâm hồn ăn uống quá! Không có ly trà sữa nào ở đây cả, là làm quen cho đỡ ngại thôi! 😂',
    cheerOnSuccess: 'Đỉnh cao! Không khí cuộc họp ấm lên ngay tức khắc! 🔥',
    level: 'B2',
  },
  {
    id: 'ic-4',
    idiom: 'Bite the bullet',
    emojiScene: '😬🦷🚀',
    contextSentence: 'I finally bit the bullet and booked my IELTS exam date!',
    literalTrap: 'Lấy răng cắn thử viên đạn đồng xem răng có chắc không 🦷',
    realMeaning: 'Lấy hết can đảm làm việc khó khăn mà mình cứ trì hoãn mãi',
    distractors: ['Mua kẹo cao su bạc hà nhai cho thơm miệng'],
    funnyRoastOnTrap: 'Nha sĩ khóc thét khi thấy đáp án của bạn! Nghĩa thật là cắn răng vượt qua nỗi sợ để làm việc khó! 😆',
    cheerOnSuccess: 'Răng vẫn nguyên vẹn và bản lĩnh tăng gấp đôi! 💪',
    level: 'B2',
  },
  {
    id: 'ic-5',
    idiom: 'Spill the beans',
    emojiScene: '🫘🙊🎉',
    contextSentence: 'Come on, do not spill the beans about Sarah\'s surprise birthday party!',
    literalTrap: 'Vấp ngã làm đổ nguyên nồi chè đậu đỏ ra sàn nhà 🥣',
    realMeaning: 'Lỡ miệng tiết lộ bí mật trước thời điểm',
    distractors: ['Đi chợ mua đậu xanh về nấu xôi sáng'],
    funnyRoastOnTrap: 'Tiếc nồi chè quá nhưng sai rồi! "Spill the beans" là lỡ mồm lộ bí mật cơ! 🙊',
    cheerOnSuccess: 'Giữ bí mật tuyệt đối! Bữa tiệc sinh nhật an toàn rồi! 🎂',
    level: 'B1',
  },
  {
    id: 'ic-6',
    idiom: 'Piece of cake',
    emojiScene: '🍰😎✨',
    contextSentence: 'After practicing on LingoQuest, the listening test was a piece of cake!',
    literalTrap: 'Đề thi in trên một miếng bánh kem dâu tây ngọt lịm 🍓',
    realMeaning: 'Dễ như ăn kẹo, cực kỳ đơn giản',
    distractors: ['Bài thi khó đến mức làm xong đói bụng muốn xỉu'],
    funnyRoastOnTrap: 'Đề thi mà in trên bánh kem thì thí sinh ăn hết đề trước khi nộp mất! Nghĩa là "dễ ợt" nhé! 🍰',
    cheerOnSuccess: 'Dễ như ăn bánh thật sự luôn! Combo tiếp nào! 🚀',
    level: 'A2',
  },
  {
    id: 'ic-7',
    idiom: 'Hit the nail on the head',
    emojiScene: '🔨🎯👏',
    contextSentence: 'You hit the nail on the head when you said our app needed funny games!',
    literalTrap: 'Đóng đinh nhầm lên... đỉnh đầu ông hàng xóm 🤕',
    realMeaning: 'Nói trúng phóc, chỉ đúng trọng tâm vấn đề',
    distractors: ['Đi mua búa và đinh về sửa lại ghế gỗ'],
    funnyRoastOnTrap: 'Á đau!! Không ai bị đóng đinh lên đầu cả, là đóng trúng đầu cây đinh = nói quá chuẩn xác! 😂',
    cheerOnSuccess: 'Trúng hồng tâm 100 điểm! Sắc bén như Sherlock Holmes! 🎯',
    level: 'B2',
  },
  {
    id: 'ic-8',
    idiom: 'Cut corners',
    emojiScene: '✂️📐⚠️',
    contextSentence: 'Never cut corners on software security just to launch two days earlier.',
    literalTrap: 'Lấy kéo cắt 4 góc tờ giấy A4 cho thành hình tròn ✂️',
    realMeaning: 'Làm ẩu, đi đường tắt bỏ qua quy trình khiến chất lượng giảm',
    distractors: ['Rẽ tắt qua ngõ nhỏ để mua bánh mì kẹp'],
    funnyRoastOnTrap: 'Không phải giờ thủ công cắt giấy đâu nha! "Cut corners" là làm tắt, làm ẩu gây rủi ro đấy! 😆',
    cheerOnSuccess: 'Chuẩn chỉnh! Không bao giờ thỏa hiệp với làm ẩu! 🛡️',
    level: 'B2',
  },
  {
    id: 'ic-9',
    idiom: 'Cost an arm and a leg',
    emojiScene: '💸😱🏷️',
    contextSentence: 'Last-minute flights to London in December cost an arm and a leg!',
    literalTrap: 'Hãng bay bắt để lại 1 cánh tay và 1 cái chân mới cho lên máy bay 🦿',
    realMeaning: 'Đắt cắt cổ, tốn một khoản tiền cực lớn',
    distractors: ['Vé máy bay khuyến mãi rẻ bất ngờ chỉ 0 đồng'],
    funnyRoastOnTrap: 'Nghe như phim kinh dị vậy!! Nghĩa bóng hài hước của người Anh chỉ thứ gì đó "đắt cắt cổ" thôi! 💸',
    cheerOnSuccess: 'Tay chân còn nguyên và ví tiền được cảnh báo kịp thời! 😄',
    level: 'B1',
  },
  {
    id: 'ic-10',
    idiom: 'Let the cat out of the bag',
    emojiScene: '🐱🎒😲',
    contextSentence: 'Who let the cat out of the bag about our new product launch?',
    literalTrap: 'Mở balo ra cho hoàng thượng mèo đi dạo công viên 🐈',
    realMeaning: 'Vô tình làm lộ thông tin bí mật',
    distractors: ['Nhận nuôi một chú mèo hoang đáng yêu ở văn phòng'],
    funnyRoastOnTrap: 'Meow! Hoàng thượng rất thích đi dạo nhưng thành ngữ này nghĩa là "lỡ làm lộ bí mật" nhé! 🐱',
    cheerOnSuccess: 'Quá tỉnh táo! Không chú mèo lừa nào qua mắt được bạn! 🐾',
    level: 'B2',
  },
];

// ============================================================================
// GAME 3: WORD BOMB DEFUSAL PUZZLES (SINGLE-WORD TARGETS FROM VOCAB BANK)
// ============================================================================
export interface WordBombItem {
  id: string;
  word: string; // UPPERCASE A-Z only
  ipa: string;
  meaningVi: string;
  definitionEn: string;
  level: string;
  hint: string;
}

export const WORD_BOMB_BANK: WordBombItem[] = VOCAB_BANK.filter((v) =>
  /^[a-zA-Z]{5,13}$/.test(v.word.trim())
).map((v) => ({
  id: v.id,
  word: v.word.trim().toUpperCase(),
  ipa: v.ipa,
  meaningVi: v.meaningVi,
  definitionEn: v.definitionEn,
  level: v.level,
  hint: v.usageTip,
}));
