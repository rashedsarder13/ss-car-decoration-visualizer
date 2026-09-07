import { NextResponse } from "next/server";
import {
  createAppointment,
} from "@/lib/booking/create";
import { BookingAvailabilityError } from "@/lib/availability/query";
import { createAppointmentSchema } from "@/lib/validation/booking";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createAppointmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  try {
    const appointment = await createAppointment(parsed.data);
    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    if (error instanceof BookingAvailabilityError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("Failed to create appointment", error);
    return NextResponse.json(
      {
        error:
          "Could not create the appointment. Check that the database is running and try again.",
      },
      { status: 500 },
    );
  }
}
