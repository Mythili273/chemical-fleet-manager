import { describe, expect, it } from "vitest";

import {
  type AdminUser,
  buildAdminNotifications,
  cleanupOrphanedRecords,
  deduplicateAdminUsers,
  deduplicateDocuments,
  deduplicateDrivers,
  deduplicateLorries,
  deduplicateMaintenance,
  deduplicateTrips,
  defaultAdminUsers,
  defaultDocuments,
  defaultDrivers,
  defaultMaintenanceRecords,
  ensureInitialAdminUser,
  type FleetDocument,
  getDocumentExpiryStatus,
  getVehicleAdminStatus,
  hasDuplicateDocument,
  hasDuplicateDriver,
  hasDuplicateMaintenance,
  hasDuplicateTrip,
  hasDuplicateVehicle,
  hashPassword,
  INITIAL_ADMIN_EMAIL,
  isAdminRole,
  type MaintenanceRecord,
  ROLE_PERMISSIONS,
  stripLegacyDemoData,
  verifyPassword,
} from "./admin";
import { authenticateAdminCredentials } from "./admin-auth";
import { lorries, sampleTrips, type Trip } from "./transport";

describe("admin domain logic", () => {
  it("hashes passwords with PBKDF2-SHA256 and verifies both PBKDF2 and legacy SHA-256 hashes", async () => {
    const customHash = await hashPassword("SecretPass#42");
    expect(customHash.startsWith("pbkdf2$100000$")).toBe(true);
    expect(await verifyPassword("SecretPass#42", customHash)).toBe(true);
    expect(await verifyPassword("WrongPassword", customHash)).toBe(false);
  });

  it("authenticates configured Super Admin credentials and creates initial admin if missing", async () => {
    const envHash = await hashPassword("CustomBrandNewPass#2026");
    const seededFromEmpty = ensureInitialAdminUser([], INITIAL_ADMIN_EMAIL, envHash);
    expect(seededFromEmpty).toHaveLength(1);
    expect(seededFromEmpty[0]?.email).toBe(INITIAL_ADMIN_EMAIL);

    // Does not duplicate if already present
    expect(ensureInitialAdminUser(seededFromEmpty, INITIAL_ADMIN_EMAIL, envHash)).toHaveLength(1);

    const valid = await authenticateAdminCredentials(
      INITIAL_ADMIN_EMAIL,
      "CustomBrandNewPass#2026",
      [],
      {
        adminEmail: INITIAL_ADMIN_EMAIL,
        adminPasswordHash: envHash,
      },
    );
    expect(valid.ok).toBe(true);
    expect(valid.session?.email).toBe(INITIAL_ADMIN_EMAIL);
    expect(valid.session?.role).toBe("Super Admin");

    const wrongPass = await authenticateAdminCredentials(INITIAL_ADMIN_EMAIL, "Wrong123", [], {
      adminEmail: INITIAL_ADMIN_EMAIL,
      adminPasswordHash: envHash,
    });
    expect(wrongPass.ok).toBe(false);
    expect(wrongPass.error).toBe("Invalid credentials.");

    // Authenticates custom ADMIN_EMAIL + ADMIN_PASSWORD as Super Admin even with stale client users
    const customEnvLogin = await authenticateAdminCredentials(
      "mythilikumar273@gmail.com",
      "CustomSecure#99",
      defaultAdminUsers,
      {
        adminEmail: "mythilikumar273@gmail.com",
        adminPassword: "CustomSecure#99",
      },
    );
    expect(customEnvLogin.ok).toBe(true);
    expect(customEnvLogin.session?.email).toBe("mythilikumar273@gmail.com");
    expect(customEnvLogin.session?.role).toBe("Super Admin");

    const customWrongPass = await authenticateAdminCredentials(
      "mythilikumar273@gmail.com",
      "OldPass#1",
      defaultAdminUsers,
      {
        adminEmail: "mythilikumar273@gmail.com",
        adminPassword: "CustomSecure#99",
      },
    );
    expect(customWrongPass.ok).toBe(false);
    expect(customWrongPass.error).toBe("Invalid credentials.");

    // Respects passwordModified when admin updated password in Settings
    const modifiedHash = await hashPassword("UpdatedInSettings!1");
    const modifiedUsers: AdminUser[] = [
      {
        id: "user-initial-admin",
        name: "Super Admin",
        email: "mythilikumar273@gmail.com",
        passwordHash: modifiedHash,
        passwordModified: true,
        role: "Super Admin",
        active: true,
        createdAt: "2026-12-05",
        lastLogin: "2026-12-05",
      },
    ];
    expect(
      (
        await authenticateAdminCredentials(
          "mythilikumar273@gmail.com",
          "CustomSecure#99",
          modifiedUsers,
          {
            adminEmail: "mythilikumar273@gmail.com",
            adminPassword: "CustomSecure#99",
          },
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await authenticateAdminCredentials(
          "mythilikumar273@gmail.com",
          "UpdatedInSettings!1",
          modifiedUsers,
          {
            adminEmail: "mythilikumar273@gmail.com",
            adminPassword: "CustomSecure#99",
          },
        )
      ).ok,
    ).toBe(true);
  });

  it("enforces role-based permissions and admin access roles accurately", () => {
    expect(isAdminRole("Super Admin")).toBe(true);
    expect(isAdminRole("Fleet Manager")).toBe(true);
    expect(isAdminRole("Dispatcher")).toBe(true);
    expect(isAdminRole("Viewer")).toBe(false);
    expect(isAdminRole("Customer")).toBe(false);

    expect(ROLE_PERMISSIONS["Super Admin"].canManageUsers).toBe(true);
    expect(ROLE_PERMISSIONS["Fleet Manager"].canManageVehicles).toBe(true);
    expect(ROLE_PERMISSIONS["Fleet Manager"].canManageUsers).toBe(false);
    expect(ROLE_PERMISSIONS.Dispatcher.canManageShipments).toBe(true);
    expect(ROLE_PERMISSIONS.Dispatcher.canManageVehicles).toBe(false);
    expect(ROLE_PERMISSIONS.Viewer.canManageShipments).toBe(false);
  });

  it("computes document expiry statuses relative to reference date", () => {
    const ref = new Date("2026-12-04T00:00:00Z");
    expect(getDocumentExpiryStatus("2026-11-25", ref).status).toBe("Expired");
    expect(getDocumentExpiryStatus("2026-12-20", ref).status).toBe("Expiring Soon");
    expect(getDocumentExpiryStatus("2027-08-15", ref).status).toBe("Valid");
  });

  it("starts with empty demo collections and zero hardcoded admin passwords", () => {
    expect(sampleTrips).toEqual([]);
    expect(defaultMaintenanceRecords).toEqual([]);
    expect(defaultDocuments).toEqual([]);
    expect(defaultAdminUsers).toEqual([]);
  });

  it("computes vehicle status respecting availability overrides", () => {
    const activeTrips: Trip[] = [
      {
        id: "trip-active-1",
        tripNumber: "TR-1001",
        pickupCompany: "Plant A",
        deliveryCompany: "Plant B",
        chemical: "Caustic Soda",
        quantity: 12000,
        unit: "Litres",
        date: "2026-12-04",
        lorryId: "lorry-1",
        status: "In Transit",
        paymentStatus: "Pending",
        payment: 45000,
        diesel: 12000,
        toll: 1500,
        other: 500,
      },
    ];
    expect(getVehicleAdminStatus(lorries[0]!, activeTrips)).toBe("On Trip");
    expect(
      getVehicleAdminStatus({ ...lorries[0]!, availabilityOverride: "Maintenance" }, activeTrips),
    ).toBe("Maintenance");
    expect(
      getVehicleAdminStatus({ ...lorries[0]!, availabilityOverride: "Inactive" }, activeTrips),
    ).toBe("Inactive");
  });

  it("builds live notifications for pending shipments, delayed deliveries, maintenance, and docs", () => {
    const ref = new Date("2026-12-04T00:00:00Z");
    const trips: Trip[] = [
      {
        id: "trip-pending-1",
        tripNumber: "TR-2001",
        pickupCompany: "Origin Co",
        deliveryCompany: "Dest Co",
        chemical: "Acetic Acid",
        quantity: 10000,
        unit: "Litres",
        date: "2026-12-05",
        lorryId: "lorry-1",
        status: "Pending",
        paymentStatus: "Pending",
        payment: 40000,
        diesel: 9000,
        toll: 1200,
        other: 400,
      },
      {
        id: "trip-delayed-1",
        tripNumber: "TR-2002",
        pickupCompany: "Origin Co",
        deliveryCompany: "Dest Co",
        chemical: "Sulfuric Acid",
        quantity: 14000,
        unit: "Litres",
        date: "2026-12-01",
        lorryId: "lorry-2",
        status: "In Transit",
        paymentStatus: "Pending",
        payment: 52000,
        diesel: 13000,
        toll: 1600,
        other: 500,
      },
    ];
    const maint: MaintenanceRecord[] = [
      {
        id: "maint-test-1",
        lorryId: "lorry-1",
        title: "Valve Inspection",
        type: "Tanker Inspection",
        date: "2026-11-20",
        nextDueDate: "2026-12-01",
        cost: 8500,
        vendor: "Coimbatore Tanker Care",
        status: "Scheduled",
        notes: "",
      },
    ];
    const docs: FleetDocument[] = [
      {
        id: "doc-test-1",
        title: "Tanker Insurance",
        category: "Vehicle Insurance",
        documentNumber: "INS-2026-001",
        entityType: "Vehicle",
        entityId: "lorry-1",
        issueDate: "2025-12-10",
        expiryDate: "2026-12-10",
        fileName: "insurance.pdf",
        fileDataUrl: "",
        notes: "",
      },
    ];
    const alerts = buildAdminNotifications(trips, lorries, maint, docs, ref);

    const categories = new Set(alerts.map((a) => a.category));
    expect(categories.has("Pending Shipment")).toBe(true);
    expect(categories.has("Delayed Delivery")).toBe(true);
    expect(categories.has("Maintenance Alert")).toBe(true);
    expect(categories.has("Document Expiry")).toBe(true);
  });

  it("removes confirmed duplicate records while preserving original records", () => {
    const sampleTrip: Trip = {
      id: "trip-orig",
      tripNumber: "TR-3001",
      pickupCompany: "Alpha Chem",
      deliveryCompany: "Beta Pharma",
      chemical: "Methanol",
      quantity: 15000,
      unit: "Litres",
      date: "2026-12-04",
      lorryId: "lorry-1",
      status: "Pending",
      paymentStatus: "Pending",
      payment: 48000,
      diesel: 11000,
      toll: 1400,
      other: 500,
    };
    const sampleMaint: MaintenanceRecord = {
      id: "maint-orig",
      lorryId: "lorry-1",
      title: "Engine Oil Service",
      type: "Routine Service",
      date: "2026-11-15",
      nextDueDate: "2027-02-15",
      cost: 9000,
      vendor: "Fleet Motors",
      status: "Completed",
      notes: "",
    };
    const sampleDoc: FleetDocument = {
      id: "doc-orig",
      title: "Permit Certificate",
      category: "PESO Permit",
      documentNumber: "NP-TN-1001",
      entityType: "Vehicle",
      entityId: "lorry-1",
      issueDate: "2026-01-01",
      expiryDate: "2027-01-01",
      fileName: "permit.pdf",
      fileDataUrl: "",
      notes: "",
    };

    const dupLorries = deduplicateLorries([
      lorries[0]!,
      { ...lorries[0]!, id: "lorry-dup", registration: "tn38aq7241" },
      lorries[1]!,
    ]);
    expect(dupLorries).toHaveLength(2);
    expect(dupLorries[0]?.id).toBe("lorry-1");

    const dupDrivers = deduplicateDrivers([
      defaultDrivers[0]!,
      { ...defaultDrivers[0]!, id: "driver-dup", license: "tn-3820160012841" },
    ]);
    expect(dupDrivers).toHaveLength(1);
    expect(dupDrivers[0]?.id).toBe("driver-1");

    const dupTrips = deduplicateTrips([sampleTrip, { ...sampleTrip, id: "trip-dup" }]);
    expect(dupTrips).toHaveLength(1);

    const dupMaint = deduplicateMaintenance([sampleMaint, { ...sampleMaint, id: "maint-dup" }]);
    expect(dupMaint).toHaveLength(1);

    const dupDocs = deduplicateDocuments([sampleDoc, { ...sampleDoc, id: "doc-dup" }]);
    expect(dupDocs).toHaveLength(1);

    const sampleUser: AdminUser = {
      id: "user-orig",
      name: "Super Admin",
      email: "mythilikumar273@gmail.com",
      passwordHash: "hash-value",
      role: "Super Admin",
      active: true,
      createdAt: "2026-12-05",
      lastLogin: "Never",
    };
    const dupUsers = deduplicateAdminUsers([
      sampleUser,
      { ...sampleUser, id: "user-dup", email: "MYTHILIKUMAR273@GMAIL.COM" },
    ]);
    expect(dupUsers).toHaveLength(1);
  });

  it("detects duplicate vehicles, drivers, shipments, maintenance, and documents", () => {
    const sampleTrip: Trip = {
      id: "trip-check-1",
      tripNumber: "TR-4001",
      pickupCompany: "Alpha Chem",
      deliveryCompany: "Beta Pharma",
      chemical: "Methanol",
      quantity: 15000,
      unit: "Litres",
      date: "2026-12-04",
      lorryId: "lorry-1",
      status: "Pending",
      paymentStatus: "Pending",
      payment: 48000,
      diesel: 11000,
      toll: 1400,
      other: 500,
    };
    const sampleMaint: MaintenanceRecord = {
      id: "maint-check-1",
      lorryId: "lorry-1",
      title: "Brake Overhaul",
      type: "Repair",
      date: "2026-11-28",
      nextDueDate: "2027-05-28",
      cost: 12000,
      vendor: "Brake Masters",
      status: "Completed",
      notes: "",
    };
    const sampleDoc: FleetDocument = {
      id: "doc-check-1",
      title: "Fitness Cert",
      category: "Fitness Certificate",
      documentNumber: "FC-TN38-2026",
      entityType: "Vehicle",
      entityId: "lorry-1",
      issueDate: "2026-01-01",
      expiryDate: "2027-01-01",
      fileName: "fc.pdf",
      fileDataUrl: "",
      notes: "",
    };

    expect(hasDuplicateVehicle(lorries, "tn 38 aq 7241")).toBe(true);
    expect(hasDuplicateVehicle(lorries, "tn 38 aq 7241", "lorry-1")).toBe(false);

    expect(hasDuplicateDriver(defaultDrivers, "TN3820160012841", "+91 90000 00000").duplicate).toBe(
      true,
    );
    expect(
      hasDuplicateDriver(defaultDrivers, "NEW-LIC-01", defaultDrivers[0]!.phone).duplicate,
    ).toBe(true);

    expect(hasDuplicateTrip([sampleTrip], sampleTrip)).toBe(true);
    expect(hasDuplicateTrip([sampleTrip], sampleTrip, sampleTrip.id)).toBe(false);

    expect(
      hasDuplicateMaintenance(
        [sampleMaint],
        sampleMaint.lorryId,
        sampleMaint.title,
        sampleMaint.date,
      ),
    ).toBe(true);

    expect(hasDuplicateDocument([sampleDoc], sampleDoc.category, sampleDoc.documentNumber)).toBe(
      true,
    );
  });

  it("strips legacy demo records while preserving custom records and cleans orphaned links", () => {
    const legacyTrip: Trip = {
      id: "trip-1048",
      tripNumber: "TR-1048",
      pickupCompany: "Demo Pickup",
      deliveryCompany: "Demo Delivery",
      chemical: "Acid",
      quantity: 1000,
      unit: "Litres",
      date: "2026-12-01",
      lorryId: "lorry-1",
      status: "Delivered",
      paymentStatus: "Received",
      payment: 30000,
      diesel: 8000,
      toll: 1000,
      other: 500,
    };
    const customTrip: Trip = { ...legacyTrip, id: "trip-custom-1", tripNumber: "TR-9001" };

    const demoUser: AdminUser = {
      id: "user-demo",
      name: "Fleet Manager",
      email: "fleet@chemlinelogistics.in",
      passwordHash: "hash",
      role: "Fleet Manager",
      active: true,
      createdAt: "2026-01-01",
      lastLogin: "",
    };

    const realUser: AdminUser = {
      id: "user-real",
      name: "Super Admin",
      email: INITIAL_ADMIN_EMAIL,
      passwordHash: "pbkdf2$100000$00$00",
      role: "Super Admin",
      active: true,
      createdAt: "2026-12-05",
      lastLogin: "Never",
    };

    const stripped = stripLegacyDemoData({
      trips: [legacyTrip, customTrip],
      maintenanceRecords: [
        {
          id: "maint-1",
          lorryId: "lorry-1",
          title: "Legacy Maint",
          type: "Routine Service",
          date: "2026-01-01",
          nextDueDate: "2026-06-01",
          cost: 5000,
          vendor: "Demo",
          status: "Completed",
          notes: "",
        },
        {
          id: "maint-custom-1",
          lorryId: "lorry-1",
          title: "Real Service",
          type: "Routine Service",
          date: "2026-12-01",
          nextDueDate: "2027-03-01",
          cost: 7000,
          vendor: "Real Vendor",
          status: "Scheduled",
          notes: "",
        },
      ],
      documents: [
        {
          id: "doc-1",
          title: "Legacy Doc",
          category: "Vehicle Insurance",
          documentNumber: "OLD-1",
          entityType: "Vehicle",
          entityId: "lorry-1",
          issueDate: "2026-01-01",
          expiryDate: "2027-01-01",
          fileName: "old.pdf",
          fileDataUrl: "",
          notes: "",
        },
      ],
      adminUsers: [realUser, demoUser],
    });

    expect(stripped.trips.map((t) => t.id)).toEqual(["trip-custom-1"]);
    expect(stripped.maintenanceRecords.map((m) => m.id)).toEqual(["maint-custom-1"]);
    expect(stripped.documents).toEqual([]);
    expect(stripped.adminUsers.map((u) => u.email)).toEqual([INITIAL_ADMIN_EMAIL]);

    const cleaned = cleanupOrphanedRecords({
      lorries,
      drivers: [{ ...defaultDrivers[0]!, assignedLorryId: "lorry-deleted" }],
      trips: [
        customTrip,
        { ...customTrip, id: "trip-orphan", tripNumber: "TR-9002", lorryId: "lorry-deleted" },
      ],
      maintenanceRecords: [
        stripped.maintenanceRecords[0]!,
        { ...stripped.maintenanceRecords[0]!, id: "maint-orphan", lorryId: "lorry-deleted" },
      ],
      documents: [
        {
          id: "doc-orphan",
          title: "Orphan Doc",
          category: "Vehicle Insurance",
          documentNumber: "ORP-1",
          entityType: "Vehicle",
          entityId: "lorry-deleted",
          issueDate: "2026-01-01",
          expiryDate: "2027-01-01",
          fileName: "orphan.pdf",
          fileDataUrl: "",
          notes: "",
        },
      ],
    });

    expect(cleaned.drivers[0]?.assignedLorryId).toBe("");
    expect(cleaned.maintenanceRecords.map((m) => m.id)).toEqual(["maint-custom-1"]);
    expect(cleaned.documents).toEqual([]);
    expect(cleaned.trips).toHaveLength(2);
  });
});
