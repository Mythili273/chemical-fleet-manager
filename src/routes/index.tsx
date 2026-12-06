import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock3,
  Droplets,
  Factory,
  FlaskConical,
  PackageCheck,
  PhoneCall,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { useTransport } from "@/components/transport-provider";
import {
  getLorryAvailability,
  handleLocalImageError,
  normalizeLocalImagePath,
  type ServiceIconName,
} from "@/lib/transport";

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

const homeServiceIcons: Record<ServiceIconName, typeof FlaskConical> = {
  FlaskConical,
  Droplets,
  Building2,
  PackageCheck,
  Truck,
};

function HomePage() {
  const { company, lorries, trips, services, categories, websiteContent } = useTransport();
  const featuredServices = services.filter((s) => s.active).slice(0, 3);
  const activeCategories = categories.filter((c) => c.active);

  return (
    <div className="page-enter">
      {/* 1. Hero Section with Full-Bleed Chemical Tanker Lorry Banner */}
      <section className="relative overflow-hidden bg-[#0B1D3A] text-white">
        <img
          src={normalizeLocalImagePath(
            websiteContent.heroImage,
            "/images/hero-chemical-tanker.jpg",
          )}
          alt="ChemLine Logistics stainless steel chemical tanker lorry on expressway"
          onError={(e) =>
            handleLocalImageError(e.currentTarget, "/images/hero-chemical-tanker.jpg")
          }
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07152B]/95 via-[#0B1D3A]/85 to-[#1E3A8A]/55" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-blue-300/30 bg-blue-500/20 px-3 py-1.5 text-[11px] font-bold tracking-wide text-blue-100 backdrop-blur-sm sm:px-4 sm:text-xs">
              <ShieldCheck className="size-4 shrink-0 text-blue-300" />
              <span>{websiteContent.heroBadge}</span>
            </div>

            <h1 className="mt-5 font-display text-2xl font-extrabold leading-[1.15] tracking-tight text-white sm:mt-6 sm:text-5xl lg:text-[3.35rem]">
              {websiteContent.heroTitle}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-200 sm:mt-5 sm:text-lg sm:leading-7">
              {company.name} {websiteContent.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                to="/trip-enquiry"
                className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 text-sm font-extrabold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-highlight sm:h-13 sm:w-auto sm:px-7"
              >
                <span>{websiteContent.heroCtaText}</span>
                <ArrowRight className="size-4" />
              </Link>

              <Link
                to="/fleet"
                className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:h-13 sm:w-auto"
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
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {websiteContent.trustHighlights.map((stat) => (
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
              src={normalizeLocalImagePath(
                websiteContent.introImage,
                "/images/chemical-plant-loading.jpg",
              )}
              alt="Chemical tanker lorry being inspected at an industrial loading terminal"
              onError={(e) =>
                handleLocalImageError(e.currentTarget, "/images/chemical-plant-loading.jpg")
              }
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              {websiteContent.introEyebrow} {company.name}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {websiteContent.introTitle}
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Established in {company.establishedYear} by {company.directorName}, {company.name}{" "}
              {websiteContent.introDescription}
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
                {websiteContent.servicesSectionTitle}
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

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => {
              const ServiceIcon = homeServiceIcons[service.iconName] ?? FlaskConical;
              return (
                <article
                  key={service.id}
                  className="stat-card group flex flex-col justify-between overflow-hidden p-0"
                >
                  <div>
                    <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                      <img
                        src={normalizeLocalImagePath(
                          service.image,
                          "/images/lorry-tata-tanker.jpg",
                        )}
                        alt={service.title}
                        onError={(e) =>
                          handleLocalImageError(e.currentTarget, "/images/lorry-tata-tanker.jpg")
                        }
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-[#0B1D3A]/85 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                        {service.tag}
                      </span>
                    </div>
                    <div className="p-6 pb-0">
                      <div className="flex items-center gap-3">
                        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-white shadow-sm">
                          <ServiceIcon className="size-5" />
                        </div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                          {service.capacityRange}
                        </p>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-foreground">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {service.description}
                      </p>
                    </div>
                  </div>
                  <div className="p-6 pt-4">
                    <Link
                      to="/trip-enquiry"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                    >
                      <span>Enquire About This Service</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Transport Categories Strip */}
          {activeCategories.length > 0 ? (
            <div className="mt-10 rounded-2xl border bg-slate-50/80 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                    Cargo Categories
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-foreground">
                    Specialized Chemical Handling Classifications
                  </p>
                </div>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <span>Explore All Categories</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                {activeCategories.slice(0, 4).map((cat) => (
                  <Link
                    key={cat.id}
                    to="/categories"
                    className="rounded-xl border bg-white p-3.5 transition-colors hover:border-primary/40 hover:bg-secondary/30"
                  >
                    <p className="text-sm font-bold text-foreground">{cat.name}</p>
                    <p className="mt-1 text-[11px] font-semibold text-primary">
                      {cat.handlingStandard}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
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

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {lorries.map((lorry, index) => {
            const { status } = getLorryAvailability(lorry.id, trips);
            return (
              <article
                key={lorry.id}
                className="card-surface group overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={normalizeLocalImagePath(lorry.image, "/images/lorry-tata-tanker.jpg")}
                    alt={`${lorry.model} ${lorry.registration}`}
                    onError={(e) =>
                      handleLocalImageError(e.currentTarget, "/images/lorry-tata-tanker.jpg")
                    }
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

      {/* 6. Why Choose ChemLine Logistics */}
      <section className="border-t bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Why Choose Us
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">
              Built for Safe, Accountable Chemical Logistics
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Every consignment is backed by owned tankers, verified safety permits, and direct
              company-to-company accountability.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Truck,
                title: "Owned 3-Lorry Fleet",
                description:
                  "Direct control over our 3 dedicated SS-316L, rubber-lined, and drum carriers with zero third-party broker handoffs.",
              },
              {
                icon: ShieldCheck,
                title: "PESO & Hazmat Certified",
                description: `Verified hazardous transport compliance under permit ${company.hazmatPermit} with pre-trip valve and gasket checks.`,
              },
              {
                icon: Building2,
                title: "Point-to-Point B2B",
                description:
                  "Loading company directly to receiving factory with sealed manways, weighbridge slips, and signed POD.",
              },
              {
                icon: Clock3,
                title: "24/7 Dispatch Control",
                description: `Live coordination from ${company.city} with round-the-clock hazmat support on ${company.emergencyPhone}.`,
              },
            ].map((pillar) => (
              <article key={pillar.title} className="card-surface p-6">
                <div className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                  <pillar.icon className="size-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-foreground">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. How It Works (Loading -> Lorry -> Delivery) */}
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

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link
              to="/trip-enquiry"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-primary-dark shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-blue-50 sm:w-auto"
            >
              <span>Submit Trip Enquiry</span>
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/20 sm:w-auto"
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
