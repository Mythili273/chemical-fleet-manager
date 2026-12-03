import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Droplets,
  Factory,
  FlaskConical,
  PhoneCall,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { useTransport } from "@/components/transport-provider";
import { getLorryAvailability } from "@/lib/transport";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ChemLine Logistics | Industrial Chemical Transportation Company" },
      {
        name: "description",
        content:
          "Certified 3-lorry chemical transportation company providing safe company-to-company bulk acid, alkali, and solvent deliveries.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { company, lorries, trips } = useTransport();

  return (
    <div className="page-enter">
      {/* 1. Hero Section with Full-Bleed Chemical Tanker Lorry Banner */}
      <section className="relative overflow-hidden bg-[#0B1D3A] text-white">
        <img
          src="/images/hero-chemical-tanker.jpg"
          alt="ChemLine Logistics stainless steel chemical tanker lorry on expressway"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07152B]/95 via-[#0B1D3A]/85 to-[#1E3A8A]/55" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/30 bg-blue-500/20 px-4 py-1.5 text-xs font-bold tracking-wide text-blue-100 backdrop-blur-sm">
              <ShieldCheck className="size-4 text-blue-300" />
              <span>PESO Certified • Dedicated 3-Lorry Chemical Fleet</span>
            </div>

            <h1 className="mt-6 font-display text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
              Safe, Reliable Industrial Chemical Transportation
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
              {company.name} delivers bulk acids, caustic alkalis, peroxides, and industrial
              chemicals directly from loading plant to delivery company with specialized tankers and
              hazmat-certified drivers.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/trip-enquiry"
                className="inline-flex h-13 items-center gap-2.5 rounded-xl bg-primary px-7 text-sm font-extrabold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-highlight"
              >
                <span>Get Started</span>
                <ArrowRight className="size-4" />
              </Link>

              <Link
                to="/fleet"
                className="inline-flex h-13 items-center gap-2.5 rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <Truck className="size-4" />
                <span>Explore Our 3 Lorries</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Chemical Transportation Trust Banner */}
      <section className="border-b bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            {
              value: "3 Specialized Lorries",
              label: "SS-316L, Rubber-Lined & Drum Carriers",
            },
            {
              value: `Since ${company.establishedYear}`,
              label: "Trusted Industrial Chemical Haulage",
            },
            {
              value: "100% Direct Transit",
              label: "Loading Company to Delivery Company",
            },
            {
              value: "24/7 Hazmat Support",
              label: `Control Desk: ${company.emergencyPhone}`,
            },
          ].map((stat) => (
            <div key={stat.value} className="flex items-start gap-3.5">
              <div className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                <CheckCircle2 className="size-5" />
              </div>
              <div>
                <p className="font-display text-base font-bold text-foreground">{stat.value}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Company Introduction Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="overflow-hidden rounded-3xl border bg-white shadow-lg">
            <img
              src="/images/chemical-plant-loading.jpg"
              alt="Chemical tanker lorry being inspected at an industrial loading terminal"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              About {company.name}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Precision Chemical Logistics Built Around Safety &amp; Punctuality
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Established in {company.establishedYear} by {company.directorName}, {company.name}{" "}
              bridges chemical manufacturers and industrial consumers across major South Indian
              manufacturing corridors. We operate our own 3 dedicated lorries so every shipment is
              handled with strict accountability, sealed valves, and zero third-party delays.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "PESO & Hazmat compliant tankers",
                "Company-to-company direct routing",
                "Dedicated experienced tanker drivers",
                "Transparent fixed-rate trip billing",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2.5 rounded-xl border bg-white px-3.5 py-3 text-xs font-bold text-foreground shadow-2xs"
                >
                  <CheckCircle2 className="size-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0B1D3A] px-5 text-sm font-bold text-white transition-colors hover:bg-primary"
              >
                <span>Read About Us</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex h-11 items-center gap-2 rounded-xl border bg-white px-5 text-sm font-bold text-foreground transition-colors hover:bg-secondary hover:text-primary"
              >
                <span>See How It Works</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Core Services Cards */}
      <section className="border-y bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                Our Services
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">
                End-to-End Chemical &amp; Industrial Transport
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
            >
              <span>View All Services</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: FlaskConical,
                title: "Industrial Acid & Alkali Tankers",
                description:
                  "Dedicated SS-316L and rubber-lined tankers for Sulphuric Acid, Hydrochloric Acid, Caustic Soda Lye, and Phosphoric Acid.",
              },
              {
                icon: Droplets,
                title: "Solvents & Specialty Chemicals",
                description:
                  "Purity-controlled transport for Hydrogen Peroxide, Methanol, Sodium Hypochlorite, and Linear Alkyl Benzene.",
              },
              {
                icon: Building2,
                title: "Company-to-Company Delivery",
                description:
                  "Direct factory-gate loading to receiving plant unloading with sealed manways, MSDS documentation, and fixed trip pricing.",
              },
            ].map((service) => (
              <article key={service.title} className="stat-card flex flex-col justify-between p-6">
                <div>
                  <div className="grid size-12 place-items-center rounded-2xl bg-primary text-white shadow-sm">
                    <service.icon className="size-6" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-foreground">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                    {service.description}
                  </p>
                </div>
                <Link
                  to="/services"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <span>Service details</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Our 3-Lorry Fleet Gallery Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Our Fleet</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">
              3 Dedicated Chemical Transport Lorries
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Maintained to strict chemical-grade inspection schedules and operated by certified
              drivers.
            </p>
          </div>
          <Link
            to="/fleet"
            className="inline-flex h-10 items-center gap-2 rounded-xl border bg-white px-4 text-sm font-bold text-foreground shadow-2xs transition-colors hover:bg-secondary hover:text-primary"
          >
            <span>Inspect Full Fleet</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {lorries.map((lorry, index) => {
            const { status } = getLorryAvailability(lorry.id, trips);
            return (
              <article
                key={lorry.id}
                className="card-surface group overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={lorry.image ?? "/images/lorry-tata-tanker.jpg"}
                    alt={`${lorry.model} ${lorry.registration}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-[#0B1D3A]/85 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    Lorry 0{index + 1}
                  </span>
                  <span
                    className={`status-badge absolute right-3.5 top-3.5 shadow-sm ${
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

                <div className="p-6">
                  <p className="text-xs font-bold text-primary">{lorry.registration}</p>
                  <h3 className="mt-1 font-display text-lg font-bold text-foreground">
                    {lorry.model}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-muted-foreground">
                    {lorry.capacity} • {lorry.tankType}
                  </p>
                  <p className="mt-3 text-xs leading-5 text-slate-600">{lorry.chemicalGrade}</p>

                  <div className="mt-5 flex items-center justify-between border-t pt-4">
                    <span className="text-xs text-muted-foreground">
                      Driver: <strong className="text-foreground">{lorry.driver.name}</strong>
                    </span>
                    <Link
                      to="/trip-enquiry"
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Book Lorry →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 6. How It Works (Loading -> Lorry -> Delivery) */}
      <section className="border-t bg-slate-100/70 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">
              Simple 3-Step Chemical Delivery Process
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Factory,
                title: "Loading Company",
                text: "Tanker arrives at the sender chemical plant for compatibility checks, valve sealing, and MSDS verification.",
              },
              {
                step: "02",
                icon: Truck,
                title: "Lorry Transportation",
                text: "Our dedicated hazmat-trained driver transports the sealed cargo directly along approved highway corridors.",
              },
              {
                step: "03",
                icon: Building2,
                title: "Delivery Company",
                text: "Safe pressure/valve unloading at the receiving factory, signed delivery confirmation, and fixed-rate invoicing.",
              },
            ].map((item) => (
              <div key={item.step} className="card-surface relative p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
                    <item.icon className="size-6" />
                  </div>
                  <span className="font-display text-3xl font-extrabold text-slate-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Bottom Corporate CTA Banner */}
      <section className="hero-surface py-14 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
              Ready to Schedule Your Next Chemical Shipment?
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
              Submit a Trip Enquiry online or speak directly with our Ranipet &amp; Chennai dispatch
              team for fixed-rate tanker availability.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/trip-enquiry"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-primary-dark shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-blue-50"
            >
              <span>Submit Trip Enquiry</span>
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/20"
            >
              <PhoneCall className="size-4" />
              <span>Contact Us</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
