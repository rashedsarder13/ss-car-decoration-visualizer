import { NextResponse } from "next/server";
import {
  getDayAvailability,
  getMonthAvailability,
} from "@/lib/availability/query";
import { getBookingWindowSettings } from "@/lib/availability/settings";
import { isValidDateKey } from "@/lib/availability/slots";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date")?.trim();
  const month = searchParams.get("month")?.trim();

  if (date) {
    if (!isValidDateKey(date)) {
      return NextResponse.json(
        { error: "Query parameter `date` must be YYYY-MM-DD." },
        { status: 400 },
      );
    }
    const [day, settings] = await Promise.all([
      getDayAvailability(date),
      getBookingWindowSettings(),
    ]);
    return NextResponse.json({ settings, day });
  }

  if (month) {
    const result = await getMonthAvailability(month);
    if (!result) {
      return NextResponse.json(
        { error: "Query parameter `month` must be YYYY-MM." },
        { status: 400 },
      );
    }
    return NextResponse.json(result);
  }

  return NextResponse.json(
    {
      error:
        "Provide either `date=YYYY-MM-DD` or `month=YYYY-MM` query parameter.",
    },
    { status: 400 },
  );
}
