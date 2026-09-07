import {
  changePasswordAction,
  saveBookingSettingsAction,
  saveShopSettingsAction,
} from "@/app/admin/(protected)/actions";
import { AdminActionForm } from "@/components/admin/admin-action-form";
import { Card, Input } from "@/components/ui";
import {
  defaultBookingWindowSettings,
  getBookingWindowSettings,
} from "@/lib/availability/settings";
import { getShopInfo } from "@/lib/shop/settings";

export default async function SettingsPage() {
  const [shop, booking] = await Promise.all([
    getShopInfo(),
    getBookingWindowSettings().catch(() => defaultBookingWindowSettings),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Shop information, booking window, and admin password.
        </p>
      </div>

      <Card>
        <h2 className="text-lg font-semibold">Shop information</h2>
        <AdminActionForm
          action={saveShopSettingsAction}
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          <Input label="Shop name" name="shopName" defaultValue={shop.shopName} required />
          <Input label="Phone" name="phone" defaultValue={shop.phone} required />
          <Input label="Email" name="email" type="email" defaultValue={shop.email} required />
          <Input
            label="Opening hours"
            name="openingHours"
            defaultValue={shop.openingHours}
            required
          />
          <Input
            label="Address"
            name="address"
            defaultValue={shop.address}
            required
            className="sm:col-span-2"
          />
          <Input
            label="Map URL"
            name="mapUrl"
            defaultValue={shop.mapUrl}
            required
            className="sm:col-span-2"
          />
          <label className="text-sm sm:col-span-2">
            <span className="font-medium">Services (one per line)</span>
            <textarea
              name="services"
              rows={4}
              defaultValue={shop.services.join("\n")}
              className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2"
            />
          </label>
        </AdminActionForm>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">Booking window</h2>
        <AdminActionForm
          action={saveBookingSettingsAction}
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          <Input
            label="Slot duration (minutes)"
            name="slotDuration"
            type="number"
            defaultValue={booking.slotDuration}
            required
          />
          <Input
            label="Capacity per slot"
            name="capacity"
            type="number"
            defaultValue={booking.capacity}
            required
          />
          <Input
            label="Daily start (HH:mm)"
            name="dailyStart"
            defaultValue={booking.dailyStart}
            required
          />
          <Input
            label="Daily end (HH:mm)"
            name="dailyEnd"
            defaultValue={booking.dailyEnd}
            required
          />
          <label className="text-sm sm:col-span-2">
            <span className="font-medium">
              Blocked dates (YYYY-MM-DD, comma or newline)
            </span>
            <textarea
              name="blockedDates"
              rows={3}
              defaultValue={booking.blockedDates.join("\n")}
              className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2"
            />
          </label>
        </AdminActionForm>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">Change password</h2>
        <AdminActionForm
          action={changePasswordAction}
          className="mt-4 grid gap-3 sm:grid-cols-2"
          submitLabel="Update password"
        >
          <Input
            label="Current password"
            name="currentPassword"
            type="password"
            required
            className="sm:col-span-2"
          />
          <Input label="New password" name="newPassword" type="password" required />
          <Input
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            required
          />
        </AdminActionForm>
      </Card>
    </div>
  );
}
