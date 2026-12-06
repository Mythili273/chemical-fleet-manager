import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  FileWarning,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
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
  getDocumentExpiryStatus,
  type DocumentCategory,
  type DocumentEntityType,
  type FleetDocument,
} from "@/lib/admin";

export const Route = createFileRoute("/admin/documents")({
  component: AdminDocumentsPage,
});

const PAGE_SIZE = 6;

const emptyDocForm = {
  title: "",
  category: "Vehicle Insurance" as DocumentCategory,
  documentNumber: "",
  entityType: "Vehicle" as DocumentEntityType,
  entityId: "lorry-1",
  issueDate: new Date().toISOString().slice(0, 10),
  expiryDate: new Date().toISOString().slice(0, 10),
  fileName: "",
  fileDataUrl: "",
  notes: "",
};

function AdminDocumentsPage() {
  const {
    documents,
    lorries,
    drivers,
    adminPermissions,
    addDocument,
    updateDocument,
    deleteDocument,
  } = useTransport();

  const [query, setQuery] = useState("");
  const [expiryFilter, setExpiryFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<FleetDocument | null>(null);
  const [form, setForm] = useState(emptyDocForm);
  const [previewDoc, setPreviewDoc] = useState<FleetDocument | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FleetDocument | null>(null);

  const canEdit = adminPermissions.canManageDocuments;

  const expiredCount = documents.filter(
    (d) => getDocumentExpiryStatus(d.expiryDate).status === "Expired",
  ).length;
  const expiringCount = documents.filter(
    (d) => getDocumentExpiryStatus(d.expiryDate).status === "Expiring Soon",
  ).length;
  const validCount = documents.length - expiredCount - expiringCount;

  const filtered = useMemo(() => {
    return documents.filter((doc) => {
      const expStatus = getDocumentExpiryStatus(doc.expiryDate).status;
      const matchesExpiry = expiryFilter === "All" || expStatus === expiryFilter;
      const haystack =
        `${doc.title} ${doc.category} ${doc.documentNumber} ${doc.fileName}`.toLowerCase();
      return matchesExpiry && haystack.includes(query.toLowerCase());
    });
  }, [documents, query, expiryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, expiryFilter]);

  function resolveEntityLabel(doc: FleetDocument) {
    if (doc.entityType === "Vehicle") {
      return lorries.find((l) => l.id === doc.entityId)?.registration ?? doc.entityId;
    }
    if (doc.entityType === "Driver") {
      return drivers.find((d) => d.id === doc.entityId)?.name ?? doc.entityId;
    }
    return "Company";
  }

  function openAdd() {
    setEditingDoc(null);
    setForm({ ...emptyDocForm, entityId: lorries[0]?.id ?? "lorry-1" });
    setFormOpen(true);
  }

  function openEdit(doc: FleetDocument) {
    setEditingDoc(doc);
    setForm({
      title: doc.title,
      category: doc.category,
      documentNumber: doc.documentNumber,
      entityType: doc.entityType,
      entityId: doc.entityId,
      issueDate: doc.issueDate,
      expiryDate: doc.expiryDate,
      fileName: doc.fileName,
      fileDataUrl: doc.fileDataUrl,
      notes: doc.notes,
    });
    setFormOpen(true);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("File exceeds 2 MB limit", {
        description: "Please upload a PDF or image under 2 MB.",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        fileName: file.name,
        fileDataUrl: typeof reader.result === "string" ? reader.result : "",
      }));
    };
    reader.readAsDataURL(file);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      title: form.title.trim(),
      category: form.category,
      documentNumber: form.documentNumber.trim(),
      entityType: form.entityType,
      entityId: form.entityType === "Company" ? "company" : form.entityId,
      issueDate: form.issueDate,
      expiryDate: form.expiryDate,
      fileName: form.fileName || "document.pdf",
      fileDataUrl: form.fileDataUrl,
      notes: form.notes.trim(),
    };

    if (editingDoc) {
      const res = updateDocument(editingDoc.id, payload);
      if (!res.ok) {
        toast.error(res.error ?? "Duplicate document number");
        return;
      }
      toast.success("Document updated");
    } else {
      const res = addDocument(payload);
      if (!res.ok) {
        toast.error(res.error ?? "Duplicate document number");
        return;
      }
      toast.success("Document uploaded & saved");
    }
    setFormOpen(false);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    deleteDocument(deleteTarget.id);
    toast.success("Document deleted");
    setDeleteTarget(null);
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Compliance Vault"
        title="Document &amp; Licence Management"
        description="Upload, view, and monitor driving licences, vehicle insurance, PESO permits, fitness certificates, and expiry alerts."
        action={
          canEdit ? (
            <Button onClick={openAdd}>
              <Plus className="size-4" />
              <span>Upload Document</span>
            </Button>
          ) : undefined
        }
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="Documents" /> : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Documents"
          value={String(documents.length)}
          detail="Stored compliance records"
          icon={<FileText className="size-5" />}
        />
        <StatCard
          label="Valid"
          value={String(validCount)}
          detail="More than 30 days remaining"
          icon={<CheckCircle2 className="size-5" />}
          accent
        />
        <StatCard
          label="Expiring Soon"
          value={String(expiringCount)}
          detail="Due within 30 days"
          icon={<FileWarning className="size-5" />}
        />
        <StatCard
          label="Expired"
          value={String(expiredCount)}
          detail="Immediate renewal needed"
          icon={<AlertTriangle className="size-5" />}
        />
      </section>

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search title, document #, or category…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            aria-label="Filter documents by expiry status"
            className="field-select sm:w-48"
            value={expiryFilter}
            onChange={(e) => setExpiryFilter(e.target.value)}
          >
            <option value="All">All Expiry Statuses</option>
            <option value="Valid">Valid</option>
            <option value="Expiring Soon">Expiring Soon</option>
            <option value="Expired">Expired</option>
          </select>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            icon={<FileText className="size-5" />}
            title="No matching documents"
            description="Upload a licence, insurance policy, or PESO certificate."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Document</th>
                  <th className="px-4 py-3.5">Linked To</th>
                  <th className="px-4 py-3.5">Issue / Expiry</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paged.map((doc) => {
                  const expiry = getDocumentExpiryStatus(doc.expiryDate);
                  return (
                    <tr key={doc.id} className="hover:bg-muted/25">
                      <td className="max-w-[300px] px-5 py-4">
                        <p className="text-xs font-bold text-primary">{doc.category}</p>
                        <p className="mt-0.5 font-semibold text-foreground">{doc.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          #{doc.documentNumber} • {doc.fileName}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <p className="font-bold text-foreground">{resolveEntityLabel(doc)}</p>
                        <p className="text-muted-foreground">{doc.entityType}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs">
                        <p className="text-muted-foreground">Issued: {doc.issueDate}</p>
                        <p className="mt-0.5 font-semibold text-foreground">
                          Expires: {doc.expiryDate}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`status-badge ${
                            expiry.status === "Valid"
                              ? "status-delivered"
                              : expiry.status === "Expiring Soon"
                                ? "status-pending"
                                : "status-cancelled"
                          }`}
                        >
                          {expiry.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setPreviewDoc(doc)}>
                            <Eye className="size-3.5" />
                            <span>View</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            onClick={() => openEdit(doc)}
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                            onClick={() => setDeleteTarget(doc)}
                          >
                            <Trash2 className="size-3.5" />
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

      {/* Upload / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingDoc ? "Edit Document" : "Upload Fleet Document"}
            </DialogTitle>
            <DialogDescription>
              Attach licences, insurance, fitness, or PESO permits and track expiry dates.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="doc-title" className="form-label">
                  Document Title *
                </label>
                <Input
                  id="doc-title"
                  required
                  placeholder="e.g. Lorry 01 Comprehensive Insurance"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="doc-cat" className="form-label">
                  Category *
                </label>
                <select
                  id="doc-cat"
                  className="field-select"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as DocumentCategory })
                  }
                >
                  <option value="Driving Licence">Driving Licence</option>
                  <option value="Vehicle Insurance">Vehicle Insurance</option>
                  <option value="PESO Permit">PESO Permit</option>
                  <option value="Fitness Certificate">Fitness Certificate</option>
                  <option value="Pollution (PUC)">Pollution (PUC)</option>
                  <option value="Hazmat Certificate">Hazmat Certificate</option>
                </select>
              </div>
              <div>
                <label htmlFor="doc-num" className="form-label">
                  Document / Policy Number *
                </label>
                <Input
                  id="doc-num"
                  required
                  value={form.documentNumber}
                  onChange={(e) => setForm({ ...form, documentNumber: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="doc-entity-type" className="form-label">
                  Entity Type *
                </label>
                <select
                  id="doc-entity-type"
                  className="field-select"
                  value={form.entityType}
                  onChange={(e) => {
                    const nextType = e.target.value as DocumentEntityType;
                    setForm({
                      ...form,
                      entityType: nextType,
                      entityId:
                        nextType === "Vehicle"
                          ? (lorries[0]?.id ?? "")
                          : nextType === "Driver"
                            ? (drivers[0]?.id ?? "")
                            : "company",
                    });
                  }}
                >
                  <option value="Vehicle">Vehicle</option>
                  <option value="Driver">Driver</option>
                  <option value="Company">Company</option>
                </select>
              </div>
              <div>
                <label htmlFor="doc-entity" className="form-label">
                  Linked Vehicle / Driver
                </label>
                {form.entityType === "Vehicle" ? (
                  <select
                    id="doc-entity"
                    className="field-select"
                    value={form.entityId}
                    onChange={(e) => setForm({ ...form, entityId: e.target.value })}
                  >
                    {lorries.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.registration}
                      </option>
                    ))}
                  </select>
                ) : form.entityType === "Driver" ? (
                  <select
                    id="doc-entity"
                    className="field-select"
                    value={form.entityId}
                    onChange={(e) => setForm({ ...form, entityId: e.target.value })}
                  >
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input id="doc-entity" disabled value="Company-wide compliance" />
                )}
              </div>
              <div>
                <label htmlFor="doc-issue" className="form-label">
                  Issue Date *
                </label>
                <Input
                  id="doc-issue"
                  required
                  type="date"
                  value={form.issueDate}
                  onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="doc-expiry" className="form-label">
                  Expiry Date *
                </label>
                <Input
                  id="doc-expiry"
                  required
                  type="date"
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="doc-file" className="form-label">
                  Attach File (PDF or Image, max 2 MB)
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-dashed bg-slate-50 p-3">
                  <Upload className="size-4 text-primary" />
                  <input
                    id="doc-file"
                    type="file"
                    accept=".pdf,image/*"
                    onChange={handleFileChange}
                    className="text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
                  />
                </div>
                {form.fileName ? (
                  <p className="mt-1 text-xs text-muted-foreground">Selected: {form.fileName}</p>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="doc-notes" className="form-label">
                  Notes
                </label>
                <textarea
                  id="doc-notes"
                  rows={2}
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
              <Button type="submit">{editingDoc ? "Save Changes" : "Upload Document"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View / Preview Dialog */}
      <Dialog
        open={Boolean(previewDoc)}
        onOpenChange={(open) => {
          if (!open) setPreviewDoc(null);
        }}
      >
        <DialogContent className="max-w-xl rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">{previewDoc?.title}</DialogTitle>
            <DialogDescription>
              {previewDoc?.category} • #{previewDoc?.documentNumber}
            </DialogDescription>
          </DialogHeader>
          {previewDoc ? (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                <div>
                  <p className="text-muted-foreground">Linked To</p>
                  <p className="mt-0.5 font-bold">{resolveEntityLabel(previewDoc)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">File Name</p>
                  <p className="mt-0.5 font-bold">{previewDoc.fileName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Issue Date</p>
                  <p className="mt-0.5 font-semibold">{previewDoc.issueDate}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Expiry Date</p>
                  <p className="mt-0.5 font-semibold">{previewDoc.expiryDate}</p>
                </div>
              </div>
              {previewDoc.notes ? (
                <p className="text-xs leading-5 text-muted-foreground">{previewDoc.notes}</p>
              ) : null}
              {previewDoc.fileDataUrl.startsWith("data:image/") ? (
                <img
                  src={previewDoc.fileDataUrl}
                  alt={previewDoc.title}
                  className="max-h-72 w-full rounded-xl border object-contain"
                />
              ) : null}
              <div className="flex justify-end gap-2 border-t pt-4">
                {previewDoc.fileDataUrl ? (
                  <a
                    href={previewDoc.fileDataUrl}
                    download={previewDoc.fileName}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-white hover:bg-primary-dark"
                  >
                    <Download className="size-4" />
                    <span>Download File</span>
                  </a>
                ) : null}
                <Button variant="outline" onClick={() => setPreviewDoc(null)}>
                  Close
                </Button>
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
        title={`Delete document "${deleteTarget?.title ?? ""}"?`}
        description="This removes the document record and expiry monitoring alert."
        onConfirm={confirmDelete}
      />
    </div>
  );
}
