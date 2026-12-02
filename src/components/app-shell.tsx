import { createContext, useContext, useEffect, useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { BarChart3, ChevronRight, CircleDollarSign, LayoutDashboard, Menu, Plus, Route as RouteIcon, Truck, X } from "lucide-react";

import { TripFormDialog } from "@/components/trip-form-dialog";
import { cn } from "@/lib/utils";
import type { Trip } from "@/lib/transport";

const navigation = [
  { title: "Overview", url: "/", icon: LayoutDashboard },
  { title: "Trips", url: "/trips", icon: RouteIcon },
  { title: "Fleet & Drivers", url: "/fleet", icon: Truck },
  { title: "Payments", url: "/payments", icon: CircleDollarSign },
  { title: "Reports", url: "/reports", icon: BarChart3 },
] as const;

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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const activePage = navigation.find((item) => item.url === pathname)?.title ?? "Overview";

  useEffect(() => setMobileOpen(false), [pathname]);

  function openAddTrip() {
    setSelectedTrip(null);
    setDialogOpen(true);
  }

  function openTrip(trip: Trip) {
    setSelectedTrip(trip);
    setDialogOpen(true);
  }

  const navContent = (
    <>
      <div className="flex h-20 items-center gap-3 border-b border-sidebar-border px-5">
        <div className="grid size-10 place-items-center rounded-xl bg-highlight text-highlight-foreground shadow-sm"><Truck className="size-5" strokeWidth={2.2} /></div>
        <div><p className="font-display text-[15px] font-extrabold leading-tight tracking-tight text-sidebar-foreground">My Transport</p><p className="text-xs font-medium text-sidebar-muted">Manager</p></div>
      </div>
      <div className="flex-1 px-3 py-6">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-sidebar-muted">Workspace</p>
        <nav className="space-y-1.5" aria-label="Main navigation">
          {navigation.map((item) => {
            const active = pathname === item.url;
            return <Link key={item.url} to={item.url} className={cn("group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-sidebar-muted transition-all hover:bg-sidebar-accent hover:text-highlight", active && "bg-highlight text-highlight-foreground hover:bg-highlight hover:text-highlight-foreground")}><item.icon className={cn("size-[18px]", active ? "text-highlight-foreground" : "text-sidebar-muted group-hover:text-highlight")} /><span>{item.title}</span>{active ? <ChevronRight className="ml-auto size-4" /> : null}</Link>;
          })}
        </nav>
      </div>
      <div className="p-4">
        <div className="mb-4 rounded-xl border border-sidebar-border bg-sidebar-accent/70 p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-sidebar-foreground"><span className="size-2 rounded-full bg-highlight" />Local workspace</div>
          <p className="mt-1.5 text-[11px] leading-4 text-sidebar-muted">Your changes are saved on this device.</p>
        </div>
        <div className="flex items-center gap-3 px-1">
          <div className="grid size-9 place-items-center rounded-full bg-highlight text-xs font-bold text-highlight-foreground">AK</div>
          <div className="min-w-0"><p className="truncate text-sm font-bold text-sidebar-foreground">Arjun Kumar</p><p className="truncate text-[11px] text-sidebar-muted">Transport owner</p></div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">{navContent}</aside>
      {mobileOpen ? <div className="fixed inset-0 z-40 lg:hidden"><button aria-label="Close navigation" className="absolute inset-0 cursor-default bg-foreground/35 backdrop-blur-sm" onClick={() => setMobileOpen(false)} /><aside className="relative flex h-full w-[280px] flex-col bg-sidebar shadow-2xl"><button className="absolute right-3 top-6 z-10 grid size-8 place-items-center rounded-lg text-sidebar-muted hover:bg-sidebar-accent" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X className="size-5" /></button>{navContent}</aside></div> : null}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b bg-card/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button className="grid size-10 place-items-center rounded-xl border bg-card text-foreground lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu className="size-5" /></button>
            <div><p className="hidden text-[11px] font-medium text-muted-foreground sm:block">My Transport Manager <span className="mx-1.5">/</span></p><p className="font-display text-sm font-bold sm:-mt-0.5">{activePage}</p></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border bg-muted/50 px-3 py-1.5 text-xs font-medium text-muted-foreground md:flex"><span className="size-1.5 rounded-full bg-primary" />3 lorries registered</div>
            <button onClick={openAddTrip} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-3.5 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary-dark sm:px-4"><Plus className="size-4" /><span className="hidden sm:inline">Add new trip</span><span className="sm:hidden">Add trip</span></button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8"><TripDialogContext.Provider value={{ openAddTrip, openTrip }}><Outlet /></TripDialogContext.Provider></main>
      </div>
      <TripFormDialog open={dialogOpen} onOpenChange={setDialogOpen} trip={selectedTrip} />
    </div>
  );
}
