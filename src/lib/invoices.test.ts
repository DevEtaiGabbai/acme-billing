import { describe, expect, it } from "vitest";
import type { Invoice } from "@/data/invoices";
import { displayStatus, filterInvoices, revenueByMonth, summarize, totalOf, totalsByCurrency } from "./invoices";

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

describe("summarize", () => {
  it("adds open and overdue balances in USD", () => {
    const summary = summarize([invoice({ dueAt: "2026-12-20" }), invoice({ dueAt: "2026-12-01" })], now);
    expect(summary.outstandingUSD).toBe(4800);
    expect(summary.overdueUSD).toBe(2400);
    expect(summary.overdueCount).toBe(1);
  });
});

describe("KWD invoice totals in reports", () => {
  it("uses the fils-accurate total for invoice and report calculations", () => {
    const kwd = invoice({
      currency: "KWD",
      lines: [{ description: "Freight", quantity: 1, unitPrice: 1363.375 }],
    });
    const paid = invoice({
      ...kwd,
      id: "paid",
      status: "paid",
      paidAt: "2026-11-28",
    });

    expect(totalOf(kwd)).toBe(1363.375);
    expect(totalsByCurrency([kwd, paid], now)).toEqual([
      { currency: "KWD", invoiced: 2726.75, paid: 1363.375, outstanding: 1363.375 },
    ]);
    expect(summarize([kwd], now).outstandingUSD).toBe(1363.375 * 3.25);
    expect(revenueByMonth([paid], now, 2)[0].usd).toBe(1363.375 * 3.25);
  });
});
