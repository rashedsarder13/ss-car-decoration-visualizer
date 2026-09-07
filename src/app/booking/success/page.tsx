import type { Metadata } from "next";
import Link from "next/link";
import { format, parse } from "date-fns";
import { ResendBookingEmailButton } from "@/components/booking/resend-booking-email-button";
import { PublicShell } from "@/components/layout/site-shell";
import { getAppointmentByCode } from "@/lib/booking/create";
import { formatMoney } from "@/lib/pricing/estimate";
import { getShopInfo } from "@/lib/shop/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking Confirmed",
  description: "Your installation appointment confirmation details.",
};

type PageProps = {
  searchParams: Promise<{ code?: string }>;
};

function formatSlotLabel(startTime: string, endTime: string) {
  const start = parse(startTime, "HH:mm", new Date());
  const end = parse(endTime, "HH:mm", new Date());
  return `${format(start, "h:mm a")} – ${format(end, "h:mm a")}`;
}

export default async function BookingSuccessPage({ searchParams }: PageProps) {
  const shop = await getShopInfo();
  const params = await searchParams;
  const code = params.code?.trim().toUpperCase() ?? "";
  const appointment = code ? await getAppointmentByCode(code) : null;

  return (
    <PublicShell shop={shop}>
      <section className="mx-auto w-full max-w-3xl px-4 py-16">
        <p className="text-sm font-medium text-[var(--color-accent)]">
          Booking confirmed
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Your Installation Appointment Is Confirmed
        </h1>

        {!appointment ? (
          <div className="mt-8 space-y-4 rounded-lg border border-[var(--color-border)] bg-white/85 p-5">
            <p className="text-[var(--color-ink-muted)]">
              We could not find that booking confirmation
              {code ? ` (${code})` : ""}. If you just booked, check the code in
              your confirmation or contact the shop.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/booking"
                className="rounded-md bg-[var(--color-accent)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
              >
                Back to booking
              </Link>
              <Link
                href="/contact"
                className="rounded-md border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium"
              >
                Contact shop
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            <div className="rounded-lg border border-[var(--color-border)] bg-white/85 p-5 sm:p-6">
              <p className="text-sm text-[var(--color-ink-muted)]">Booking ID</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {appointment.bookingCode}
              </p>
              <dl className="mt-6 grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-[var(--color-ink-muted)]">Customer</dt>
                  <dd className="mt-1 font-medium">{appointment.customerName}</dd>
                </div>
                <div>
                  <dt className="text-[var(--color-ink-muted)]">Contact</dt>
                  <dd className="mt-1 font-medium">
                    {appointment.phone}
                    <br />
                    {appointment.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--color-ink-muted)]">Date & time</dt>
                  <dd className="mt-1 font-medium">
                    {appointment.date}
                    <br />
                    {formatSlotLabel(appointment.startTime, appointment.endTime)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--color-ink-muted)]">Vehicle</dt>
                  <dd className="mt-1 font-medium">
                    {appointment.vehicleName ?? "Not specified"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[var(--color-ink-muted)]">Accessories</dt>
                  <dd className="mt-1">
                    {appointment.selectedItems.length === 0 ? (
                      <span className="font-medium">None listed</span>
                    ) : (
                      <ul className="space-y-1">
                        {appointment.selectedItems.map((item) => (
                          <li key={item.id} className="font-medium">
                            {item.name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--color-ink-muted)]">
                    Estimated total
                  </dt>
                  <dd className="mt-1 text-lg font-semibold">
                    {formatMoney(appointment.estimatedTotal)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--color-ink-muted)]">Status</dt>
                  <dd className="mt-1 font-medium capitalize">
                    {appointment.status.replaceAll("_", " ")}
                  </dd>
                </div>
              </dl>
              {appointment.notes ? (
                <p className="mt-4 text-sm text-[var(--color-ink-muted)]">
                  Notes: {appointment.notes}
                </p>
              ) : null}
            </div>

            <div className="rounded-lg border border-[var(--color-border)] bg-white/85 p-5 sm:p-6">
              <h2 className="text-lg font-semibold">Shop location</h2>
              <p className="mt-3 font-medium">{shop.shopName}</p>
              <p className="mt-1 text-[var(--color-ink-muted)]">{shop.address}</p>
              <p className="mt-2 text-sm">
                <a
                  href={`tel:${shop.phone}`}
                  className="text-[var(--color-accent)] hover:underline"
                >
                  {shop.phone}
                </a>
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {shop.openingHours}
              </p>
              <a
                href={shop.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex rounded-md bg-[var(--color-accent)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
              >
                Open map
              </a>
            </div>

            <div className="rounded-lg border border-[var(--color-border)] bg-white/85 p-5 sm:p-6">
              <h2 className="text-lg font-semibold">Email confirmation</h2>
              <div className="mt-3">
                <ResendBookingEmailButton
                  bookingCode={appointment.bookingCode}
                  initialStatus={appointment.emailStatus}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/"
                className="rounded-md border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium"
              >
                Back home
              </Link>
              <Link
                href="/customizer"
                className="rounded-md border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium"
              >
                Start another setup
              </Link>
            </div>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
