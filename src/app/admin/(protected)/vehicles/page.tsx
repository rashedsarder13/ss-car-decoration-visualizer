import { saveVehicleAction } from "@/app/admin/(protected)/actions";
import { AdminActionForm } from "@/components/admin/admin-action-form";
import { Card, Input } from "@/components/ui";
import { prisma } from "@/lib/db";

export default async function VehiclesPage() {
  const vehicles = await prisma.vehicleCategory.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Vehicles</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Manage generic vehicle categories, GLB scene URLs, and config JSON.
        </p>
      </div>

      <Card>
        <h2 className="text-lg font-semibold">Add vehicle</h2>
        <AdminActionForm action={saveVehicleAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Input label="Name" name="name" required />
          <Input label="Slug" name="slug" required placeholder="sedan" />
          <Input
            label="Scene URL"
            name="sceneUrl"
            defaultValue="/models/vehicles/sedan-v1.glb"
            className="sm:col-span-2"
          />
          <label className="text-sm sm:col-span-2">
            <span className="font-medium">Config JSON</span>
            <textarea
              name="configJson"
              rows={6}
              className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2 font-mono text-xs"
              defaultValue={JSON.stringify(
                {
                  cameraPresets: {
                    exterior: { position: [4, 2.2, 5], target: [0, 1, 0] },
                  },
                  anchors: { driverSeat: "Seat_Driver" },
                },
                null,
                2,
              )}
            />
          </label>
          <Input label="Sort order" name="sortOrder" type="number" defaultValue={0} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isActive" defaultChecked />
            Active
          </label>
        </AdminActionForm>
      </Card>

      <div className="space-y-4">
        {vehicles.map((vehicle) => (
          <Card key={vehicle.id}>
            <p className="font-semibold">{vehicle.name}</p>
            <AdminActionForm
              action={saveVehicleAction}
              className="mt-4 grid gap-3 sm:grid-cols-2"
              submitLabel="Update vehicle"
            >
              <input type="hidden" name="id" value={vehicle.id} />
              <Input label="Name" name="name" defaultValue={vehicle.name} required />
              <Input label="Slug" name="slug" defaultValue={vehicle.slug} required />
              <Input
                label="Scene URL"
                name="sceneUrl"
                defaultValue={vehicle.sceneUrl ?? ""}
                className="sm:col-span-2"
              />
              <label className="text-sm sm:col-span-2">
                <span className="font-medium">Config JSON</span>
                <textarea
                  name="configJson"
                  rows={8}
                  className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2 font-mono text-xs"
                  defaultValue={
                    vehicle.configJson
                      ? JSON.stringify(vehicle.configJson, null, 2)
                      : ""
                  }
                />
              </label>
              <Input
                label="Sort order"
                name="sortOrder"
                type="number"
                defaultValue={vehicle.sortOrder}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={vehicle.isActive}
                />
                Active
              </label>
            </AdminActionForm>
          </Card>
        ))}
      </div>
    </div>
  );
}
