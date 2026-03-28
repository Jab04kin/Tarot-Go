export type HomeModeTarget =
  | "Daily"
  | "Weekly"
  | "Question"
  | "Spread"
  | "Browse"
  | "History"
  | "Settings";

export const ru = {
  nav: {
    Daily: "Карта дня",
    Weekly: "Неделя",
    Question: "Вопрос",
    Spread: "Расклад",
    Browse: "Колода",
    History: "История",
    Settings: "Настройки",
    CardDetail: "Карта",
  },
  home: {
    eyebrow: "таро",
    appTitle: "Tarot Go",
    lead:
      "Режимы гадания, колода и история. В гаданиях — 1–3 карты без повторов.",
    modesSection: "Режимы",
    modes: [
      {
        title: "Карта дня",
        subtitle: "1 или 3 карты до полуночи",
        target: "Daily" as const,
      },
      {
        title: "Неделя",
        subtitle: "1–3 карты на текущую календарную неделю",
        target: "Weekly" as const,
      },
      {
        title: "Вопрос",
        subtitle: "случайный добор",
        target: "Question" as const,
      },
      {
        title: "Расклад",
        subtitle: "случайный расклад",
        target: "Spread" as const,
      },
      {
        title: "Колода",
        subtitle: "справочник 78 карт",
        target: "Browse" as const,
      },
      {
        title: "История",
        subtitle: "последние записи",
        target: "History" as const,
      },
      {
        title: "Настройки",
        subtitle: "уведомления, о приложении",
        target: "Settings" as const,
      },
    ] satisfies {
      title: string;
      subtitle: string;
      target: HomeModeTarget;
    }[],
  },
  settings: {
    appearance: "Внешний вид",
    themeCaption: "Тема",
    themeLight: "Светлая",
    themeDark: "Тёмная",
    reminder: "Напоминание",
    notifEnable: "Включить (локально)",
    webPushHint: "Веб: локальные пуши недоступны.",
    hourLabel: "Час (0–23)",
    minuteLabel: "Минута (0–59)",
    about: "О приложении",
    disclaimer:
      "Tarot Go — развлечение и саморефлексия. Это не медицинский,\nюридический и не финансовый совет. Решения принимаешь ты сам.",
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
  },
  spread: {
    intro:
      "Случайный расклад без повторов. Новый набор — кнопка ниже.",
    newSpread: "Новый расклад",
    share: "Поделиться",
    historyLabel: "Расклад",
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
    },
    empty: "Пока пусто — сделай расклад в режимах.",
    refresh: "Обновить",
    metaLine: (mode: string, n: number, label: string) =>
      `${mode} · ${n} карт · ${label}`,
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
  spread: (p: { n: number; names: string }) =>
    `Расклад (${p.n} карт): ${p.names}`,
  question: (p: { q: string; n: number; names: string }) =>
    `Вопрос: ${p.q || "—"}\nКарты (${p.n}): ${p.names}`,
};
