import type { Invoice } from "@/data/invoices";
import { addDays, formatMonth, toISODate } from "./dates";
import { invoiceTotals, toUSD, type Currency } from "./money";

export type DisplayStatus = "draft" | "open" | "overdue" | "paid" | "void";

export const STATUS_FILTERS: DisplayStatus[] = ["open", "overdue", "paid", "draft"];

/** What the dashboard shows for an invoice today. */
export function displayStatus(invoice: Invoice, now: Date): DisplayStatus {
  if (invoice.status === "draft" || invoice.status === "void") return invoice.status;
  if (invoice.status === "paid" && invoice.paidAt && invoice.paidAt <= invoice.dueAt) return "paid";
  if (invoice.dueAt < toISODate(now)) return "overdue";
  return invoice.status === "paid" ? "paid" : "open";
}

export function totalOf(invoice: Invoice): number {
  return invoiceTotals(invoice.lines, invoice.taxRate).total;
}

export type InvoiceFilter = {
  status?: string;
  currency?: string;
};

export function filterInvoices(invoices: Invoice[], filter: InvoiceFilter, now: Date): Invoice[] {
  return invoices.filter((invoice) => {
    if (filter.currency && filter.currency !== "all" && invoice.currency !== filter.currency) return false;
    if (filter.status && filter.status !== "all" && displayStatus(invoice, now) !== filter.status) return false;
    return true;
  });
}

export type InvoiceSortColumn = "issued" | "due" | "amount";
export type InvoiceSort = { column: InvoiceSortColumn; direction: "asc" | "desc" };

/** Invalid or missing sort columns leave the original invoice order unchanged. */
export function parseInvoiceSort(column: string | null, direction: string | null): InvoiceSort | null {
  if (column !== "issued" && column !== "due" && column !== "amount") return null;
  return { column, direction: direction === "desc" ? "desc" : "asc" };
}

export function sortInvoices(invoices: Invoice[], sort: InvoiceSort | null): Invoice[] {
  if (!sort) return [...invoices];
  const direction = sort.direction === "asc" ? 1 : -1;
  return [...invoices].sort((a, b) => {
    if (sort.column === "amount") {
      return direction * (toUSD(totalOf(a), a.currency) - toUSD(totalOf(b), b.currency));
    }
    const aDate = sort.column === "issued" ? a.issuedAt : a.dueAt;
    const bDate = sort.column === "issued" ? b.issuedAt : b.dueAt;
    return direction * (aDate < bDate ? -1 : aDate > bDate ? 1 : 0);
  });
}

export function invoiceSortHref(query: string, column: InvoiceSortColumn): string {
  const params = new URLSearchParams(query);
  const current = parseInvoiceSort(params.get("sort"), params.get("direction"));
  params.set("sort", column);
  params.set("direction", current?.column === column && current.direction === "asc" ? "desc" : "asc");
  return `/invoices?${params.toString()}`;
}

export function countByStatus(invoices: Invoice[], now: Date): Record<string, number> {
  const counts: Record<string, number> = { all: invoices.length };
  for (const invoice of invoices) {
    const status = displayStatus(invoice, now);
    counts[status] = (counts[status] ?? 0) + 1;
  }
  return counts;
}

export type Summary = {
  outstandingUSD: number;
  overdueUSD: number;
  paidLast30USD: number;
  openCount: number;
  overdueCount: number;
  paidLast30Count: number;
};

export function summarize(invoices: Invoice[], now: Date): Summary {
  const since = toISODate(addDays(now, -30));
  const summary: Summary = {
    outstandingUSD: 0,
    overdueUSD: 0,
    paidLast30USD: 0,
    openCount: 0,
    overdueCount: 0,
    paidLast30Count: 0,
  };
  for (const invoice of invoices) {
    const status = displayStatus(invoice, now);
    const usd = toUSD(totalOf(invoice), invoice.currency);
    if (status === "open") {
      summary.outstandingUSD += usd;
      summary.openCount++;
    }
    if (status === "overdue") {
      summary.outstandingUSD += usd;
      summary.overdueUSD += usd;
      summary.overdueCount++;
    }
    if (invoice.status === "paid" && invoice.paidAt && invoice.paidAt >= since) {
      summary.paidLast30USD += usd;
      summary.paidLast30Count++;
    }
  }
  return summary;
}

export type MonthRevenue = { month: string; label: string; usd: number };

/** Paid revenue per calendar month, oldest first. */
export function revenueByMonth(invoices: Invoice[], now: Date, months = 6): MonthRevenue[] {
  const result: MonthRevenue[] = [];
  for (let back = months - 1; back >= 0; back--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1));
    const month = toISODate(d).slice(0, 7);
    result.push({ month, label: formatMonth(toISODate(d)), usd: 0 });
  }
  for (const invoice of invoices) {
    if (invoice.status !== "paid" || !invoice.paidAt) continue;
    const row = result.find((r) => r.month === invoice.paidAt!.slice(0, 7));
    if (row) row.usd += toUSD(totalOf(invoice), invoice.currency);
  }
  return result;
}

export type CurrencyTotals = { currency: Currency; invoiced: number; paid: number; outstanding: number };

export function totalsByCurrency(invoices: Invoice[], now: Date): CurrencyTotals[] {
  const rows = new Map<Currency, CurrencyTotals>();
  for (const invoice of invoices) {
    if (invoice.status === "draft" || invoice.status === "void") continue;
    const row = rows.get(invoice.currency) ?? { currency: invoice.currency, invoiced: 0, paid: 0, outstanding: 0 };
    const total = totalOf(invoice);
    row.invoiced += total;
    const status = displayStatus(invoice, now);
    if (status === "paid") row.paid += total;
    if (status === "open" || status === "overdue") row.outstanding += total;
    rows.set(invoice.currency, row);
  }
  return [...rows.values()];
}
