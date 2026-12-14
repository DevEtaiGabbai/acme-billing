import type { Customer } from "@/data/customers";

export function searchCustomers(list: Customer[], query: string): Customer[] {
  const q = query.trim();
  if (!q) return list;
  return list.filter((customer) => customer.name.includes(q));
}
