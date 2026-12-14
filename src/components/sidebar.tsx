"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/invoices", label: "Invoices" },
  { href: "/customers", label: "Customers" },
  { href: "/reports", label: "Reports" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <aside className="shrink-0 border-b border-zinc-200 bg-zinc-50 px-3 py-2 md:sticky md:top-0 md:flex md:h-screen md:w-56 md:flex-col md:border-r md:border-b-0 md:py-4" onKeyDown={(event) => {
      if (event.key === "Escape") setMenuOpen(false);
    }}>
      <div className="flex items-center justify-between px-2 md:mb-6">
        <div className="flex items-center gap-2">
          <div className="grid size-7 place-items-center rounded-md bg-zinc-900 text-[13px] font-semibold text-white">A</div>
          <span className="text-[14px] font-semibold tracking-tight">Acme Billing</span>
        </div>
        <button
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
          className="grid size-11 place-items-center rounded-md text-zinc-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 md:hidden"
        >
          <span aria-hidden="true" className="text-xl leading-none">{menuOpen ? "×" : "☰"}</span>
        </button>
      </div>
      <nav id="main-navigation" aria-label="Main navigation" className={`${menuOpen ? "flex" : "hidden"} flex-col gap-0.5 pt-2 md:flex md:pt-0`}>
        {NAV.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              aria-current={active ? "page" : undefined}
              className={
                active
                  ? "rounded-md bg-white px-2 py-3 text-[13px] font-medium text-zinc-900 shadow-sm ring-1 ring-zinc-200 md:py-1.5"
                  : "rounded-md px-2 py-3 text-[13px] text-zinc-600 hover:bg-white hover:text-zinc-900 md:py-1.5"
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
