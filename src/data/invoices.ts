import { addDays, toISODate } from "@/lib/dates";
import type { Currency, LineItem } from "@/lib/money";
import { customers } from "./customers";

export type InvoiceStatus = "draft" | "sent" | "paid" | "void";

export type Invoice = {
  id: string;
  number: string;
  customerId: string;
  currency: Currency;
  issuedAt: string;
  dueAt: string;
  paidAt?: string;
  status: InvoiceStatus;
  taxRate: number;
  lines: LineItem[];
};

const CATALOG: Record<Currency, [string, number][]> = {
  USD: [
    ["Monthly retainer", 2400],
    ["Design sprint (per day)", 1150],
    ["Support hours", 95],
    ["Hosting and maintenance", 340],
    ["Photography session", 680],
  ],
  EUR: [
    ["Consulting (per hour)", 120],
    ["Maintenance plan", 890],
    ["Workshop", 1450],
    ["Annual licence", 2200],
  ],
  GBP: [
    ["Site survey", 450],
    ["Drawings package", 1800],
    ["Project management (per week)", 950],
    ["Bookkeeping, monthly", 380],
  ],
  KWD: [
    ["Freight handling (per container)", 84.125],
    ["Customs clearance", 37.5],
    ["Warehousing (per pallet, monthly)", 12.375],
    ["Green coffee beans (per kg)", 6.875],
  ],
};

const TAX_RATE: Record<Currency, number> = { USD: 0, EUR: 0.19, GBP: 0.2, KWD: 0 };
const PAYMENT_TERMS_DAYS: Record<Currency, number> = { USD: 30, EUR: 30, GBP: 30, KWD: 14 };

/** Small seeded PRNG so the sample data is the same on every run. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateInvoices(today: Date, count = 56): Invoice[] {
  const random = mulberry32(2041);
  const pick = (max: number) => Math.floor(random() * max);
  const todayISO = toISODate(today);
  const list: Invoice[] = [];

  for (let i = 0; i < count; i++) {
    const customer = customers[(i * 7) % customers.length];
    const currency = customer.currency;
    const issued = addDays(today, -(i * 3 + pick(3)));
    const due = addDays(issued, PAYMENT_TERMS_DAYS[currency]);
    const catalog = CATALOG[currency];

    const lines: LineItem[] = [];
    const lineCount = 1 + pick(3);
    for (let j = 0; j < lineCount; j++) {
      const [description, unitPrice] = catalog[(i + j * 2) % catalog.length];
      const quantity = unitPrice > 1000 ? 1 : 1 + pick(currency === "KWD" ? 24 : 12);
      lines.push({ description, quantity, unitPrice });
    }

    const issuedAt = toISODate(issued);
    const dueAt = toISODate(due);
    let status: InvoiceStatus = "sent";
    let paidAt: string | undefined;

    if (i < 3) {
      status = "draft";
    } else if (i === 17) {
      status = "void";
    } else if (dueAt >= todayISO) {
      const paid = toISODate(addDays(issued, 2 + pick(8)));
      if (random() < 0.3 && paid <= todayISO) {
        status = "paid";
        paidAt = paid;
      }
    } else if (random() < 0.74) {
      const late = random() < 0.2;
      const paid = toISODate(late ? addDays(due, 1 + pick(9)) : addDays(due, -pick(10)));
      status = "paid";
      paidAt = paid > todayISO ? todayISO : paid;
    }

    list.push({
      id: `inv_${(2100 - i).toString(36)}`,
      number: `INV-${2100 - i}`,
      customerId: customer.id,
      currency,
      issuedAt,
      dueAt,
      paidAt,
      status,
      taxRate: TAX_RATE[currency],
      lines,
    });
  }

  return list;
}

export const invoices: Invoice[] = generateInvoices(new Date());

export function findInvoice(id: string): Invoice | undefined {
  return invoices.find((invoice) => invoice.id === id);
}
