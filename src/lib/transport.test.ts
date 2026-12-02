import { describe, expect, it } from "vitest";

import { getMonthlySeries, tripExpenses, tripProfit } from "./transport";

describe("transport calculations", () => {
  it("calculates profit as fixed payment minus diesel, toll and other expenses", () => {
    const trip = { payment: 50000, diesel: 12000, toll: 1800, other: 700 };
    expect(tripExpenses(trip)).toBe(14500);
    expect(tripProfit(trip)).toBe(35500);
  });

  it("groups trip income, expenses and profit into their calendar month", () => {
    const base = { id: "1", tripNumber: "TR-1", pickupCompany: "A", deliveryCompany: "B", chemical: "C", quantity: 100, unit: "Kg" as const, lorryId: "lorry-1", status: "Delivered" as const, paymentStatus: "Received" as const, diesel: 1000, toll: 200, other: 300 };
    const series = getMonthlySeries([
      { ...base, date: "2026-11-10", payment: 10000 },
      { ...base, id: "2", date: "2026-11-20", payment: 15000 },
    ]);
    expect(series).toHaveLength(1);
    expect(series[0]).toMatchObject({ month: "2026-11", income: 25000, expenses: 3000, profit: 22000 });
  });
});
