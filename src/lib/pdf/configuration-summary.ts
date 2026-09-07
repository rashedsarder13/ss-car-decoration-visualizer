import type { PublicProduct } from "@/lib/catalog/products";
import type { ShopInfo } from "@/lib/shop/settings";
import {
  formatMoney,
  hasNonFixedPrices,
  priceLabel,
  sumEstimatedTotal,
} from "@/lib/pricing/estimate";

export type ConfigurationSummaryItem = {
  id: string;
  name: string;
  categoryName: string;
  categorySlug: string;
  price: number;
  priceType: PublicProduct["priceType"];
  priceDisplay: string;
};

export type ConfigurationSummary = {
  shop: ShopInfo;
  vehicleName: string;
  vehicleSlug: string;
  items: ConfigurationSummaryItem[];
  estimatedTotal: number;
  estimatedTotalDisplay: string;
  hasEstimateDisclaimer: boolean;
  notes: string;
  generatedAt: string;
  appointment?: {
    dateLabel?: string;
    timeLabel?: string;
  };
};

export const FITMENT_DISCLAIMER =
  "This is a representative visual preview. Final fitment and price are confirmed by our shop.";

export function buildConfigurationSummary(input: {
  shop: ShopInfo;
  vehicleName: string;
  vehicleSlug: string;
  products: PublicProduct[];
  notes?: string;
  appointment?: ConfigurationSummary["appointment"];
}): ConfigurationSummary {
  const items = input.products.map((product) => ({
    id: product.id,
    name: product.name,
    categoryName: product.categoryName,
    categorySlug: product.categorySlug,
    price: product.price,
    priceType: product.priceType,
    priceDisplay: priceLabel(product),
  }));

  const estimatedTotal = sumEstimatedTotal(input.products);

  return {
    shop: input.shop,
    vehicleName: input.vehicleName,
    vehicleSlug: input.vehicleSlug,
    items,
    estimatedTotal,
    estimatedTotalDisplay: formatMoney(estimatedTotal),
    hasEstimateDisclaimer: hasNonFixedPrices(input.products),
    notes: input.notes?.trim() ?? "",
    generatedAt: new Date().toISOString(),
    appointment: input.appointment,
  };
}

export function groupSummaryItemsByCategory(
  items: ConfigurationSummaryItem[],
): Array<{ categoryName: string; items: ConfigurationSummaryItem[] }> {
  const groups = new Map<string, ConfigurationSummaryItem[]>();
  for (const item of items) {
    const existing = groups.get(item.categoryName);
    if (existing) {
      existing.push(item);
    } else {
      groups.set(item.categoryName, [item]);
    }
  }
  return Array.from(groups.entries()).map(([categoryName, groupItems]) => ({
    categoryName,
    items: groupItems,
  }));
}
