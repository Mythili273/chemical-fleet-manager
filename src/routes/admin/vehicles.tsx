import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Search, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";

import {
  AdminReadOnlyBanner,
  ConfirmDeleteDialog,
  PaginationControls,
} from "@/components/admin/admin-ui";
import { useTransport } from "@/components/transport-provider";
import { EmptyState, PageHeader } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getVehicleAdminStatus } from "@/lib/admin";
import type { Lorry } from "@/lib/transport";

export const Route = createFileRoute("/admin/vehicles")({
  component: AdminVehiclesPage,
});

const PAGE_SIZE = 6;

const emptyVehicleForm = {
  registration: "",
  model: "",
  capacity: "",
  tankType: "",
  chemicalGrade: "",
  image: "/images/lorry-tata-tanker.jpg",
  availabilityOverride: "Auto" as "Auto" | "Maintenance" | "Inactive",
  driverName: "",
  driverPhone: "",
  driverLicense: "",
};

function AdminVehiclesPage() {
  const { lorries, trips, adminPermissions, addVehicle, updateVehicle, deleteVehicle } =
    useTransport();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingLorry, setEditingLorry] = useState<Lorry | null>(null);
  const [form, setForm] = useState(emptyVehicleForm);
  const [deleteTarget, setDeleteTarget] = useState<Lorry | null>(null);

  const canEdit = adminPermissions.canManageVehicles;

  const filtered = useMemo(() => {
    return lorries.filter((lorry) => {
      const status = getVehicleAdminStatus(lorry, trips);
      const matchesStatus = statusFilter === "All" || status === statusFilter;
      const haystack =
        `${lorry.registration} ${lorry.model} ${lorry.capacity} ${lorry.tankType ?? ""} ${lorry.chemicalGrade ?? ""} ${lorry.driver.name}`.toLowerCase();
      return matchesStatus && haystack.includes(query.toLowerCase());
    });
  }, [lorries, trips, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter]);

  function openAdd() {
    setEditingLorry(null);
    setForm(emptyVehicleForm);
    setFormOpen(true);
  }

  function openEdit(lorry: Lorry) {
    setEditingLorry(lorry);
    setForm({
      registration: lorry.registration,
      model: lorry.model,
      capacity: lorry.capacity,
      tankType: lorry.tankType ?? "",
      chemicalGrade: lorry.chemicalGrade ?? "",
      image: lorry.image ?? "/images/lorry-tata-tanker.jpg",
      availabilityOverride: lorry.availabilityOverride ?? "Auto",
      driverName: lorry.driver.name,
      driverPhone: lorry.driver.phone,
      driverLicense: lorry.driver.license,
    });
    setFormOpen(true);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      registration: form.registration.trim().toUpperCase(),
      model: form.model.trim(),
      capacity: form.capacity.trim(),
      tankType: form.tankType.trim(),
      chemicalGrade: form.chemicalGrade.trim(),
      image: form.image.trim() || "/images/lorry-tata-tanker.jpg",
      availabilityOverride: form.availabilityOverride,
      driver: {
        name: form.driverName.trim(),
        phone: form.driverPhone.trim(),
        license: form.driverLicense.trim(),
      },
    };

    if (editingLorry) {
      const res = updateVehicle(editingLorry.id, payload);
      if (!res.ok) {
        toast.error(res.error ?? "Duplicate vehicle registration");
        return;
      }
      toast.success(`Vehicle ${payload.registration} updated`);
    } else {
      const res = addVehicle(payload);
      if (!res.ok) {
        toast.error(res.error ?? "Duplicate vehicle registration");
        return;
      }
      toast.success(`Vehicle ${payload.registration} added to fleet`);
    }
    setFormOpen(false);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const result = deleteVehicle(deleteTarget.id);
    if (!result.ok) {
      toast.error("Cannot delete vehicle", { description: result.reason });
    } else {
      toast.success(`Vehicle ${deleteTarget.registration} deleted`);
    }
    setDeleteTarget(null);
  }

  return (
    <div className="page-enter space-y-5">
      <PageHeader
        eyebrow="Fleet Registry"
        title="Vehicle Management"
        description="Add, edit, delete, search, and monitor registration details, tanker capacity, and availability."
        action={
          canEdit ? (
            <Button onClick={openAdd}>
              <Plus className="size-4" />
              <span>Add Vehicle</span>
            </Button>
          ) : undefined
        }
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="Vehicles" /> : null}

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search registration, model, chemical grade…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            aria-label="Filter vehicles by availability"
            className="field-select sm:w-48"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="On Trip">On Trip</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            icon={<Truck className="size-5" />}
            title="No matching vehicles"
            description="Adjust your search or add a new chemical tanker lorry."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Vehicle &amp; Registration</th>
                  <th className="px-4 py-3.5">Capacity &amp; Tank Spec</th>
                  <th className="px-4 py-3.5">Assigned Driver</th>
                  <th className="px-4 py-3.5">Availability</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paged.map((lorry) => {
                  const status = getVehicleAdminStatus(lorry, trips);
                  return (
                    <tr key={lorry.id} className="hover:bg-muted/25">
                      <td className="px-5 py-4">
                        <p className="text-xs font-bold text-primary">{lorry.registration}</p>
                        <p className="mt-0.5 font-semibold text-foreground">{lorry.model}</p>
                      </td>
                      <td className="max-w-[260px] px-4 py-4">
                        <p className="font-medium text-foreground">{lorry.capacity}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {lorry.tankType}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">{lorry.driver.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{lorry.driver.phone}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`status-badge ${
                            status === "Available"
                              ? "status-delivered"
                              : status === "On Trip"
                                ? "status-transit"
                                : status === "Scheduled"
                                  ? "status-pending"
                                  : "status-cancelled"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            onClick={() => openEdit(lorry)}
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                            onClick={() => setDeleteTarget(lorry)}
                          >
                            <Trash2 className="size-3.5" />
                            <span>Delete</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <PaginationControls
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </section>

      {/* Add/Edit Vehicle Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingLorry ? `Edit ${editingLorry.registration}` : "Add New Vehicle"}
            </DialogTitle>
            <DialogDescription>
              Enter vehicle registration, tank specifications, availability mode, and primary
              driver.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="veh-reg" className="form-label">
                  Registration Number *
                </label>
                <Input
                  id="veh-reg"
                  required
                  placeholder="e.g. TN 38 AQ 7241"
                  value={form.registration}
                  onChange={(e) => setForm({ ...form, registration: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="veh-model" className="form-label">
                  Vehicle Model *
                </label>
                <Input
                  id="veh-model"
                  required
                  placeholder="e.g. Tata LPT 1918"
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="veh-cap" className="form-label">
                  Capacity *
                </label>
                <Input
                  id="veh-cap"
                  required
                  placeholder="e.g. 18,000 L tanker"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="veh-status" className="form-label">
                  Availability Mode
                </label>
                <select
                  id="veh-status"
                  className="field-select"
                  value={form.availabilityOverride}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      availabilityOverride: e.target.value as "Auto" | "Maintenance" | "Inactive",
                    })
                  }
                >
                  <option value="Auto">Auto (From Active Shipments)</option>
                  <option value="Maintenance">Under Maintenance</option>
                  <option value="Inactive">Inactive / Off Fleet</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="veh-tank" className="form-label">
                  Tank / Carrier Specification *
                </label>
                <Input
                  id="veh-tank"
                  required
                  placeholder="e.g. SS-316L Insulated Chemical Tanker"
                  value={form.tankType}
                  onChange={(e) => setForm({ ...form, tankType: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="veh-grade" className="form-label">
                  Compatible Chemical Grades
                </label>
                <Input
                  id="veh-grade"
                  placeholder="e.g. Caustic Soda, Phosphoric Acid"
                  value={form.chemicalGrade}
                  onChange={(e) => setForm({ ...form, chemicalGrade: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="veh-drv-name" className="form-label">
                  Primary Driver Name *
                </label>
                <Input
                  id="veh-drv-name"
                  required
                  value={form.driverName}
                  onChange={(e) => setForm({ ...form, driverName: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="veh-drv-phone" className="form-label">
                  Driver Phone *
                </label>
                <Input
                  id="veh-drv-phone"
                  required
                  type="tel"
                  value={form.driverPhone}
                  onChange={(e) => setForm({ ...form, driverPhone: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="veh-drv-lic" className="form-label">
                  Driver Licence Number *
                </label>
                <Input
                  id="veh-drv-lic"
                  required
                  value={form.driverLicense}
                  onChange={(e) => setForm({ ...form, driverLicense: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingLorry ? "Save Changes" : "Add Vehicle"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete vehicle ${deleteTarget?.registration ?? ""}?`}
        description="This removes the vehicle from your fleet registry. Vehicles with Pending or In Transit shipments cannot be deleted."
        onConfirm={confirmDelete}
      />
    </div>
  );
}
