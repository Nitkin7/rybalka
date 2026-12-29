/* Original game content for «Тихая Заводь». */
window.ZAVOD_DATA = {
  saveKey: "tihaya-zavod-v1",
  saveVersion: 2,
  guideName: "Прохор",
  /* Structure only. This build does not sell currency, show ads, or open a payment flow. */
  commerce: {
    paymentsEnabled: false,
    adsEnabled: false,
    currencies: {
      coins: { id: "coins", kind: "soft", label: "Монеты" },
      diamonds: { id: "diamonds", kind: "premium", label: "Алмазы", purchasableLater: true }
    },
    future: {
      premiumSkuPrefix: "tz.diamonds.",
      rewardedPlacements: ["daily_bonus", "extra_bait", "wheel_retry"]
    }
  },
  locationAlias: {
    willow: "astrakhan",
    reeds: "astrakhan",
    pool: "akhtuba",
    bridge: "akhtuba",
    lake: "seliger"
  },
  locations: [
    {
      id: "astrakhan",
      name: "Астрахань",
      region: "Дельта Волги",
      level: 1,
      blurb: "Протоки, камыш и тихие ерики. Ловят с лодки среди зарослей.",
      depth: [1.6, 4.8],
      waterTop: 48,
      seat: { x: 17, y: 90, height: 62 },
      fightSeat: { x: 16, y: 90, height: 58 },
      float: { x: 64, y: 70 },
      idleFloat: { x: 62, y: 72 },
      fight: { x: 52, y: 72 },
      waterBox: { x0: 40, x1: 78, y0: 58, y1: 88 },
      fightOpenX0: 36,
      idleRig: "water"
    },
    {
      id: "akhtuba",
      name: "Ахтуба",
      region: "Нижняя Волга",
      level: 3,
      blurb: "Песчаный берег, ивы и деревянные мостки над речной излучиной.",
      depth: [2.4, 7.2],
      waterTop: 46,
      seat: { x: 27, y: 80, height: 46 },
      fightSeat: { x: 24, y: 80, height: 44 },
      float: { x: 70, y: 62 },
      idleFloat: { x: 68, y: 64 },
      fight: { x: 54, y: 50 },
      waterBox: { x0: 50, x1: 82, y0: 46, y1: 62 },
      fightBox: { x0: 48, x1: 80, y0: 46, y1: 60 },
      fightOpenX0: 44,
      idleRig: "water"
    },
    {
      id: "seliger",
      name: "Селигер",
      region: "Валдай",
      level: 5,
      blurb: "Лесное озеро с островами, соснами и тихими плёсами.",
      depth: [1.8, 6.4],
      waterTop: 42,
      seat: { x: 13, y: 78, height: 48 },
      fightSeat: { x: 12, y: 78, height: 46 },
      float: { x: 60, y: 56 },
      idleFloat: { x: 58, y: 58 },
      fight: { x: 62, y: 54 },
      waterBox: { x0: 46, x1: 82, y0: 46, y1: 68 },
      fightOpenX0: 34,
      idleRig: "water"
    },
    {
      id: "ladoga",
      name: "Ладога",
      region: "Карелия",
      level: 8,
      blurb: "Гранитный берег, холодная вода и открытый северный простор.",
      depth: [3.0, 9.5],
      waterTop: 46,
      seat: { x: 22, y: 69, height: 40 },
      fightSeat: { x: 23, y: 73, height: 38 },
      float: { x: 68, y: 58 },
      idleFloat: { x: 66, y: 58 },
      fight: { x: 56, y: 54 },
      waterBox: { x0: 44, x1: 86, y0: 46, y1: 72 },
      fightBox: { x0: 42, x1: 84, y0: 46, y1: 70 },
      fightOpenX0: 40,
      idleRig: "water"
    },
    {
      id: "baikal",
      name: "Байкал",
      region: "Сибирь",
      level: 11,
      blurb: "Прозрачная вода, галечный берег и горы на горизонте.",
      depth: [2.8, 12.0],
      waterTop: 40,
      seat: { x: 12, y: 94, height: 46 },
      fightSeat: { x: 11, y: 94, height: 44 },
      float: { x: 64, y: 56 },
      idleFloat: { x: 62, y: 56 },
      fight: { x: 60, y: 54 },
      waterBox: { x0: 44, x1: 86, y0: 46, y1: 74 },
      fightOpenX0: 32,
      idleRig: "water"
    }
  ],
  baits: [
    { id: "worm", name: "Червь", price: 12, pack: 10, desc: "Для мирной рыбы, окуня и ерша." },
    { id: "maggot", name: "Опарыш", price: 16, pack: 10, desc: "Мелкая рыба берёт охотно." },
    { id: "bread", name: "Хлеб", price: 8, pack: 10, desc: "Для уклейки, плотвы и воблы." },
    { id: "dough", name: "Тесто", price: 14, pack: 8, desc: "Для карася, линя, карпа и сазана." },
    { id: "corn", name: "Кукуруза", price: 18, pack: 8, desc: "Крупная мирная рыба любит зерно." },
    { id: "blood", name: "Мотыль", price: 20, pack: 8, desc: "Для леща, ерша, густеры и корюшки." },
    { id: "caddis", name: "Ручейник", price: 22, pack: 8, desc: "Для хариуса, сига и омуля." },
    { id: "live", name: "Живец", price: 28, pack: 5, desc: "Для щуки, судака, сома и жереха." }
  ],
  rods: [
    { id: "willow", name: "Ивовая удочка", price: 0, diamonds: 0, level: 1, zone: 26, rise: 1.16, power: 0.92, length: 0.92, blank: "#6b4a2a", tip: "#c4a46a", desc: "Простая береговая удочка. Зелёная зона узкая.", look: "willow" },
    { id: "cane", name: "Бамбуковая удочка", price: 90, diamonds: 0, level: 2, zone: 32, rise: 1.06, power: 1.0, length: 1.0, blank: "#c4a15a", tip: "#efe0b0", desc: "Лёгкий бамбук. Натяжение держать проще.", look: "cane" },
    { id: "floatrod", name: "Поплавочная «Заводь»", price: 240, diamonds: 0, level: 4, zone: 38, rise: 0.96, power: 1.06, length: 1.08, blank: "#2f4f3a", tip: "#d7c39a", desc: "Длинное удилище для спокойной поплавочной ловли.", look: "match" },
    { id: "feeder", name: "Фидер «Протока»", price: 520, diamonds: 6, level: 6, zone: 42, rise: 0.88, power: 1.14, length: 1.12, blank: "#3a332c", tip: "#e07a3a", desc: "Крепкая снасть для течения и крупной рыбы.", look: "feeder" },
    { id: "spin", name: "Спиннинг «Плёс»", price: 780, diamonds: 10, level: 8, zone: 46, rise: 0.82, power: 1.2, length: 0.98, blank: "#1f2a33", tip: "#d9e2ea", desc: "Жёстче бланк, рыба тянет слабее.", look: "spin" },
    { id: "master", name: "Матчевая «Тихая»", price: 1500, diamonds: 18, level: 11, zone: 52, rise: 0.74, power: 1.28, length: 1.16, blank: "#243028", tip: "#e6c56a", desc: "Самая спокойная снасть. Леска держит крупную рыбу.", look: "master" }
  ],
  reels: [
    { id: "simple", name: "Проводочная катушка", price: 0, diamonds: 0, level: 1, zone: 0, rise: 1.0, power: 1.0, desc: "Простая катушка для начала.", look: "simple" },
    { id: "inertia", name: "Инерционная катушка", price: 70, diamonds: 0, level: 2, zone: 2, rise: 0.96, power: 1.04, desc: "Ровнее сход лески.", look: "inertia" },
    { id: "spin4000", name: "Безынерционная 4000", price: 220, diamonds: 0, level: 4, zone: 4, rise: 0.9, power: 1.1, desc: "Рыба идёт к берегу быстрее.", look: "spin" },
    { id: "baitcast", name: "Мультипликатор", price: 640, diamonds: 8, level: 7, zone: 5, rise: 0.84, power: 1.16, desc: "Силовая катушка для сома и сазана.", look: "bait" },
    { id: "match", name: "Матчевая катушка", price: 1100, diamonds: 14, level: 10, zone: 7, rise: 0.78, power: 1.22, desc: "Мягкий фрикцион, широкая зелёная зона.", look: "match" }
  ],
  lines: [
    { id: "mono20", name: "Монофил 0,20", price: 0, diamonds: 0, level: 1, strength: 0.0, rise: 1.0, desc: "Тонкая леска. Рвётся быстрее на рывке.", look: "clear" },
    { id: "mono28", name: "Монофил 0,28", price: 40, diamonds: 0, level: 2, strength: 0.12, rise: 0.98, desc: "Надёжнее держит перетяг.", look: "clear" },
    { id: "fluoro", name: "Флюорокарбон 0,25", price: 120, diamonds: 0, level: 5, strength: 0.2, rise: 0.94, desc: "Жёстче и незаметнее в воде.", look: "fluoro" },
    { id: "braid", name: "Плетёнка 0,16", price: 260, diamonds: 4, level: 8, strength: 0.32, rise: 0.9, desc: "Почти не тянется, долго держит рывок.", look: "braid" }
  ],
  floats: [
    { id: "quill", name: "Гусиное перо", price: 0, diamonds: 0, level: 1, bite: 0, zone: 0, desc: "Лёгкий классический поплавок.", look: "quill" },
    { id: "waggler", name: "Ваглер", price: 36, diamonds: 0, level: 2, bite: 400, zone: 1, desc: "Хорошо виден на волне.", look: "waggler" },
    { id: "slider", name: "Скользящий поплавок", price: 90, diamonds: 0, level: 4, bite: 700, zone: 2, desc: "Для глубины. Больше времени на подсечку.", look: "slider" },
    { id: "glow", name: "Заметный поплавок", price: 180, diamonds: 3, level: 7, bite: 1100, zone: 2, desc: "Яркая антенна, поклёвку видно издалека.", look: "glow" }
  ],
  hooks: [
    { id: "n8", name: "Крючок №8", price: 0, diamonds: 0, level: 1, hold: 0.0, desc: "Мелкий крючок для некрупной рыбы.", look: "small" },
    { id: "n6", name: "Крючок №6", price: 24, diamonds: 0, level: 2, hold: 0.08, desc: "Универсальный размер.", look: "mid" },
    { id: "n4", name: "Крючок №4", price: 60, diamonds: 0, level: 5, hold: 0.14, desc: "Крепче держит крупную рыбу.", look: "large" },
    { id: "wide", name: "Крючок с широким поддевом", price: 140, diamonds: 2, level: 8, hold: 0.22, desc: "Реже бывает сход при слабом натяжении.", look: "wide" }
  ],
  skills: [
    { id: "hand", name: "Спокойная рука", desc: "Натяжение растёт медленнее." },
    { id: "patience", name: "Терпение", desc: "Больше времени, чтобы подсечь рыбу." },
    { id: "eye", name: "Острый глаз", desc: "Чаще попадается крупная рыба." },
    { id: "luck", name: "Удачливый рыбак", desc: "Редкая рыба клюёт чуть чаще." },
    { id: "line", name: "Запас лески", desc: "Леска дольше держит перетяг." }
  ],
  fish: [
    { id: "vobla", name: "Вобла", rarity: 1, fight: 0.8, weight: [0.08, 0.4], price: 26, xp: 8, baits: ["worm", "maggot", "bread"], locations: ["astrakhan", "akhtuba"], desc: "Серебристая рыба Нижней Волги с красноватыми плавниками.", color: "#c5cdd2", belly: "#f4f7f8", fin: "#c45a48", shape: "oval" },
    { id: "roach", name: "Плотва", rarity: 1, fight: 0.82, weight: [0.08, 0.35], price: 28, xp: 8, baits: ["worm", "maggot", "bread", "blood"], locations: ["akhtuba", "seliger", "ladoga", "baikal"], desc: "Спокойная рыба с красноватыми плавниками.", color: "#b7c4b0", belly: "#eef3ea", fin: "#c45a48", shape: "oval" },
    { id: "bleak", name: "Уклейка", rarity: 1, fight: 0.72, weight: [0.04, 0.12], price: 18, xp: 6, baits: ["maggot", "bread"], locations: ["seliger", "ladoga"], desc: "Маленькая серебристая рыбка у поверхности.", color: "#c9d4dc", belly: "#f4f7f8", fin: "#d5dde2", shape: "slim" },
    { id: "perch", name: "Окунь", rarity: 1, fight: 1.0, weight: [0.12, 0.8], price: 36, xp: 10, baits: ["worm", "maggot", "blood", "live"], locations: ["astrakhan", "akhtuba", "seliger", "ladoga", "baikal"], desc: "Полосатый хищник. Берёт резко.", color: "#6f8f45", belly: "#e7d7a2", fin: "#c45132", shape: "perch" },
    { id: "ruffe", name: "Ёрш", rarity: 1, fight: 0.78, weight: [0.05, 0.18], price: 16, xp: 6, baits: ["worm", "blood"], locations: ["akhtuba", "seliger", "ladoga"], desc: "Колючий малыш у дна.", color: "#8a7a4a", belly: "#e6d7b0", fin: "#6d5c34", shape: "ruffe" },
    { id: "gudgeon", name: "Пескарь", rarity: 1, fight: 0.7, weight: [0.03, 0.1], price: 14, xp: 5, baits: ["worm", "maggot"], locations: ["seliger"], desc: "Донная рыбка с усиками на песчаном дне.", color: "#c2b48a", belly: "#f0e6cc", fin: "#a89060", shape: "slim" },
    { id: "dace", name: "Елец", rarity: 1, fight: 0.76, weight: [0.05, 0.2], price: 20, xp: 7, baits: ["worm", "maggot", "caddis"], locations: ["baikal"], desc: "Небольшая светлая рыба заливов Байкала.", color: "#c5d0c4", belly: "#f3f6f2", fin: "#d7b56a", shape: "slim" },
    { id: "crucian", name: "Карась", rarity: 2, fight: 0.95, weight: [0.15, 0.9], price: 42, xp: 12, baits: ["worm", "dough", "bread", "corn"], locations: ["astrakhan", "akhtuba", "seliger", "baikal"], desc: "Золотистая рыба тихих заводей.", color: "#d4a24a", belly: "#f3e0b0", fin: "#b88432", shape: "oval" },
    { id: "rudd", name: "Краснопёрка", rarity: 2, fight: 0.9, weight: [0.1, 0.45], price: 34, xp: 11, baits: ["maggot", "bread", "dough"], locations: ["astrakhan", "akhtuba", "seliger"], desc: "Яркие красные плавники. Держится у травы.", color: "#c4b56a", belly: "#f6edd0", fin: "#c4452d", shape: "oval" },
    { id: "tench", name: "Линь", rarity: 2, fight: 1.12, weight: [0.3, 1.6], price: 58, xp: 16, baits: ["worm", "dough", "corn"], locations: ["astrakhan", "akhtuba", "seliger"], desc: "Тёмно-оливковая рыба тихих зарослей.", color: "#4f6a3c", belly: "#c9b27a", fin: "#3d522e", shape: "tench" },
    { id: "bream", name: "Лещ", rarity: 2, fight: 1.15, weight: [0.4, 2.4], price: 64, xp: 18, baits: ["worm", "blood", "corn"], locations: ["astrakhan", "akhtuba", "seliger", "ladoga"], desc: "Высокая серебристая рыба глубины.", color: "#9aa7a4", belly: "#e8eeec", fin: "#7d8a86", shape: "bream" },
    { id: "whitebream", name: "Густера", rarity: 2, fight: 0.88, weight: [0.12, 0.5], price: 30, xp: 10, baits: ["maggot", "blood", "worm"], locations: ["astrakhan", "akhtuba", "seliger", "ladoga"], desc: "Похожа на молодого леща. Часто ходит стаей.", color: "#a8b4ae", belly: "#eef2f0", fin: "#8b9892", shape: "bream" },
    { id: "sabrefish", name: "Чехонь", rarity: 2, fight: 0.92, weight: [0.12, 0.5], price: 38, xp: 12, baits: ["maggot", "worm", "corn"], locations: ["astrakhan", "akhtuba"], desc: "Узкая серебристая рыба, похожая на саблю.", color: "#d5dde2", belly: "#f7fafb", fin: "#b7c2c8", shape: "sabre" },
    { id: "snetok", name: "Снеток", rarity: 2, fight: 0.68, weight: [0.02, 0.08], price: 16, xp: 6, baits: ["maggot", "blood"], locations: ["seliger"], desc: "Мелкая озёрная рыбка, промысловая на Селигере.", color: "#d5ddd8", belly: "#f6f8f6", fin: "#c5cec8", shape: "slim" },
    { id: "smelt", name: "Корюшка", rarity: 2, fight: 0.74, weight: [0.04, 0.16], price: 24, xp: 8, baits: ["maggot", "blood", "worm"], locations: ["ladoga"], desc: "Ладожская корюшка. Держится стаей.", color: "#cfd8d4", belly: "#f4f7f5", fin: "#b7c4be", shape: "slim" },
    { id: "vendace", name: "Ряпушка", rarity: 2, fight: 0.8, weight: [0.05, 0.22], price: 32, xp: 10, baits: ["maggot", "caddis"], locations: ["seliger", "ladoga"], desc: "Небольшая сиговая рыба холодных озёр.", color: "#c5d0d6", belly: "#f2f6f8", fin: "#9aafb8", shape: "slim" },
    { id: "ide", name: "Язь", rarity: 3, fight: 1.18, weight: [0.35, 1.8], price: 76, xp: 22, baits: ["worm", "corn", "maggot"], locations: ["astrakhan", "akhtuba", "seliger", "ladoga", "baikal"], desc: "Крупная рыба с медным отливом.", color: "#b08958", belly: "#f0e2c4", fin: "#8d6840", shape: "oval" },
    { id: "asp", name: "Жерех", rarity: 3, fight: 1.35, weight: [0.5, 2.8], price: 90, xp: 26, baits: ["live", "maggot"], locations: ["astrakhan", "akhtuba"], desc: "Стремительный хищник перекатов и слияний проток.", color: "#8ea0a8", belly: "#f2f5f6", fin: "#6e8088", shape: "slim" },
    { id: "bersh", name: "Берш", rarity: 3, fight: 1.2, weight: [0.25, 1.1], price: 70, xp: 20, baits: ["live", "worm"], locations: ["astrakhan", "akhtuba"], desc: "Родич судака. Держится глубоких мест Нижней Волги.", color: "#7a8668", belly: "#e4e0cc", fin: "#5c684c", shape: "pike" },
    { id: "pike", name: "Щука", rarity: 3, fight: 1.45, weight: [0.7, 4.2], price: 110, xp: 30, baits: ["live"], locations: ["astrakhan", "akhtuba", "seliger", "ladoga", "baikal"], desc: "Зубастая хозяйка травы и засад.", color: "#5d7a45", belly: "#d9d3a8", fin: "#3f5a30", shape: "pike" },
    { id: "zander", name: "Судак", rarity: 3, fight: 1.38, weight: [0.6, 3.6], price: 120, xp: 32, baits: ["live", "worm"], locations: ["astrakhan", "akhtuba", "seliger", "ladoga"], desc: "Сумеречный хищник бровок и ям.", color: "#6d7c62", belly: "#e6e2cc", fin: "#4e5c46", shape: "pike" },
    { id: "sazan", name: "Сазан", rarity: 3, fight: 1.48, weight: [0.9, 6.5], price: 140, xp: 36, baits: ["corn", "dough", "worm"], locations: ["astrakhan", "akhtuba"], desc: "Сильная дикая форма карпа Нижней Волги.", color: "#c4964a", belly: "#f0dcb0", fin: "#8d6a30", shape: "tench" },
    { id: "carp", name: "Карп", rarity: 3, fight: 1.4, weight: [0.8, 4.5], price: 130, xp: 34, baits: ["corn", "dough", "worm"], locations: ["seliger"], desc: "Сильная рыба. На Селигере карпа вселяли.", color: "#c4964a", belly: "#f0dcb0", fin: "#8d6a30", shape: "tench" },
    { id: "whitefish", name: "Сиг", rarity: 3, fight: 1.16, weight: [0.3, 1.8], price: 96, xp: 28, baits: ["caddis", "maggot", "worm"], locations: ["ladoga", "baikal"], desc: "Ценная сиговая рыба холодных озёр.", color: "#d5dde0", belly: "#f7fafb", fin: "#aebcc2", shape: "oval" },
    { id: "grayling", name: "Хариус", rarity: 3, fight: 1.24, weight: [0.25, 1.4], price: 100, xp: 30, baits: ["caddis", "maggot", "worm"], locations: ["ladoga", "baikal"], desc: "Рыба с высоким спинным плавником. Любит ручейника.", color: "#8a9aaa", belly: "#e8eef2", fin: "#6d4c8a", shape: "grayling" },
    { id: "omul", name: "Омуль", rarity: 4, fight: 1.28, weight: [0.3, 1.6], price: 150, xp: 42, baits: ["caddis", "maggot"], locations: ["baikal"], desc: "Главная рыба Байкала. Серебристый сиг с крупным глазом.", color: "#d0d8de", belly: "#f6f9fb", fin: "#9aafb8", shape: "slim" },
    { id: "catfish", name: "Сом", rarity: 4, fight: 1.7, weight: [1.8, 12.0], price: 180, xp: 48, baits: ["live"], locations: ["astrakhan", "akhtuba"], desc: "Тяжёлый хозяин ям Нижней Волги.", color: "#4a453c", belly: "#cfc3a4", fin: "#3a362f", shape: "cat" },
    { id: "burbot", name: "Налим", rarity: 4, fight: 1.5, weight: [0.6, 3.2], price: 140, xp: 40, baits: ["live", "worm"], locations: ["seliger", "ladoga", "baikal"], desc: "Холодолюбивая донная рыба северных и сибирских вод.", color: "#6a5a3e", belly: "#d8c9a4", fin: "#4e422c", shape: "cat" }
  ],
  questPool: [
    { id: "q-perch", type: "catch", fish: "perch", need: 3, coins: 40, xp: 24, text: "Поймайте 3 окуня" },
    { id: "q-vobla", type: "catch", fish: "vobla", need: 4, coins: 36, xp: 22, text: "Поймайте 4 воблы" },
    { id: "q-roach", type: "catch", fish: "roach", need: 4, coins: 36, xp: 22, text: "Поймайте 4 плотвы" },
    { id: "q-crucian", type: "catch", fish: "crucian", need: 3, coins: 50, xp: 28, text: "Поймайте 3 карася" },
    { id: "q-bream", type: "catch", fish: "bream", need: 2, coins: 70, xp: 36, text: "Поймайте 2 леща" },
    { id: "q-pike", type: "catch", fish: "pike", need: 1, coins: 90, xp: 40, text: "Поймайте 1 щуку" },
    { id: "q-sell", type: "sell", need: 120, coins: 30, xp: 20, text: "Продайте рыбы на 120 монет" },
    { id: "q-release", type: "release", need: 2, coins: 20, xp: 30, text: "Отпустите 2 рыбы" },
    { id: "q-sazan", type: "catch", fish: "sazan", need: 1, coins: 80, xp: 36, text: "Поймайте 1 сазана" }
  ],
  daily: [
    { day: 1, coins: 40, bait: "worm", baitCount: 8, diamonds: 0, xp: 10, label: "40 монет и черви" },
    { day: 2, coins: 30, bait: "bread", baitCount: 8, diamonds: 0, xp: 12, label: "Хлеб и 30 монет" },
    { day: 3, coins: 20, bait: "maggot", baitCount: 8, diamonds: 1, xp: 14, label: "1 алмаз и опарыш" },
    { day: 4, coins: 55, bait: "dough", baitCount: 6, diamonds: 0, xp: 16, label: "Тесто и 55 монет" },
    { day: 5, coins: 40, bait: "corn", baitCount: 6, diamonds: 1, xp: 18, label: "Кукуруза и алмаз" },
    { day: 6, coins: 70, bait: "blood", baitCount: 6, diamonds: 0, xp: 20, label: "Мотыль и 70 монет" },
    { day: 7, coins: 100, bait: "live", baitCount: 4, diamonds: 2, xp: 30, label: "Живец, 100 монет и 2 алмаза" }
  ],
  wheel: [
    { id: "c40", label: "40 монет", coins: 40 },
    { id: "worm", label: "Черви", bait: "worm", baitCount: 8 },
    { id: "xp", label: "Опыт", xp: 25 },
    { id: "c80", label: "80 монет", coins: 80 },
    { id: "dia", label: "Алмаз", diamonds: 1 },
    { id: "live", label: "Живец", bait: "live", baitCount: 3 },
    { id: "c25", label: "25 монет", coins: 25 },
    { id: "corn", label: "Кукуруза", bait: "corn", baitCount: 6 }
  ]
};
