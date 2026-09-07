import { format, parse } from "date-fns";
import type { CreatedAppointment } from "@/lib/booking/create";
import { formatMoney } from "@/lib/pricing/estimate";
import type { ShopInfo } from "@/lib/shop/settings";
import { FITMENT_DISCLAIMER } from "@/lib/pdf/configuration-summary";

function formatSlotLabel(startTime: string, endTime: string) {
  const start = parse(startTime, "HH:mm", new Date());
  const end = parse(endTime, "HH:mm", new Date());
  return `${format(start, "h:mm a")} – ${format(end, "h:mm a")}`;
}

function accessoryLines(
  items: CreatedAppointment["selectedItems"],
): string {
  if (items.length === 0) return "None selected";
  return items
    .map((item) => `• ${item.name} (${item.categoryName})`)
    .join("\n");
}

function accessoryHtml(
  items: CreatedAppointment["selectedItems"],
): string {
  if (items.length === 0) return "<p>None selected</p>";
  return `<ul>${items
    .map(
      (item) =>
        `<li><strong>${escapeHtml(item.name)}</strong> — ${escapeHtml(item.categoryName)}</li>`,
    )
    .join("")}</ul>`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildCustomerConfirmationEmail(input: {
  appointment: CreatedAppointment;
  shop: ShopInfo;
  siteUrl: string;
}) {
  const { appointment, shop, siteUrl } = input;
  const when = `${appointment.date} · ${formatSlotLabel(appointment.startTime, appointment.endTime)}`;
  const successUrl = `${siteUrl.replace(/\/$/, "")}/booking/success?code=${encodeURIComponent(appointment.bookingCode)}`;

  const subject = `Appointment confirmed — ${appointment.bookingCode}`;
  const text = [
    `Hi ${appointment.customerName},`,
    "",
    `Your installation appointment at ${shop.shopName} is confirmed.`,
    "",
    `Booking ID: ${appointment.bookingCode}`,
    `Vehicle: ${appointment.vehicleName ?? "Not specified"}`,
    `Date & time: ${when}`,
    `Estimated total: ${formatMoney(appointment.estimatedTotal)}`,
    "",
    "Selected accessories:",
    accessoryLines(appointment.selectedItems),
    "",
    "Shop details:",
    shop.shopName,
    shop.address,
    `Phone: ${shop.phone}`,
    `Map: ${shop.mapUrl}`,
    "",
    `View confirmation: ${successUrl}`,
    "",
    FITMENT_DISCLAIMER,
  ].join("\n");

  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;line-height:1.5;color:#101820">
      <h1 style="font-size:22px;margin:0 0 12px">Appointment confirmed</h1>
      <p>Hi ${escapeHtml(appointment.customerName)},</p>
      <p>Your installation appointment at <strong>${escapeHtml(shop.shopName)}</strong> is confirmed.</p>
      <p><strong>Booking ID:</strong> ${escapeHtml(appointment.bookingCode)}<br/>
      <strong>Vehicle:</strong> ${escapeHtml(appointment.vehicleName ?? "Not specified")}<br/>
      <strong>Date &amp; time:</strong> ${escapeHtml(when)}<br/>
      <strong>Estimated total:</strong> ${escapeHtml(formatMoney(appointment.estimatedTotal))}</p>
      <h2 style="font-size:16px;margin:20px 0 8px">Selected accessories</h2>
      ${accessoryHtml(appointment.selectedItems)}
      <h2 style="font-size:16px;margin:20px 0 8px">Shop location</h2>
      <p>${escapeHtml(shop.shopName)}<br/>
      ${escapeHtml(shop.address)}<br/>
      Phone: <a href="tel:${escapeHtml(shop.phone)}">${escapeHtml(shop.phone)}</a><br/>
      <a href="${escapeHtml(shop.mapUrl)}">Open map</a></p>
      <p><a href="${escapeHtml(successUrl)}">View your confirmation online</a></p>
      <p style="color:#5a6570;font-size:13px">${escapeHtml(FITMENT_DISCLAIMER)}</p>
    </div>
  `.trim();

  return { subject, text, html };
}

export function buildShopNotificationEmail(input: {
  appointment: CreatedAppointment;
  shop: ShopInfo;
  siteUrl: string;
}) {
  const { appointment, shop, siteUrl } = input;
  const when = `${appointment.date} · ${formatSlotLabel(appointment.startTime, appointment.endTime)}`;
  const adminHint = `${siteUrl.replace(/\/$/, "")}/admin/appointments`;

  const subject = `New booking ${appointment.bookingCode} — ${appointment.customerName}`;
  const text = [
    `New installation booking for ${shop.shopName}.`,
    "",
    `Booking ID: ${appointment.bookingCode}`,
    `Customer: ${appointment.customerName}`,
    `Phone: ${appointment.phone}`,
    `Email: ${appointment.email}`,
    `Vehicle: ${appointment.vehicleName ?? "Not specified"}`,
    `Date & time: ${when}`,
    `Estimated total: ${formatMoney(appointment.estimatedTotal)}`,
    "",
    "Configuration:",
    accessoryLines(appointment.selectedItems),
    "",
    `Notes: ${appointment.notes?.trim() || "None"}`,
    "",
    `Admin: ${adminHint}`,
  ].join("\n");

  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;line-height:1.5;color:#101820">
      <h1 style="font-size:22px;margin:0 0 12px">New installation booking</h1>
      <p><strong>Booking ID:</strong> ${escapeHtml(appointment.bookingCode)}</p>
      <p><strong>Customer:</strong> ${escapeHtml(appointment.customerName)}<br/>
      <strong>Phone:</strong> ${escapeHtml(appointment.phone)}<br/>
      <strong>Email:</strong> ${escapeHtml(appointment.email)}</p>
      <p><strong>Vehicle:</strong> ${escapeHtml(appointment.vehicleName ?? "Not specified")}<br/>
      <strong>Date &amp; time:</strong> ${escapeHtml(when)}<br/>
      <strong>Estimated total:</strong> ${escapeHtml(formatMoney(appointment.estimatedTotal))}</p>
      <h2 style="font-size:16px;margin:20px 0 8px">Configuration</h2>
      ${accessoryHtml(appointment.selectedItems)}
      <p><strong>Notes:</strong> ${escapeHtml(appointment.notes?.trim() || "None")}</p>
      <p><a href="${escapeHtml(adminHint)}">Open admin appointments</a></p>
    </div>
  `.trim();

  return { subject, text, html };
}
