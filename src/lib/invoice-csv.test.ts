import { describe, expect, it } from "vitest";
import type { Customer } from "@/data/customers";
import type { Invoice } from "@/data/invoices";
import { invoicesToCsv } from "./invoice-csv";
import { filterInvoices } from "./invoices";

const now = new Date("2026-12-10T12:00:00Z");
const header = "number,customer,issued,due,paid,currency,subtotal,tax,total,status\r\n";
const customer: Customer = { id: "c1", name: 'Acme, "North"\nLtd', email: "", country: "", currency: "EUR" };
const invoice: Invoice = {
  id: "1", number: "INV-1", customerId: "c1", currency: "EUR",
  issuedAt: "2026-11-01", dueAt: "2026-12-01", paidAt: "2026-11-30", status: "paid",
  taxRate: 0.19, lines: [{ description: "Service", quantity: 2, unitPrice: 10.25 }],
};

describe("invoicesToCsv", () => {
  it("exports the requested fields, quoted text, totals and displayed status", () => {
    expect(invoicesToCsv([invoice], { c1: customer }, now)).toBe(
      header + 'INV-1,"Acme, ""North""\nLtd",2026-11-01,2026-12-01,2026-11-30,EUR,20.50,3.90,24.40,paid\r\n',
    );
  });

  it("exports only the rows selected by both filters, including blank paid dates and derived status", () => {
    const rows = [
      { ...invoice, number: "INV-2", status: "sent" as const, paidAt: undefined },
      { ...invoice, number: "INV-3", currency: "USD" as const, status: "sent" as const, paidAt: undefined },
      invoice,
    ];
    const filtered = filterInvoices(rows, { status: "overdue", currency: "EUR" }, now);
    expect(invoicesToCsv(filtered, { c1: { ...customer, name: "Acme" } }, now)).toBe(
      header + "INV-2,Acme,2026-11-01,2026-12-01,,EUR,20.50,3.90,24.40,overdue\r\n",
    );
  });

  it("returns the header for no matching invoices", () => {
    expect(invoicesToCsv([], {}, now)).toBe(header);
  });

  it("neutralizes spreadsheet formulas in text fields", () => {
    const csv = invoicesToCsv([{ ...invoice, number: "=1+1" }], { c1: { ...customer, name: "  @SUM(A1)" } }, now);
    expect(csv).toContain("'=1+1,'  @SUM(A1),");
  });
});
