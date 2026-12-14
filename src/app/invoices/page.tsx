import Link from "next/link";
import { InvoiceFilters } from "@/components/invoice-filters";
import { Kpi, PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { customersById } from "@/data/customers";
import { invoices } from "@/data/invoices";
import { formatDate } from "@/lib/dates";
import { countByStatus, displayStatus, filterInvoices, invoiceSortHref, parseInvoiceSort, sortInvoices, summarize, totalOf, type InvoiceSortColumn } from "@/lib/invoices";
import { formatMoney, formatUSD } from "@/lib/money";

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const search = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) params.append(key, item);
  }
  const status = params.get("status") ?? "all";
  const currency = params.get("currency") ?? "all";
  const sort = parseInvoiceSort(params.get("sort"), params.get("direction"));
  const query = params.toString();
  const now = new Date();
  const summary = summarize(invoices, now);
  const inCurrency = filterInvoices(invoices, { currency }, now);
  const rows = sortInvoices(filterInvoices(inCurrency, { status }, now), sort);

  function sortHeader(column: InvoiceSortColumn, label: string, right = false) {
    const active = sort?.column === column;
    return (
      <th scope="col" aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : undefined} className={`px-4 py-2.5 font-medium ${right ? "text-right" : ""}`}>
        <Link href={invoiceSortHref(query, column)} className="inline-flex items-center gap-1 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2" title={column === "amount" ? "Sort by USD value" : undefined}>
          {label}<span aria-hidden="true">{active ? (sort.direction === "asc" ? "↑" : "↓") : "↕"}</span>
          {column === "amount" ? <span className="sr-only"> (sort by USD value)</span> : null}
        </Link>
      </th>
    );
  }

  return (
    <>
      <PageHeader title="Invoices" description={`${invoices.length} invoices across ${new Set(invoices.map((i) => i.customerId)).size} customers`} />
      <div className="space-y-6 px-8 py-6">
        <div className="grid grid-cols-3 gap-4">
          <Kpi label="Outstanding" value={formatUSD(summary.outstandingUSD)} detail={`${summary.openCount + summary.overdueCount} invoices, in USD`} />
          <Kpi label="Overdue" value={formatUSD(summary.overdueUSD)} detail={`${summary.overdueCount} invoices past their due date`} />
          <Kpi label="Paid, last 30 days" value={formatUSD(summary.paidLast30USD)} detail={`${summary.paidLast30Count} invoices`} />
        </div>

        <InvoiceFilters status={status} currency={currency} counts={countByStatus(inCurrency, now)} query={query} />

        <div className="overflow-hidden rounded-xl border border-zinc-200">
          <table className="w-full whitespace-nowrap text-left text-[13px]">
            <thead className="bg-zinc-50 text-[12px] text-zinc-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Invoice</th>
                <th className="px-4 py-2.5 font-medium">Customer</th>
                {sortHeader("issued", "Issued")}
                {sortHeader("due", "Due")}
                {sortHeader("amount", "Amount", true)}
                <th className="px-4 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-2.5 font-medium">
                    <Link href={`/invoices/${invoice.id}`} className="hover:underline">
                      {invoice.number}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-zinc-700">{customersById[invoice.customerId]?.name}</td>
                  <td className="px-4 py-2.5 text-zinc-500 tabular-nums">{formatDate(invoice.issuedAt)}</td>
                  <td className="px-4 py-2.5 text-zinc-500 tabular-nums">{formatDate(invoice.dueAt)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{formatMoney(totalOf(invoice), invoice.currency)}</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={displayStatus(invoice, now)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 ? <p className="px-4 py-10 text-center text-[13px] text-zinc-500">No invoices match these filters.</p> : null}
        </div>
      </div>
    </>
  );
}
