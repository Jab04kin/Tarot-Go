import { format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";

export function formatDateKeyRu(isoDate: string): string {
  try {
    return format(parseISO(isoDate), "d MMMM yyyy, EEEE", { locale: ru });
  } catch {
    return isoDate;
  }
}

export function formatDateShortRu(isoDate: string): string {
  try {
    return format(parseISO(isoDate), "dd.MM.yyyy", { locale: ru });
  } catch {
    return isoDate;
  }
}

export function formatIsoWeekBadge(wk: string): { title: string; sub: string } {
  const m = /^(\d{4})-W(\d{2})$/.exec(wk);
  if (!m) return { title: wk, sub: "" };
  const year = m[1];
  const week = String(Number(m[2]));
  return {
    title: `Неделя ${week}, ${year}`,
    sub: "По календарю: понедельник–воскресенье",
  };
}
