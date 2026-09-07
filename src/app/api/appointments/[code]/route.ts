import { NextResponse } from "next/server";
import { getAppointmentByCode } from "@/lib/booking/create";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ code: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { code } = await context.params;
  const bookingCode = decodeURIComponent(code).trim().toUpperCase();

  if (!bookingCode) {
    return NextResponse.json({ error: "Booking code is required." }, { status: 400 });
  }

  const appointment = await getAppointmentByCode(bookingCode);
  if (!appointment) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  return NextResponse.json({ appointment });
}
