import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Eye, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  AdminReadOnlyBanner,
  ConfirmDeleteDialog,
  PaginationControls,
} from "@/components/admin/admin-ui";
import { useTransport } from "@/components/transport-provider";
import { EmptyState, PageHeader, TripStatusBadge, TripStatusBar } from "@/components/transport-ui";
import { TripFormDialog } from "@/components/trip-form-dialog";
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
  formatDate,
  formatMoney,
  getLorry,
  tripExpenses,
  tripProfit,
  type Trip,
  type TripStatus,
} from "@/lib/transport";

export const Route = createFileRoute("/admin/shipments")({
  component: AdminShipmentsPage,
});

const PAGE_SIZE = 7;

function AdminShipmentsPage() {
  const {
    trips,
    lorries,
    enquiries,
    adminPermissions,
    updateTrip,
    deleteTrip,
    convertEnquiryToTrip,
  } = useTransport();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | TripStatus>("All");
  const [vehicleFilter, setVehicleFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [viewingTrip, setViewingTrip] = useState<Trip | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Trip | null>(null);

  const canEdit = adminPermissions.canManageShipments;
  const openEnquiries = useMemo(
    () => enquiries.filter((item) => (item.status ?? "New") !== "Resolved"),
    [enquiries],
  );

  const filtered = useMemo(() => {
    return trips.filter((trip) => {
      const matchesStatus = statusFilter === "All" || trip.status === statusFilter;
      const matchesVehicle = vehicleFilter === "All" || trip.lorryId === vehicleFilter;
      const haystack =
        `${trip.tripNumber} ${trip.chemical} ${trip.pickupCompany} ${trip.deliveryCompany} ${trip.pickupLocation ?? ""} ${trip.deliveryLocation ?? ""}`.toLowerCase();
      return matchesStatus && matchesVehicle && haystack.includes(query.toLowerCase());
    });
  }, [trips, query, statusFilter, vehicleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, vehicleFilter]);

  function openNew() {
    setSelectedTrip(null);
    setDialogOpen(true);
  }

  function openEdit(trip: Trip) {
    setSelectedTrip(trip);
    setDialogOpen(true);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    deleteTrip(deleteTarget.id);
    toast.success(`Shipment ${deleteTarget.tripNumber} deleted`);
    setDeleteTarget(null);
  }

  return (
    <div className="page-enter space-y-5">
      <PageHeader
        eyebrow="Shipment Dispatch"
        title="Chemical Shipments"
        description="Create, assign, track, update delivery status, and manage chemical shipments across your fleet."
        action={
          canEdit ? (
            <Button onClick={openNew}>
              <Plus className="size-4" />
              <span>Create Shipment</span>
            </Button>
          ) : undefined
        }
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="Shipments" /> : null}

      <TripStatusBar trips={trips} activeStatus={statusFilter} onSelectStatus={setStatusFilter} />

      {/* Incoming Public Trip Enquiries */}
      {openEnquiries.length > 0 ? (
        <section className="card-surface p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-foreground">
                Public Website Trip Enquiries ({openEnquiries.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                Convert customer enquiries from the public Trip Enquiry form directly into shipments
              </p>
            </div>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {openEnquiries.map((enq) => (
              <div
                key={enq.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-slate-50 p-3.5 text-xs"
              >
                <div>
                  <p className="font-bold text-primary">
                    {enq.reference} • {enq.chemical} ({enq.quantity.toLocaleString("en-IN")}{" "}
                    {enq.unit})
                  </p>
                  <p className="mt-0.5 font-semibold text-foreground">
                    {enq.loadingCompany} → {enq.deliveryCompany}
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    {enq.contactName} ({enq.phone}) • Date: {enq.preferredDate}
                  </p>
                </div>
                {canEdit ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      const created = convertEnquiryToTrip(enq.id);
                      if (created) {
                        toast.success(`Converted ${enq.reference} to ${created.tripNumber}`);
                      }
                    }}
                  >
                    <span>Convert</span>
                    <ArrowRight className="size-3.5" />
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search shipment #, chemical, company…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter shipments by vehicle"
              className="field-select sm:w-44"
              value={vehicleFilter}
              onChange={(e) => setVehicleFilter(e.target.value)}
            >
              <option value="All">All Vehicles</option>
              {lorries.map((lorry) => (
                <option key={lorry.id} value={lorry.id}>
                  {lorry.registration}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter shipments by status"
              className="field-select sm:w-40"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "All" | TripStatus)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            icon={<Package className="size-5" />}
            title="No matching shipments"
            description="Adjust your filters or create a new chemical shipment."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Shipment &amp; Chemical</th>
                  <th className="px-4 py-3.5">Pickup → Destination</th>
                  <th className="px-4 py-3.5">Vehicle &amp; Driver</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Amount / Profit</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paged.map((trip) => {
                  const lorry = getLorry(trip, lorries);
                  return (
                    <tr key={trip.id} className="hover:bg-muted/25">
                      <td className="px-5 py-4">
                        <p className="text-xs font-bold text-primary">{trip.tripNumber}</p>
                        <p className="mt-0.5 font-semibold text-foreground">{trip.chemical}</p>
                        <p className="text-xs text-muted-foreground">
                          {trip.quantity.toLocaleString("en-IN")} {trip.unit}
                        </p>
                      </td>
                      <td className="max-w-[230px] px-4 py-4 text-xs">
                        <p className="truncate font-semibold text-foreground">
                          {trip.pickupCompany} → {trip.deliveryCompany}
                        </p>
                        {trip.pickupLocation || trip.deliveryLocation ? (
                          <p className="mt-0.5 truncate text-muted-foreground">
                            {trip.pickupLocation} → {trip.deliveryLocation}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <p className="font-bold text-foreground">
                          {lorry?.registration ?? "Unassigned"}
                        </p>
                        <p className="mt-0.5 text-muted-foreground">{lorry?.driver.name ?? "—"}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs">
                        {formatDate(trip.date)}
                      </td>
                      <td className="px-4 py-4 text-right text-xs">
                        <p className="font-bold text-foreground">{formatMoney(trip.payment)}</p>
                        <p className="mt-0.5 font-semibold text-success">
                          {formatMoney(tripProfit(trip))} profit
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        {canEdit ? (
                          <select
                            aria-label={`Change status for ${trip.tripNumber}`}
                            className="h-8 rounded-lg border bg-card px-2 text-xs font-semibold outline-none focus:border-primary"
                            value={trip.status}
                            onChange={(e) => {
                              const next = e.target.value as TripStatus;
                              updateTrip(trip.id, { status: next });
                              toast.success(`${trip.tripNumber} marked ${next}`);
                            }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Transit">In Transit</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        ) : (
                          <TripStatusBadge status={trip.status} />
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`View ${trip.tripNumber}`}
                            onClick={() => setViewingTrip(trip)}
                          >
                            <Eye className="size-3.5" />
                            <span>View</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            onClick={() => openEdit(trip)}
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                            onClick={() => setDeleteTarget(trip)}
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

      <TripFormDialog open={dialogOpen} onOpenChange={setDialogOpen} trip={selectedTrip} />

      <Dialog
        open={Boolean(viewingTrip)}
        onOpenChange={(open) => {
          if (!open) setViewingTrip(null);
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">Shipment {viewingTrip?.tripNumber}</DialogTitle>
            <DialogDescription>
              Full chemical dispatch details, vehicle assignment, and financial summary.
            </DialogDescription>
          </DialogHeader>
          {viewingTrip ? (
            <div className="space-y-4 text-xs">
              <div className="grid gap-3 rounded-xl border bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground">Chemical &amp; Volume</p>
                  <p className="mt-0.5 font-bold text-foreground">
                    {viewingTrip.chemical} ({viewingTrip.quantity.toLocaleString("en-IN")}{" "}
                    {viewingTrip.unit})
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Dispatch Date</p>
                  <p className="mt-0.5 font-bold text-foreground">{formatDate(viewingTrip.date)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Loading Company</p>
                  <p className="mt-0.5 font-bold text-foreground">
                    {viewingTrip.pickupCompany}
                    {viewingTrip.pickupLocation ? ` (${viewingTrip.pickupLocation})` : ""}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Delivery Company</p>
                  <p className="mt-0.5 font-bold text-foreground">
                    {viewingTrip.deliveryCompany}
                    {viewingTrip.deliveryLocation ? ` (${viewingTrip.deliveryLocation})` : ""}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Assigned Vehicle</p>
                  <p className="mt-0.5 font-bold text-primary">
                    {getLorry(viewingTrip, lorries)?.registration ?? "Unassigned"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status &amp; Payment</p>
                  <p className="mt-0.5 font-bold text-foreground">
                    {viewingTrip.status} • {viewingTrip.paymentStatus}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-xl border p-3.5 text-center">
                <div>
                  <p className="text-muted-foreground">Trip Amount</p>
                  <p className="mt-0.5 text-sm font-bold text-foreground">
                    {formatMoney(viewingTrip.payment)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Expenses</p>
                  <p className="mt-0.5 text-sm font-bold text-warning">
                    {formatMoney(tripExpenses(viewingTrip))}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Net Profit</p>
                  <p className="mt-0.5 text-sm font-bold text-success">
                    {formatMoney(tripProfit(viewingTrip))}
                  </p>
                </div>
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
        title={`Delete shipment ${deleteTarget?.tripNumber ?? ""}?`}
        description="This permanently removes the shipment from your ledger and reports."
        onConfirm={confirmDelete}
      />
    </div>
  );
}
