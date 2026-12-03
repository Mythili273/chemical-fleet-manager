export type TripStatus = "Pending" | "In Transit" | "Delivered" | "Cancelled";
export type PaymentStatus = "Pending" | "Received";

export interface Driver {
  name: string;
  phone: string;
  license: string;
  experience?: string;
}

export interface Lorry {
  id: string;
  registration: string;
  model: string;
  capacity: string;
  tankType?: string;
  chemicalGrade?: string;
  image?: string;
  driver: Driver;
}

export interface TripEnquiry {
  id: string;
  reference: string;
  loadingCompany: string;
  loadingLocation: string;
  deliveryCompany: string;
  deliveryLocation: string;
  chemical: string;
  quantity: number;
  unit: "Litres" | "Kg";
  preferredLorryId: string;
  preferredDate: string;
  contactName: string;
  phone: string;
  email: string;
  notes: string;
  createdAt: string;
}

export interface CompanyDetails {
  name: string;
  brandSubtitle: string;
  tagline: string;
  gstin: string;
  hazmatPermit: string;
  address: string;
  city: string;
  phone: string;
  emergencyPhone: string;
  email: string;
  workingHours: string;
  establishedYear: string;
  directorName: string;
}

export interface Trip {
  id: string;
  tripNumber: string;
  pickupCompany: string;
  pickupLocation?: string;
  deliveryCompany: string;
  deliveryLocation?: string;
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
  driverSalary?: number;
  maintenance?: number;
  other: number;
}

export interface TransportData {
  trips: Trip[];
  lorries: Lorry[];
  company?: CompanyDetails;
}

export const defaultCompanyDetails: CompanyDetails = {
  name: "ChemLine Logistics",
  brandSubtitle: "My Transport Manager",
  tagline: "Certified Bulk Chemical Tanker & Industrial Freight Operations",
  gstin: "33AABCC4821M1Z7",
  hazmatPermit: "PESO-TN-CHM-2026-084",
  address: "Plot 42, SIPCOT Industrial Corridor, Ranipet",
  city: "Chennai & Ranipet, Tamil Nadu 632403",
  phone: "+91 44 2815 6420",
  emergencyPhone: "+91 98430 11200",
  email: "dispatch@chemlinelogistics.in",
  workingHours: "Mon – Sat, 06:00 AM – 10:00 PM (24/7 Live Dispatch)",
  establishedYear: "2016",
  directorName: "Arjun Kumar",
};

export const lorries: Lorry[] = [
  {
    id: "lorry-1",
    registration: "TN 38 AQ 7241",
    model: "Tata LPT 1918",
    capacity: "18,000 L tanker",
    tankType: "SS-316L Insulated Chemical Tanker",
    chemicalGrade: "Alkalis, Caustic Soda & Phosphoric Acid",
    image: "/images/lorry-tata-tanker.jpg",
    driver: {
      name: "Murugan Raja",
      phone: "+91 98430 21876",
      license: "TN-3820160012841",
      experience: "11 yrs Hazmat Certified",
    },
  },
  {
    id: "lorry-2",
    registration: "TN 72 BD 1936",
    model: "BharatBenz 2823R",
    capacity: "24,000 L tanker",
    tankType: "Rubber-Lined Acid & Peroxide Carrier",
    chemicalGrade: "Hydrogen Peroxide, HCl & Solvents",
    image: "/images/lorry-bharatbenz-tanker.jpg",
    driver: {
      name: "Senthil Kumar",
      phone: "+91 97882 46013",
      license: "TN-7220190007632",
      experience: "8 yrs Bulk Tanker Specialist",
    },
  },
  {
    id: "lorry-3",
    registration: "TN 59 CZ 4802",
    model: "Ashok Leyland 1920",
    capacity: "16,000 Kg carrier",
    tankType: "HDPE Drum & ISO Chemical Container",
    chemicalGrade: "Sodium Hypochlorite, Silicate & Flakes",
    image: "/images/lorry-ashok-carrier.jpg",
    driver: {
      name: "Karthik Vel",
      phone: "+91 99524 73108",
      license: "TN-5920210019457",
      experience: "6 yrs Industrial Freight",
    },
  },
];

export const sampleTrips: Trip[] = [
  {
    id: "trip-1048",
    tripNumber: "TR-1048",
    pickupCompany: "Shree Chem Industries",
    pickupLocation: "Manali Petrochem Zone, Chennai",
    deliveryCompany: "Apex Agro Solutions",
    deliveryLocation: "SIPCOT Industrial Estate, Hosur",
    chemical: "Caustic Soda Lye",
    quantity: 12000,
    unit: "Litres",
    date: "2026-12-02",
    lorryId: "lorry-1",
    status: "In Transit",
    payment: 48000,
    paymentStatus: "Pending",
    diesel: 10500,
    toll: 1400,
    driverSalary: 2800,
    maintenance: 1100,
    other: 600,
  },
  {
    id: "trip-1047",
    tripNumber: "TR-1047",
    pickupCompany: "Southern PetroChem",
    pickupLocation: "Tuticorin Port Terminal",
    deliveryCompany: "Nova Textile Mills",
    deliveryLocation: "Perundurai Textile Park, Erode",
    chemical: "Hydrogen Peroxide",
    quantity: 9500,
    unit: "Litres",
    date: "2026-12-01",
    lorryId: "lorry-2",
    status: "In Transit",
    payment: 42500,
    paymentStatus: "Pending",
    diesel: 9200,
    toll: 1150,
    driverSalary: 2500,
    maintenance: 950,
    other: 450,
  },
  {
    id: "trip-1046",
    tripNumber: "TR-1046",
    pickupCompany: "Shree Chem Industries",
    pickupLocation: "Manali Petrochem Zone, Chennai",
    deliveryCompany: "Orbit Papers Ltd.",
    deliveryLocation: "Pugalur Paper Corridor, Karur",
    chemical: "Sodium Hypochlorite",
    quantity: 8000,
    unit: "Litres",
    date: "2026-12-03",
    lorryId: "lorry-3",
    status: "Pending",
    payment: 36500,
    paymentStatus: "Pending",
    diesel: 7800,
    toll: 900,
    driverSalary: 2200,
    maintenance: 750,
    other: 300,
  },
  {
    id: "trip-1045",
    tripNumber: "TR-1045",
    pickupCompany: "Kaveri Chemicals",
    pickupLocation: "Mettur Chemical Hub, Salem",
    deliveryCompany: "Zenith Detergents",
    deliveryLocation: "Ambattur Industrial Estate, Chennai",
    chemical: "Sulphuric Acid",
    quantity: 6000,
    unit: "Kg",
    date: "2026-12-05",
    lorryId: "lorry-1",
    status: "Pending",
    payment: 39000,
    paymentStatus: "Pending",
    diesel: 8500,
    toll: 1000,
    driverSalary: 2400,
    maintenance: 800,
    other: 350,
  },
  {
    id: "trip-1044",
    tripNumber: "TR-1044",
    pickupCompany: "Southern PetroChem",
    pickupLocation: "Ennore Chemical Terminal, Chennai",
    deliveryCompany: "Apex Agro Solutions",
    deliveryLocation: "SIPCOT Industrial Estate, Hosur",
    chemical: "Methanol",
    quantity: 14000,
    unit: "Litres",
    date: "2026-12-01",
    lorryId: "lorry-3",
    status: "Delivered",
    payment: 51000,
    paymentStatus: "Received",
    diesel: 11200,
    toll: 1550,
    driverSalary: 3000,
    maintenance: 1200,
    other: 700,
  },
  {
    id: "trip-1043",
    tripNumber: "TR-1043",
    pickupCompany: "Shree Chem Industries",
    pickupLocation: "Manali Petrochem Zone, Chennai",
    deliveryCompany: "Nova Textile Mills",
    deliveryLocation: "Tiruppur Process Cluster",
    chemical: "Caustic Soda Flakes",
    quantity: 10000,
    unit: "Kg",
    date: "2026-11-28",
    lorryId: "lorry-1",
    status: "Delivered",
    payment: 46500,
    paymentStatus: "Received",
    diesel: 10100,
    toll: 1350,
    driverSalary: 2700,
    maintenance: 1050,
    other: 550,
  },
  {
    id: "trip-1042",
    tripNumber: "TR-1042",
    pickupCompany: "Kaveri Chemicals",
    pickupLocation: "Mettur Chemical Hub, Salem",
    deliveryCompany: "Orbit Papers Ltd.",
    deliveryLocation: "Pugalur Paper Corridor, Karur",
    chemical: "Hydrochloric Acid",
    quantity: 11000,
    unit: "Litres",
    date: "2026-11-24",
    lorryId: "lorry-2",
    status: "Delivered",
    payment: 44000,
    paymentStatus: "Pending",
    diesel: 9700,
    toll: 1250,
    driverSalary: 2600,
    maintenance: 900,
    other: 400,
  },
  {
    id: "trip-1041",
    tripNumber: "TR-1041",
    pickupCompany: "Southern PetroChem",
    pickupLocation: "Tuticorin Port Terminal",
    deliveryCompany: "Zenith Detergents",
    deliveryLocation: "Sriperumbudur Logistics Park",
    chemical: "Linear Alkyl Benzene",
    quantity: 13500,
    unit: "Litres",
    date: "2026-11-18",
    lorryId: "lorry-3",
    status: "Delivered",
    payment: 49500,
    paymentStatus: "Received",
    diesel: 10800,
    toll: 1450,
    driverSalary: 2900,
    maintenance: 1300,
    other: 800,
  },
  {
    id: "trip-1040",
    tripNumber: "TR-1040",
    pickupCompany: "Shree Chem Industries",
    pickupLocation: "Cuddalore SIPCOT Phase II",
    deliveryCompany: "Apex Agro Solutions",
    deliveryLocation: "SIPCOT Industrial Estate, Hosur",
    chemical: "Phosphoric Acid",
    quantity: 7500,
    unit: "Kg",
    date: "2026-11-12",
    lorryId: "lorry-1",
    status: "Delivered",
    payment: 41000,
    paymentStatus: "Received",
    diesel: 8900,
    toll: 1100,
    driverSalary: 2400,
    maintenance: 850,
    other: 450,
  },
  {
    id: "trip-1039",
    tripNumber: "TR-1039",
    pickupCompany: "Kaveri Chemicals",
    pickupLocation: "Mettur Chemical Hub, Salem",
    deliveryCompany: "Nova Textile Mills",
    deliveryLocation: "Perundurai Textile Park, Erode",
    chemical: "Acetic Acid",
    quantity: 10500,
    unit: "Litres",
    date: "2026-10-26",
    lorryId: "lorry-2",
    status: "Delivered",
    payment: 45500,
    paymentStatus: "Received",
    diesel: 9900,
    toll: 1300,
    driverSalary: 2650,
    maintenance: 1100,
    other: 600,
  },
  {
    id: "trip-1038",
    tripNumber: "TR-1038",
    pickupCompany: "Southern PetroChem",
    pickupLocation: "Ennore Chemical Terminal, Chennai",
    deliveryCompany: "Orbit Papers Ltd.",
    deliveryLocation: "Pugalur Paper Corridor, Karur",
    chemical: "Sodium Silicate",
    quantity: 9000,
    unit: "Kg",
    date: "2026-10-18",
    lorryId: "lorry-3",
    status: "Delivered",
    payment: 38500,
    paymentStatus: "Pending",
    diesel: 8200,
    toll: 950,
    driverSalary: 2250,
    maintenance: 780,
    other: 350,
  },
  {
    id: "trip-1037",
    tripNumber: "TR-1037",
    pickupCompany: "Shree Chem Industries",
    pickupLocation: "Manali Petrochem Zone, Chennai",
    deliveryCompany: "Zenith Detergents",
    deliveryLocation: "Ambattur Industrial Estate, Chennai",
    chemical: "Caustic Soda Lye",
    quantity: 12500,
    unit: "Litres",
    date: "2026-10-09",
    lorryId: "lorry-1",
    status: "Delivered",
    payment: 47500,
    paymentStatus: "Received",
    diesel: 10300,
    toll: 1400,
    driverSalary: 2750,
    maintenance: 1000,
    other: 500,
  },
  {
    id: "trip-1036",
    tripNumber: "TR-1036",
    pickupCompany: "Kaveri Chemicals",
    pickupLocation: "Mettur Chemical Hub, Salem",
    deliveryCompany: "Apex Agro Solutions",
    deliveryLocation: "SIPCOT Industrial Estate, Hosur",
    chemical: "Hydrogen Peroxide",
    quantity: 8500,
    unit: "Litres",
    date: "2026-09-22",
    lorryId: "lorry-2",
    status: "Delivered",
    payment: 40500,
    paymentStatus: "Received",
    diesel: 8700,
    toll: 1050,
    driverSalary: 2350,
    maintenance: 920,
    other: 400,
  },
  {
    id: "trip-1035",
    tripNumber: "TR-1035",
    pickupCompany: "Southern PetroChem",
    pickupLocation: "Cuddalore SIPCOT Phase II",
    deliveryCompany: "Nova Textile Mills",
    deliveryLocation: "Tiruppur Process Cluster",
    chemical: "Sulphuric Acid",
    quantity: 7000,
    unit: "Kg",
    date: "2026-09-14",
    lorryId: "lorry-3",
    status: "Delivered",
    payment: 37500,
    paymentStatus: "Received",
    diesel: 7900,
    toll: 900,
    driverSalary: 2200,
    maintenance: 740,
    other: 300,
  },
  {
    id: "trip-1034",
    tripNumber: "TR-1034",
    pickupCompany: "Shree Chem Industries",
    pickupLocation: "Manali Petrochem Zone, Chennai",
    deliveryCompany: "Orbit Papers Ltd.",
    deliveryLocation: "Pugalur Paper Corridor, Karur",
    chemical: "Methanol",
    quantity: 13000,
    unit: "Litres",
    date: "2026-09-06",
    lorryId: "lorry-1",
    status: "Delivered",
    payment: 46000,
    paymentStatus: "Received",
    diesel: 10000,
    toll: 1300,
    driverSalary: 2600,
    maintenance: 980,
    other: 550,
  },
  {
    id: "trip-1033",
    tripNumber: "TR-1033",
    pickupCompany: "Kaveri Chemicals",
    pickupLocation: "Mettur Chemical Hub, Salem",
    deliveryCompany: "Zenith Detergents",
    deliveryLocation: "Sriperumbudur Logistics Park",
    chemical: "Sodium Hypochlorite",
    quantity: 6500,
    unit: "Litres",
    date: "2026-11-04",
    lorryId: "lorry-2",
    status: "Cancelled",
    payment: 0,
    paymentStatus: "Pending",
    diesel: 0,
    toll: 0,
    driverSalary: 0,
    maintenance: 0,
    other: 0,
  },
];

export const sampleData: TransportData = {
  trips: sampleTrips,
  lorries,
  company: defaultCompanyDetails,
};

export function isBillableTrip(trip: Pick<Trip, "status">) {
  return trip.status !== "Cancelled";
}

export function tripExpenses(
  trip: Pick<Trip, "diesel" | "toll" | "other" | "driverSalary" | "maintenance">,
) {
  return (
    (trip.diesel || 0) +
    (trip.toll || 0) +
    (trip.driverSalary ?? 0) +
    (trip.maintenance ?? 0) +
    (trip.other || 0)
  );
}

export function tripProfit(
  trip: Pick<Trip, "payment" | "diesel" | "toll" | "other" | "driverSalary" | "maintenance">,
) {
  return (trip.payment || 0) - tripExpenses(trip);
}

export function getExpenseBreakdown(trips: Trip[]) {
  const active = trips.filter(isBillableTrip);
  const diesel = active.reduce((sum, trip) => sum + (trip.diesel || 0), 0);
  const toll = active.reduce((sum, trip) => sum + (trip.toll || 0), 0);
  const driverSalary = active.reduce((sum, trip) => sum + (trip.driverSalary ?? 0), 0);
  const maintenance = active.reduce((sum, trip) => sum + (trip.maintenance ?? 0), 0);
  const other = active.reduce((sum, trip) => sum + (trip.other || 0), 0);
  const total = diesel + toll + driverSalary + maintenance + other;
  return { diesel, toll, driverSalary, maintenance, other, total };
}

export function getLorryAvailability(lorryId: string, trips: Trip[]) {
  const lorryTrips = trips.filter((trip) => trip.lorryId === lorryId);
  const currentTrip = lorryTrips.find((trip) => trip.status === "In Transit");
  const nextTrip = lorryTrips.find((trip) => trip.status === "Pending");
  const status = currentTrip ? "On Trip" : nextTrip ? "Scheduled" : "Available";
  return { status, currentTrip, nextTrip, lorryTrips } as const;
}

export function getPaymentDisplayLabel(status: PaymentStatus) {
  return status === "Received" ? "Paid" : "Pending";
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
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

export function monthLabel(month: string) {
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(
    new Date(`${month}-01T12:00:00`),
  );
}

export function getMonthlySeries(trips: Trip[]) {
  const months = new Map<
    string,
    { month: string; label: string; income: number; expenses: number; profit: number }
  >();
  for (const trip of trips) {
    if (!isBillableTrip(trip)) continue;
    const month = trip.date.slice(0, 7);
    const current = months.get(month) ?? {
      month,
      label: new Intl.DateTimeFormat("en-IN", { month: "short" }).format(
        new Date(`${month}-01T12:00:00`),
      ),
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
