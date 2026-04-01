export type HomeModeTarget =
  | "Daily"
  | "Weekly"
  | "Question"
  | "Natal"
  | "Synastry"
  | "KarmicBridge"
  | "Browse"
  | "History"
  | "Settings";

export const ru = {
  nav: {
    Daily: "Карта дня",
    Weekly: "Неделя",
    Question: "Вопрос",
    Browse: "Колода",
    History: "История",
    Settings: "Настройки",
    CardDetail: "Карта",
    Natal: "Натал",
    Profile: "Профиль",
    Synastry: "Синастрия",
    Admin: "Админ",
    KarmicBridge: "Кармический мост",
    Auth: "Аккаунт",
  },
  auth: {
    title: "Вход и регистрация",
    hintLogin: "Войдите, чтобы синхронизировать пары и премиум между устройствами.",
    hintRegister: "Создайте аккаунт — email и пароль.",
    hintForgot: "Укажите email — пришлём ссылку для сброса пароля.",
    email: "Email",
    emailPlaceholder: "you@example.com",
    password: "Пароль",
    passwordRepeat: "Пароль ещё раз",
    signIn: "Войти",
    signUp: "Зарегистрироваться",
    sendReset: "Отправить ссылку",
    toLogin: "Уже есть аккаунт",
    toRegister: "Нет аккаунта",
    forgotPassword: "Забыли пароль?",
    fillAll: "Заполните все поля",
    passwordShort: "Пароль не короче 6 символов",
    passwordMismatch: "Пароли не совпадают",
    emailRequired: "Укажите email",
    checkEmail: "Проверьте почту и подтвердите регистрацию по ссылке.",
    resetSent: "Если такой email есть в системе, письмо со ссылкой отправлено.",
    cloudDisabled: "Облако не настроено (нет Supabase в .env). Авторизация недоступна.",
    accountSection: "Аккаунт",
    signedInAs: "Вы вошли как",
    guestMode: "Гостевой режим (анонимно)",
    signOut: "Выйти",
    openAuth: "Войти или зарегистрироваться",
    loading: "Загрузка…",
  },
  common: {
    soundSettingsA11y: "Звук и музыка",
    profileAvatarA11y: "Профиль и настройки",
  },
  soundSettings: {
    title: "Звук",
    themeSection: "Звуковая тема",
    themeMeditation: "Медитация",
    themeMystic: "Мистика",
    musicSection: "Фоновая музыка",
    musicEnable: "Включить",
    musicVolume: "Громкость",
    togglesSection: "Ощущения",
    vibration: "Вибрация",
    sfx: "Звуковые эффекты",
    openFullSettings: "Все настройки приложения",
    close: "Закрыть",
  },
  home: {
    eyebrow: "таро",
    appTitle: "Tarot Go",
    modesSection: "Режимы",
    modes: [
      {
        title: "Карта дня",
        target: "Daily" as const,
      },
      {
        title: "Неделя",
        target: "Weekly" as const,
      },
      {
        title: "Вопрос",
        target: "Question" as const,
      },
      {
        title: "Натал",
        target: "Natal" as const,
      },
      {
        title: "Синастрия",
        target: "Synastry" as const,
      },
      {
        title: "Кармический мост",
        target: "KarmicBridge" as const,
      },
      {
        title: "Колода",
        target: "Browse" as const,
      },
      {
        title: "История",
        target: "History" as const,
      },
      {
        title: "Настройки",
        target: "Settings" as const,
      },
    ] satisfies {
      title: string;
      target: HomeModeTarget;
    }[],
    moonBlockTitle: "Луна",
    moonPhaseDescription: {
      new: "Новолуние — внутренний ориентир и задел на новый цикл.",
      waxing:
        "Растущая — новые начинания и наращивание силы намерения.",
      full: "Полная — для крупных вопросов.",
      waning: "Убывающая — отпускать лишнее.",
    },
    moonPhase: {
      new: "новолуние",
      waxing: "растущая",
      full: "полнолуние",
      waning: "убывающая",
    },
    karmicMatch: (cards: string) =>
      `Совпадение в последних записях за сегодня: ${cards}`,
  },
  settings: {
    profileSection: "Профиль",
    appearance: "Внешний вид",
    deckCaption: "Колода карт",
    deckRiderWaite: "Райдер-Вайт",
    deckMarseille: "Марсельская",
    themeCaption: "Тема",
    themeLight: "Светлая",
    themeDark: "Тёмная",
    reminder: "Напоминание",
    notifEnable: "Включить (локально)",
    webPushHint: "Веб: локальные пуши недоступны.",
    reminderTimeLabel: "Время (ЧЧ:ММ)",
    notifSaved: "Сохранено",
    about: "О приложении",
    disclaimer:
      "Tarot Go — развлечение и саморефлексия. Это не медицинский,\nюридический и не финансовый совет. Решения принимаешь ты сам.",
    openSynastry: "Синастрия (QR)",
    openKarmicBridge: "Кармический мост",
    premiumLine: (active: boolean, until: string) =>
      active ? `Премиум до ${until}` : "Премиум не активен",
    getPremium: "Получить премиум на месяц",
    openAdmin: "Панель администратора",
    more: "Ещё",
  },
  daily: {
    shareLabel: "Поделиться текстом",
  },
  weekly: {
    shareLabel: "Поделиться текстом",
  },
  question: {
    panelTitle: "Твой вопрос",
    panelHint:
      "Сформулируй вслух или письменно — так проще удержать фокус.",
    placeholder: "Например: «Что стоит учесть в решении X?»",
    draw: "Узнать",
    drawA11y: "Узнать ответ по картам",
    share: "Поделиться",
    shareA11y: "Поделиться текстом",
    historyFallback: "Вопрос",
    attemptsLeft: (n: number) => `Осталось вопросов: ${n}`,
    attemptsExhausted:
      "Лимит вопросов исчерпан. Премиум или настройки — позже добавим сброс.",
    attemptsPremium: "Премиум: без лимита вопросов на этом устройстве.",
    aiInterpret: "Расшифровка (AI)",
    aiInterpretA11y: "Запросить расшифровку карт через AI",
    aiLoading: "Запрос…",
    aiNeedKey:
      "Задай EXPO_PUBLIC_GEMINI_API_KEY или EXPO_PUBLIC_GEMINI_PROXY_URL в .env и перезапусти Metro.",
    aiGeoBlocked:
      "Gemini с этого IP недоступен (ограничение Google по региону). Варианты: другой Wi‑Fi/VPN, или серверный прокси — см. EXPO_PUBLIC_GEMINI_PROXY_URL в .env.",
    aiFail: "Не удалось получить расшифровку",
  },
  natal: {
    profileMissingCta:
      "Укажи дату рождения и пол в Настройках → раздел «Профиль», чтобы увидеть аркан пути и знак.",
    intro:
      "Профиль по дате рождения: аркан пути и знак зодиака (Golden Dawn / Rider-Waite). Расклад 12 домов — без повторов.",
    birthLabel: "Дата рождения (ДД-ММ-ГГГГ)",
    birthPlaceholder: "25-09-1996",
    genderLabel: "Пол (для сигнификатора)",
    genderMale: "Мужской",
    genderFemale: "Женский",
    genderNonbinary: "Небинарный",
    genderSkip: "Не указывать",
    saveProfile: "Сохранить профиль",
    lifePathTitle: "Аркан пути",
    lifePathCaption: (n: number) => `Число аркана: ${n}`,
    lifePathFoolNote: "22 — в этой колоде соответствует Шуту (0).",
    zodiacTitle: "Знак и старший аркан",
    zodiacSignLabel: (name: string) => `Знак: ${name}`,
    housesSectionTitle: "12 домов гороскопа",
    drawHouses: "Новый расклад 12 домов",
    share: "Поделиться",
    historyLabel: "Расклад 12 домов",
    significatorHint: {
      male:
        "Сигнификатор: мужская энергия (короли, рыцари) — напор, логика, действие.",
      female:
        "Сигнификатор: женская энергия (королевы, пажи) — интуиция, созидание, чувства.",
      nonbinary:
        "Сигнификатор: гибридная энергия — смешивай интерпретации мастей и рангов по ситуации.",
      prefer_not_to_say:
        "Сигнификатор: нейтральный — выбери фигуру масти по смыслу вопроса.",
    },
    houses: [
      "1. Личность, тело, импульс",
      "2. Ресурсы, ценности, финансы",
      "3. Общение, ближайшее окружение",
      "4. Дом, семья, корни",
      "5. Творчество, дети, удовольствие",
      "6. Работа, здоровье, служение",
      "7. Партнёрство, партнёры",
      "8. Трансформация, чужие ресурсы",
      "9. Мировоззрение, дальние поездки",
      "10. Карьера, статус, репутация",
      "11. Друзья, надежды, сообщества",
      "12. Подсознание, скрытое, уединение",
    ] as const,
    zodiacNames: {
      aries: "Овен",
      taurus: "Телец",
      gemini: "Близнецы",
      cancer: "Рак",
      leo: "Лев",
      virgo: "Дева",
      libra: "Весы",
      scorpio: "Скорпион",
      sagittarius: "Стрелец",
      capricorn: "Козерог",
      aquarius: "Водолей",
      pisces: "Рыбы",
    } as const,
  },
  browse: {
    searchPlaceholder:
      "Название, масть или ключевое слово (можно по-английски)",
    searchA11y: "Поиск по колоде",
    filterAll: "Все",
    filterMajor: "Старшие",
    filterMinor: "Младшие",
    filterA11y: (label: string) => `Фильтр: ${label}`,
    cardRowA11y: (name: string) => `${name}, подробнее`,
    suitFilterCaption: "Фильтр по масти",
    suitAll: "Все масти",
    suitLabels: {
      Wands: "Жезлы",
      Cups: "Кубки",
      Swords: "Мечи",
      Pentacles: "Пентакли",
    },
    suitA11y: (label: string) => `Масть: ${label}`,
    elementLabels: {
      Fire: "Огонь",
      Water: "Вода",
      Air: "Воздух",
      Earth: "Земля",
    } as const,
    elementA11y: (label: string) => `Стихия: ${label}`,
    emptyResults:
      "Ничего не нашлось — попробуй другой запрос или сбрось фильтры.",
    profilePath: "Путь",
    profileZodiac: "Зодиак",
    profileBoth: "Путь · Зодиак",
  },
  suitGuide: {
    title: "Масти младших арканов",
    colSuit: "Масть",
    colElement: "Стихия",
    colAbout: "За что отвечает",
  },
  history: {
    mode: {
      daily: "День",
      weekly: "Неделя",
      question: "Вопрос",
      spread: "Расклад",
      natal: "Натал",
    },
    empty: "Пока пусто — сделай расклад в режимах.",
    refresh: "Обновить",
    metaLine: (mode: string, n: number, label: string) =>
      `${mode} · ${n} карт · ${label}`,
    tagPrefix: "Масти:",
    questionAiAnswer: "Ответ AI",
    synthesize: "Синтез (AI)",
    synthesizeLoading: "Запрос…",
    synthesizeNeedKey:
      "Задай EXPO_PUBLIC_OPENAI_API_KEY в .env и перезапусти Metro.",
    synthesizeFail: "Не удалось получить ответ",
    synthClose: "Закрыть",
  },
  profile: {
    nameLabel: "Ник или имя",
    namePlaceholder: "Как обращаться",
    avatarLabel: "Аватар",
    avatarHint:
      "Фото из галереи или ссылка на картинку в интернете. После выбора нажми «Сохранить».",
    pickFromGallery: "Выбрать из галереи",
    removeAvatar: "Убрать фото",
    photoPermissionTitle: "Доступ к фото",
    photoPermissionDenied:
      "Разреши доступ к галерее в настройках устройства, чтобы выбрать аватар.",
    photoPickFailed: "Не удалось получить изображение",
    save: "Сохранить",
    saving: "Сохранение…",
    saved: "Сохранено",
  },
  synastry: {
    title: "Синастрия раскладов",
    intro:
      "Последняя запись истории кодируется в QR. Партнёр сканирует или вставляет строку — видим пересечения.",
    mineSummary: (names: string) => `Твой последний расклад: ${names}`,
    noHistory: "История пуста — сделай любой расклад.",
    refresh: "Обновить из истории",
    partnerSection: "Расклад партнёра",
    pastePlaceholder: "Вставь строку из QR (TAROTGO1:…)",
    applyPaste: "Сравнить",
    scanStart: "Сканер QR",
    scanStop: "Выключить камеру",
    noCameraPerm: "Нет доступа к камере",
    badPayload: "Не удалось разобрать QR",
    resultLines: (p: { same: string; suits: string }) =>
      `Общие карты: ${p.same}\nПересечение мастей: ${p.suits}`,
    copyCode: "Копировать строку",
    shareCode: "Поделиться",
    pasteFromClipboard: "Вставить из буфера",
    copied: "Скопировано",
    shareTitle: "Синастрия — мой расклад",
    qrPayloadHint:
      "Та же строка, что в QR: выдели, скопируй или отправь — если камеры нет.",
    addPartnerHint:
      "Вставь строку вручную, из буфера или отсканируй QR партнёра.",
  },
  karmicBridge: {
    title: "Кармический мост",
    intro:
      "Экспортируй свою историю в QR — партнёр сканирует. Сравним расклады по дням: совпадения карт и мастей.",
    entriesCount: (n: number) => `Записей в истории: ${n}`,
    noHistory: "История пуста — сделай любой расклад.",
    refresh: "Обновить",
    partnerSection: "Данные партнёра",
    pastePlaceholder: "Вставь строку из QR (TAROTBR1:…)",
    compare: "Сравнить",
    scanStart: "Сканер QR",
    scanStop: "Выключить камеру",
    noCameraPerm: "Нет доступа к камере",
    badPayload: "Не удалось разобрать данные",
    partnerLabel: (name: string) => `Партнёр: ${name}`,
    sameCards: "Общие карты",
    sameSuits: "Общие масти",
    noOverlaps: "Совпадений по дням не найдено",
    globalCards: "Карты, выпадавшие обоим за всё время",
    tabOnline: "Онлайн",
    tabQR: "QR (офлайн)",
    pairActive: "Пара активна. Оба делают расклады — затем сравниваем.",
    dissolve: "Разорвать пару",
    inviteSent: "Код для партнёра:",
    shareCodeHint: "Отправь код партнёру — он введёт его на этом экране.",
    checkPartner: "Проверить",
    createInvite: "Создать приглашение",
    joinSection: "Или введи код партнёра",
    joinPlaceholder: "Код приглашения",
    joinPair: "Присоединиться",
    partnerNoEntries: "Партнёр ещё не загрузил расклады.",
    copyCode: "Копировать код",
    shareCode: "Поделиться",
    pasteFromClipboard: "Вставить из буфера",
    copied: "Скопировано",
    shareInviteTitle: "Код пары — Кармический мост",
    sharePayloadTitle: "Данные для Кармического моста",
    qrPayloadHint:
      "Та же строка, что в QR: можно выделить, скопировать или отправить — если камера недоступна.",
    addPartnerHint:
      "Вставь строку вручную, вставь из буфера или отсканируй QR партнёра.",
  },
  admin: {
    title: "Администрирование",
    accountsSection: "Аккаунты (регистрация и вход)",
    installsSection: "Запуски приложения",
    installId: "Install ID",
    registered: "Регистрация (профиль)",
    lastLogin: "Последний вход (auth)",
    anon: "Без email (аноним)",
    adminBadge: "админ",
    platform: "Платформа",
    firstOpen: "Первый запуск",
    lastOpen: "Последний запуск",
    linkedUser: "Связанный user id",
    totalInstalls: (n: number) => `Записей install_id: ${n}`,
    loadError: "Ошибка загрузки",
    refresh: "Обновить",
  },
  cardDetail: {
    keywords: "Ключевые слова",
    fortune: "Предсказание",
    light: "Светлая сторона",
    shadow: "Тень",
    archetype: "Архетип",
    elemental: "Стихия",
    affirmation: "Аффирмация",
    questions: "Вопросы",
    noteUntranslated:
      "Для этой карты тексты ещё не переведены — показан оригинал (EN).",
    a11yIllustration: (name: string) => `Иллюстрация: ${name}`,
    a11yTag: (tag: string) => `Показать карты с тегом ${tag}`,
    a11yKeyword: (kw: string) => `Показать карты со словом ${kw}`,
  },
  pickers: {
    cardCountCaption: "Количество карт",
    cardsPrefix: "Карт:",
    cardCountA11y: (n: number) =>
      `${n} ${n === 1 ? "карта" : "карты"}`,
    addCard: "Добрать",
    addCardA11y: "Добрать ещё одну карту в расклад (до трёх)",
    cardSpreadHint:
      "Сначала одна карта. «Добрать» добавляет позицию — до трёх карт в ряд.",
    dailyCaption: "Сколько карт на сегодня",
    dailyLead:
      "Выбор действует до полуночи. Одна колода на день — при смене числа появятся новые карты.",
    dailyOpt1: "1 карта",
    dailyOpt3: "3 карты",
    dailyHint1: "одна на весь день",
    dailyHint3: "три позиции на день",
  },
  dailyReset: {
    label: "Обновление колоды дня",
    soon: "Скоро новый набор…",
    countdown: (s: string) => `через ${s}`,
    sub: (resetAt: string) =>
      `Новые карты в ${resetAt} (полночь по местному времени)`,
  },
  weeklyReset: {
    label: "Обновление колоды недели",
    soon: "Скоро новый набор…",
    countdown: (s: string) => `через ${s}`,
    sub: (resetAt: string) =>
      `Новая неделя в ${resetAt} (ISO: понедельник 00:00, локально)`,
  },
  dateBadges: {
    dailyBrand: "Карта дня",
    weeklyBrand: "Неделя",
    notesPrefix: "Для заметок:",
    copyFlash: "Скопировано в буфер",
    dailyHint:
      "Нажми на дату — скопировать её в буфер (заметки, календарь).",
    weeklyHint: "Нажми на блок — скопировать метку недели для заметок.",
    a11yDailyCopy: (long: string, short: string) =>
      `Дата: ${long}. Копировать ${short}`,
    a11yWeeklyCopy: (title: string) =>
      `${title}. Копировать метку недели`,
  },
  flipCard: {
    backWord: "Таро",
    a11yFlipFaceDown: "Показать рубашку",
    a11yFlipFaceUp: "Перевернуть карту",
    more: "Подробнее",
    moreA11y: "Подробнее о карте",
  },
  positions: {
    n1: ["Фокус"],
    n2: ["Ситуация", "Совет"],
    n3: ["Прошлое", "Настоящее", "Будущее"],
  },
} as const;

export function positionLabels(n: 1 | 2 | 3): string[] {
  if (n === 1) return [...ru.positions.n1];
  if (n === 2) return [...ru.positions.n2];
  return [...ru.positions.n3];
}

export const shareMessages = {
  daily: (p: { line: string; n: number; names: string }) =>
    `Карта дня (${p.line}) — ${p.n} карт: ${p.names}`,
  weekly: (p: { weekLine: string; n: number; names: string }) =>
    `Карты недели (${p.weekLine}) — ${p.n} карт: ${p.names}`,
  question: (p: { q: string; n: number; names: string }) =>
    `Вопрос: ${p.q || "—"}\nКарты (${p.n}): ${p.names}`,
  natal: (p: { names: string }) => `Натал (12 домов): ${p.names}`,
};
