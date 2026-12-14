import { describe, expect, it } from "vitest";
import type { Invoice } from "@/data/invoices";
import { displayStatus, filterInvoices, revenueByCustomer, revenueByMonth, summarize } from "./invoices";

const now = new Date("2026-12-10T12:00:00Z");

function invoice(overrides: Partial<Invoice>): Invoice {
  return {
    id: "inv_test",
    number: "INV-1",
    customerId: "cus_01",
    currency: "USD",
    issuedAt: "2026-11-01",
    dueAt: "2026-12-01",
    status: "sent",
    taxRate: 0,
    lines: [{ description: "Monthly retainer", quantity: 1, unitPrice: 2400 }],
    ...overrides,
  };
}

describe("displayStatus", () => {
  it("shows drafts and void invoices as they are", () => {
    expect(displayStatus(invoice({ status: "draft" }), now)).toBe("draft");
    expect(displayStatus(invoice({ status: "void" }), now)).toBe("void");
  });

  it("is open before the due date", () => {
    expect(displayStatus(invoice({ dueAt: "2026-12-20" }), now)).toBe("open");
  });

  it("is overdue after the due date", () => {
    expect(displayStatus(invoice({ dueAt: "2026-12-01" }), now)).toBe("overdue");
  });

  it("is paid when paid on time", () => {
    expect(displayStatus(invoice({ status: "paid", paidAt: "2026-11-28" }), now)).toBe("paid");
  });
});

describe("filterInvoices", () => {
  it("filters by status and currency", () => {
    const list = [
      invoice({ id: "a", dueAt: "2026-12-20" }),
      invoice({ id: "b", dueAt: "2026-12-01" }),
      invoice({ id: "c", currency: "EUR", dueAt: "2026-12-20" }),
    ];
    expect(filterInvoices(list, { status: "open" }, now).map((i) => i.id)).toEqual(["a", "c"]);
    expect(filterInvoices(list, { status: "open", currency: "EUR" }, now).map((i) => i.id)).toEqual(["c"]);
  });

  it("combines customer, status and currency filters", () => {
    const list = [
      invoice({ id: "a", customerId: "cus_01", currency: "EUR", dueAt: "2026-12-20" }),
      invoice({ id: "b", customerId: "cus_02", currency: "EUR", dueAt: "2026-12-20" }),
      invoice({ id: "c", customerId: "cus_01", currency: "USD", dueAt: "2026-12-20" }),
      invoice({ id: "d", customerId: "cus_01", currency: "EUR", dueAt: "2026-12-01" }),
    ];
    expect(filterInvoices(list, { customer: "cus_01", status: "open", currency: "EUR" }, now).map((i) => i.id)).toEqual(["a"]);
    expect(filterInvoices(list, { customer: "missing" }, now)).toEqual([]);
    expect(filterInvoices(list, { customer: "all" }, now)).toHaveLength(4);
  });
});

describe("revenueByCustomer", () => {
  it("sums paid revenue in USD for the same six calendar months as the report", () => {
    const list = [
      invoice({ status: "paid", paidAt: "2026-07-01", currency: "EUR", taxRate: 0.2 }),
      invoice({ status: "paid", paidAt: "2026-12-10", customerId: "cus_01" }),
      invoice({ status: "paid", paidAt: "2026-11-02", customerId: "cus_02", dueAt: "2026-11-01" }),
      invoice({ status: "paid", paidAt: "2026-06-30" }),
      invoice({ status: "paid", paidAt: "2026-12-11" }),
      invoice({ status: "paid" }),
      invoice({ status: "sent", paidAt: "2026-11-01" }),
      invoice({ status: "void", paidAt: "2026-11-01" }),
    ];
    const result = revenueByCustomer(list, now);
    expect(result).toEqual([
      { customerId: "cus_01", usd: 2400 + 2880 * 1.08 },
      { customerId: "cus_02", usd: 2400 },
    ]);
    expect(result.reduce((sum, row) => sum + row.usd, 0)).toBeCloseTo(revenueByMonth(list, now).reduce((sum, row) => sum + row.usd, 0));
  });

  it("sorts descending, breaks ties by ID, and limits results to eight", () => {
    const list = Array.from({ length: 10 }, (_, i) => invoice({
      customerId: `cus_${String(9 - i).padStart(2, "0")}`,
      status: "paid",
      paidAt: "2026-12-01",
      lines: [{ description: "Service", quantity: 1, unitPrice: i < 2 ? 100 : i }],
    }));
    const result = revenueByCustomer(list, now);
    expect(result).toHaveLength(8);
    expect(result.slice(0, 2).map((row) => row.customerId)).toEqual(["cus_08", "cus_09"]);
    expect(result.map((row) => row.usd)).toEqual([100, 100, 9, 8, 7, 6, 5, 4]);
    expect(revenueByCustomer([], now)).toEqual([]);
  });

  it("handles the six-month window across a year boundary", () => {
    const january = new Date("2027-01-02T00:00:00Z");
    const list = [
      invoice({ status: "paid", paidAt: "2026-08-01" }),
      invoice({ status: "paid", paidAt: "2026-07-31" }),
    ];
    expect(revenueByCustomer(list, january)).toEqual([{ customerId: "cus_01", usd: 2400 }]);
  });
});

describe("summarize", () => {
  it("adds open and overdue balances in USD", () => {
    const summary = summarize([invoice({ dueAt: "2026-12-20" }), invoice({ dueAt: "2026-12-01" })], now);
    expect(summary.outstandingUSD).toBe(4800);
    expect(summary.overdueUSD).toBe(2400);
    expect(summary.overdueCount).toBe(1);
  });
});
