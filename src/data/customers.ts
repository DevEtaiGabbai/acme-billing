import type { Currency } from "@/lib/money";

export type Customer = {
  id: string;
  name: string;
  email: string;
  country: string;
  currency: Currency;
};

export const customers: Customer[] = [
  { id: "cus_01", name: "Brightline Studio", email: "billing@brightline.studio", country: "United States", currency: "USD" },
  { id: "cus_02", name: "Kuwait Freight Co.", email: "accounts@kwfreight.com.kw", country: "Kuwait", currency: "KWD" },
  { id: "cus_03", name: "Halden & Rowe", email: "finance@haldenrowe.co.uk", country: "United Kingdom", currency: "GBP" },
  { id: "cus_04", name: "Copperleaf Dental", email: "office@copperleafdental.com", country: "United States", currency: "USD" },
  { id: "cus_05", name: "Atelier Moreau", email: "compta@ateliermoreau.fr", country: "France", currency: "EUR" },
  { id: "cus_06", name: "Kestrel Robotics", email: "ap@kestrelrobotics.io", country: "United States", currency: "USD" },
  { id: "cus_07", name: "Bayt Al Qahwa", email: "orders@baytalqahwa.com.kw", country: "Kuwait", currency: "KWD" },
  { id: "cus_08", name: "Oduya Architects", email: "studio@oduya-architects.co.uk", country: "United Kingdom", currency: "GBP" },
  { id: "cus_09", name: "Lumen Physio", email: "admin@lumenphysio.ie", country: "Ireland", currency: "EUR" },
  { id: "cus_10", name: "Pinecrest Veterinary", email: "frontdesk@pinecrestvet.com", country: "United States", currency: "USD" },
  { id: "cus_11", name: "Vossberg Werkzeuge", email: "buchhaltung@vossberg.de", country: "Germany", currency: "EUR" },
  { id: "cus_12", name: "Saltwater Surf School", email: "hello@saltwatersurf.com", country: "United States", currency: "USD" },
  { id: "cus_13", name: "Al Noor Trading", email: "finance@alnoortrading.com.kw", country: "Kuwait", currency: "KWD" },
  { id: "cus_14", name: "Tidewell Accounting", email: "team@tidewell.co.uk", country: "United Kingdom", currency: "GBP" },
  { id: "cus_15", name: "Juniper Learning", email: "billing@juniperlearning.org", country: "United States", currency: "USD" },
  { id: "cus_16", name: "Fennel & Fig Catering", email: "events@fennelandfig.com", country: "United States", currency: "USD" },
];

export const customersById: Record<string, Customer> = Object.fromEntries(
  customers.map((customer) => [customer.id, customer]),
);
