import { saveCategoryAction } from "@/app/admin/(protected)/actions";
import { AdminActionForm } from "@/components/admin/admin-action-form";
import { Card, Input } from "@/components/ui";
import { prisma } from "@/lib/db";

export default async function CategoriesPage() {
  const categories = await prisma.accessoryCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Categories</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Create and reorder accessory categories.
        </p>
      </div>

      <Card>
        <h2 className="text-lg font-semibold">Add category</h2>
        <AdminActionForm action={saveCategoryAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Input label="Name" name="name" required />
          <Input label="Slug" name="slug" required placeholder="seat-covers" />
          <Input label="Image URL" name="image" className="sm:col-span-2" />
          <Input label="Sort order" name="sortOrder" type="number" defaultValue={0} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isActive" defaultChecked />
            Active
          </label>
        </AdminActionForm>
      </Card>

      <div className="space-y-4">
        {categories.map((category) => (
          <Card key={category.id}>
            <p className="font-semibold">
              {category.name}{" "}
              <span className="text-sm font-normal text-[var(--color-ink-muted)]">
                ({category._count.products} products)
              </span>
            </p>
            <AdminActionForm
              action={saveCategoryAction}
              className="mt-4 grid gap-3 sm:grid-cols-2"
              submitLabel="Update category"
            >
              <input type="hidden" name="id" value={category.id} />
              <Input label="Name" name="name" defaultValue={category.name} required />
              <Input label="Slug" name="slug" defaultValue={category.slug} required />
              <Input
                label="Image URL"
                name="image"
                defaultValue={category.image ?? ""}
                className="sm:col-span-2"
              />
              <Input
                label="Sort order"
                name="sortOrder"
                type="number"
                defaultValue={category.sortOrder}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={category.isActive}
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
