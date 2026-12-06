import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, FolderKanban, ShieldCheck } from "lucide-react";

import { useTransport } from "@/components/transport-provider";
import { handleLocalImageError, normalizeLocalImagePath } from "@/lib/transport";

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "Transport Categories | ChemLine Logistics" },
      {
        name: "description",
        content:
          "Browse industrial chemical cargo and tanker categories handled by ChemLine Logistics.",
      },
    ],
  }),
  component: CategoriesPage,
});

const categoryFallbackImages: Record<string, string> = {
  "bulk-liquid-tankers": "/images/lorry-bharatbenz-tanker.jpg",
  "specialty-liquids": "/images/lorry-tata-tanker.jpg",
  "direct-b2b-transit": "/images/chemical-plant-loading.jpg",
  "packaged-cargo": "/images/lorry-ashok-carrier.jpg",
};

function CategoriesPage() {
  const { categories, services } = useTransport();
  const activeCategories = categories.filter((c) => c.active);
  const activeServices = services.filter((s) => s.active);

  return (
    <div className="page-enter">
      {/* Page Banner */}
      <section className="hero-surface py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
            Cargo Classifications
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Chemical Transport &amp; Tanker Categories
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
            Explore our specialized freight classifications designed for corrosive acids,
            high-purity alkalis, direct B2B tankers, and packaged chemical consignments.
          </p>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {activeCategories.length === 0 ? (
          <div className="card-surface p-12 text-center">
            <FolderKanban className="mx-auto size-8 text-primary" />
            <h2 className="mt-3 font-display text-xl font-bold text-foreground">
              No Categories Available
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Please contact our dispatch team for custom chemical haulage options.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {activeCategories.map((cat) => {
              const linkedServices = activeServices.filter((s) => s.categoryId === cat.id);
              const coverImage = normalizeLocalImagePath(
                linkedServices[0]?.image || categoryFallbackImages[cat.slug],
                "/images/hero-chemical-tanker.jpg",
              );

              return (
                <article
                  key={cat.id}
                  className="card-surface flex flex-col justify-between overflow-hidden p-0"
                >
                  <div>
                    <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                      <img
                        src={coverImage}
                        alt={cat.name}
                        onError={(e) =>
                          handleLocalImageError(
                            e.currentTarget,
                            categoryFallbackImages[cat.slug] ?? "/images/hero-chemical-tanker.jpg",
                          )
                        }
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#0B1D3A]/90 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
                        <ShieldCheck className="size-3.5 text-blue-300" />
                        <span>{cat.handlingStandard}</span>
                      </span>
                    </div>

                    <div className="p-6 sm:p-7">
                      <h2 className="font-display text-2xl font-extrabold text-foreground">
                        {cat.name}
                      </h2>
                      <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                        {cat.description}
                      </p>

                      {linkedServices.length > 0 ? (
                        <div className="mt-5 border-t pt-4">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                            Included Services ({linkedServices.length})
                          </p>
                          <ul className="mt-2.5 space-y-2 text-xs font-semibold text-foreground">
                            {linkedServices.map((svc) => (
                              <li key={svc.id} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                                <span>
                                  {svc.title} ({svc.capacityRange})
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border-t bg-slate-50/70 px-6 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <Link
                      to="/services"
                      className="text-center text-xs font-bold text-muted-foreground hover:text-primary sm:text-left"
                    >
                      View All Services
                    </Link>
                    <Link
                      to="/trip-enquiry"
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-white hover:bg-primary-dark sm:w-auto"
                    >
                      <span>Request Category Quote</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
