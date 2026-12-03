import { describe, expect, it } from "vitest";

import {
  getExpenseBreakdown,
  getLorryAvailability,
  getMonthlySeries,
  sampleTrips,
  tripExpenses,
  tripProfit,
} from "./transport";

describe("transport calculations", () => {
  it("calculates profit as fixed payment minus diesel, toll and other expenses", () => {
    const trip = { payment: 50000, diesel: 12000, toll: 1800, other: 700 };
    expect(tripExpenses(trip)).toBe(14500);
    expect(tripProfit(trip)).toBe(35500);
  });

  it("includes driverSalary and maintenance in tripExpenses and expense breakdown", () => {
    const trip = {
      payment: 60000,
      diesel: 10000,
      toll: 1500,
      driverSalary: 2500,
      maintenance: 1000,
      other: 500,
    };
    expect(tripExpenses(trip)).toBe(15500);
    expect(tripProfit(trip)).toBe(44500);

    const breakdown = getExpenseBreakdown([
      {
        id: "1",
        tripNumber: "TR-1",
        pickupCompany: "A",
        deliveryCompany: "B",
        chemical: "Acid",
        quantity: 1000,
        unit: "Litres",
        date: "2026-12-01",
        lorryId: "lorry-1",
        status: "Delivered",
        paymentStatus: "Received",
        ...trip,
      },
      {
        id: "2",
        tripNumber: "TR-2",
        pickupCompany: "A",
        deliveryCompany: "B",
        chemical: "Acid",
        quantity: 1000,
        unit: "Litres",
        date: "2026-12-02",
        lorryId: "lorry-1",
        status: "Cancelled",
        paymentStatus: "Pending",
        payment: 20000,
        diesel: 5000,
        toll: 500,
        driverSalary: 1000,
        maintenance: 500,
        other: 100,
      },
    ]);

    expect(breakdown).toEqual({
      diesel: 10000,
      toll: 1500,
      driverSalary: 2500,
      maintenance: 1000,
      other: 500,
      total: 15500,
    });
  });

  it("groups trip income, expenses and profit into their calendar month and excludes Cancelled trips", () => {
    const base = {
      id: "1",
      tripNumber: "TR-1",
      pickupCompany: "A",
      deliveryCompany: "B",
      chemical: "C",
      quantity: 100,
      unit: "Kg" as const,
      lorryId: "lorry-1",
      status: "Delivered" as const,
      paymentStatus: "Received" as const,
      diesel: 1000,
      toll: 200,
      other: 300,
    };
    const series = getMonthlySeries([
      { ...base, date: "2026-11-10", payment: 10000 },
      { ...base, id: "2", date: "2026-11-20", payment: 15000 },
      { ...base, id: "3", date: "2026-11-25", status: "Cancelled", payment: 99999 },
    ]);
    expect(series).toHaveLength(1);
    expect(series[0]).toMatchObject({
      month: "2026-11",
      income: 25000,
      expenses: 3000,
      profit: 22000,
    });
  });

  it("derives lorry availability accurately from sample trips", () => {
    expect(getLorryAvailability("lorry-1", sampleTrips).status).toBe("On Trip");
    expect(getLorryAvailability("lorry-2", sampleTrips).status).toBe("On Trip");
    expect(getLorryAvailability("lorry-3", sampleTrips).status).toBe("Scheduled");
  });
});
