"use client";

import { useRouter } from "next/navigation";
import type { Customer } from "@/data/customers";
import { CURRENCIES } from "@/lib/money";

const TABS = [
  ["all", "All"],
  ["open", "Open"],
  ["overdue", "Overdue"],
  ["paid", "Paid"],
  ["draft", "Draft"],
] as const;

export function InvoiceFilters({
  status,
  currency,
  customer,
  customers,
  counts,
}: {
  status: string;
  currency: string;
  customer: string;
  customers: Customer[];
  counts: Record<string, number>;
}) {
  const router = useRouter();

  function go(next: { status: string; currency: string; customer: string }) {
    const params = new URLSearchParams();
    if (next.status !== "all") params.set("status", next.status);
    if (next.currency !== "all") params.set("currency", next.currency);
    if (next.customer !== "all") params.set("customer", next.customer);
    const query = params.toString();
    router.replace(query ? `/invoices?${query}` : "/invoices");
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-zinc-100 p-1">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => go({ status: value, currency, customer })}
            className={
              status === value
                ? "rounded-md bg-white px-2.5 py-1 text-[13px] font-medium text-zinc-900 shadow-sm"
                : "rounded-md px-2.5 py-1 text-[13px] text-zinc-600 hover:text-zinc-900"
            }
          >
            {label}
            <span className="ml-1.5 text-zinc-400 tabular-nums">{counts[value] ?? 0}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Customer"
          value={customer}
          onChange={(event) => go({ status, currency, customer: event.target.value })}
          className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] text-zinc-700"
        >
          <option value="all">All customers</option>
          {customers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select
          aria-label="Currency"
          value={currency}
          onChange={(event) => go({ status, currency: event.target.value, customer })}
          className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] text-zinc-700"
        >
          <option value="all">All currencies</option>
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
