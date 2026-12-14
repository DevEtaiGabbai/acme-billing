import type { DisplayStatus } from "@/lib/invoices";

const STYLES: Record<DisplayStatus, { label: string; badge: string; dot: string }> = {
  paid: { label: "Paid", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  open: { label: "Open", badge: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  overdue: { label: "Overdue", badge: "bg-rose-50 text-rose-700 ring-rose-200", dot: "bg-rose-500" },
  draft: { label: "Draft", badge: "bg-zinc-100 text-zinc-600 ring-zinc-200", dot: "bg-zinc-400" },
  void: { label: "Void", badge: "bg-white text-zinc-400 ring-zinc-200", dot: "bg-zinc-300" },
};

export function StatusBadge({ status }: { status: DisplayStatus }) {
  const style = STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-medium ring-1 ring-inset ${style.badge}`}>
      <span className={`size-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}
