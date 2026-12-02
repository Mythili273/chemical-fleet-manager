export type TripStatus = "Pending" | "In Transit" | "Delivered";
export type PaymentStatus = "Pending" | "Received";

export interface Driver {
  name: string;
  phone: string;
  license: string;
}

export interface Lorry {
  id: string;
  registration: string;
  model: string;
  capacity: string;
  driver: Driver;
}

export interface Trip {
  id: string;
  tripNumber: string;
  pickupCompany: string;
  deliveryCompany: string;
  chemical: string;
  quantity: number;
  unit: "Litres" | "Kg";
  date: string;
  lorryId: string;
  status: TripStatus;
  payment: number;
  paymentStatus: PaymentStatus;
  diesel: number;
  toll: number;
  other: number;
}

export interface TransportData {
  trips: Trip[];
  lorries: Lorry[];
}

export const lorries: Lorry[] = [
  {
    id: "lorry-1",
    registration: "TN 38 AQ 7241",
    model: "Tata LPT 1918",
    capacity: "18,000 L tanker",
    driver: { name: "Murugan Raja", phone: "+91 98430 21876", license: "TN-3820160012841" },
  },
  {
    id: "lorry-2",
    registration: "TN 72 BD 1936",
    model: "BharatBenz 2823R",
    capacity: "24,000 L tanker",
    driver: { name: "Senthil Kumar", phone: "+91 97882 46013", license: "TN-7220190007632" },
  },
  {
    id: "lorry-3",
    registration: "TN 59 CZ 4802",
    model: "Ashok Leyland 1920",
    capacity: "16,000 Kg carrier",
    driver: { name: "Karthik Vel", phone: "+91 99524 73108", license: "TN-5920210019457" },
  },
];

export const sampleTrips: Trip[] = [
  { id: "trip-1048", tripNumber: "TR-1048", pickupCompany: "Shree Chem Industries", deliveryCompany: "Apex Agro Solutions", chemical: "Caustic Soda Lye", quantity: 12000, unit: "Litres", date: "2026-12-02", lorryId: "lorry-1", status: "In Transit", payment: 48000, paymentStatus: "Pending", diesel: 10500, toll: 1400, other: 600 },
  { id: "trip-1047", tripNumber: "TR-1047", pickupCompany: "Southern PetroChem", deliveryCompany: "Nova Textile Mills", chemical: "Hydrogen Peroxide", quantity: 9500, unit: "Litres", date: "2026-12-01", lorryId: "lorry-2", status: "In Transit", payment: 42500, paymentStatus: "Pending", diesel: 9200, toll: 1150, other: 450 },
  { id: "trip-1046", tripNumber: "TR-1046", pickupCompany: "Shree Chem Industries", deliveryCompany: "Orbit Papers Ltd.", chemical: "Sodium Hypochlorite", quantity: 8000, unit: "Litres", date: "2026-12-03", lorryId: "lorry-3", status: "Pending", payment: 36500, paymentStatus: "Pending", diesel: 7800, toll: 900, other: 300 },
  { id: "trip-1045", tripNumber: "TR-1045", pickupCompany: "Kaveri Chemicals", deliveryCompany: "Zenith Detergents", chemical: "Sulphuric Acid", quantity: 6000, unit: "Kg", date: "2026-12-05", lorryId: "lorry-1", status: "Pending", payment: 39000, paymentStatus: "Pending", diesel: 8500, toll: 1000, other: 350 },
  { id: "trip-1044", tripNumber: "TR-1044", pickupCompany: "Southern PetroChem", deliveryCompany: "Apex Agro Solutions", chemical: "Methanol", quantity: 14000, unit: "Litres", date: "2026-12-01", lorryId: "lorry-3", status: "Delivered", payment: 51000, paymentStatus: "Received", diesel: 11200, toll: 1550, other: 700 },
  { id: "trip-1043", tripNumber: "TR-1043", pickupCompany: "Shree Chem Industries", deliveryCompany: "Nova Textile Mills", chemical: "Caustic Soda Flakes", quantity: 10000, unit: "Kg", date: "2026-11-28", lorryId: "lorry-1", status: "Delivered", payment: 46500, paymentStatus: "Received", diesel: 10100, toll: 1350, other: 550 },
  { id: "trip-1042", tripNumber: "TR-1042", pickupCompany: "Kaveri Chemicals", deliveryCompany: "Orbit Papers Ltd.", chemical: "Hydrochloric Acid", quantity: 11000, unit: "Litres", date: "2026-11-24", lorryId: "lorry-2", status: "Delivered", payment: 44000, paymentStatus: "Pending", diesel: 9700, toll: 1250, other: 400 },
  { id: "trip-1041", tripNumber: "TR-1041", pickupCompany: "Southern PetroChem", deliveryCompany: "Zenith Detergents", chemical: "Linear Alkyl Benzene", quantity: 13500, unit: "Litres", date: "2026-11-18", lorryId: "lorry-3", status: "Delivered", payment: 49500, paymentStatus: "Received", diesel: 10800, toll: 1450, other: 800 },
  { id: "trip-1040", tripNumber: "TR-1040", pickupCompany: "Shree Chem Industries", deliveryCompany: "Apex Agro Solutions", chemical: "Phosphoric Acid", quantity: 7500, unit: "Kg", date: "2026-11-12", lorryId: "lorry-1", status: "Delivered", payment: 41000, paymentStatus: "Received", diesel: 8900, toll: 1100, other: 450 },
  { id: "trip-1039", tripNumber: "TR-1039", pickupCompany: "Kaveri Chemicals", deliveryCompany: "Nova Textile Mills", chemical: "Acetic Acid", quantity: 10500, unit: "Litres", date: "2026-10-26", lorryId: "lorry-2", status: "Delivered", payment: 45500, paymentStatus: "Received", diesel: 9900, toll: 1300, other: 600 },
  { id: "trip-1038", tripNumber: "TR-1038", pickupCompany: "Southern PetroChem", deliveryCompany: "Orbit Papers Ltd.", chemical: "Sodium Silicate", quantity: 9000, unit: "Kg", date: "2026-10-18", lorryId: "lorry-3", status: "Delivered", payment: 38500, paymentStatus: "Pending", diesel: 8200, toll: 950, other: 350 },
  { id: "trip-1037", tripNumber: "TR-1037", pickupCompany: "Shree Chem Industries", deliveryCompany: "Zenith Detergents", chemical: "Caustic Soda Lye", quantity: 12500, unit: "Litres", date: "2026-10-09", lorryId: "lorry-1", status: "Delivered", payment: 47500, paymentStatus: "Received", diesel: 10300, toll: 1400, other: 500 },
  { id: "trip-1036", tripNumber: "TR-1036", pickupCompany: "Kaveri Chemicals", deliveryCompany: "Apex Agro Solutions", chemical: "Hydrogen Peroxide", quantity: 8500, unit: "Litres", date: "2026-09-22", lorryId: "lorry-2", status: "Delivered", payment: 40500, paymentStatus: "Received", diesel: 8700, toll: 1050, other: 400 },
  { id: "trip-1035", tripNumber: "TR-1035", pickupCompany: "Southern PetroChem", deliveryCompany: "Nova Textile Mills", chemical: "Sulphuric Acid", quantity: 7000, unit: "Kg", date: "2026-09-14", lorryId: "lorry-3", status: "Delivered", payment: 37500, paymentStatus: "Received", diesel: 7900, toll: 900, other: 300 },
  { id: "trip-1034", tripNumber: "TR-1034", pickupCompany: "Shree Chem Industries", deliveryCompany: "Orbit Papers Ltd.", chemical: "Methanol", quantity: 13000, unit: "Litres", date: "2026-09-06", lorryId: "lorry-1", status: "Delivered", payment: 46000, paymentStatus: "Received", diesel: 10000, toll: 1300, other: 550 },
];

export const sampleData: TransportData = { trips: sampleTrips, lorries };

export function tripExpenses(trip: Pick<Trip, "diesel" | "toll" | "other">) {
  return trip.diesel + trip.toll + trip.other;
}

export function tripProfit(trip: Pick<Trip, "payment" | "diesel" | "toll" | "other">) {
  return trip.payment - tripExpenses(trip);
}

export function formatMoney(value: number, compact = false) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
    notation: compact ? "compact" : "standard",
  }).format(value);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(
    new Date(`${date}T12:00:00`),
  );
}

export function monthLabel(month: string) {
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(
    new Date(`${month}-01T12:00:00`),
  );
}

export function getMonthlySeries(trips: Trip[]) {
  const months = new Map<string, { month: string; label: string; income: number; expenses: number; profit: number }>();
  for (const trip of trips) {
    const month = trip.date.slice(0, 7);
    const current = months.get(month) ?? {
      month,
      label: new Intl.DateTimeFormat("en-IN", { month: "short" }).format(new Date(`${month}-01T12:00:00`)),
      income: 0,
      expenses: 0,
      profit: 0,
    };
    current.income += trip.payment;
    current.expenses += tripExpenses(trip);
    current.profit += tripProfit(trip);
    months.set(month, current);
  }
  return [...months.values()].sort((a, b) => a.month.localeCompare(b.month));
}

export function getLorry(trip: Trip, fleet: Lorry[]) {
  return fleet.find((lorry) => lorry.id === trip.lorryId);
}
