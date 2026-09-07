import Link from "next/link";
import { updateAppointmentAction } from "@/app/admin/(protected)/actions";
import { AdminActionForm } from "@/components/admin/admin-action-form";
import { Card } from "@/components/ui";
import { formatMoney } from "@/lib/pricing/estimate";
import { prisma } from "@/lib/db";
import type { AppointmentStatus } from "@prisma/client";

type PageProps = {
  searchParams: Promise<{ status?: string; q?: string }>;
};

const statuses: AppointmentStatus[] = [
  "pending",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
];

export default async function AppointmentsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const statusFilter = statuses.includes(params.status as AppointmentStatus)
    ? (params.status as AppointmentStatus)
    : undefined;
  const q = params.q?.trim() ?? "";

  const appointments = await prisma.appointment.findMany({
    where: {
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(q
        ? {
            OR: [
              { bookingCode: { contains: q, mode: "insensitive" } },
              { customerName: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
    take: 100,
    include: { vehicleCategory: { select: { name: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Appointments</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Search, filter, update status, and add shop notes.
        </p>
      </div>

      <Card>
        <form className="flex flex-wrap gap-3" method="get">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search code, name, email, phone"
            className="min-w-56 flex-1 rounded-md border border-[var(--color-border)] px-3 py-2 text-sm"
          />
          <select
            name="status"
            defaultValue={statusFilter ?? ""}
            className="rounded-md border border-[var(--color-border)] px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white"
          >
            Filter
          </button>
        </form>
      </Card>

      <div className="space-y-4">
        {appointments.length === 0 ? (
          <Card>
            <p className="text-sm text-[var(--color-ink-muted)]">
              No appointments matched.
            </p>
          </Card>
        ) : (
          appointments.map((appointment) => {
            const items = Array.isArray(appointment.selectedItemsJson)
              ? (appointment.selectedItemsJson as Array<{ name?: string }>)
              : [];
            return (
              <Card key={appointment.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold">
                      {appointment.bookingCode}
                    </p>
                    <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                      {appointment.date.toISOString().slice(0, 10)} ·{" "}
                      {appointment.startTime}–{appointment.endTime}
                    </p>
                    <p className="mt-2 text-sm">
                      <span className="font-medium">{appointment.customerName}</span>
                      <br />
                      {appointment.phone} · {appointment.email}
                    </p>
                    <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                      Vehicle: {appointment.vehicleCategory?.name ?? "—"}
                      <br />
                      Estimate: {formatMoney(Number(appointment.estimatedTotal))}
                      <br />
                      Email: {appointment.emailStatus}
                    </p>
                    {items.length > 0 ? (
                      <p className="mt-2 text-sm">
                        Items:{" "}
                        {items
                          .map((item) => item.name)
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    ) : null}
                  </div>
                  <Link
                    href={`/booking/success?code=${encodeURIComponent(appointment.bookingCode)}`}
                    className="text-sm text-[var(--color-accent)] hover:underline"
                    target="_blank"
                  >
                    Public confirmation
                  </Link>
                </div>

                <AdminActionForm
                  action={updateAppointmentAction}
                  className="mt-4 grid gap-3 border-t border-[var(--color-border)] pt-4 sm:grid-cols-2"
                  submitLabel="Update appointment"
                >
                  <input type="hidden" name="id" value={appointment.id} />
                  <label className="text-sm">
                    <span className="font-medium">Status</span>
                    <select
                      name="status"
                      defaultValue={appointment.status}
                      className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm sm:col-span-2">
                    <span className="font-medium">Shop notes</span>
                    <textarea
                      name="notes"
                      defaultValue={appointment.notes ?? ""}
                      rows={3}
                      className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2"
                    />
                  </label>
                </AdminActionForm>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
