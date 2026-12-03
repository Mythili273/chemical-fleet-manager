import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import {
  defaultCompanyDetails,
  lorries as defaultLorries,
  sampleData,
  type CompanyDetails,
  type Driver,
  type TransportData,
  type Trip,
  type TripEnquiry,
} from "@/lib/transport";

const STORAGE_KEY = "my-transport-manager-v1";
const AUTH_STORAGE_KEY = "my-transport-manager-auth-v1";
const ENQUIRY_STORAGE_KEY = "my-transport-manager-enquiries-v1";

type NewTrip = Omit<Trip, "id" | "tripNumber">;
type NewEnquiry = Omit<TripEnquiry, "id" | "reference" | "createdAt">;

export interface AuthUser {
  name: string;
  email: string;
  role: string;
}

interface TransportContextValue extends Required<TransportData> {
  user: AuthUser | null;
  enquiries: TripEnquiry[];
  addTrip: (trip: NewTrip) => Trip;
  updateTrip: (id: string, updates: Partial<Trip>) => void;
  updateDriver: (lorryId: string, driver: Driver) => void;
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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as TransportData;
        if (
          Array.isArray(parsed.trips) &&
          Array.isArray(parsed.lorries) &&
          parsed.lorries.length === 3
        ) {
          const mergedLorries = parsed.lorries.map((lorry) => {
            const defaults = defaultLorries.find((d) => d.id === lorry.id);
            return defaults
              ? {
                  ...defaults,
                  ...lorry,
                  image: lorry.image ?? defaults.image ?? "",
                  tankType: lorry.tankType ?? defaults.tankType ?? "",
                  chemicalGrade: lorry.chemicalGrade ?? defaults.chemicalGrade ?? "",
                }
              : lorry;
          });
          setData({
            trips: parsed.trips,
            lorries: mergedLorries,
            company: parsed.company
              ? { ...defaultCompanyDetails, ...parsed.company }
              : defaultCompanyDetails,
          });
        }
      }
      const storedEnquiries = window.localStorage.getItem(ENQUIRY_STORAGE_KEY);
      if (storedEnquiries) {
        const parsedEnquiries = JSON.parse(storedEnquiries) as TripEnquiry[];
        if (Array.isArray(parsedEnquiries)) {
          setEnquiries(parsedEnquiries);
        }
      }
      const storedAuth = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (storedAuth) {
        const parsedUser = JSON.parse(storedAuth) as AuthUser;
        if (parsedUser && typeof parsedUser.email === "string") {
          setUser(parsedUser);
        }
      }
    } catch {
      // Keep the sample records if locally saved data cannot be read.
    }
    setReady(true);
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
    if (!ready) return;
    if (user) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user, ready]);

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

  function updateDriver(lorryId: string, driver: Driver) {
    setData((current) => ({
      ...current,
      lorries: current.lorries.map((lorry) =>
        lorry.id === lorryId ? { ...lorry, driver } : lorry,
      ),
    }));
  }

  function updateCompany(company: CompanyDetails) {
    setData((current) => ({ ...current, company }));
  }

  function addEnquiry(enquiry: NewEnquiry) {
    const created: TripEnquiry = {
      ...enquiry,
      id: `enq-${Date.now()}`,
      reference: `ENQ-${100 + enquiries.length + 1}`,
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
  }

  return (
    <TransportContext.Provider
      value={{
        ...data,
        user,
        enquiries,
        addTrip,
        updateTrip,
        updateDriver,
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
