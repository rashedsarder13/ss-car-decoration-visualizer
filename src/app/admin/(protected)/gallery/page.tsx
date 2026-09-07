import {
  deleteGalleryAction,
  saveGalleryAction,
} from "@/app/admin/(protected)/actions";
import { AdminActionForm } from "@/components/admin/admin-action-form";
import { Card, Input } from "@/components/ui";
import { prisma } from "@/lib/db";

export default async function GalleryAdminPage() {
  const images = await prisma.galleryImage.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Gallery</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Add, reorder, caption, or remove gallery images by URL.
        </p>
      </div>

      <Card>
        <h2 className="text-lg font-semibold">Add image</h2>
        <AdminActionForm action={saveGalleryAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Input
            label="Image URL"
            name="url"
            required
            placeholder="/images/gallery/workshop-bay.svg"
            className="sm:col-span-2"
          />
          <Input label="Caption" name="caption" />
          <Input label="Sort order" name="sortOrder" type="number" defaultValue={0} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isActive" defaultChecked />
            Active
          </label>
        </AdminActionForm>
      </Card>

      <div className="space-y-4">
        {images.map((image) => (
          <Card key={image.id}>
            <p className="font-semibold">{image.caption || image.url}</p>
            <p className="mt-1 break-all text-xs text-[var(--color-ink-muted)]">
              {image.url}
            </p>
            <AdminActionForm
              action={saveGalleryAction}
              className="mt-4 grid gap-3 sm:grid-cols-2"
              submitLabel="Update image"
            >
              <input type="hidden" name="id" value={image.id} />
              <Input
                label="Image URL"
                name="url"
                defaultValue={image.url}
                required
                className="sm:col-span-2"
              />
              <Input
                label="Caption"
                name="caption"
                defaultValue={image.caption ?? ""}
              />
              <Input
                label="Sort order"
                name="sortOrder"
                type="number"
                defaultValue={image.sortOrder}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={image.isActive}
                />
                Active
              </label>
            </AdminActionForm>
            <AdminActionForm
              action={deleteGalleryAction}
              className="mt-3"
              submitLabel="Delete image"
              pendingLabel="Deleting…"
            >
              <input type="hidden" name="id" value={image.id} />
            </AdminActionForm>
          </Card>
        ))}
      </div>
    </div>
  );
}
