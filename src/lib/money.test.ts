import { describe, expect, it } from "vitest";
import { formatMoney, invoiceTotals, roundMoney, toUSD } from "./money";

describe("invoiceTotals", () => {
  it("adds line items and tax", () => {
    const totals = invoiceTotals(
      [
        { description: "Workshop", quantity: 1, unitPrice: 1450 },
        { description: "Consulting (per hour)", quantity: 6, unitPrice: 120 },
      ],
      0.19,
      "EUR",
    );
    expect(totals).toEqual({ subtotal: 2170, tax: 412.3, total: 2582.3 });
  });

  it("rounds to cents", () => {
    const totals = invoiceTotals([{ description: "Support hours", quantity: 3, unitPrice: 33.333 }], 0, "USD");
    expect(totals.total).toBe(100);
  });

  it("preserves fils in KWD subtotals and totals", () => {
    const totals = invoiceTotals([
      { description: "Freight", quantity: 15, unitPrice: 84.125 },
      { description: "Other services", quantity: 1, unitPrice: 101.5 },
    ], 0, "KWD");
    expect(totals).toEqual({ subtotal: 1363.375, tax: 0, total: 1363.375 });
    expect(formatMoney(totals.total, "KWD")).toBe("KWD 1,363.375");
  });

  it("rounds KWD tax to fils", () => {
    expect(invoiceTotals([{ description: "Service", quantity: 1, unitPrice: 10.005 }], 0.05, "KWD"))
      .toEqual({ subtotal: 10.005, tax: 0.5, total: 10.505 });
  });
});

describe("roundMoney", () => {
  it.each(["USD", "EUR", "GBP"] as const)("rounds %s to cents", (currency) => {
    expect(roundMoney(12.3456, currency)).toBe(12.35);
  });

  it("rounds KWD to fils", () => {
    expect(roundMoney(12.3456, "KWD")).toBe(12.346);
    expect(roundMoney(12.3454, "KWD")).toBe(12.345);
  });
});

describe("formatMoney", () => {
  it("formats US dollars", () => {
    expect(formatMoney(1284.5, "USD")).toBe("$1,284.50");
  });

  it("formats euros", () => {
    expect(formatMoney(2582.3, "EUR")).toBe("€2,582.30");
  });
});

describe("toUSD", () => {
  it("converts with the dashboard rates", () => {
    expect(toUSD(100, "GBP")).toBeCloseTo(127);
  });
});
