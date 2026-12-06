import { describe, expect, it } from "vitest";

import {
  DEFAULT_LORRY_IMAGE,
  defaultCompanyDetails,
  getExpenseBreakdown,
  getLorryAvailability,
  getMonthlySeries,
  normalizeCompanyDetails,
  normalizeLocalImagePath,
  sampleTrips,
  type Trip,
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

  it("has no seeded demo sample trips", () => {
    expect(sampleTrips).toEqual([]);
  });

  it("derives lorry availability accurately from active and pending trips", () => {
    const base: Trip = {
      id: "trip-1",
      tripNumber: "TR-100",
      pickupCompany: "A",
      deliveryCompany: "B",
      chemical: "C",
      quantity: 1000,
      unit: "Litres",
      date: "2026-12-04",
      lorryId: "lorry-1",
      status: "In Transit",
      paymentStatus: "Pending",
      payment: 50000,
      diesel: 10000,
      toll: 1500,
      other: 500,
    };
    const trips: Trip[] = [
      base,
      { ...base, id: "trip-2", tripNumber: "TR-101", lorryId: "lorry-2", status: "In Transit" },
      { ...base, id: "trip-3", tripNumber: "TR-102", lorryId: "lorry-3", status: "Pending" },
    ];
    expect(getLorryAvailability("lorry-1", trips).status).toBe("On Trip");
    expect(getLorryAvailability("lorry-2", trips).status).toBe("On Trip");
    expect(getLorryAvailability("lorry-3", trips).status).toBe("Scheduled");
  });

  it("normalizes legacy .png local asset paths to valid .jpg images", () => {
    expect(normalizeLocalImagePath("/images/lorry-ashok-carrier.png")).toBe(
      "/images/lorry-ashok-carrier.jpg",
    );
    expect(normalizeLocalImagePath("/images/lorry-tata-tanker.png")).toBe(
      "/images/lorry-tata-tanker.jpg",
    );
    expect(normalizeLocalImagePath("/images/lorry-bharatbenz-tanker.png")).toBe(
      "/images/lorry-bharatbenz-tanker.jpg",
    );
    expect(normalizeLocalImagePath("images/hero-chemical-tanker.png")).toBe(
      "/images/hero-chemical-tanker.jpg",
    );
    expect(normalizeLocalImagePath("/images/chemical-plant-loading.png")).toBe(
      "/images/chemical-plant-loading.jpg",
    );
    expect(normalizeLocalImagePath("")).toBe(DEFAULT_LORRY_IMAGE);
    expect(normalizeLocalImagePath("/images/lorry-tata-tanker.jpg")).toBe(
      "/images/lorry-tata-tanker.jpg",
    );
  });

  it("uses updated company contact defaults and migrates legacy contact details", () => {
    expect(defaultCompanyDetails.phone).toBe("+91 7339365686");
    expect(defaultCompanyDetails.email).toBe("kumarkanagavalli@gmail.com");

    const migrated = normalizeCompanyDetails({
      phone: "+91 44 2815 6420",
      email: "dispatch@chemlinelogistics.in",
    });
    expect(migrated.phone).toBe("+91 7339365686");
    expect(migrated.email).toBe("kumarkanagavalli@gmail.com");
  });
});
