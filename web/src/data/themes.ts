import * as I from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';

// Barcha dizaynlar, bayram turlari, tayyor matnlar.
// Dizayn = fon + bezak qatlami (deco) + zarrachalar (fx) + karta uslubi + shrift.

export type Kind = 'birthday' | 'wedding' | 'holiday';
export type Theme = {
  id: string; kinds: Kind[]; subs?: string[]; name: string; bg: string; deco: string; fx: string; accent: string;
  card: 'light' | 'dark' | 'glass' | 'paper'; font: string; cake?: string; balloons?: string[]; music: string;
  ink?: string; curtain?: string[];
};
export type Scene = { id: string; icon: IconDefinition; title: string; fixed?: boolean; needs?: 'photos' | 'gift' };

export const KINDS: Record<Kind, { title: string; icon: IconDefinition; hint: string }> = {
  birthday: { title: 'Tug\'ilgan kun', icon: I.faCakeCandles, hint: 'Sham puflash, sovg\'a, sharlardagi tilaklar' },
  wedding: { title: 'To\'y taklifnomasi', icon: I.faRing, hint: 'Kunlar sanog\'i, xarita, mehmonlar ro\'yxati' },
  holiday: { title: 'Bayramlar', icon: I.faWandMagicSparkles, hint: 'Navro\'z, Hayit, 8-mart, Yangi yil va boshqalar' },
};

export const HOLIDAYS: Record<string, { title: string; icon: string; greet: string }> = {
  navruz: { title: 'Navro\'z', icon: '🌷', greet: 'Navro\'z bayramingiz muborak!' },
  ramazon: { title: 'Ramazon hayiti', icon: '🌙', greet: 'Ramazon hayitingiz muborak!' },
  qurbon: { title: 'Qurbon hayiti', icon: '🕌', greet: 'Qurbon hayitingiz muborak!' },
  mart8: { title: '8-mart', icon: '💐', greet: 'Xalqaro xotin-qizlar kuni muborak!' },
  yangiyil: { title: 'Yangi yil', icon: '🎄', greet: 'Yangi yilingiz muborak!' },
  bitiruv: { title: 'Bitiruv', icon: '🎓', greet: 'Bitiruvingiz muborak!' },
  chaqaloq: { title: 'Chaqaloq tug\'ildi', icon: '👶', greet: 'Farzand muborak!' },
  ustoz: { title: 'Ustozlar kuni', icon: '📚', greet: 'Ustoz va murabbiylar kuni muborak!' },
  mustaqillik: { title: 'Mustaqillik kuni', icon: '🇺🇿', greet: 'Mustaqillik bayramingiz muborak!' },
};

// card: 'light' — oq-krem karta, 'dark' — to'q shisha karta, 'glass' — shaffof
export const THEMES: Theme[] = [
  // ---------- tug'ilgan kun ----------
  { id: 'bd-curtain', kinds: ['birthday'], name: 'Tungi sahna', bg: 'radial-gradient(120% 80% at 50% 0%, #1d2f6b 0%, #0d1638 55%, #070b1f 100%)', deco: 'curtain', fx: 'confetti', accent: '#e8c36a', card: 'light', font: 'Playfair Display', cake: 'choco', music: 'birthday' },
  { id: 'bd-pink', kinds: ['birthday'], name: 'Pushti orzu', bg: 'linear-gradient(160deg, #ffd6e7 0%, #ffb3cf 45%, #f58bb4 100%)', deco: 'balloons', fx: 'hearts', accent: '#d6336c', card: 'light', font: 'Pacifico', cake: 'strawberry', balloons: ['#ff6fa3', '#ffffff', '#ffc2d9', '#f7a1c4'], music: 'birthday' },
  { id: 'bd-neon', kinds: ['birthday'], name: 'Neon kecha', bg: 'radial-gradient(90% 60% at 50% 30%, #3a0f5c 0%, #160626 60%, #07020d 100%)', deco: 'lights', fx: 'stars', accent: '#ff4fd8', card: 'dark', font: 'Righteous', cake: 'neon', music: 'party' },
  { id: 'bd-gold', kinds: ['birthday'], name: 'Qora oltin', bg: 'linear-gradient(180deg, #1a1a1a 0%, #0b0b0b 100%)', deco: 'balloons', fx: 'gold', accent: '#d4af37', card: 'dark', font: 'Playfair Display', cake: 'blackgold', balloons: ['#d4af37', '#1f1f1f', '#f1d27a', '#2d2d2d'], music: 'birthday' },
  { id: 'bd-kids', kinds: ['birthday'], name: 'Bolalar bayrami', bg: 'linear-gradient(180deg, #7fd3ff 0%, #bfeaff 60%, #fff6d6 100%)', deco: 'balloons', fx: 'confetti', accent: '#ff7a00', card: 'light', font: 'Baloo 2', cake: 'rainbow', balloons: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'], music: 'kids' },
  { id: 'bd-pastel', kinds: ['birthday'], name: 'Pastel bulutlar', bg: 'linear-gradient(170deg, #e0f0ff 0%, #f3e8ff 50%, #ffe8f1 100%)', deco: 'clouds', fx: 'bubbles', accent: '#8a6fdf', card: 'light', font: 'Baloo 2', cake: 'pastel', music: 'birthday' },
  { id: 'bd-space', kinds: ['birthday'], name: 'Koinot', bg: 'radial-gradient(100% 70% at 30% 20%, #2b1d5c 0%, #0b0820 55%, #000 100%)', deco: 'planets', fx: 'stars', accent: '#7ee0ff', card: 'dark', font: 'Montserrat', cake: 'galaxy', music: 'dreamy' },
  { id: 'bd-lavender', kinds: ['birthday'], name: 'Lavanda', bg: 'linear-gradient(180deg, #c9b6f2 0%, #a58ae0 50%, #6f55b8 100%)', deco: 'balloons', fx: 'petals', accent: '#ffffff', card: 'glass', font: 'Playfair Display', cake: 'lavender', balloons: ['#ffffff', '#d9c9ff', '#b79df5', '#f2ecff'], music: 'dreamy' },
  { id: 'bd-tropic', kinds: ['birthday'], name: 'Tropik', bg: 'linear-gradient(170deg, #ffcf70 0%, #ff8a5b 50%, #e2466d 100%)', deco: 'leaves', fx: 'confetti', accent: '#0f7d5a', card: 'light', font: 'Lobster', cake: 'mango', music: 'party' },
  { id: 'bd-mint', kinds: ['birthday'], name: 'Yalpiz', bg: 'linear-gradient(180deg, #d7fff1 0%, #a6f0d6 55%, #5ccfa8 100%)', deco: 'balloons', fx: 'confetti', accent: '#0c7a5b', card: 'light', font: 'Baloo 2', cake: 'mint', balloons: ['#ffffff', '#7fe0bf', '#ffd166', '#5ccfa8'], music: 'kids' },
  { id: 'bd-rose', kinds: ['birthday'], name: 'Atirgul oqshomi', bg: 'radial-gradient(100% 70% at 50% 10%, #6b1230 0%, #3a0a1c 60%, #1c040d 100%)', deco: 'curtain', fx: 'petals', accent: '#ffb3c6', card: 'light', font: 'Playfair Display', cake: 'redvelvet', music: 'romantic', curtain: ['#5c0f28', '#2a0612'] },
  { id: 'bd-sunrise', kinds: ['birthday'], name: 'Tong shafaqi', bg: 'linear-gradient(180deg, #3d2c8d 0%, #c43a8a 45%, #ff9a5a 80%, #ffd36e 100%)', deco: 'clouds', fx: 'gold', accent: '#fff3c4', card: 'glass', font: 'Montserrat', cake: 'pastel', music: 'dreamy' },

  // ---------- to'y ----------
  { id: 'wd-classic', kinds: ['wedding'], name: 'Oq oltin', bg: 'linear-gradient(180deg, #fbf7ef 0%, #f2e8d5 100%)', deco: 'frame', fx: 'gold', accent: '#b8903a', card: 'paper', font: 'Great Vibes', ink: '#3b2f1e', music: 'wedding' },
  { id: 'wd-rose', kinds: ['wedding'], name: 'Atirgullar', bg: 'linear-gradient(180deg, #fff1f3 0%, #ffd9e0 100%)', deco: 'roses', fx: 'petals', accent: '#b03a5b', card: 'paper', font: 'Parisienne', ink: '#4a1f2b', music: 'romantic' },
  { id: 'wd-ikat', kinds: ['wedding'], name: 'Milliy naqsh', bg: 'linear-gradient(180deg, #0f3d5e 0%, #0a2840 100%)', deco: 'ikat', fx: 'gold', accent: '#e9c46a', card: 'paper', font: 'Cormorant Garamond', ink: '#1d2b3a', music: 'wedding' },
  { id: 'wd-emerald', kinds: ['wedding'], name: 'Zumrad', bg: 'radial-gradient(100% 80% at 50% 0%, #1f6b52 0%, #0d3a2c 60%, #06211a 100%)', deco: 'frame', fx: 'gold', accent: '#e3c27a', card: 'dark', font: 'Great Vibes', music: 'wedding' },
  { id: 'wd-champagne', kinds: ['wedding'], name: 'Shampan', bg: 'linear-gradient(180deg, #f7ead7 0%, #e9cfa9 100%)', deco: 'lights', fx: 'bubbles', accent: '#9a6b2f', card: 'paper', font: 'Pinyon Script', ink: '#3d2a14', music: 'wedding' },
  { id: 'wd-night', kinds: ['wedding'], name: 'Yulduzli tun', bg: 'radial-gradient(100% 70% at 50% 0%, #22305e 0%, #0d1430 60%, #05081a 100%)', deco: 'moon', fx: 'stars', accent: '#e8c36a', card: 'dark', font: 'Great Vibes', music: 'romantic' },
  { id: 'wd-garden', kinds: ['wedding'], name: 'Bog\'', bg: 'linear-gradient(180deg, #f3f7ee 0%, #dfe9d3 100%)', deco: 'leaves', fx: 'petals', accent: '#4f7a3a', card: 'paper', font: 'Dancing Script', ink: '#28361f', music: 'wedding' },
  { id: 'wd-velvet', kinds: ['wedding'], name: 'Bordo baxmal', bg: 'radial-gradient(100% 80% at 50% 0%, #7a1530 0%, #3f0816 70%, #22040b 100%)', deco: 'curtain', fx: 'gold', accent: '#e8c36a', card: 'paper', font: 'Allura', ink: '#3a0d18', music: 'wedding', curtain: ['#6a1129', '#2b0510'] },
  { id: 'wd-suzani', kinds: ['wedding'], name: 'So\'zana', bg: 'linear-gradient(180deg, #f6efe3 0%, #ead9bd 100%)', deco: 'suzani', fx: 'petals', accent: '#a8322d', card: 'paper', font: 'Cormorant Garamond', ink: '#3b1d14', music: 'wedding' },

  // ---------- bayramlar ----------
  { id: 'hd-navruz', kinds: ['holiday'], subs: ['navruz'], name: 'Bahor gullari', bg: 'linear-gradient(180deg, #bfe9ff 0%, #e6f8d8 60%, #b9e48f 100%)', deco: 'tulips', fx: 'petals', accent: '#2f8a3b', card: 'light', font: 'Lobster', music: 'spring' },
  { id: 'hd-navruz2', kinds: ['holiday'], subs: ['navruz'], name: 'Sumalak oqshomi', bg: 'radial-gradient(100% 80% at 50% 20%, #ffcf8a 0%, #f39248 50%, #a24a1c 100%)', deco: 'suzani', fx: 'petals', accent: '#7a2e0e', card: 'paper', font: 'Playfair Display', ink: '#3b1d0e', music: 'spring' },
  { id: 'hd-ramazon', kinds: ['holiday'], subs: ['ramazon', 'qurbon'], name: 'Oy va fonuslar', bg: 'radial-gradient(100% 70% at 50% 0%, #1c3b5a 0%, #0b1e33 60%, #050e1a 100%)', deco: 'lanterns', fx: 'stars', accent: '#f2c96b', card: 'dark', font: 'Playfair Display', music: 'calm' },
  { id: 'hd-ramazon2', kinds: ['holiday'], subs: ['ramazon', 'qurbon'], name: 'Zumrad masjid', bg: 'linear-gradient(180deg, #0f5d4f 0%, #093a32 100%)', deco: 'mosque', fx: 'gold', accent: '#f2d48a', card: 'dark', font: 'Playfair Display', music: 'calm' },
  { id: 'hd-mart8', kinds: ['holiday'], subs: ['mart8'], name: 'Lola guldasta', bg: 'linear-gradient(180deg, #ffe3ec 0%, #ffc1d4 100%)', deco: 'tulips', fx: 'petals', accent: '#c2185b', card: 'light', font: 'Dancing Script', music: 'romantic' },
  { id: 'hd-mart8b', kinds: ['holiday'], subs: ['mart8'], name: 'Mimoza', bg: 'linear-gradient(180deg, #fff9d6 0%, #ffe680 100%)', deco: 'roses', fx: 'petals', accent: '#9a6a00', card: 'light', font: 'Parisienne', music: 'spring' },
  { id: 'hd-newyear', kinds: ['holiday'], subs: ['yangiyil'], name: 'Qorli kecha', bg: 'linear-gradient(180deg, #0b2447 0%, #19376d 60%, #576cbc 100%)', deco: 'tree', fx: 'snow', accent: '#ffd166', card: 'dark', font: 'Playfair Display', music: 'winter' },
  { id: 'hd-newyear2', kinds: ['holiday'], subs: ['yangiyil'], name: 'Qizil va oltin', bg: 'radial-gradient(100% 80% at 50% 0%, #b3122e 0%, #6e0a1c 70%, #3a040e 100%)', deco: 'lights', fx: 'snow', accent: '#ffd166', card: 'paper', font: 'Lobster', ink: '#4a0b16', music: 'winter' },
  { id: 'hd-newyear3', kinds: ['holiday'], subs: ['yangiyil'], name: 'Muz saroy', bg: 'linear-gradient(180deg, #e8f4ff 0%, #bcdcff 100%)', deco: 'snowflakes', fx: 'snow', accent: '#1d5fa8', card: 'light', font: 'Montserrat', music: 'winter' },
  { id: 'hd-grad', kinds: ['holiday'], subs: ['bitiruv'], name: 'Bitiruv kechasi', bg: 'radial-gradient(100% 70% at 50% 0%, #2a2f6b 0%, #11143a 70%, #070820 100%)', deco: 'caps', fx: 'confetti', accent: '#ffd166', card: 'dark', font: 'Righteous', music: 'party' },
  { id: 'hd-baby-boy', kinds: ['holiday'], subs: ['chaqaloq'], name: 'O\'g\'il bola', bg: 'linear-gradient(180deg, #dff1ff 0%, #b8defc 100%)', deco: 'clouds', fx: 'bubbles', accent: '#2b6cb0', card: 'light', font: 'Baloo 2', music: 'lullaby' },
  { id: 'hd-baby-girl', kinds: ['holiday'], subs: ['chaqaloq'], name: 'Qiz bola', bg: 'linear-gradient(180deg, #ffeef4 0%, #ffd3e3 100%)', deco: 'clouds', fx: 'hearts', accent: '#c2457a', card: 'light', font: 'Baloo 2', music: 'lullaby' },
  { id: 'hd-teacher', kinds: ['holiday'], subs: ['ustoz'], name: 'Kuz barglari', bg: 'linear-gradient(180deg, #fff1d6 0%, #f7c58b 100%)', deco: 'leaves', fx: 'leaves', accent: '#9a3f0e', card: 'paper', font: 'Lora', ink: '#3a1d0b', music: 'calm' },
  { id: 'hd-flag', kinds: ['holiday'], subs: ['mustaqillik'], name: 'Bayroq ranglari', bg: 'linear-gradient(180deg, #1eb5e5 0%, #1eb5e5 33%, #ffffff 33%, #ffffff 67%, #1eb53a 67%, #1eb53a 100%)', deco: 'none', fx: 'confetti', accent: '#0f7bb0', card: 'light', font: 'Montserrat', music: 'party' },
  { id: 'hd-fireworks', kinds: ['holiday'], name: 'Mushaklar', bg: 'radial-gradient(100% 70% at 50% 100%, #2a1b4d 0%, #0d0a1f 60%, #000 100%)', deco: 'city', fx: 'stars', accent: '#ffcf5c', card: 'dark', font: 'Montserrat', music: 'party' },
];

// Fon: Unsplash surati + o'qilishi uchun qorong'i parda, surat yuklanguncha rangli gradient
export const themeBg = (t: Theme, small = false) =>
  `linear-gradient(180deg, rgba(0,0,0,.30) 0%, rgba(0,0,0,.18) 40%, rgba(0,0,0,.55) 100%), url(/bg/${small ? 'sm/' : ''}${t.id}.webp) center / cover no-repeat, ${t.bg}`;

export const themeById = (id: string): Theme => THEMES.find((t) => t.id === id) || THEMES[0];
export const themesFor = (kind: Kind, sub?: string) => THEMES.filter((t) => t.kinds.includes(kind) && (!t.subs || !sub || t.subs.includes(sub)));

// Har bir tur uchun sahnalar (ko'rsatish tartibi). Foydalanuvchi o'chirib-yoqishi mumkin.
export const SCENES: Record<Kind, Scene[]> = {
  birthday: [
    { id: 'envelope', icon: I.faEnvelope, title: 'Konvert', fixed: true },
    { id: 'card', icon: I.faEnvelopeOpenText, title: 'Tabrik', fixed: true },
    { id: 'photos', icon: I.faImages, title: 'Xotiralar', needs: 'photos' },
    { id: 'cake', icon: I.faCakeCandles, title: 'Tort va shamlar' },
    { id: 'balloons', icon: I.faStar, title: 'Tilakli sharlar' },
    { id: 'gift', icon: I.faGift, title: 'Sovg\'a', needs: 'gift' },
    { id: 'reply', icon: I.faComment, title: 'Javob', fixed: true },
  ],
  wedding: [
    { id: 'envelope', icon: I.faEnvelope, title: 'Konvert', fixed: true },
    { id: 'invite', icon: I.faRing, title: 'Taklifnoma', fixed: true },
    { id: 'photos', icon: I.faImages, title: 'Suratlar', needs: 'photos' },
    { id: 'countdown', icon: I.faHourglassHalf, title: 'Kunlar sanog\'i' },
    { id: 'venue', icon: I.faLocationDot, title: 'Manzil' },
    { id: 'rsvp', icon: I.faCircleCheck, title: 'Javob', fixed: true },
  ],
  holiday: [
    { id: 'envelope', icon: I.faEnvelope, title: 'Konvert', fixed: true },
    { id: 'card', icon: I.faEnvelopeOpenText, title: 'Tabrik', fixed: true },
    { id: 'photos', icon: I.faImages, title: 'Suratlar', needs: 'photos' },
    { id: 'show', icon: I.faWandMagicSparkles, title: 'Mushakbozlik' },
    { id: 'balloons', icon: I.faStar, title: 'Tilakli sharlar' },
    { id: 'gift', icon: I.faGift, title: 'Sovg\'a', needs: 'gift' },
    { id: 'reply', icon: I.faComment, title: 'Javob', fixed: true },
  ],
};

export const WISH_CHIPS: Record<string, string[]> = {
  birthday: ['Mustahkam sog\'liq', 'Cheksiz baxt', 'Orzularingiz ushalsin', 'Omad yor bo\'lsin', 'Kulgi va quvonch', 'Sevgi va iliqlik', 'Uzoq umr', 'Katta muvaffaqiyat', 'Tinchlik va xotirjamlik', 'Barakali daromad', 'Yaqinlar bilan baxtli damlar', 'Yangi cho\'qqilar'],
  holiday: ['Tinchlik', 'Fayz va baraka', 'Sog\'lik', 'Xonadoningizga qut', 'Shodlik', 'Omad', 'Mehr-oqibat', 'Orzular ushalsin'],
};

export const TEXTS: { birthday: string[]; wedding: string[]; holiday: Record<string, string[]> } = {
  birthday: [
    'Tug\'ilgan kuningiz bilan! Bugun siz uchun eng yorqin kun bo\'lsin — kulgi, iliqlik va quvonchga to\'la.',
    'Hayotingizdagi har bir kun bugungidek bayram bo\'lsin! Siz borligingiz uchun dunyo chiroyliroq.',
    'Yana bir yil — yana bir sahifa. U eng go\'zal voqealar, eng yaxshi insonlar va eng katta yutuqlarga to\'la bo\'lsin!',
    'Siz kabi ajoyib insonni tanish — katta baxt. Tug\'ilgan kuningiz muborak bo\'lsin, orzularingiz albatta ushalsin!',
    'Bugun shamlarni puflayotib eng katta orzuingizni o\'ylang — u albatta amalga oshadi. Tug\'ilgan kuningiz bilan!',
    'Qalbingiz doim yosh, ko\'zlaringiz doim porlab tursin. Sog\'lik, baxt va cheksiz omad tilayman!',
    'Do\'stim, tug\'ilgan kuning muborak! Birga o\'tgan har bir kulgimiz uchun rahmat. Oldinda yana ko\'p sarguzashtlar bizni kutmoqda!',
    'Onajon, siz bizning eng katta baxtimizsiz. Tug\'ilgan kuningiz muborak bo\'lsin, umringiz uzoq bo\'lsin!',
    'Dadajon, siz — bizning tog\'imiz va tayanchimiz. Tug\'ilgan kuningiz bilan, sog\'-salomat bo\'ling!',
    'Azizim, sen bilan har bir kun bayram. Bugun esa — eng kattasi. Tug\'ilgan kuning muborak, jonim!',
  ],
  wedding: [
    'Hayotimizning eng baxtli kunida sizni ham yonimizda ko\'rishni istaymiz. Nikoh to\'yimizga tashrif buyurishingizni so\'raymiz.',
    'Ikki qalb bir bo\'ladigan kunda siz aziz mehmonimiz bo\'ling. To\'yimizga lutfan taklif etamiz!',
    'Muhabbatimiz bayramiga sizni chin dildan taklif qilamiz. Sizsiz bu kun to\'liq bo\'lmaydi.',
    'Farzandlarimizning nikoh to\'yiga oilangiz bilan tashrif buyurishingizni so\'raymiz. Dasturxonimiz siz bilan to\'kin bo\'lsin.',
  ],
  holiday: {
    navruz: ['Navro\'zi olam muborak! Bahor sizning xonadoningizga ham yangi umid, fayz va baraka olib kirsin.', 'Tabiat uyg\'onganidek, qalbingizda ham yangi orzular uyg\'onsin. Navro\'z muborak!'],
    ramazon: ['Ramazon hayitingiz muborak! Tutgan ro\'zalaringiz, qilgan ibodatlaringiz qabul bo\'lsin.', 'Hayit kunlari xonadoningizga tinchlik, dasturxoningizga baraka, qalbingizga xotirjamlik olib kelsin.'],
    qurbon: ['Qurbon hayitingiz muborak! Qilgan ibodatlaringiz qabul bo\'lsin, xonadoningiz doim fayzli bo\'lsin.', 'Bu muborak kunlarda duolaringiz ijobat bo\'lsin, yaqinlaringiz doim yoningizda bo\'lsin.'],
    mart8: ['Bahor bayrami bilan! Siz kabi go\'zal va mehribon ayollar bu dunyoni yanada chiroyli qiladi.', 'Har doim gullardek go\'zal, bahordek yosh bo\'ling! 8-mart bayramingiz muborak!'],
    yangiyil: ['Yangi yilingiz muborak! Kelayotgan yil eskisidan ham baxtliroq, omadliroq va yorqinroq bo\'lsin!', 'Yangi yil — yangi orzular, yangi cho\'qqilar. Barchasiga erishishingizni tilayman!'],
    bitiruv: ['Bitiruvingiz muborak! Bu — katta yo\'lning boshi. Oldinda sizni ajoyib cho\'qqilar kutmoqda!', 'Mehnatingiz samarasini ko\'rgan kuningiz bilan! Endi esa yangi orzular sari olg\'a!'],
    chaqaloq: ['Farzand muborak! Chaqaloq sog\'-salomat, baxtli bo\'lib o\'ssin, sizlarga quvonch keltirsin.', 'Oilangizga yangi a\'zo qo\'shilgani bilan! Uyingiz kulgi va baxtga to\'lsin.'],
    ustoz: ['Aziz ustoz, bergan bilimingiz va mehringiz uchun cheksiz rahmat! Bayramingiz muborak!', 'Bizni hayotga tayyorlagan ustozimga — sog\'lik, sabr va shogirdlar quvonchini tilayman!'],
    mustaqillik: ['Mustaqillik bayramingiz muborak! Yurtimiz tinch, osmonimiz musaffo bo\'lsin!', 'Ona yurtimiz gullab-yashnasin! Bayramingiz qutlug\' bo\'lsin!'],
  },
};

export const REPLY_CHIPS: { text: string; icon: IconDefinition }[] = [
  { text: 'Rahmat', icon: I.faHeart }, { text: 'Juda yoqdi', icon: I.faFaceGrinHearts }, { text: 'Yig\'lab yubordim', icon: I.faFaceSadTear },
  { text: 'Siz eng zo\'risiz!', icon: I.faFire }, { text: 'Kutilmagan bo\'ldi', icon: I.faFaceSurprise }, { text: 'Quchoqlayman', icon: I.faHandHoldingHeart },
];
