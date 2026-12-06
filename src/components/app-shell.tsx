import { createContext, useContext, useEffect, useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CircleDollarSign,
  FlaskConical,
  LayoutDashboard,
  Mail,
  MapPin,
  Menu,
  Phone,
  Plus,
  ReceiptIndianRupee,
  Route as RouteIcon,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

import { useTransport } from "@/components/transport-provider";
import { FloatingContactButtons } from "@/components/floating-contact-buttons";
import { TripFormDialog } from "@/components/trip-form-dialog";
import { cn } from "@/lib/utils";
import type { Trip } from "@/lib/transport";

export const websiteNavigation = [
  { title: "Home", url: "/" },
  { title: "About Us", url: "/about" },
  { title: "Our Services", url: "/services" },
  { title: "Our Fleet", url: "/fleet" },
  { title: "How It Works", url: "/how-it-works" },
  { title: "Trip Enquiry", url: "/trip-enquiry" },
  { title: "Contact Us", url: "/contact" },
] as const;

export const operationsNavigation = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Trips", url: "/trips", icon: RouteIcon },
  { title: "Drivers", url: "/drivers", icon: Users },
  { title: "Company", url: "/company", icon: Building2 },
  { title: "Expenses", url: "/expenses", icon: ReceiptIndianRupee },
  { title: "Payments", url: "/payments", icon: CircleDollarSign },
  { title: "Reports", url: "/reports", icon: BarChart3 },
] as const;

const INTERNAL_ROUTES = new Set([
  "/dashboard",
  "/trips",
  "/drivers",
  "/company",
  "/expenses",
  "/payments",
  "/reports",
  "/login",
]);

export interface AppShellContext {
  openAddTrip: () => void;
  openTrip: (trip: Trip) => void;
}

const TripDialogContext = createContext<AppShellContext | null>(null);

export function useTripDialog() {
  const context = useContext(TripDialogContext);
  if (!context) throw new Error("useTripDialog must be used within AppShell");
  return context;
}

export function AppShell() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { company } = useTransport();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  const isInternalRoute = INTERNAL_ROUTES.has(pathname);
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (isAdminRoute) {
    return <Outlet />;
  }

  function openAddTrip() {
    setSelectedTrip(null);
    setDialogOpen(true);
  }

  function openTrip(trip: Trip) {
    setSelectedTrip(trip);
    setDialogOpen(true);
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      {/* Corporate Top Info Strip */}
      <div className="no-print border-b border-white/10 bg-[#0B1D3A] text-[11px] text-slate-300 sm:text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <ShieldCheck className="size-3.5 shrink-0 text-blue-400" />
            <span className="break-words">
              PESO &amp; Hazmat Certified • Permit:{" "}
              <strong className="text-white">{company.hazmatPermit}</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:ml-auto sm:justify-end sm:gap-5">
            <a
              href={`tel:${company.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-white"
            >
              <Phone className="size-3.5 shrink-0 text-blue-400" />
              <span>{company.phone}</span>
            </a>
            <a
              href={`mailto:${company.email}`}
              className="flex min-w-0 items-center gap-1.5 transition-colors hover:text-white"
            >
              <Mail className="size-3.5 shrink-0 text-blue-400" />
              <span className="break-all sm:break-normal">{company.email}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Full-Width Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b bg-white/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="group flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl bg-primary text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <FlaskConical className="size-5" strokeWidth={2.2} />
            </div>
            <div>
              <p className="font-display text-base font-extrabold leading-tight tracking-tight text-foreground sm:text-lg">
                {company.name}
              </p>
              <p className="text-[11px] font-semibold tracking-wide text-primary">
                Industrial Chemical Logistics
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav
            className="hidden items-center gap-0.5 lg:flex xl:gap-1.5"
            aria-label="Primary navigation"
          >
            {websiteNavigation.map((item) => {
              const active = pathname === item.url;
              return (
                <Link
                  key={item.url}
                  to={item.url}
                  className={cn(
                    "whitespace-nowrap rounded-xl px-2 py-2 text-xs font-semibold transition-colors xl:px-3 xl:text-sm",
                    active
                      ? "bg-secondary text-primary"
                      : "text-slate-600 hover:bg-slate-100 hover:text-foreground",
                  )}
                >
                  {item.title}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right CTA + Mobile Menu Button */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/trip-enquiry"
              className="hidden h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-dark sm:inline-flex"
            >
              <span>Request Quote</span>
              <ArrowRight className="size-4" />
            </Link>

            <button
              type="button"
              className="grid size-10 place-items-center rounded-xl border bg-white text-foreground transition-colors hover:bg-slate-100 lg:hidden"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Slide-Down Menu */}
        {mobileOpen ? (
          <div className="border-t bg-white px-4 py-4 shadow-lg lg:hidden">
            <nav className="mx-auto max-w-7xl space-y-1" aria-label="Mobile website navigation">
              {websiteNavigation.map((item) => {
                const active = pathname === item.url;
                return (
                  <Link
                    key={`mobile-${item.url}`}
                    to={item.url}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                      active ? "bg-secondary text-primary" : "text-slate-700 hover:bg-slate-100",
                    )}
                  >
                    <span>{item.title}</span>
                    <ArrowRight className="size-4 opacity-60" />
                  </Link>
                );
              })}
              <div className="pt-3">
                <Link
                  to="/trip-enquiry"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-white"
                >
                  <span>Submit Trip Enquiry</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      {/* Contextual Operations Bar — shown ONLY on internal management routes */}
      {isInternalRoute ? (
        <div className="no-print border-b bg-slate-100/85">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <nav
              className="flex flex-wrap items-center gap-1.5"
              aria-label="Operations management navigation"
            >
              {operationsNavigation.map((item) => {
                const active = pathname === item.url;
                return (
                  <Link
                    key={item.url}
                    to={item.url}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                      active
                        ? "bg-primary text-white shadow-xs"
                        : "bg-white text-slate-600 hover:bg-secondary hover:text-primary",
                    )}
                  >
                    <item.icon className="size-3.5" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={openAddTrip}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0B1D3A] px-3 text-xs font-bold text-white transition-colors hover:bg-primary"
            >
              <Plus className="size-3.5" />
              <span>Add Trip</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Main Page Canvas */}
      <main className="flex-1">
        <TripDialogContext.Provider value={{ openAddTrip, openTrip }}>
          {isInternalRoute ? (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
              <Outlet />
            </div>
          ) : (
            <Outlet />
          )}
        </TripDialogContext.Provider>
      </main>

      {/* Corporate Dark Navy Footer */}
      <footer className="bg-[#0B1D3A] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pb-14">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Company Info */}
            <div>
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-primary text-white">
                  <FlaskConical className="size-5" />
                </div>
                <div>
                  <p className="font-display text-base font-extrabold text-white">{company.name}</p>
                  <p className="text-[11px] font-semibold text-blue-300">{company.brandSubtitle}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-400">
                {company.tagline}. Operating a dedicated 3-lorry hazmat-certified fleet for safe,
                on-time company-to-company chemical deliveries since {company.establishedYear}.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-blue-200">
                <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1">
                  GSTIN: {company.gstin}
                </span>
                <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1">
                  PESO: {company.hazmatPermit}
                </span>
              </div>
            </div>

            {/* Public Website Links */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white">
                Company Website
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {websiteNavigation.map((item) => (
                  <li key={`footer-${item.url}`}>
                    <Link
                      to={item.url}
                      className="text-slate-400 transition-colors hover:text-white"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/categories"
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    Transport Categories
                  </Link>
                </li>
                <li>
                  <Link
                    to="/shipments"
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    Shipment Tracking
                  </Link>
                </li>
              </ul>
            </div>

            {/* Operations & Management Links */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white">
                Fleet &amp; Operations
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    to="/dashboard"
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    Operations Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/trips" className="text-slate-400 transition-colors hover:text-white">
                    Trip Management
                  </Link>
                </li>
                <li>
                  <Link to="/drivers" className="text-slate-400 transition-colors hover:text-white">
                    Driver Details
                  </Link>
                </li>
                <li>
                  <Link
                    to="/expenses"
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    Expense Management
                  </Link>
                </li>
                <li>
                  <Link
                    to="/payments"
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    Payments &amp; Billing
                  </Link>
                </li>
                <li>
                  <Link to="/reports" className="text-slate-400 transition-colors hover:text-white">
                    Monthly Reports
                  </Link>
                </li>
                <li>
                  <Link to="/company" className="text-slate-400 transition-colors hover:text-white">
                    Company Profile
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin/login"
                    className="font-semibold text-blue-300 transition-colors hover:text-white"
                  >
                    Admin Panel
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Details */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white">
                Contact Information
              </p>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-blue-400" />
                  <span>
                    {company.address}, {company.city}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="size-4 shrink-0 text-blue-400" />
                  <a
                    href={`tel:${company.phone.replace(/\s/g, "")}`}
                    className="transition-colors hover:text-white"
                  >
                    {company.phone}
                  </a>
                </li>
                <li className="flex min-w-0 items-center gap-2.5">
                  <Mail className="size-4 shrink-0 text-blue-400" />
                  <a
                    href={`mailto:${company.email}`}
                    className="break-all transition-colors hover:text-white"
                  >
                    {company.email}
                  </a>
                </li>
                <li className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
                  <p className="font-bold text-blue-300">24/7 Emergency Hazmat Desk</p>
                  <p className="mt-1 font-semibold text-white">{company.emergencyPhone}</p>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {company.name} ({company.brandSubtitle}). All rights
              reserved.
            </p>
            <p>{company.workingHours}</p>
          </div>
        </div>
      </footer>

      <FloatingContactButtons />
      <TripFormDialog open={dialogOpen} onOpenChange={setDialogOpen} trip={selectedTrip} />
    </div>
  );
}
