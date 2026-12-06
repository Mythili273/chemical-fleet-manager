import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Phone, ShieldCheck, Truck } from "lucide-react";

import { useTransport } from "@/components/transport-provider";
import {
  getLorryAvailability,
  handleLocalImageError,
  normalizeLocalImagePath,
} from "@/lib/transport";

export const Route = createFileRoute("/fleet")({
  head: () => ({
    meta: [
      { title: "Our Fleet | ChemLine Logistics" },
      {
        name: "description",
        content:
          "Explore our 3 specialized chemical transportation lorries with photos, tank capacities, suitable chemical grades, and driver details.",
      },
    ],
  }),
  component: OurFleetPage,
});

function OurFleetPage() {
  const { lorries, trips } = useTransport();

  return (
    <div className="page-enter">
      {/* Page Banner */}
      <section className="hero-surface py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">Our Fleet</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            3 Dedicated Chemical Tankers &amp; Carrier Lorries
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
            Purpose-built stainless steel, rubber-lined, and chemical drum carrier vehicles
            maintained to industrial safety standards.
          </p>
        </div>
      </section>

      {/* Fleet Gallery Cards */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-10">
          {lorries.map((lorry, index) => {
            const { status, currentTrip, nextTrip } = getLorryAvailability(lorry.id, trips);
            return (
              <article
                key={lorry.id}
                className="card-surface overflow-hidden transition-shadow hover:shadow-xl"
              >
                <div className="grid lg:grid-cols-[1.05fr_1.15fr]">
                  <div className="relative min-h-[260px] bg-slate-100 lg:min-h-[340px]">
                    <img
                      src={normalizeLocalImagePath(lorry.image, "/images/lorry-tata-tanker.jpg")}
                      alt={`${lorry.model} chemical lorry ${lorry.registration}`}
                      onError={(e) =>
                        handleLocalImageError(e.currentTarget, "/images/lorry-tata-tanker.jpg")
                      }
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-[#0B1D3A]/90 px-3.5 py-1.5 text-xs font-bold text-white">
                      Fleet Unit 0{index + 1}
                    </span>
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:p-8">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-primary">
                            Reg No: {lorry.registration}
                          </p>
                          <h2 className="mt-1 font-display text-2xl font-extrabold text-foreground">
                            {lorry.model}
                          </h2>
                        </div>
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

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border bg-slate-50/70 p-3.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            Payload Capacity
                          </p>
                          <p className="mt-1 text-sm font-bold text-foreground">{lorry.capacity}</p>
                        </div>
                        <div className="rounded-xl border bg-slate-50/70 p-3.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            Body / Tank Specification
                          </p>
                          <p className="mt-1 text-sm font-bold text-foreground">
                            {lorry.tankType ?? "Certified Chemical Carrier"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-secondary/65 p-3.5 text-xs font-semibold text-secondary-foreground">
                        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span>
                          <strong>Suitable Chemicals:</strong> {lorry.chemicalGrade}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-xs">
                        <div>
                          <p className="text-muted-foreground">Assigned Driver</p>
                          <p className="mt-0.5 text-sm font-bold text-foreground">
                            {lorry.driver.name}
                          </p>
                          <p className="text-muted-foreground">
                            {lorry.driver.experience ?? "Hazmat Certified"} • Licence:{" "}
                            {lorry.driver.license}
                          </p>
                        </div>
                        <a
                          href={`tel:${lorry.driver.phone.replace(/\s/g, "")}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-2 font-bold text-primary hover:bg-primary hover:text-white"
                        >
                          <Phone className="size-3.5" />
                          <span>{lorry.driver.phone}</span>
                        </a>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                      <p className="text-xs text-muted-foreground">
                        {currentTrip
                          ? `Currently transporting ${currentTrip.chemical} to ${currentTrip.deliveryCompany}`
                          : nextTrip
                            ? `Next scheduled dispatch: ${nextTrip.chemical}`
                            : "Ready for immediate plant loading"}
                      </p>
                      <Link
                        to="/trip-enquiry"
                        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-white transition-colors hover:bg-primary-dark sm:w-auto"
                      >
                        <span>Enquire for This Lorry</span>
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Fleet Specification Comparison Table */}
        <section className="card-surface mt-12 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-slate-50 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <Truck className="size-5 text-primary" />
              <h2 className="font-display text-base font-bold text-foreground">
                Fleet Technical Summary
              </h2>
            </div>
            <Link to="/drivers" className="text-xs font-bold text-primary hover:underline">
              Staff: Manage Driver Details →
            </Link>
          </div>
          <div className="divide-y md:hidden">
            {lorries.map((lorry) => {
              const { status } = getLorryAvailability(lorry.id, trips);
              return (
                <div key={`mob-${lorry.id}`} className="space-y-1.5 p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-primary">{lorry.registration}</span>
                    <span className="font-bold text-foreground">{status}</span>
                  </div>
                  <p className="font-semibold text-foreground">
                    {lorry.model} • {lorry.capacity}
                  </p>
                  <p className="text-muted-foreground">{lorry.tankType}</p>
                </div>
              );
            })}
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-3.5">Registration</th>
                  <th className="px-4 py-3.5">Model</th>
                  <th className="px-4 py-3.5">Capacity</th>
                  <th className="px-4 py-3.5">Tank / Body Type</th>
                  <th className="px-4 py-3.5">Safety Kit</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {lorries.map((lorry) => {
                  const { status } = getLorryAvailability(lorry.id, trips);
                  return (
                    <tr key={lorry.id} className="hover:bg-muted/25">
                      <td className="px-6 py-4 font-bold text-primary">{lorry.registration}</td>
                      <td className="px-4 py-4 font-semibold">{lorry.model}</td>
                      <td className="px-4 py-4">{lorry.capacity}</td>
                      <td className="px-4 py-4 text-muted-foreground">{lorry.tankType}</td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                          <CheckCircle2 className="size-3.5" />
                          PESO &amp; PPE Ready
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold">{status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </div>
  );
}
