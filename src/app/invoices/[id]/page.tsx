import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import { InvoicePrintControls, InvoicePrintCompany } from "@/components/invoice-print";
import { customersById } from "@/data/customers";
import { findInvoice } from "@/data/invoices";
import { formatDate } from "@/lib/dates";
import { displayStatus } from "@/lib/invoices";
import { formatMoney, invoiceTotals, roundMoney } from "@/lib/money";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = findInvoice(id);
  if (!invoice) notFound();

  const customer = customersById[invoice.customerId];
  const totals = invoiceTotals(invoice.lines, invoice.taxRate);
  const money = (amount: number) => formatMoney(amount, invoice.currency);

  return (
    <div className="invoice-document mx-auto max-w-3xl px-8 py-7 print:max-w-none print:p-0">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <Link href="/invoices" className="text-[13px] text-zinc-500 hover:text-zinc-900">
          Invoices
        </Link>
        <InvoicePrintControls />
      </div>
      <InvoicePrintCompany />
      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-[22px] font-semibold tracking-tight">{invoice.number}</h1>
        <StatusBadge status={displayStatus(invoice, new Date())} />
      </div>

      <dl className="mt-6 grid grid-cols-4 gap-4 rounded-xl border border-zinc-200 px-5 py-4 text-[13px]">
        <div>
          <dt className="text-zinc-500">Billed to</dt>
          <dd className="mt-1 font-medium">{customer?.name}</dd>
          <dd className="text-zinc-500">{customer?.email}</dd>
        </div>
        <div>
          <dt className="text-zinc-500">Issued</dt>
          <dd className="mt-1 tabular-nums">{formatDate(invoice.issuedAt)}</dd>
        </div>
        <div>
          <dt className="text-zinc-500">Due</dt>
          <dd className="mt-1 tabular-nums">{formatDate(invoice.dueAt)}</dd>
        </div>
        <div>
          <dt className="text-zinc-500">Paid</dt>
          <dd className="mt-1 tabular-nums">{invoice.paidAt ? formatDate(invoice.paidAt) : "Not yet"}</dd>
        </div>
      </dl>

      <table className="mt-6 w-full text-left text-[13px]">
        <thead className="border-b border-zinc-200 text-[12px] text-zinc-500">
          <tr>
            <th className="py-2 font-medium">Description</th>
            <th className="py-2 text-right font-medium">Qty</th>
            <th className="py-2 text-right font-medium">Unit price</th>
            <th className="py-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {invoice.lines.map((line, index) => (
            <tr key={index}>
              <td className="py-2.5">{line.description}</td>
              <td className="py-2.5 text-right tabular-nums">{line.quantity}</td>
              <td className="py-2.5 text-right tabular-nums">{money(line.unitPrice)}</td>
              <td className="py-2.5 text-right tabular-nums">{money(roundMoney(line.quantity * line.unitPrice))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="ml-auto mt-4 w-64 space-y-1.5 text-[13px]">
        <div className="flex justify-between">
          <dt className="text-zinc-500">Subtotal</dt>
          <dd className="tabular-nums">{money(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-500">Tax ({Math.round(invoice.taxRate * 100)}%)</dt>
          <dd className="tabular-nums">{money(totals.tax)}</dd>
        </div>
        <div className="flex justify-between border-t border-zinc-200 pt-2 font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{money(totals.total)}</dd>
        </div>
      </dl>
    </div>
  );
}
