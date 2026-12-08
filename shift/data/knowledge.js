// База данных игры «Apple Store Shift» (актуальная линейка 2026)
// Все клиенты, коробки на складе, витрина MacBook/iPad и кейсы Genius Bar.

export const REGIONS = {
  'LL/A': { code: 'LL/A', country: 'США', flag: '🇺🇸', sim14to16: 'esim-only', sim17plus: 'esim-only' },
  'CH/A': { code: 'CH/A', country: 'Китай', flag: '🇨🇳', sim14to16: 'dual-psim', sim17plus: 'dual-psim' },
  'ZD/A': { code: 'ZD/A', country: 'Европа', flag: '🇪🇺', sim14to16: 'psim-esim', sim17plus: 'psim-esim' },
  'B/A':  { code: 'B/A',  country: 'Британия', flag: '🇬🇧', sim14to16: 'psim-esim', sim17plus: 'psim-esim' },
  'HN/A': { code: 'HN/A', country: 'Индия', flag: '🇮🇳', sim14to16: 'psim-esim', sim17plus: 'psim-esim' },
  'J/A':  { code: 'J/A',  country: 'Япония', flag: '🇯🇵', sim14to16: 'psim-esim', sim17plus: 'esim-only' },
  'AE/A': { code: 'AE/A', country: 'ОАЭ', flag: '🇦🇪', sim14to16: 'psim-esim', sim17plus: 'esim-only' },
  'VC/A': { code: 'VC/A', country: 'Канада', flag: '🇨🇦', sim14to16: 'psim-esim', sim17plus: 'esim-only' }
};

export const SIM_LABELS = {
  'esim-only': 'Только eSIM',
  'psim-esim': 'nano-SIM + eSIM',
  'dual-psim': '2 физ. nano-SIM'
};

export const CLIENT_AVATARS = ['👩‍💼', '👨‍💻', '🧑‍🎓', '👩🏻‍🎨', '🧔‍♂️', '👱‍♀️', '👨‍🔧', '👩‍🔬', '🧑‍🚀', '👴', '👩‍🏫', '🕺'];
export const CLIENT_NAMES = ['Анна', 'Дмитрий', 'Максим', 'Елена', 'Артём', 'Ольга', 'Сергей', 'Ксения', 'Игорь', 'Мария', 'Никита', 'Дарья'];

// ===== 1. КЛИЕНТЫ НА СТОЙКУ IPHONE (ВЫБОР КОРОБКИ СО СКЛАДА) =====
// Игрок видит 3-4 коробки на складе с реальными Part No. и должен выдать правильную!
export const IPHONE_ORDERS = [
  {
    id: 'iph-1',
    station: 'iphone',
    shortBadge: '📦 iPhone 16 Pro · физ. SIM',
    quote: 'Нужен iPhone 16 Pro, но у меня корпоративная пластиковая SIM — eSIM оператор не даёт. Дай подходящую коробку!',
    reward: 115000,
    boxes: [
      { model: 'iPhone 16 Pro', cap: '256 ГБ', part: 'MYW13LL/A', ok: false, why: 'LL/A (США) — начиная с iPhone 14 только eSIM, физического лотка нет!' },
      { model: 'iPhone 16 Pro', cap: '256 ГБ', part: 'MYW13ZD/A', ok: true,  why: 'ZD/A (Европа) — есть физический лоток nano-SIM + eSIM. Идеально!' },
      { model: 'iPhone 14 Pro', cap: '256 ГБ', part: 'MQ0T3ZD/A', ok: false, why: 'Клиент просил iPhone 16 Pro, а это 14 Pro (ещё и с Lightning).' }
    ],
    tip: 'Для клиента с пластиковой SIM не подходит США (LL/A). Выдавай Европу (ZD/A, B/A), Индию (HN/A) или Китай (CH/A).'
  },
  {
    id: 'iph-2',
    station: 'iphone',
    shortBadge: '📦 iPhone 17 Pro · SIM + eSIM',
    quote: 'Беру iPhone 17 Pro! Хочу вставить свою обычную SIM-карту и ещё добавить туристическую eSIM для отпуска.',
    reward: 135000,
    boxes: [
      { model: 'iPhone 17 Pro', cap: '256 ГБ', part: 'MG8K4J/A',  ok: false, why: 'J/A (Япония) — с iPhone 17 перешла на eSIM-only! Физического лотка там больше нет.' },
      { model: 'iPhone 17 Pro', cap: '256 ГБ', part: 'MG8K4CH/A', ok: false, why: 'CH/A (Китай) — 2 физические SIM, но eSIM вообще не поддерживается!' },
      { model: 'iPhone 17 Pro', cap: '256 ГБ', part: 'MG8K4ZD/A', ok: true,  why: 'ZD/A (Европа) — даже в iPhone 17/18 сохранила nano-SIM + eSIM!' },
      { model: 'iPhone 17 Pro', cap: '256 ГБ', part: 'MG8K4AE/A', ok: false, why: 'AE/A (ОАЭ) — начиная с iPhone 17 тоже eSIM-only, без лотка!' }
    ],
    tip: 'В iPhone 17 и 18 Япония (J/A), ОАЭ (AE/A) и Канада (VC/A) стали eSIM-only. Лоток + eSIM остались у Европы (ZD/A, B/A) и Индии (HN/A).'
  },
  {
    id: 'iph-3',
    station: 'iphone',
    shortBadge: '📦 iPhone 15 · 2 физ. SIM',
    quote: 'Мне нужен iPhone 15, но я вообще не люблю eSIM — хочу вставить сразу ДВЕ физические пластиковые SIM-карты!',
    reward: 78000,
    boxes: [
      { model: 'iPhone 15', cap: '128 ГБ', part: 'MTP03LL/A', ok: false, why: 'LL/A (США) — вообще нет лотка, только eSIM.' },
      { model: 'iPhone 15', cap: '128 ГБ', part: 'MTP03ZD/A', ok: false, why: 'ZD/A (Европа) — только ОДНА физическая SIM (+ eSIM).' },
      { model: 'iPhone 15', cap: '128 ГБ', part: 'MTP03CH/A', ok: true,  why: 'CH/A (Китай) — единственный вариант с двумя физическими nano-SIM!' }
    ],
    tip: 'Две физические SIM-карты бывают только в версиях для Китая (CH/A) и старых Гонконгских моделях.'
  },
  {
    id: 'iph-4',
    station: 'iphone',
    shortBadge: '📦 Самый бюджетный с USB-C',
    quote: 'Хочу самый недорогой iPhone, но обязательно с разъёмом USB-C и чтобы в Настройках было видно циклы зарядки!',
    reward: 72000,
    boxes: [
      { model: 'iPhone 14',     cap: '128 ГБ', part: 'MPUF3ZD/A', ok: false, why: 'В iPhone 14 ещё разъём Lightning и нет счётчика циклов в Настройках!' },
      { model: 'iPhone 14 Pro', cap: '128 ГБ', part: 'MQ0F3ZD/A', ok: false, why: 'В iPhone 14 Pro тоже Lightning и нет циклов зарядки в Настройках.' },
      { model: 'iPhone 15',     cap: '128 ГБ', part: 'MTP03HN/A', ok: true,  why: 'Верно! USB-C и счётчик циклов аккумулятора появились ровно с iPhone 15 (HN/A — Индия, SIM+eSIM).' }
    ],
    tip: 'iPhone 14 — последний с Lightning. USB-C и циклы батареи в Настройках начинаются с iPhone 15.'
  },
  {
    id: 'iph-5',
    station: 'iphone',
    shortBadge: '📦 iPhone 16 · ОАЭ vs США',
    quote: 'Хочу iPhone 16 на 128 ГБ с обычной SIM-картой и eSIM. На складе остались только США, Китай и ОАЭ — какой подойдёт?',
    reward: 86000,
    boxes: [
      { model: 'iPhone 16', cap: '128 ГБ', part: 'MYE73LL/A', ok: false, why: 'LL/A (США) — только eSIM, лотка нет.' },
      { model: 'iPhone 16', cap: '128 ГБ', part: 'MYE73CH/A', ok: false, why: 'CH/A (Китай) — 2 физ. SIM, нет eSIM.' },
      { model: 'iPhone 16', cap: '128 ГБ', part: 'MYE73AE/A', ok: true,  why: 'Точно! В iPhone 16 версия ОАЭ (AE/A) ЕЩЁ имела лоток nano-SIM + eSIM (eSIM-only там стал с 17-го).' }
    ],
    tip: 'В поколениях 14–16 ОАЭ (AE/A), Япония (J/A) и Канада (VC/A) ещё имели физический лоток + eSIM!'
  },
  {
    id: 'iph-6',
    station: 'iphone',
    shortBadge: '📦 iPhone 18 Pro · физ. SIM',
    quote: 'Беру флагман iPhone 18 Pro! Мне обязательно нужен физический лоток под SIM-карту, без eSIM-only!',
    reward: 155000,
    boxes: [
      { model: 'iPhone 18 Pro', cap: '256 ГБ', part: 'MK2X4VC/A', ok: false, why: 'VC/A (Канада) — в 17 и 18 поколении строго eSIM-only!' },
      { model: 'iPhone 18 Pro', cap: '256 ГБ', part: 'MK2X4AE/A', ok: false, why: 'AE/A (ОАЭ) — в 18 Pro без физического лотка (только eSIM).' },
      { model: 'iPhone 18 Pro', cap: '256 ГБ', part: 'MK2X4B/A',  ok: true,  why: 'B/A (Великобритания) — сохранила физическую nano-SIM + eSIM!' },
      { model: 'iPhone 18 Pro', cap: '256 ГБ', part: 'MK2X4LL/A', ok: false, why: 'LL/A (США) — строго eSIM-only.' }
    ],
    tip: 'В iPhone 18 Pro физический лоток + eSIM есть у Европы (ZD/A, B/A) и Индии (HN/A).'
  },
  {
    id: 'iph-7',
    station: 'iphone',
    shortBadge: '📦 Нужна кнопка Camera Control',
    quote: 'Хочу базовый iPhone с кнопкой Camera Control сбоку и поддержкой eSIM. Дай самый доступный из подходящих!',
    reward: 88000,
    boxes: [
      { model: 'iPhone 15',  cap: '128 ГБ', part: 'MTP03ZD/A', ok: false, why: 'В iPhone 15 нет кнопки Camera Control (и даже Action Button нет).' },
      { model: 'iPhone 16e', cap: '128 ГБ', part: 'MD1Q4ZD/A', ok: false, why: 'У iPhone 16e есть Action Button, но НЕТ кнопки Camera Control!' },
      { model: 'iPhone 16',  cap: '128 ГБ', part: 'MYE73ZD/A', ok: true,  why: 'Верно! Кнопка Camera Control появилась начиная с iPhone 16 (ZD/A поддерживает eSIM).' }
    ],
    tip: 'Кнопка Camera Control дебютировала в iPhone 16 / 16 Plus / 16 Pro / 16 Pro Max (но её нет в 16e и 15-й серии).'
  },
  {
    id: 'iph-8',
    station: 'iphone',
    shortBadge: '📦 iPhone Air · вопрос по SIM',
    quote: 'Хочу ультратонкий iPhone Air! У меня уже настроена eSIM, физическая карта не нужна. Но какую коробку брать?',
    reward: 112000,
    boxes: [
      { model: 'iPhone Air', cap: '256 ГБ', part: 'MG2A4LL/A', ok: true,  why: 'Верно! iPhone Air — eSIM-only во всём мире, так что клиенту с eSIM отлично подходит.' },
      { model: 'iPhone 16',  cap: '256 ГБ', part: 'MYE93CH/A', ok: false, why: 'Это iPhone 16 Китай (CH/A), там вообще нет eSIM и это не iPhone Air.' },
      { model: 'iPhone 15',  cap: '256 ГБ', part: 'MTP43CH/A', ok: false, why: 'Это iPhone 15 Китай (без eSIM) и не iPhone Air.' }
    ],
    tip: 'Ультратонкий iPhone Air выпускается строго в формате eSIM-only во всех странах мира.'
  }
];

// ===== 2. ВИТРИНА MACBOOK И IPAD (АКТУАЛЬНЫЙ КАТАЛОГ НА СТОЛЕ) =====
export const SHOWCASE_DEVICES = [
  { id: 'mb-neo-13',   cat: 'MacBook', name: 'MacBook Neo',  diag: '13"', chip: 'A18 Pro', icon: '💻', tag: 'Базовый' },
  { id: 'mb-air-13',   cat: 'MacBook', name: 'MacBook Air',  diag: '13"', chip: 'M5',      icon: '💻', tag: 'Лёгкий' },
  { id: 'mb-air-15',   cat: 'MacBook', name: 'MacBook Air',  diag: '15"', chip: 'M5',      icon: '💻', tag: 'Большой Air' },
  { id: 'mb-pro-14-m6',cat: 'MacBook', name: 'MacBook Pro',  diag: '14"', chip: 'M6',      icon: '🖥️', tag: 'Базовый Pro' },
  { id: 'mb-pro-14-p', cat: 'MacBook', name: 'MacBook Pro',  diag: '14"', chip: 'M5 Pro',  icon: '🖥️', tag: 'Мощный 14"' },
  { id: 'mb-pro-16-m', cat: 'MacBook', name: 'MacBook Pro',  diag: '16"', chip: 'M5 Max',  icon: '🖥️', tag: 'Макс. мощь' },
  { id: 'ipad-11',     cat: 'iPad',    name: 'iPad (баз.)',  diag: '11"', chip: 'A16',     icon: '📲', tag: 'Базовый' },
  { id: 'ipad-air-11', cat: 'iPad',    name: 'iPad Air',     diag: '11"', chip: 'M4',      icon: '📲', tag: 'Середина 11"' },
  { id: 'ipad-air-13', cat: 'iPad',    name: 'iPad Air',     diag: '13"', chip: 'M4',      icon: '📲', tag: 'Большой Air' },
  { id: 'ipad-pro-11', cat: 'iPad',    name: 'iPad Pro',     diag: '11"', chip: 'M5',      icon: '✨', tag: 'OLED 120 Гц' },
  { id: 'ipad-pro-13', cat: 'iPad',    name: 'iPad Pro',     diag: '13"', chip: 'M5',      icon: '✨', tag: 'OLED 13"' },
  { id: 'ap-4',        cat: 'AirPods', name: 'AirPods 4',       diag: 'Вкладыши',   chip: 'Без ANC',   icon: '🎧', tag: '🟢 В наличии · USB-C' },
  { id: 'ap-4-anc',    cat: 'AirPods', name: 'AirPods 4 ANC',   diag: 'Вкладыши',   chip: 'С шумодавом', icon: '🎧', tag: '🟢 В наличии · Перевод' },
  { id: 'ap-pro-3',    cat: 'AirPods', name: 'AirPods Pro 3',   diag: 'Амбушюры',   chip: 'H3 · Пульс', icon: '🎧', tag: '🟢 В наличии · Топ ANC' },
  { id: 'ap-5',        cat: 'AirPods', name: 'AirPods 5',       diag: 'Вкладыши',   chip: 'Нов. ANC',  icon: '📦', tag: '🟡 Под заказ' },
  { id: 'ap-max',      cat: 'AirPods', name: 'AirPods Max',     diag: 'Накладные',  chip: 'USB-C',     icon: '🎧', tag: '🟡 Под заказ' },
  { id: 'aw-se-24',    cat: 'Watch',   name: 'Watch SE 2024',   diag: '40/44 мм',   chip: 'S8',        icon: '⌚', tag: 'Базовые · без AOD' },
  { id: 'aw-se-3',     cat: 'Watch',   name: 'Watch SE 3 (25)', diag: '41/45 мм',   chip: 'S10',       icon: '⌚', tag: 'AOD · Апноэ · 5G' },
  { id: 'aw-s10',      cat: 'Watch',   name: 'Watch Series 10', diag: '42/46 мм',   chip: 'S10',       icon: '⌚', tag: 'ЭКГ · 18 ч заряда' },
  { id: 'aw-s11',      cat: 'Watch',   name: 'Watch Series 11', diag: '42/46 мм',   chip: 'S10',       icon: '⌚', tag: 'Давление · 24 ч · 5G' },
  { id: 'aw-u2',       cat: 'Watch',   name: 'Watch Ultra 2',   diag: '49 мм',      chip: 'S9',        icon: '🧭', tag: 'Титан · 36 ч' },
  { id: 'aw-u3',       cat: 'Watch',   name: 'Watch Ultra 3',   diag: '49 мм',      chip: 'S10',       icon: '🧭', tag: '42 ч · Спутник · 5G' }
];

export const SHOWCASE_ORDERS = [
  {
    id: 'sh-1',
    station: 'showcase',
    shortBadge: '💻 Самый доступный Mac',
    quote: 'Я студент, нужен самый недорогой новый MacBook чисто для лекций, браузера и документов!',
    reward: 75000,
    correctId: 'mb-neo-13',
    tip: 'Самый доступный ноутбук в актуальной линейке — MacBook Neo 13" на чипе A18 Pro.'
  },
  {
    id: 'sh-2',
    station: 'showcase',
    shortBadge: '💻 Большой лёгкий Mac',
    quote: 'Хочу тонкий и бесшумный MacBook без вентиляторов, но экран 13" мне маловат — нужен экран побольше!',
    reward: 145000,
    correctId: 'mb-air-15',
    tip: 'Тонкий и бесшумный с большим экраном — MacBook Air 15" на процессоре Apple M5.'
  },
  {
    id: 'sh-3',
    station: 'showcase',
    shortBadge: '💻 Компактный Pro (баз.)',
    quote: 'Нужен 14-дюймовый MacBook Pro с экраном 120 Гц, но именно базовый Pro — на самом свежем базовом чипе!',
    reward: 175000,
    correctId: 'mb-pro-14-m6',
    tip: 'Базовый MacBook Pro 14" оснащается новейшим базовым чипом Apple M6.'
  },
  {
    id: 'sh-4',
    station: 'showcase',
    shortBadge: '💻 Монтаж 8K / 3D',
    quote: 'Монтирую тяжёлое 8K-видео и рендерю 3D. Дай самый большой и самый мощный MacBook Pro в магазине!',
    reward: 340000,
    correctId: 'mb-pro-16-m',
    tip: 'Максимум диагонали и производительности — MacBook Pro 16" на чипе M5 Max.'
  },
  {
    id: 'sh-5',
    station: 'showcase',
    shortBadge: '📲 Планшет для школы',
    quote: 'Беру планшет ребёнку для школы, заметок и YouTube. Нужен самый базовый актуальный iPad!',
    reward: 42000,
    correctId: 'ipad-11',
    tip: 'Базовый актуальный iPad — одна диагональ 11" на процессоре A16.'
  },
  {
    id: 'sh-6',
    station: 'showcase',
    shortBadge: '📲 13" iPad, но не Pro',
    quote: 'Рисую иллюстрации, хочу большой 13-дюймовый iPad на M-чипе, но переплачивать за OLED в Pro не хочу!',
    reward: 89000,
    correctId: 'ipad-air-13',
    tip: 'Золотая середина с большим экраном — iPad Air 13" на процессоре Apple M4.'
  },
  {
    id: 'sh-7',
    station: 'showcase',
    shortBadge: '📲 Компактный OLED iPad',
    quote: 'Хочу самый тонкий и мощный компактный iPad с OLED-экраном 120 Гц для профессиональной работы!',
    reward: 118000,
    correctId: 'ipad-pro-11',
    tip: 'Компактный флагман с OLED-экраном 120 Гц — iPad Pro 11" на чипе Apple M5.'
  },
  // ===== AIRPODS ЗАКАЗЫ =====
  {
    id: 'sh-ap-1',
    station: 'showcase',
    shortBadge: '🎧 Вкладыши без шумодава',
    quote: 'Нужны самые недорогие AirPods вкладыши прямо сейчас. Шумоподавление и перевод мне не нужны!',
    reward: 16000,
    correctId: 'ap-4',
    tip: 'AirPods 4 (без ANC) — в наличии, вкладыши, самые доступные, без шумодава и перевода.'
  },
  {
    id: 'sh-ap-2',
    station: 'showcase',
    shortBadge: '🎧 Вкладыши + шумодав',
    quote: 'Терпеть не могу силиконовые амбушюры, но хочу активный шумодав и перевод в реальном времени — и забрать сегодня!',
    reward: 22000,
    correctId: 'ap-4-anc',
    tip: 'AirPods 4 с ANC — в наличии! Формат вкладышей, но с активным шумоподавлением и переводом в реальном времени.'
  },
  {
    id: 'sh-ap-3',
    station: 'showcase',
    shortBadge: '🎧 Топ шумодав + пульс',
    quote: 'Нужны лучшие внутриканальные наушники для метро и спортзала — с максимальным шумодавом и измерением пульса!',
    reward: 31000,
    correctId: 'ap-pro-3',
    tip: 'AirPods Pro 3 — в наличии! Новые амбушюры, флагманское ANC на чипе H3, IP57, перевод и датчик пульса.'
  },
  {
    id: 'sh-ap-4',
    station: 'showcase',
    shortBadge: '🎧 Хочу AirPods Pro 2',
    quote: 'Дайте мне AirPods Pro 2 с USB-C! Они же у вас есть?',
    reward: 31000,
    correctId: 'ap-pro-3',
    tip: 'AirPods Pro 2 мы НЕ продаём (прошлое поколение)! Всегда переводим клиента на актуальные AirPods Pro 3 из наличия.'
  },
  {
    id: 'sh-ap-5',
    station: 'showcase',
    shortBadge: '🎧 Хочу старые AirPods 3',
    quote: 'У меня потерялись старые AirPods 3, хочу купить точно такие же недорогие вкладыши!',
    reward: 16000,
    correctId: 'ap-4',
    tip: 'AirPods 2 и AirPods 3 мы НЕ продаём! Актуальная замена в наличии — базовые AirPods 4 (без ANC) или AirPods 4 с ANC.'
  },
  {
    id: 'sh-ap-6',
    station: 'showcase',
    shortBadge: '🎧 Новые AirPods 5',
    quote: 'Слышал вышли новейшие базовые AirPods 5 с улучшенным открытым шумодавом! Готов подождать доставку.',
    reward: 24000,
    correctId: 'ap-5',
    tip: 'Базовые AirPods 5 мы оформляем ПОД ЗАКАЗ! Отличный выбор для клиента, готового подождать.'
  },
  {
    id: 'sh-ap-7',
    station: 'showcase',
    group: 'airpods',
    shortBadge: '🎧 Полноразмерные Max',
    quote: 'Нужны большие полноразмерные накладные наушники Apple с USB-C для перелётов. Можно под заказ?',
    reward: 65000,
    correctId: 'ap-max',
    tip: 'AirPods Max (USB-C) мы продаём ПОД ЗАКАЗ — оформляем клиенту!'
  },
  // ===== APPLE WATCH ЗАКАЗЫ =====
  {
    id: 'sh-aw-1',
    station: 'showcase',
    group: 'watch',
    shortBadge: '⌚ Самые доступные Watch',
    quote: 'Хочу самые недорогие базовые Apple Watch 40/44 мм просто для уведомлений и шагов, Always-On дисплей не обязателен!',
    reward: 24000,
    correctId: 'aw-se-24',
    tip: 'Apple Watch SE 2024 — самые доступные: чип S8, 40/44 мм, цвета Миднайт, Старлайт, Серебро.'
  },
  {
    id: 'sh-aw-2',
    station: 'showcase',
    group: 'watch',
    shortBadge: '⌚ SE с Always-On и апноэ',
    quote: 'Хочу недорогую серию SE, но чтобы уже был Always-On дисплей, отслеживание апноэ, 5G и чип S10!',
    reward: 29000,
    correctId: 'aw-se-3',
    tip: 'Apple Watch SE 3 (2025) — чип S10, размеры 41/45 мм, добавлены Always-On дисплей, апноэ и 5G!'
  },
  {
    id: 'sh-aw-3',
    station: 'showcase',
    group: 'watch',
    shortBadge: '⌚ Series с контролем давления',
    quote: 'Мне важны классические часы 42/46 мм, чтобы держали заряд 24 часа и предупреждали о повышении/понижении давления!',
    reward: 48000,
    correctId: 'aw-s11',
    tip: 'Apple Watch Series 11 (2025) — 42/46 мм, S10, сигнал о давлении, 5G, ярче экран и заряд 24 часа (против 18 ч у Series 10)!'
  },
  {
    id: 'sh-aw-4',
    station: 'showcase',
    group: 'watch',
    shortBadge: '⌚ Series 10 (ЭКГ, 18 ч)',
    quote: 'Хочу классические Series 42/46 мм с ЭКГ, кислородом в крови и апноэ, но дешевле новой 11-й серии — 18 часов заряда мне хватит!',
    reward: 39000,
    correctId: 'aw-s10',
    tip: 'Apple Watch Series 10 (2024) — S10, 42/46 мм, ЭКГ/кислород/апноэ, заряд 18 ч.'
  },
  {
    id: 'sh-aw-5',
    station: 'showcase',
    group: 'watch',
    shortBadge: '🧭 Ultra до 42 ч + спутник',
    quote: 'Хожу в походы и ныряю: нужны самые живучие 49-мм титановые часы до 42 часов заряда, 5G и спутниковым SOS!',
    reward: 89000,
    correctId: 'aw-u3',
    tip: 'Apple Watch Ultra 3 — S10, 49 мм, заряд до 42 ч, 5G и спутниковая связь SOS, водонепроницаемость до 100 м!'
  },
  {
    id: 'sh-aw-6',
    station: 'showcase',
    group: 'watch',
    shortBadge: '🧭 Ultra на S9 (36 ч)',
    quote: 'Хочу титановые 49-мм Ultra в натуральном или чёрном цвете с зарядом 36 часов и оффлайн-Siri, но дешевле Ultra 3!',
    reward: 74000,
    correctId: 'aw-u2',
    tip: 'Apple Watch Ultra 2 — чип S9, 49 мм, заряд 36 часов, оффлайн-Siri.'
  }
];

// ===== 3. GENIUS BAR: TRADE-IN ДИАГНОСТИКА (ШТАМПЫ) И АКТИВАЦИЯ =====
export const GENIUS_ORDERS = [
  {
    id: 'gen-1',
    station: 'genius',
    subType: 'tradein',
    shortBadge: '🔧 Trade-In · iPhone 15 Pro',
    quote: 'Хочу сдать свой iPhone 15 Pro в Trade-In. Он почти новый, не вскрывался, заряжал бережно!',
    reward: 25000,
    phoneData: {
      name: 'iPhone 15 Pro',
      ios: 'iOS 18.4',
      modelNumber: 'MTV43ZD/A',
      serial: 'G6T8X2K9P1',
      carrierLock: 'Без ограничений SIM',
      partsHistory: [],
      batteryMaxCapacity: '83%',
      batteryCycles: 618,
      batteryManufactured: 'Август 2023',
      batteryFirstUse: 'Сентябрь 2023',
      esimCount: 1
    },
    // 'approve' | 'discount' | 'reject'
    correctVerdict: 'discount',
    hintPath: 'Настройки → Аккумулятор → Состояние аккумулятора',
    tip: 'Детали не менялись и SIM-лока нет, но батарея изношена (83%, 618 циклов) — принимаем С УЦЕНКОЙ!'
  },
  {
    id: 'gen-2',
    station: 'genius',
    subType: 'tradein',
    shortBadge: '🔧 Trade-In · iPhone 16 Pro',
    quote: 'Сдаю iPhone 16 Pro! Никогда не падал, ничего не менялось, оцени по полной цене!',
    reward: 30000,
    phoneData: {
      name: 'iPhone 16 Pro',
      ios: 'iOS 19.1',
      modelNumber: 'MYW13ZD/A',
      serial: 'H9K2M7N4R8',
      carrierLock: 'Без ограничений SIM',
      partsHistory: [{ part: 'Дисплей', status: 'Неизвестная деталь', isWarning: true }],
      batteryMaxCapacity: '96%',
      batteryCycles: 112,
      batteryManufactured: 'Сентябрь 2024',
      batteryFirstUse: 'Октябрь 2024',
      esimCount: 1
    },
    correctVerdict: 'reject',
    hintPath: 'Настройки → Основные → Об этом устройстве',
    tip: 'В «Об этом устройстве» → «История деталей и обслуживания» стоит «Дисплей — Неизвестная деталь» (неоригинал). По правилам магазина — ОТКАЗ!'
  },
  {
    id: 'gen-3',
    station: 'genius',
    subType: 'tradein',
    shortBadge: '🔧 Trade-In · iPhone 15 PM',
    quote: 'Привёз из Америки почти новый iPhone 15 Pro Max, всего 12 циклов! Примете в Trade-In?',
    reward: 30000,
    phoneData: {
      name: 'iPhone 15 Pro Max',
      ios: 'iOS 18.5',
      modelNumber: 'FL723LL/A',
      serial: 'C4P9W1T6Q3',
      carrierLock: 'SIM заблокирована',
      partsHistory: [],
      batteryMaxCapacity: '99%',
      batteryCycles: 12,
      batteryManufactured: 'Январь 2024',
      batteryFirstUse: 'Февраль 2024',
      esimCount: 0
    },
    correctVerdict: 'reject',
    hintPath: 'Настройки → Основные → Об этом устройстве',
    tip: 'В «Об этом устройстве»: «SIM заблокирована» (Carrier Lock) + буква F (Refurbished). Залоченный телефон с нашими операторами не работает — ОТКАЗ!'
  },
  {
    id: 'gen-4',
    station: 'genius',
    subType: 'tradein',
    shortBadge: '🔧 Trade-In · iPhone 16',
    quote: 'Купил пару месяцев назад iPhone 16 (Европа), хочу сдать в Trade-In на Pro-шку. Проверь его!',
    reward: 25000,
    phoneData: {
      name: 'iPhone 16',
      ios: 'iOS 19.0',
      modelNumber: 'MYE73ZD/A',
      serial: 'K7N3V8M2L5',
      carrierLock: 'Без ограничений SIM',
      partsHistory: [],
      batteryMaxCapacity: '100%',
      batteryCycles: 34,
      batteryManufactured: 'Октябрь 2024',
      batteryFirstUse: 'Ноябрь 2024',
      esimCount: 1
    },
    correctVerdict: 'approve',
    hintPath: 'Проверь «Об этом устройстве» и «Состояние аккумулятора»',
    tip: 'Идеальное состояние: M-новый, без SIM-лока, без заменённых деталей, 100% ёмкости и 34 цикла — ПРИНЯТЬ ПО ПОЛНОЙ!'
  },
  {
    id: 'gen-5',
    station: 'genius',
    subType: 'setup',
    shortBadge: '📲 Перенос iPhone + eSIM',
    quote: 'Помоги активировать новый iPhone 16 Pro (LL/A) и перенести всё со старого iPhone + мою eSIM (iCloud у меня всего 5 ГБ)!',
    reward: 15000,
    steps: [
      {
        title: 'Экран «Привет»',
        desc: 'Новый iPhone включён. Старый iPhone лежит рядом.',
        buttons: [
          { label: 'Подключить Wi-Fi → «Быстрое начало» (Quick Start)', ok: true },
          { label: 'Пропустить Wi-Fi и настроить без интернета', ok: false, err: 'Без Wi-Fi не сработает активация и перенос eSIM!' }
        ]
      },
      {
        title: 'Перенос номера (eSIM)',
        desc: 'У клиента LL/A (без лотка) и активная eSIM на старом iPhone.',
        buttons: [
          { label: 'Удалить eSIM со старого iPhone сейчас', ok: false, err: 'Нельзя удалять eSIM до активации на новом — клиент потеряет номер!' },
          { label: '«Перенести с iPhone рядом» (Quick Transfer / QR-код)', ok: true }
        ]
      },
      {
        title: 'Перенос 90 ГБ данных',
        desc: 'В iCloud у клиента только бесплатные 5 ГБ.',
        buttons: [
          { label: 'Перенести напрямую с iPhone (iPhone-to-iPhone)', ok: true },
          { label: 'Восстановить из iCloud', ok: false, err: 'В iCloud нет места на 90 ГБ — нужен прямой перенос с iPhone!' }
        ]
      }
    ],
    tip: 'Перенос iPhone → iPhone: Wi-Fi → Быстрое начало → Quick Transfer eSIM (не удаляя старую заранее!) → прямой перенос с iPhone.'
  },
  {
    id: 'gen-6',
    station: 'genius',
    subType: 'setup',
    shortBadge: '📲 С Android + eSIM + Сброс',
    quote: 'Перехожу с Android на iPhone 17 (LL/A), а потом подскажи, как безопасно сбрасывать iPhone, чтобы не стереть eSIM!',
    reward: 15000,
    steps: [
      {
        title: 'Перенос с Android',
        desc: 'На экране «Перенос приложений и данных» выбираем:',
        buttons: [
          { label: '«С Android» (приложение Move to iOS)', ok: true },
          { label: '«Быстрое начало» (поднести Android рядом)', ok: false, err: '«Быстрое начало» работает только между устройствами Apple!' }
        ]
      },
      {
        title: 'Подключение номера на LL/A',
        desc: 'В Android стоит пластиковая SIM, а новый 17-й — только eSIM.',
        buttons: [
          { label: 'Оформить eSIM у оператора → добавить по QR-коду (с Wi-Fi)', ok: true },
          { label: 'Нажать «Конвертировать в eSIM» на новом iPhone', ok: false, err: 'Конвертировать можно только физическую SIM, вставленную в сам iPhone.' }
        ]
      },
      {
        title: 'Сброс своего iPhone без потери eSIM',
        desc: 'Что выбрать в «Стереть контент и настройки», если телефон остаётся у клиента?',
        buttons: [
          { label: '«Удалить eSIM и стереть данные»', ok: false, err: 'Так клиент потеряет связь и придётся идти к оператору за новым QR!' },
          { label: '«Сохранить eSIM и стереть данные»', ok: true }
        ]
      }
    ],
    tip: 'С Android переносим через Move to iOS, eSIM подключаем по QR-коду оператора, а при сбросе своего телефона жмём «Сохранить eSIM».'
  }
];

export const SHIFTS = [
  {
    id: 'day1',
    name: 'День 1: iPhone и коробки',
    subtitle: 'Регионы (LL/A, CH/A, J/A, ZD/A, AE/A), SIM/eSIM и iPhone 14→18',
    icon: '📦',
    duration: 120,
    targetClients: 6,
    spawnInterval: 6,
    pool: ['iphone']
  },
  {
    id: 'day2',
    name: 'День 2: MacBook и iPad',
    subtitle: 'Актуальные MacBook (Neo / Air / Pro) и iPad (баз. / Air / Pro)',
    icon: '💻',
    duration: 120,
    targetClients: 6,
    spawnInterval: 6,
    pool: ['showcase'],
    showcaseGroup: 'macipad',
    defaultFilter: 'MacBook'
  },
  {
    id: 'day3-airpods',
    name: 'День 3: AirPods (Наушники)',
    subtitle: 'В наличии (4, 4 ANC, Pro 3), под заказ (5, Max) и замены Pro 2 / 3',
    icon: '🎧',
    duration: 120,
    targetClients: 6,
    spawnInterval: 5,
    pool: ['showcase'],
    showcaseGroup: 'airpods',
    defaultFilter: 'AirPods'
  },
  {
    id: 'day4-watch',
    name: 'День 4: Apple Watch (Часы)',
    subtitle: 'SE 2024 / SE 3, Series 10 / 11 и Ultra 2 / 3 — чипы, мм, батарея и фишки',
    icon: '⌚',
    duration: 120,
    targetClients: 6,
    spawnInterval: 5,
    pool: ['showcase'],
    showcaseGroup: 'watch',
    defaultFilter: 'Watch'
  },
  {
    id: 'day5-genius',
    name: 'День 5: Genius Bar',
    subtitle: 'Активация iPhone, перенос eSIM и Trade-In штампы (циклы, детали, SIM-лок)',
    icon: '🔧',
    duration: 160,
    targetClients: 5,
    spawnInterval: 7,
    pool: ['genius']
  },
  {
    id: 'rush',
    name: '🔥 Час пик (Всё вместе)',
    subtitle: 'Все зоны: iPhone + Mac/iPad + AirPods + Watch + Genius Bar без шпаргалки!',
    icon: '🔥',
    duration: 190,
    targetClients: 10,
    spawnInterval: 6,
    noCheat: true,
    pool: ['iphone', 'showcase', 'genius']
  }
];
