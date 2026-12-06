import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { TransportProvider, useTransport } from "@/components/transport-provider";
import { lorries } from "@/lib/transport";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function wrapper({ children }: { children: ReactNode }) {
  return <TransportProvider>{children}</TransportProvider>;
}

describe("Admin authentication & duplicate prevention in TransportProvider", () => {
  beforeEach(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: createMemoryStorage(),
    });
    Object.defineProperty(window, "sessionStorage", {
      configurable: true,
      value: createMemoryStorage(),
    });
  });

  it("supports initial Super Admin password setup, rejects invalid logins, denies non-admin roles, and clears session on logout", async () => {
    const { result } = renderHook(() => useTransport(), { wrapper });

    expect(result.current.requiresAdminSetup).toBe(true);
    expect(result.current.adminUsers).toHaveLength(0);

    let setupRes: Awaited<ReturnType<typeof result.current.setupSuperAdmin>> | undefined;
    await act(async () => {
      setupRes = await result.current.setupSuperAdmin({
        email: "mythilikumar273@gmail.com",
        name: "Mythili Admin",
        password: "BrandNewPassword#2026",
      });
    });
    expect(setupRes?.ok).toBe(true);
    expect(result.current.requiresAdminSetup).toBe(false);
    expect(result.current.adminUsers).toHaveLength(1);
    expect(result.current.adminUsers[0]?.email).toBe("mythilikumar273@gmail.com");
    expect(result.current.adminUsers[0]?.role).toBe("Super Admin");
    expect(result.current.adminUsers[0]?.passwordHash.startsWith("pbkdf2$")).toBe(true);

    // Prevent unauthenticated re-setup once configured
    const dupSetup = await result.current.setupSuperAdmin({
      email: "attacker@example.com",
      name: "Attacker",
      password: "AttackerPassword#1",
    });
    expect(dupSetup.ok).toBe(false);

    const invalid = await result.current.loginAdmin("mythilikumar273@gmail.com", "wrongpass");
    expect(invalid.ok).toBe(false);
    expect(invalid.error).toBe("Invalid credentials.");
    expect(result.current.adminSession).toBeNull();

    let validRes: Awaited<ReturnType<typeof result.current.loginAdmin>> | undefined;
    await act(async () => {
      validRes = await result.current.loginAdmin(
        "mythilikumar273@gmail.com",
        "BrandNewPassword#2026",
      );
    });
    expect(validRes?.ok).toBe(true);
    expect(result.current.adminSession?.email).toBe("mythilikumar273@gmail.com");
    expect(result.current.adminSession?.role).toBe("Super Admin");
    expect(window.sessionStorage.getItem("my-transport-manager-admin-session-v1")).not.toBeNull();
    expect(window.localStorage.getItem("my-transport-manager-admin-session-v1")).toBeNull();

    await act(async () => {
      await result.current.addAdminUser({
        name: "External Viewer",
        email: "viewer@chemlinelogistics.in",
        password: "Viewer@1234",
        role: "Viewer",
        active: true,
      });
    });

    act(() => {
      result.current.logoutAdmin();
    });
    expect(result.current.adminSession).toBeNull();
    expect(window.sessionStorage.getItem("my-transport-manager-admin-session-v1")).toBeNull();

    const nonAdmin = await result.current.loginAdmin("viewer@chemlinelogistics.in", "Viewer@1234");
    expect(nonAdmin.ok).toBe(false);
    expect(nonAdmin.error).toContain("Access denied");
    expect(result.current.adminSession).toBeNull();
  });

  it("prevents duplicate vehicle, driver, maintenance, and document creation", () => {
    const { result } = renderHook(() => useTransport(), { wrapper });

    const dupVeh = result.current.addVehicle({
      registration: "TN 38 AQ 7241",
      model: "Duplicate Tanker",
      capacity: "18,000 L",
      driver: { name: "Test", phone: "+91 90000 11111", license: "NEW-LIC-999" },
    });
    expect(dupVeh.ok).toBe(false);

    const dupDrv = result.current.addDriverRecord({
      name: "Duplicate Driver",
      phone: "+91 90000 22222",
      email: "dup@chemlinelogistics.in",
      license: "TN-3820160012841",
      licenseExpiry: "2027-08-15",
      experience: "5 yrs",
      status: "Active",
      assignedLorryId: "",
    });
    expect(dupDrv.ok).toBe(false);

    let firstMaintRes: ReturnType<typeof result.current.addMaintenanceRecord> | undefined;
    act(() => {
      firstMaintRes = result.current.addMaintenanceRecord({
        lorryId: "lorry-1",
        title: "Valve Calibration",
        type: "Tanker Inspection",
        date: "2026-12-04",
        nextDueDate: "2027-06-04",
        cost: 5000,
        vendor: "Test Vendor",
        status: "Scheduled",
        notes: "",
      });
    });
    expect(firstMaintRes?.ok).toBe(true);

    const dupMaint = result.current.addMaintenanceRecord({
      lorryId: "lorry-1",
      title: "Valve Calibration",
      type: "Tanker Inspection",
      date: "2026-12-04",
      nextDueDate: "2027-06-04",
      cost: 5000,
      vendor: "Test Vendor",
      status: "Scheduled",
      notes: "",
    });
    expect(dupMaint.ok).toBe(false);

    let firstDocRes: ReturnType<typeof result.current.addDocument> | undefined;
    act(() => {
      firstDocRes = result.current.addDocument({
        title: "Tanker Insurance",
        category: "Vehicle Insurance",
        documentNumber: "INS-2026-UNIQUE",
        entityType: "Vehicle",
        entityId: "lorry-1",
        issueDate: "2026-01-01",
        expiryDate: "2027-01-01",
        fileName: "ins.pdf",
        fileDataUrl: "",
        notes: "",
      });
    });
    expect(firstDocRes?.ok).toBe(true);

    const dupDoc = result.current.addDocument({
      title: "Duplicate Doc",
      category: "Vehicle Insurance",
      documentNumber: "INS-2026-UNIQUE",
      entityType: "Vehicle",
      entityId: "lorry-1",
      issueDate: "2026-01-01",
      expiryDate: "2027-01-01",
      fileName: "dup.pdf",
      fileDataUrl: "",
      notes: "",
    });
    expect(dupDoc.ok).toBe(false);
  });

  it("backs up existing storage, removes legacy demo records, and preserves user records", () => {
    window.localStorage.setItem(
      "my-transport-manager-v1",
      JSON.stringify({
        lorries: [lorries[0], { ...lorries[0], id: "lorry-dup" }, lorries[1], lorries[2]],
        trips: [
          {
            id: "trip-1048",
            tripNumber: "TR-1048",
            pickupCompany: "Legacy Pickup",
            deliveryCompany: "Legacy Delivery",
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
          },
          {
            id: "trip-user-1",
            tripNumber: "TR-5501",
            pickupCompany: "User Client",
            deliveryCompany: "User Receiver",
            chemical: "Caustic Soda",
            quantity: 12000,
            unit: "Litres",
            date: "2026-12-04",
            lorryId: "lorry-1",
            status: "Pending",
            paymentStatus: "Pending",
            payment: 45000,
            diesel: 10000,
            toll: 1200,
            other: 400,
          },
        ],
      }),
    );

    window.localStorage.setItem(
      "my-transport-manager-admin-v1",
      JSON.stringify({
        maintenanceRecords: [
          {
            id: "maint-1",
            lorryId: "lorry-1",
            title: "Legacy Maint",
            type: "Routine Service",
            date: "2026-11-01",
            nextDueDate: "2027-02-01",
            cost: 8000,
            vendor: "Demo",
            status: "Completed",
            notes: "",
          },
        ],
        documents: [
          {
            id: "doc-1",
            title: "Legacy Doc",
            category: "Vehicle Insurance",
            documentNumber: "OLD-DOC",
            entityType: "Vehicle",
            entityId: "lorry-1",
            issueDate: "2026-01-01",
            expiryDate: "2027-01-01",
            fileName: "old.pdf",
            fileDataUrl: "",
            notes: "",
          },
        ],
        adminUsers: [
          {
            id: "user-2",
            name: "Demo Fleet Manager",
            email: "fleet@chemlinelogistics.in",
            passwordHash: "oldhash",
            role: "Fleet Manager",
            active: true,
            createdAt: "2026-01-01",
            lastLogin: "",
          },
        ],
      }),
    );

    const { result } = renderHook(() => useTransport(), { wrapper });

    expect(window.localStorage.getItem("my-transport-manager-backup-v1")).toContain("trip-1048");
    expect(result.current.lorries).toHaveLength(3);
    expect(result.current.trips.map((t) => t.id)).toEqual(["trip-user-1"]);
    expect(result.current.maintenanceRecords).toEqual([]);
    expect(result.current.documents).toEqual([]);
    expect(result.current.adminUsers).toEqual([]);
  });

  it("manages customers, categories, services, enquiries, messages, content, and password changes", async () => {
    const { result } = renderHook(() => useTransport(), { wrapper });

    await act(async () => {
      await result.current.setupSuperAdmin({
        email: "mythilikumar273@gmail.com",
        name: "Super Admin",
        password: "InitialCustomPass#9",
      });
    });

    await act(async () => {
      await result.current.loginAdmin("mythilikumar273@gmail.com", "InitialCustomPass#9");
    });

    // Customer CRUD + duplicate prevention
    let custRes: ReturnType<typeof result.current.addCustomer> | undefined;
    act(() => {
      custRes = result.current.addCustomer({
        companyName: "Tamilnadu Petrochem Ltd",
        contactPerson: "S. Narayanan",
        phone: "+91 98400 77889",
        email: "ops@tnpetro.in",
        city: "Chennai",
        gstin: "33AAACT1234A1Z9",
        preferredChemicals: "Caustic Soda Lye",
        status: "Active",
        notes: "",
      });
    });
    expect(custRes?.ok).toBe(true);
    expect(result.current.customers).toHaveLength(1);
    const dupCust = result.current.addCustomer({
      companyName: "Tamilnadu Petrochem Ltd",
      contactPerson: "Duplicate",
      phone: "+91 90000 00001",
      email: "dup@tnpetro.in",
      city: "Chennai",
      gstin: "",
      preferredChemicals: "",
      status: "Active",
      notes: "",
    });
    expect(dupCust.ok).toBe(false);

    // Category + Service CRUD
    let catRes: ReturnType<typeof result.current.addCategory> | undefined;
    act(() => {
      catRes = result.current.addCategory({
        name: "ISO Tank Containers",
        slug: "iso-tank-containers",
        description: "Multi-modal pressurized tanks",
        handlingStandard: "ISO 1496-3",
        active: true,
      });
    });
    expect(catRes?.ok).toBe(true);

    let svcRes: ReturnType<typeof result.current.addService> | undefined;
    act(() => {
      svcRes = result.current.addService({
        categoryId: catRes?.data?.id ?? "",
        tag: "ISO Tank Containers",
        title: "Cross-State Cryogenic & Acid ISO Haulage",
        description: "Long-haul pressurized tank logistics.",
        rateLabel: "Contract tariff",
        capacityRange: "24,000 L",
        image: "/images/lorry-bharatbenz-tanker.jpg",
        iconName: "Truck",
        points: ["Sealed telemetry valves"],
        active: true,
        featured: false,
      });
    });
    expect(svcRes?.ok).toBe(true);

    // Contact message & Trip enquiry status workflow
    act(() => {
      result.current.addContactMessage({
        name: "Anand Kumar",
        companyName: "Southern Alkalis",
        phone: "+91 98401 11223",
        email: "anand@southernalkalis.in",
        subject: "Annual Contract Quote",
        message: "Need 2 tankers per week.",
      });
      result.current.addEnquiry({
        loadingCompany: "Southern Alkalis",
        loadingLocation: "Ranipet",
        deliveryCompany: "Deccan Paper Mills",
        deliveryLocation: "Hyderabad",
        chemical: "Caustic Soda",
        quantity: 20000,
        unit: "Litres",
        preferredLorryId: "lorry-1",
        preferredDate: "2026-12-10",
        contactName: "Anand Kumar",
        phone: "+91 98401 11223",
        email: "anand@southernalkalis.in",
        notes: "",
      });
    });
    expect(result.current.newEnquiryCount).toBe(2);

    const msgId = result.current.contactMessages[0]!.id;
    act(() => {
      result.current.updateContactMessageStatus(msgId, "Pending");
    });
    expect(result.current.contactMessages[0]?.status).toBe("Pending");

    const enqId = result.current.enquiries[0]!.id;
    act(() => {
      result.current.convertEnquiryToTrip(enqId);
    });
    expect(result.current.trips).toHaveLength(1);
    expect(result.current.enquiries[0]?.status).toBe("Resolved");

    // Website content update
    act(() => {
      result.current.updateWebsiteContent({
        ...result.current.websiteContent,
        heroTitle: "Updated Chemical Freight Headline",
      });
    });
    expect(result.current.websiteContent.heroTitle).toBe("Updated Chemical Freight Headline");

    // Change password validation & update
    const badPw = await result.current.changeOwnPassword("WrongPass!", "NewAdmin@123");
    expect(badPw.ok).toBe(false);
    let goodPw: Awaited<ReturnType<typeof result.current.changeOwnPassword>> | undefined;
    await act(async () => {
      goodPw = await result.current.changeOwnPassword("InitialCustomPass#9", "NewAdmin@2026");
    });
    expect(goodPw?.ok).toBe(true);
  });

  it("authenticates configured ADMIN_EMAIL + ADMIN_PASSWORD as Super Admin and clears session on logout", async () => {
    const prevEmail = process.env["ADMIN_EMAIL"];
    const prevPass = process.env["ADMIN_PASSWORD"];
    process.env["ADMIN_EMAIL"] = "mythilikumar273@gmail.com";
    process.env["ADMIN_PASSWORD"] = "MySecureAdmin@2026";

    try {
      const { result } = renderHook(() => useTransport(), { wrapper });

      const wrongPass = await result.current.loginAdmin("mythilikumar273@gmail.com", "WrongPass");
      expect(wrongPass.ok).toBe(false);
      expect(wrongPass.error).toBe("Invalid credentials.");
      expect(result.current.adminSession).toBeNull();

      let okRes: Awaited<ReturnType<typeof result.current.loginAdmin>> | undefined;
      await act(async () => {
        okRes = await result.current.loginAdmin("mythilikumar273@gmail.com", "MySecureAdmin@2026");
      });
      expect(okRes?.ok).toBe(true);
      expect(result.current.adminSession?.email).toBe("mythilikumar273@gmail.com");
      expect(result.current.adminSession?.role).toBe("Super Admin");
      expect(
        result.current.adminUsers.some(
          (u) => u.email === "mythilikumar273@gmail.com" && u.role === "Super Admin",
        ),
      ).toBe(true);

      act(() => {
        result.current.logoutAdmin();
      });
      expect(result.current.adminSession).toBeNull();
      expect(window.sessionStorage.getItem("my-transport-manager-admin-session-v1")).toBeNull();
    } finally {
      if (prevEmail === undefined) delete process.env["ADMIN_EMAIL"];
      else process.env["ADMIN_EMAIL"] = prevEmail;
      if (prevPass === undefined) delete process.env["ADMIN_PASSWORD"];
      else process.env["ADMIN_PASSWORD"] = prevPass;
    }
  });
});
