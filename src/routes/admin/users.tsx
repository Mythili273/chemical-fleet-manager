import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Pencil, Plus, Search, ShieldCheck, Trash2, UserCog, X } from "lucide-react";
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
import { ROLE_PERMISSIONS, type AdminRole, type AdminUser } from "@/lib/admin";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsersPage,
});

const PAGE_SIZE = 6;

const emptyUserForm = {
  name: "",
  email: "",
  password: "",
  role: "Dispatcher" as AdminRole,
  active: true,
};

function AdminUsersPage() {
  const {
    adminUsers,
    adminSession,
    adminPermissions,
    addAdminUser,
    updateAdminUser,
    deleteAdminUser,
  } = useTransport();

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState(emptyUserForm);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  const canEdit = adminPermissions.canManageUsers;

  const filtered = useMemo(() => {
    return adminUsers.filter((u) => {
      const matchesRole = roleFilter === "All" || u.role === roleFilter;
      const haystack = `${u.name} ${u.email} ${u.role}`.toLowerCase();
      return matchesRole && haystack.includes(query.toLowerCase());
    });
  }, [adminUsers, query, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, roleFilter]);

  function openAdd() {
    setEditingUser(null);
    setForm(emptyUserForm);
    setFormOpen(true);
  }

  function openEdit(u: AdminUser) {
    setEditingUser(u);
    setForm({
      name: u.name,
      email: u.email,
      password: "",
      role: u.role,
      active: u.active,
    });
    setFormOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingUser && form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (editingUser) {
      const result = await updateAdminUser(editingUser.id, {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        active: form.active,
        ...(form.password.trim() ? { password: form.password.trim() } : {}),
      });
      if (!result.ok) {
        toast.error(result.error ?? "Failed to update user");
        return;
      }
      toast.success(`User ${form.name} updated`);
    } else {
      const result = await addAdminUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        active: form.active,
      });
      if (!result.ok) {
        toast.error(result.error ?? "Failed to create user");
        return;
      }
      toast.success(`User ${form.name} created`);
    }
    setFormOpen(false);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const result = deleteAdminUser(deleteTarget.id);
    if (!result.ok) {
      toast.error("Cannot delete user", { description: result.reason });
    } else {
      toast.success(`User ${deleteTarget.name} removed`);
    }
    setDeleteTarget(null);
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Access Control"
        title="Users, Roles &amp; Permissions"
        description="Manage admin panel accounts, assign role-based permissions, and control active operator access."
        action={
          canEdit ? (
            <Button onClick={openAdd}>
              <Plus className="size-4" />
              <span>Add Admin User</span>
            </Button>
          ) : undefined
        }
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="User & Role Management" /> : null}

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search user name or email…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            aria-label="Filter users by role"
            className="field-select sm:w-44"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="All">All Roles</option>
            <option value="Super Admin">Super Admin</option>
            <option value="Fleet Manager">Fleet Manager</option>
            <option value="Dispatcher">Dispatcher</option>
            <option value="Viewer">Viewer</option>
          </select>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            icon={<UserCog className="size-5" />}
            title="No matching users"
            description="Adjust your search or add a new admin panel user."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Last Login</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paged.map((u) => {
                  const isCurrent = adminSession?.userId === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-muted/25">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-foreground">{u.name}</p>
                          {isCurrent ? (
                            <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-bold text-primary">
                              You
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">{u.email}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-bold text-primary">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`status-badge ${u.active ? "status-delivered" : "status-cancelled"}`}
                        >
                          {u.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-muted-foreground">{u.lastLogin}</td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit}
                            onClick={() => openEdit(u)}
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!canEdit || isCurrent}
                            className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                            onClick={() => setDeleteTarget(u)}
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

      {/* Role Permissions Matrix */}
      <section className="card-surface overflow-hidden">
        <div className="flex items-center gap-2.5 border-b px-5 py-4">
          <ShieldCheck className="size-5 text-primary" />
          <div>
            <h2 className="font-display text-base font-bold">Role-Based Access Permissions</h2>
            <p className="text-xs text-muted-foreground">
              Enforced across all Admin Panel modules and actions
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b bg-muted/40 font-bold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Role</th>
                <th className="px-3 py-3 text-center">Vehicles</th>
                <th className="px-3 py-3 text-center">Drivers</th>
                <th className="px-3 py-3 text-center">Shipments</th>
                <th className="px-3 py-3 text-center">Maintenance</th>
                <th className="px-3 py-3 text-center">Documents</th>
                <th className="px-3 py-3 text-center">Users</th>
                <th className="px-5 py-3 text-center">Reports</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(Object.keys(ROLE_PERMISSIONS) as AdminRole[]).map((role) => {
                const perms = ROLE_PERMISSIONS[role];
                const cells = [
                  perms.canManageVehicles,
                  perms.canManageDrivers,
                  perms.canManageShipments,
                  perms.canManageMaintenance,
                  perms.canManageDocuments,
                  perms.canManageUsers,
                  perms.canViewReports,
                ];
                return (
                  <tr key={role}>
                    <td className="px-5 py-3.5 font-bold text-foreground">{role}</td>
                    {cells.map((allowed, idx) => (
                      <td key={idx} className="px-3 py-3.5 text-center">
                        {allowed ? (
                          <Check className="mx-auto size-4 text-success" />
                        ) : (
                          <X className="mx-auto size-4 text-slate-300" />
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingUser ? `Edit ${editingUser.name}` : "Add Admin User"}
            </DialogTitle>
            <DialogDescription>
              Configure operator credentials, role permissions, and active status.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div>
              <label htmlFor="usr-name" className="form-label">
                Full Name *
              </label>
              <Input
                id="usr-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="usr-email" className="form-label">
                Work Email *
              </label>
              <Input
                id="usr-email"
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="usr-pass" className="form-label">
                {editingUser ? "New Password (leave blank to keep current)" : "Password *"}
              </label>
              <Input
                id="usr-pass"
                type="password"
                required={!editingUser}
                minLength={editingUser ? undefined : 6}
                placeholder={editingUser ? "••••••••" : "Minimum 6 characters"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="usr-role" className="form-label">
                  Role *
                </label>
                <select
                  id="usr-role"
                  className="field-select"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as AdminRole })}
                >
                  <option value="Super Admin">Super Admin</option>
                  <option value="Fleet Manager">Fleet Manager</option>
                  <option value="Dispatcher">Dispatcher</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>
              <div>
                <label htmlFor="usr-active" className="form-label">
                  Account Status
                </label>
                <select
                  id="usr-active"
                  className="field-select"
                  value={form.active ? "active" : "inactive"}
                  onChange={(e) => setForm({ ...form, active: e.target.value === "active" })}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingUser ? "Save Changes" : "Create User"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete user ${deleteTarget?.name ?? ""}?`}
        description="This permanently revokes their Admin Panel login and role permissions."
        onConfirm={confirmDelete}
      />
    </div>
  );
}
