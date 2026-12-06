import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  FlaskConical,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";

import { useTransport } from "@/components/transport-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isAdminRole } from "@/lib/admin";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Admin Login | ChemLine Logistics" },
      {
        name: "description",
        content: "Secure administrator login for Chemical Fleet Manager.",
      },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const {
    ready,
    company,
    adminSession,
    requiresAdminSetup,
    registeredAdminEmail,
    setupSuperAdmin,
    loginAdmin,
    logoutAdmin,
  } = useTransport();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"login" | "setup">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [setupName, setSetupName] = useState("Super Admin");
  const [setupEmail, setSetupEmail] = useState("");
  const [setupPassword, setSetupPassword] = useState("");
  const [setupConfirm, setSetupConfirm] = useState("");
  const [showSetupPassword, setShowSetupPassword] = useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (registeredAdminEmail) {
      setEmail((prev) => prev || registeredAdminEmail);
      setSetupEmail((prev) => prev || registeredAdminEmail);
    }
    setMode(requiresAdminSetup ? "setup" : "login");
  }, [ready, requiresAdminSetup, registeredAdminEmail]);

  const isAuthenticatedAdmin = Boolean(adminSession && isAdminRole(adminSession.role));

  async function handleSetupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedEmail = setupEmail.trim().toLowerCase();
    if (!trimmedEmail || !setupPassword) {
      setError("Please enter your admin email and choose a new password.");
      return;
    }
    if (setupPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (setupPassword !== setupConfirm) {
      setError("Passwords do not match. Please re-enter carefully.");
      return;
    }

    setSubmitting(true);
    const res = await setupSuperAdmin({
      email: trimmedEmail,
      name: setupName.trim() || "Super Admin",
      password: setupPassword,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error ?? "Unable to create Super Admin account.");
      return;
    }

    toast.success("Super Admin account created", {
      description: `You can now sign in with ${trimmedEmail} and your new password.`,
    });
    setEmail(trimmedEmail);
    setPassword("");
    setSetupPassword("");
    setSetupConfirm("");
    setMode("login");
  }

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setSubmitting(true);
    const result = await loginAdmin(trimmedEmail, password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? "Invalid credentials.");
      return;
    }

    toast.success(`Welcome back, ${result.session?.name}`);
    navigate({ to: "/admin/dashboard", replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-100 px-4 py-10">
      <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-3xl border bg-white shadow-xl lg:grid-cols-[0.95fr_1.05fr]">
        <div className="hero-surface flex flex-col justify-between p-8 text-white">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-blue-200 hover:text-white"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Public Website</span>
            </Link>

            <div className="mt-8 flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-2xl bg-white/15">
                <FlaskConical className="size-6" />
              </div>
              <div>
                <h1 className="font-display text-xl font-extrabold">{company.name}</h1>
                <p className="text-xs text-blue-200">Admin Operations Console</p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-6 text-blue-100">
              Restricted portal for authorized chemical fleet administrators. Sign in with your
              registered administrator email and hashed password to access the dashboard.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-blue-100">
            <div className="flex items-center gap-2 font-bold text-white">
              <ShieldCheck className="size-4 text-blue-200" />
              <span>PBKDF2 Secured Authentication</span>
            </div>
            <p className="mt-1.5 leading-5">
              All admin passwords are salted and hashed server-side. Protected routes require an
              active authenticated Super Admin or staff session.
            </p>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          {isAuthenticatedAdmin && adminSession ? (
            <div className="flex h-full flex-col justify-center space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-bold text-success">
                  <ShieldCheck className="size-3.5" />
                  Authenticated Session Active
                </span>
                <h2 className="mt-3 font-display text-2xl font-bold text-foreground">
                  {adminSession.name}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {adminSession.role} • {adminSession.email}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <Button
                  className="w-full"
                  onClick={() => navigate({ to: "/admin/dashboard", replace: true })}
                >
                  <LayoutDashboard className="size-4" />
                  <span>Open Admin Dashboard</span>
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    logoutAdmin();
                    toast.info("Signed out of Admin Panel");
                  }}
                >
                  <LogOut className="size-4" />
                  <span>Sign Out</span>
                </Button>
              </div>
            </div>
          ) : mode === "setup" && requiresAdminSetup ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] font-bold text-primary">
                <KeyRound className="size-3.5" />
                Initial Super Admin Setup
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-foreground">
                Create Your Admin Password
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Set a dedicated admin password for{" "}
                <strong className="text-foreground">{registeredAdminEmail}</strong>. Do not use your
                Gmail password.
              </p>

              <form onSubmit={handleSetupSubmit} className="mt-5 space-y-3.5" noValidate>
                {error ? (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                  >
                    <AlertTriangle className="size-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : null}

                <div>
                  <label htmlFor="admin-setup-name" className="form-label">
                    Admin Name
                  </label>
                  <div className="relative">
                    <UserCheck className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="admin-setup-name"
                      required
                      className="pl-10"
                      value={setupName}
                      onChange={(e) => setSetupName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-setup-email" className="form-label">
                    Registered Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="admin-setup-email"
                      type="email"
                      required
                      className="pl-10"
                      value={setupEmail}
                      onChange={(e) => setSetupEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-setup-password" className="form-label">
                    New Super Admin Password (min 8 chars)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="admin-setup-password"
                      type={showSetupPassword ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Choose a strong admin password"
                      className="pl-10 pr-10"
                      value={setupPassword}
                      onChange={(e) => setSetupPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      aria-label={showSetupPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowSetupPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showSetupPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-setup-confirm" className="form-label">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="admin-setup-confirm"
                      type={showSetupPassword ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Re-enter your new admin password"
                      className="pl-10"
                      value={setupConfirm}
                      onChange={(e) => setSetupConfirm(e.target.value)}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                  <ShieldCheck className="size-4" />
                  <span>{submitting ? "Creating Account..." : "Create Super Admin Account"}</span>
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMode("login");
                  }}
                  className="block w-full text-center text-xs font-semibold text-primary hover:underline"
                >
                  Already created credentials via CLI? Switch to Sign In
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl font-bold text-foreground">Admin Login</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Sign in with your administrator credentials
              </p>

              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4" noValidate>
                {error ? (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                  >
                    <AlertTriangle className="size-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : null}

                <div>
                  <label htmlFor="admin-login-email" className="form-label">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="admin-login-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="Enter your admin email"
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-login-password" className="form-label">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="admin-login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className="pl-10 pr-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                  <LogIn className="size-4" />
                  <span>{submitting ? "Verifying..." : "Login to Admin Panel"}</span>
                </Button>

                {requiresAdminSetup ? (
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setMode("setup");
                    }}
                    className="block w-full text-center text-xs font-semibold text-primary hover:underline"
                  >
                    First time here? Create your Super Admin password
                  </button>
                ) : null}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
