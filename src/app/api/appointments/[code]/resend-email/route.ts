import { NextResponse } from "next/server";
import { resendBookingConfirmationEmails } from "@/lib/email/booking-confirmation";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ code: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const { code } = await context.params;
  const bookingCode = decodeURIComponent(code).trim().toUpperCase();

  if (!bookingCode) {
    return NextResponse.json({ error: "Booking code is required." }, { status: 400 });
  }

  try {
    const result = await resendBookingConfirmationEmails(bookingCode);
    if (!result) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    return NextResponse.json({
      emailStatus: result.emailStatus,
      customer: { ok: result.customer.ok, error: result.customer.error },
      shop: { ok: result.shop.ok, error: result.shop.error },
    });
  } catch (error) {
    console.error("Failed to resend booking emails", error);
    return NextResponse.json(
      { error: "Could not resend confirmation emails." },
      { status: 500 },
    );
  }
}
