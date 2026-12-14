export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex items-end justify-between gap-6 border-b border-zinc-200 px-4 pb-5 pt-7 md:px-8">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">{title}</h1>
        {description ? <p className="mt-1 text-[13px] text-zinc-500">{description}</p> : null}
      </div>
      {children}
    </header>
  );
}

export function Kpi({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-5 py-4">
      <div className="text-[12px] font-medium text-zinc-500">{label}</div>
      <div className="mt-1.5 text-[24px] font-semibold tracking-tight tabular-nums">{value}</div>
      <div className="mt-0.5 text-[12px] text-zinc-500">{detail}</div>
    </div>
  );
}
