import { CustomerSearch } from "@/components/customer-search";
import { PageHeader } from "@/components/page-header";
import { customers } from "@/data/customers";
import { invoices } from "@/data/invoices";
import { displayStatus, totalOf } from "@/lib/invoices";
import { formatMoney } from "@/lib/money";
import { searchCustomers } from "@/lib/search";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const now = new Date();
  const rows = searchCustomers(customers, q);

  return (
    <>
      <PageHeader title="Customers" description={`${customers.length} customers`}>
        <CustomerSearch initial={q} />
      </PageHeader>
      <div className="px-8 py-6">
        <div className="overflow-hidden rounded-xl border border-zinc-200">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-zinc-50 text-[12px] text-zinc-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Customer</th>
                <th className="px-4 py-2.5 font-medium">Country</th>
                <th className="px-4 py-2.5 font-medium">Currency</th>
                <th className="px-4 py-2.5 text-right font-medium">Invoices</th>
                <th className="px-4 py-2.5 text-right font-medium">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.map((customer) => {
                const theirs = invoices.filter((invoice) => invoice.customerId === customer.id);
                const outstanding = theirs
                  .filter((invoice) => ["open", "overdue"].includes(displayStatus(invoice, now)))
                  .reduce((sum, invoice) => sum + totalOf(invoice), 0);
                return (
                  <tr key={customer.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-2.5">
                      <div className="font-medium">{customer.name}</div>
                      <div className="text-[12px] text-zinc-500">{customer.email}</div>
                    </td>
                    <td className="px-4 py-2.5 text-zinc-700">{customer.country}</td>
                    <td className="px-4 py-2.5 text-zinc-500">{customer.currency}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{theirs.length}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{formatMoney(outstanding, customer.currency)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 ? <p className="px-4 py-10 text-center text-[13px] text-zinc-500">No customers match “{q}”.</p> : null}
        </div>
      </div>
    </>
  );
}
