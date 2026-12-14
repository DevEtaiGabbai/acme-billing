import { describe, expect, it } from "vitest";
import type { Invoice } from "@/data/invoices";
import { displayStatus, filterInvoices, invoiceSortHref, parseInvoiceSort, sortInvoices, summarize } from "./invoices";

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

describe("invoice sorting", () => {
  const list = [
    invoice({ id: "a", issuedAt: "2026-01-01", dueAt: "2026-03-01", currency: "USD", lines: [{ description: "", quantity: 1, unitPrice: 100 }] }),
    invoice({ id: "b", issuedAt: "2026-03-01", dueAt: "2026-01-01", currency: "KWD", lines: [{ description: "", quantity: 1, unitPrice: 40 }] }),
    invoice({ id: "c", issuedAt: "2026-02-01", dueAt: "2026-02-01", currency: "EUR", taxRate: 0.1, lines: [{ description: "", quantity: 1, unitPrice: 100 }] }),
  ];

  it.each([
    ["issued", ["a", "c", "b"]],
    ["due", ["b", "c", "a"]],
    ["amount", ["a", "c", "b"]],
  ] as const)("sorts %s in both directions without mutating the input", (column, ascending) => {
    expect(sortInvoices(list, { column, direction: "asc" }).map((i) => i.id)).toEqual(ascending);
    expect(sortInvoices(list, { column, direction: "desc" }).map((i) => i.id)).toEqual([...ascending].reverse());
    expect(list.map((i) => i.id)).toEqual(["a", "b", "c"]);
  });

  it("keeps the original order for missing or invalid sort columns", () => {
    expect(parseInvoiceSort(null, "desc")).toBeNull();
    expect(parseInvoiceSort("invalid", "desc")).toBeNull();
    expect(parseInvoiceSort("due", "invalid")).toEqual({ column: "due", direction: "asc" });
    expect(sortInvoices(list, null).map((i) => i.id)).toEqual(["a", "b", "c"]);
  });

  it("toggles the selected column, starts new columns ascending, and preserves filters", () => {
    expect(invoiceSortHref("status=open&currency=EUR", "due")).toBe("/invoices?status=open&currency=EUR&sort=due&direction=asc");
    expect(invoiceSortHref("status=open&sort=due&direction=asc", "due")).toBe("/invoices?status=open&sort=due&direction=desc");
    expect(invoiceSortHref("sort=due&direction=desc", "due")).toBe("/invoices?sort=due&direction=asc");
    expect(invoiceSortHref("sort=due&direction=desc", "amount")).toBe("/invoices?sort=amount&direction=asc");
  });

  it("preserves input order for equal values", () => {
    const tied = [invoice({ id: "b" }), invoice({ id: "a" })];
    expect(sortInvoices(tied, { column: "amount", direction: "desc" }).map((i) => i.id)).toEqual(["b", "a"]);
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
