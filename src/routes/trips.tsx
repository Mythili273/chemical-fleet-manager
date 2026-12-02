import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search, SlidersHorizontal } from "lucide-react";

import { useTripDialog } from "@/components/app-shell";
import { useTransport } from "@/components/transport-provider";
import { PageHeader } from "@/components/transport-ui";
import { TripTable } from "@/components/trip-table";
import { Input } from "@/components/ui/input";
import type { TripStatus } from "@/lib/transport";

export const Route = createFileRoute("/trips")({
  head: () => ({ meta: [
    { title: "Trips & History | My Transport Manager" },
    { name: "description", content: "Add chemical transport trips, assign lorries and manage delivery status, expenses and profit." },
    { property: "og:title", content: "Trips & History | My Transport Manager" },
    { property: "og:description", content: "A complete, searchable history of every chemical transport trip." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: TripsPage,
});

function TripsPage() {
  const { trips, lorries } = useTransport();
  const { openAddTrip, openTrip } = useTripDialog();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");

  const filteredTrips = useMemo(() => trips.filter((trip) => {
    const matchesStatus = status === "All" || trip.status === status;
    const haystack = `${trip.tripNumber} ${trip.pickupCompany} ${trip.deliveryCompany} ${trip.chemical}`.toLowerCase();
    return matchesStatus && haystack.includes(query.toLowerCase());
  }), [trips, query, status]);

  return <div className="page-enter">
    <PageHeader eyebrow="Trip operations" title="Trips & history" description="Create trips, assign lorries and keep every delivery, expense and payment in one place." action={<button onClick={openAddTrip} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary-dark"><Plus className="size-4" />Add new trip</button>} />
    <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{(["All", "Pending", "In Transit", "Delivered"] as const).map((item) => {
      const count = item === "All" ? trips.length : trips.filter((trip) => trip.status === item as TripStatus).length;
      return <button key={item} onClick={() => setStatus(item)} className={`rounded-xl border px-4 py-3 text-left transition-colors ${status === item ? "border-primary bg-secondary" : "bg-card hover:bg-muted"}`}><p className="text-xs font-medium text-muted-foreground">{item}</p><p className={`mt-1 font-display text-xl font-bold ${status === item ? "text-primary" : ""}`}>{count}</p></button>;
    })}</div>
    <section className="card-surface overflow-hidden">
      <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="relative flex-1 sm:max-w-sm"><Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-10" placeholder="Search trip, company or chemical…" aria-label="Search trips" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        <div className="flex items-center gap-2"><SlidersHorizontal className="size-4 text-muted-foreground" /><select aria-label="Filter by trip status" className="field-select sm:w-40" value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Pending</option><option>In Transit</option><option>Delivered</option></select></div>
      </div>
      <div className="flex items-center justify-between border-b bg-muted/20 px-5 py-3 text-xs text-muted-foreground"><span>Showing <strong className="text-foreground">{filteredTrips.length}</strong> of {trips.length} trips</span><span>Newest first</span></div>
      <TripTable trips={filteredTrips} lorries={lorries} onManage={openTrip} emptyTitle="No matching trips" />
    </section>
  </div>;
}
