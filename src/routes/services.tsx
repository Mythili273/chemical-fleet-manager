import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Droplets,
  FlaskConical,
  PackageCheck,
  ShieldAlert,
  Truck,
} from "lucide-react";

import { useTransport } from "@/components/transport-provider";
import {
  handleLocalImageError,
  normalizeLocalImagePath,
  type ServiceIconName,
} from "@/lib/transport";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Our Services | ChemLine Logistics" },
      {
        name: "description",
        content:
          "Industrial chemical transportation, company-to-company bulk liquid delivery, and packaged chemical logistics services.",
      },
    ],
  }),
  component: ServicesPage,
});

const serviceIconMap: Record<ServiceIconName, typeof FlaskConical> = {
  FlaskConical,
  Droplets,
  Building2,
  PackageCheck,
  Truck,
};

function ServicesPage() {
  const { services, categories } = useTransport();
  const activeServices = services.filter((s) => s.active);
  const activeCategories = categories.filter((c) => c.active);

  return (
    <div className="page-enter">
      {/* Page Banner */}
      <section className="hero-surface py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">Our Services</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Industrial Chemical Transportation &amp; Company-to-Company Logistics
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
            Tailored bulk tanker and packaged chemical freight services backed by our 3-lorry
            certified fleet and experienced hazmat team.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-7 md:grid-cols-2">
          {activeServices.map((service) => {
            const ServiceIcon = serviceIconMap[service.iconName] ?? FlaskConical;
            return (
              <article
                key={service.id}
                className="card-surface group flex flex-col justify-between overflow-hidden p-0"
              >
                <div>
                  <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                    <img
                      src={normalizeLocalImagePath(service.image, "/images/lorry-tata-tanker.jpg")}
                      alt={service.title}
                      onError={(e) =>
                        handleLocalImageError(e.currentTarget, "/images/lorry-tata-tanker.jpg")
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute right-4 top-4 rounded-full bg-[#0B1D3A]/90 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
                      {service.tag}
                    </span>
                  </div>

                  <div className="p-5 pb-0 sm:p-7 sm:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-white shadow-sm">
                        <ServiceIcon className="size-6" />
                      </div>
                      <div className="text-left text-xs sm:text-right">
                        <p className="font-bold text-foreground">{service.capacityRange}</p>
                        <p className="text-muted-foreground">{service.rateLabel}</p>
                      </div>
                    </div>

                    <h2 className="mt-5 font-display text-xl font-bold text-foreground">
                      {service.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                      {service.description}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t pt-5 text-xs font-semibold text-foreground">
                      {service.points.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-5 pt-5 sm:p-7 sm:pt-6">
                  <Link
                    to="/trip-enquiry"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-primary-dark sm:w-auto"
                  >
                    <span>Enquire About This Service</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Cargo & Service Categories */}
        {activeCategories.length > 0 ? (
          <div id="categories" className="mt-16 border-t pt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                  Cargo Classifications
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-foreground sm:text-3xl">
                  Available Transport Categories
                </h2>
              </div>
              <Link
                to="/categories"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
              >
                <span>View Detailed Categories Page</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {activeCategories.map((cat) => {
                const matchedService = activeServices.find((s) => s.categoryId === cat.id);
                return (
                  <article key={cat.id} className="card-surface overflow-hidden p-0">
                    <img
                      src={normalizeLocalImagePath(
                        matchedService?.image,
                        "/images/chemical-plant-loading.jpg",
                      )}
                      alt={cat.name}
                      onError={(e) =>
                        handleLocalImageError(e.currentTarget, "/images/chemical-plant-loading.jpg")
                      }
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <div className="p-5">
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-primary">
                        {cat.handlingStandard}
                      </span>
                      <h3 className="mt-3 font-display text-base font-bold text-foreground">
                        {cat.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                        {cat.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ) : null}
      </section>

      {/* Safety & Terminal Section */}
      <section className="border-y bg-white py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="overflow-hidden rounded-3xl border shadow-md">
            <img
              src="/images/hero-chemical-tanker.jpg"
              alt="Chemical tanker lorry in transit on highway"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-1 text-xs font-bold text-primary">
              <ShieldAlert className="size-4" />
              <span>Zero-Compromise Chemical Safety</span>
            </div>
            <h2 className="mt-4 font-display text-3xl font-bold text-foreground">
              Every Load Protected by Strict Hazmat Protocols
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              Chemical logistics requires specialized handling at every kilometer. Each of our 3
              lorries undergoes pre-dispatch valve, gasket, and brake verification before entering
              any loading plant.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to="/fleet"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-dark sm:w-auto"
              >
                <Truck className="size-4" />
                <span>Inspect Our 3 Lorries</span>
              </Link>
              <Link
                to="/trip-enquiry"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border bg-white px-5 text-sm font-bold text-foreground hover:bg-secondary hover:text-primary sm:w-auto"
              >
                <span>Submit Trip Enquiry</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
