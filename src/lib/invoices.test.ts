import { describe, expect, it } from "vitest";
import type { Invoice } from "@/data/invoices";
import { countByStatus, displayStatus, filterInvoices, summarize, totalsByCurrency } from "./invoices";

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

  it("is open on the due date", () => {
    expect(displayStatus(invoice({ dueAt: "2026-12-10" }), now)).toBe("open");
  });

  it("is paid when paid on time", () => {
    expect(displayStatus(invoice({ status: "paid", paidAt: "2026-11-28" }), now)).toBe("paid");
  });

  it("is paid when paid after the due date or without a payment date", () => {
    expect(displayStatus(invoice({ status: "paid", paidAt: "2026-12-05" }), now)).toBe("paid");
    expect(displayStatus(invoice({ status: "paid" }), now)).toBe("paid");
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

describe("summarize", () => {
  it("adds open and overdue balances in USD", () => {
    const summary = summarize([invoice({ dueAt: "2026-12-20" }), invoice({ dueAt: "2026-12-01" })], now);
    expect(summary.outstandingUSD).toBe(4800);
    expect(summary.overdueUSD).toBe(2400);
    expect(summary.overdueCount).toBe(1);
  });
});

describe("late-paid invoices in dashboard totals", () => {
  it("counts them as paid, not overdue or outstanding", () => {
    const list = [
      invoice({ id: "late-paid", status: "paid", paidAt: "2026-12-05" }),
      invoice({ id: "overdue" }),
      invoice({ id: "open", dueAt: "2026-12-20" }),
    ];

    expect(filterInvoices(list, { status: "paid" }, now).map((i) => i.id)).toEqual(["late-paid"]);
    expect(filterInvoices(list, { status: "overdue" }, now).map((i) => i.id)).toEqual(["overdue"]);
    expect(countByStatus(list, now)).toEqual({ all: 3, paid: 1, overdue: 1, open: 1 });
    expect(summarize(list, now)).toEqual({
      outstandingUSD: 4800,
      overdueUSD: 2400,
      paidLast30USD: 2400,
      openCount: 1,
      overdueCount: 1,
      paidLast30Count: 1,
    });
    expect(totalsByCurrency(list, now)).toEqual([
      { currency: "USD", invoiced: 7200, paid: 2400, outstanding: 4800 },
    ]);
  });
});
