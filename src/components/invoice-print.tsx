"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, loadSettings } from "@/lib/settings";

export function InvoicePrintControls() {
  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-[12px] text-zinc-500 lg:inline">Choose Save as PDF in the print dialog</span>
      <button
        type="button"
        onClick={() => window.print()}
        title="Choose Save as PDF in the print dialog"
        className="whitespace-nowrap rounded-md bg-zinc-900 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-zinc-800"
      >
        Download PDF
      </button>
    </div>
  );
}

export function InvoicePrintCompany() {
  const [company, setCompany] = useState(DEFAULT_SETTINGS.company);

  useEffect(() => {
    setCompany(loadSettings().company);
  }, []);

  return <div className="hidden text-[16px] font-semibold print:block">{company}</div>;
}
