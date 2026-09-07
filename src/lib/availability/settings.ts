import { prisma } from "@/lib/db";

export type BookingWindowSettings = {
  slotDuration: number;
  dailyStart: string;
  dailyEnd: string;
  capacity: number;
  blockedDates: string[];
};

export const defaultBookingWindowSettings: BookingWindowSettings = {
  slotDuration: 60,
  dailyStart: "09:00",
  dailyEnd: "20:00",
  capacity: 1,
  blockedDates: [],
};

function toDateKey(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export async function getBookingWindowSettings(): Promise<BookingWindowSettings> {
  try {
    const row = await prisma.bookingSlotSetting.findFirst({
      orderBy: { updatedAt: "desc" },
    });
    if (!row) return defaultBookingWindowSettings;

    return {
      slotDuration: row.slotDuration,
      dailyStart: row.dailyStart,
      dailyEnd: row.dailyEnd,
      capacity: row.capacity,
      blockedDates: row.blockedDates.map(toDateKey),
    };
  } catch {
    return defaultBookingWindowSettings;
  }
}
