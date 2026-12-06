import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  buildAdminNotifications,
  cleanupOrphanedRecords,
  deduplicateAdminUsers,
  deduplicateCategories,
  deduplicateCustomers,
  deduplicateServices,
  defaultAdminUsers,
  defaultCustomers,
  defaultDocuments,
  defaultDrivers,
  defaultMaintenanceRecords,
  ensureInitialAdminUser,
  hasDuplicateCategory,
  hasDuplicateCustomer,
  hasDuplicateDocument,
  hasDuplicateDriver,
  hasDuplicateMaintenance,
  hasDuplicateService,
  hasDuplicateVehicle,
  hashPassword,
  INITIAL_ADMIN_EMAIL,
  isAdminRole,
  normalizeIdentifier,
  ROLE_PERMISSIONS,
  stripLegacyDemoData,
  verifyPassword,
  type AdminNotification,
  type AdminRole,
  type AdminSession,
  type AdminUser,
  type CustomerRecord,
  type DriverRecord,
  type FleetDocument,
  type MaintenanceRecord,
  type RolePermissions,
} from "@/lib/admin";
import {
  authenticateAdminCredentials,
  getAdminAuthStatusFn,
  setupSuperAdminFn,
  updateAdminPasswordServerFn,
  verifyAdminLoginFn,
} from "@/lib/admin-auth";
import { loadFleetDbFn, saveFleetDbFn, syncAdminUsersServerFn } from "@/lib/fleet-db";
import {
  DEFAULT_LORRY_IMAGE,
  defaultCompanyDetails,
  defaultServiceCatalog,
  defaultServiceCategories,
  defaultWebsiteContent,
  lorries as defaultLorries,
  normalizeCompanyDetails,
  normalizeLocalImagePath,
  sampleData,
  type CompanyDetails,
  type ContactMessage,
  type Driver,
  type EnquiryStatus,
  type Lorry,
  type ServiceCategory,
  type ServiceOffering,
  type TransportData,
  type Trip,
  type TripEnquiry,
  type WebsiteContent,
} from "@/lib/transport";

const STORAGE_KEY = "my-transport-manager-v1";
const AUTH_STORAGE_KEY = "my-transport-manager-auth-v1";
const ENQUIRY_STORAGE_KEY = "my-transport-manager-enquiries-v1";
const ADMIN_DATA_STORAGE_KEY = "my-transport-manager-admin-v1";
const ADMIN_SESSION_STORAGE_KEY = "my-transport-manager-admin-session-v1";
const CLEANUP_VERSION_KEY = "my-transport-manager-cleanup-v3";
const BACKUP_STORAGE_KEY = "my-transport-manager-backup-v1";

function normalizeLorriesImages(items: Lorry[]): Lorry[] {
  return items.map((lorry) => {
    const defaults = defaultLorries.find((d) => d.id === lorry.id);
    return {
      ...lorry,
      image: normalizeLocalImagePath(lorry.image, defaults?.image ?? DEFAULT_LORRY_IMAGE),
    };
  });
}

function normalizeServicesImages(items: ServiceOffering[]): ServiceOffering[] {
  return items.map((service) => {
    const defaults = defaultServiceCatalog.find((d) => d.id === service.id);
    return {
      ...service,
      image: normalizeLocalImagePath(service.image, defaults?.image ?? DEFAULT_LORRY_IMAGE),
    };
  });
}

function normalizeWebsiteContentImages(content?: Partial<WebsiteContent>): WebsiteContent {
  const merged = content ? { ...defaultWebsiteContent, ...content } : defaultWebsiteContent;
  return {
    ...merged,
    heroImage: normalizeLocalImagePath(merged.heroImage, defaultWebsiteContent.heroImage),
    introImage: normalizeLocalImagePath(merged.introImage, defaultWebsiteContent.introImage),
  };
}

type NewTrip = Omit<Trip, "id" | "tripNumber">;
type NewEnquiry = Omit<TripEnquiry, "id" | "reference" | "createdAt" | "status">;
type NewContactMessage = Omit<ContactMessage, "id" | "reference" | "createdAt" | "status">;
type NewCustomer = Omit<CustomerRecord, "id" | "createdAt">;
type NewCategory = Omit<ServiceCategory, "id">;
type NewService = Omit<ServiceOffering, "id">;
type NewVehicle = Omit<Lorry, "id">;
type NewDriverRecord = Omit<DriverRecord, "id">;
type NewMaintenanceRecord = Omit<MaintenanceRecord, "id">;
type NewFleetDocument = Omit<FleetDocument, "id">;

export interface NewAdminUserInput {
  name: string;
  email: string;
  password: string;
  role: AdminRole;
  active: boolean;
}

export interface AuthUser {
  name: string;
  email: string;
  role: string;
}

interface AdminPersistedData {
  drivers: DriverRecord[];
  maintenanceRecords: MaintenanceRecord[];
  documents: FleetDocument[];
  adminUsers: AdminUser[];
  readNotificationIds: string[];
  customers: CustomerRecord[];
  categories: ServiceCategory[];
  services: ServiceOffering[];
  contactMessages: ContactMessage[];
  websiteContent: WebsiteContent;
}

type MutationResult<T = unknown> = { ok: boolean; error?: string; data?: T };

interface TransportContextValue extends Required<TransportData> {
  ready: boolean;
  user: AuthUser | null;
  enquiries: TripEnquiry[];
  contactMessages: ContactMessage[];
  customers: CustomerRecord[];
  categories: ServiceCategory[];
  services: ServiceOffering[];
  websiteContent: WebsiteContent;
  drivers: DriverRecord[];
  maintenanceRecords: MaintenanceRecord[];
  documents: FleetDocument[];
  adminUsers: AdminUser[];
  adminSession: AdminSession | null;
  adminPermissions: RolePermissions;
  notifications: AdminNotification[];
  readNotificationIds: string[];
  unreadNotificationCount: number;
  newEnquiryCount: number;
  addTrip: (trip: NewTrip) => Trip;
  updateTrip: (id: string, updates: Partial<Trip>) => void;
  deleteTrip: (id: string) => void;
  updateDriver: (lorryId: string, driver: Driver) => void;
  addVehicle: (vehicle: NewVehicle) => MutationResult<Lorry>;
  updateVehicle: (id: string, updates: Partial<Lorry>) => MutationResult<Lorry>;
  deleteVehicle: (id: string) => { ok: boolean; reason?: string };
  addDriverRecord: (driver: NewDriverRecord) => MutationResult<DriverRecord>;
  updateDriverRecord: (id: string, updates: Partial<DriverRecord>) => MutationResult<DriverRecord>;
  deleteDriverRecord: (id: string) => void;
  addMaintenanceRecord: (record: NewMaintenanceRecord) => MutationResult<MaintenanceRecord>;
  updateMaintenanceRecord: (
    id: string,
    updates: Partial<MaintenanceRecord>,
  ) => MutationResult<MaintenanceRecord>;
  deleteMaintenanceRecord: (id: string) => void;
  addDocument: (doc: NewFleetDocument) => MutationResult<FleetDocument>;
  updateDocument: (id: string, updates: Partial<FleetDocument>) => MutationResult<FleetDocument>;
  deleteDocument: (id: string) => void;
  addCustomer: (customer: NewCustomer) => MutationResult<CustomerRecord>;
  updateCustomer: (id: string, updates: Partial<CustomerRecord>) => MutationResult<CustomerRecord>;
  deleteCustomer: (id: string) => void;
  syncCustomersFromRecords: () => number;
  addCategory: (category: NewCategory) => MutationResult<ServiceCategory>;
  updateCategory: (
    id: string,
    updates: Partial<ServiceCategory>,
  ) => MutationResult<ServiceCategory>;
  deleteCategory: (id: string) => void;
  addService: (service: NewService) => MutationResult<ServiceOffering>;
  updateService: (id: string, updates: Partial<ServiceOffering>) => MutationResult<ServiceOffering>;
  deleteService: (id: string) => void;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => void;
  deleteEnquiry: (id: string) => void;
  addContactMessage: (msg: NewContactMessage) => ContactMessage;
  updateContactMessageStatus: (id: string, status: EnquiryStatus) => void;
  deleteContactMessage: (id: string) => void;
  updateWebsiteContent: (content: WebsiteContent) => void;
  resetWebsiteContent: () => void;
  requiresAdminSetup: boolean;
  registeredAdminEmail: string;
  setupSuperAdmin: (input: {
    email: string;
    name: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string; adminUser?: AdminUser }>;
  loginAdmin: (
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string; session?: AdminSession }>;
  logoutAdmin: () => void;
  addAdminUser: (
    input: NewAdminUserInput,
  ) => Promise<{ ok: boolean; error?: string; user?: AdminUser }>;
  updateAdminUser: (
    id: string,
    updates: Partial<Omit<AdminUser, "id" | "passwordHash">> & { password?: string },
  ) => Promise<{ ok: boolean; error?: string }>;
  changeOwnPassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  updateOwnProfile: (updates: {
    name: string;
    email: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  deleteAdminUser: (id: string) => { ok: boolean; reason?: string };
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  convertEnquiryToTrip: (enquiryId: string) => Trip | null;
  updateCompany: (company: CompanyDetails) => void;
  addEnquiry: (enquiry: NewEnquiry) => TripEnquiry;
  login: (user: AuthUser) => void;
  logout: () => void;
  resetSampleData: () => void;
}

const TransportContext = createContext<TransportContextValue | null>(null);

export function TransportProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Required<TransportData>>({
    trips: sampleData.trips,
    lorries: sampleData.lorries,
    company: defaultCompanyDetails,
  });
  const [enquiries, setEnquiries] = useState<TripEnquiry[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [adminData, setAdminData] = useState<AdminPersistedData>({
    drivers: defaultDrivers,
    maintenanceRecords: defaultMaintenanceRecords,
    documents: defaultDocuments,
    adminUsers: defaultAdminUsers,
    readNotificationIds: [],
    customers: defaultCustomers,
    categories: defaultServiceCategories,
    services: defaultServiceCatalog,
    contactMessages: [],
    websiteContent: defaultWebsiteContent,
  });
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [registeredAdminEmail, setRegisteredAdminEmail] = useState(INITIAL_ADMIN_EMAIL);
  const [serverHasAdmin, setServerHasAdmin] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const serverFleetLoadedRef = useRef(false);

  useEffect(() => {
    let hydratedAdminUsers = defaultAdminUsers;

    try {
      // Remove any older persistent localStorage admin session for security; use sessionStorage.
      window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);

      const stored = window.localStorage.getItem(STORAGE_KEY);
      const storedAdmin = window.localStorage.getItem(ADMIN_DATA_STORAGE_KEY);
      const storedEnquiries = window.localStorage.getItem(ENQUIRY_STORAGE_KEY);
      const needsLegacyCleanup = window.localStorage.getItem(CLEANUP_VERSION_KEY) !== "done";

      if (needsLegacyCleanup && (stored || storedAdmin || storedEnquiries)) {
        window.localStorage.setItem(
          BACKUP_STORAGE_KEY,
          JSON.stringify({
            backedUpAt: new Date().toISOString(),
            transport: stored ? JSON.parse(stored) : null,
            admin: storedAdmin ? JSON.parse(storedAdmin) : null,
            enquiries: storedEnquiries ? JSON.parse(storedEnquiries) : null,
          }),
        );
      }

      let nextLorries = sampleData.lorries;
      let nextTrips = sampleData.trips;
      let nextCompany = defaultCompanyDetails;

      if (stored) {
        const parsed = JSON.parse(stored) as TransportData;
        if (Array.isArray(parsed.trips) && Array.isArray(parsed.lorries)) {
          nextLorries = parsed.lorries.map((lorry) => {
            const defaults = defaultLorries.find((d) => d.id === lorry.id);
            const fallbackImage = defaults?.image ?? DEFAULT_LORRY_IMAGE;
            return defaults
              ? {
                  ...defaults,
                  ...lorry,
                  image: normalizeLocalImagePath(lorry.image, fallbackImage),
                  tankType: lorry.tankType ?? defaults.tankType ?? "",
                  chemicalGrade: lorry.chemicalGrade ?? defaults.chemicalGrade ?? "",
                }
              : {
                  ...lorry,
                  image: normalizeLocalImagePath(lorry.image, DEFAULT_LORRY_IMAGE),
                };
          });
          nextTrips = parsed.trips;
          nextCompany = normalizeCompanyDetails(parsed.company);
        }
      }

      if (storedEnquiries) {
        const parsedEnquiries = JSON.parse(storedEnquiries) as TripEnquiry[];
        if (Array.isArray(parsedEnquiries)) {
          setEnquiries(
            parsedEnquiries.map((e) => ({
              ...e,
              status: e.status ?? "New",
            })),
          );
        }
      }

      const storedAuth = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (storedAuth) {
        const parsedUser = JSON.parse(storedAuth) as AuthUser;
        if (parsedUser && typeof parsedUser.email === "string") {
          setUser(parsedUser);
        }
      }

      let nextDrivers = defaultDrivers;
      let nextMaint = defaultMaintenanceRecords;
      let nextDocs = defaultDocuments;
      let nextReadIds: string[] = [];
      let nextCustomers = defaultCustomers;
      let nextCategories = defaultServiceCategories;
      let nextServices = defaultServiceCatalog;
      let nextContactMessages: ContactMessage[] = [];
      let nextWebsiteContent = defaultWebsiteContent;

      if (storedAdmin) {
        const parsedAdmin = JSON.parse(storedAdmin) as Partial<AdminPersistedData>;
        const loadedUsers =
          Array.isArray(parsedAdmin.adminUsers) && parsedAdmin.adminUsers.length > 0
            ? deduplicateAdminUsers(parsedAdmin.adminUsers)
            : defaultAdminUsers;
        hydratedAdminUsers = loadedUsers;
        nextDrivers = Array.isArray(parsedAdmin.drivers) ? parsedAdmin.drivers : defaultDrivers;
        nextMaint = Array.isArray(parsedAdmin.maintenanceRecords)
          ? parsedAdmin.maintenanceRecords
          : defaultMaintenanceRecords;
        nextDocs = Array.isArray(parsedAdmin.documents) ? parsedAdmin.documents : defaultDocuments;
        nextReadIds = Array.isArray(parsedAdmin.readNotificationIds)
          ? [...new Set(parsedAdmin.readNotificationIds)]
          : [];
        nextCustomers = Array.isArray(parsedAdmin.customers)
          ? deduplicateCustomers(parsedAdmin.customers)
          : defaultCustomers;
        nextCategories =
          Array.isArray(parsedAdmin.categories) && parsedAdmin.categories.length > 0
            ? deduplicateCategories(parsedAdmin.categories)
            : defaultServiceCategories;
        nextServices = normalizeServicesImages(
          Array.isArray(parsedAdmin.services) && parsedAdmin.services.length > 0
            ? deduplicateServices(parsedAdmin.services)
            : defaultServiceCatalog,
        );
        nextContactMessages = Array.isArray(parsedAdmin.contactMessages)
          ? parsedAdmin.contactMessages
          : [];
        nextWebsiteContent = normalizeWebsiteContentImages(parsedAdmin.websiteContent);
      }

      if (needsLegacyCleanup) {
        const stripped = stripLegacyDemoData({
          trips: nextTrips,
          maintenanceRecords: nextMaint,
          documents: nextDocs,
          adminUsers: hydratedAdminUsers,
        });
        nextTrips = stripped.trips;
        nextMaint = stripped.maintenanceRecords;
        nextDocs = stripped.documents;
        hydratedAdminUsers = stripped.adminUsers;
        window.localStorage.setItem(CLEANUP_VERSION_KEY, "done");
      }

      const cleaned = cleanupOrphanedRecords({
        lorries: nextLorries,
        drivers: nextDrivers,
        trips: nextTrips,
        maintenanceRecords: nextMaint,
        documents: nextDocs,
      });

      hydratedAdminUsers = ensureInitialAdminUser(deduplicateAdminUsers(hydratedAdminUsers));

      setData({
        trips: cleaned.trips,
        lorries: cleaned.lorries,
        company: nextCompany,
      });
      setAdminData({
        drivers: cleaned.drivers,
        maintenanceRecords: cleaned.maintenanceRecords,
        documents: cleaned.documents,
        adminUsers: hydratedAdminUsers,
        readNotificationIds: nextReadIds,
        customers: nextCustomers,
        categories: nextCategories,
        services: nextServices,
        contactMessages: nextContactMessages,
        websiteContent: nextWebsiteContent,
      });

      const storedAdminSession = window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
      if (storedAdminSession) {
        const parsedSession = JSON.parse(storedAdminSession) as AdminSession;
        const matchedUser = hydratedAdminUsers.find(
          (u) =>
            u.id === parsedSession.userId &&
            u.email.toLowerCase() === parsedSession.email?.toLowerCase(),
        );
        if (matchedUser && matchedUser.active && isAdminRole(matchedUser.role)) {
          setAdminSession({
            ...parsedSession,
            name: matchedUser.name,
            role: matchedUser.role,
          });
        } else {
          window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
        }
      }
    } catch {
      // Keep the sample records if locally saved data cannot be read.
    }
    setReady(true);

    if (!import.meta.env["VITEST"]) {
      loadFleetDbFn()
        .then((res) => {
          if (res.found && res.payload) {
            const p = res.payload;
            const srvLorries = normalizeLorriesImages(
              Array.isArray(p.lorries) ? p.lorries : defaultLorries,
            );
            const srvTrips = Array.isArray(p.trips) ? p.trips : sampleData.trips;
            const srvDrivers = Array.isArray(p.drivers) ? p.drivers : defaultDrivers;
            const srvMaint = Array.isArray(p.maintenanceRecords)
              ? p.maintenanceRecords
              : defaultMaintenanceRecords;
            const srvDocs = Array.isArray(p.documents) ? p.documents : defaultDocuments;

            const cleanedSrv = cleanupOrphanedRecords({
              lorries: srvLorries,
              drivers: srvDrivers,
              trips: srvTrips,
              maintenanceRecords: srvMaint,
              documents: srvDocs,
            });

            setData({
              lorries: cleanedSrv.lorries,
              trips: cleanedSrv.trips,
              company: normalizeCompanyDetails(p.company),
            });
            if (Array.isArray(p.enquiries)) {
              setEnquiries(
                p.enquiries.map((e) => ({
                  ...e,
                  status: e.status ?? "New",
                })),
              );
            }
            setAdminData((current) => ({
              ...current,
              drivers: cleanedSrv.drivers,
              maintenanceRecords: cleanedSrv.maintenanceRecords,
              documents: cleanedSrv.documents,
              readNotificationIds: Array.isArray(p.readNotificationIds)
                ? [...new Set(p.readNotificationIds)]
                : current.readNotificationIds,
              customers: Array.isArray(p.customers)
                ? deduplicateCustomers(p.customers)
                : current.customers,
              categories:
                Array.isArray(p.categories) && p.categories.length > 0
                  ? deduplicateCategories(p.categories)
                  : current.categories,
              services: normalizeServicesImages(
                Array.isArray(p.services) && p.services.length > 0
                  ? deduplicateServices(p.services)
                  : current.services,
              ),
              contactMessages: Array.isArray(p.contactMessages)
                ? p.contactMessages
                : current.contactMessages,
              websiteContent: p.websiteContent
                ? normalizeWebsiteContentImages(p.websiteContent)
                : current.websiteContent,
            }));
          }
          serverFleetLoadedRef.current = true;
        })
        .catch(() => {
          serverFleetLoadedRef.current = true;
        });

      getAdminAuthStatusFn()
        .then((status) => {
          setRegisteredAdminEmail(status.registeredEmail);
          setServerHasAdmin(!status.requiresSetup);
          if (status.seededUsers.length > 0) {
            setAdminData((current) => {
              const filteredCurrent = current.adminUsers.filter(
                (u) =>
                  !(
                    u.id === "user-1" &&
                    u.email.toLowerCase() === "admin@gmail.com" &&
                    !u.passwordModified
                  ),
              );
              return {
                ...current,
                adminUsers: deduplicateAdminUsers([...status.seededUsers, ...filteredCurrent]),
              };
            });
          } else if (status.requiresSetup) {
            setAdminData((current) => ({
              ...current,
              adminUsers: current.adminUsers.filter(
                (u) =>
                  !(
                    u.id === "user-1" &&
                    u.email.toLowerCase() === "admin@gmail.com" &&
                    !u.passwordModified
                  ),
              ),
            }));
          }
        })
        .catch(() => {
          // Non-fatal fallback if SSR status endpoint is unavailable.
        });
    }
  }, []);

  useEffect(() => {
    if (ready) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, ready]);

  useEffect(() => {
    if (ready) {
      window.localStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(enquiries));
    }
  }, [enquiries, ready]);

  useEffect(() => {
    if (ready) {
      window.localStorage.setItem(ADMIN_DATA_STORAGE_KEY, JSON.stringify(adminData));
    }
  }, [adminData, ready]);

  useEffect(() => {
    if (!ready || !serverFleetLoadedRef.current || import.meta.env["VITEST"]) return;
    const timer = window.setTimeout(() => {
      saveFleetDbFn({
        data: {
          payload: {
            trips: data.trips,
            lorries: data.lorries,
            company: data.company,
            enquiries,
            drivers: adminData.drivers,
            maintenanceRecords: adminData.maintenanceRecords,
            documents: adminData.documents,
            readNotificationIds: adminData.readNotificationIds,
            customers: adminData.customers,
            categories: adminData.categories,
            services: adminData.services,
            contactMessages: adminData.contactMessages,
            websiteContent: adminData.websiteContent,
          },
        },
      }).catch(() => {
        // localStorage remains the active fallback if server write is unavailable
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [ready, data, enquiries, adminData]);

  useEffect(() => {
    if (!ready) return;
    if (user) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user, ready]);

  useEffect(() => {
    if (!ready) return;
    if (adminSession && isAdminRole(adminSession.role)) {
      window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(adminSession));
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    }
  }, [adminSession, ready]);

  const adminPermissions = useMemo(
    () =>
      adminSession && isAdminRole(adminSession.role)
        ? ROLE_PERMISSIONS[adminSession.role]
        : ROLE_PERMISSIONS.Viewer,
    [adminSession],
  );

  const notifications = useMemo(
    () =>
      buildAdminNotifications(
        data.trips,
        data.lorries,
        adminData.maintenanceRecords,
        adminData.documents,
      ),
    [data.trips, data.lorries, adminData.maintenanceRecords, adminData.documents],
  );

  const unreadNotificationCount = useMemo(
    () => notifications.filter((item) => !adminData.readNotificationIds.includes(item.id)).length,
    [notifications, adminData.readNotificationIds],
  );

  const newEnquiryCount = useMemo(
    () =>
      enquiries.filter((e) => (e.status ?? "New") === "New").length +
      adminData.contactMessages.filter((m) => m.status === "New").length,
    [enquiries, adminData.contactMessages],
  );

  function addTrip(trip: NewTrip) {
    const highestNumber = data.trips.reduce((highest, item) => {
      const value = Number(item.tripNumber.replace(/\D/g, ""));
      return Number.isFinite(value) ? Math.max(highest, value) : highest;
    }, 1048);
    const newTrip: Trip = {
      ...trip,
      id: `trip-${Date.now()}`,
      tripNumber: `TR-${highestNumber + 1}`,
    };
    setData((current) => ({ ...current, trips: [newTrip, ...current.trips] }));
    return newTrip;
  }

  function updateTrip(id: string, updates: Partial<Trip>) {
    setData((current) => ({
      ...current,
      trips: current.trips.map((trip) => (trip.id === id ? { ...trip, ...updates } : trip)),
    }));
  }

  function deleteTrip(id: string) {
    setData((current) => ({
      ...current,
      trips: current.trips.filter((trip) => trip.id !== id),
    }));
  }

  function updateDriver(lorryId: string, driver: Driver) {
    setData((current) => ({
      ...current,
      lorries: current.lorries.map((lorry) =>
        lorry.id === lorryId ? { ...lorry, driver } : lorry,
      ),
    }));
    setAdminData((current) => ({
      ...current,
      drivers: current.drivers.map((item) =>
        item.assignedLorryId === lorryId
          ? {
              ...item,
              name: driver.name,
              phone: driver.phone,
              license: driver.license,
              experience: driver.experience ?? item.experience,
            }
          : item,
      ),
    }));
  }

  function addVehicle(vehicle: NewVehicle): MutationResult<Lorry> {
    if (hasDuplicateVehicle(data.lorries, vehicle.registration)) {
      return {
        ok: false,
        error: `A vehicle with registration ${vehicle.registration} already exists.`,
      };
    }

    const created: Lorry = {
      ...vehicle,
      image: normalizeLocalImagePath(vehicle.image, DEFAULT_LORRY_IMAGE),
      id: `lorry-${Date.now()}`,
    };
    setData((current) => ({
      ...current,
      lorries: [...current.lorries, created],
    }));

    // Reuse existing driver by licence if present, or create one linked driver record without duplicating.
    const driverLicenseNorm = normalizeIdentifier(vehicle.driver.license);
    setAdminData((current) => {
      const existingDriver = current.drivers.find(
        (d) => normalizeIdentifier(d.license) === driverLicenseNorm,
      );
      if (existingDriver) {
        return {
          ...current,
          drivers: current.drivers.map((d) =>
            d.id === existingDriver.id ? { ...d, assignedLorryId: created.id } : d,
          ),
        };
      }
      const newDriver: DriverRecord = {
        id: `driver-${Date.now()}`,
        name: vehicle.driver.name,
        phone: vehicle.driver.phone,
        email: `${vehicle.driver.name.toLowerCase().replace(/\s+/g, ".")}@chemlinelogistics.in`,
        license: vehicle.driver.license,
        licenseExpiry: "2027-12-31",
        experience: vehicle.driver.experience ?? "Hazmat Certified",
        status: "Active",
        assignedLorryId: created.id,
      };
      return {
        ...current,
        drivers: [newDriver, ...current.drivers],
      };
    });

    return { ok: true, data: created };
  }

  function updateVehicle(id: string, updates: Partial<Lorry>): MutationResult<Lorry> {
    if (updates.registration && hasDuplicateVehicle(data.lorries, updates.registration, id)) {
      return {
        ok: false,
        error: `Another vehicle with registration ${updates.registration} already exists.`,
      };
    }
    let updatedLorry: Lorry | undefined;
    setData((current) => ({
      ...current,
      lorries: current.lorries.map((lorry) => {
        if (lorry.id === id) {
          const defaults = defaultLorries.find((d) => d.id === id);
          const nextImage =
            updates.image !== undefined
              ? normalizeLocalImagePath(updates.image, defaults?.image ?? DEFAULT_LORRY_IMAGE)
              : normalizeLocalImagePath(lorry.image, defaults?.image ?? DEFAULT_LORRY_IMAGE);
          updatedLorry = { ...lorry, ...updates, image: nextImage };
          return updatedLorry;
        }
        return lorry;
      }),
    }));
    if (updates.driver) {
      updateDriver(id, updates.driver);
    }
    return updatedLorry ? { ok: true, data: updatedLorry } : { ok: true };
  }

  function deleteVehicle(id: string) {
    const hasActiveTrips = data.trips.some(
      (trip) => trip.lorryId === id && (trip.status === "In Transit" || trip.status === "Pending"),
    );
    if (hasActiveTrips) {
      return {
        ok: false,
        reason:
          "Cannot delete a vehicle with Pending or In Transit shipments. Reassign or complete them first.",
      };
    }
    setData((current) => ({
      ...current,
      lorries: current.lorries.filter((lorry) => lorry.id !== id),
    }));
    setAdminData((current) => ({
      ...current,
      drivers: current.drivers.map((d) =>
        d.assignedLorryId === id ? { ...d, assignedLorryId: "" } : d,
      ),
      maintenanceRecords: current.maintenanceRecords.filter((m) => m.lorryId !== id),
      documents: current.documents.filter(
        (doc) => !(doc.entityType === "Vehicle" && doc.entityId === id),
      ),
    }));
    return { ok: true };
  }

  function syncDriverToLorry(driver: DriverRecord) {
    if (!driver.assignedLorryId) return;
    setData((current) => ({
      ...current,
      lorries: current.lorries.map((lorry) =>
        lorry.id === driver.assignedLorryId
          ? {
              ...lorry,
              driver: {
                name: driver.name,
                phone: driver.phone,
                license: driver.license,
                experience: driver.experience,
              },
            }
          : lorry,
      ),
    }));
  }

  function addDriverRecord(driver: NewDriverRecord): MutationResult<DriverRecord> {
    const dup = hasDuplicateDriver(adminData.drivers, driver.license, driver.phone);
    if (dup.duplicate) {
      return {
        ok: false,
        error:
          dup.field === "license"
            ? `A driver with licence ${driver.license} already exists.`
            : `A driver with phone number ${driver.phone} already exists.`,
      };
    }
    const created: DriverRecord = {
      ...driver,
      id: `driver-${Date.now()}`,
    };
    setAdminData((current) => ({
      ...current,
      drivers: [
        created,
        ...current.drivers.map((item) =>
          created.assignedLorryId && item.assignedLorryId === created.assignedLorryId
            ? { ...item, assignedLorryId: "" }
            : item,
        ),
      ],
    }));
    syncDriverToLorry(created);
    return { ok: true, data: created };
  }

  function updateDriverRecord(
    id: string,
    updates: Partial<DriverRecord>,
  ): MutationResult<DriverRecord> {
    const currentRecord = adminData.drivers.find((d) => d.id === id);
    if (!currentRecord) {
      return { ok: false, error: "Driver record not found." };
    }
    const nextLicense = updates.license ?? currentRecord.license;
    const nextPhone = updates.phone ?? currentRecord.phone;
    const dup = hasDuplicateDriver(adminData.drivers, nextLicense, nextPhone, id);
    if (dup.duplicate) {
      return {
        ok: false,
        error:
          dup.field === "license"
            ? `Another driver already holds licence ${nextLicense}.`
            : `Another driver already uses phone ${nextPhone}.`,
      };
    }

    let updatedRecord: DriverRecord | null = null;
    setAdminData((current) => {
      const nextDrivers = current.drivers.map((item) => {
        if (item.id === id) {
          updatedRecord = { ...item, ...updates };
          return updatedRecord;
        }
        if (updates.assignedLorryId && item.assignedLorryId === updates.assignedLorryId) {
          return { ...item, assignedLorryId: "" };
        }
        return item;
      });
      return { ...current, drivers: nextDrivers };
    });
    if (updatedRecord) {
      syncDriverToLorry(updatedRecord);
      return { ok: true, data: updatedRecord };
    }
    return { ok: true };
  }

  function deleteDriverRecord(id: string) {
    setAdminData((current) => ({
      ...current,
      drivers: current.drivers.filter((item) => item.id !== id),
      documents: current.documents.filter(
        (doc) => !(doc.entityType === "Driver" && doc.entityId === id),
      ),
    }));
  }

  function addMaintenanceRecord(record: NewMaintenanceRecord): MutationResult<MaintenanceRecord> {
    if (
      hasDuplicateMaintenance(
        adminData.maintenanceRecords,
        record.lorryId,
        record.title,
        record.date,
      )
    ) {
      return {
        ok: false,
        error: "An identical maintenance record for this vehicle and date already exists.",
      };
    }
    const created: MaintenanceRecord = {
      ...record,
      id: `maint-${Date.now()}`,
    };
    setAdminData((current) => ({
      ...current,
      maintenanceRecords: [created, ...current.maintenanceRecords],
    }));
    return { ok: true, data: created };
  }

  function updateMaintenanceRecord(
    id: string,
    updates: Partial<MaintenanceRecord>,
  ): MutationResult<MaintenanceRecord> {
    const existing = adminData.maintenanceRecords.find((m) => m.id === id);
    if (!existing) return { ok: false, error: "Maintenance record not found." };
    const nextLorry = updates.lorryId ?? existing.lorryId;
    const nextTitle = updates.title ?? existing.title;
    const nextDate = updates.date ?? existing.date;
    if (hasDuplicateMaintenance(adminData.maintenanceRecords, nextLorry, nextTitle, nextDate, id)) {
      return {
        ok: false,
        error: "Another maintenance record for this vehicle, title, and date already exists.",
      };
    }
    setAdminData((current) => ({
      ...current,
      maintenanceRecords: current.maintenanceRecords.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      ),
    }));
    return { ok: true };
  }

  function deleteMaintenanceRecord(id: string) {
    setAdminData((current) => ({
      ...current,
      maintenanceRecords: current.maintenanceRecords.filter((item) => item.id !== id),
    }));
  }

  function addDocument(doc: NewFleetDocument): MutationResult<FleetDocument> {
    if (hasDuplicateDocument(adminData.documents, doc.category, doc.documentNumber)) {
      return {
        ok: false,
        error: `${doc.category} #${doc.documentNumber} is already uploaded.`,
      };
    }
    const created: FleetDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
    };
    setAdminData((current) => ({
      ...current,
      documents: [created, ...current.documents],
    }));
    return { ok: true, data: created };
  }

  function updateDocument(
    id: string,
    updates: Partial<FleetDocument>,
  ): MutationResult<FleetDocument> {
    const existing = adminData.documents.find((d) => d.id === id);
    if (!existing) return { ok: false, error: "Document not found." };
    const nextCat = updates.category ?? existing.category;
    const nextNum = updates.documentNumber ?? existing.documentNumber;
    if (hasDuplicateDocument(adminData.documents, nextCat, nextNum, id)) {
      return {
        ok: false,
        error: `${nextCat} #${nextNum} already exists.`,
      };
    }
    setAdminData((current) => ({
      ...current,
      documents: current.documents.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    }));
    return { ok: true };
  }

  function deleteDocument(id: string) {
    setAdminData((current) => ({
      ...current,
      documents: current.documents.filter((item) => item.id !== id),
    }));
  }

  const requiresAdminSetup = useMemo(() => {
    const hasValidLocalSuperAdmin = adminData.adminUsers.some(
      (u) =>
        u.active &&
        u.role === "Super Admin" &&
        Boolean(u.passwordHash) &&
        !(u.id === "user-1" && u.email.toLowerCase() === "admin@gmail.com" && !u.passwordModified),
    );
    if (serverHasAdmin === false && !hasValidLocalSuperAdmin) return true;
    return !hasValidLocalSuperAdmin && serverHasAdmin !== true;
  }, [adminData.adminUsers, serverHasAdmin]);

  async function setupSuperAdmin(input: { email: string; name: string; password: string }) {
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanName = input.name.trim() || "Super Admin";
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (input.password.length < 8) {
      return { ok: false, error: "Password must be at least 8 characters long." };
    }

    const isTestRuntime = Boolean(import.meta.env["VITEST"]);
    if (isTestRuntime) {
      const alreadyHas = adminData.adminUsers.some(
        (u) => u.active && u.role === "Super Admin" && Boolean(u.passwordHash),
      );
      if (alreadyHas) {
        return { ok: false, error: "Super Admin credentials are already configured." };
      }
      const passwordHash = await hashPassword(input.password);
      const created: AdminUser = {
        id: "user-super-admin",
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        passwordModified: true,
        role: "Super Admin",
        active: true,
        createdAt: new Date().toISOString().slice(0, 10),
        lastLogin: "Never",
      };
      setRegisteredAdminEmail(cleanEmail);
      setServerHasAdmin(true);
      setAdminData((current) => ({
        ...current,
        adminUsers: deduplicateAdminUsers([created, ...current.adminUsers]),
      }));
      return { ok: true, adminUser: created };
    }

    try {
      const res = await setupSuperAdminFn({
        data: {
          email: cleanEmail,
          name: cleanName,
          password: input.password,
          clientUsers: adminData.adminUsers,
        },
      });
      if (!res.ok || !res.adminUser) {
        return { ok: false, error: res.error ?? "Unable to create Super Admin account." };
      }
      const createdUser = res.adminUser;
      setRegisteredAdminEmail(createdUser.email);
      setServerHasAdmin(true);
      setAdminData((current) => ({
        ...current,
        adminUsers: deduplicateAdminUsers([
          createdUser,
          ...current.adminUsers.filter(
            (u) =>
              u.email.toLowerCase() !== createdUser.email.toLowerCase() &&
              !(u.id === "user-1" && u.email.toLowerCase() === "admin@gmail.com"),
          ),
        ]),
      }));
      return { ok: true, adminUser: createdUser };
    } catch {
      return { ok: false, error: "Unable to complete Super Admin setup. Please try again." };
    }
  }

  async function loginAdmin(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return { ok: false, error: "Email and password are required." };
    }

    let result: {
      ok: boolean;
      error?: string;
      session?: AdminSession;
      adminUser?: AdminUser;
    };
    const isTestRuntime = Boolean(import.meta.env["VITEST"]);
    if (isTestRuntime) {
      const envEmail = typeof process !== "undefined" ? process.env["ADMIN_EMAIL"] : undefined;
      const envPassword =
        typeof process !== "undefined" ? process.env["ADMIN_PASSWORD"] : undefined;
      const envPasswordHash =
        typeof process !== "undefined" ? process.env["ADMIN_PASSWORD_HASH"] : undefined;
      result = await authenticateAdminCredentials(normalizedEmail, password, adminData.adminUsers, {
        ...(envEmail ? { adminEmail: envEmail } : {}),
        ...(envPassword ? { adminPassword: envPassword } : {}),
        ...(envPasswordHash ? { adminPasswordHash: envPasswordHash } : {}),
      });
    } else {
      try {
        result = await verifyAdminLoginFn({
          data: {
            email: normalizedEmail,
            password,
            clientUsers: adminData.adminUsers,
          },
        });
      } catch {
        return { ok: false, error: "Unable to verify credentials. Please try again." };
      }
    }

    if (!result.ok || !result.session) {
      return { ok: false, error: result.error ?? "Invalid credentials." };
    }

    const session = result.session;
    const today = new Date().toISOString().slice(0, 10);
    setAdminSession(session);
    setServerHasAdmin(true);
    setAdminData((current) => {
      const ensured = result.adminUser
        ? ensureInitialAdminUser(
            current.adminUsers,
            result.adminUser.email,
            result.adminUser.passwordHash,
          )
        : current.adminUsers;
      return {
        ...current,
        adminUsers: ensured.map((u) =>
          u.id === session.userId || u.email.toLowerCase() === session.email.toLowerCase()
            ? { ...u, lastLogin: today }
            : u,
        ),
      };
    });
    return { ok: true, session };
  }

  function logoutAdmin() {
    setAdminSession(null);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      window.localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    }
  }

  async function addAdminUser(input: NewAdminUserInput) {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (adminData.adminUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: "A user with this email already exists." };
    }
    const passwordHash = await hashPassword(input.password);
    const created: AdminUser = {
      id: `user-${Date.now()}`,
      name: input.name.trim(),
      email: input.email.trim(),
      passwordHash,
      role: input.role,
      active: input.active,
      createdAt: new Date().toISOString().slice(0, 10),
      lastLogin: "Never",
    };
    const nextUsers = [created, ...adminData.adminUsers];
    setAdminData((current) => ({
      ...current,
      adminUsers: [created, ...current.adminUsers],
    }));
    if (!import.meta.env["VITEST"] && adminSession) {
      syncAdminUsersServerFn({
        data: { actorEmail: adminSession.email, adminUsers: nextUsers },
      }).catch(() => {});
    }
    return { ok: true, user: created };
  }

  async function updateAdminUser(
    id: string,
    updates: Partial<Omit<AdminUser, "id" | "passwordHash">> & { password?: string },
  ) {
    if (updates.email) {
      const normalized = updates.email.trim().toLowerCase();
      if (adminData.adminUsers.some((u) => u.id !== id && u.email.toLowerCase() === normalized)) {
        return { ok: false, error: "Another user already uses this email." };
      }
    }
    const nextPasswordHash = updates.password ? await hashPassword(updates.password) : undefined;
    const { password: _ignored, ...rest } = updates;

    const nextUsers = adminData.adminUsers.map((u) =>
      u.id === id
        ? {
            ...u,
            ...rest,
            ...(nextPasswordHash ? { passwordHash: nextPasswordHash, passwordModified: true } : {}),
          }
        : u,
    );
    setAdminData((current) => ({
      ...current,
      adminUsers: nextUsers,
    }));
    if (!import.meta.env["VITEST"] && adminSession) {
      syncAdminUsersServerFn({
        data: { actorEmail: adminSession.email, adminUsers: nextUsers },
      }).catch(() => {});
    }
    if (adminSession && adminSession.userId === id) {
      const nextRole = updates.role ?? adminSession.role;
      if (updates.active === false || !isAdminRole(nextRole)) {
        logoutAdmin();
      } else {
        setAdminSession((current) =>
          current
            ? {
                ...current,
                name: updates.name ?? current.name,
                email: updates.email ?? current.email,
                role: nextRole,
              }
            : current,
        );
      }
    }
    return { ok: true };
  }

  function deleteAdminUser(id: string) {
    if (adminSession?.userId === id) {
      return { ok: false, reason: "You cannot delete the currently signed-in admin account." };
    }
    const target = adminData.adminUsers.find((u) => u.id === id);
    const superAdmins = adminData.adminUsers.filter((u) => u.role === "Super Admin" && u.active);
    if (target?.role === "Super Admin" && superAdmins.length <= 1) {
      return { ok: false, reason: "At least one active Super Admin account is required." };
    }
    const nextUsers = adminData.adminUsers.filter((u) => u.id !== id);
    setAdminData((current) => ({
      ...current,
      adminUsers: nextUsers,
    }));
    if (!import.meta.env["VITEST"] && adminSession) {
      syncAdminUsersServerFn({
        data: { actorEmail: adminSession.email, adminUsers: nextUsers },
      }).catch(() => {});
    }
    return { ok: true };
  }

  function markNotificationRead(id: string) {
    setAdminData((current) =>
      current.readNotificationIds.includes(id)
        ? current
        : { ...current, readNotificationIds: [...current.readNotificationIds, id] },
    );
  }

  function markAllNotificationsRead() {
    setAdminData((current) => ({
      ...current,
      readNotificationIds: notifications.map((n) => n.id),
    }));
  }

  function convertEnquiryToTrip(enquiryId: string) {
    const enquiry = enquiries.find((item) => item.id === enquiryId);
    if (!enquiry) return null;
    const fallbackLorryId = data.lorries[0]?.id ?? "lorry-1";
    const assignedLorryId =
      enquiry.preferredLorryId !== "any" &&
      data.lorries.some((l) => l.id === enquiry.preferredLorryId)
        ? enquiry.preferredLorryId
        : fallbackLorryId;
    const created = addTrip({
      pickupCompany: enquiry.loadingCompany,
      pickupLocation: enquiry.loadingLocation,
      deliveryCompany: enquiry.deliveryCompany,
      deliveryLocation: enquiry.deliveryLocation,
      chemical: enquiry.chemical,
      quantity: enquiry.quantity,
      unit: enquiry.unit,
      date: enquiry.preferredDate,
      lorryId: assignedLorryId,
      status: "Pending",
      payment: 42000,
      paymentStatus: "Pending",
      diesel: 9000,
      toll: 1100,
      driverSalary: 2400,
      maintenance: 850,
      other: 350,
    });
    setEnquiries((current) =>
      current.map((item) => (item.id === enquiryId ? { ...item, status: "Resolved" } : item)),
    );
    return created;
  }

  function updateEnquiryStatus(id: string, status: EnquiryStatus) {
    setEnquiries((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
  }

  function deleteEnquiry(id: string) {
    setEnquiries((current) => current.filter((item) => item.id !== id));
  }

  function addContactMessage(msg: NewContactMessage) {
    const created: ContactMessage = {
      ...msg,
      id: `msg-${Date.now()}`,
      reference: `MSG-${100 + adminData.contactMessages.length + 1}`,
      status: "New",
      createdAt: new Date().toISOString(),
    };
    setAdminData((current) => ({
      ...current,
      contactMessages: [created, ...current.contactMessages],
    }));
    return created;
  }

  function updateContactMessageStatus(id: string, status: EnquiryStatus) {
    setAdminData((current) => ({
      ...current,
      contactMessages: current.contactMessages.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
  }

  function deleteContactMessage(id: string) {
    setAdminData((current) => ({
      ...current,
      contactMessages: current.contactMessages.filter((m) => m.id !== id),
    }));
  }

  function addCustomer(customer: NewCustomer): MutationResult<CustomerRecord> {
    const check = hasDuplicateCustomer(
      adminData.customers,
      customer.companyName,
      customer.email,
      customer.phone,
    );
    if (check.duplicate) {
      return {
        ok: false,
        error:
          check.field === "email"
            ? "A customer with this email already exists."
            : check.field === "phone"
              ? "A customer with this phone number already exists."
              : "A customer with this company name already exists.",
      };
    }
    const created: CustomerRecord = {
      ...customer,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setAdminData((current) => ({
      ...current,
      customers: [created, ...current.customers],
    }));
    return { ok: true, data: created };
  }

  function updateCustomer(
    id: string,
    updates: Partial<CustomerRecord>,
  ): MutationResult<CustomerRecord> {
    const target = adminData.customers.find((c) => c.id === id);
    if (!target) return { ok: false, error: "Customer not found." };
    const nextComp = updates.companyName ?? target.companyName;
    const nextEmail = updates.email ?? target.email;
    const nextPhone = updates.phone ?? target.phone;
    const check = hasDuplicateCustomer(adminData.customers, nextComp, nextEmail, nextPhone, id);
    if (check.duplicate) {
      return {
        ok: false,
        error: `Another customer already uses that ${check.field}.`,
      };
    }
    let updated: CustomerRecord | undefined;
    setAdminData((current) => ({
      ...current,
      customers: current.customers.map((c) => {
        if (c.id !== id) return c;
        updated = { ...c, ...updates };
        return updated;
      }),
    }));
    return { ok: true, ...(updated ? { data: updated } : {}) };
  }

  function deleteCustomer(id: string) {
    setAdminData((current) => ({
      ...current,
      customers: current.customers.filter((c) => c.id !== id),
    }));
  }

  function syncCustomersFromRecords(): number {
    const existingKeys = new Set(
      adminData.customers.map((c) => c.companyName.trim().toLowerCase()),
    );
    const candidates: CustomerRecord[] = [];
    const today = new Date().toISOString().slice(0, 10);

    for (const enq of enquiries) {
      for (const comp of [enq.loadingCompany, enq.deliveryCompany]) {
        const key = comp.trim().toLowerCase();
        if (!key || existingKeys.has(key)) continue;
        existingKeys.add(key);
        candidates.push({
          id: `cust-sync-${Date.now()}-${candidates.length + 1}`,
          companyName: comp.trim(),
          contactPerson: enq.contactName || "Dispatch Contact",
          phone: enq.phone || "",
          email: enq.email || "",
          city: comp === enq.loadingCompany ? enq.loadingLocation : enq.deliveryLocation,
          gstin: "",
          preferredChemicals: enq.chemical,
          status: "Active",
          notes: `Synced from enquiry ${enq.reference}`,
          createdAt: enq.createdAt.slice(0, 10) || today,
        });
      }
    }

    for (const trip of data.trips) {
      for (const comp of [trip.pickupCompany, trip.deliveryCompany]) {
        const key = comp.trim().toLowerCase();
        if (!key || existingKeys.has(key)) continue;
        existingKeys.add(key);
        candidates.push({
          id: `cust-sync-${Date.now()}-${candidates.length + 1}`,
          companyName: comp.trim(),
          contactPerson: "Operations Desk",
          phone: "",
          email: "",
          city: (comp === trip.pickupCompany ? trip.pickupLocation : trip.deliveryLocation) ?? "",
          gstin: "",
          preferredChemicals: trip.chemical,
          status: "Active",
          notes: `Synced from shipment ${trip.tripNumber}`,
          createdAt: trip.date || today,
        });
      }
    }

    if (candidates.length > 0) {
      setAdminData((current) => ({
        ...current,
        customers: deduplicateCustomers([...candidates, ...current.customers]),
      }));
    }
    return candidates.length;
  }

  function addCategory(category: NewCategory): MutationResult<ServiceCategory> {
    if (hasDuplicateCategory(adminData.categories, category.name)) {
      return { ok: false, error: `Category "${category.name}" already exists.` };
    }
    const created: ServiceCategory = {
      ...category,
      id: `cat-${Date.now()}`,
      slug:
        category.slug.trim() ||
        category.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
    };
    setAdminData((current) => ({
      ...current,
      categories: [...current.categories, created],
    }));
    return { ok: true, data: created };
  }

  function updateCategory(
    id: string,
    updates: Partial<ServiceCategory>,
  ): MutationResult<ServiceCategory> {
    const target = adminData.categories.find((c) => c.id === id);
    if (!target) return { ok: false, error: "Category not found." };
    const nextName = updates.name ?? target.name;
    if (hasDuplicateCategory(adminData.categories, nextName, id)) {
      return { ok: false, error: `Another category named "${nextName}" already exists.` };
    }
    let updated: ServiceCategory | undefined;
    setAdminData((current) => ({
      ...current,
      categories: current.categories.map((c) => {
        if (c.id !== id) return c;
        updated = { ...c, ...updates };
        return updated;
      }),
    }));
    return { ok: true, ...(updated ? { data: updated } : {}) };
  }

  function deleteCategory(id: string) {
    setAdminData((current) => ({
      ...current,
      categories: current.categories.filter((c) => c.id !== id),
    }));
  }

  function addService(service: NewService): MutationResult<ServiceOffering> {
    if (hasDuplicateService(adminData.services, service.title)) {
      return { ok: false, error: `Service "${service.title}" already exists.` };
    }
    const created: ServiceOffering = {
      ...service,
      image: normalizeLocalImagePath(service.image, DEFAULT_LORRY_IMAGE),
      id: `svc-${Date.now()}`,
    };
    setAdminData((current) => ({
      ...current,
      services: [created, ...current.services],
    }));
    return { ok: true, data: created };
  }

  function updateService(
    id: string,
    updates: Partial<ServiceOffering>,
  ): MutationResult<ServiceOffering> {
    const target = adminData.services.find((s) => s.id === id);
    if (!target) return { ok: false, error: "Service not found." };
    const nextTitle = updates.title ?? target.title;
    if (hasDuplicateService(adminData.services, nextTitle, id)) {
      return { ok: false, error: `Another service named "${nextTitle}" already exists.` };
    }
    let updated: ServiceOffering | undefined;
    setAdminData((current) => ({
      ...current,
      services: current.services.map((s) => {
        if (s.id !== id) return s;
        const defaults = defaultServiceCatalog.find((d) => d.id === id);
        const nextImage =
          updates.image !== undefined
            ? normalizeLocalImagePath(updates.image, defaults?.image ?? DEFAULT_LORRY_IMAGE)
            : normalizeLocalImagePath(s.image, defaults?.image ?? DEFAULT_LORRY_IMAGE);
        updated = { ...s, ...updates, image: nextImage };
        return updated;
      }),
    }));
    return { ok: true, ...(updated ? { data: updated } : {}) };
  }

  function deleteService(id: string) {
    setAdminData((current) => ({
      ...current,
      services: current.services.filter((s) => s.id !== id),
    }));
  }

  function updateWebsiteContent(websiteContent: WebsiteContent) {
    setAdminData((current) => ({
      ...current,
      websiteContent: normalizeWebsiteContentImages(websiteContent),
    }));
  }

  function resetWebsiteContent() {
    setAdminData((current) => ({ ...current, websiteContent: defaultWebsiteContent }));
  }

  async function changeOwnPassword(currentPassword: string, newPassword: string) {
    if (!adminSession) return { ok: false, error: "No active admin session." };
    const activeUser = adminData.adminUsers.find((u) => u.id === adminSession.userId);
    if (!activeUser) return { ok: false, error: "Admin account record not found." };
    const matches = await verifyPassword(currentPassword, activeUser.passwordHash);
    if (!matches) {
      return { ok: false, error: "Current password is incorrect." };
    }
    if (!import.meta.env["VITEST"]) {
      try {
        const srv = await updateAdminPasswordServerFn({
          data: {
            email: activeUser.email,
            currentPassword,
            newPassword,
            clientUsers: adminData.adminUsers,
          },
        });
        if (!srv.ok) {
          return { ok: false, error: srv.error ?? "Failed to update password." };
        }
      } catch {
        // Continue local hashed update if server endpoint unavailable
      }
    }
    return updateAdminUser(activeUser.id, { password: newPassword });
  }

  async function updateOwnProfile(updates: { name: string; email: string }) {
    if (!adminSession) return { ok: false, error: "No active admin session." };
    return updateAdminUser(adminSession.userId, {
      name: updates.name.trim(),
      email: updates.email.trim(),
    });
  }

  function updateCompany(company: CompanyDetails) {
    setData((current) => ({ ...current, company }));
  }

  function addEnquiry(enquiry: NewEnquiry) {
    const created: TripEnquiry = {
      ...enquiry,
      id: `enq-${Date.now()}`,
      reference: `ENQ-${100 + enquiries.length + 1}`,
      status: "New",
      createdAt: new Date().toISOString(),
    };
    setEnquiries((current) => [created, ...current]);
    return created;
  }

  function login(nextUser: AuthUser) {
    setUser(nextUser);
  }

  function logout() {
    setUser(null);
  }

  function resetSampleData() {
    setData({
      trips: sampleData.trips,
      lorries: sampleData.lorries,
      company: defaultCompanyDetails,
    });
    setAdminData({
      drivers: defaultDrivers,
      maintenanceRecords: defaultMaintenanceRecords,
      documents: defaultDocuments,
      adminUsers: defaultAdminUsers,
      readNotificationIds: [],
      customers: defaultCustomers,
      categories: defaultServiceCategories,
      services: defaultServiceCatalog,
      contactMessages: [],
      websiteContent: defaultWebsiteContent,
    });
  }

  return (
    <TransportContext.Provider
      value={{
        ...data,
        ready,
        user,
        enquiries,
        contactMessages: adminData.contactMessages,
        customers: adminData.customers,
        categories: adminData.categories,
        services: adminData.services,
        websiteContent: adminData.websiteContent,
        drivers: adminData.drivers,
        maintenanceRecords: adminData.maintenanceRecords,
        documents: adminData.documents,
        adminUsers: adminData.adminUsers,
        adminSession,
        adminPermissions,
        notifications,
        readNotificationIds: adminData.readNotificationIds,
        unreadNotificationCount,
        newEnquiryCount,
        addTrip,
        updateTrip,
        deleteTrip,
        updateDriver,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        addDriverRecord,
        updateDriverRecord,
        deleteDriverRecord,
        addMaintenanceRecord,
        updateMaintenanceRecord,
        deleteMaintenanceRecord,
        addDocument,
        updateDocument,
        deleteDocument,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        syncCustomersFromRecords,
        addCategory,
        updateCategory,
        deleteCategory,
        addService,
        updateService,
        deleteService,
        updateEnquiryStatus,
        deleteEnquiry,
        addContactMessage,
        updateContactMessageStatus,
        deleteContactMessage,
        updateWebsiteContent,
        resetWebsiteContent,
        requiresAdminSetup,
        registeredAdminEmail,
        setupSuperAdmin,
        loginAdmin,
        logoutAdmin,
        addAdminUser,
        updateAdminUser,
        changeOwnPassword,
        updateOwnProfile,
        deleteAdminUser,
        markNotificationRead,
        markAllNotificationsRead,
        convertEnquiryToTrip,
        updateCompany,
        addEnquiry,
        login,
        logout,
        resetSampleData,
      }}
    >
      {children}
    </TransportContext.Provider>
  );
}

export function useTransport() {
  const context = useContext(TransportContext);
  if (!context) throw new Error("useTransport must be used within TransportProvider");
  return context;
}
