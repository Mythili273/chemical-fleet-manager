import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Pencil, Phone, Truck, UserRound } from "lucide-react";

import { DriverFormDialog } from "@/components/driver-form-dialog";
import { useTransport } from "@/components/transport-provider";
import { PageHeader, StatCard, TripStatusBadge } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import { formatDate, formatMoney, tripProfit, type Lorry } from "@/lib/transport";

export const Route = createFileRoute("/fleet")({
  head: () => ({ meta: [
    { title: "Fleet & Drivers | My Transport Manager" },
    { name: "description", content: "Manage three chemical transport lorries, driver contacts, licences and current assignments." },
    { property: "og:title", content: "Fleet & Drivers | My Transport Manager" },
    { property: "og:description", content: "Keep lorry assignments and driver details organised." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: FleetPage,
});

function FleetPage() {
  const { lorries, trips } = useTransport();
  const [selectedLorry, setSelectedLorry] = useState<Lorry | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const active = trips.filter((trip) => trip.status === "In Transit").length;

  function editLorry(lorry: Lorry) {
    setSelectedLorry(lorry);
    setDialogOpen(true);
  }

  return <div className="page-enter">
    <PageHeader eyebrow="Your fleet" title="Fleet & drivers" description="See lorry availability, current assignments and driver information at a glance." />
    <section className="grid gap-4 sm:grid-cols-3"><StatCard label="Registered lorries" value="3" detail="Your complete working fleet" icon={<Truck className="size-5" />} /><StatCard label="Currently on trip" value={String(active)} detail={`${3 - active} lorries off the road`} icon={<CheckCircle2 className="size-5" />} /><StatCard label="Active drivers" value="3" detail="One assigned driver per lorry" icon={<UserRound className="size-5" />} /></section>
    <section className="mt-6 grid gap-5 xl:grid-cols-3">{lorries.map((lorry, index) => {
      const lorryTrips = trips.filter((trip) => trip.lorryId === lorry.id);
      const current = lorryTrips.find((trip) => trip.status === "In Transit");
      const next = lorryTrips.find((trip) => trip.status === "Pending");
      const completed = lorryTrips.filter((trip) => trip.status === "Delivered");
      const profit = lorryTrips.reduce((sum, trip) => sum + tripProfit(trip), 0);
      return <article key={lorry.id} className="card-surface overflow-hidden">
        <div className="flex items-start justify-between border-b bg-secondary/55 p-5"><div className="flex items-center gap-3"><div className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground"><Truck className="size-6" /></div><div><p className="text-[10px] font-bold uppercase tracking-wider text-primary">Lorry 0{index + 1}</p><h2 className="mt-0.5 font-display text-base font-bold">{lorry.registration}</h2></div></div><span className="status-badge status-delivered">{current ? "On trip" : next ? "Scheduled" : "Available"}</span></div>
        <div className="p-5"><p className="text-sm font-semibold">{lorry.model}</p><p className="mt-1 text-xs text-muted-foreground">{lorry.capacity}</p>
          <div className="mt-5 rounded-xl border p-4"><div className="flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Assigned driver</p><button onClick={() => editLorry(lorry)} className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"><Pencil className="size-3" />Edit</button></div><div className="mt-3 flex items-center gap-3"><div className="grid size-10 place-items-center rounded-full bg-secondary text-sm font-bold text-primary">{lorry.driver.name.split(" ").map((part) => part[0]).join("")}</div><div><p className="text-sm font-bold">{lorry.driver.name}</p><a href={`tel:${lorry.driver.phone.replace(/\s/g, "")}`} className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"><Phone className="size-3" />{lorry.driver.phone}</a></div></div><p className="mt-3 border-t pt-3 text-[11px] text-muted-foreground">Licence: <span className="font-medium text-foreground">{lorry.driver.license}</span></p></div>
          {current || next ? <div className="mt-4 rounded-xl bg-muted/60 p-4"><div className="flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{current ? "Current assignment" : "Next assignment"}</p><TripStatusBadge status={(current ?? next)!.status} /></div><p className="mt-3 text-sm font-bold">{(current ?? next)!.deliveryCompany}</p><p className="mt-1 text-xs text-muted-foreground">{(current ?? next)!.chemical} • {formatDate((current ?? next)!.date)}</p></div> : <div className="mt-4 rounded-xl bg-success-soft p-4 text-center text-xs font-semibold text-success">Ready for the next trip assignment</div>}
          <div className="mt-5 grid grid-cols-3 divide-x text-center"><div><p className="font-display text-lg font-bold">{lorryTrips.length}</p><p className="mt-1 text-[10px] text-muted-foreground">Total trips</p></div><div><p className="font-display text-lg font-bold">{completed.length}</p><p className="mt-1 text-[10px] text-muted-foreground">Delivered</p></div><div><p className="font-display text-lg font-bold text-success">{formatMoney(profit, true)}</p><p className="mt-1 text-[10px] text-muted-foreground">Trip profit</p></div></div>
          <Button variant="outline" className="mt-5 w-full" onClick={() => editLorry(lorry)}><Pencil />Edit driver details</Button>
        </div>
      </article>;
    })}</section>
    <DriverFormDialog lorry={selectedLorry} open={dialogOpen} onOpenChange={setDialogOpen} />
  </div>;
}
