export type Topic = 'animals'|'food'|'colors'|'family'|'school'|'home'|'objects'|'numbers'
export interface Word { en: string; uz: string; pic: string; topic: Topic }

export const TOPICS: Record<Topic, { uz: string; icon: string }> = {
  animals: { uz: 'Hayvonlar', icon: '🐾' }, food: { uz: 'Taomlar', icon: '🍽️' },
  colors: { uz: 'Ranglar', icon: '🎨' }, family: { uz: 'Oila', icon: '👨‍👩‍👧' },
  school: { uz: 'Maktab', icon: '🏫' }, home: { uz: 'Uy', icon: '🏡' },
  objects: { uz: 'Buyumlar', icon: '🧰' }, numbers: { uz: 'Sonlar', icon: '🔢' },
}

const t = (topic: Topic, rows: [string, string, string][]): Word[] =>
  rows.map(([en, uz, pic]) => ({ en, uz, pic, topic }))

export const WORDS: Word[] = [
  ...t('animals', [['cat','mushuk','🐱'],['dog','it','🐶'],['horse','ot','🐴'],['bird','qush','🐦'],['fish','baliq','🐟'],['sheep','qo‘y','🐑']]),
  ...t('food', [['apple','olma','🍎'],['bread','non','🍞'],['water','suv','💧'],['milk','sut','🥛'],['egg','tuxum','🥚'],['grapes','uzum','🍇']]),
  ...t('colors', [['red','qizil','🔴'],['blue','ko‘k','🔵'],['green','yashil','🟢'],['yellow','sariq','🟡'],['black','qora','⚫'],['white','oq','⚪']]),
  ...t('family', [['mother','ona','👩'],['father','ota','👨'],['grandmother','buvi','👵'],['grandfather','bobo','👴'],['baby','chaqaloq','👶']]),
  ...t('school', [['book','kitob','📕'],['pencil','qalam','✏️'],['school','maktab','🏫'],['bag','sumka','🎒'],['ruler','chizg‘ich','📏']]),
  ...t('home', [['house','uy','🏠'],['door','eshik','🚪'],['bed','karavot','🛏️'],['chair','stul','🪑'],['window','deraza','🪟']]),
  ...t('objects', [['key','kalit','🔑'],['clock','devor soati','🕰️'],['phone','telefon','📱'],['ball','to‘p','⚽'],['umbrella','soyabon','☂️']]),
  ...t('numbers', [['one','bir','1️⃣'],['two','ikki','2️⃣'],['three','uch','3️⃣'],['five','besh','5️⃣'],['seven','yetti','7️⃣'],['ten','o‘n','🔟']]),
]

export interface Sentence { words: string[]; uz: string; tip: string; also?: string[] }

/** words are stored in the correct order; `also` lists other correct orders */
export const SENTENCES: Sentence[] = [
  { words: ['I','like','apples.'], uz: 'Men olmalarni yoqtiraman.', tip: 'Inglizchada tartib: kim (I) → nima qiladi (like) → nimani (apples). Fe’l o‘rtada turadi.' },
  { words: ['This','is','my','book.'], uz: 'Bu mening kitobim.', tip: '«This is …» — «Bu …». «my» (mening) doim narsadan oldin keladi.' },
  { words: ['She','has','a','cat.'], uz: 'Uning mushugi bor.', tip: 'He / She bilan «has» ishlatiladi. «a» esa bitta narsadan oldin keladi.' },
  { words: ['We','are','friends.'], uz: 'Biz do‘stmiz.', tip: 'We (biz) bilan «are» ishlatiladi.' },
  { words: ['The','sky','is','blue.'], uz: 'Osmon ko‘k.', tip: 'Avval narsa (The sky), keyin «is», oxirida qanday ekani (blue).' },
  { words: ['I','can','swim.'], uz: 'Men suza olaman.', tip: '«can» (qila olaman) fe’ldan oldin turadi: can swim.' },
  { words: ['My','father','is','a','doctor.'], uz: 'Mening otam shifokor.', tip: 'Kasb nomidan oldin «a» qo‘yiladi: a doctor.' },
  { words: ['He','plays','football.'], uz: 'U futbol o‘ynaydi.', tip: 'He / She / It bilan fe’lga -s qo‘shiladi: plays.' },
  { words: ['Where','is','your','bag?'], uz: 'Sumkang qayerda?', tip: 'So‘roq gap savol so‘zidan boshlanadi: Where → is → your bag?' },
  { words: ['I','have','two','brothers.'], uz: 'Mening ikkita akam bor.', tip: 'Son narsadan oldin keladi, ko‘plikda -s qo‘shiladi: two brothers.' },
  { words: ['There','is','a','bird','in','the','tree.'], uz: 'Daraxtda bir qush bor.', tip: '«There is …» — «… bor». Joy (in the tree) gap oxirida keladi.' },
  { words: ['Do','you','like','milk?'], uz: 'Sen sutni yoqtirasanmi?', tip: 'Savol berish uchun gap «Do» bilan boshlanadi.' },
]
