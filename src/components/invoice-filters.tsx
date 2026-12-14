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
  csv,
}: {
  status: string;
  currency: string;
  counts: Record<string, number>;
  csv: string;
}) {
  const router = useRouter();

  function go(next: { status: string; currency: string }) {
    const params = new URLSearchParams();
    if (next.status !== "all") params.set("status", next.status);
    if (next.currency !== "all") params.set("currency", next.currency);
    const query = params.toString();
    router.replace(query ? `/invoices?${query}` : "/invoices");
  }

  function exportCsv() {
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "invoices.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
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
      <div className="flex items-center gap-3">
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
        <button type="button" onClick={exportCsv} className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] font-medium text-zinc-700 hover:bg-zinc-50">
          Export CSV
        </button>
      </div>
    </div>
  );
}
