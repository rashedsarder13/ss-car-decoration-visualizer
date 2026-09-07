"use client";

import Image from "next/image";
import { useMemo } from "react";
import type { PublicProduct } from "@/lib/catalog/products";
import { priceLabel } from "@/lib/pricing/estimate";

export function AccessoryCatalog({
  products,
  selectedProductIds,
  activeCategorySlug,
  onCategoryChange,
  onToggleProduct,
}: {
  products: PublicProduct[];
  selectedProductIds: Set<string>;
  activeCategorySlug: string | null;
  onCategoryChange: (slug: string) => void;
  onToggleProduct: (product: PublicProduct) => void;
}) {
  const categories = useMemo(() => {
    const map = new Map<
      string,
      { slug: string; name: string; count: number }
    >();
    for (const product of products) {
      const existing = map.get(product.categorySlug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(product.categorySlug, {
          slug: product.categorySlug,
          name: product.categoryName,
          count: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [products]);

  const effectiveCategory =
    activeCategorySlug &&
    categories.some((category) => category.slug === activeCategorySlug)
      ? activeCategorySlug
      : (categories[0]?.slug ?? null);

  const visibleProducts = effectiveCategory
    ? products.filter((product) => product.categorySlug === effectiveCategory)
    : products;

  if (products.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[var(--color-border)] bg-white/70 px-4 py-8 text-sm text-[var(--color-ink-muted)]">
        No compatible accessories are listed for this vehicle yet. Add products
        in admin or seed the catalog.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Accessory categories"
      >
        {categories.map((category) => {
          const selected = category.slug === effectiveCategory;
          return (
            <button
              key={category.slug}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onCategoryChange(category.slug)}
              className={`rounded-md border px-3 py-2 text-sm transition ${
                selected
                  ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
                  : "border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:border-[var(--color-accent)]"
              }`}
            >
              {category.name}
              <span
                className={
                  selected ? "text-white/80" : "text-[var(--color-ink-muted)]"
                }
              >
                {" "}
                ({category.count})
              </span>
            </button>
          );
        })}
      </div>

      <ul className="grid gap-3 sm:grid-cols-2" role="list">
        {visibleProducts.map((product) => {
          const selected = selectedProductIds.has(product.id);
          const image = product.images[0];
          return (
            <li key={product.id}>
              <button
                type="button"
                onClick={() => onToggleProduct(product)}
                aria-pressed={selected}
                className={`flex h-full w-full gap-3 rounded-lg border p-3 text-left transition ${
                  selected
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 ring-2 ring-[var(--color-accent)]"
                    : "border-[var(--color-border)] bg-white/80 hover:border-[var(--color-accent)]"
                }`}
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-[var(--color-surface-muted)]">
                  {image ? (
                    <Image
                      src={image}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="80px"
                      unoptimized={image.endsWith(".svg")}
                    />
                  ) : (
                    <div
                      className="h-full w-full"
                      style={{
                        background:
                          product.mappings[0]?.previewColor ?? "#4b6a88",
                      }}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium tracking-tight">{product.name}</p>
                  <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                    {priceLabel(product)}
                  </p>
                  {product.description ? (
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--color-ink-muted)]">
                      {product.description}
                    </p>
                  ) : null}
                  <p
                    className={`mt-2 text-xs font-medium ${
                      selected
                        ? "text-[var(--color-accent)]"
                        : "text-[var(--color-ink-muted)]"
                    }`}
                  >
                    {selected ? "Selected · click to remove" : "Add to setup"}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
