import { format } from "date-fns";
import { ru } from "date-fns/locale";

export function nextLocalMidnight(from = new Date()): Date {
  const d = new Date(from);
  d.setDate(d.getDate() + 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function msUntilNextLocalMidnight(now = new Date()): number {
  return Math.max(0, nextLocalMidnight(now).getTime() - now.getTime());
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatCountdownRu(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (totalSec <= 0) return "0:00:00";
  return `${h}:${pad2(m)}:${pad2(s)}`;
}

export function formatNextResetClockRu(at: Date): string {
  try {
    return format(at, "d MMMM, HH:mm:ss", { locale: ru });
  } catch {
    return "";
  }
}
