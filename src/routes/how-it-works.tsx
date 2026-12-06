import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  FileCheck2,
  ShieldCheck,
  Truck,
} from "lucide-react";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works | ChemLine Logistics" },
      {
        name: "description",
        content:
          "Step-by-step chemical transportation workflow: Loading Company to Lorry Transportation to Delivery Company.",
      },
    ],
  }),
  component: HowItWorksPage,
});

const stages = [
  {
    step: "Step 01",
    icon: Factory,
    title: "Loading Company",
    subtitle: "Plant Gate Inspection & Sealed Loading",
    description:
      "Once your trip is scheduled, our assigned tanker lorry reports directly to the loading chemical plant. Before a single litre is loaded, our driver and plant safety officer complete compatibility, cleanliness, and gasket checks.",
    checklist: [
      "Tanker washout & chemical grade compatibility check",
      "MSDS, TREM Card & PESO permit verification",
      "Tamper-evident valve and top-manway sealing",
    ],
  },
  {
    step: "Step 02",
    icon: Truck,
    title: "Lorry Transportation",
    subtitle: "Certified Highway Transit Across Industrial Corridors",
    description:
      "Your sealed consignment travels non-stop in one of our 3 dedicated chemical lorries driven by an experienced hazmat-certified driver. Our control desk monitors highway movement and toll clearances.",
    checklist: [
      "100% dedicated load with zero transshipment",
      "Hazmat emergency spill kit & PPE carried on board",
      "24/7 dispatch phone & route support",
    ],
  },
  {
    step: "Step 03",
    icon: Building2,
    title: "Delivery Company",
    subtitle: "Controlled Unloading & Fixed-Rate Settlement",
    description:
      "On arrival at the receiving company, seals are verified together with the plant receiver before controlled unloading. Weight/volume confirmation and Proof of Delivery (POD) complete the trip.",
    checklist: [
      "Seal integrity check & controlled valve unloading",
      "Signed delivery receipt (POD) at factory gate",
      "Transparent fixed-rate trip billing",
    ],
  },
];

function HowItWorksPage() {
  return (
    <div className="page-enter">
      {/* Page Banner */}
      <section className="hero-surface py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">Our Workflow</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            How Chemical Transportation Works
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
            A clear, disciplined three-stage process connecting your loading company directly to
            your delivery company with full safety documentation.
          </p>
        </div>
      </section>

      {/* Visual Flow Strip */}
      <section className="border-b bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
            <div className="flex items-center gap-3 rounded-2xl border bg-secondary/50 p-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-white">
                <Factory className="size-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  Stage 01
                </p>
                <p className="font-display text-base font-bold">Loading Company</p>
              </div>
            </div>

            <ArrowRight className="mx-auto hidden size-6 text-primary md:block" />

            <div className="flex items-center gap-3 rounded-2xl border bg-secondary/50 p-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#0B1D3A] text-white">
                <Truck className="size-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  Stage 02
                </p>
                <p className="font-display text-base font-bold">Lorry Transportation</p>
              </div>
            </div>

            <ArrowRight className="mx-auto hidden size-6 text-primary md:block" />

            <div className="flex items-center gap-3 rounded-2xl border bg-secondary/50 p-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-white">
                <Building2 className="size-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  Stage 03
                </p>
                <p className="font-display text-base font-bold">Delivery Company</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed 3-Stage Breakdown */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {stages.map((stage) => (
            <article key={stage.step} className="card-surface flex flex-col justify-between p-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
                    {stage.step}
                  </span>
                  <div className="grid size-11 place-items-center rounded-xl bg-primary text-white">
                    <stage.icon className="size-5" />
                  </div>
                </div>

                <h2 className="mt-5 font-display text-xl font-bold text-foreground">
                  {stage.title}
                </h2>
                <p className="mt-1 text-xs font-bold text-primary">{stage.subtitle}</p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{stage.description}</p>
              </div>

              <ul className="mt-6 space-y-2.5 border-t pt-5 text-xs font-semibold text-foreground">
                {stage.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Plant Loading Photography & Compliance Section */}
      <section className="border-t bg-white py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="overflow-hidden rounded-3xl border shadow-lg">
            <img
              src="/images/chemical-plant-loading.jpg"
              alt="Chemical plant tanker loading inspection"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Documentation &amp; Care
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-foreground">
              Complete Safety &amp; Delivery Documentation on Every Trip
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              From weighbridge slips at the loading company to signed receipts at the delivery
              plant, our team maintains clean paperwork and fixed-rate transparency.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { icon: ClipboardCheck, label: "Pre-Trip Valve Checklist" },
                { icon: FileCheck2, label: "MSDS & TREM Documentation" },
                { icon: ShieldCheck, label: "PESO Tanker Compliance" },
                { icon: Truck, label: "Direct Unloading Support" },
              ].map((feat) => (
                <div
                  key={feat.label}
                  className="flex items-center gap-2.5 rounded-xl border bg-slate-50 px-4 py-3 text-xs font-bold text-foreground"
                >
                  <feat.icon className="size-4 text-primary" />
                  <span>{feat.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to="/trip-enquiry"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-white hover:bg-primary-dark sm:w-auto"
              >
                <span>Book a Chemical Trip</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border bg-white px-5 text-sm font-bold text-foreground hover:bg-secondary hover:text-primary sm:w-auto"
              >
                <span>Talk to Dispatch</span>
              </Link>
              <Link
                to="/shipments"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border bg-white px-5 text-sm font-bold text-primary hover:bg-secondary sm:w-auto"
              >
                <span>Track Shipment Status</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
