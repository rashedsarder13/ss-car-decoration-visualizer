import { describe, expect, it } from "vitest";
import { createAppointmentSchema } from "@/lib/validation/booking";

describe("createAppointmentSchema", () => {
  it("accepts a valid booking payload", () => {
    const parsed = createAppointmentSchema.safeParse({
      customerName: "Ayesha Rahman",
      phone: "+8801712345678",
      email: "ayesha@example.com",
      date: "2026-09-12",
      startTime: "10:00",
      vehicleSlug: "sedan",
      productIds: ["p1"],
      notes: "Black interior",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects invalid contact and slot fields", () => {
    const parsed = createAppointmentSchema.safeParse({
      customerName: "A",
      phone: "abc",
      email: "bad",
      date: "12-09-2026",
      startTime: "10",
      vehicleSlug: "",
      productIds: [],
    });
    expect(parsed.success).toBe(false);
  });
});
