import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { sampleData, type Driver, type Trip, type TransportData } from "@/lib/transport";

const STORAGE_KEY = "my-transport-manager-v1";

type NewTrip = Omit<Trip, "id" | "tripNumber">;

interface TransportContextValue extends TransportData {
  addTrip: (trip: NewTrip) => Trip;
  updateTrip: (id: string, updates: Partial<Trip>) => void;
  updateDriver: (lorryId: string, driver: Driver) => void;
  resetSampleData: () => void;
}

const TransportContext = createContext<TransportContextValue | null>(null);

export function TransportProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<TransportData>(sampleData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as TransportData;
        if (Array.isArray(parsed.trips) && Array.isArray(parsed.lorries) && parsed.lorries.length === 3) {
          setData(parsed);
        }
      }
    } catch {
      // Keep the sample records if locally saved data cannot be read.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, ready]);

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
      lorries: current.lorries.map((lorry) => (lorry.id === lorryId ? { ...lorry, driver } : lorry)),
    }));
  }

  function resetSampleData() {
    setData(sampleData);
  }

  return (
    <TransportContext.Provider value={{ ...data, addTrip, updateTrip, updateDriver, resetSampleData }}>
      {children}
    </TransportContext.Provider>
  );
}

export function useTransport() {
  const context = useContext(TransportContext);
  if (!context) throw new Error("useTransport must be used within TransportProvider");
  return context;
}
