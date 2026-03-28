export type SuitGuideRow = {
  suitKey: "Wands" | "Cups" | "Swords" | "Pentacles";
  nameRu: string;
  nameEn: string;
  element: string;
  count: number;
  about: string;
};

export const SUIT_GUIDE_ROWS: SuitGuideRow[] = [
  {
    suitKey: "Wands",
    nameRu: "Жезлы",
    nameEn: "Wands",
    element: "🔥 Огонь",
    count: 14,
    about: "Энергия, воля, карьера, страсть",
  },
  {
    suitKey: "Cups",
    nameRu: "Кубки",
    nameEn: "Cups",
    element: "💧 Вода",
    count: 14,
    about: "Эмоции, любовь, интуиция, чувства",
  },
  {
    suitKey: "Swords",
    nameRu: "Мечи",
    nameEn: "Swords",
    element: "💨 Воздух",
    count: 14,
    about: "Интеллект, логика, мысли, конфликты",
  },
  {
    suitKey: "Pentacles",
    nameRu: "Пентакли",
    nameEn: "Pentacles",
    element: "🌍 Земля",
    count: 14,
    about: "Деньги, работа, быт, физический мир",
  },
];
