export type PriceTypeValue = "fixed" | "starting_from" | "estimate";

export type PricedItem = {
  id: string;
  name: string;
  price: number;
  priceType: PriceTypeValue;
};

export function toNumberPrice(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (
    value &&
    typeof value === "object" &&
    "toNumber" in value &&
    typeof (value as { toNumber: () => number }).toNumber === "function"
  ) {
    return (value as { toNumber: () => number }).toNumber();
  }
  return 0;
}

export function sumEstimatedTotal(items: PricedItem[]): number {
  return items.reduce((total, item) => total + item.price, 0);
}

export function formatMoney(amount: number, currency = "BDT"): string {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `৳${Math.round(amount).toLocaleString("en-BD")}`;
  }
}

export function priceLabel(item: PricedItem, currency = "BDT"): string {
  const money = formatMoney(item.price, currency);
  if (item.priceType === "starting_from") return `From ${money}`;
  if (item.priceType === "estimate") return `Est. ${money}`;
  return money;
}

export function hasNonFixedPrices(items: PricedItem[]): boolean {
  return items.some((item) => item.priceType !== "fixed");
}
