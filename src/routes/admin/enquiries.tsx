import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Eye, MessageSquare, Search, Trash2 } from "lucide-react";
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
import { formatDate, type EnquiryStatus } from "@/lib/transport";

export const Route = createFileRoute("/admin/enquiries")({
  component: AdminEnquiriesPage,
});

const PAGE_SIZE = 7;

interface UnifiedInboxItem {
  kind: "Trip Enquiry" | "Contact Message";
  id: string;
  reference: string;
  senderName: string;
  companyLabel: string;
  phone: string;
  email: string;
  subject: string;
  details: string;
  status: EnquiryStatus;
  createdAt: string;
}

function AdminEnquiriesPage() {
  const {
    enquiries,
    contactMessages,
    adminPermissions,
    updateEnquiryStatus,
    deleteEnquiry,
    convertEnquiryToTrip,
    updateContactMessageStatus,
    deleteContactMessage,
  } = useTransport();

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | "Trip Enquiry" | "Contact Message">("All");
  const [statusFilter, setStatusFilter] = useState<"All" | EnquiryStatus>("All");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "status" | "sender-asc">("newest");
  const [page, setPage] = useState(1);

  const [viewingItem, setViewingItem] = useState<UnifiedInboxItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UnifiedInboxItem | null>(null);

  const canEdit = adminPermissions.canManageEnquiries;

  const combinedItems = useMemo<UnifiedInboxItem[]>(() => {
    const tripItems: UnifiedInboxItem[] = enquiries.map((e) => ({
      kind: "Trip Enquiry",
      id: e.id,
      reference: e.reference,
      senderName: e.contactName,
      companyLabel: `${e.loadingCompany} → ${e.deliveryCompany}`,
      phone: e.phone,
      email: e.email,
      subject: `${e.chemical} (${e.quantity.toLocaleString("en-IN")} ${e.unit})`,
      details: `Loading: ${e.loadingCompany} (${e.loadingLocation})\nDelivery: ${e.deliveryCompany} (${e.deliveryLocation})\nPreferred Date: ${e.preferredDate}\n${e.notes ? `Notes: ${e.notes}` : ""}`,
      status: e.status ?? "New",
      createdAt: e.createdAt,
    }));

    const contactItems: UnifiedInboxItem[] = contactMessages.map((m) => ({
      kind: "Contact Message",
      id: m.id,
      reference: m.reference,
      senderName: m.name,
      companyLabel: m.companyName || "Individual / Direct Contact",
      phone: m.phone,
      email: m.email,
      subject: m.subject,
      details: m.message,
      status: m.status,
      createdAt: m.createdAt,
    }));

    return [...tripItems, ...contactItems].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [enquiries, contactMessages]);

  const filtered = useMemo(() => {
    const statusOrder: Record<EnquiryStatus, number> = { New: 0, Pending: 1, Resolved: 2 };
    const matching = combinedItems.filter((item) => {
      const mType = typeFilter === "All" || item.kind === typeFilter;
      const mStatus = statusFilter === "All" || item.status === statusFilter;
      const haystack =
        `${item.reference} ${item.senderName} ${item.companyLabel} ${item.subject} ${item.phone} ${item.email}`.toLowerCase();
      return mType && mStatus && haystack.includes(query.toLowerCase());
    });
    return [...matching].sort((a, b) => {
      if (sortBy === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sortBy === "status") return statusOrder[a.status] - statusOrder[b.status];
      if (sortBy === "sender-asc") return a.senderName.localeCompare(b.senderName);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [combinedItems, typeFilter, statusFilter, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, typeFilter, statusFilter, sortBy]);

  function handleStatusChange(item: UnifiedInboxItem, status: EnquiryStatus) {
    if (item.kind === "Trip Enquiry") {
      updateEnquiryStatus(item.id, status);
    } else {
      updateContactMessageStatus(item.id, status);
    }
    toast.success(`${item.reference} marked ${status}`);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "Trip Enquiry") {
      deleteEnquiry(deleteTarget.id);
    } else {
      deleteContactMessage(deleteTarget.id);
    }
    toast.success(`Deleted ${deleteTarget.reference}`);
    setDeleteTarget(null);
  }

  return (
    <div className="page-enter space-y-5">
      <PageHeader
        eyebrow="Customer Inbox"
        title="Enquiries & Messages"
        description="Manage public Trip Enquiries and Contact Us messages, update statuses, or convert trip requests into active shipments."
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="Enquiries & Messages" /> : null}

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search reference, sender, company, subject…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter enquiries by type"
              className="field-select sm:w-44"
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as "All" | "Trip Enquiry" | "Contact Message")
              }
            >
              <option value="All">All Types</option>
              <option value="Trip Enquiry">Trip Enquiries</option>
              <option value="Contact Message">Contact Messages</option>
            </select>
            <select
              aria-label="Filter enquiries by status"
              className="field-select sm:w-36"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "All" | EnquiryStatus)}
            >
              <option value="All">All Statuses</option>
              <option value="New">New</option>
              <option value="Pending">Pending</option>
              <option value="Resolved">Resolved</option>
            </select>
            <select
              aria-label="Sort enquiries"
              className="field-select sm:w-44"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "newest" | "oldest" | "status" | "sender-asc")
              }
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="status">Sort: Open First</option>
              <option value="sender-asc">Sort: Sender (A–Z)</option>
            </select>
          </div>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            icon={<MessageSquare className="size-5" />}
            title="No enquiries or messages yet"
            description="Submissions from your website Trip Enquiry and Contact Us pages appear here in real time."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Reference &amp; Type</th>
                  <th className="px-4 py-3.5">Sender &amp; Company</th>
                  <th className="px-4 py-3.5">Subject / Cargo</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paged.map((item) => (
                  <tr key={`${item.kind}-${item.id}`} className="hover:bg-muted/25">
                    <td className="px-5 py-4">
                      <p className="text-xs font-bold text-primary">{item.reference}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">
                        {item.kind}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <p className="font-bold text-foreground">{item.senderName}</p>
                      <p className="mt-0.5 text-muted-foreground">{item.companyLabel}</p>
                      <p className="mt-0.5 text-muted-foreground">{item.phone}</p>
                    </td>
                    <td className="max-w-[230px] truncate px-4 py-4 text-xs font-semibold text-foreground">
                      {item.subject}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs">
                      {formatDate(item.createdAt.slice(0, 10))}
                    </td>
                    <td className="px-4 py-4">
                      {canEdit ? (
                        <select
                          aria-label={`Change status for ${item.reference}`}
                          className="h-8 rounded-lg border bg-card px-2 text-xs font-semibold outline-none focus:border-primary"
                          value={item.status}
                          onChange={(e) =>
                            handleStatusChange(item, e.target.value as EnquiryStatus)
                          }
                        >
                          <option value="New">New</option>
                          <option value="Pending">Pending</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      ) : (
                        <span className="status-badge status-pending">{item.status}</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="ghost" size="sm" onClick={() => setViewingItem(item)}>
                          <Eye className="size-3.5" />
                          <span>View</span>
                        </Button>
                        {canEdit && item.kind === "Trip Enquiry" && item.status !== "Resolved" ? (
                          <Button
                            size="sm"
                            onClick={() => {
                              const trip = convertEnquiryToTrip(item.id);
                              if (trip) {
                                toast.success(
                                  `Converted ${item.reference} into shipment ${trip.tripNumber}`,
                                );
                              }
                            }}
                          >
                            <span>Convert</span>
                            <ArrowRight className="size-3.5" />
                          </Button>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={!canEdit}
                          className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                          onClick={() => setDeleteTarget(item)}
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

      <Dialog
        open={Boolean(viewingItem)}
        onOpenChange={(open) => {
          if (!open) setViewingItem(null);
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">
              {viewingItem?.reference} • {viewingItem?.kind}
            </DialogTitle>
            <DialogDescription>Full customer enquiry and contact details.</DialogDescription>
          </DialogHeader>
          {viewingItem ? (
            <div className="space-y-4 text-xs">
              <div className="grid gap-3 rounded-xl border bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground">Contact Name</p>
                  <p className="mt-0.5 font-bold">{viewingItem.senderName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Company / Route</p>
                  <p className="mt-0.5 font-bold">{viewingItem.companyLabel}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="mt-0.5 font-semibold">{viewingItem.phone || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="mt-0.5 font-semibold">{viewingItem.email || "—"}</p>
                </div>
              </div>

              <div>
                <p className="font-bold text-foreground">Subject / Cargo</p>
                <p className="mt-1 text-foreground">{viewingItem.subject}</p>
              </div>

              <div>
                <p className="font-bold text-foreground">Message / Route Notes</p>
                <pre className="mt-1 whitespace-pre-wrap rounded-xl border bg-white p-3 font-sans leading-5 text-muted-foreground">
                  {viewingItem.details}
                </pre>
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
        title={`Delete ${deleteTarget?.reference ?? ""}?`}
        description="This permanently removes the enquiry or message from the inbox."
        onConfirm={confirmDelete}
      />
    </div>
  );
}
