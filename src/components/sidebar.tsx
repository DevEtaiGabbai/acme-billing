"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/invoices", label: "Invoices" },
  { href: "/customers", label: "Customers" },
  { href: "/reports", label: "Reports" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="flex shrink-0 flex-col border-b border-zinc-200 bg-zinc-50 px-3 py-4 md:sticky md:top-0 md:h-screen md:w-56 md:border-b-0 md:border-r">
      <div className="mb-4 flex items-center gap-2 px-2 md:mb-6">
        <div className="grid size-7 place-items-center rounded-md bg-zinc-900 text-[13px] font-semibold text-white">A</div>
        <span className="text-[14px] font-semibold tracking-tight">Acme Billing</span>
      </div>
      <nav className="flex flex-wrap gap-0.5 md:flex-col">
        {NAV.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                active
                  ? "rounded-md bg-white px-2 py-1.5 text-[13px] font-medium text-zinc-900 shadow-sm ring-1 ring-zinc-200"
                  : "rounded-md px-2 py-1.5 text-[13px] text-zinc-600 hover:bg-white hover:text-zinc-900"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto hidden px-2 text-[12px] text-zinc-400 md:block">Acme Inc.</div>
    </aside>
  );
}
