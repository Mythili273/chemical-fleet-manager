import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock3, Package, Search, ShieldCheck, Truck } from "lucide-react";

import { useTransport } from "@/components/transport-provider";
import { TripStatusBadge } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate, getLorry, getLorryAvailability } from "@/lib/transport";

export const Route = createFileRoute("/shipments")({
  head: () => ({
    meta: [
      { title: "Shipment Information & Tracking | ChemLine Logistics" },
      {
        name: "description",
        content:
          "Check real-time fleet readiness and track your chemical shipment or trip enquiry status by reference number.",
      },
    ],
  }),
  component: PublicShipmentsPage,
});

function PublicShipmentsPage() {
  const { lorries, trips, enquiries, company } = useTransport();

  const [lookupCode, setLookupCode] = useState("");
  const [searchedCode, setSearchedCode] = useState("");
  const [lookupError, setLookupError] = useState("");

  const availableCount = lorries.filter(
    (l) => getLorryAvailability(l.id, trips).status === "Available",
  ).length;
  const activeCount = trips.filter((t) => t.status === "In Transit").length;
  const pendingCount = trips.filter((t) => t.status === "Pending").length;

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = lookupCode.trim().toUpperCase();
    if (!clean) {
      setLookupError("Please enter a Shipment Number (e.g. TR-1049) or Enquiry Reference.");
      setSearchedCode("");
      return;
    }
    setLookupError("");
    setSearchedCode(clean);
  }

  const matchedTrip = searchedCode
    ? trips.find((t) => t.tripNumber.trim().toUpperCase() === searchedCode)
    : undefined;
  const matchedEnquiry = searchedCode
    ? enquiries.find((e) => e.reference.trim().toUpperCase() === searchedCode)
    : undefined;

  return (
    <div className="page-enter">
      {/* Page Banner */}
      <section className="hero-surface py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
            Shipment Tracking &amp; Fleet Status
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Live Chemical Shipment Information
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
            Verify tanker fleet availability and look up the current dispatch status of your booked
            chemical shipment or enquiry reference.
          </p>
        </div>
      </section>

      {/* Live Fleet Availability Summary */}
      <section className="border-b bg-white py-10">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 md:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="card-surface p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Owned Fleet Units
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-foreground">
              {lorries.length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              PESO-certified tankers &amp; carriers
            </p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Ready for Dispatch
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-success">
              {availableCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Available for immediate loading</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Active In Transit
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-primary">{activeCount}</p>
            <p className="mt-1 text-xs text-muted-foreground">Currently on highway corridors</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Scheduled Dispatch
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-foreground">
              {pendingCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Assigned &amp; awaiting gate-in</p>
          </div>
        </div>
      </section>

      {/* Shipment / Enquiry Reference Tracker */}
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="card-surface p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
              <Package className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-foreground">
                Track Shipment or Enquiry Status
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Enter your Trip Number (e.g. <strong>TR-1049</strong>) or Enquiry Reference (e.g.{" "}
                <strong>ENQ-101</strong>) issued at booking.
              </p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row" noValidate>
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Shipment or enquiry reference number"
                placeholder="Enter TR-1049 or ENQ-101"
                className="pl-10"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg" className="w-full sm:w-auto">
              <Search className="size-4" />
              <span>Track Status</span>
            </Button>
          </form>

          {lookupError ? (
            <p role="alert" className="mt-3 text-xs font-semibold text-destructive">
              {lookupError}
            </p>
          ) : null}

          {searchedCode ? (
            <div className="mt-6 border-t pt-6">
              {matchedTrip ? (
                <div className="rounded-2xl border bg-slate-50/80 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-primary">
                        Shipment {matchedTrip.tripNumber}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-foreground">
                        {matchedTrip.chemical} ({matchedTrip.quantity.toLocaleString("en-IN")}{" "}
                        {matchedTrip.unit})
                      </h3>
                    </div>
                    <TripStatusBadge status={matchedTrip.status} />
                  </div>

                  <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
                    <div className="rounded-xl border bg-white p-3">
                      <p className="text-muted-foreground">Route Corridor</p>
                      <p className="mt-1 font-bold text-foreground">
                        {matchedTrip.pickupLocation || matchedTrip.pickupCompany} →{" "}
                        {matchedTrip.deliveryLocation || matchedTrip.deliveryCompany}
                      </p>
                    </div>
                    <div className="rounded-xl border bg-white p-3">
                      <p className="text-muted-foreground">Dispatch Date</p>
                      <p className="mt-1 font-bold text-foreground">
                        {formatDate(matchedTrip.date)}
                      </p>
                    </div>
                    <div className="rounded-xl border bg-white p-3">
                      <p className="text-muted-foreground">Assigned Tanker</p>
                      <p className="mt-1 font-bold text-primary">
                        {getLorry(matchedTrip, lorries)?.registration ?? "Assigned Lorry"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : matchedEnquiry ? (
                <div className="rounded-2xl border bg-slate-50/80 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-primary">
                        Enquiry {matchedEnquiry.reference}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-foreground">
                        {matchedEnquiry.chemical} ({matchedEnquiry.quantity.toLocaleString("en-IN")}{" "}
                        {matchedEnquiry.unit})
                      </h3>
                    </div>
                    <span className="status-badge status-pending">
                      {matchedEnquiry.status ?? "New"}
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Requested Corridor:{" "}
                    <strong className="text-foreground">
                      {matchedEnquiry.loadingLocation} → {matchedEnquiry.deliveryLocation}
                    </strong>{" "}
                    • Preferred Date:{" "}
                    <strong className="text-foreground">
                      {formatDate(matchedEnquiry.preferredDate)}
                    </strong>
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed bg-slate-50 p-6 text-center text-xs text-muted-foreground">
                  <Clock3 className="mx-auto mb-2 size-6 text-primary" />
                  <p className="font-bold text-foreground">
                    No active shipment or enquiry matched &ldquo;{searchedCode}&rdquo;
                  </p>
                  <p className="mt-1">
                    Double-check your reference number or contact dispatch at{" "}
                    <a
                      href={`tel:${company.phone.replace(/\s/g, "")}`}
                      className="font-bold text-foreground hover:text-primary"
                    >
                      {company.phone}
                    </a>
                    .
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Fleet Readiness Breakdown */}
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {lorries.map((lorry) => {
            const { status } = getLorryAvailability(lorry.id, trips);
            return (
              <article key={lorry.id} className="card-surface p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-primary">{lorry.registration}</span>
                  <span
                    className={`status-badge ${
                      status === "On Trip"
                        ? "status-transit"
                        : status === "Scheduled"
                          ? "status-pending"
                          : "status-delivered"
                    }`}
                  >
                    {status}
                  </span>
                </div>
                <p className="mt-2 font-display text-base font-bold text-foreground">
                  {lorry.model}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lorry.capacity} • {lorry.tankType}
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-6 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-bold text-foreground">Need a Dedicated Tanker Dispatch?</p>
              <p className="text-xs text-muted-foreground">
                Request a fixed-rate chemical trip quote directly online.
              </p>
            </div>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link
              to="/fleet"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border bg-white px-4 text-xs font-bold text-foreground hover:bg-secondary sm:w-auto"
            >
              <Truck className="size-4" />
              <span>View Fleet</span>
            </Link>
            <Link
              to="/trip-enquiry"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-white hover:bg-primary-dark sm:w-auto"
            >
              <span>Submit Trip Enquiry</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
