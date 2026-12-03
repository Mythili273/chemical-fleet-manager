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

const serviceCatalog = [
  {
    icon: FlaskConical,
    tag: "Bulk Liquid Tankers",
    title: "Industrial Acid & Corrosive Transportation",
    description:
      "Specialized haulage of Sulphuric Acid, Hydrochloric Acid, Phosphoric Acid, and Acetic Acid in rubber-lined and SS-316L stainless steel tankers.",
    points: [
      "Corrosion-resistant lining & pressure-tested valves",
      "Sealed top manways and leak-proof discharge manifolds",
      "Compliant with hazardous goods highway regulations",
    ],
  },
  {
    icon: Droplets,
    tag: "Specialty Liquids",
    title: "Alkalis, Peroxides & Industrial Solvents",
    description:
      "Dedicated contamination-free transit for Caustic Soda Lye, Hydrogen Peroxide, Methanol, Sodium Hypochlorite, and Linear Alkyl Benzene.",
    points: [
      "Pre-loading tank washout and purity verification",
      "Dedicated vehicle allocation to prevent cross-contamination",
      "Insulated barrel options for temperature-sensitive grades",
    ],
  },
  {
    icon: Building2,
    tag: "Direct B2B Transit",
    title: "Company-to-Company Direct Delivery",
    description:
      "Point-to-point industrial delivery directly from your loading facility to the buyer plant with zero intermediate warehousing or transshipment.",
    points: [
      "Direct gate-to-gate dispatch scheduling",
      "Fixed pre-agreed trip pricing with no hidden surcharges",
      "Signed Proof of Delivery (POD) upon unloading",
    ],
  },
  {
    icon: PackageCheck,
    tag: "Packaged Cargo",
    title: "Drum, IBC Tote & Chemical Flake Logistics",
    description:
      "16,000 Kg heavy carrier service for Caustic Soda Flakes, Sodium Silicate, HDPE chemical drums, and palletized IBC totes.",
    points: [
      "Heavy-duty cargo lashing and moisture-proof tarpaulins",
      "Safe forklift & dock loading coordination",
      "Ideal for medium-volume industrial chemical consignments",
    ],
  },
];

function ServicesPage() {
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
          {serviceCatalog.map((service) => (
            <article key={service.title} className="card-surface flex flex-col justify-between p-7">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="grid size-13 place-items-center rounded-2xl bg-primary text-white shadow-sm">
                    <service.icon className="size-6" />
                  </div>
                  <span className="rounded-full bg-secondary px-3.5 py-1 text-xs font-bold text-primary">
                    {service.tag}
                  </span>
                </div>

                <h2 className="mt-6 font-display text-xl font-bold text-foreground">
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

              <div className="mt-6 pt-2">
                <Link
                  to="/trip-enquiry"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
                >
                  <span>Enquire About This Service</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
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
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/fleet"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-dark"
              >
                <Truck className="size-4" />
                <span>Inspect Our 3 Lorries</span>
              </Link>
              <Link
                to="/trip-enquiry"
                className="inline-flex h-11 items-center gap-2 rounded-xl border bg-white px-5 text-sm font-bold text-foreground hover:bg-secondary hover:text-primary"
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
