import type { HolidayId, L10n, Lang, TemplateDef } from "./types";

/** Tabrik so'zlari. Matnlardagi {a} — murojaat ("Nodira onajon"), {n} — kiritilgan ism. */
export type Voice = "mom" | "girl" | "friend" | HolidayId;

const w = (uz: string, ru: string): L10n => ({ uz, ru });

const LETTERS: Record<Voice, L10n[]> = {
  mom: [
    w(
      "{a}, dunyodagi eng iliq joy — sizning quchog'ingiz. Biz qancha ulg'aysak ham, yoningizda yana o'sha beg'am bolalarmiz. Tunlari uxlamay o'qigan duolaringiz, bizdan yashirgan charchoqlaringiz uchun ming bora rahmat. Tug'ilgan kuningiz muborak, baxtimizga doim sog' bo'ling!",
      "{a}, самое тёплое место на свете — ваши объятия. Сколько бы лет нам ни было, рядом с вами мы снова беззаботные дети. Спасибо за бессонные ночи, за молитвы и за усталость, которую вы от нас прятали. С днём рождения, будьте здоровы нам на радость!",
    ),
    w(
      "{a}, uyimizning chirog'i — siz. Siz kulsangiz, devorlar ham nur sochadi, siz duo qilsangiz, yo'llarimiz ochiladi. Bizga bergan mehringizni umrimiz davomida qaytarolmaymiz, lekin har kuni shunga harakat qilamiz. Tug'ilgan kuningiz bilan, jonimizdan aziz insonimiz!",
      "{a}, вы — свет нашего дома. Когда вы улыбаетесь, светлеют стены, когда молитесь — открываются дороги. Нам не вернуть вам всей вашей любви, но мы будем стараться каждый день. С днём рождения, самый дорогой наш человек!",
    ),
    w(
      "{a}, birinchi so'zimiz sizning ismingiz edi, birinchi qadamimiz sizning qo'lingizda bo'ldi. Bugun nimagaki erishgan bo'lsak, hammasining ortida sizning mehnatingiz turibdi. Qo'llaringizdan o'pamiz. Umringiz uzoq, har kuningiz xotirjam bo'lsin!",
      "{a}, нашим первым словом было ваше имя, а первый шаг мы сделали, держась за вашу руку. За всем, чего мы достигли, стоит ваш труд. Целуем ваши руки. Долгих вам лет и спокойных дней!",
    ),
    w(
      "{a}, sochingizdagi har bir oq tola — biz uchun kechirgan bir tashvishingiz, yuzingizdagi har bir chiziq — bizga hadya qilgan bir tabassumingiz. Siz biz uchun hamon dunyodagi eng go'zal ayolsiz. Tug'ilgan kuningiz muborak, endi navbat bizga: sizni biz asraymiz!",
      "{a}, каждая серебристая прядь — это ваша тревога за нас, каждая морщинка — подаренная нам улыбка. Для нас вы по-прежнему самая красивая женщина на свете. С днём рождения! Теперь наша очередь беречь вас.",
    ),
    w(
      "{a}, siz pishirgan nonning hidi, siz aytgan alla, siz tutgan qo'l — bularning hech birini dunyoning boyligiga almashmaymiz. Yo'limiz qayerga tushmasin, yuragimiz doim sizning ostonangizda. Tug'ilgan kuningiz bilan! Dasturxoningiz to'kin, qalbingiz tinch bo'lsin.",
      "{a}, запах вашего хлеба, ваша колыбельная, ваша рука — этого мы не променяем ни на какие богатства. Куда бы ни вела дорога, сердце всегда у вашего порога. С днём рождения! Пусть в доме будет достаток, а на душе — покой.",
    ),
    w(
      "{a}, hayotda ko'p ustozlarimiz bo'ldi, lekin sabrni, mehrni va kechirishni bizga siz o'rgatdingiz. Siz bor joyda qish ham iliq, oddiy choy ham bayram. Alloh sizga mustahkam sog'lik, biz farzandlaringizga esa sizni xursand qilish baxtini bersin!",
      "{a}, учителей в жизни было много, но терпению, нежности и прощению нас научили вы. Рядом с вами и зима тёплая, и простой чай — праздник. Пусть Всевышний даст вам крепкого здоровья, а нам — счастье вас радовать!",
    ),
    w(
      "{a}, biz sizga «rahmat» deyishni ko'pincha unutamiz. Bugun shuni baralla aytamiz: yuvib-taragan qo'llaringizga, bizni kutib yo'lga tikilgan ko'zlaringizga, hech qachon tugamaydigan mehringizga rahmat! Tug'ilgan kuningiz muborak, umringiz gullarga to'lsin!",
      "{a}, мы часто забываем сказать вам «спасибо». Сегодня говорим это громко: спасибо вашим заботливым рукам, глазам, что смотрят на дорогу в ожидании нас, и вашей бесконечной любви! С днём рождения, пусть жизнь будет полна цветов!",
    ),
    w(
      "{a}, yer yuzida jannatning hidi bo'lsa, u sizning ro'molingizdan keladi. Siz bizning duogo'yimiz, suyanchimiz va eng yaqin sirdoshimizsiz. Yana uzoq yillar davramizning to'rida o'tiring, nabiralar, evaralar ardog'ida yuring. Tug'ilgan kuningiz qutlug' bo'lsin!",
      "{a}, если на земле есть аромат рая, то он от вашего платка. Вы — наша молитва, опора и самый близкий друг. Пусть ещё много лет ваше место будет во главе стола, в окружении внуков и правнуков. С днём рождения!",
    ),
  ],
  girl: [
    w(
      "{a}, bugun osmon ham biroz tiniqroq, quyosh ham biroz erkaroq — chunki sening kuning! Kulging atrofdagilarni isitadi, ko'zlaringdagi uchqun hech qachon so'nmasin. Orzularing qancha katta bo'lsa, omading ham shuncha katta bo'lsin. Tug'ilgan kuning muborak!",
      "{a}, сегодня даже небо яснее, а солнце ласковее — ведь это твой день! Твой смех согревает всех вокруг, пусть искорка в глазах никогда не гаснет. Пусть удача будет такой же большой, как твои мечты. С днём рождения!",
    ),
    w(
      "{a}, sen kirgan xonada bahor boshlanadi. Nafis, aqlli va samimiyliging bilan hammaga o'rnaksan. Yangi yoshing senga yangi shaharlar, yangi do'stlar va yuragingni hayajonga soladigan yangiliklar olib kelsin. Doim shunday go'zal bo'l!",
      "{a}, когда ты входишь в комнату, начинается весна. Нежная, умная, искренняя — с тебя хочется брать пример. Пусть новый год жизни принесёт новые города, новых друзей и приятное волнение. Оставайся такой же прекрасной!",
    ),
    w(
      "{a}, ertaklardagi malikalar toj kiyadi, sening tojing — mehribonliging. Hech kim senga «qo'lingdan kelmaydi» deya olmasin: kelishini hammamiz bilamiz! Yo'llaring yorug', kunlaring shirin, yuraging yengil bo'lsin. Tug'ilgan kuning bilan!",
      "{a}, принцессы в сказках носят корону, а твоя корона — доброта. Пусть никто не скажет «у тебя не получится»: мы-то знаем, что получится всё! Светлых дорог, сладких дней и лёгкого сердца. С днём рождения!",
    ),
    w(
      "{a}, yulduzlar tunda ko'rinadi, sen esa kunduzi ham porlaysan. Bugun shamlarni puflayotib eng dadil orzuingni tut — u seni allaqachon kutib turibdi. Senga cheksiz kulgi, sadoqatli dugonalar va mo'jizalarga to'la yil tilaymiz!",
      "{a}, звёзды видно ночью, а ты сияешь и днём. Задувая свечи, загадай самую смелую мечту — она тебя уже ждёт. Желаем бесконечного смеха, верных подруг и года, полного чудес!",
    ),
    w(
      "{a}, ba'zi insonlar borki, ular bilan oddiy kun ham esda qoladi. Sen aynan shundaysan. O'zingga ishon, o'zingni sev va hech qachon kulishdan to'xtama. Bugungi hamma gullar, hamma qo'shiqlar va hamma tilaklar — senga!",
      "{a}, есть люди, с которыми запоминается даже обычный день. Ты именно такая. Верь в себя, люби себя и никогда не переставай смеяться. Все цветы, все песни и все пожелания сегодня — тебе!",
    ),
    w(
      "{a}, kapalak qanotiday nozik, lekin eng baland cho'qqini ham zabt eta oladigan kuchli qizsan. Hayot senga faqat chiroyli sahifalarini ochsin, har bir bobida baxt bo'lsin. Tug'ilgan kuning qutlug' bo'lsin, gulday ochilib yur!",
      "{a}, ты нежная, как крыло бабочки, но достаточно сильная для самой высокой вершины. Пусть жизнь открывает тебе только красивые страницы, и в каждой главе будет счастье. С днём рождения, цвети!",
    ),
    w(
      "{a}, sening borliging — yaqinlaring uchun sovg'a. Bugun esa sovg'alar senga! Yangi yoshingda ko'proq sayohat qil, ko'proq raqs tush, kamroq xavotir ol. Qolganini biz duo va mehrimiz bilan to'ldiramiz. Tug'ilgan kuning muborak!",
      "{a}, ты сама — подарок для близких. Но сегодня подарки тебе! В новом году жизни больше путешествуй, больше танцуй и меньше тревожься. Остальное мы дополним молитвами и любовью. С днём рождения!",
    ),
    w(
      "{a}, agar baxtning ranggi bo'lsa, u sening kulgingga o'xshaydi. Ko'nglingdagi bolalikni yo'qotma, ko'zlaringdagi qiziquvchanlikni asra. Oldinda seni ajoyib kunlar kutmoqda, biz esa har birida yoningda bo'lamiz. Bayraming bilan!",
      "{a}, если бы у счастья был цвет, он был бы похож на твою улыбку. Не теряй детство в душе и береги любопытство в глазах. Впереди чудесные дни, и в каждом из них мы рядом. С праздником!",
    ),
  ],
  friend: [
    w(
      "{a}, tug'ilgan kuningiz muborak! Hayotingizning yangi sahifasi eng yaxshi xabarlar, ishonchli insonlar va ro'yobga chiqqan orzular bilan to'lsin. Sog'lik — mustahkam, ko'ngil — xotirjam, yo'llar — ochiq bo'lsin!",
      "{a}, с днём рождения! Пусть новая страница жизни наполнится добрыми вестями, надёжными людьми и сбывшимися мечтами. Крепкого здоровья, спокойствия на душе и открытых дорог!",
    ),
    w(
      "{a}, siz bilan suhbatlashgan odam yengil tortadi, siz bilan yo'lga chiqqan odam adashmaydi. Shunday inson borligi uchun shukr. Yangi yoshingizda mehnatingiz qadrlansin, kulgingiz ko'p, tashvishingiz kam bo'lsin. Tug'ilgan kuningiz bilan!",
      "{a}, после разговора с вами становится легче, а в пути с вами не заблудишься. Как хорошо, что вы есть. Пусть в новом году жизни ваш труд ценят, смеха будет больше, а забот меньше. С днём рождения!",
    ),
    w(
      "{a}, yillar o'tadi, lekin haqiqiy insoniylik eskirmaydi. Siz shuning isbotisiz. Bugun sizga eng samimiy tilaklarimizni yo'llaymiz: oilangiz bag'rida uzoq umr, ishlaringizga baraka, yuragingizga quvonch!",
      "{a}, годы идут, но настоящая человечность не стареет. Вы — тому доказательство. Шлём вам самые искренние пожелания: долгих лет в кругу семьи, успеха в делах и радости в сердце!",
    ),
    w(
      "{a}, bugun butun olam sizga «yana bir marta boshla» deyapti. Yangi maqsadlar, yangi manzillar, yangi g'alabalar oldinda! Yoningizda sizga ishonadigan insonlar bor, biz ham shulardanmiz. Tug'ilgan kuningiz qutlug' bo'lsin!",
      "{a}, сегодня весь мир говорит вам: «начинай снова». Впереди новые цели, новые места и новые победы! Рядом те, кто верит в вас, и мы среди них. С днём рождения!",
    ),
  ],
  navroz: [
    w(
      "{a}, Navro'z ayyomingiz muborak! Kun bilan tun tenglashgan kunda yuragingizda ham shodlik bilan xotirjamlik teng bo'lsin. Daraxtlar gullaganidek ishlaringiz gullasin, xonadoningizga bahor barakasi kirib kelsin!",
      "{a}, с праздником Навруз! Пусть в день, когда день равен ночи, в вашем сердце поровну будет радости и покоя. Пусть дела расцветут, как весенние сады, а в дом войдёт благодать весны!",
    ),
    w(
      "{a}, yalpiz hidi, sumalak ta'mi va boychechak kulgisi bilan Navro'z keldi! Qishning sovug'i bilan birga barcha tashvishlar ham ketsin. Yangi bahor sizga yangi orzular, sog'lik va to'kin dasturxon olib kelsin!",
      "{a}, с ароматом мяты, вкусом сумаляка и улыбкой подснежника пришёл Навруз! Пусть вместе с зимним холодом уйдут все тревоги. Пусть весна принесёт новые мечты, здоровье и щедрый стол!",
    ),
    w(
      "{a}, yer uyg'ondi, daryolar to'ldi, ko'ngillar yosh bo'ldi. Bu Navro'zda ginalar unutilib, yaqinlar yana bir dasturxon atrofida jam bo'lsin. Yilingiz qutlug', ekkaningiz hosilli, niyatingiz ijobat bo'lsin!",
      "{a}, земля проснулась, реки наполнились, сердца помолодели. Пусть в этот Навруз забудутся обиды, а близкие снова соберутся за одним столом. Счастливого года и исполнения желаний!",
    ),
  ],
  ramazon: [
    w(
      "{a}, Ramazon hayitingiz muborak bo'lsin! Tutgan ro'zalaringiz, o'qigan duolaringiz va qilgan xayr-ehsonlaringiz qabul bo'lsin. Xonadoningizdan fayz, qalbingizdan nur arimasin!",
      "{a}, поздравляем с праздником Рамазан хайит! Пусть будут приняты ваш пост, молитвы и добрые дела. Пусть благодать не покидает ваш дом, а свет — ваше сердце!",
    ),
    w(
      "{a}, o'ttiz kunlik sabrning mukofoti — bugungi bayram. Hayit kuni ostonangizga mehmon bo'lib baraka, sog'lik va yaxshi xabarlar kelsin. Iymoningiz mustahkam, oilangiz tinch bo'lsin. Hayitingiz qutlug'!",
      "{a}, сегодняшний праздник — награда за тридцать дней терпения. Пусть в дом гостями придут достаток, здоровье и добрые вести. Крепкой веры и мира семье. С праздником!",
    ),
    w(
      "{a}, hilol ko'rindi — ko'ngillar yorishdi! Bu muborak kunda kechirganlar kechirilsin, so'raganlar topsin, sog'inganlar diydor ko'rsin. Ramazon hayiti sizga va yaqinlaringizga cheksiz xotirjamlik keltirsin!",
      "{a}, показался молодой месяц — и посветлело на душе! Пусть простившие будут прощены, просящие обретут, а скучающие увидятся. Пусть Рамазан хайит принесёт вам и близким безграничный покой!",
    ),
  ],
  qurbon: [
    w(
      "{a}, Qurbon hayitingiz muborak! Qilgan qurbonliklaringiz va pok niyatlaringiz qabul bo'lsin. Mehr-oqibat ulashgan qo'llaringiz dard ko'rmasin, dasturxoningiz doim to'kin bo'lsin!",
      "{a}, поздравляем с праздником Курбан хайит! Пусть будут приняты ваши жертвоприношения и чистые намерения. Пусть руки, что делятся добром, не знают боли, а стол всегда будет щедрым!",
    ),
    w(
      "{a}, bu ayyom bizni saxovatga, qadrlashga va yaqinlarimiz holidan xabar olishga chorlaydi. Qalbingiz doim shunday keng, uyingiz doim mehmonli, duolaringiz ijobat bo'lsin. Hayitingiz qutlug' bo'lsin!",
      "{a}, этот праздник учит нас щедрости и заботе о близких. Пусть ваше сердце всегда будет таким же широким, дом — гостеприимным, а молитвы — услышанными. С праздником!",
    ),
    w(
      "{a}, Arafa kechasining duolari, hayit tongining musaffoligi sizga nasib etsin. Alloh sizga, ota-onangiz va farzandlaringizga sog'lik, rizqingizga baraka bersin. Qurbon hayiti muborak!",
      "{a}, пусть вам достанутся молитвы ночи Арафа и чистота праздничного утра. Пусть Всевышний даст здоровья вам, родителям и детям и благословит ваш достаток. С Курбан хайитом!",
    ),
  ],
  mustaqillik: [
    w(
      "{a}, Mustaqillik bayramingiz muborak! Osmonimiz musaffo, yurtimiz tinch, bayrog'imiz doim baland bo'lsin. Shu aziz Vatanda orzularingiz ushalib, farzandlaringiz kamolini ko'ring!",
      "{a}, с Днём независимости! Пусть небо будет мирным, Родина спокойной, а флаг всегда реет высоко. Пусть на этой дорогой земле сбываются мечты и растут счастливыми ваши дети!",
    ),
    w(
      "{a}, Vatan — bu tug'ilgan uy, ona tilimiz va bir piyola choy ustidagi suhbat. Bugun shularning barchasining bayrami. O'zbekistonimiz bilan birga siz ham yuksaling, oilangizga omad va farovonlik yor bo'lsin!",
      "{a}, Родина — это отчий дом, родной язык и беседа за пиалой чая. Сегодня праздник всего этого. Растите вместе с Узбекистаном, удачи и благополучия вашей семье!",
    ),
    w(
      "{a}, yurtimizning eng ulug', eng aziz bayrami bilan tabriklaymiz! Ozod yurtning erkin nafasi qalbingizni quvonchga to'ldirsin, mehnatingiz el nazarida, xonadoningiz tinchlikda bo'lsin!",
      "{a}, поздравляем с самым великим и дорогим праздником нашей страны! Пусть дыхание свободной земли наполнит сердце радостью, труд будет в почёте, а дом — в мире!",
    ),
  ],
  ustoz: [
    w(
      "{a}, Ustoz va murabbiylar kuni muborak! Siz yozgan bir harf kimningdir kitobiga, siz aytgan bir so'z kimningdir taqdiriga aylandi. Bergan bilimingiz va sabringiz uchun ta'zim. Doim sog' bo'ling!",
      "{a}, с Днём учителя и наставника! Написанная вами буква стала чьей-то книгой, а сказанное слово — чьей-то судьбой. Низкий поклон за знания и терпение. Будьте здоровы!",
    ),
    w(
      "{a}, shogirdingiz qancha uzoqqa ketmasin, yo'lini siz yoqqan chiroq yoritadi. Bizga nafaqat fan, balki inson bo'lishni o'rgatganingiz uchun rahmat. Kasbingizning mevasini ko'rib, qadringiz baland bo'lib yuring!",
      "{a}, как бы далеко ни ушёл ученик, путь ему освещает зажжённый вами свет. Спасибо, что учили не только предмету, но и быть человеком. Пусть ваш труд ценят, а плоды его радуют!",
    ),
    w(
      "{a}, oltin kuz barglari ham bugun sizga qizil gilam to'shagan. Doskada qolgan bo'r izi o'char, ammo yurakda qolgan izingiz o'chmaydi. Aziz ustoz, bayramingiz bilan!",
      "{a}, даже золотые листья осени сегодня стелют вам ковёр. След мела на доске сотрётся, но ваш след в сердце — никогда. Дорогой учитель, с праздником!",
    ),
  ],
  yangiyil: [
    w(
      "{a}, Yangi yilingiz muborak! Soat o'n ikkiga bong urganda barcha g'am eski yilda qolsin, eng shirin orzu yangi yilga siz bilan birga o'tsin. Uyingiz mandarin hidi, kulgi va iliqlikka to'lsin!",
      "{a}, с Новым годом! Когда часы пробьют двенадцать, пусть печали останутся в старом году, а самая сладкая мечта перейдёт с вами в новый. Пусть дом наполнится ароматом мандаринов, смехом и теплом!",
    ),
    w(
      "{a}, qor har bir tomga bir xil yog'adi, lekin yangi yil mo'jizasi har kimga alohida keladi. Sizga kelayotgani eng kattasi bo'lsin! Sog'lik, omad va yaqinlar davrasidagi uzun kechalar tilaymiz!",
      "{a}, снег падает на все крыши одинаково, но новогоднее чудо к каждому приходит своё. Пусть ваше будет самым большим! Здоровья, удачи и долгих вечеров в кругу близких!",
    ),
    w(
      "{a}, oldingizda 365 ta toza sahifa turibdi. Ularga kulgi, sayohat, yutuq va mehrni yozing! O'tgan yilning yaxshisi siz bilan qolsin, kelayotgan yilning eng yaxshisi sizni topsin. Yangi yil bilan!",
      "{a}, перед вами 365 чистых страниц. Впишите в них смех, путешествия, победы и любовь! Пусть лучшее из прошлого года останется с вами, а лучшее из нового вас найдёт. С Новым годом!",
    ),
  ],
  himoyachi: [
    w(
      "{a}, Vatan himoyachilari kuni muborak! Tinch uyqumiz ortida sizning bedor kechalaringiz bor. Mardligingiz, so'zingizga sodiqligingiz uchun rahmat. Doim sog'-omon, boshingiz baland bo'lsin!",
      "{a}, с Днём защитников Родины! За нашим спокойным сном — ваши бессонные ночи. Спасибо за мужество и верность слову. Будьте здоровы и всегда с высоко поднятой головой!",
    ),
    w(
      "{a}, mard yigit nafaqat chegarani, balki oilasini, do'stini va so'zini ham himoya qiladi. Siz aynan shundaysiz. Kuchingizga kuch, yuragingizga xotirjamlik qo'shilsin. Bayramingiz bilan!",
      "{a}, настоящий мужчина защищает не только границу, но и семью, друга и своё слово. Вы именно такой. Пусть прибавится сил, а на сердце будет спокойно. С праздником!",
    ),
    w(
      "{a}, Vatan himoyasi — eng muqaddas burch, uni ado etayotganlar esa el ardog'ida. Yelkangizdagi mas'uliyat yengil, yo'lingiz ochiq, kutganlaringiz yoningizda bo'lsin!",
      "{a}, защита Родины — священный долг, а тех, кто его исполняет, чтит народ. Пусть ответственность будет по плечу, дорога открытой, а любимые — рядом!",
    ),
  ],
  konstitutsiya: [
    w(
      "{a}, Konstitutsiya kuni muborak! Haq-huquqimiz qomusi bo'lgan shu kunda sizga adolatli kunlar, ishonchli yo'llar va farovon hayot tilaymiz. Yurtimiz tinch, xonadoningiz obod bo'lsin!",
      "{a}, с Днём Конституции! В этот день желаем вам справедливости, уверенных дорог и благополучия. Мира стране и достатка вашему дому!",
    ),
    w(
      "{a}, kuchli davlat huquqini bilgan va burchini ado etgan insonlardan boshlanadi. Siz shunday insonlardan birisiz. Bayramingiz qutlug', ishlaringiz barakali, oilangiz baxtli bo'lsin!",
      "{a}, сильное государство начинается с людей, знающих свои права и выполняющих свой долг. Вы один из них. С праздником, успехов и счастья семье!",
    ),
    w(
      "{a}, bosh qomusimiz bayrami bilan samimiy tabriklaymiz! Qonun ustuvor, so'z erkin, kelajak yorug' bo'lgan yurtda farzandlaringiz baxtini ko'ring!",
      "{a}, сердечно поздравляем с праздником главного закона! Пусть ваши дети будут счастливы в стране, где уважают закон, слово свободно, а будущее светло!",
    ),
  ],
  til: [
    w(
      "{a}, O'zbek tili bayrami muborak! Navoiy g'azallarini, onamizning allasini va bolalikdagi ertaklarni bizga shu til yetkazdi. So'zingiz doim shirin, nutqingiz ravon, ko'nglingiz keng bo'lsin!",
      "{a}, с праздником узбекского языка! Этот язык донёс до нас газели Навои, мамину колыбельную и сказки детства. Пусть ваше слово будет сладким, речь — плавной, а душа — широкой!",
    ),
    w(
      "{a}, til — millatning yuragi. Uni asragan inson o'z ildizini asraydi. Ona tilimizda aytilgan har bir «assalom»ingiz mehr ulashsin, har bir duoyingiz ijobat bo'lsin. Bayramingiz bilan!",
      "{a}, язык — сердце народа. Кто бережёт его, бережёт свои корни. Пусть каждое ваше «ассалом» дарит тепло, а каждая молитва будет услышана. С праздником!",
    ),
    w(
      "{a}, dunyoda minglab til bor, lekin «onajon» so'zi faqat o'zbekchada shunchalik iliq yangraydi. Shu boylikni birga asraylik. O'zbek tili bayrami qutlug' bo'lsin!",
      "{a}, в мире тысячи языков, но слово «онажон» так тепло звучит только по-узбекски. Давайте вместе беречь это богатство. С праздником узбекского языка!",
    ),
  ],
};

const WISHES: Record<Exclude<Voice, "friend">, L10n[]> = {
  mom: [
    w("{a}, kulgingiz uyimizdan arimasin", "{a}, пусть ваш смех всегда звучит в доме"),
    w("Duolaringiz bizning qalqonimiz", "Ваши молитвы — наш щит"),
    w("{n} ismi — biz uchun eng shirin so'z", "{n} — самое сладкое для нас слово"),
    w("Qo'llaringizdan ming bora o'pamiz", "Тысячу раз целуем ваши руки"),
    w("Oyoqlaringiz ostida jannat bor", "Рай — под вашими ногами"),
    w("Dardingiz bizga, quvonchimiz sizga", "Ваши печали — нам, наша радость — вам"),
    w("Har tongingiz xushxabar bilan boshlansin", "Пусть каждое утро начинается с доброй вести"),
    w("{a}, siz bor ekansiz, biz hali bolamiz", "{a}, пока вы рядом, мы всё ещё дети"),
    w("Nabiralaringiz to'yida to'rda o'tiring", "Сидите на почётном месте на свадьбах внуков"),
    w("Ko'zlaringiz faqat quvonchdan yoshlansin", "Пусть слёзы будут только от счастья"),
    w("Siz pishirgan oshning ta'mi boshqa", "Вкуснее вашего плова на свете нет"),
    w("Mehringiz qishda ham isitadi", "Ваше тепло греет даже зимой"),
    w("{a}, hajga borish nasib etsin", "{a}, пусть сбудется мечта о хадже"),
    w("Yuz yoshni birga nishonlaylik", "Отметим вместе ваше столетие"),
  ],
  girl: [
    w("{a}, orzularing qanot chiqarsin", "{a}, пусть мечты обретут крылья"),
    w("Kulging eng chiroyli taqinchog'ing", "Улыбка — твоё лучшее украшение"),
    w("{n} — porlash uchun tug'ilgan", "{n} — рождена сиять"),
    w("Dugonalaring sadoqatli bo'lsin", "Верных тебе подруг"),
    w("Har kuning ertakdek o'tsin", "Пусть каждый день будет как сказка"),
    w("Ko'zlaringdagi uchqun so'nmasin", "Пусть искорка в глазах не гаснет"),
    w("{a}, dunyo sening ranglaringni kutyapti", "{a}, мир ждёт твоих красок"),
    w("Eng uzoq shaharlarni ko'r", "Увидь самые далёкие города"),
    w("Gullar doim sababsiz kelsin", "Пусть цветы дарят без повода"),
    w("O'zingga ishon, hammasi bo'ladi", "Верь в себя, всё получится"),
    w("Yulduzlar senga havas qilsin", "Пусть звёзды завидуют тебе"),
    w("Yuraging doim bahor bo'lsin", "Пусть в сердце всегда будет весна"),
    w("{a}, baxt sening manzilingni biladi", "{a}, счастье знает твой адрес"),
    w("Malikalar ham senchalik emas", "До тебя и принцессам далеко"),
  ],
  navroz: [
    w("Sumalakdek shirin kunlar", "Дней сладких, как сумаляк"), w("Yetti toshga yetti niyat", "Семь камешков — семь желаний"), w("Boychechakdek yangi umid", "Надежды, как первый подснежник"),
    w("Bog'ingiz gulga to'lsin", "Пусть сад утопает в цветах"), w("Dasturxoningiz to'kin bo'lsin", "Щедрого стола"), w("Ginalar erib ketsin", "Пусть обиды растают"),
  ],
  ramazon: [
    w("Ro'zalaringiz qabul bo'lsin", "Пусть пост будет принят"), w("Uyingizga fayz yog'ilsin", "Благодати вашему дому"), w("Duolaringiz ijobat bo'lsin", "Пусть молитвы будут услышаны"),
    w("Qalbingiz nurga to'lsin", "Света вашему сердцу"), w("Rizqingizga baraka", "Достатка и изобилия"), w("Yaqinlar doim jam bo'lsin", "Пусть близкие всегда будут вместе"),
  ],
  qurbon: [
    w("Niyatlaringiz qabul bo'lsin", "Пусть намерения будут приняты"), w("Saxovatingiz qaytsin", "Пусть щедрость вернётся к вам"), w("Xonadoningiz mehmonli bo'lsin", "Пусть дом будет полон гостей"),
    w("Ota-onangiz sog' bo'lsin", "Здоровья родителям"), w("Muborak safarlar nasib etsin", "Благословенных вам путешествий"), w("Mehr-oqibat uzilmasin", "Пусть не прервётся доброта"),
  ],
  mustaqillik: [
    w("Osmonimiz musaffo bo'lsin", "Мирного неба"), w("Bayrog'imiz baland hilpirasin", "Пусть флаг реет высоко"), w("Yurtimiz obod bo'lsin", "Процветания Родине"),
    w("Farzandlar kamolini ko'ring", "Видеть успехи детей"), w("Mehnatingiz qadr topsin", "Пусть труд будет оценён"), w("Elimiz doim ahil bo'lsin", "Согласия народу"),
  ],
  ustoz: [
    w("Shogirdlaringiz faxringiz bo'lsin", "Гордиться учениками"), w("Bergan bilimingiz — nur", "Ваши знания — свет"), w("Sabringizga ta'zim", "Поклон вашему терпению"),
    w("Ovozingiz doim jarangdor bo'lsin", "Звонкого вам голоса"), w("Qadringiz doim baland", "Пусть вас всегда ценят"), w("Har darsingiz esda qoladi", "Каждый урок останется в памяти"),
  ],
  yangiyil: [
    w("Mo'jiza eshigingizni taqillatsin", "Пусть чудо постучит в дверь"), w("12 oy — 12 ta quvonch", "12 месяцев — 12 радостей"), w("Orzuingiz qor bilan yog'sin", "Пусть мечты сыплются, как снег"),
    w("Archa tagida eng zo'r sovg'a", "Лучший подарок под ёлкой"), w("Uyingiz kulgiga to'lsin", "Дом, полный смеха"), w("Yaqinlar davrasi keng bo'lsin", "Большого круга близких"),
  ],
  himoyachi: [
    w("Yo'lingiz doim omon bo'lsin", "Безопасных дорог"), w("Yelkangiz tog'dek mustahkam", "Плечи крепки, как горы"), w("Kutganlaringiz yoningizda", "Любимые всегда рядом"),
    w("Mardligingizga tasanno", "Браво вашему мужеству"), w("Tunlaringiz tinch o'tsin", "Спокойных ночей"), w("Sog'ligingiz po'latdek bo'lsin", "Железного здоровья"),
  ],
  konstitutsiya: [
    w("Haqiqat doim siz tomonda", "Правда на вашей стороне"), w("Yurtimiz tinch bo'lsin", "Мира стране"), w("Ishingiz barakali bo'lsin", "Успехов в делах"),
    w("So'zingiz o'tkir bo'lsin", "Веского слова"), w("Kelajagingiz yorug'", "Светлого будущего"), w("Oilangiz baxtli bo'lsin", "Счастья семье"),
  ],
  til: [
    w("So'zingiz asaldek shirin", "Слов сладких, как мёд"), w("Navoiydek so'zga chechan", "Красноречия Навои"), w("Duoyingiz ona tilida", "Молитв на родном языке"),
    w("Kitoblar do'stingiz bo'lsin", "Книг в друзья"), w("Ildizimiz mustahkam bo'lsin", "Крепких корней"), w("Ertaklar avlodga qolsin", "Пусть сказки живут в поколениях"),
  ],
};

/* ---------- Ismning har bir harfiga tilak ---------- */

const HARF: Record<"mom" | "girl", Record<string, string[]>> = {
  mom: {
    A: ["Alla aytgan ovozingiz — eng birinchi qo'shig'imiz", "Ardog'imizdagi yagona malikasiz", "Aslo so'nmaydigan mehrsiz", "Atirgulni ham uyaltiradigan go'zalsiz"],
    B: ["Bag'ringiz — dunyodagi eng tinch joy", "Barakamiz sizning duoyingizdan"], D: ["Duolaringiz yo'limizni yoritadi", "Dardimizni aytmasak ham bilasiz"],
    E: ["Eng birinchi ustozimizsiz", "Erkalab aytgan so'zlaringiz hali ham quloqda"], F: ["Fidoyiligingizga so'z yetmaydi", "Farishtamizsiz"], G: ["Guldek nafis, tog'dek kuchlisiz", "G'amimizni yelkangizga oldingiz"],
    H: ["Har bir yutug'imiz ortida siz turibsiz", "Hayotimizning eng yorug' sahifasisiz"],
    I: ["Iliq qo'llaringizni sog'inib yuramiz", "Ishonchingiz bizga qanot berdi", "Istaklarimizni aytmasdan bilasiz", "Ibratlisiz, biz sizga o'xshashni istaymiz"],
    J: ["Jonimizdan ham azizsiz", "Jannat hidi sizdan keladi"], K: ["Kulsangiz, uyimizda quyosh chiqadi", "Kechirishni sizdan o'rgandik"], L: ["Lolalar ham sizga havas qiladi", "Lahzalarimizning eng shirini siz bilan"],
    M: ["Mehringiz daryodek tugamaydi", "Mo'jizaning ismi — Ona"], N: ["Nur taratib turgan chirog'imizsiz", "Nonning hidi ham sizni eslatadi"],
    O: ["Onalarning eng mehribonisiz", "Ostonangiz — eng aziz manzilimiz", "Og'ushingizda hamma dard yengillashadi", "Olamda sizdek yagona"],
    P: ["Parvozimizga qanot bo'ldingiz", "Poklikni sizdan o'rgandik"], Q: ["Qalbingizda hammamizga joy bor", "Qadringizni har kuni bilamiz"], R: ["Rahmat degan so'z sizga kamlik qiladi", "Rizqimizga baraka bo'lgan qo'llaringiz"],
    S: ["Sabringiz tog'larni ham yengadi", "Siz bor joy — bizning uyimiz"], T: ["Tabassumingiz — eng katta sovg'amiz", "Tunlari biz uchun uyg'oq bo'lgansiz"], U: ["Umrimizning bahorisiz", "Uyimizning ustuni va chirog'isiz", "Umringiz uzoq bo'lsin"],
    V: ["Vafodorlikning timsolisiz", "Vaqt sizga faqat joziba qo'shadi"], X: ["Xotirjamligimiz — sizning duoyingiz", "Xonadonimizning fayzisiz"], Y: ["Yuragingiz — cheksiz mehr xazinasi", "Yo'limizga tikilgan ko'zlaringizdan o'pamiz"], Z: ["Ziyo taratgan yuzingizga to'ymaymiz", "Zahmatlaringiz uchun ta'zim"],
    "O'": ["O'gitlaringiz umrimizga yo'ldosh", "O'xshashingiz yo'q"], "G'": ["G'amxo'rligingizning cheki yo'q", "G'ururimizsiz"], SH: ["Shirin so'zingiz — eng zo'r davo", "Shukrki, siz bizning onamizsiz"], CH: ["Chehrangizdan nur arimasin", "Chin dildan sevamiz sizni"],
  },
  girl: {
    A: ["Atirguldek nafis", "Aqli bilan ham go'zal", "Ajoyib orzular egasi", "Asaldek shirin"], B: ["Bahorni o'zi bilan olib yuradi", "Baxtga yarashadi"], D: ["Dugonalarining quyoshi", "Dunyoni ranglar bilan bezaydi"],
    E: ["Ertaklardan chiqqandek", "Erkin va dadil"], F: ["Farishtadek pok", "Faqat oldinga intiladi"], G: ["Gulday ochilib yuradi", "Go'zallikni ko'ra oladi"], H: ["Hammaning ko'ngliga yo'l topadi", "Har kuni yangi orzu bilan uyg'onadi"],
    I: ["Iliq tabassum sohibasi", "Irodasi kuchli", "Ilhom ulashadi", "Istagan cho'qqisini zabt etadi"], J: ["Jozibasi bir olam", "Jilmaysa, kun yorishadi"], K: ["Kulgisi qo'ng'iroqdek jarangdor", "Kapalakdek yengil"], L: ["Lola kabi yorqin", "Latofat timsoli"],
    M: ["Malikalarga munosib", "Mehribon va samimiy"], N: ["Nozik, lekin kuchli", "Nur sochadi"], O: ["Oydek chiroyli", "Orzulari osmon qadar", "Omad doim yonida", "Oppoq qalbli"], P: ["Porlash uchun tug'ilgan", "Parvozi baland"],
    Q: ["Quvnoqligi hammaga yuqadi", "Qalbi toza"], R: ["Raqsga tushganda dunyo aylanadi", "Ranglarga boy"], S: ["Samimiyligi bilan yurak zabt etadi", "Sehrli kulgi egasi"], T: ["Tongdek musaffo", "Tengi yo'q"],
    U: ["Uchqun ko'zli", "Umid ulashadi", "Uddasidan chiqmaydigan ishi yo'q"], V: ["Va'dasiga sodiq", "Vaqtni bayramga aylantiradi"], X: ["Xayollari rang-barang", "Xushchaqchaq"], Y: ["Yulduzdek yarqiraydi", "Yuragi keng"], Z: ["Zukko va topqir", "Ziyoli qiz"],
    "O'": ["O'ziga ishongan", "O'zgacha, betakror"], "G'": ["G'uncha kabi nafis", "G'alabalarga oshiq"], SH: ["Shirin so'z, shirin qiz", "Shamoldek erkin"], CH: ["Chiroyi ham, aqli ham joyida", "Chaqnab turadi"],
  },
};

const BUKVA: Record<string, string[]> = {
  А: ["Ангельская доброта", "Аромат весны", "Аккорд счастья"], Б: ["Бесконечная нежность", "Благородство"], В: ["Вдохновение каждого дня", "Верность"], Г: ["Глаза, полные света", "Грация"], Д: ["Душевное тепло", "Доброта без границ"],
  Е: ["Единственная на свете", "Её улыбка — наше солнце"], Ё: ["Ёлочный огонёк в душе"], Ж: ["Жемчужина семьи", "Жизнелюбие"], З: ["Забота в каждом слове", "Звёздный свет"], И: ["Искренность", "Изящество", "Источник радости"], Й: ["И нежность, и сила"],
  К: ["Красота души", "Крылья для близких"], Л: ["Любовь без условий", "Лучик света"], М: ["Мудрость сердца", "Мечта и чудо"], Н: ["Нежность", "Надежда и опора"], О: ["Обаяние", "Огонёк родного дома", "Отзывчивое сердце"],
  П: ["Прекрасна всегда", "Покой и уют"], Р: ["Радость для всех", "Родная душа"], С: ["Солнечная улыбка", "Сила и мягкость"], Т: ["Тепло родных рук", "Таких больше нет"], У: ["Умение любить", "Уют"], Ф: ["Фея добра", "Фантазия"], Х: ["Хранительница счастья", "Хрустальный смех"],
  Ц: ["Цветок среди цветов", "Царственная осанка"], Ч: ["Чуткость", "Чудо каждый день"], Ш: ["Шёлковая нежность", "Шаг навстречу мечте"], Э: ["Энергия солнца", "Элегантность"], Ю: ["Юность души", "Юмор и лёгкость"], Я: ["Яркая звезда", "Ясный взгляд"],
};

const CYR: Record<string, string> = {
  А: "A", Б: "B", В: "V", Г: "G", Д: "D", Е: "E", Ё: "Yo", Ж: "J", З: "Z", И: "I", Й: "Y", К: "K", Л: "L", М: "M", Н: "N", О: "O", П: "P", Р: "R", С: "S", Т: "T", У: "U", Ф: "F", Х: "X", Ц: "S", Ч: "CH", Ш: "SH", Щ: "SH", Ы: "I", Э: "E", Ю: "Yu", Я: "Ya", Ў: "O'", Қ: "Q", Ғ: "G'", Ҳ: "H",
};
const LAT: Record<string, string> = {
  A: "А", B: "Б", C: "К", D: "Д", E: "Э", F: "Ф", G: "Г", H: "Х", I: "И", J: "Ж", K: "К", L: "Л", M: "М", N: "Н", O: "О", P: "П", Q: "К", R: "Р", S: "С", T: "Т", U: "У", V: "В", W: "В", X: "Х", Y: "Я", Z: "З", "O'": "У", "G'": "Г", SH: "Ш", CH: "Ч",
};

/** "Nodira va opalari" -> "Nodira": harflarga birinchi so'z olinadi. */
export const firstName = (names: string) => names.trim().split(/[\s,&+]+/)[0] ?? "";

/** Ismni o'zbek alifbosi bo'yicha harflarga ajratadi: Sh, Ch, O', G' bitta harf. */
export function nameLetters(names: string): string[] {
  const word = firstName(names).replace(/[ʻʼ‘’`´]/g, "'");
  return (word.match(/sh|ch|[og]'|\p{L}/giu) ?? []).slice(0, 14).map((letter) => letter[0].toUpperCase() + letter.slice(1).toLowerCase());
}

export function nameLines(names: string, voice: "mom" | "girl", lang: Lang): { letter: string; text: string }[] {
  const seen: Record<string, number> = {};
  return nameLetters(names).flatMap((letter) => {
    const up = letter.toUpperCase();
    const key = lang === "ru" ? (BUKVA[up] ? up : LAT[up]) : (CYR[up] ?? up).toUpperCase().replace(/^(YO|YU|YA)$/, "Y").replace(/^C$/, "S").replace(/^W$/, "V");
    const list = lang === "ru" ? BUKVA[key ?? ""] : HARF[voice][key];
    if (!list) return [];
    const at = seen[key] ?? 0;
    seen[key] = at + 1;
    return [{ letter, text: list[at % list.length] }];
  });
}

/* ---------- Ismga qarab tanlash ---------- */

function hash(text: string): number {
  let value = 2166136261;
  for (const char of text.trim().toLowerCase()) value = Math.imul(value ^ (char.codePointAt(0) ?? 0), 16777619) >>> 0;
  return (value ^ (value >>> 15)) >>> 0;
}

const MOM_WORD = /(^|\s)(ona|oyi|aya|buvi|mama|мам|бабу|она|ойи|бувижон)/i;

function address(voice: Voice, names: string, lang: Lang): string {
  const name = names.trim();
  if (voice === "mom") {
    if (!name) return lang === "ru" ? "дорогая мама" : "onajon";
    if (MOM_WORD.test(name)) return name;
    return lang === "ru" ? `дорогая мама ${name}` : `${name} onajon`;
  }
  if (name) return name;
  if (voice === "girl") return lang === "ru" ? "дорогая" : "azizam";
  return lang === "ru" ? "дорогие друзья" : "qadrdonlar";
}

function fill(entry: L10n, voice: Voice, names: string, lang: Lang): string {
  const who = address(voice, names, lang);
  const text = entry[lang].replaceAll("{a}", who).replaceAll("{n}", names.trim() || who);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const voiceOf = (template: Pick<TemplateDef, "holiday" | "category">): Voice =>
  template.holiday ?? (template.category === "mom" || template.category === "girl" ? template.category : "friend");

/** Shu ism uchun barcha tayyor tabriklar; birinchisi ismga qarab tanlanadi. */
export function greetingTexts(voice: Voice, names: string, lang: Lang): string[] {
  const pool = LETTERS[voice];
  const from = hash(names) % pool.length;
  return pool.map((_, i) => fill(pool[(from + i) % pool.length], voice, names, lang));
}

/** Foydalanuvchi matnni o'zi yozmaganmi: faqat tayyor matn ism bilan birga yangilanadi. */
export const isReadyText = (text: string, voice: Voice, names: string) =>
  !text.trim() || (["uz", "ru"] as const).some((lang) => greetingTexts(voice, names, lang).includes(text));

/** Oltita tilak: ona va qizlar uchun har ismga boshqa to'plam chiqadi. */
export function greetingWishes(voice: Voice, names: string): L10n[] | null {
  if (voice === "friend") return null;
  const pool = WISHES[voice];
  let seed = hash(`${voice}${names}`);
  const order = pool.map((entry) => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return { entry, key: seed >>> 8 };
  });
  return order
    .sort((a, b) => a.key - b.key)
    .slice(0, 6)
    .map(({ entry }) => ({ uz: fill(entry, voice, names, "uz"), ru: fill(entry, voice, names, "ru") }));
}
