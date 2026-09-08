"use client";

import Link from "next/link";
import { useState } from "react";
import type { PublicProduct } from "@/lib/catalog/products";
import type { ShopInfo } from "@/lib/shop/settings";
import {
  FITMENT_DISCLAIMER,
  buildConfigurationSummary,
  groupSummaryItemsByCategory,
} from "@/lib/pdf/configuration-summary";
import { downloadConfigurationPdf } from "@/lib/pdf/download-configuration-pdf";
import { formatMoney, hasNonFixedPrices, priceLabel } from "@/lib/pricing/estimate";
import { Button } from "@/components/ui";

export function ReviewSummary({
  shop,
  vehicleName,
  vehicleSlug,
  products,
  notes,
  onNotesChange,
  onBack,
}: {
  shop: ShopInfo;
  vehicleName: string;
  vehicleSlug: string;
  products: PublicProduct[];
  notes: string;
  onNotesChange: (value: string) => void;
  onBack: () => void;
}) {
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const groups = groupSummaryItemsByCategory(
    products.map((product) => ({
      id: product.id,
      name: product.name,
      categoryName: product.categoryName,
      categorySlug: product.categorySlug,
      price: product.price,
      priceType: product.priceType,
      priceDisplay: priceLabel(product),
    })),
  );

  const estimatedTotal = products.reduce((sum, product) => sum + product.price, 0);
  const showEstimateDisclaimer = hasNonFixedPrices(products);

  async function handleDownloadPdf() {
    setPdfBusy(true);
    setPdfError(null);
    try {
      const summary = buildConfigurationSummary({
        shop,
        vehicleName,
        vehicleSlug,
        products,
        notes,
      });
      await downloadConfigurationPdf(summary);
    } catch (error) {
      setPdfError(
        error instanceof Error
          ? error.message
          : "Could not generate the PDF. Please try again.",
      );
    } finally {
      setPdfBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-bold tracking-tight text-white">
          Setup overview
        </h2>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-[var(--color-ink-muted)]">Vehicle</dt>
            <dd className="mt-1 text-base font-semibold text-white">
              {vehicleName}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--color-ink-muted)]">
              Estimated total
            </dt>
            <dd className="mt-1 text-base font-bold text-[var(--color-accent)]">
              {products.length > 0 ? formatMoney(estimatedTotal) : "—"}
            </dd>
            {showEstimateDisclaimer ? (
              <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                Final price is confirmed by the shop.
              </p>
            ) : null}
          </div>
        </dl>

        <div className="mt-6">
          <h3 className="text-sm font-medium text-[var(--color-ink-muted)]">
            Selected accessories
          </h3>
          {groups.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              No accessories selected yet. Go back and add products, or continue
              to book a consultation visit.
            </p>
          ) : (
            <div className="mt-3 space-y-4">
              {groups.map((group) => (
                <div key={group.categoryName}>
                  <p className="text-sm font-semibold text-[var(--color-accent)]">
                    {group.categoryName}
                  </p>
                  <ul className="mt-2 divide-y divide-white/10 border-t border-white/10">
                    {group.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-3 py-2 text-sm"
                      >
                        <span className="font-medium text-white">{item.name}</span>
                        <span className="shrink-0 text-[var(--color-ink-muted)]">
                          {item.priceDisplay}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        <label className="mt-6 block text-sm">
          <span className="font-medium text-white">
            Notes for the shop (optional)
          </span>
          <textarea
            value={notes}
            onChange={(event) => onNotesChange(event.target.value)}
            rows={3}
            placeholder="Car make/model, preferred materials, or install notes…"
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0c1220] px-3 py-2.5 text-white outline-none ring-[var(--color-accent)] transition placeholder:text-white/35 focus:ring-2"
          />
        </label>
      </div>

      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-bold tracking-tight text-white">
          Shop details
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-[var(--color-ink-muted)]">Shop</dt>
            <dd className="mt-1 font-medium text-white">{shop.shopName}</dd>
          </div>
          <div>
            <dt className="text-[var(--color-ink-muted)]">Address</dt>
            <dd className="mt-1 text-[var(--color-ink-muted)]">{shop.address}</dd>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <div>
              <dt className="text-[var(--color-ink-muted)]">Phone</dt>
              <dd className="mt-1">
                <a
                  href={`tel:${shop.phone}`}
                  className="text-[var(--color-accent)] hover:underline"
                >
                  {shop.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-muted)]">Hours</dt>
              <dd className="mt-1 text-[var(--color-ink-muted)]">
                {shop.openingHours}
              </dd>
            </div>
          </div>
          <div>
            <a
              href={shop.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-accent)] hover:underline"
            >
              Open map
            </a>
          </div>
        </dl>
      </div>

      <p className="text-sm text-[var(--color-ink-muted)]">{FITMENT_DISCLAIMER}</p>

      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={() => void handleDownloadPdf()} disabled={pdfBusy}>
          {pdfBusy ? "Preparing PDF…" : "Download PDF summary"}
        </Button>
        <Link
          href="/booking"
          className="magnetic-btn inline-flex items-center justify-center rounded-xl bg-[var(--color-accent)] px-4 py-2.5 text-sm font-bold text-[#04110c]"
        >
          Book Installation
        </Link>
        <Button type="button" variant="secondary" onClick={onBack}>
          Back to accessories
        </Button>
      </div>
      {pdfError ? (
        <p className="text-sm text-[var(--color-signal)]">{pdfError}</p>
      ) : null}
    </div>
  );
}
