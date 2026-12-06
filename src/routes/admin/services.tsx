import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, Pencil, Plus, Search, Trash2, Upload } from "lucide-react";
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
import {
  handleLocalImageError,
  normalizeLocalImagePath,
  type ServiceIconName,
  type ServiceOffering,
} from "@/lib/transport";

export const Route = createFileRoute("/admin/services")({
  component: AdminServicesPage,
});

const PAGE_SIZE = 6;

const emptyServiceForm = {
  categoryId: "",
  tag: "",
  title: "",
  description: "",
  rateLabel: "",
  capacityRange: "",
  image: "/images/lorry-tata-tanker.jpg",
  iconName: "FlaskConical" as ServiceIconName,
  pointsText: "",
  active: true,
  featured: true,
};

function AdminServicesPage() {
  const { services, categories, adminPermissions, addService, updateService, deleteService } =
    useTransport();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Hidden">("All");
  const [sortBy, setSortBy] = useState<"featured" | "title-asc" | "title-desc" | "category">(
    "featured",
  );
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceOffering | null>(null);
  const [form, setForm] = useState(emptyServiceForm);
  const [deleteTarget, setDeleteTarget] = useState<ServiceOffering | null>(null);

  const canEdit = adminPermissions.canManageCatalog;

  const filtered = useMemo(() => {
    const matching = services.filter((s) => {
      const matchesCat = categoryFilter === "All" || s.categoryId === categoryFilter;
      const matchesStatus =
        statusFilter === "All" || (statusFilter === "Active" ? s.active : !s.active);
      const haystack = `${s.title} ${s.tag} ${s.description} ${s.capacityRange}`.toLowerCase();
      return matchesCat && matchesStatus && haystack.includes(query.toLowerCase());
    });
    return [...matching].sort((a, b) => {
      if (sortBy === "title-asc") return a.title.localeCompare(b.title);
      if (sortBy === "title-desc") return b.title.localeCompare(a.title);
      if (sortBy === "category") return a.tag.localeCompare(b.tag);
      return Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title);
    });
  }, [services, query, categoryFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, categoryFilter, statusFilter, sortBy]);

  function openAdd() {
    const defaultCat = categories[0];
    setEditingService(null);
    setForm({
      ...emptyServiceForm,
      categoryId: defaultCat?.id ?? "",
      tag: defaultCat?.name ?? "Bulk Liquid Tankers",
    });
    setFormOpen(true);
  }

  function openEdit(service: ServiceOffering) {
    setEditingService(service);
    setForm({
      categoryId: service.categoryId,
      tag: service.tag,
      title: service.title,
      description: service.description,
      rateLabel: service.rateLabel,
      capacityRange: service.capacityRange,
      image: service.image,
      iconName: service.iconName,
      pointsText: service.points.join("\n"),
      active: service.active,
      featured: service.featured,
    });
    setFormOpen(true);
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image file must be under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, image: reader.result as string }));
        toast.success(`Loaded image ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Service title and description are required.");
      return;
    }

    const chosenCat = categories.find((c) => c.id === form.categoryId);
    const points = form.pointsText
      .split("\n")
      .map((p) => p.trim())
      .filter(Boolean);

    const payload = {
      categoryId: form.categoryId || chosenCat?.id || "",
      tag: form.tag.trim() || chosenCat?.name || "Chemical Transport",
      title: form.title.trim(),
      description: form.description.trim(),
      rateLabel: form.rateLabel.trim() || "Fixed trip quotation",
      capacityRange: form.capacityRange.trim() || "18,000 L – 24,000 L",
      image: form.image.trim() || "/images/lorry-tata-tanker.jpg",
      iconName: form.iconName,
      points: points.length > 0 ? points : ["Direct factory-to-factory dispatch"],
      active: form.active,
      featured: form.featured,
    };

    const result = editingService ? updateService(editingService.id, payload) : addService(payload);
    if (!result.ok) {
      toast.error(result.error ?? "Unable to save service.");
      return;
    }

    toast.success(
      editingService ? `Updated service "${payload.title}"` : `Added service "${payload.title}"`,
    );
    setFormOpen(false);
  }

  return (
    <div className="page-enter space-y-5">
      <PageHeader
        eyebrow="Transport Catalog"
        title="Chemical Transport Services"
        description="Add, edit, or hide bulk tanker and packaged logistics offerings shown on your public Our Services page."
        action={
          canEdit ? (
            <Button onClick={openAdd}>
              <Plus className="size-4" />
              <span>Add Service</span>
            </Button>
          ) : undefined
        }
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="Services Catalog" /> : null}

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search services, tags, capacities…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter services by category"
              className="field-select sm:w-44"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter services by visibility"
              className="field-select sm:w-36"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "All" | "Active" | "Hidden")}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Hidden">Hidden</option>
            </select>
            <select
              aria-label="Sort services"
              className="field-select sm:w-44"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "title-asc" | "title-desc" | "category")
              }
            >
              <option value="featured">Sort: Featured First</option>
              <option value="title-asc">Sort: Title (A–Z)</option>
              <option value="title-desc">Sort: Title (Z–A)</option>
              <option value="category">Sort: Category</option>
            </select>
          </div>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="size-5" />}
            title="No matching services"
            description="Add a new chemical transport service or clear your category filter."
          />
        ) : (
          <div className="grid gap-5 p-5 md:grid-cols-2">
            {paged.map((service) => (
              <article
                key={service.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border bg-background/60"
              >
                <div>
                  <div className="relative h-40 w-full bg-slate-100">
                    <img
                      src={normalizeLocalImagePath(service.image, "/images/lorry-tata-tanker.jpg")}
                      alt={service.title}
                      onError={(e) =>
                        handleLocalImageError(e.currentTarget, "/images/lorry-tata-tanker.jpg")
                      }
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#0B1D3A]/90 px-3 py-1 text-[11px] font-bold text-white">
                      {service.tag}
                    </span>
                    <span
                      className={`status-badge absolute right-3 top-3 ${
                        service.active ? "status-delivered" : "status-cancelled"
                      }`}
                    >
                      {service.active ? "Active" : "Hidden"}
                    </span>
                  </div>

                  <div className="p-4">
                    <h2 className="font-display text-base font-bold text-foreground">
                      {service.title}
                    </h2>
                    <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                      {service.description}
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border bg-white p-2.5 text-[11px]">
                      <div>
                        <span className="text-muted-foreground">Capacity: </span>
                        <strong className="text-foreground">{service.capacityRange}</strong>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Pricing: </span>
                        <strong className="text-primary">{service.rateLabel}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 border-t bg-muted/20 px-4 py-2.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={!canEdit}
                    onClick={() => openEdit(service)}
                  >
                    <Pencil className="size-3.5" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={!canEdit}
                    className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                    onClick={() => setDeleteTarget(service)}
                  >
                    <Trash2 className="size-3.5" />
                    <span>Delete</span>
                  </Button>
                </div>
              </article>
            ))}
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
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingService ? `Edit Service` : "Add Transport Service"}
            </DialogTitle>
            <DialogDescription>
              Changes automatically update the live services list on your public website.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="form-label">Service Title</label>
              <Input
                required
                placeholder="Industrial Acid & Corrosive Transportation"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Category</label>
              <select
                className="field-select"
                value={form.categoryId}
                onChange={(e) => {
                  const chosen = categories.find((c) => c.id === e.target.value);
                  setForm({
                    ...form,
                    categoryId: e.target.value,
                    tag: chosen?.name ?? form.tag,
                  });
                }}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Display Icon</label>
              <select
                className="field-select"
                value={form.iconName}
                onChange={(e) => setForm({ ...form, iconName: e.target.value as ServiceIconName })}
              >
                <option value="FlaskConical">Chemical Flask</option>
                <option value="Droplets">Liquid Droplets</option>
                <option value="Building2">Direct B2B Facility</option>
                <option value="PackageCheck">Packaged Drums / IBC</option>
                <option value="Truck">Bulk Carrier Lorry</option>
              </select>
            </div>

            <div>
              <label className="form-label">Capacity Range</label>
              <Input
                placeholder="18,000 L – 24,000 L"
                value={form.capacityRange}
                onChange={(e) => setForm({ ...form, capacityRange: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Pricing Guidance</label>
              <Input
                placeholder="Fixed trip pricing by route"
                value={form.rateLabel}
                onChange={(e) => setForm({ ...form, rateLabel: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="form-label">Service Description</label>
              <textarea
                required
                rows={3}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="form-label">Key Service Highlights (one per line)</label>
              <textarea
                rows={3}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                placeholder="Sealed top manways and leak-proof discharge manifolds"
                value={form.pointsText}
                onChange={(e) => setForm({ ...form, pointsText: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="form-label">Service Photo (URL or Upload)</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  placeholder="/images/lorry-tata-tanker.jpg"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
                <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold hover:bg-muted">
                  <Upload className="size-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-4 sm:col-span-2">
              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                <span>Visible on Public Website</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                <span>Featured Offering</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingService ? "Save Changes" : "Create Service"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete service "${deleteTarget?.title ?? ""}"?`}
        description="This removes the service from the admin catalog and the public Our Services page."
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteService(deleteTarget.id);
          toast.success(`Deleted service "${deleteTarget.title}"`);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
