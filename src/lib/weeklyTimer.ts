import { addWeeks, format, startOfISOWeek } from "date-fns";
import { ru } from "date-fns/locale";

import { formatCountdownRu } from "./dailyTimer";

export function nextLocalISOWeekStart(from = new Date()): Date {
  const weekStart = startOfISOWeek(from);
  return addWeeks(weekStart, 1);
}

export function msUntilNextISOWeekStart(now = new Date()): number {
  return Math.max(0, nextLocalISOWeekStart(now).getTime() - now.getTime());
}

export function formatNextWeekResetRu(at: Date): string {
  try {
    return format(at, "d MMMM, HH:mm:ss", { locale: ru });
  } catch {
    return "";
  }
}

export function formatWeeklyCountdownRu(ms: number): string {
  return formatCountdownRu(ms);
}
