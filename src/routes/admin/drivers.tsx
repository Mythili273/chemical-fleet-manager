import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Phone, Plus, Search, Trash2, Users } from "lucide-react";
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
import { getDocumentExpiryStatus, type DriverRecord, type DriverStatus } from "@/lib/admin";

export const Route = createFileRoute("/admin/drivers")({
  component: AdminDriversPage,
});

const PAGE_SIZE = 6;

const emptyDriverForm = {
  name: "",
  phone: "",
  email: "",
  license: "",
  licenseExpiry: "2027-06-30",
  experience: "",
  status: "Active" as DriverStatus,
  assignedLorryId: "",
};

function AdminDriversPage() {
  const {
    drivers,
    lorries,
    adminPermissions,
    addDriverRecord,
    updateDriverRecord,
    deleteDriverRecord,
  } = useTransport();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<DriverRecord | null>(null);
  const [form, setForm] = useState(emptyDriverForm);
  const [deleteTarget, setDeleteTarget] = useState<DriverRecord | null>(null);

  const canEdit = adminPermissions.canManageDrivers;

  const filtered = useMemo(() => {
    return drivers.filter((driver) => {
      const matchesStatus = statusFilter === "All" || driver.status === statusFilter;
      const haystack =
        `${driver.name} ${driver.phone} ${driver.email} ${driver.license}`.toLowerCase();
      return matchesStatus && haystack.includes(query.toLowerCase());
    });
  }, [drivers, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter]);

  function openAdd() {
    setEditingDriver(null);
    setForm(emptyDriverForm);
    setFormOpen(true);
  }

  function openEdit(driver: DriverRecord) {
    setEditingDriver(driver);
    setForm({
      name: driver.name,
      phone: driver.phone,
      email: driver.email,
      license: driver.license,
      licenseExpiry: driver.licenseExpiry,
      experience: driver.experience,
      status: driver.status,
      assignedLorryId: driver.assignedLorryId,
    });
    setFormOpen(true);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      license: form.license.trim().toUpperCase(),
      licenseExpiry: form.licenseExpiry,
      experience: form.experience.trim() || "Hazmat Certified",
      status: form.status,
      assignedLorryId: form.assignedLorryId,
    };

    if (editingDriver) {
      const res = updateDriverRecord(editingDriver.id, payload);
      if (!res.ok) {
        toast.error(res.error ?? "Duplicate driver licence or phone");
        return;
      }
      toast.success(`Driver ${payload.name} updated`);
    } else {
      const res = addDriverRecord(payload);
      if (!res.ok) {
        toast.error(res.error ?? "Duplicate driver licence or phone");
        return;
      }
      toast.success(`Driver ${payload.name} added`);
    }
    setFormOpen(false);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    deleteDriverRecord(deleteTarget.id);
    toast.success(`Driver ${deleteTarget.name} removed`);
    setDeleteTarget(null);
  }

  return (
    <div className="page-enter space-y-5">
      <PageHeader
        eyebrow="Driver Roster"
        title="Driver Management"
        description="Add, edit, delete drivers, verify hazmat licences, and manage vehicle assignments."
        action={
          canEdit ? (
            <Button onClick={openAdd}>
              <Plus className="size-4" />
              <span>Add Driver</span>
            </Button>
          ) : undefined
        }
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="Drivers" /> : null}

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search name, phone, or licence…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            aria-label="Filter drivers by status"
            className="field-select sm:w-44"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            icon={<Users className="size-5" />}
            title="No matching drivers"
            description="Adjust your search filter or add a new driver."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Driver</th>
                  <th className="px-4 py-3.5">Contact</th>
                  <th className="px-4 py-3.5">Licence &amp; Expiry</th>
                  <th className="px-4 py-3.5">Assigned Vehicle</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paged.map((driver) => {
                  const assignedVehicle = lorries.find((l) => l.id === driver.assignedLorryId);
                  const licStatus = getDocumentExpiryStatus(driver.licenseExpiry);
                  return (
                    <tr key={driver.id} className="hover:bg-muted/25">
                      <td className="px-5 py-4">
                        <p className="font-bold text-foreground">{driver.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{driver.experience}</p>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <a
                          href={`tel:${driver.phone.replace(/\s/g, "")}`}
                          className="flex items-center gap-1 font-semibold text-primary hover:underline"
                        >
                          <Phone className="size-3" />
                          <span>{driver.phone}</span>
                        </a>
                        <p className="mt-0.5 text-muted-foreground">{driver.email}</p>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <p className="font-semibold text-foreground">{driver.license}</p>
                        <p
                          className={`mt-0.5 font-semibold ${
                            licStatus.status === "Expired"
                              ? "text-destructive"
                              : licStatus.status === "Expiring Soon"
                                ? "text-warning"
                                : "text-muted-foreground"
                          }`}
                        >
                          Exp: {driver.licenseExpiry} ({licStatus.status})
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold">
                        {assignedVehicle ? (
                          <span className="rounded-lg bg-secondary px-2.5 py-1 text-primary">
                            {assignedVehicle.registration}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`status-badge ${
                            driver.status === "Active"
                              ? "status-delivered"
                              : driver.status === "On Leave"
                                ? "status-pending"
                                : "status-cancelled"
                          }`}
                        >
                          {driver.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            onClick={() => openEdit(driver)}
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                            onClick={() => setDeleteTarget(driver)}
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

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingDriver ? `Edit ${editingDriver.name}` : "Add New Driver"}
            </DialogTitle>
            <DialogDescription>
              Manage driver licence validity, contact information, and vehicle assignment.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="drv-name" className="form-label">
                  Full Name *
                </label>
                <Input
                  id="drv-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="drv-phone" className="form-label">
                  Phone Number *
                </label>
                <Input
                  id="drv-phone"
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="drv-email" className="form-label">
                  Email *
                </label>
                <Input
                  id="drv-email"
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="drv-status" className="form-label">
                  Duty Status
                </label>
                <select
                  id="drv-status"
                  className="field-select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as DriverStatus })}
                >
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
              <div>
                <label htmlFor="drv-lic" className="form-label">
                  Licence Number *
                </label>
                <Input
                  id="drv-lic"
                  required
                  value={form.license}
                  onChange={(e) => setForm({ ...form, license: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="drv-exp-date" className="form-label">
                  Licence Expiry Date *
                </label>
                <Input
                  id="drv-exp-date"
                  required
                  type="date"
                  value={form.licenseExpiry}
                  onChange={(e) => setForm({ ...form, licenseExpiry: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="drv-lorry" className="form-label">
                  Vehicle Assignment
                </label>
                <select
                  id="drv-lorry"
                  className="field-select"
                  value={form.assignedLorryId}
                  onChange={(e) => setForm({ ...form, assignedLorryId: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {lorries.map((lorry) => (
                    <option key={lorry.id} value={lorry.id}>
                      {lorry.registration} — {lorry.model}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="drv-experience" className="form-label">
                  Experience / Certification
                </label>
                <Input
                  id="drv-experience"
                  placeholder="e.g. 10 yrs Hazmat Certified"
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingDriver ? "Save Changes" : "Add Driver"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete driver ${deleteTarget?.name ?? ""}?`}
        description="This removes the driver record from the roster. Historical shipments remain intact."
        onConfirm={confirmDelete}
      />
    </div>
  );
}
