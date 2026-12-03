import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  CheckCircle2,
  FlaskConical,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Route as RouteIcon,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { useTransport } from "@/components/transport-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Operator Login | ChemLine Logistics" },
      {
        name: "description",
        content: "Sign in to manage chemical fleet trips, expenses, payments, and reports.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { user, company, login, logout } = useTransport();
  const navigate = useNavigate();
  const [email, setEmail] = useState("arjun@chemlinelogistics.in");
  const [password, setPassword] = useState("••••••••");
  const [role, setRole] = useState("Transport Owner");

  function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanEmail = email.trim();
    const derivedName = cleanEmail.toLowerCase().includes("arjun")
      ? company.directorName
      : cleanEmail.split("@")[0]?.replace(/[._-]/g, " ") || company.directorName;
    const formattedName = derivedName.replace(/\b\w/g, (c) => c.toUpperCase());

    login({
      name: formattedName,
      email: cleanEmail,
      role,
    });
    toast.success(`Signed in as ${formattedName}`, {
      description: "Welcome to the My Transport Manager operations portal.",
    });
    navigate({ to: "/dashboard" });
  }

  function handleDemoSignIn() {
    login({
      name: company.directorName,
      email: "arjun@chemlinelogistics.in",
      role: "Transport Owner",
    });
    toast.success(`Signed in as ${company.directorName}`);
    navigate({ to: "/dashboard" });
  }

  if (user) {
    return (
      <div className="page-enter mx-auto max-w-xl py-8">
        <article className="card-surface p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <div className="grid size-14 place-items-center rounded-2xl bg-primary text-lg font-extrabold text-white">
              {user.name
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-bold text-success">
                <CheckCircle2 className="size-3.5" />
                Signed in
              </span>
              <h1 className="mt-1 font-display text-xl font-bold text-foreground">{user.name}</h1>
              <p className="text-xs text-muted-foreground">
                {user.role} • {user.email}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              to="/dashboard"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary-dark"
            >
              <LayoutDashboard className="size-4" />
              <span>Go to Dashboard</span>
            </Link>
            <Link
              to="/trips"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border bg-card px-4 text-sm font-bold text-foreground hover:bg-muted"
            >
              <RouteIcon className="size-4 text-primary" />
              <span>Manage Trips</span>
            </Link>
          </div>

          <div className="mt-6 border-t pt-5">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                logout();
                toast.info("Signed out of operator session");
              }}
            >
              <LogOut className="size-4" />
              <span>Sign Out</span>
            </Button>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="page-enter mx-auto grid max-w-4xl gap-6 py-4 lg:grid-cols-[1fr_1.05fr]">
      <section className="hero-surface flex flex-col justify-between rounded-2xl p-6 text-white sm:p-8">
        <div>
          <div className="grid size-12 place-items-center rounded-2xl bg-white/15 text-white">
            <FlaskConical className="size-6" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold">
            {company.name} Operations Portal
          </h1>
          <p className="mt-2 text-sm leading-6 text-blue-100">
            Access your 3-lorry chemical transport dispatch board, trip billing, driver records,
            expense ledgers, and monthly profitability reports.
          </p>
        </div>

        <div className="mt-8 space-y-3 rounded-xl border border-white/15 bg-white/10 p-4 text-xs text-blue-100">
          <div className="flex items-center gap-2 font-bold text-white">
            <ShieldCheck className="size-4 text-blue-200" />
            <span>Quick Demo Access</span>
          </div>
          <p>
            Use the pre-filled operator credentials or click <strong>Quick Demo Sign-In</strong> to
            activate your operator session.
          </p>
        </div>
      </section>

      <section className="card-surface p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-foreground">Operator Login</h2>
        <p className="mt-1 text-xs text-muted-foreground">Sign in to {company.brandSubtitle}</p>

        <form onSubmit={handleSignIn} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="form-label">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="login-email"
                type="email"
                required
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="login-password"
                type="password"
                required
                className="pl-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-role" className="form-label">
              Portal Role
            </label>
            <select
              id="login-role"
              className="field-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option>Transport Owner</option>
              <option>Fleet Dispatcher</option>
              <option>Accounts Manager</option>
            </select>
          </div>

          <Button type="submit" className="w-full">
            <LogIn className="size-4" />
            <span>Sign In to Portal</span>
          </Button>
        </form>

        <div className="mt-4">
          <Button type="button" variant="outline" className="w-full" onClick={handleDemoSignIn}>
            Quick Demo Sign-In ({company.directorName})
          </Button>
        </div>
      </section>
    </div>
  );
}
