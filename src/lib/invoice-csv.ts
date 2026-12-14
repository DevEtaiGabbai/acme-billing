import type { Customer } from "@/data/customers";
import type { Invoice } from "@/data/invoices";
import { displayStatus } from "./invoices";
import { invoiceTotals } from "./money";

const HEADER = ["number", "customer", "issued", "due", "paid", "currency", "subtotal", "tax", "total", "status"];

// Quote CSV special characters and prevent spreadsheet formulas in text fields.
function csvText(value: string): string {
  const safe = /^[\s]*[=+\-@\t\r\n]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function invoicesToCsv(rows: Invoice[], customers: Record<string, Customer>, now: Date): string {
  const records = rows.map((invoice) => {
    const { subtotal, tax, total } = invoiceTotals(invoice.lines, invoice.taxRate);
    return [
      csvText(invoice.number),
      csvText(customers[invoice.customerId]?.name ?? ""),
      csvText(invoice.issuedAt),
      csvText(invoice.dueAt),
      csvText(invoice.paidAt ?? ""),
      csvText(invoice.currency),
      subtotal.toFixed(2),
      tax.toFixed(2),
      total.toFixed(2),
      csvText(displayStatus(invoice, now)),
    ].join(",");
  });
  return [HEADER.join(","), ...records].join("\r\n") + "\r\n";
}
