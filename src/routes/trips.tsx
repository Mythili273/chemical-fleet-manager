import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search, SlidersHorizontal } from "lucide-react";

import { useTripDialog } from "@/components/app-shell";
import { useTransport } from "@/components/transport-provider";
import { PageHeader, TripStatusBar } from "@/components/transport-ui";
import { TripTable } from "@/components/trip-table";
import { Input } from "@/components/ui/input";
import type { TripStatus } from "@/lib/transport";

export const Route = createFileRoute("/trips")({
  head: () => ({
    meta: [
      { title: "Trip Management | My Transport Manager" },
      {
        name: "description",
        content:
          "Add chemical transport trips, assign lorries, track pickup and delivery details, fixed trip amounts, and delivery statuses.",
      },
    ],
  }),
  component: TripsPage,
});

function TripsPage() {
  const { trips, lorries } = useTransport();
  const { openAddTrip, openTrip } = useTripDialog();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"All" | TripStatus>("All");

  const filteredTrips = useMemo(
    () =>
      trips.filter((trip) => {
        const matchesStatus = status === "All" || trip.status === status;
        const haystack =
          `${trip.tripNumber} ${trip.pickupCompany} ${trip.pickupLocation ?? ""} ${trip.deliveryCompany} ${trip.deliveryLocation ?? ""} ${trip.chemical}`.toLowerCase();
        return matchesStatus && haystack.includes(query.toLowerCase());
      }),
    [trips, query, status],
  );

  return (
    <div className="page-enter space-y-5">
      <PageHeader
        eyebrow="Trip Management"
        title="Trips &amp; Dispatch Register"
        description="Add trips, assign lorries, record pickup &amp; delivery details, chemical cargo and fixed trip amounts."
        action={
          <button
            type="button"
            onClick={openAddTrip}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary-dark"
          >
            <Plus className="size-4" />
            <span>Add New Trip</span>
          </button>
        }
      />

      {/* Interactive Status Bar */}
      <TripStatusBar trips={trips} activeStatus={status} onSelectStatus={setStatus} />

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search trip #, company, location or chemical…"
              aria-label="Search trips"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-muted-foreground" />
            <select
              aria-label="Filter by trip status"
              className="field-select sm:w-44"
              value={status}
              onChange={(event) => setStatus(event.target.value as "All" | TripStatus)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between border-b bg-muted/20 px-5 py-3 text-xs text-muted-foreground">
          <span>
            Showing <strong className="text-foreground">{filteredTrips.length}</strong> of{" "}
            {trips.length} trips
          </span>
          <span>Click any status indicator above to filter</span>
        </div>

        <TripTable
          trips={filteredTrips}
          lorries={lorries}
          onManage={openTrip}
          emptyTitle="No matching trips"
        />
      </section>
    </div>
  );
}
