export type TripStatus = "Pending" | "In Transit" | "Delivered" | "Cancelled";
export type PaymentStatus = "Pending" | "Received";
export type EnquiryStatus = "New" | "Pending" | "Resolved";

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
  availabilityOverride?: "Auto" | "Maintenance" | "Inactive";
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
  status?: EnquiryStatus;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  reference: string;
  name: string;
  companyName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  handlingStandard: string;
  active: boolean;
}

export type ServiceIconName = "FlaskConical" | "Droplets" | "Building2" | "PackageCheck" | "Truck";

export interface ServiceOffering {
  id: string;
  categoryId: string;
  tag: string;
  title: string;
  description: string;
  rateLabel: string;
  capacityRange: string;
  image: string;
  iconName: ServiceIconName;
  points: string[];
  active: boolean;
  featured: boolean;
}

export interface WebsiteContent {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroImage: string;
  promoBannerTitle: string;
  promoBannerSubtitle: string;
  introEyebrow: string;
  introTitle: string;
  introDescription: string;
  introImage: string;
  servicesSectionTitle: string;
  trustHighlights: { value: string; label: string }[];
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
  phone: "+91 7339365686",
  emergencyPhone: "+91 98430 11200",
  email: "kumarkanagavalli@gmail.com",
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

export const sampleTrips: Trip[] = [];

export const defaultServiceCategories: ServiceCategory[] = [
  {
    id: "cat-bulk-liquid",
    name: "Bulk Liquid Tankers",
    slug: "bulk-liquid-tankers",
    description:
      "SS-316L and rubber-lined tanker transport for industrial acids, corrosives, and bulk liquids.",
    handlingStandard: "PESO & Hazmat Class 8",
    active: true,
  },
  {
    id: "cat-specialty-liquids",
    name: "Specialty Liquids",
    slug: "specialty-liquids",
    description:
      "Contamination-free dedicated haulage for alkalis, peroxides, and high-purity industrial solvents.",
    handlingStandard: "Purity-Wash Certified",
    active: true,
  },
  {
    id: "cat-b2b-direct",
    name: "Direct B2B Transit",
    slug: "direct-b2b-transit",
    description:
      "Gate-to-gate point-to-point industrial delivery from loading plant directly to receiving factory.",
    handlingStandard: "Sealed Manway & POD",
    active: true,
  },
  {
    id: "cat-packaged-cargo",
    name: "Packaged Cargo",
    slug: "packaged-cargo",
    description:
      "Heavy carrier transport for HDPE chemical drums, IBC totes, and palletized chemical flakes.",
    handlingStandard: "Moisture-Proof Lashing",
    active: true,
  },
];

export const defaultServiceCatalog: ServiceOffering[] = [
  {
    id: "svc-acids",
    categoryId: "cat-bulk-liquid",
    tag: "Bulk Liquid Tankers",
    title: "Industrial Acid & Corrosive Transportation",
    description:
      "Specialized haulage of Sulphuric Acid, Hydrochloric Acid, Phosphoric Acid, and Acetic Acid in rubber-lined and SS-316L stainless steel tankers.",
    rateLabel: "Fixed trip pricing by route & tonnage",
    capacityRange: "18,000 L – 24,000 L",
    image: "/images/lorry-bharatbenz-tanker.jpg",
    iconName: "FlaskConical",
    points: [
      "Corrosion-resistant lining & pressure-tested valves",
      "Sealed top manways and leak-proof discharge manifolds",
      "Compliant with hazardous goods highway regulations",
    ],
    active: true,
    featured: true,
  },
  {
    id: "svc-alkalis",
    categoryId: "cat-specialty-liquids",
    tag: "Specialty Liquids",
    title: "Alkalis, Peroxides & Industrial Solvents",
    description:
      "Dedicated contamination-free transit for Caustic Soda Lye, Hydrogen Peroxide, Methanol, Sodium Hypochlorite, and Linear Alkyl Benzene.",
    rateLabel: "Contract & spot tanker rates",
    capacityRange: "18,000 L – 24,000 L",
    image: "/images/lorry-tata-tanker.jpg",
    iconName: "Droplets",
    points: [
      "Pre-loading tank washout and purity verification",
      "Dedicated vehicle allocation to prevent cross-contamination",
      "Insulated barrel options for temperature-sensitive grades",
    ],
    active: true,
    featured: true,
  },
  {
    id: "svc-b2b-direct",
    categoryId: "cat-b2b-direct",
    tag: "Direct B2B Transit",
    title: "Company-to-Company Direct Delivery",
    description:
      "Point-to-point industrial delivery directly from your loading facility to the buyer plant with zero intermediate warehousing or transshipment.",
    rateLabel: "All-inclusive fixed trip quote",
    capacityRange: "Up to 24,000 L / 16,000 Kg",
    image: "/images/chemical-plant-loading.jpg",
    iconName: "Building2",
    points: [
      "Direct gate-to-gate dispatch scheduling",
      "Fixed pre-agreed trip pricing with no hidden surcharges",
      "Signed Proof of Delivery (POD) upon unloading",
    ],
    active: true,
    featured: true,
  },
  {
    id: "svc-packaged",
    categoryId: "cat-packaged-cargo",
    tag: "Packaged Cargo",
    title: "Drum, IBC Tote & Chemical Flake Logistics",
    description:
      "16,000 Kg heavy carrier service for Caustic Soda Flakes, Sodium Silicate, HDPE chemical drums, and palletized IBC totes.",
    rateLabel: "Per-trip full-truck carrier tariff",
    capacityRange: "Up to 16,000 Kg",
    image: "/images/lorry-ashok-carrier.jpg",
    iconName: "PackageCheck",
    points: [
      "Heavy-duty cargo lashing and moisture-proof tarpaulins",
      "Safe forklift & dock loading coordination",
      "Ideal for medium-volume industrial chemical consignments",
    ],
    active: true,
    featured: false,
  },
];

export const defaultWebsiteContent: WebsiteContent = {
  heroBadge: "PESO Certified • Dedicated 3-Lorry Chemical Fleet",
  heroTitle: "Safe, Reliable Industrial Chemical Transportation",
  heroSubtitle:
    "delivers bulk acids, caustic alkalis, peroxides, and industrial chemicals directly from loading plant to delivery company with specialized tankers and hazmat-certified drivers.",
  heroCtaText: "Get Started",
  heroImage: "/images/hero-chemical-tanker.jpg",
  promoBannerTitle: "Direct Loading Plant to Delivery Company Dispatch",
  promoBannerSubtitle:
    "Book verified bulk chemical tankers with sealed valves, hazmat-trained drivers, and transparent fixed trip pricing.",
  introEyebrow: "About",
  introTitle: "Precision Chemical Logistics Built Around Safety & Punctuality",
  introDescription:
    "bridges chemical manufacturers and industrial consumers across major South Indian manufacturing corridors. We operate our own 3 dedicated lorries so every shipment is handled with strict accountability, sealed valves, and zero third-party delays.",
  introImage: "/images/chemical-plant-loading.jpg",
  servicesSectionTitle: "End-to-End Chemical & Industrial Transport",
  trustHighlights: [
    {
      value: "3 Specialized Lorries",
      label: "SS-316L, Rubber-Lined & Drum Carriers",
    },
    {
      value: "Since 2016",
      label: "Trusted Industrial Chemical Haulage",
    },
    {
      value: "100% Direct Transit",
      label: "Loading Company to Delivery Company",
    },
    {
      value: "24/7 Hazmat Support",
      label: "Control Desk: +91 98430 11200",
    },
  ],
};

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

export const DEFAULT_LORRY_IMAGE = "/images/lorry-tata-tanker.jpg";

const LEGACY_IMAGE_PATH_MAP: Record<string, string> = {
  "/images/lorry-tata-tanker.png": "/images/lorry-tata-tanker.jpg",
  "/images/lorry-bharatbenz-tanker.png": "/images/lorry-bharatbenz-tanker.jpg",
  "/images/lorry-ashok-carrier.png": "/images/lorry-ashok-carrier.jpg",
  "/images/hero-chemical-tanker.png": "/images/hero-chemical-tanker.jpg",
  "/images/chemical-plant-loading.png": "/images/chemical-plant-loading.jpg",
};

/**
 * Normalizes legacy `.png` local asset paths (for example from stale client storage)
 * to the valid `.jpg` files in `public/images/` and falls back safely when empty.
 */
export function normalizeLocalImagePath(
  imagePath: string | undefined,
  fallback = DEFAULT_LORRY_IMAGE,
): string {
  const trimmed = imagePath?.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("data:") || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const withLeadingSlash = trimmed.startsWith("images/") ? `/${trimmed}` : trimmed;
  const [pathname = ""] = withLeadingSlash.split(/(?=[?#])/);
  const mapped = LEGACY_IMAGE_PATH_MAP[pathname.toLowerCase()];
  if (mapped) return mapped;

  return withLeadingSlash;
}

/**
 * Replaces a broken `<img>` source once with a verified local asset, preventing error loops.
 */
export function handleLocalImageError(img: HTMLImageElement, fallback = DEFAULT_LORRY_IMAGE) {
  if (img.dataset["fallbackApplied"] === "true") return;
  img.dataset["fallbackApplied"] = "true";
  img.src = fallback;
}

export const LEGACY_COMPANY_PHONE = "+91 44 2815 6420";
export const LEGACY_COMPANY_EMAIL = "dispatch@chemlinelogistics.in";

/**
 * Merges partial company data with `defaultCompanyDetails` and upgrades
 * legacy default contact values in stale client storage or DB snapshots.
 */
export function normalizeCompanyDetails(company?: Partial<CompanyDetails>): CompanyDetails {
  const merged = company ? { ...defaultCompanyDetails, ...company } : defaultCompanyDetails;
  const trimmedPhone = merged.phone.trim();
  const trimmedEmail = merged.email.trim();
  return {
    ...merged,
    phone:
      !trimmedPhone || trimmedPhone === LEGACY_COMPANY_PHONE
        ? defaultCompanyDetails.phone
        : trimmedPhone,
    email:
      !trimmedEmail || trimmedEmail.toLowerCase() === LEGACY_COMPANY_EMAIL
        ? defaultCompanyDetails.email
        : trimmedEmail,
  };
}

export function getLorry(trip: Trip, fleet: Lorry[]) {
  return fleet.find((lorry) => lorry.id === trip.lorryId);
}
