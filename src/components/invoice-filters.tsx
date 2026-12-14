"use client";

import { useRouter } from "next/navigation";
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
  counts,
  query,
}: {
  status: string;
  currency: string;
  counts: Record<string, number>;
  query: string;
}) {
  const router = useRouter();

  function go(next: { status: string; currency: string }) {
    const params = new URLSearchParams(query);
    if (next.status !== "all") params.set("status", next.status);
    else params.delete("status");
    if (next.currency !== "all") params.set("currency", next.currency);
    else params.delete("currency");
    const nextQuery = params.toString();
    router.replace(nextQuery ? `/invoices?${nextQuery}` : "/invoices");
  }

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => go({ status: value, currency })}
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
      <select
        aria-label="Currency"
        value={currency}
        onChange={(event) => go({ status, currency: event.target.value })}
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
  );
}
