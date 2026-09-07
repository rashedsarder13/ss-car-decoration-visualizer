import { saveProductAction } from "@/app/admin/(protected)/actions";
import { AdminActionForm } from "@/components/admin/admin-action-form";
import { Card, Input } from "@/components/ui";
import { formatMoney } from "@/lib/pricing/estimate";
import { prisma } from "@/lib/db";

export default async function ProductsPage() {
  const [products, categories, vehicles] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        category: { select: { name: true } },
        vehicleCategories: { select: { slug: true } },
      },
    }),
    prisma.accessoryCategory.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.vehicleCategory.findMany({
      orderBy: { sortOrder: "asc" },
      select: { slug: true, name: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Products</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Create and edit catalog products, pricing, images, and mapping JSON.
        </p>
      </div>

      <Card>
        <h2 className="text-lg font-semibold">Add product</h2>
        <AdminActionForm action={saveProductAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Input label="Name" name="name" required />
          <Input label="Slug" name="slug" required />
          <label className="text-sm">
            <span className="font-medium">Category</span>
            <select
              name="categoryId"
              required
              className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2"
              defaultValue={categories[0]?.id}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="font-medium">Price type</span>
            <select
              name="priceType"
              className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2"
              defaultValue="estimate"
            >
              <option value="estimate">estimate</option>
              <option value="starting_from">starting_from</option>
              <option value="fixed">fixed</option>
            </select>
          </label>
          <Input label="Price" name="price" type="number" step="1" required defaultValue={0} />
          <Input label="Sort order" name="sortOrder" type="number" defaultValue={0} />
          <label className="text-sm sm:col-span-2">
            <span className="font-medium">Description</span>
            <textarea
              name="description"
              rows={2}
              className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2"
            />
          </label>
          <Input
            label="Image URLs (comma or newline separated)"
            name="images"
            className="sm:col-span-2"
          />
          <Input
            label={`Compatible vehicles (slugs: ${vehicles.map((v) => v.slug).join(", ")})`}
            name="vehicleSlugs"
            className="sm:col-span-2"
            placeholder="sedan, suv"
          />
          <label className="text-sm sm:col-span-2">
            <span className="font-medium">Mapping config JSON</span>
            <textarea
              name="mappingConfig"
              rows={5}
              className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2 font-mono text-xs"
              defaultValue={JSON.stringify(
                {
                  type: "mesh",
                  targetAnchor: "driverSeat",
                  asset: "/models/accessories/example.glb",
                },
                null,
                2,
              )}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isActive" defaultChecked />
            Active
          </label>
        </AdminActionForm>
      </Card>

      <div className="space-y-4">
        {products.map((product) => (
          <Card key={product.id}>
            <p className="font-semibold">
              {product.name}{" "}
              <span className="text-sm font-normal text-[var(--color-ink-muted)]">
                {formatMoney(Number(product.price))} · {product.category.name}
              </span>
            </p>
            <AdminActionForm
              action={saveProductAction}
              className="mt-4 grid gap-3 sm:grid-cols-2"
              submitLabel="Update product"
            >
              <input type="hidden" name="id" value={product.id} />
              <Input label="Name" name="name" defaultValue={product.name} required />
              <Input label="Slug" name="slug" defaultValue={product.slug} required />
              <label className="text-sm">
                <span className="font-medium">Category</span>
                <select
                  name="categoryId"
                  className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2"
                  defaultValue={product.categoryId}
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm">
                <span className="font-medium">Price type</span>
                <select
                  name="priceType"
                  className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2"
                  defaultValue={product.priceType}
                >
                  <option value="estimate">estimate</option>
                  <option value="starting_from">starting_from</option>
                  <option value="fixed">fixed</option>
                </select>
              </label>
              <Input
                label="Price"
                name="price"
                type="number"
                step="1"
                defaultValue={Number(product.price)}
                required
              />
              <Input
                label="Sort order"
                name="sortOrder"
                type="number"
                defaultValue={product.sortOrder}
              />
              <label className="text-sm sm:col-span-2">
                <span className="font-medium">Description</span>
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={product.description ?? ""}
                  className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2"
                />
              </label>
              <Input
                label="Image URLs"
                name="images"
                defaultValue={product.images.join("\n")}
                className="sm:col-span-2"
              />
              <Input
                label="Compatible vehicle slugs"
                name="vehicleSlugs"
                defaultValue={product.vehicleCategories
                  .map((vehicle) => vehicle.slug)
                  .join(", ")}
                className="sm:col-span-2"
              />
              <label className="text-sm sm:col-span-2">
                <span className="font-medium">Mapping config JSON</span>
                <textarea
                  name="mappingConfig"
                  rows={5}
                  className="mt-1.5 w-full rounded-md border border-[var(--color-border)] px-3 py-2 font-mono text-xs"
                  defaultValue={
                    product.mappingConfig
                      ? JSON.stringify(product.mappingConfig, null, 2)
                      : ""
                  }
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={product.isActive}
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
