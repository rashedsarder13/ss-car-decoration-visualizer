import {
  addDays,
  addMinutes,
  format,
  isValid,
  parse,
} from "date-fns";
import type { BookingWindowSettings } from "@/lib/availability/settings";

export type GeneratedSlot = {
  startTime: string;
  endTime: string;
};

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTimeString(value: string): boolean {
  return TIME_RE.test(value);
}

export function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = parse(value, "yyyy-MM-dd", new Date());
  if (!isValid(parsed)) return false;
  return format(parsed, "yyyy-MM-dd") === value;
}

/** Shop-local clock parts (Asia/Dhaka) for past-slot filtering. */
export function getShopNow(): { dateKey: string; time: string } {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date()).map((part) => [part.type, part.value]),
  );
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return {
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${hour}:${parts.minute}`,
  };
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Builds slots from dailyStart inclusive to dailyEnd exclusive-of-overflow.
 * Example: 09:00–20:00 @ 60m → 11 slots ending with 19:00–20:00.
 */
export function generateDaySlots(
  settings: BookingWindowSettings,
): GeneratedSlot[] {
  if (
    !isValidTimeString(settings.dailyStart) ||
    !isValidTimeString(settings.dailyEnd) ||
    settings.slotDuration <= 0
  ) {
    return [];
  }

  const base = parseDateKey("2000-01-01");
  let cursor = parse(settings.dailyStart, "HH:mm", base);
  const end = parse(settings.dailyEnd, "HH:mm", base);
  const slots: GeneratedSlot[] = [];

  while (slots.length < 48) {
    const slotEnd = addMinutes(cursor, settings.slotDuration);
    if (slotEnd.getTime() > end.getTime()) break;
    slots.push({
      startTime: format(cursor, "HH:mm"),
      endTime: format(slotEnd, "HH:mm"),
    });
    cursor = slotEnd;
  }

  return slots;
}

export function isDateBlocked(
  dateKey: string,
  settings: BookingWindowSettings,
): boolean {
  return settings.blockedDates.includes(dateKey);
}

export function isDateInPast(
  dateKey: string,
  todayKey = getShopNow().dateKey,
): boolean {
  return dateKey < todayKey;
}

export function isSlotInPast(
  dateKey: string,
  startTime: string,
  now = getShopNow(),
): boolean {
  if (dateKey < now.dateKey) return true;
  if (dateKey > now.dateKey) return false;
  return startTime <= now.time;
}

export function listDateKeysInRange(fromKey: string, toKey: string): string[] {
  const keys: string[] = [];
  let cursor = parseDateKey(fromKey);
  const end = parseDateKey(toKey);
  while (cursor.getTime() <= end.getTime()) {
    keys.push(cursor.toISOString().slice(0, 10));
    cursor = addDays(cursor, 1);
  }
  return keys;
}

export function monthRange(
  yearMonth: string,
): { from: string; to: string } | null {
  if (!/^\d{4}-\d{2}$/.test(yearMonth)) return null;
  const [year, month] = yearMonth.split("-").map(Number);
  const from = `${yearMonth}-01`;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const to = `${yearMonth}-${String(lastDay).padStart(2, "0")}`;
  if (!isValidDateKey(from) || !isValidDateKey(to)) return null;
  return { from, to };
}
