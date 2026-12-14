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

  it("matches names case-insensitively and trims the query", () => {
    expect(searchCustomers(customers, "  fReIgHt  ").map((c) => c.name)).toEqual(["Kuwait Freight Co."]);
  });

  it("matches email addresses and domains case-insensitively", () => {
    const list = [{ ...customers[1], email: "Accounts@KwFreight.COM.KW" }];
    expect(searchCustomers(list, "ACCOUNTS@")).toEqual(list);
    expect(searchCustomers(list, "kwfreight.com.kw")).toEqual(list);
  });

  it("returns each customer once when both fields match", () => {
    expect(searchCustomers(customers, "freight").map((c) => c.name)).toEqual(["Kuwait Freight Co."]);
  });

  it("returns no customers when neither field matches", () => {
    expect(searchCustomers(customers, "not-a-customer")).toEqual([]);
  });
});
