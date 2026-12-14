import { describe, expect, it } from "vitest";
import type { Invoice } from "@/data/invoices";
import { daysOverdue, displayStatus, filterInvoices, summarize } from "./invoices";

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

describe("daysOverdue", () => {
  it("counts UTC calendar days after the due date", () => {
    expect(daysOverdue(invoice({ dueAt: "2026-12-09" }), new Date("2026-12-10T00:00:01Z"))).toBe(1);
    expect(daysOverdue(invoice({ dueAt: "2026-11-30" }), now)).toBe(10);
    expect(daysOverdue(invoice({ dueAt: "2024-02-28" }), new Date("2024-03-01T23:59:59Z"))).toBe(2);
  });

  it("is blank for invoices not displayed as overdue", () => {
    expect(daysOverdue(invoice({ dueAt: "2026-12-10" }), now)).toBeNull();
    expect(daysOverdue(invoice({ dueAt: "2026-12-20" }), now)).toBeNull();
    expect(daysOverdue(invoice({ status: "paid", paidAt: "2026-11-28" }), now)).toBeNull();
    expect(daysOverdue(invoice({ status: "draft" }), now)).toBeNull();
    expect(daysOverdue(invoice({ status: "void" }), now)).toBeNull();
  });

  it("follows the existing display status for late payments", () => {
    expect(daysOverdue(invoice({ status: "paid", paidAt: "2026-12-02" }), now)).toBe(9);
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

  it("sorts the overdue tab by days overdue, preserving ties and other tab ordering", () => {
    const list = [
      invoice({ id: "recent", dueAt: "2026-12-09" }),
      invoice({ id: "old", dueAt: "2026-11-01" }),
      invoice({ id: "old-eur", dueAt: "2026-11-01", currency: "EUR" }),
      invoice({ id: "open", dueAt: "2026-12-10" }),
      invoice({ id: "middle", dueAt: "2026-12-01" }),
    ];
    expect(filterInvoices(list, { status: "overdue" }, now).map((i) => i.id)).toEqual(["old", "old-eur", "middle", "recent"]);
    expect(filterInvoices(list, { status: "overdue", currency: "USD" }, now).map((i) => i.id)).toEqual(["old", "middle", "recent"]);
    expect(filterInvoices(list, { status: "all" }, now).map((i) => i.id)).toEqual(["recent", "old", "old-eur", "open", "middle"]);
    expect(list.map((i) => i.id)).toEqual(["recent", "old", "old-eur", "open", "middle"]);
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
