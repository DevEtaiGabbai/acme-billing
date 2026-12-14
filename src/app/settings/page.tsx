"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { CURRENCIES } from "@/lib/money";

type Settings = {
  company: string;
  currency: string;
  prefix: string;
  terms: string;
};

const DEFAULTS: Settings = { company: "Acme Inc.", currency: "USD", prefix: "INV-", terms: "30" };
const KEY = "acme-billing:settings";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (stored) setSettings({ ...DEFAULTS, ...JSON.parse(stored) });
  }, []);

  function update(key: keyof Settings, value: string) {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    localStorage.setItem(KEY, JSON.stringify(settings));
    setSaved(true);
  }

  const field = "mt-1.5 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-[13px] outline-none focus:border-zinc-400";

  return (
    <>
      <PageHeader title="Settings" description="Company details and invoice defaults" />
      <form onSubmit={save} className="max-w-lg space-y-5 px-8 py-6">
        <label className="block text-[13px] font-medium">
          Company name
          <input className={field} value={settings.company} onChange={(e) => update("company", e.target.value)} />
        </label>
        <label className="block text-[13px] font-medium">
          Default currency
          <select className={field} value={settings.currency} onChange={(e) => update("currency", e.target.value)}>
            {CURRENCIES.map((code) => (
              <option key={code}>{code}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="block text-[13px] font-medium">
            Invoice number prefix
            <input className={field} value={settings.prefix} onChange={(e) => update("prefix", e.target.value)} />
          </label>
          <label className="block text-[13px] font-medium">
            Payment terms (days)
            <input className={field} inputMode="numeric" value={settings.terms} onChange={(e) => update("terms", e.target.value)} />
          </label>
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="rounded-md bg-zinc-900 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-zinc-800">
            Save changes
          </button>
          {saved ? <span className="text-[13px] text-zinc-500">Saved</span> : null}
        </div>
      </form>
    </>
  );
}
