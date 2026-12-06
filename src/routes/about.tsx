import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Award, CheckCircle2, Compass, ShieldCheck, Target, Truck } from "lucide-react";

import { useTransport } from "@/components/transport-provider";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us | ChemLine Logistics" },
      {
        name: "description",
        content:
          "Learn about our chemical transportation company background, safety experience, and dedicated 3-lorry fleet.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { company, lorries, trips } = useTransport();
  const deliveredCount = trips.filter((t) => t.status === "Delivered").length;

  return (
    <div className="page-enter">
      {/* Page Banner */}
      <section className="hero-surface py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">About Us</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Dedicated Chemical Logistics Since {company.establishedYear}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
            {company.name} is an independent, PESO-compliant chemical transportation company
            operating a specialized 3-lorry fleet across industrial corridors.
          </p>
        </div>
      </section>

      {/* Company Background & Photo */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Company Background
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground">
              Built on Accountability, Safety &amp; Direct Fleet Ownership
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              Founded in {company.establishedYear} by {company.directorName}, {company.name} was
              created to solve a critical gap in industrial chemical haulage: dependable, leak-free
              delivery without third-party brokerage delays. Every lorry in our fleet is
              company-owned, regularly inspected, and driven by full-time hazmat-certified staff.
            </p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              We partner directly with petrochemical refineries, agro-chemical formulators, textile
              process houses, detergent manufacturers, and paper mills to transport liquid acids,
              alkalis, peroxides, and packaged chemical drums safely on schedule.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-3 sm:gap-4">
              <div className="card-surface p-4 text-center">
                <p className="font-display text-2xl font-extrabold text-primary">
                  {company.establishedYear}
                </p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">Established</p>
              </div>
              <div className="card-surface p-4 text-center">
                <p className="font-display text-2xl font-extrabold text-primary">
                  {lorries.length}
                </p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">Owned Lorries</p>
              </div>
              <div className="card-surface p-4 text-center">
                <p className="font-display text-2xl font-extrabold text-primary">
                  {deliveredCount}+
                </p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">Safe Deliveries</p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border bg-white shadow-lg">
            <img
              src="/images/chemical-plant-loading.jpg"
              alt="Uniformed engineers inspecting chemical tanker valves at terminal"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission, Vision & Business Objectives */}
      <section className="border-t bg-slate-50/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Purpose &amp; Direction
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground">
              Mission, Vision &amp; Business Objectives
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <article className="card-surface p-6 sm:p-7">
              <div className="grid size-11 place-items-center rounded-xl bg-primary text-white">
                <Target className="size-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-foreground">Our Mission</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                To deliver industrial acids, alkalis, solvents, and packaged chemical freight safely
                from loading plant to receiving factory using company-owned tankers, certified
                drivers, and transparent fixed-rate pricing.
              </p>
            </article>

            <article className="card-surface p-6 sm:p-7">
              <div className="grid size-11 place-items-center rounded-xl bg-[#0B1D3A] text-white">
                <Compass className="size-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-foreground">Our Vision</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                To be the most trusted B2B chemical transportation partner across South Indian
                manufacturing corridors, recognized for zero-spill safety standards and on-schedule
                company-to-company deliveries.
              </p>
            </article>

            <article className="card-surface p-6 sm:p-7">
              <div className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                <ShieldCheck className="size-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-foreground">
                Business Objectives
              </h3>
              <ul className="mt-3 space-y-2 text-xs font-semibold text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>Maintain 100% PESO permit and TREM/MSDS compliance on every dispatch</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>Guarantee contamination-free dedicated barrel allocation per grade</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>Deliver signed Proof of Delivery (POD) and clear fixed-trip billing</span>
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* Experience & Safety Standards */}
      <section className="border-y bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <article className="rounded-2xl border bg-slate-50/70 p-6 sm:p-8">
              <div className="grid size-12 place-items-center rounded-2xl bg-primary text-white">
                <ShieldCheck className="size-6" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-foreground">
                Compliance &amp; Safety Credentials
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                {[
                  `PESO Hazmat Transport Permit: ${company.hazmatPermit}`,
                  `Registered GST Carrier: ${company.gstin}`,
                  "SS-316L & rubber-lined barrels pressure-tested periodically",
                  "Mandatory TREM cards, MSDS binders, and spill-response kits on board",
                  "Dedicated drivers with heavy hazmat endorsement & safety training",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="rounded-2xl border bg-slate-50/70 p-6 sm:p-8">
              <div className="grid size-12 place-items-center rounded-2xl bg-[#0B1D3A] text-white">
                <Award className="size-6" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-foreground">
                Transport Experience Across Key Industries
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Our 3-lorry fleet operates daily across Chennai, Ranipet, Hosur, Mettur, Salem,
                Erode, Tiruppur, Karur, Cuddalore, and Tuticorin industrial clusters, serving:
              </p>
              <div className="mt-5 grid gap-2.5 text-xs font-bold text-foreground sm:grid-cols-2 sm:gap-3">
                {[
                  "Agro-Chemical Plants",
                  "Textile Processing Mills",
                  "Paper & Pulp Corridors",
                  "Detergent & Soap Units",
                  "Petrochemical Terminals",
                  "Water Treatment Facilities",
                ].map((sector) => (
                  <div key={sector} className="rounded-xl border bg-white px-3.5 py-2.5">
                    {sector}
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 3-Lorry Fleet Information */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Our 3-Lorry Fleet
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-foreground">
              Meet Our Chemical Transport Vehicles
            </h2>
          </div>
          <Link
            to="/fleet"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white hover:bg-primary-dark"
          >
            <Truck className="size-4" />
            <span>View Full Fleet</span>
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {lorries.map((lorry) => (
            <div key={lorry.id} className="card-surface overflow-hidden">
              <img
                src={lorry.image ?? "/images/lorry-tata-tanker.jpg"}
                alt={lorry.model}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-5">
                <p className="text-xs font-bold text-primary">{lorry.registration}</p>
                <h3 className="mt-1 font-display text-base font-bold">{lorry.model}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {lorry.capacity} • {lorry.tankType}
                </p>
                <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">
                  Assigned Driver: <strong className="text-foreground">{lorry.driver.name}</strong>{" "}
                  ({lorry.driver.experience})
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            to="/trip-enquiry"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0B1D3A] px-6 text-sm font-bold text-white hover:bg-primary sm:w-auto"
          >
            <span>Request a Transport Quote</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
