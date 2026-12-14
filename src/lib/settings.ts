export type Settings = {
  company: string;
  currency: string;
  prefix: string;
  terms: string;
};

export const DEFAULT_SETTINGS: Settings = { company: "Acme Inc.", currency: "USD", prefix: "INV-", terms: "30" };
export const SETTINGS_KEY = "acme-billing:settings";

export function loadSettings(): Settings {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (!stored) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return DEFAULT_SETTINGS;

    return {
      company: typeof parsed.company === "string" ? parsed.company : DEFAULT_SETTINGS.company,
      currency: typeof parsed.currency === "string" ? parsed.currency : DEFAULT_SETTINGS.currency,
      prefix: typeof parsed.prefix === "string" ? parsed.prefix : DEFAULT_SETTINGS.prefix,
      terms: typeof parsed.terms === "string" ? parsed.terms : DEFAULT_SETTINGS.terms,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
