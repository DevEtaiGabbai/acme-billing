import Link from "next/link";
import { InvoiceFilters } from "@/components/invoice-filters";
import { Kpi, PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { customersById } from "@/data/customers";
import { invoices } from "@/data/invoices";
import { formatDate } from "@/lib/dates";
import { countByStatus, displayStatus, filterInvoices, paginateInvoices, summarize, totalOf } from "@/lib/invoices";
import { formatMoney, formatUSD } from "@/lib/money";

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; currency?: string; page?: string | string[] }>;
}) {
  const { status = "all", currency = "all", page: requestedPage } = await searchParams;
  const now = new Date();
  const summary = summarize(invoices, now);
  const inCurrency = filterInvoices(invoices, { currency }, now);
  const filtered = filterInvoices(inCurrency, { status }, now);
  const { rows, page, lastPage, total, start, end } = paginateInvoices(filtered, requestedPage);

  function pageHref(nextPage: number) {
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    if (currency !== "all") params.set("currency", currency);
    if (nextPage > 1) params.set("page", String(nextPage));
    const query = params.toString();
    return query ? `/invoices?${query}` : "/invoices";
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

        <InvoiceFilters status={status} currency={currency} counts={countByStatus(inCurrency, now)} />

        <div className="overflow-hidden rounded-xl border border-zinc-200">
          <table className="w-full whitespace-nowrap text-left text-[13px]">
            <thead className="bg-zinc-50 text-[12px] text-zinc-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Invoice</th>
                <th className="px-4 py-2.5 font-medium">Customer</th>
                <th className="px-4 py-2.5 font-medium">Issued</th>
                <th className="px-4 py-2.5 font-medium">Due</th>
                <th className="px-4 py-2.5 text-right font-medium">Amount</th>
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
          {total === 0 ? <p className="px-4 py-10 text-center text-[13px] text-zinc-500">No invoices match these filters.</p> : null}
          <nav aria-label="Invoice pagination" className="flex items-center justify-between gap-4 border-t border-zinc-200 px-4 py-3 text-[13px]">
            <p className="text-zinc-500 tabular-nums">{start}–{end} of {total}</p>
            <div className="flex items-center gap-2">
              {page > 1 ? (
                <Link href={pageHref(page - 1)} className="rounded-md border border-zinc-200 px-3 py-1.5 text-zinc-700 hover:bg-zinc-50">Previous</Link>
              ) : (
                <span aria-disabled="true" className="rounded-md border border-zinc-200 px-3 py-1.5 text-zinc-400">Previous</span>
              )}
              {page < lastPage ? (
                <Link href={pageHref(page + 1)} className="rounded-md border border-zinc-200 px-3 py-1.5 text-zinc-700 hover:bg-zinc-50">Next</Link>
              ) : (
                <span aria-disabled="true" className="rounded-md border border-zinc-200 px-3 py-1.5 text-zinc-400">Next</span>
              )}
            </div>
          </nav>
        </div>
      </div>
    </>
  );
}
