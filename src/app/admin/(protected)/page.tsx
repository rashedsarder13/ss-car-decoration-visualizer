import Link from "next/link";
import { Card } from "@/components/ui";
import { getShopNow, parseDateKey } from "@/lib/availability/slots";
import { prisma } from "@/lib/db";

export default async function AdminDashboardPage() {
  const todayKey = getShopNow().dateKey;
  const today = parseDateKey(todayKey);

  const [
    todayCount,
    upcomingConfirmed,
    inProgress,
    completedToday,
    productCount,
    vehicleCount,
    recent,
  ] = await Promise.all([
    prisma.appointment.count({ where: { date: today } }),
    prisma.appointment.count({
      where: {
        status: { in: ["pending", "confirmed"] },
        date: { gte: today },
      },
    }),
    prisma.appointment.count({ where: { status: "in_progress" } }),
    prisma.appointment.count({
      where: { status: "completed", date: today },
    }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.vehicleCategory.count({ where: { isActive: true } }),
    prisma.appointment.findMany({
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      take: 8,
      where: {
        date: { gte: today },
        status: { not: "cancelled" },
      },
      include: { vehicleCategory: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Today is {todayKey}. Manage bookings, catalog, and shop settings.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">Today&apos;s bookings</p>
          <p className="mt-2 text-3xl font-semibold">{todayCount}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">Upcoming confirmed</p>
          <p className="mt-2 text-3xl font-semibold">{upcomingConfirmed}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">In progress</p>
          <p className="mt-2 text-3xl font-semibold">{inProgress}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">Completed today</p>
          <p className="mt-2 text-3xl font-semibold">{completedToday}</p>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">Active products</p>
          <p className="mt-2 text-3xl font-semibold">{productCount}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">Vehicle categories</p>
          <p className="mt-2 text-3xl font-semibold">{vehicleCount}</p>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold">Quick actions</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <Link href="/admin/appointments" className="text-[var(--color-accent)] hover:underline">
              Review appointments
            </Link>
            <Link href="/admin/products" className="text-[var(--color-accent)] hover:underline">
              Manage products
            </Link>
            <Link href="/admin/settings" className="text-[var(--color-accent)] hover:underline">
              Shop & booking settings
            </Link>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-semibold">Upcoming appointments</h2>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
            No upcoming appointments yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--color-border)]">
            {recent.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {item.bookingCode} · {item.customerName}
                  </p>
                  <p className="text-[var(--color-ink-muted)]">
                    {item.date.toISOString().slice(0, 10)} {item.startTime}–
                    {item.endTime}
                    {item.vehicleCategory ? ` · ${item.vehicleCategory.name}` : ""}
                  </p>
                </div>
                <span className="capitalize text-[var(--color-ink-muted)]">
                  {item.status.replaceAll("_", " ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
