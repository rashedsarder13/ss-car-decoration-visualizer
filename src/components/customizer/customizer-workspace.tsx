"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { PublicProduct } from "@/lib/catalog/products";
import type { ShopInfo } from "@/lib/shop/settings";
import type { PublicVehicleCategory } from "@/lib/vehicles/public";
import type { ViewMode } from "@/components/three/vehicle-scene";
import { PAINT_SWATCHES } from "@/components/three/vehicle-scene";
import type { ResolvedSceneMapping } from "@/lib/mappings/resolve";
import {
  formatMoney,
  hasNonFixedPrices,
  sumEstimatedTotal,
} from "@/lib/pricing/estimate";
import { AccessoryCatalog } from "@/components/customizer/accessory-catalog";
import { ReviewSummary } from "@/components/customizer/review-summary";
import { Button } from "@/components/ui";

const VehicleScene = dynamic(
  () =>
    import("@/components/three/vehicle-scene").then((mod) => mod.VehicleScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[360px] items-center justify-center rounded-2xl border border-white/10 bg-[#05070c] text-sm text-[var(--color-ink-muted)]">
        Igniting 3D showroom…
      </div>
    ),
  },
);

const VEHICLE_KEY = "cav.selectedVehicleSlug";
const SELECTION_KEY = "cav.selectedProductIds";
const NOTES_KEY = "cav.configurationNotes";
const PAINT_KEY = "cav.paintColor";
const EMPTY_PRODUCT_IDS: string[] = [];

let cachedProductIdsRaw: string | null | undefined;
let cachedProductIds: string[] = EMPTY_PRODUCT_IDS;

type Step = "vehicle" | "accessories" | "review";

const vehicleThumbnails: Record<string, string> = {
  sedan: "/images/vehicles/sedan.jpg",
  suv: "/images/vehicles/suv.jpg",
  "mpv-microbus": "/images/vehicles/mpv.jpg",
  "large-suv": "/images/vehicles/large-suv.jpg",
  pickup: "/images/vehicles/pickup.jpg",
};

function subscribeStorage(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function readStoredSlug(vehicles: PublicVehicleCategory[]): string | null {
  const stored = window.sessionStorage.getItem(VEHICLE_KEY);
  if (stored && vehicles.some((vehicle) => vehicle.slug === stored)) {
    return stored;
  }
  return null;
}

function readStoredProductIds(): string[] {
  try {
    const raw = window.sessionStorage.getItem(SELECTION_KEY);
    if (raw === cachedProductIdsRaw) {
      return cachedProductIds;
    }

    cachedProductIdsRaw = raw;
    if (!raw) {
      cachedProductIds = EMPTY_PRODUCT_IDS;
      return cachedProductIds;
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      cachedProductIds = EMPTY_PRODUCT_IDS;
      return cachedProductIds;
    }

    const next = parsed.filter((item): item is string => typeof item === "string");
    cachedProductIds =
      next.length === 0
        ? EMPTY_PRODUCT_IDS
        : cachedProductIds.length === next.length &&
            cachedProductIds.every((id, index) => id === next[index])
          ? cachedProductIds
          : next;
    return cachedProductIds;
  } catch {
    cachedProductIdsRaw = undefined;
    cachedProductIds = EMPTY_PRODUCT_IDS;
    return cachedProductIds;
  }
}

function readStoredNotes(): string {
  return window.sessionStorage.getItem(NOTES_KEY) ?? "";
}

function readStoredPaint(): string {
  return window.sessionStorage.getItem(PAINT_KEY) ?? PAINT_SWATCHES[0].hex;
}

function isInteriorCategory(slug: string) {
  return (
    slug.includes("seat") ||
    slug.includes("floor") ||
    slug.includes("steering") ||
    slug.includes("dashboard") ||
    slug.includes("interior")
  );
}

function stepCopy(step: Step) {
  if (step === "vehicle") {
    return {
      eyebrow: "Stage 01",
      title: "Choose your canvas",
      description:
        "Select a real 3D vehicle category. Models are representative — your exact trim is confirmed at install.",
    };
  }
  if (step === "accessories") {
    return {
      eyebrow: "Stage 02",
      title: "Dial in the look",
      description:
        "Paint the body, orbit the showroom, and layer accessories. The preview updates live.",
    };
  }
  return {
    eyebrow: "Stage 03",
    title: "Lock the configuration",
    description:
      "Review your build, download a PDF summary, then reserve installation.",
  };
}

export function CustomizerWorkspace({
  vehicles,
  shop,
}: {
  vehicles: PublicVehicleCategory[];
  shop: ShopInfo;
}) {
  const persistedSlug = useSyncExternalStore(
    subscribeStorage,
    () => readStoredSlug(vehicles),
    () => null,
  );
  const persistedProductIds = useSyncExternalStore(
    subscribeStorage,
    readStoredProductIds,
    () => EMPTY_PRODUCT_IDS,
  );
  const persistedNotes = useSyncExternalStore(
    subscribeStorage,
    readStoredNotes,
    () => "",
  );
  const persistedPaint = useSyncExternalStore(
    subscribeStorage,
    readStoredPaint,
    () => PAINT_SWATCHES[0].hex,
  );

  const [draftSlug, setDraftSlug] = useState<string | null | undefined>(
    undefined,
  );
  const [draftProductIds, setDraftProductIds] = useState<
    string[] | undefined
  >(undefined);
  const [draftNotes, setDraftNotes] = useState<string | undefined>(undefined);
  const [draftPaint, setDraftPaint] = useState<string | undefined>(undefined);
  const [stepOverride, setStepOverride] = useState<Step | undefined>(undefined);
  const [viewMode, setViewMode] = useState<ViewMode>("exterior");
  const [autoRotate, setAutoRotate] = useState(true);
  const [catalog, setCatalog] = useState<{
    vehicleSlug: string;
    products: PublicProduct[];
    error: string | null;
  } | null>(null);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(
    null,
  );

  const selectedSlug = draftSlug !== undefined ? draftSlug : persistedSlug;
  const selectedIds =
    draftProductIds !== undefined ? draftProductIds : persistedProductIds;
  const notes = draftNotes !== undefined ? draftNotes : persistedNotes;
  const paintColor = draftPaint !== undefined ? draftPaint : persistedPaint;

  const selectedVehicle = useMemo(
    () => vehicles.find((vehicle) => vehicle.slug === selectedSlug) ?? null,
    [selectedSlug, vehicles],
  );

  const step: Step =
    stepOverride ?? (selectedVehicle ? "accessories" : "vehicle");
  const copy = stepCopy(step);

  const catalogProducts = useMemo(() => {
    if (!selectedVehicle || !catalog) return [];
    if (catalog.vehicleSlug !== selectedVehicle.slug) return [];
    return catalog.products;
  }, [catalog, selectedVehicle]);

  const productsLoading = Boolean(
    selectedVehicle &&
      (!catalog || catalog.vehicleSlug !== selectedVehicle.slug),
  );

  const productsError =
    selectedVehicle &&
    catalog &&
    catalog.vehicleSlug === selectedVehicle.slug
      ? catalog.error
      : null;

  const effectiveViewMode: ViewMode =
    selectedVehicle &&
    !selectedVehicle.supportsInterior &&
    viewMode === "interior"
      ? "exterior"
      : viewMode;

  useEffect(() => {
    if (!selectedVehicle) {
      window.sessionStorage.removeItem(VEHICLE_KEY);
      return;
    }
    window.sessionStorage.setItem(VEHICLE_KEY, selectedVehicle.slug);
  }, [selectedVehicle]);

  useEffect(() => {
    window.sessionStorage.setItem(SELECTION_KEY, JSON.stringify(selectedIds));
  }, [selectedIds]);

  useEffect(() => {
    window.sessionStorage.setItem(NOTES_KEY, notes);
  }, [notes]);

  useEffect(() => {
    window.sessionStorage.setItem(PAINT_KEY, paintColor);
  }, [paintColor]);

  useEffect(() => {
    if (!selectedVehicle) return;

    const controller = new AbortController();
    const vehicleSlug = selectedVehicle.slug;

    void fetch(`/api/products?vehicle=${encodeURIComponent(vehicleSlug)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Could not load products for this vehicle.");
        }
        const data = (await response.json()) as { products: PublicProduct[] };
        if (controller.signal.aborted) return;
        setCatalog({
          vehicleSlug,
          products: data.products,
          error: null,
        });
        setActiveCategorySlug(data.products[0]?.categorySlug ?? null);
        setDraftProductIds((current) => {
          const baseline = current ?? persistedProductIds;
          return baseline.filter((id) =>
            data.products.some((product) => product.id === id),
          );
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setCatalog({
          vehicleSlug,
          products: [],
          error:
            error instanceof Error
              ? error.message
              : "Failed to load products.",
        });
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVehicle]);

  const selectedProducts = useMemo(
    () => catalogProducts.filter((product) => selectedIds.includes(product.id)),
    [catalogProducts, selectedIds],
  );

  const activeMappings = useMemo<ResolvedSceneMapping[]>(
    () => selectedProducts.flatMap((product) => product.mappings),
    [selectedProducts],
  );

  const estimatedTotal = sumEstimatedTotal(selectedProducts);
  const showEstimateDisclaimer = hasNonFixedPrices(selectedProducts);
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  function handleSelectVehicle(slug: string) {
    setDraftSlug(slug);
    setViewMode("exterior");
    setStepOverride("accessories");
    setDraftProductIds([]);
  }

  function handleReset() {
    setDraftSlug(null);
    setStepOverride("vehicle");
    setViewMode("exterior");
    setDraftProductIds([]);
    setDraftNotes("");
    setDraftPaint(PAINT_SWATCHES[0].hex);
    setCatalog(null);
    setActiveCategorySlug(null);
    window.sessionStorage.removeItem(VEHICLE_KEY);
    window.sessionStorage.removeItem(SELECTION_KEY);
    window.sessionStorage.removeItem(NOTES_KEY);
    window.sessionStorage.removeItem(PAINT_KEY);
  }

  function handleToggleProduct(product: PublicProduct) {
    setDraftProductIds((current) => {
      const baseline = current ?? selectedIds;
      const exists = baseline.includes(product.id);
      if (exists) {
        return baseline.filter((id) => id !== product.id);
      }
      const withoutCategory = baseline.filter((id) => {
        const existing = catalogProducts.find((item) => item.id === id);
        return existing?.categorySlug !== product.categorySlug;
      });
      return [...withoutCategory, product.id];
    });

    if (
      isInteriorCategory(product.categorySlug) &&
      selectedVehicle?.supportsInterior
    ) {
      setViewMode("interior");
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-accent)]">
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-3 max-w-2xl text-[var(--color-ink-muted)]">
            {copy.description}
          </p>
        </div>

        {step === "vehicle" || !selectedVehicle ? (
          <VehiclePicker vehicles={vehicles} onSelect={handleSelectVehicle} />
        ) : null}

        {step === "accessories" && selectedVehicle ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setViewMode("exterior")}
                aria-pressed={effectiveViewMode === "exterior"}
                className={
                  effectiveViewMode === "exterior"
                    ? "ring-2 ring-[var(--color-accent)]"
                    : ""
                }
              >
                Exterior
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={!selectedVehicle.supportsInterior}
                onClick={() => setViewMode("interior")}
                aria-pressed={effectiveViewMode === "interior"}
                className={
                  effectiveViewMode === "interior"
                    ? "ring-2 ring-[var(--color-accent)]"
                    : ""
                }
              >
                Interior
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setAutoRotate((value) => !value)}
                aria-pressed={autoRotate}
              >
                {autoRotate ? "Spin on" : "Spin off"}
              </Button>
              <p className="text-sm text-[var(--color-ink-muted)]">
                Drag to orbit · scroll to zoom
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-white">Paint finish</p>
              <div className="flex flex-wrap gap-2">
                {PAINT_SWATCHES.map((swatch) => {
                  const active = paintColor === swatch.hex;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      title={swatch.label}
                      aria-label={swatch.label}
                      aria-pressed={active}
                      onClick={() => setDraftPaint(swatch.hex)}
                      className={`h-9 w-9 rounded-full border-2 transition ${
                        active
                          ? "scale-110 border-white shadow-[0_0_0_3px_rgba(25,230,176,0.45)]"
                          : "border-white/20 hover:scale-105"
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="h-[min(58vh,560px)]">
              <VehicleScene
                vehicle={selectedVehicle}
                viewMode={effectiveViewMode}
                mappings={activeMappings}
                paintColor={paintColor}
                autoRotate={autoRotate}
              />
            </div>

            {productsLoading ? (
              <p className="text-sm text-[var(--color-ink-muted)]">
                Loading compatible accessories…
              </p>
            ) : null}
            {productsError ? (
              <p className="text-sm text-[var(--color-signal)]">{productsError}</p>
            ) : null}

            <AccessoryCatalog
              products={catalogProducts}
              selectedProductIds={selectedIdSet}
              activeCategorySlug={activeCategorySlug}
              onCategoryChange={setActiveCategorySlug}
              onToggleProduct={handleToggleProduct}
            />
          </div>
        ) : null}

        {step === "review" && selectedVehicle ? (
          <ReviewSummary
            shop={shop}
            vehicleName={selectedVehicle.name}
            vehicleSlug={selectedVehicle.slug}
            products={selectedProducts}
            notes={notes}
            onNotesChange={(value) => setDraftNotes(value)}
            onBack={() => setStepOverride("accessories")}
          />
        ) : null}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <div className="glass-panel rounded-2xl p-5">
          <h2 className="text-lg font-bold text-white">Your build</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-[var(--color-ink-muted)]">Vehicle</dt>
              <dd className="mt-1 font-medium text-white">
                {selectedVehicle ? selectedVehicle.name : "Not selected yet"}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-muted)]">Paint</dt>
              <dd className="mt-2 flex items-center gap-2">
                <span
                  className="h-5 w-5 rounded-full border border-white/30"
                  style={{ backgroundColor: paintColor }}
                />
                <span className="font-medium text-white">
                  {PAINT_SWATCHES.find((item) => item.hex === paintColor)
                    ?.label ?? "Custom"}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-muted)]">Accessories</dt>
              <dd className="mt-1">
                {selectedProducts.length === 0 ? (
                  <span className="font-medium text-white">None selected</span>
                ) : (
                  <ul className="mt-1 space-y-1">
                    {selectedProducts.map((product) => (
                      <li
                        key={product.id}
                        className="flex items-start justify-between gap-2"
                      >
                        <span className="font-medium text-white">
                          {product.name}
                        </span>
                        {step !== "review" ? (
                          <button
                            type="button"
                            className="text-xs text-[var(--color-ink-muted)] hover:text-[var(--color-signal)]"
                            onClick={() => handleToggleProduct(product)}
                          >
                            Remove
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-muted)]">Estimated total</dt>
              <dd className="mt-1 text-lg font-bold text-[var(--color-accent)]">
                {selectedProducts.length > 0
                  ? formatMoney(estimatedTotal)
                  : "—"}
              </dd>
              {showEstimateDisclaimer ? (
                <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                  Prices are estimates. Final price is confirmed by the shop.
                </p>
              ) : null}
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-2">
            {step === "vehicle" ? (
              <Button
                type="button"
                disabled={!selectedVehicle}
                onClick={() => setStepOverride("accessories")}
              >
                Continue to accessories
              </Button>
            ) : null}
            {step === "accessories" ? (
              <Button
                type="button"
                disabled={!selectedVehicle}
                onClick={() => setStepOverride("review")}
              >
                Continue to review
              </Button>
            ) : null}
            {step === "review" ? (
              <Link
                href="/booking"
                className="magnetic-btn inline-flex items-center justify-center rounded-xl bg-[var(--color-accent)] px-4 py-2.5 text-sm font-bold text-[#04110c]"
              >
                Book Installation
              </Link>
            ) : null}
            {step === "accessories" ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setStepOverride("vehicle")}
              >
                Back to vehicle
              </Button>
            ) : null}
            {step === "review" ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setStepOverride("accessories")}
              >
                Back to accessories
              </Button>
            ) : null}
            <Button type="button" variant="secondary" onClick={handleReset}>
              Reset
            </Button>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--color-ink-muted)] hover:text-white"
            >
              Home
            </Link>
          </div>
        </div>

        {selectedVehicle && step === "accessories" ? (
          <div className="glass-panel rounded-2xl p-4">
            <p className="text-sm font-semibold text-white">Swap vehicle</p>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              Changing vehicle clears accessory selections.
            </p>
            <div className="mt-3 grid gap-2">
              {vehicles.map((vehicle) => (
                <button
                  key={vehicle.id}
                  type="button"
                  onClick={() => handleSelectVehicle(vehicle.slug)}
                  className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                    vehicle.slug === selectedVehicle.slug
                      ? "border-[var(--color-accent)] bg-[var(--color-accent)]/15 font-semibold text-white"
                      : "border-white/10 text-white/80 hover:border-[var(--color-accent)]/50"
                  }`}
                >
                  {vehicle.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}

function VehiclePicker({
  vehicles,
  onSelect,
}: {
  vehicles: PublicVehicleCategory[];
  onSelect: (slug: string) => void;
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {vehicles.map((vehicle, index) => {
        const thumb = vehicleThumbnails[vehicle.slug];
        return (
          <li key={vehicle.id}>
            <button
              type="button"
              onClick={() => onSelect(vehicle.slug)}
              className="interactive-card animate-rise group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0c1220] text-left"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div className="relative h-40 w-full overflow-hidden">
                {thumb ? (
                  <Image
                    src={thumb}
                    alt=""
                    fill
                    className="object-cover transition duration-700 group-hover:scale-110"
                    sizes="(max-width: 640px) 100vw, 40vw"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-[var(--color-accent)]/30 to-[var(--color-signal)]/20" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#05070c] via-transparent to-transparent" />
              </div>
              <div className="relative px-4 pb-5 pt-3">
                <span className="text-xl font-bold tracking-tight text-white group-hover:text-[var(--color-accent)]">
                  {vehicle.name}
                </span>
                <span className="mt-2 block text-sm text-[var(--color-ink-muted)]">
                  {vehicle.supportsInterior
                    ? "Exterior + interior 3D"
                    : "Exterior 3D preview"}
                </span>
                <span className="mt-4 inline-flex text-sm font-semibold text-[var(--color-accent)]">
                  Load model →
                </span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
