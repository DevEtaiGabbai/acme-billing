import type { Customer } from "@/data/customers";

export function searchCustomers(list: Customer[], query: string): Customer[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((customer) =>
    customer.name.toLowerCase().includes(q) || customer.email.toLowerCase().includes(q),
  );
}
