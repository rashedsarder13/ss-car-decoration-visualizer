import { prisma } from "@/lib/db";
import type { CreatedAppointment } from "@/lib/booking/create";
import { sendEmail } from "@/lib/email/provider";
import {
  buildCustomerConfirmationEmail,
  buildShopNotificationEmail,
} from "@/lib/email/templates";
import { getEnv } from "@/lib/env";
import { getShopInfo } from "@/lib/shop/settings";

export type BookingEmailStatus = "pending" | "sent" | "partial" | "failed";

export type BookingEmailDispatchResult = {
  emailStatus: BookingEmailStatus;
  customer: { ok: boolean; error?: string; provider?: string };
  shop: { ok: boolean; error?: string; provider?: string };
};

function resolveStatus(
  customerOk: boolean,
  shopOk: boolean,
): BookingEmailStatus {
  if (customerOk && shopOk) return "sent";
  if (customerOk || shopOk) return "partial";
  return "failed";
}

/**
 * Sends customer + shop confirmation emails and persists recoverable emailStatus.
 * Never throws for provider failures — booking creation must remain intact.
 */
export async function sendBookingConfirmationEmails(
  appointment: CreatedAppointment,
): Promise<BookingEmailDispatchResult> {
  const [shop, env] = await Promise.all([getShopInfo(), Promise.resolve(getEnv())]);
  const siteUrl = env.NEXT_PUBLIC_SITE_URL;
  const shopInbox = env.SHOP_EMAIL?.trim() || shop.email;

  const customerContent = buildCustomerConfirmationEmail({
    appointment,
    shop,
    siteUrl,
  });
  const shopContent = buildShopNotificationEmail({
    appointment,
    shop,
    siteUrl,
  });

  const [customerResult, shopResult] = await Promise.all([
    sendEmail({
      to: appointment.email,
      subject: customerContent.subject,
      html: customerContent.html,
      text: customerContent.text,
    }),
    sendEmail({
      to: shopInbox,
      subject: shopContent.subject,
      html: shopContent.html,
      text: shopContent.text,
    }),
  ]);

  const emailStatus = resolveStatus(customerResult.ok, shopResult.ok);

  try {
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { emailStatus },
    });
  } catch (error) {
    console.error("Failed to persist appointment emailStatus", error);
  }

  if (!customerResult.ok) {
    console.error("Customer confirmation email failed", customerResult.error);
  }
  if (!shopResult.ok) {
    console.error("Shop notification email failed", shopResult.error);
  }

  return {
    emailStatus,
    customer: {
      ok: customerResult.ok,
      error: customerResult.error,
      provider: customerResult.provider,
    },
    shop: {
      ok: shopResult.ok,
      error: shopResult.error,
      provider: shopResult.provider,
    },
  };
}

export async function resendBookingConfirmationEmails(
  bookingCode: string,
): Promise<BookingEmailDispatchResult | null> {
  const { getAppointmentByCode } = await import("@/lib/booking/create");
  const appointment = await getAppointmentByCode(bookingCode);
  if (!appointment) return null;
  return sendBookingConfirmationEmails(appointment);
}
