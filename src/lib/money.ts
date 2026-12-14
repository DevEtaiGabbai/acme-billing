export type Currency = "USD" | "EUR" | "GBP" | "KWD";

export const CURRENCIES: Currency[] = ["USD", "EUR", "GBP", "KWD"];

/** Approximate rates for the dashboard's USD totals. Updated by hand. */
const USD_PER_UNIT: Record<Currency, number> = {
  USD: 1,
  EUR: 1.08,
  GBP: 1.27,
  KWD: 3.25,
};

export type LineItem = {
  description: string;
  quantity: number;
  unitPrice: number;
};

export type Totals = {
  subtotal: number;
  tax: number;
  total: number;
};

/** Rounds an amount to cents. */
export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function invoiceTotals(lines: LineItem[], taxRate: number): Totals {
  const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0));
  const tax = roundMoney(subtotal * taxRate);
  return { subtotal, tax, total: roundMoney(subtotal + tax) };
}

export function formatMoney(amount: number, currency: Currency): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function toUSD(amount: number, currency: Currency): number {
  return amount * USD_PER_UNIT[currency];
}

/** "$184,210" style, for headline numbers. */
export function formatUSD(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
