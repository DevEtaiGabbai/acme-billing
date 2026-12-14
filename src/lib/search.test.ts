import { describe, expect, it } from "vitest";
import { customers } from "@/data/customers";
import { searchCustomers } from "./search";

describe("searchCustomers", () => {
  it("returns everyone for an empty query", () => {
    expect(searchCustomers(customers, "  ")).toHaveLength(customers.length);
  });

  it("matches part of a name", () => {
    expect(searchCustomers(customers, "Freight").map((c) => c.name)).toEqual(["Kuwait Freight Co."]);
  });
});
