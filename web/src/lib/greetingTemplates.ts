import { photoTheme, tintScrim } from "./theme";
import type { BackdropKind, Category, HolidayId, L10n, Level, Mechanic, Motif, TemplateDef } from "./types";

type Input = {
  id: string;
  name: [uz: string, ru: string];
  level: Level;
  tagline: [uz: string, ru: string];
  motif: Motif;
  mechanic: Mechanic;
  photo: string;
  accent: string;
  base: string;
  backdrop: BackdropKind;
  track: string;
  /** Kimga: namuna ism. */
  to: [uz: string, ru: string];
  title: [uz: string, ru: string];
  from: [uz: string, ru: string];
  date: string;
};

let order = 100;

/** Och suratlar: ustidagi parda quyuqroq bo'ladi. */
const PALE = ["wd-rose", "hd-baby-girl", "wd-classic", "wd-suzani", "bd-pink", "bd-pastel", "bd-sunrise", "hd-navruz2", "bd-mint", "hd-teacher"];

/** id "tabrik-" bilan boshlanadi: server ham shunga qarab tabrikni taklifnomadan ajratadi. */
const card = (category: Category, input: Input, holiday?: HolidayId): TemplateDef => {
  const text = (pair: [string, string]): L10n => ({ uz: pair[0], ru: pair[1] });
  return {
    id: `tabrik-${input.id}`,
    order: (order += 1),
    name: input.name[0],
    nameRu: input.name[1],
    category,
    level: input.level,
    tagline: text(input.tagline),
    description: text(input.tagline),
    motif: input.motif,
    mechanic: input.mechanic,
    theme: photoTheme(`/bg/${input.photo}.webp`, input.accent, input.base, tintScrim(input.base, PALE.includes(input.photo))),
    backdrop: input.backdrop,
    greeting: true,
    holiday,
    photo: input.photo,
    trackId: input.track,
    demo: {
      names: input.to[0],
      namesRu: input.to[1],
      eventTitle: input.title[0],
      eventTitleRu: input.title[1],
      guestName: "",
      date: `${input.date}T09:00:00`,
      venue: "",
      mapUrl: "",
      message: "",
      schedule: [],
      dressCode: "",
      hostLine: input.from[0],
      hostLineRu: input.from[1],
    },
  };
};

const KIDS: [string, string] = ["Mehr bilan, farzandlaringiz", "С любовью, ваши дети"];
const MOM: [string, string] = ["Onajonimga", "Любимой маме"];
const GIRLS: [string, string] = ["Mehr bilan, dugonalaring", "С любовью, твои подруги"];
const BDAY_GIRL: [string, string] = ["Tug'ilgan kuning muborak", "С днём рождения"];
const BDAY: [string, string] = ["Tug'ilgan kuningiz muborak", "С днём рождения"];
const FRIENDS: [string, string] = ["Hurmat bilan, do'stlaringiz", "С уважением, ваши друзья"];
const FAMILY: [string, string] = ["Hurmat bilan, oilamiz", "С уважением, наша семья"];
const ALL: [string, string] = ["Aziz yaqinlarim", "Дорогие мои"];

export const GREETINGS: TemplateDef[] = [
  /* ---------- Onalar uchun ---------- */
  card("mom", { id: "ona-ismi", name: ["Onam ismi", "Имя мамы"], level: "rich", tagline: ["Har harfi gul bo'lib ochiladi", "Каждая буква раскрывается цветком"], motif: "blossom", mechanic: "letters", photo: "wd-rose", accent: "#FFCBD8", base: "#7a2f48", backdrop: "petals", track: "tamally-maak", to: ["Nodira", "Нодира"], title: MOM, from: KIDS, date: "2027-05-14" }),
  card("mom", { id: "ona-guldasta", name: ["Onamga guldasta", "Букет для мамы"], level: "rich", tagline: ["Gullardan guldasta yig'iladi", "Соберите букет из цветов"], motif: "roseLine", mechanic: "bouquet", photo: "hd-baby-girl", accent: "#FFD5DC", base: "#8a3a55", backdrop: "petals", track: "perfect", to: ["Gulnora", "Гульнора"], title: MOM, from: KIDS, date: "2027-04-18" }),
  card("mom", { id: "ona-xati", name: ["Onamga xat", "Письмо маме"], level: "medium", tagline: ["O'rama xat yoyiladi", "Свиток с тёплыми словами"], motif: "goldFrame", mechanic: "scroll", photo: "wd-champagne", accent: "#F7D58B", base: "#3a220c", backdrop: "bokeh", track: "die-with-a-smile", to: ["Saodat", "Саодат"], title: MOM, from: KIDS, date: "2027-09-03" }),
  card("mom", { id: "ona-atirgul", name: ["Atirgullar malikasi", "Королева роз"], level: "rich", tagline: ["Gulbarglar ostida tabrik bor", "Поздравление под лепестками роз"], motif: "burgundyRose", mechanic: "petals", photo: "bd-rose", accent: "#FFC2C9", base: "#4a0510", backdrop: "petals", track: "tamally-maak", to: ["Malohat", "Малохат"], title: MOM, from: KIDS, date: "2027-02-21" }),
  card("mom", { id: "ona-marvarid", name: ["Marvarid onam", "Мамина жемчужина"], level: "medium", tagline: ["Chig'anoq ichidagi marvarid", "Жемчужина в раковине"], motif: "pearl", mechanic: "pearl", photo: "wd-velvet", accent: "#FFD9C9", base: "#3a0509", backdrop: "bokeh", track: "perfect", to: ["Zulfiya", "Зульфия"], title: MOM, from: KIDS, date: "2027-11-09" }),
  card("mom", { id: "ona-sandiq", name: ["Onam sandig'i", "Мамин сундук"], level: "rich", tagline: ["So'zana va sepli sandiq", "Сюзане и заветный сундук"], motif: "chest", mechanic: "treasure", photo: "wd-suzani", accent: "#FFD9A0", base: "#6a2a26", backdrop: "none", track: "ja-tebia-liubliu", to: ["Hosiyat", "Хосият"], title: MOM, from: KIDS, date: "2027-10-12" }),
  card("mom", { id: "ona-lavanda", name: ["Lavanda hidi", "Аромат лаванды"], level: "medium", tagline: ["Kapalak gulga qo'nadi", "Бабочка садится на цветок"], motif: "lavender", mechanic: "butterfly", photo: "bd-lavender", accent: "#E0CCFF", base: "#2d2350", backdrop: "petals", track: "ordinary", to: ["Dilbar", "Дилбар"], title: MOM, from: KIDS, date: "2027-06-27" }),
  card("mom", { id: "ona-oq-gul", name: ["Oq atirgul", "Белая роза"], level: "calm", tagline: ["G'uncha barmoq ostida ochiladi", "Бутон раскрывается под пальцем"], motif: "roseLine", mechanic: "bloom", photo: "wd-classic", accent: "#F6E3C0", base: "#5c4632", backdrop: "petals", track: "wildflower", to: ["Muhabbat", "Мухаббат"], title: MOM, from: KIDS, date: "2027-03-30" }),

  /* ---------- Tug'ilgan kun: hamma uchun ---------- */
  card("birthday", { id: "havo-shari", name: ["Osmon sayohati", "Полёт в небо"], level: "rich", tagline: ["Havo sharlari va moviy osmon", "Воздушные шары и голубое небо"], motif: "balloons", mechanic: "balloons", photo: "bd-kids", accent: "#FFD166", base: "#0f6fb5", backdrop: "clouds", track: "anil-emre-daldal-m", to: ["Azizbek", "Азизбек"], title: BDAY, from: FRIENDS, date: "2027-05-29" }),
  card("birthday", { id: "qora-oltin", name: ["Qora oltin", "Чёрное золото"], level: "rich", tagline: ["Oltin folga ostidagi tabrik", "Поздравление под золотой фольгой"], motif: "foil", mechanic: "scratch", photo: "bd-gold", accent: "#F1D27A", base: "#14110c", backdrop: "bokeh", track: "ordinary", to: ["Sherzod", "Шерзод"], title: BDAY, from: FRIENDS, date: "2027-09-18" }),
  card("birthday", { id: "yashil-orol", name: ["Yashil orol", "Зелёный остров"], level: "medium", tagline: ["Tropik yaproqlar va sirli qulf", "Тропические листья и секретный замок"], motif: "olive", mechanic: "swipe", photo: "bd-tropic", accent: "#DCE9B4", base: "#12250f", backdrop: "bokeh", track: "wildflower", to: ["Jahongir", "Джахонгир"], title: BDAY, from: FRIENDS, date: "2027-07-07" }),
  card("birthday", { id: "tungi-osmon", name: ["Tungi osmon", "Ночное небо"], level: "medium", tagline: ["Hilol to'lin oyga aylanadi", "Месяц становится полной луной"], motif: "moon", mechanic: "moon", photo: "wd-night", accent: "#F0D8A6", base: "#0b1230", backdrop: "stars", track: "sweater-weather", to: ["Umida", "Умида"], title: BDAY, from: FRIENDS, date: "2027-01-31" }),

  /* ---------- Milliy bayramlar ---------- */
  card("celebration", { id: "navroz-sumalak", name: ["Navro'z sumalagi", "Сумаляк Навруза"], level: "rich", tagline: ["Sumalakni kovlang, niyat qiling", "Помешайте сумаляк и загадайте желание"], motif: "blossom", mechanic: "sumalak", photo: "hd-navruz", accent: "#FFD58A", base: "#274018", backdrop: "petals", track: "ja-tebia-liubliu", to: ALL, title: ["Navro'z muborak", "С праздником Навруз"], from: FAMILY, date: "2027-03-21" }, "navroz"),
  card("celebration", { id: "navroz-bahor", name: ["Oppoq bahor", "Белая весна"], level: "medium", tagline: ["O'rik gullari va kapalak", "Цветущий сад и бабочка"], motif: "blossom", mechanic: "butterfly", photo: "hd-navruz2", accent: "#FFF1C2", base: "#2d5a86", backdrop: "petals", track: "wildflower", to: ["Karim aka", "Карим ака"], title: ["Navro'z ayyomi qutlug'", "Счастливого Навруза"], from: FAMILY, date: "2027-03-21" }, "navroz"),
  card("celebration", { id: "ramazon-hilol", name: ["Ramazon hiloli", "Полумесяц Рамадана"], level: "rich", tagline: ["Fonus nuri va to'lin oy", "Свет фонаря и полная луна"], motif: "moon", mechanic: "moon", photo: "hd-ramazon", accent: "#F2C96B", base: "#0a0805", backdrop: "stars", track: "arusat-al-noor", to: ALL, title: ["Ramazon hayiti muborak", "С Рамазан хайитом"], from: FAMILY, date: "2027-03-09" }, "ramazon"),
  card("celebration", { id: "ramazon-fonus", name: ["Masjid chiroqlari", "Огни мечети"], level: "rich", tagline: ["Uchta fonusni yoqing", "Зажгите три фонаря"], motif: "mihrab", mechanic: "lanterns", photo: "hd-ramazon2", accent: "#FFD3A0", base: "#15121f", backdrop: "stars", track: "arusat-al-noor", to: ["Abdulloh aka", "Абдуллох ака"], title: ["Hayitingiz qutlug'", "Счастливого хайита"], from: FAMILY, date: "2027-03-09" }, "ramazon"),
  card("celebration", { id: "qurbon-mehrob", name: ["Moviy mehrob", "Синий михраб"], level: "rich", tagline: ["Samarqand koshinlari va yulduz", "Самаркандская мозаика и звезда"], motif: "mihrab", mechanic: "mihrab", photo: "wd-ikat", accent: "#F3D991", base: "#132a5c", backdrop: "none", track: "arusat-al-noor", to: ALL, title: ["Qurbon hayiti muborak", "С Курбан хайитом"], from: FAMILY, date: "2027-05-16" }, "qurbon"),
  card("celebration", { id: "qurbon-zumrad", name: ["Zumrad hayit", "Изумрудный хайит"], level: "medium", tagline: ["Oltin folga ostida duo", "Молитва под золотой фольгой"], motif: "emeraldArch", mechanic: "scratch", photo: "wd-emerald", accent: "#E9D6A0", base: "#0f4a34", backdrop: "bokeh", track: "arusat-al-noor", to: ["Fotima opa", "Фотима опа"], title: ["Hayit ayyomi muborak", "С праздником хайит"], from: FAMILY, date: "2027-05-16" }, "qurbon"),
  card("celebration", { id: "mustaqillik-darvoza", name: ["Registon darvozasi", "Врата Регистана"], level: "rich", tagline: ["Oltin kalit yurt darvozasini ochadi", "Золотой ключ открывает ворота"], motif: "gate", mechanic: "key", photo: "hd-flag", accent: "#BFE6E2", base: "#4a443a", backdrop: "bokeh", track: "ja-tebia-liubliu", to: ["Yurtdoshlar", "Соотечественники"], title: ["Mustaqillik muborak", "С Днём независимости"], from: FAMILY, date: "2027-09-01" }, "mustaqillik"),
  card("celebration", { id: "mustaqillik-salyut", name: ["Bayram salyuti", "Праздничный салют"], level: "rich", tagline: ["Tungi osmonda mushaklar", "Фейерверк в ночном небе"], motif: "crown", mechanic: "hold", photo: "hd-fireworks", accent: "#FFC98A", base: "#140a06", backdrop: "stars", track: "ordinary", to: ALL, title: ["1-sentabr muborak", "С 1 сентября"], from: FAMILY, date: "2027-09-01" }, "mustaqillik"),
  card("celebration", { id: "ustoz", name: ["Ustozimga", "Моему учителю"], level: "medium", tagline: ["Oltin kuz va muhrlangan xat", "Золотая осень и запечатанное письмо"], motif: "waxSeal", mechanic: "envelope", photo: "hd-teacher", accent: "#FFE0A3", base: "#6b3a08", backdrop: "bokeh", track: "perfect", to: ["Dilorom ustoz", "Дилором устоз"], title: ["Ustozlar kuni muborak", "С Днём учителя"], from: ["Hurmat bilan, shogirdlaringiz", "С уважением, ваши ученики"], date: "2027-10-01" }, "ustoz"),
  card("celebration", { id: "til-bayrami", name: ["Ona tilim", "Родной язык"], level: "medium", tagline: ["So'zana va o'rama she'r", "Сюзане и свиток"], motif: "silk", mechanic: "scroll", photo: "wd-suzani", accent: "#FFD9A0", base: "#6a2a26", backdrop: "none", track: "tamally-maak", to: ALL, title: ["O'zbek tili bayrami", "Праздник узбекского языка"], from: FAMILY, date: "2027-10-21" }, "til"),
  card("celebration", { id: "konstitutsiya", name: ["Musaffo osmon", "Мирное небо"], level: "calm", tagline: ["Moviy osmon ostida tinchlik", "Мир под голубым небом"], motif: "goldFrame", mechanic: "origami", photo: "hd-baby-boy", accent: "#FFF0C4", base: "#1a5a96", backdrop: "clouds", track: "ordinary", to: ALL, title: ["Konstitutsiya kuni muborak", "С Днём Конституции"], from: FAMILY, date: "2027-12-08" }, "konstitutsiya"),
  card("celebration", { id: "yangi-yil-soat", name: ["Yangi yil soati", "Новогодние куранты"], level: "rich", tagline: ["Soatni 12 ga buring", "Переведите часы на 12"], motif: "galaxy", mechanic: "clock", photo: "hd-newyear", accent: "#FFD98C", base: "#0b2447", backdrop: "stars", track: "sweater-weather", to: ALL, title: ["Yangi yil muborak", "С Новым годом"], from: FAMILY, date: "2027-12-31" }, "yangiyil"),
  card("celebration", { id: "yangi-yil-archa", name: ["Archa sovg'asi", "Подарок под ёлкой"], level: "rich", tagline: ["Qizil-oltin archa va lenta", "Красно-золотая ёлка и лента"], motif: "ribbon", mechanic: "ribbon", photo: "hd-newyear2", accent: "#FFD166", base: "#3a040e", backdrop: "bokeh", track: "die-with-a-smile", to: ["Qadrdonim", "Дорогой друг"], title: ["Yangi yil bilan", "С Новым годом"], from: FRIENDS, date: "2027-12-31" }, "yangiyil"),
  card("celebration", { id: "vatan-himoyachisi", name: ["Vatan himoyachisi", "Защитник Родины"], level: "medium", tagline: ["Tinch osmon qo'riqchilariga", "Хранителям мирного неба"], motif: "goldFrame", mechanic: "swipe", photo: "wd-night", accent: "#F0D8A6", base: "#0b1230", backdrop: "stars", track: "ordinary", to: ["Otabek", "Отабек"], title: ["14-yanvar muborak", "С 14 января"], from: FAMILY, date: "2027-01-14" }, "himoyachi"),
];

/** Olib tashlangan «Qizlar uchun» bo'limi: katalogda ko'rinmaydi, oldin yuborilgan havolalar ochilishi uchun turadi. */
export const RETIRED_GREETINGS: TemplateDef[] = [
  card("girl", { id: "malika-toji", name: ["Malika toji", "Корона принцессы"], level: "rich", tagline: ["Tojni joyiga qo'ying", "Наденьте корону"], motif: "crown", mechanic: "crown", photo: "bd-sunrise", accent: "#FFD3DC", base: "#8a2f5c", backdrop: "hearts", track: "everything-is-romantic-remix", to: ["Sevinch", "Севинч"], title: BDAY_GIRL, from: GIRLS, date: "2027-04-11" }),
  card("girl", { id: "yulduz-qiz", name: ["Yulduz qiz", "Звёздная девушка"], level: "rich", tagline: ["Ismi yulduzlar bilan yoziladi", "Имя, написанное звёздами"], motif: "galaxy", mechanic: "letters", photo: "bd-space", accent: "#D9C8FF", base: "#1a1450", backdrop: "stars", track: "sweater-weather", to: ["Madina", "Мадина"], title: BDAY_GIRL, from: GIRLS, date: "2027-08-08" }),
  card("girl", { id: "kapalak", name: ["Kapalak", "Бабочка"], level: "medium", tagline: ["Oppoq gullar va kapalak", "Белые цветы и бабочка"], motif: "blossom", mechanic: "butterfly", photo: "hd-navruz2", accent: "#FFF1C2", base: "#2d5a86", backdrop: "petals", track: "wildflower", to: ["Laylo", "Лайло"], title: BDAY_GIRL, from: GIRLS, date: "2027-04-02" }),
  card("girl", { id: "pushti-sharlar", name: ["Pushti sharlar", "Розовые шары"], level: "rich", tagline: ["Sharlarni yorib, bayramni boshlang", "Лопните шары и начните праздник"], motif: "balloons", mechanic: "balloons", photo: "bd-pink", accent: "#FFC9BF", base: "#8e2f57", backdrop: "hearts", track: "anil-emre-daldal-m", to: ["Shahnoza", "Шахноза"], title: BDAY_GIRL, from: GIRLS, date: "2027-07-19" }),
  card("girl", { id: "shirin-kun", name: ["Shirin kun", "Сладкий день"], level: "rich", tagline: ["Tort, shamlar va orzu", "Торт, свечи и желание"], motif: "cake", mechanic: "cake", photo: "bd-pastel", accent: "#FFDCC8", base: "#5b3b78", backdrop: "hearts", track: "anil-emre-daldal-m", to: ["Ominaxon", "Оминахон"], title: BDAY_GIRL, from: GIRLS, date: "2027-12-05" }),
  card("girl", { id: "neon-kecha", name: ["Neon kecha", "Неоновая ночь"], level: "rich", tagline: ["Yorqin chiroqlar va musiqa", "Яркие огни и музыка"], motif: "playful", mechanic: "hold", photo: "bd-neon", accent: "#8DE7FF", base: "#061a4a", backdrop: "stars", track: "sweater-weather", to: ["Kamola", "Камола"], title: BDAY_GIRL, from: GIRLS, date: "2027-10-23" }),
  card("girl", { id: "bal-oqshomi", name: ["Bal oqshomi", "Бальный вечер"], level: "rich", tagline: ["Parda ochiladi, chiroqlar yonadi", "Занавес открывается, огни горят"], motif: "curtain", mechanic: "cord", photo: "wd-garden", accent: "#F7D9A0", base: "#2c2019", backdrop: "bokeh", track: "die-with-a-smile", to: ["Nilufar", "Нилуфар"], title: BDAY_GIRL, from: GIRLS, date: "2027-11-27" }),
  card("girl", { id: "yalpiz", name: ["Yalpiz sovg'a", "Мятный подарок"], level: "medium", tagline: ["Lentasi yechiladigan sovg'a", "Подарок с атласной лентой"], motif: "ribbon", mechanic: "ribbon", photo: "bd-mint", accent: "#CFF3DE", base: "#1f4f42", backdrop: "petals", track: "lovesong", to: ["Robiya", "Робия"], title: BDAY_GIRL, from: GIRLS, date: "2027-03-16" }),
];
