import { useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FolderKanban, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AdminReadOnlyBanner, ConfirmDeleteDialog } from "@/components/admin/admin-ui";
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
import type { ServiceCategory } from "@/lib/transport";

export const Route = createFileRoute("/admin/categories")({
  component: AdminCategoriesPage,
});

const emptyCategoryForm = {
  name: "",
  slug: "",
  description: "",
  handlingStandard: "",
  active: true,
};

function AdminCategoriesPage() {
  const { categories, services, adminPermissions, addCategory, updateCategory, deleteCategory } =
    useTransport();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [sortBy, setSortBy] = useState<"name-asc" | "services-desc">("name-asc");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<ServiceCategory | null>(null);
  const [form, setForm] = useState(emptyCategoryForm);
  const [deleteTarget, setDeleteTarget] = useState<ServiceCategory | null>(null);

  const canEdit = adminPermissions.canManageCatalog;

  const filtered = useMemo(() => {
    const matching = categories.filter((c) => {
      const mStatus = statusFilter === "All" || (statusFilter === "Active" ? c.active : !c.active);
      return (
        mStatus &&
        `${c.name} ${c.description} ${c.handlingStandard}`
          .toLowerCase()
          .includes(query.toLowerCase())
      );
    });
    return [...matching].sort((a, b) => {
      if (sortBy === "services-desc") {
        const countA = services.filter((s) => s.categoryId === a.id).length;
        const countB = services.filter((s) => s.categoryId === b.id).length;
        return countB - countA;
      }
      return a.name.localeCompare(b.name);
    });
  }, [categories, services, query, statusFilter, sortBy]);

  function openAdd() {
    setEditingCat(null);
    setForm(emptyCategoryForm);
    setFormOpen(true);
  }

  function openEdit(cat: ServiceCategory) {
    setEditingCat(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      handlingStandard: cat.handlingStandard,
      active: cat.active,
    });
    setFormOpen(true);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error("Category name is required.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug:
        form.slug.trim() ||
        form.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      description: form.description.trim(),
      handlingStandard: form.handlingStandard.trim() || "Standard Chemical Handling",
      active: form.active,
    };

    const result = editingCat ? updateCategory(editingCat.id, payload) : addCategory(payload);
    if (!result.ok) {
      toast.error(result.error ?? "Unable to save category.");
      return;
    }

    toast.success(
      editingCat ? `Updated category "${payload.name}"` : `Added category "${payload.name}"`,
    );
    setFormOpen(false);
  }

  return (
    <div className="page-enter space-y-5">
      <PageHeader
        eyebrow="Cargo Classification"
        title="Chemical & Service Categories"
        description="Organize your bulk chemical freight, tanker grades, and packaged carrier categories."
        action={
          canEdit ? (
            <Button onClick={openAdd}>
              <Plus className="size-4" />
              <span>Add Category</span>
            </Button>
          ) : undefined
        }
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="Categories" /> : null}

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search categories or handling standards…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter categories by status"
              className="field-select sm:w-36"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "All" | "Active" | "Inactive")}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <select
              aria-label="Sort categories"
              className="field-select sm:w-44"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "name-asc" | "services-desc")}
            >
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="services-desc">Sort: Most Services</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="size-5" />}
            title="No categories found"
            description="Create a chemical transport category to group your service offerings."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Handling Standard</th>
                  <th className="px-4 py-3.5">Description</th>
                  <th className="px-4 py-3.5 text-center">Services</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((cat) => {
                  const linkedCount = services.filter((s) => s.categoryId === cat.id).length;
                  return (
                    <tr key={cat.id} className="hover:bg-muted/25">
                      <td className="px-5 py-4">
                        <p className="font-bold text-foreground">{cat.name}</p>
                        <p className="text-[11px] text-muted-foreground">/{cat.slug}</p>
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold text-primary">
                        {cat.handlingStandard}
                      </td>
                      <td className="max-w-[280px] truncate px-4 py-4 text-xs text-muted-foreground">
                        {cat.description || "—"}
                      </td>
                      <td className="px-4 py-4 text-center text-xs font-bold">{linkedCount}</td>
                      <td className="px-4 py-4">
                        <span
                          className={`status-badge ${
                            cat.active ? "status-delivered" : "status-cancelled"
                          }`}
                        >
                          {cat.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            onClick={() => openEdit(cat)}
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                            onClick={() => setDeleteTarget(cat)}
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
      </section>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="rounded-2xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingCat ? `Edit "${editingCat.name}"` : "Add Category"}
            </DialogTitle>
            <DialogDescription>
              Define chemical cargo categories and safety handling standards.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="form-label">Category Name</label>
              <Input
                required
                placeholder="Bulk Liquid Tankers"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="form-label">Slug</label>
                <Input
                  placeholder="bulk-liquid-tankers"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Handling Standard</label>
                <Input
                  placeholder="PESO & Hazmat Class 8"
                  value={form.handlingStandard}
                  onChange={(e) => setForm({ ...form, handlingStandard: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="form-label">Description</label>
              <textarea
                rows={3}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              <span>Category Active</span>
            </label>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingCat ? "Save Changes" : "Create Category"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete category "${deleteTarget?.name ?? ""}"?`}
        description="This removes the category from your catalog configuration."
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteCategory(deleteTarget.id);
          toast.success(`Deleted category "${deleteTarget.name}"`);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
