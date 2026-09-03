import Link from "next/link";
import { Card } from "@/components/ui";
import { prisma } from "@/lib/db";

export default async function AdminDashboardPage() {
  const [appointmentCount, productCount, vehicleCount] = await Promise.all([
    prisma.appointment.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.vehicleCategory.count({ where: { isActive: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Phase 1 admin skeleton. Full appointment and catalog tools arrive in
          Phase 8.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">Appointments</p>
          <p className="mt-2 text-3xl font-semibold">{appointmentCount}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">Active products</p>
          <p className="mt-2 text-3xl font-semibold">{productCount}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--color-ink-muted)]">Vehicle categories</p>
          <p className="mt-2 text-3xl font-semibold">{vehicleCount}</p>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-semibold">Quick links</h2>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <Link href="/admin/appointments" className="text-[var(--color-accent)] hover:underline">
            Appointments
          </Link>
          <Link href="/admin/products" className="text-[var(--color-accent)] hover:underline">
            Products
          </Link>
          <Link href="/admin/settings" className="text-[var(--color-accent)] hover:underline">
            Settings
          </Link>
        </div>
      </Card>
    </div>
  );
}
