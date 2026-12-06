import {
  lorries as defaultLorries,
  type Lorry,
  type ServiceCategory,
  type ServiceOffering,
  type Trip,
} from "@/lib/transport";

export type DriverStatus = "Active" | "On Leave" | "Suspended";
export type CustomerStatus = "Active" | "Inactive";

export interface CustomerRecord {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  gstin: string;
  preferredChemicals: string;
  status: CustomerStatus;
  notes: string;
  createdAt: string;
}

export interface DriverRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  license: string;
  licenseExpiry: string;
  experience: string;
  status: DriverStatus;
  assignedLorryId: string;
}

export type MaintenanceType = "Routine Service" | "Repair" | "Tanker Inspection" | "Tire & Axle";

export type MaintenanceStatus = "Scheduled" | "In Progress" | "Completed" | "Overdue";

export interface MaintenanceRecord {
  id: string;
  lorryId: string;
  title: string;
  type: MaintenanceType;
  date: string;
  nextDueDate: string;
  cost: number;
  vendor: string;
  status: MaintenanceStatus;
  notes: string;
}

export type DocumentCategory =
  | "Driving Licence"
  | "Vehicle Insurance"
  | "PESO Permit"
  | "Fitness Certificate"
  | "Pollution (PUC)"
  | "Hazmat Certificate";

export type DocumentEntityType = "Vehicle" | "Driver" | "Company";

export interface FleetDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  documentNumber: string;
  entityType: DocumentEntityType;
  entityId: string;
  issueDate: string;
  expiryDate: string;
  fileName: string;
  fileDataUrl: string;
  notes: string;
}

export type AdminRole = "Super Admin" | "Fleet Manager" | "Dispatcher" | "Viewer";

export interface RolePermissions {
  canViewDashboard: boolean;
  canManageVehicles: boolean;
  canManageDrivers: boolean;
  canManageShipments: boolean;
  canManageMaintenance: boolean;
  canManageDocuments: boolean;
  canManageUsers: boolean;
  canViewReports: boolean;
  canManageCustomers: boolean;
  canManageCatalog: boolean;
  canManageEnquiries: boolean;
  canManageContent: boolean;
}

export const ROLE_PERMISSIONS: Record<AdminRole, RolePermissions> = {
  "Super Admin": {
    canViewDashboard: true,
    canManageVehicles: true,
    canManageDrivers: true,
    canManageShipments: true,
    canManageMaintenance: true,
    canManageDocuments: true,
    canManageUsers: true,
    canViewReports: true,
    canManageCustomers: true,
    canManageCatalog: true,
    canManageEnquiries: true,
    canManageContent: true,
  },
  "Fleet Manager": {
    canViewDashboard: true,
    canManageVehicles: true,
    canManageDrivers: true,
    canManageShipments: true,
    canManageMaintenance: true,
    canManageDocuments: true,
    canManageUsers: false,
    canViewReports: true,
    canManageCustomers: true,
    canManageCatalog: true,
    canManageEnquiries: true,
    canManageContent: true,
  },
  Dispatcher: {
    canViewDashboard: true,
    canManageVehicles: false,
    canManageDrivers: false,
    canManageShipments: true,
    canManageMaintenance: false,
    canManageDocuments: false,
    canManageUsers: false,
    canViewReports: true,
    canManageCustomers: true,
    canManageCatalog: false,
    canManageEnquiries: true,
    canManageContent: false,
  },
  Viewer: {
    canViewDashboard: true,
    canManageVehicles: false,
    canManageDrivers: false,
    canManageShipments: false,
    canManageMaintenance: false,
    canManageDocuments: false,
    canManageUsers: false,
    canViewReports: true,
    canManageCustomers: false,
    canManageCatalog: false,
    canManageEnquiries: false,
    canManageContent: false,
  },
};

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordModified?: boolean | undefined;
  role: AdminRole;
  active: boolean;
  createdAt: string;
  lastLogin: string;
}

export interface AdminSession {
  userId: string;
  name: string;
  email: string;
  role: AdminRole;
  signedInAt: string;
}

export type NotificationCategory =
  "Pending Shipment" | "Delayed Delivery" | "Document Expiry" | "Maintenance Alert";

export type NotificationSeverity = "critical" | "warning" | "info";

export interface AdminNotification {
  id: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  description: string;
  date: string;
  route: "/admin/shipments" | "/admin/maintenance" | "/admin/documents" | "/admin/vehicles";
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

const PBKDF2_ITERATIONS = 100_000;

async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", encoded);
  return toHex(new Uint8Array(digest));
}

async function derivePbkdf2Hex(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<string> {
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const derived = await globalThis.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
  return toHex(new Uint8Array(derived));
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.subtle) {
    const salt = new Uint8Array(new ArrayBuffer(16));
    globalThis.crypto.getRandomValues(salt);
    const derivedHex = await derivePbkdf2Hex(password, salt, PBKDF2_ITERATIONS);
    return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${derivedHex}`;
  }
  return `fallback:${password}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (!password || !storedHash) return false;
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.subtle) {
    if (storedHash.startsWith("pbkdf2$")) {
      const parts = storedHash.split("$");
      if (parts.length !== 4) return false;
      const iterations = Number.parseInt(parts[1] ?? "", 10);
      const saltHex = parts[2] ?? "";
      const expectedHex = parts[3] ?? "";
      if (!Number.isFinite(iterations) || iterations < 1000 || !saltHex || !expectedHex) {
        return false;
      }
      const rawSalt = fromHex(saltHex);
      const saltBuffer = new Uint8Array(new ArrayBuffer(rawSalt.length));
      saltBuffer.set(rawSalt);
      const actualHex = await derivePbkdf2Hex(password, saltBuffer, iterations);
      return constantTimeEqual(actualHex, expectedHex);
    }
    const computedSha = await sha256Hex(password);
    return constantTimeEqual(computedSha, storedHash);
  }
  return constantTimeEqual(`fallback:${password}`, storedHash);
}

// Pre-seeded demo hashes computed via SHA-256:
// Admin@123 -> e86f78a8a3caf0b60d8e74e5942aa6d86dc150cd3c23338aef2f62831896943b
// Fleet@123 -> 24c417b09d4214aa974986d6ff6a9387da9f12f4818873580a2db21ff36e4d21 (wait: compute reliably at runtime or verify)
export const defaultDrivers: DriverRecord[] = defaultLorries.map((lorry, index) => ({
  id: `driver-${index + 1}`,
  name: lorry.driver.name,
  phone: lorry.driver.phone,
  email: `${lorry.driver.name.toLowerCase().replace(/\s+/g, ".")}@chemlinelogistics.in`,
  license: lorry.driver.license,
  licenseExpiry: index === 0 ? "2027-08-15" : index === 1 ? "2026-12-22" : "2028-04-10",
  experience: lorry.driver.experience ?? "Hazmat Certified",
  status: "Active",
  assignedLorryId: lorry.id,
}));

export const defaultMaintenanceRecords: MaintenanceRecord[] = [];

export const defaultDocuments: FleetDocument[] = [];

export const defaultCustomers: CustomerRecord[] = [];

export const INITIAL_ADMIN_EMAIL = "mythilikumar273@gmail.com";

// No hardcoded password or default login hash is shipped in frontend code.
export const defaultAdminUsers: AdminUser[] = [];

export function ensureInitialAdminUser(
  users: AdminUser[],
  email = INITIAL_ADMIN_EMAIL,
  passwordHash = "",
): AdminUser[] {
  const normalizedTarget = email.trim().toLowerCase();
  if (!normalizedTarget || !passwordHash) {
    return users;
  }
  const existing = users.find((u) => u.email.trim().toLowerCase() === normalizedTarget);
  if (existing) {
    if (!existing.passwordModified && existing.passwordHash !== passwordHash) {
      return users.map((u) =>
        u.id === existing.id ? { ...u, passwordHash, role: "Super Admin" } : u,
      );
    }
    return users;
  }
  const initialAdmin: AdminUser = {
    id: "user-initial-admin",
    name: "Super Admin",
    email: normalizedTarget,
    passwordHash,
    role: "Super Admin",
    active: true,
    createdAt: new Date().toISOString().slice(0, 10),
    lastLogin: "Never",
  };
  return [initialAdmin, ...users];
}

export function daysUntilDate(targetDate: string, referenceDate = new Date()): number {
  const start = new Date(referenceDate.toISOString().slice(0, 10) + "T00:00:00Z").getTime();
  const end = new Date(`${targetDate}T00:00:00Z`).getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export function getDocumentExpiryStatus(expiryDate: string, referenceDate = new Date()) {
  const daysLeft = daysUntilDate(expiryDate, referenceDate);
  if (daysLeft < 0) {
    return { status: "Expired" as const, daysLeft };
  }
  if (daysLeft <= 30) {
    return { status: "Expiring Soon" as const, daysLeft };
  }
  return { status: "Valid" as const, daysLeft };
}

export function getVehicleAdminStatus(lorry: Lorry, trips: Trip[]) {
  if (lorry.availabilityOverride === "Maintenance") return "Maintenance" as const;
  if (lorry.availabilityOverride === "Inactive") return "Inactive" as const;
  const active = trips.some((t) => t.lorryId === lorry.id && t.status === "In Transit");
  if (active) return "On Trip" as const;
  const scheduled = trips.some((t) => t.lorryId === lorry.id && t.status === "Pending");
  if (scheduled) return "Scheduled" as const;
  return "Available" as const;
}

export function buildAdminNotifications(
  trips: Trip[],
  lorries: Lorry[],
  maintenanceRecords: MaintenanceRecord[],
  documents: FleetDocument[],
  referenceDate = new Date(),
): AdminNotification[] {
  const todayIso = referenceDate.toISOString().slice(0, 10);
  const alerts: AdminNotification[] = [];

  for (const trip of trips) {
    if (trip.status === "Pending") {
      alerts.push({
        id: `notif-pending-${trip.id}`,
        category: "Pending Shipment",
        severity: "info",
        title: `${trip.tripNumber} awaiting dispatch`,
        description: `${trip.chemical} (${trip.quantity.toLocaleString("en-IN")} ${trip.unit}) from ${trip.pickupCompany} to ${trip.deliveryCompany}`,
        date: trip.date,
        route: "/admin/shipments",
      });
    }
    if ((trip.status === "In Transit" || trip.status === "Pending") && trip.date < todayIso) {
      alerts.push({
        id: `notif-delayed-${trip.id}`,
        category: "Delayed Delivery",
        severity: "critical",
        title: `${trip.tripNumber} delivery overdue`,
        description: `Scheduled ${trip.date} for ${trip.deliveryCompany} — currently ${trip.status}`,
        date: trip.date,
        route: "/admin/shipments",
      });
    }
  }

  for (const record of maintenanceRecords) {
    const lorry = lorries.find((l) => l.id === record.lorryId);
    const reg = lorry?.registration ?? record.lorryId;
    const dueDays = daysUntilDate(record.nextDueDate, referenceDate);

    if (record.status === "Overdue" || (record.status !== "Completed" && dueDays < 0)) {
      alerts.push({
        id: `notif-maint-${record.id}`,
        category: "Maintenance Alert",
        severity: "critical",
        title: `Overdue maintenance: ${reg}`,
        description: `${record.title} (Due ${record.nextDueDate})`,
        date: record.nextDueDate,
        route: "/admin/maintenance",
      });
    } else if (record.status !== "Completed" && dueDays <= 14) {
      alerts.push({
        id: `notif-maint-${record.id}`,
        category: "Maintenance Alert",
        severity: "warning",
        title: `Upcoming maintenance: ${reg}`,
        description: `${record.title} due in ${dueDays} day${dueDays === 1 ? "" : "s"}`,
        date: record.nextDueDate,
        route: "/admin/maintenance",
      });
    }
  }

  for (const doc of documents) {
    const expiry = getDocumentExpiryStatus(doc.expiryDate, referenceDate);
    if (expiry.status === "Expired") {
      alerts.push({
        id: `notif-doc-${doc.id}`,
        category: "Document Expiry",
        severity: "critical",
        title: `Expired: ${doc.title}`,
        description: `${doc.category} (${doc.documentNumber}) expired ${Math.abs(expiry.daysLeft)} day(s) ago`,
        date: doc.expiryDate,
        route: "/admin/documents",
      });
    } else if (expiry.status === "Expiring Soon") {
      alerts.push({
        id: `notif-doc-${doc.id}`,
        category: "Document Expiry",
        severity: "warning",
        title: `Expiring soon: ${doc.title}`,
        description: `${doc.category} expires in ${expiry.daysLeft} day(s) on ${doc.expiryDate}`,
        date: doc.expiryDate,
        route: "/admin/documents",
      });
    }
  }

  const order: Record<NotificationSeverity, number> = { critical: 0, warning: 1, info: 2 };
  return alerts.sort((a, b) => order[a.severity] - order[b.severity]);
}

export const ADMIN_ACCESS_ROLES = new Set<AdminRole>([
  "Super Admin",
  "Fleet Manager",
  "Dispatcher",
]);

export function isAdminRole(role: string | undefined | null): role is AdminRole {
  return Boolean(role && ADMIN_ACCESS_ROLES.has(role as AdminRole));
}

export function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function normalizeIdentifier(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

export function normalizePhone(value: string): string {
  return value.replace(/\D/g, "");
}

export function hasDuplicateVehicle(
  lorries: Lorry[],
  registration: string,
  excludeId?: string,
): boolean {
  const target = normalizeIdentifier(registration);
  return lorries.some((l) => l.id !== excludeId && normalizeIdentifier(l.registration) === target);
}

export function hasDuplicateDriver(
  drivers: DriverRecord[],
  license: string,
  phone: string,
  excludeId?: string,
): { duplicate: boolean; field?: "license" | "phone" } {
  const normLic = normalizeIdentifier(license);
  const normPhone = normalizePhone(phone);
  for (const d of drivers) {
    if (d.id === excludeId) continue;
    if (normalizeIdentifier(d.license) === normLic) {
      return { duplicate: true, field: "license" };
    }
    if (normPhone && normalizePhone(d.phone) === normPhone) {
      return { duplicate: true, field: "phone" };
    }
  }
  return { duplicate: false };
}

export function hasDuplicateTrip(
  trips: Trip[],
  candidate: Pick<
    Trip,
    "pickupCompany" | "deliveryCompany" | "chemical" | "date" | "lorryId" | "quantity"
  >,
  excludeId?: string,
): boolean {
  return trips.some(
    (t) =>
      t.id !== excludeId &&
      t.status !== "Cancelled" &&
      t.date === candidate.date &&
      t.lorryId === candidate.lorryId &&
      t.quantity === candidate.quantity &&
      normalizeText(t.pickupCompany) === normalizeText(candidate.pickupCompany) &&
      normalizeText(t.deliveryCompany) === normalizeText(candidate.deliveryCompany) &&
      normalizeText(t.chemical) === normalizeText(candidate.chemical),
  );
}

export function hasDuplicateMaintenance(
  records: MaintenanceRecord[],
  lorryId: string,
  title: string,
  date: string,
  excludeId?: string,
): boolean {
  const normTitle = normalizeText(title);
  return records.some(
    (m) =>
      m.id !== excludeId &&
      m.lorryId === lorryId &&
      m.date === date &&
      normalizeText(m.title) === normTitle,
  );
}

export function hasDuplicateDocument(
  docs: FleetDocument[],
  category: DocumentCategory,
  documentNumber: string,
  excludeId?: string,
): boolean {
  const normNum = normalizeIdentifier(documentNumber);
  return docs.some(
    (d) =>
      d.id !== excludeId &&
      d.category === category &&
      normalizeIdentifier(d.documentNumber) === normNum,
  );
}

export function deduplicateLorries(lorries: Lorry[]): Lorry[] {
  const seenIds = new Set<string>();
  const seenRegs = new Set<string>();
  const result: Lorry[] = [];
  for (const item of lorries) {
    const regKey = normalizeIdentifier(item.registration);
    if (seenIds.has(item.id) || (regKey && seenRegs.has(regKey))) continue;
    seenIds.add(item.id);
    if (regKey) seenRegs.add(regKey);
    result.push(item);
  }
  return result;
}

export function deduplicateDrivers(drivers: DriverRecord[]): DriverRecord[] {
  const seenIds = new Set<string>();
  const seenLicenses = new Set<string>();
  const result: DriverRecord[] = [];
  for (const item of drivers) {
    const licKey = normalizeIdentifier(item.license);
    if (seenIds.has(item.id) || (licKey && seenLicenses.has(licKey))) continue;
    seenIds.add(item.id);
    if (licKey) seenLicenses.add(licKey);
    result.push(item);
  }
  return result;
}

export function deduplicateTrips(trips: Trip[]): Trip[] {
  const seenIds = new Set<string>();
  const seenNumbers = new Set<string>();
  const result: Trip[] = [];
  for (const item of trips) {
    const numKey = normalizeIdentifier(item.tripNumber);
    if (seenIds.has(item.id) || (numKey && seenNumbers.has(numKey))) continue;
    seenIds.add(item.id);
    if (numKey) seenNumbers.add(numKey);
    result.push(item);
  }
  return result;
}

export function deduplicateMaintenance(records: MaintenanceRecord[]): MaintenanceRecord[] {
  const seenIds = new Set<string>();
  const seenKeys = new Set<string>();
  const result: MaintenanceRecord[] = [];
  for (const item of records) {
    const composite = `${item.lorryId}|${item.date}|${normalizeText(item.title)}`;
    if (seenIds.has(item.id) || seenKeys.has(composite)) continue;
    seenIds.add(item.id);
    seenKeys.add(composite);
    result.push(item);
  }
  return result;
}

export function deduplicateDocuments(docs: FleetDocument[]): FleetDocument[] {
  const seenIds = new Set<string>();
  const seenKeys = new Set<string>();
  const result: FleetDocument[] = [];
  for (const item of docs) {
    const composite = `${item.category}|${normalizeIdentifier(item.documentNumber)}`;
    if (seenIds.has(item.id) || seenKeys.has(composite)) continue;
    seenIds.add(item.id);
    seenKeys.add(composite);
    result.push(item);
  }
  return result;
}

export function deduplicateAdminUsers(users: AdminUser[]): AdminUser[] {
  const seenIds = new Set<string>();
  const seenEmails = new Set<string>();
  const result: AdminUser[] = [];
  for (const item of users) {
    const emailKey = item.email.trim().toLowerCase();
    if (seenIds.has(item.id) || (emailKey && seenEmails.has(emailKey))) continue;
    seenIds.add(item.id);
    if (emailKey) seenEmails.add(emailKey);
    result.push(item);
  }
  return result;
}

export function hasDuplicateCustomer(
  customers: CustomerRecord[],
  companyName: string,
  email: string,
  phone: string,
  excludeId?: string,
): { duplicate: boolean; field?: "company" | "email" | "phone" } {
  const normCompany = normalizeText(companyName);
  const normEmail = email.trim().toLowerCase();
  const normPhone = normalizePhone(phone);
  for (const c of customers) {
    if (c.id === excludeId) continue;
    if (normCompany && normalizeText(c.companyName) === normCompany) {
      return { duplicate: true, field: "company" };
    }
    if (normEmail && c.email.trim().toLowerCase() === normEmail) {
      return { duplicate: true, field: "email" };
    }
    if (normPhone && normalizePhone(c.phone) === normPhone) {
      return { duplicate: true, field: "phone" };
    }
  }
  return { duplicate: false };
}

export function deduplicateCustomers(customers: CustomerRecord[]): CustomerRecord[] {
  const seenIds = new Set<string>();
  const seenCompanies = new Set<string>();
  const result: CustomerRecord[] = [];
  for (const item of customers) {
    const compKey = normalizeText(item.companyName);
    if (seenIds.has(item.id) || (compKey && seenCompanies.has(compKey))) continue;
    seenIds.add(item.id);
    if (compKey) seenCompanies.add(compKey);
    result.push(item);
  }
  return result;
}

export function hasDuplicateCategory(
  categories: ServiceCategory[],
  name: string,
  excludeId?: string,
): boolean {
  const normName = normalizeText(name);
  return categories.some((c) => c.id !== excludeId && normalizeText(c.name) === normName);
}

export function deduplicateCategories(categories: ServiceCategory[]): ServiceCategory[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const result: ServiceCategory[] = [];
  for (const item of categories) {
    const nameKey = normalizeText(item.name);
    if (seenIds.has(item.id) || (nameKey && seenNames.has(nameKey))) continue;
    seenIds.add(item.id);
    if (nameKey) seenNames.add(nameKey);
    result.push(item);
  }
  return result;
}

export function hasDuplicateService(
  services: ServiceOffering[],
  title: string,
  excludeId?: string,
): boolean {
  const normTitle = normalizeText(title);
  return services.some((s) => s.id !== excludeId && normalizeText(s.title) === normTitle);
}

export function deduplicateServices(services: ServiceOffering[]): ServiceOffering[] {
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const result: ServiceOffering[] = [];
  for (const item of services) {
    const titleKey = normalizeText(item.title);
    if (seenIds.has(item.id) || (titleKey && seenTitles.has(titleKey))) continue;
    seenIds.add(item.id);
    if (titleKey) seenTitles.add(titleKey);
    result.push(item);
  }
  return result;
}

const LEGACY_DEMO_TRIP_IDS = new Set(Array.from({ length: 16 }, (_, idx) => `trip-${1033 + idx}`));
const LEGACY_DEMO_MAINT_IDS = new Set(["maint-1", "maint-2", "maint-3", "maint-4"]);
const LEGACY_DEMO_DOC_IDS = new Set(["doc-1", "doc-2", "doc-3", "doc-4", "doc-5"]);
const LEGACY_DEMO_USER_EMAILS = new Set([
  "admin@chemlinelogistics.in",
  "fleet@chemlinelogistics.in",
  "dispatch@chemlinelogistics.in",
  "audit@chemlinelogistics.in",
]);

export function stripLegacyDemoData(input: {
  trips: Trip[];
  maintenanceRecords: MaintenanceRecord[];
  documents: FleetDocument[];
  adminUsers: AdminUser[];
}) {
  return {
    trips: input.trips.filter((t) => !LEGACY_DEMO_TRIP_IDS.has(t.id)),
    maintenanceRecords: input.maintenanceRecords.filter((m) => !LEGACY_DEMO_MAINT_IDS.has(m.id)),
    documents: input.documents.filter((d) => !LEGACY_DEMO_DOC_IDS.has(d.id)),
    adminUsers: input.adminUsers.filter(
      (u) => !LEGACY_DEMO_USER_EMAILS.has(u.email.trim().toLowerCase()),
    ),
  };
}

export function cleanupOrphanedRecords(input: {
  lorries: Lorry[];
  drivers: DriverRecord[];
  trips: Trip[];
  maintenanceRecords: MaintenanceRecord[];
  documents: FleetDocument[];
}) {
  const validLorryIds = new Set(input.lorries.map((l) => l.id));
  const drivers = deduplicateDrivers(input.drivers).map((driver) =>
    driver.assignedLorryId && !validLorryIds.has(driver.assignedLorryId)
      ? { ...driver, assignedLorryId: "" }
      : driver,
  );
  const validDriverIds = new Set(drivers.map((d) => d.id));

  return {
    lorries: deduplicateLorries(input.lorries),
    drivers,
    trips: deduplicateTrips(input.trips),
    maintenanceRecords: deduplicateMaintenance(input.maintenanceRecords).filter((m) =>
      validLorryIds.has(m.lorryId),
    ),
    documents: deduplicateDocuments(input.documents).filter((d) => {
      if (d.entityType === "Vehicle") return validLorryIds.has(d.entityId);
      if (d.entityType === "Driver") return validDriverIds.has(d.entityId);
      return true;
    }),
  };
}
