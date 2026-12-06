import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import {
  AdminReadOnlyBanner,
  ConfirmDeleteDialog,
  PaginationControls,
} from "@/components/admin/admin-ui";
import { useTransport } from "@/components/transport-provider";
import { EmptyState, PageHeader, StatCard } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  daysUntilDate,
  type MaintenanceRecord,
  type MaintenanceStatus,
  type MaintenanceType,
} from "@/lib/admin";
import { formatDate, formatMoney } from "@/lib/transport";

export const Route = createFileRoute("/admin/maintenance")({
  component: AdminMaintenancePage,
});

const PAGE_SIZE = 6;

const emptyMaintForm = {
  lorryId: "lorry-1",
  title: "",
  type: "Routine Service" as MaintenanceType,
  date: new Date().toISOString().slice(0, 10),
  nextDueDate: new Date().toISOString().slice(0, 10),
  cost: "",
  vendor: "",
  status: "Scheduled" as MaintenanceStatus,
  notes: "",
};

function AdminMaintenancePage() {
  const {
    maintenanceRecords,
    lorries,
    adminPermissions,
    addMaintenanceRecord,
    updateMaintenanceRecord,
    deleteMaintenanceRecord,
  } = useTransport();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [vehicleFilter, setVehicleFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MaintenanceRecord | null>(null);
  const [form, setForm] = useState(emptyMaintForm);
  const [deleteTarget, setDeleteTarget] = useState<MaintenanceRecord | null>(null);

  const canEdit = adminPermissions.canManageMaintenance;

  const totalCost = maintenanceRecords.reduce((sum, item) => sum + item.cost, 0);
  const overdueCount = maintenanceRecords.filter(
    (item) =>
      item.status === "Overdue" ||
      (item.status !== "Completed" && daysUntilDate(item.nextDueDate) < 0),
  ).length;
  const upcomingCount = maintenanceRecords.filter(
    (item) => item.status === "Scheduled" || item.status === "In Progress",
  ).length;

  const filtered = useMemo(() => {
    return maintenanceRecords.filter((item) => {
      const matchesStatus = statusFilter === "All" || item.status === statusFilter;
      const matchesVehicle = vehicleFilter === "All" || item.lorryId === vehicleFilter;
      const lorry = lorries.find((l) => l.id === item.lorryId);
      const haystack =
        `${item.title} ${item.vendor} ${item.type} ${lorry?.registration ?? ""}`.toLowerCase();
      return matchesStatus && matchesVehicle && haystack.includes(query.toLowerCase());
    });
  }, [maintenanceRecords, lorries, query, statusFilter, vehicleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, vehicleFilter]);

  function openAdd() {
    setEditing(null);
    setForm({ ...emptyMaintForm, lorryId: lorries[0]?.id ?? "lorry-1" });
    setFormOpen(true);
  }

  function openEdit(record: MaintenanceRecord) {
    setEditing(record);
    setForm({
      lorryId: record.lorryId,
      title: record.title,
      type: record.type,
      date: record.date,
      nextDueDate: record.nextDueDate,
      cost: String(record.cost),
      vendor: record.vendor,
      status: record.status,
      notes: record.notes,
    });
    setFormOpen(true);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      lorryId: form.lorryId,
      title: form.title.trim(),
      type: form.type,
      date: form.date,
      nextDueDate: form.nextDueDate,
      cost: Number(form.cost || 0),
      vendor: form.vendor.trim(),
      status: form.status,
      notes: form.notes.trim(),
    };

    if (editing) {
      const res = updateMaintenanceRecord(editing.id, payload);
      if (!res.ok) {
        toast.error(res.error ?? "Duplicate maintenance record");
        return;
      }
      toast.success("Maintenance record updated");
    } else {
      const res = addMaintenanceRecord(payload);
      if (!res.ok) {
        toast.error(res.error ?? "Duplicate maintenance record");
        return;
      }
      toast.success("Maintenance record added");
    }
    setFormOpen(false);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    deleteMaintenanceRecord(deleteTarget.id);
    toast.success("Maintenance record deleted");
    setDeleteTarget(null);
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Service & Repairs"
        title="Vehicle Maintenance"
        description="Track service history, repair expenses, upcoming tanker inspections, and overdue maintenance alerts."
        action={
          canEdit ? (
            <Button onClick={openAdd}>
              <Plus className="size-4" />
              <span>Log Maintenance</span>
            </Button>
          ) : undefined
        }
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="Maintenance" /> : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Service Records"
          value={String(maintenanceRecords.length)}
          detail="Across all fleet vehicles"
          icon={<Wrench className="size-5" />}
        />
        <StatCard
          label="Scheduled / Active"
          value={String(upcomingCount)}
          detail="Upcoming services queued"
          icon={<CalendarClock className="size-5" />}
        />
        <StatCard
          label="Overdue Alerts"
          value={String(overdueCount)}
          detail="Requires immediate attention"
          icon={<AlertTriangle className="size-5" />}
        />
        <StatCard
          label="Maintenance Spend"
          value={formatMoney(totalCost, true)}
          detail="Total service & repair cost"
          icon={<CheckCircle2 className="size-5" />}
          accent
        />
      </section>

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search service, vendor, or vehicle…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter maintenance by vehicle"
              className="field-select sm:w-44"
              value={vehicleFilter}
              onChange={(e) => setVehicleFilter(e.target.value)}
            >
              <option value="All">All Vehicles</option>
              {lorries.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.registration}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter maintenance by status"
              className="field-select sm:w-40"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            icon={<Wrench className="size-5" />}
            title="No maintenance records"
            description="Log a tanker inspection, repair, or routine service record."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Service &amp; Vendor</th>
                  <th className="px-4 py-3.5">Vehicle</th>
                  <th className="px-4 py-3.5">Service Date</th>
                  <th className="px-4 py-3.5">Next Due</th>
                  <th className="px-4 py-3.5 text-right">Cost</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paged.map((record) => {
                  const lorry = lorries.find((l) => l.id === record.lorryId);
                  return (
                    <tr key={record.id} className="hover:bg-muted/25">
                      <td className="max-w-[280px] px-5 py-4">
                        <p className="text-xs font-bold text-primary">{record.type}</p>
                        <p className="mt-0.5 font-semibold text-foreground">{record.title}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {record.vendor}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs font-bold text-foreground">
                        {lorry?.registration ?? record.lorryId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs">
                        {formatDate(record.date)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs font-medium">
                        {formatDate(record.nextDueDate)}
                      </td>
                      <td className="px-4 py-4 text-right font-display text-sm font-bold">
                        {formatMoney(record.cost)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`status-badge ${
                            record.status === "Completed"
                              ? "status-delivered"
                              : record.status === "In Progress"
                                ? "status-transit"
                                : record.status === "Scheduled"
                                  ? "status-pending"
                                  : "status-cancelled"
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            onClick={() => openEdit(record)}
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                            onClick={() => setDeleteTarget(record)}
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
              {editing ? "Edit Maintenance Record" : "Log Vehicle Maintenance"}
            </DialogTitle>
            <DialogDescription>
              Record service details, repair vendor, expense, and next scheduled due date.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="maint-lorry" className="form-label">
                  Vehicle *
                </label>
                <select
                  id="maint-lorry"
                  className="field-select"
                  value={form.lorryId}
                  onChange={(e) => setForm({ ...form, lorryId: e.target.value })}
                >
                  {lorries.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.registration} — {l.model}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="maint-type" className="form-label">
                  Service Type *
                </label>
                <select
                  id="maint-type"
                  className="field-select"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as MaintenanceType })}
                >
                  <option value="Routine Service">Routine Service</option>
                  <option value="Repair">Repair</option>
                  <option value="Tanker Inspection">Tanker Inspection</option>
                  <option value="Tire & Axle">Tire &amp; Axle</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="maint-title" className="form-label">
                  Work Summary / Title *
                </label>
                <Input
                  id="maint-title"
                  required
                  placeholder="e.g. SS-316L Valve & Gasket Replacement"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="maint-date" className="form-label">
                  Service Date *
                </label>
                <Input
                  id="maint-date"
                  required
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="maint-next" className="form-label">
                  Next Due Date *
                </label>
                <Input
                  id="maint-next"
                  required
                  type="date"
                  value={form.nextDueDate}
                  onChange={(e) => setForm({ ...form, nextDueDate: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="maint-cost" className="form-label">
                  Expense Amount (₹) *
                </label>
                <Input
                  id="maint-cost"
                  required
                  min="0"
                  type="number"
                  value={form.cost}
                  onChange={(e) => setForm({ ...form, cost: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="maint-status" className="form-label">
                  Status *
                </label>
                <select
                  id="maint-status"
                  className="field-select"
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as MaintenanceStatus })
                  }
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="maint-vendor" className="form-label">
                  Workshop / Service Vendor *
                </label>
                <Input
                  id="maint-vendor"
                  required
                  placeholder="e.g. Ranipet Tanker Engineering Works"
                  value={form.vendor}
                  onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="maint-notes" className="form-label">
                  Notes
                </label>
                <textarea
                  id="maint-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm outline-none focus:border-ring"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Save Changes" : "Add Record"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete maintenance record?"
        description={`This removes "${deleteTarget?.title ?? ""}" from maintenance history.`}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
