import { describe, expect, it } from "vitest";
import {
  formatMoney,
  hasNonFixedPrices,
  priceLabel,
  sumEstimatedTotal,
} from "@/lib/pricing/estimate";

describe("pricing helpers", () => {
  it("sums selected item prices", () => {
    expect(
      sumEstimatedTotal([
        { id: "1", name: "A", price: 1000, priceType: "fixed" },
        { id: "2", name: "B", price: 2500, priceType: "estimate" },
      ]),
    ).toBe(3500);
  });

  it("formats labels by price type", () => {
    expect(
      priceLabel({ id: "1", name: "A", price: 1500, priceType: "fixed" }),
    ).toContain("1,500");
    expect(
      priceLabel({ id: "1", name: "A", price: 1500, priceType: "estimate" }),
    ).toMatch(/^Est\./);
    expect(
      priceLabel({
        id: "1",
        name: "A",
        price: 1500,
        priceType: "starting_from",
      }),
    ).toMatch(/^From /);
  });

  it("flags non-fixed prices and formats money", () => {
    expect(
      hasNonFixedPrices([
        { id: "1", name: "A", price: 1, priceType: "estimate" },
      ]),
    ).toBe(true);
    expect(formatMoney(8500)).toMatch(/8,500/);
  });
});
