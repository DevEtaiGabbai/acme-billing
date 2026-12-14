import { describe, expect, it } from "vitest";
import type { Invoice } from "@/data/invoices";
import { displayStatus, filterInvoices, paginateInvoices, summarize } from "./invoices";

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
});

describe("paginateInvoices", () => {
  const list = Array.from({ length: 56 }, (_, index) => invoice({ id: String(index) }));

  it("returns consecutive pages and the correct ranges", () => {
    expect(paginateInvoices(list)).toMatchObject({ page: 1, lastPage: 3, total: 56, start: 1, end: 25, rows: list.slice(0, 25) });
    expect(paginateInvoices(list, "2")).toMatchObject({ page: 2, start: 26, end: 50, rows: list.slice(25, 50) });
    expect(paginateInvoices(list, "3")).toMatchObject({ page: 3, start: 51, end: 56, rows: list.slice(50) });
  });

  it("handles empty results, invalid pages, and pages beyond the end", () => {
    expect(paginateInvoices([], "2")).toMatchObject({ page: 1, lastPage: 1, start: 0, end: 0, total: 0, rows: [] });
    for (const value of ["0", "-1", "1.5", "2x", "", "999999999999999999999", ["2", "3"]]) {
      expect(paginateInvoices(list, value).page).toBe(1);
    }
    expect(paginateInvoices(list, "4").page).toBe(3);
  });

  it("paginates the filtered results rather than the whole list", () => {
    const mixed = list.map((item, index) => ({ ...item, currency: index < 30 ? "EUR" as const : "USD" as const }));
    const filtered = filterInvoices(mixed, { currency: "EUR" }, now);
    expect(paginateInvoices(filtered, "2")).toMatchObject({ total: 30, start: 26, end: 30, rows: filtered.slice(25) });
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
