import { describe, expect, it } from "vitest";
import {
  generateDaySlots,
  isDateInPast,
  isSlotInPast,
  isValidDateKey,
} from "@/lib/availability/slots";

describe("generateDaySlots", () => {
  it("creates 11 hourly slots for 09:00–20:00", () => {
    const slots = generateDaySlots({
      slotDuration: 60,
      dailyStart: "09:00",
      dailyEnd: "20:00",
      capacity: 1,
      blockedDates: [],
    });

    expect(slots).toHaveLength(11);
    expect(slots[0]).toEqual({ startTime: "09:00", endTime: "10:00" });
    expect(slots.at(-1)).toEqual({ startTime: "19:00", endTime: "20:00" });
  });

  it("rejects invalid windows", () => {
    expect(
      generateDaySlots({
        slotDuration: 60,
        dailyStart: "25:00",
        dailyEnd: "20:00",
        capacity: 1,
        blockedDates: [],
      }),
    ).toEqual([]);
  });
});

describe("date helpers", () => {
  it("validates date keys", () => {
    expect(isValidDateKey("2026-09-10")).toBe(true);
    expect(isValidDateKey("2026-13-40")).toBe(false);
  });

  it("detects past dates and slots", () => {
    expect(isDateInPast("2020-01-01", "2026-09-06")).toBe(true);
    expect(isDateInPast("2026-09-07", "2026-09-06")).toBe(false);
    expect(isSlotInPast("2026-09-06", "08:00", { dateKey: "2026-09-06", time: "09:00" })).toBe(
      true,
    );
    expect(isSlotInPast("2026-09-06", "10:00", { dateKey: "2026-09-06", time: "09:00" })).toBe(
      false,
    );
  });
});
