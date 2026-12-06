import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, KeyRound, LogOut, Save, ShieldCheck, UserCheck } from "lucide-react";
import { toast } from "sonner";

import { useTransport } from "@/components/transport-provider";
import { PageHeader } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const { adminSession, adminPermissions, updateOwnProfile, changeOwnPassword, logoutAdmin } =
    useTransport();
  const navigate = useNavigate();

  const [name, setName] = useState(adminSession?.name ?? "");
  const [email, setEmail] = useState(adminSession?.email ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (adminSession) {
      setName(adminSession.name);
      setEmail(adminSession.email);
    }
  }, [adminSession]);

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email address are required.");
      return;
    }
    setSavingProfile(true);
    const res = await updateOwnProfile({ name: name.trim(), email: email.trim() });
    setSavingProfile(false);
    if (!res.ok) {
      toast.error(res.error ?? "Unable to update profile.");
      return;
    }
    toast.success("Admin profile updated");
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error("Please fill in your current and new password.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }
    setSavingPassword(true);
    const res = await changeOwnPassword(currentPassword, newPassword);
    setSavingPassword(false);
    if (!res.ok) {
      toast.error(res.error ?? "Unable to change password.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    toast.success("Password updated successfully");
  }

  function handleLogout() {
    logoutAdmin();
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/admin/login");
    }
    toast.info("Signed out of Admin Panel");
    navigate({ to: "/admin/login", replace: true });
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Account & Security"
        title="Admin Settings"
        description="Manage your signed-in administrator profile, update your password securely, and review active permissions."
        action={
          <Button variant="destructive" onClick={handleLogout}>
            <LogOut className="size-4" />
            <span>Sign Out</span>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Form */}
        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
              <UserCheck className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold">Admin Profile</h2>
              <p className="text-xs text-muted-foreground">
                Role: <strong>{adminSession?.role}</strong>
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="settings-name" className="form-label">
                Full Name
              </label>
              <Input
                id="settings-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="settings-email" className="form-label">
                Email Address
              </label>
              <Input
                id="settings-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <Button type="submit" disabled={savingProfile}>
              <Save className="size-4" />
              <span>{savingProfile ? "Saving..." : "Update Profile"}</span>
            </Button>
          </form>
        </section>

        {/* Change Password Form */}
        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
              <KeyRound className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold">Change Password</h2>
              <p className="text-xs text-muted-foreground">
                Passwords are stored using SHA-256 cryptographic hashing
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="settings-current-password" className="form-label">
                Current Password
              </label>
              <div className="relative">
                <Input
                  id="settings-current-password"
                  type={showCurrent ? "text" : "password"}
                  required
                  className="pr-10"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showCurrent ? "Hide current password" : "Show current password"}
                  onClick={() => setShowCurrent((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showCurrent ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="settings-new-password" className="form-label">
                New Password (min 8 characters)
              </label>
              <div className="relative">
                <Input
                  id="settings-new-password"
                  type={showNew ? "text" : "password"}
                  required
                  minLength={8}
                  className="pr-10"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showNew ? "Hide new password" : "Show new password"}
                  onClick={() => setShowNew((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="settings-confirm-password" className="form-label">
                Confirm New Password
              </label>
              <Input
                id="settings-confirm-password"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <Button type="submit" disabled={savingPassword}>
              <KeyRound className="size-4" />
              <span>{savingPassword ? "Updating..." : "Change Password"}</span>
            </Button>
          </form>
        </section>
      </div>

      {/* Permissions Summary */}
      <section className="card-surface p-5 sm:p-6">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-foreground">
          <ShieldCheck className="size-4 text-primary" />
          <span>Active Role Permissions ({adminSession?.role})</span>
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(adminPermissions).map(([permKey, allowed]) => (
            <div
              key={permKey}
              className="flex items-center justify-between rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs"
            >
              <span className="font-semibold text-foreground">
                {permKey
                  .replace(/^can/, "")
                  .replace(/([A-Z])/g, " $1")
                  .trim()}
              </span>
              <span className={`font-bold ${allowed ? "text-success" : "text-muted-foreground"}`}>
                {allowed ? "Allowed" : "Read Only"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
