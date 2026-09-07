import { prisma } from "@/lib/db";
import {
  getBookingWindowSettings,
  type BookingWindowSettings,
} from "@/lib/availability/settings";
import {
  generateDaySlots,
  isDateBlocked,
  isDateInPast,
  isSlotInPast,
  listDateKeysInRange,
  monthRange,
  parseDateKey,
  type GeneratedSlot,
} from "@/lib/availability/slots";

export type AvailabilitySlot = GeneratedSlot & {
  available: boolean;
  remaining: number;
  reason?: "past" | "full" | "blocked";
};

export type DayAvailability = {
  date: string;
  blocked: boolean;
  slots: AvailabilitySlot[];
  availableCount: number;
};

function activeBookingFilter() {
  return {
    status: { notIn: ["cancelled" as const] },
  };
}

async function countBookingsBySlot(
  dateKey: string,
): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  try {
    const rows = await prisma.appointment.groupBy({
      by: ["startTime"],
      where: {
        date: parseDateKey(dateKey),
        ...activeBookingFilter(),
      },
      _count: { _all: true },
    });
    for (const row of rows) {
      map.set(row.startTime, row._count._all);
    }
  } catch {
    // Treat as empty when DB is unavailable; creation will still fail later.
  }
  return map;
}

export function decorateSlots(input: {
  dateKey: string;
  settings: BookingWindowSettings;
  bookedByStart: Map<string, number>;
}): AvailabilitySlot[] {
  if (isDateBlocked(input.dateKey, input.settings) || isDateInPast(input.dateKey)) {
    return generateDaySlots(input.settings).map((slot) => ({
      ...slot,
      available: false,
      remaining: 0,
      reason: isDateBlocked(input.dateKey, input.settings)
        ? ("blocked" as const)
        : ("past" as const),
    }));
  }

  return generateDaySlots(input.settings).map((slot) => {
    if (isSlotInPast(input.dateKey, slot.startTime)) {
      return {
        ...slot,
        available: false,
        remaining: 0,
        reason: "past" as const,
      };
    }
    const booked = input.bookedByStart.get(slot.startTime) ?? 0;
    const remaining = Math.max(0, input.settings.capacity - booked);
    if (remaining <= 0) {
      return {
        ...slot,
        available: false,
        remaining: 0,
        reason: "full" as const,
      };
    }
    return {
      ...slot,
      available: true,
      remaining,
    };
  });
}

export async function getDayAvailability(
  dateKey: string,
): Promise<DayAvailability> {
  const settings = await getBookingWindowSettings();
  const blocked = isDateBlocked(dateKey, settings) || isDateInPast(dateKey);
  const bookedByStart = blocked
    ? new Map<string, number>()
    : await countBookingsBySlot(dateKey);
  const slots = decorateSlots({ dateKey, settings, bookedByStart });
  return {
    date: dateKey,
    blocked: isDateBlocked(dateKey, settings),
    slots,
    availableCount: slots.filter((slot) => slot.available).length,
  };
}

export async function getMonthAvailability(yearMonth: string): Promise<{
  month: string;
  settings: BookingWindowSettings;
  days: Array<{ date: string; availableCount: number; blocked: boolean }>;
} | null> {
  const range = monthRange(yearMonth);
  if (!range) return null;

  const settings = await getBookingWindowSettings();
  const dates = listDateKeysInRange(range.from, range.to);

  let appointments: Array<{ date: Date; startTime: string }> = [];
  try {
    appointments = await prisma.appointment.findMany({
      where: {
        date: {
          gte: parseDateKey(range.from),
          lte: parseDateKey(range.to),
        },
        ...activeBookingFilter(),
      },
      select: { date: true, startTime: true },
    });
  } catch {
    appointments = [];
  }

  const booked = new Map<string, Map<string, number>>();
  for (const row of appointments) {
    const dateKey = formatDateOnly(row.date);
    const dayMap = booked.get(dateKey) ?? new Map<string, number>();
    dayMap.set(row.startTime, (dayMap.get(row.startTime) ?? 0) + 1);
    booked.set(dateKey, dayMap);
  }

  const days = dates.map((dateKey) => {
    const slots = decorateSlots({
      dateKey,
      settings,
      bookedByStart: booked.get(dateKey) ?? new Map(),
    });
    return {
      date: dateKey,
      blocked: isDateBlocked(dateKey, settings),
      availableCount: slots.filter((slot) => slot.available).length,
    };
  });

  return { month: yearMonth, settings, days };
}

function formatDateOnly(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export async function assertSlotAvailable(input: {
  dateKey: string;
  startTime: string;
  settings?: BookingWindowSettings;
}): Promise<{ settings: BookingWindowSettings; endTime: string }> {
  const settings = input.settings ?? (await getBookingWindowSettings());
  const slots = generateDaySlots(settings);
  const match = slots.find((slot) => slot.startTime === input.startTime);

  if (!match) {
    throw new BookingAvailabilityError("Selected time is outside the booking window.");
  }
  if (isDateBlocked(input.dateKey, settings)) {
    throw new BookingAvailabilityError("Selected date is blocked.");
  }
  if (isDateInPast(input.dateKey) || isSlotInPast(input.dateKey, input.startTime)) {
    throw new BookingAvailabilityError("Selected slot is in the past.");
  }

  return { settings, endTime: match.endTime };
}

export class BookingAvailabilityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BookingAvailabilityError";
  }
}
