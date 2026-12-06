import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Calculator, PackageCheck, Route, Truck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useTransport } from "@/components/transport-provider";
import { hasDuplicateTrip } from "@/lib/admin";
import { formatMoney, type PaymentStatus, type Trip, type TripStatus } from "@/lib/transport";

interface TripFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trip: Trip | null;
}

const emptyForm = {
  pickupCompany: "",
  pickupLocation: "",
  deliveryCompany: "",
  deliveryLocation: "",
  chemical: "",
  quantity: "",
  unit: "Litres",
  date: new Date().toISOString().slice(0, 10),
  lorryId: "lorry-1",
  status: "Pending",
  payment: "",
  paymentStatus: "Pending",
  diesel: "0",
  toll: "0",
  driverSalary: "0",
  maintenance: "0",
  other: "0",
};

export function TripFormDialog({ open, onOpenChange, trip }: TripFormDialogProps) {
  const { trips, lorries, addTrip, updateTrip } = useTransport();
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!open) return;
    setForm(
      trip
        ? {
            pickupCompany: trip.pickupCompany,
            pickupLocation: trip.pickupLocation ?? "",
            deliveryCompany: trip.deliveryCompany,
            deliveryLocation: trip.deliveryLocation ?? "",
            chemical: trip.chemical,
            quantity: String(trip.quantity),
            unit: trip.unit,
            date: trip.date,
            lorryId: trip.lorryId,
            status: trip.status,
            payment: String(trip.payment),
            paymentStatus: trip.paymentStatus,
            diesel: String(trip.diesel),
            toll: String(trip.toll),
            driverSalary: String(trip.driverSalary ?? 0),
            maintenance: String(trip.maintenance ?? 0),
            other: String(trip.other),
          }
        : emptyForm,
    );
  }, [open, trip]);

  const totalExpenses = useMemo(
    () =>
      Number(form.diesel || 0) +
      Number(form.toll || 0) +
      Number(form.driverSalary || 0) +
      Number(form.maintenance || 0) +
      Number(form.other || 0),
    [form.diesel, form.toll, form.driverSalary, form.maintenance, form.other],
  );

  const profit = useMemo(
    () => Number(form.payment || 0) - totalExpenses,
    [form.payment, totalExpenses],
  );

  function set(field: keyof typeof emptyForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = {
      pickupCompany: form.pickupCompany.trim(),
      pickupLocation: form.pickupLocation.trim(),
      deliveryCompany: form.deliveryCompany.trim(),
      deliveryLocation: form.deliveryLocation.trim(),
      chemical: form.chemical.trim(),
      quantity: Number(form.quantity),
      unit: form.unit as Trip["unit"],
      date: form.date,
      lorryId: form.lorryId,
      status: form.status as TripStatus,
      payment: Number(form.payment),
      paymentStatus: form.paymentStatus as PaymentStatus,
      diesel: Number(form.diesel || 0),
      toll: Number(form.toll || 0),
      driverSalary: Number(form.driverSalary || 0),
      maintenance: Number(form.maintenance || 0),
      other: Number(form.other || 0),
    };
    if (hasDuplicateTrip(trips, values, trip?.id)) {
      toast.error("Duplicate shipment detected", {
        description:
          "A shipment with the same chemical, route, vehicle, quantity, and date already exists.",
      });
      return;
    }
    if (trip) {
      updateTrip(trip.id, values);
      toast.success(`${trip.tripNumber} updated`, {
        description: "Trip details, expenses, totals and reports are up to date.",
      });
    } else {
      const created = addTrip(values);
      toast.success(`${created.tripNumber} added`, {
        description: "The trip is now assigned and visible in Trip Management.",
      });
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto rounded-2xl p-0">
        <DialogHeader className="border-b px-6 pb-5 pt-6 sm:px-8">
          <div className="mb-2 grid size-10 place-items-center rounded-xl bg-secondary text-primary">
            <Route className="size-5" />
          </div>
          <DialogTitle className="font-display text-xl">
            {trip ? `Manage ${trip.tripNumber}` : "Add a New Chemical Trip"}
          </DialogTitle>
          <DialogDescription>
            {trip
              ? "Update pickup & delivery details, lorry assignment, status, payment, or trip expenses."
              : "Enter pickup & delivery details, chemical cargo, fixed trip amount, and assign one of your 3 lorries."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-7 px-6 py-6 sm:px-8">
            <section>
              <div className="mb-4 flex items-center gap-2 text-sm font-bold">
                <PackageCheck className="size-4 text-primary" /> Pickup, Delivery &amp; Chemical
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="form-label" htmlFor="pickup">
                    Pickup Company
                  </label>
                  <Input
                    id="pickup"
                    required
                    placeholder="e.g. Shree Chem Industries"
                    value={form.pickupCompany}
                    onChange={(e) => set("pickupCompany", e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="pickup-location">
                    Pickup Location / Plant
                  </label>
                  <Input
                    id="pickup-location"
                    placeholder="e.g. Manali Petrochem Zone, Chennai"
                    value={form.pickupLocation}
                    onChange={(e) => set("pickupLocation", e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="delivery">
                    Delivery Company
                  </label>
                  <Input
                    id="delivery"
                    required
                    placeholder="e.g. Apex Agro Solutions"
                    value={form.deliveryCompany}
                    onChange={(e) => set("deliveryCompany", e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="delivery-location">
                    Delivery Location / Site
                  </label>
                  <Input
                    id="delivery-location"
                    placeholder="e.g. SIPCOT Industrial Estate, Hosur"
                    value={form.deliveryLocation}
                    onChange={(e) => set("deliveryLocation", e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="chemical">
                    Chemical Name
                  </label>
                  <Input
                    id="chemical"
                    required
                    placeholder="e.g. Caustic Soda Lye"
                    value={form.chemical}
                    onChange={(e) => set("chemical", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-[1fr_115px] gap-3">
                  <div>
                    <label className="form-label" htmlFor="quantity">
                      Quantity
                    </label>
                    <Input
                      id="quantity"
                      required
                      min="1"
                      type="number"
                      placeholder="12000"
                      value={form.quantity}
                      onChange={(e) => set("quantity", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="unit">
                      Unit
                    </label>
                    <select
                      id="unit"
                      className="field-select"
                      value={form.unit}
                      onChange={(e) => set("unit", e.target.value)}
                    >
                      <option>Litres</option>
                      <option>Kg</option>
                    </select>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center gap-2 text-sm font-bold">
                <Truck className="size-4 text-primary" /> Lorry Assignment &amp; Fixed Trip Amount
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="form-label" htmlFor="date">
                    Trip Date
                  </label>
                  <Input
                    id="date"
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) => set("date", e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="lorry">
                    Assigned Lorry
                  </label>
                  <select
                    id="lorry"
                    className="field-select"
                    value={form.lorryId}
                    onChange={(e) => set("lorryId", e.target.value)}
                  >
                    {lorries.map((lorry) => (
                      <option key={lorry.id} value={lorry.id}>
                        {lorry.registration} — {lorry.driver.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="status">
                    Trip Status
                  </label>
                  <select
                    id="status"
                    className="field-select"
                    value={form.status}
                    onChange={(e) => set("status", e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="payment">
                    Fixed Trip Amount (₹)
                  </label>
                  <Input
                    id="payment"
                    required
                    min="0"
                    type="number"
                    placeholder="45000"
                    value={form.payment}
                    onChange={(e) => set("payment", e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="payment-status">
                    Payment Status
                  </label>
                  <select
                    id="payment-status"
                    className="field-select"
                    value={form.paymentStatus}
                    onChange={(e) => set("paymentStatus", e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Received">Paid (Received)</option>
                  </select>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center gap-2 text-sm font-bold">
                <Calculator className="size-4 text-primary" /> Trip Expenses
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className="form-label" htmlFor="diesel">
                    Diesel (₹)
                  </label>
                  <Input
                    id="diesel"
                    min="0"
                    type="number"
                    value={form.diesel}
                    onChange={(e) => set("diesel", e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="toll">
                    Toll (₹)
                  </label>
                  <Input
                    id="toll"
                    min="0"
                    type="number"
                    value={form.toll}
                    onChange={(e) => set("toll", e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="driverSalary">
                    Driver Salary (₹)
                  </label>
                  <Input
                    id="driverSalary"
                    min="0"
                    type="number"
                    value={form.driverSalary}
                    onChange={(e) => set("driverSalary", e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="maintenance">
                    Maintenance (₹)
                  </label>
                  <Input
                    id="maintenance"
                    min="0"
                    type="number"
                    value={form.maintenance}
                    onChange={(e) => set("maintenance", e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="other">
                    Other (₹)
                  </label>
                  <Input
                    id="other"
                    min="0"
                    type="number"
                    value={form.other}
                    onChange={(e) => set("other", e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-secondary px-4 py-3.5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Estimated Net Trip Profit
                  </p>
                  <p className="mt-0.5 text-xs text-secondary-foreground">
                    Fixed amount ({formatMoney(Number(form.payment || 0))}) − expenses (
                    {formatMoney(totalExpenses)})
                  </p>
                </div>
                <p className="font-display text-xl font-bold text-primary">{formatMoney(profit)}</p>
              </div>
            </section>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t bg-muted/50 px-6 py-4 sm:flex-row sm:justify-end sm:px-8">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{trip ? "Save Trip Changes" : "Add Trip"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
