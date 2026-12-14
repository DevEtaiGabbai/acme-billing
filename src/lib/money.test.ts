import { describe, expect, it } from "vitest";
import { formatMoney, invoiceTotals, toUSD } from "./money";

describe("invoiceTotals", () => {
  it("adds line items and tax", () => {
    const totals = invoiceTotals(
      [
        { description: "Workshop", quantity: 1, unitPrice: 1450 },
        { description: "Consulting (per hour)", quantity: 6, unitPrice: 120 },
      ],
      0.19,
    );
    expect(totals).toEqual({ subtotal: 2170, tax: 412.3, total: 2582.3 });
  });

  it("rounds to cents", () => {
    const totals = invoiceTotals([{ description: "Support hours", quantity: 3, unitPrice: 33.333 }], 0);
    expect(totals.total).toBe(100);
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
