import { Kpi, PageHeader } from "@/components/page-header";
import { invoices } from "@/data/invoices";
import { revenueByMonth, totalsByCurrency } from "@/lib/invoices";
import { formatMoney, formatUSD } from "@/lib/money";

// The figures depend on today's date, so render per request.
export const dynamic = "force-dynamic";

export default function ReportsPage() {
  const now = new Date();
  const months = revenueByMonth(invoices, now);
  const peak = Math.max(...months.map((m) => m.usd), 1);
  const sixMonthTotal = months.reduce((sum, m) => sum + m.usd, 0);
  const byCurrency = totalsByCurrency(invoices, now);

  return (
    <>
      <PageHeader title="Reports" description="Paid revenue and balances, last six months" />
      <div className="space-y-6 px-8 py-6">
        <div className="grid grid-cols-3 gap-4">
          <Kpi label="Revenue, six months" value={formatUSD(sixMonthTotal)} detail="Paid invoices, in USD" />
          <Kpi label="Best month" value={formatUSD(peak)} detail={months.find((m) => m.usd === peak)?.label ?? ""} />
          <Kpi label="Average month" value={formatUSD(sixMonthTotal / months.length)} detail="Paid invoices, in USD" />
        </div>

        <section className="rounded-xl border border-zinc-200 px-5 py-4">
          <h2 className="text-[13px] font-medium text-zinc-500">Revenue by month</h2>
          <div className="mt-4 flex h-48 items-end gap-4">
            {months.map((m) => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
                <div className="text-[12px] text-zinc-500 tabular-nums">{formatUSD(m.usd)}</div>
                <div className="w-full rounded-t-md bg-zinc-900" style={{ height: `${Math.max(4, (m.usd / peak) * 128)}px` }} />
                <div className="text-[12px] text-zinc-500">{m.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-zinc-200">
          <table className="w-full whitespace-nowrap text-left text-[13px]">
            <thead className="bg-zinc-50 text-[12px] text-zinc-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Currency</th>
                <th className="px-4 py-2.5 text-right font-medium">Invoiced</th>
                <th className="px-4 py-2.5 text-right font-medium">Paid</th>
                <th className="px-4 py-2.5 text-right font-medium">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {byCurrency.map((row) => (
                <tr key={row.currency}>
                  <td className="px-4 py-2.5 font-medium">{row.currency}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{formatMoney(row.invoiced, row.currency)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{formatMoney(row.paid, row.currency)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{formatMoney(row.outstanding, row.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
