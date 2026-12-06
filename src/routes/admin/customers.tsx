import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, Eye, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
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
import type { CustomerRecord, CustomerStatus } from "@/lib/admin";
import { formatDate, formatMoney } from "@/lib/transport";

export const Route = createFileRoute("/admin/customers")({
  component: AdminCustomersPage,
});

const PAGE_SIZE = 6;

const emptyCustomerForm = {
  companyName: "",
  contactPerson: "",
  phone: "",
  email: "",
  city: "",
  gstin: "",
  preferredChemicals: "",
  status: "Active" as CustomerStatus,
  notes: "",
};

function AdminCustomersPage() {
  const {
    customers,
    trips,
    enquiries,
    adminPermissions,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    syncCustomersFromRecords,
  } = useTransport();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | CustomerStatus>("All");
  const [sortBy, setSortBy] = useState<"company-asc" | "company-desc" | "newest" | "city-asc">(
    "company-asc",
  );
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<CustomerRecord | null>(null);
  const [form, setForm] = useState(emptyCustomerForm);
  const [deleteTarget, setDeleteTarget] = useState<CustomerRecord | null>(null);

  const canEdit = adminPermissions.canManageCustomers;

  const filtered = useMemo(() => {
    const matching = customers.filter((c) => {
      const matchesStatus = statusFilter === "All" || c.status === statusFilter;
      const haystack =
        `${c.companyName} ${c.contactPerson} ${c.email} ${c.phone} ${c.city} ${c.preferredChemicals}`.toLowerCase();
      return matchesStatus && haystack.includes(query.toLowerCase());
    });
    return [...matching].sort((a, b) => {
      if (sortBy === "company-desc") return b.companyName.localeCompare(a.companyName);
      if (sortBy === "newest") return b.createdAt.localeCompare(a.createdAt);
      if (sortBy === "city-asc") return a.city.localeCompare(b.city);
      return a.companyName.localeCompare(b.companyName);
    });
  }, [customers, query, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, sortBy]);

  function openAdd() {
    setEditingCustomer(null);
    setForm(emptyCustomerForm);
    setFormOpen(true);
  }

  function openEdit(c: CustomerRecord) {
    setEditingCustomer(c);
    setForm({
      companyName: c.companyName,
      contactPerson: c.contactPerson,
      phone: c.phone,
      email: c.email,
      city: c.city,
      gstin: c.gstin,
      preferredChemicals: c.preferredChemicals,
      status: c.status,
      notes: c.notes,
    });
    setFormOpen(true);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.companyName.trim() || !form.contactPerson.trim()) {
      toast.error("Company name and contact person are required.");
      return;
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Please enter a valid customer email address.");
      return;
    }

    const payload = {
      companyName: form.companyName.trim(),
      contactPerson: form.contactPerson.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      city: form.city.trim(),
      gstin: form.gstin.trim().toUpperCase(),
      preferredChemicals: form.preferredChemicals.trim(),
      status: form.status,
      notes: form.notes.trim(),
    };

    const result = editingCustomer
      ? updateCustomer(editingCustomer.id, payload)
      : addCustomer(payload);

    if (!result.ok) {
      toast.error(result.error ?? "Unable to save customer.");
      return;
    }

    toast.success(
      editingCustomer ? `Updated ${payload.companyName}` : `Added customer ${payload.companyName}`,
    );
    setFormOpen(false);
  }

  function handleSync() {
    const added = syncCustomersFromRecords();
    if (added > 0) {
      toast.success(`Imported ${added} client company record(s) from shipments and enquiries`);
    } else {
      toast.info("All client companies from shipments and enquiries are already listed");
    }
  }

  const viewingCustomerLinks = useMemo(() => {
    if (!viewingCustomer) return { customerTrips: [], customerEnquiries: [] };
    const key = viewingCustomer.companyName.trim().toLowerCase();
    return {
      customerTrips: trips.filter(
        (t) =>
          t.pickupCompany.trim().toLowerCase() === key ||
          t.deliveryCompany.trim().toLowerCase() === key,
      ),
      customerEnquiries: enquiries.filter(
        (e) =>
          e.loadingCompany.trim().toLowerCase() === key ||
          e.deliveryCompany.trim().toLowerCase() === key,
      ),
    };
  }, [viewingCustomer, trips, enquiries]);

  return (
    <div className="page-enter space-y-5">
      <PageHeader
        eyebrow="Client Directory"
        title="Customers & Industrial Clients"
        description="Manage loading facilities, receiving chemical buyers, contact information, and linked shipment histories."
        action={
          canEdit ? (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={handleSync}>
                <RefreshCw className="size-4" />
                <span>Sync From Trips</span>
              </Button>
              <Button onClick={openAdd}>
                <Plus className="size-4" />
                <span>Add Customer</span>
              </Button>
            </div>
          ) : undefined
        }
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="Customers" /> : null}

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search company, contact, city, phone…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter customers by status"
              className="field-select sm:w-40"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "All" | CustomerStatus)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <select
              aria-label="Sort customers"
              className="field-select sm:w-44"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "company-asc" | "company-desc" | "newest" | "city-asc")
              }
            >
              <option value="company-asc">Sort: Company (A–Z)</option>
              <option value="company-desc">Sort: Company (Z–A)</option>
              <option value="newest">Sort: Newest First</option>
              <option value="city-asc">Sort: City (A–Z)</option>
            </select>
          </div>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            icon={<Building2 className="size-5" />}
            title="No customers found"
            description="Add a client company manually or click Sync From Trips to import companies from existing shipments and enquiries."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Company &amp; City</th>
                  <th className="px-4 py-3.5">Contact Person</th>
                  <th className="px-4 py-3.5">Phone / Email</th>
                  <th className="px-4 py-3.5">Chemicals</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paged.map((cust) => (
                  <tr key={cust.id} className="hover:bg-muted/25">
                    <td className="px-5 py-4">
                      <p className="font-bold text-foreground">{cust.companyName}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {cust.city || "Location not specified"}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-foreground">
                      {cust.contactPerson}
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <p className="font-semibold">{cust.phone || "—"}</p>
                      <p className="mt-0.5 text-muted-foreground">{cust.email || "—"}</p>
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-4 text-xs text-muted-foreground">
                      {cust.preferredChemicals || "—"}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`status-badge ${
                          cust.status === "Active" ? "status-delivered" : "status-cancelled"
                        }`}
                      >
                        {cust.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="ghost" size="sm" onClick={() => setViewingCustomer(cust)}>
                          <Eye className="size-3.5" />
                          <span>View</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={!canEdit}
                          onClick={() => openEdit(cust)}
                        >
                          <Pencil className="size-3.5" />
                          <span>Edit</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={!canEdit}
                          className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                          onClick={() => setDeleteTarget(cust)}
                        >
                          <Trash2 className="size-3.5" />
                          <span>Delete</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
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

      {/* Add/Edit Customer Modal */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="rounded-2xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingCustomer ? `Edit ${editingCustomer.companyName}` : "Add Customer"}
            </DialogTitle>
            <DialogDescription>
              Store industrial loading or receiving company contact and chemical preferences.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="form-label">Company Name</label>
              <Input
                required
                placeholder="ChemCorp Industries Pvt Ltd"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Contact Person</label>
              <Input
                required
                placeholder="R. Venkatesh"
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Status</label>
              <select
                className="field-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as CustomerStatus })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="form-label">Phone Number</label>
              <Input
                placeholder="+91 98400 12345"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Email Address</label>
              <Input
                type="email"
                placeholder="logistics@client.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">City / Industrial Estate</label>
              <Input
                placeholder="SIPCOT Ranipet, Tamil Nadu"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">GSTIN (Optional)</label>
              <Input
                placeholder="33AAACC1234A1Z5"
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="form-label">Chemicals Handled</label>
              <Input
                placeholder="Sulphuric Acid, Caustic Soda Lye, Solvents"
                value={form.preferredChemicals}
                onChange={(e) => setForm({ ...form, preferredChemicals: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="form-label">Notes</label>
              <Input
                placeholder="Gate hours, safety rules, billing terms…"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingCustomer ? "Save Changes" : "Create Customer"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Customer Details Modal */}
      <Dialog
        open={Boolean(viewingCustomer)}
        onOpenChange={(open) => {
          if (!open) setViewingCustomer(null);
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">{viewingCustomer?.companyName}</DialogTitle>
            <DialogDescription>
              Customer profile and linked chemical transport records.
            </DialogDescription>
          </DialogHeader>
          {viewingCustomer ? (
            <div className="space-y-4 text-xs">
              <div className="grid gap-3 rounded-xl border bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground">Contact Person</p>
                  <p className="mt-0.5 font-bold">{viewingCustomer.contactPerson}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className="mt-0.5 font-bold">{viewingCustomer.status}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="mt-0.5 font-semibold">{viewingCustomer.phone || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="mt-0.5 font-semibold">{viewingCustomer.email || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">City / Location</p>
                  <p className="mt-0.5 font-semibold">{viewingCustomer.city || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">GSTIN</p>
                  <p className="mt-0.5 font-semibold">{viewingCustomer.gstin || "—"}</p>
                </div>
              </div>

              <div>
                <p className="font-bold text-foreground">
                  Linked Shipments ({viewingCustomerLinks.customerTrips.length})
                </p>
                {viewingCustomerLinks.customerTrips.length === 0 ? (
                  <p className="mt-1 text-muted-foreground">No shipments linked yet.</p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {viewingCustomerLinks.customerTrips.slice(0, 4).map((t) => (
                      <li
                        key={t.id}
                        className="flex items-center justify-between rounded-lg border px-3 py-2"
                      >
                        <span>
                          <strong>{t.tripNumber}</strong> • {t.chemical} ({formatDate(t.date)})
                        </span>
                        <span className="font-bold text-primary">{formatMoney(t.payment)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <p className="font-bold text-foreground">
                  Linked Enquiries ({viewingCustomerLinks.customerEnquiries.length})
                </p>
                {viewingCustomerLinks.customerEnquiries.length === 0 ? (
                  <p className="mt-1 text-muted-foreground">No enquiries linked yet.</p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {viewingCustomerLinks.customerEnquiries.slice(0, 4).map((e) => (
                      <li
                        key={e.id}
                        className="flex items-center justify-between rounded-lg border px-3 py-2"
                      >
                        <span>
                          <strong>{e.reference}</strong> • {e.chemical}
                        </span>
                        <span className="font-semibold text-muted-foreground">
                          {e.status ?? "New"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete customer ${deleteTarget?.companyName ?? ""}?`}
        description="This removes the client directory record. Existing trip ledger records remain intact."
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteCustomer(deleteTarget.id);
          toast.success(`Deleted customer ${deleteTarget.companyName}`);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
