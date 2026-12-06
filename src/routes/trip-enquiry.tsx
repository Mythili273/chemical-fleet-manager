import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  PhoneCall,
  Send,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { useTransport } from "@/components/transport-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TripEnquiry } from "@/lib/transport";

export const Route = createFileRoute("/trip-enquiry")({
  head: () => ({
    meta: [
      { title: "Trip Enquiry | ChemLine Logistics" },
      {
        name: "description",
        content:
          "Submit a chemical transport enquiry for bulk acids, alkalis, or packaged chemical loads across our 3-lorry fleet.",
      },
    ],
  }),
  component: TripEnquiryPage,
});

const initialForm = {
  loadingCompany: "",
  loadingLocation: "",
  deliveryCompany: "",
  deliveryLocation: "",
  chemical: "",
  quantity: "",
  unit: "Litres" as "Litres" | "Kg",
  preferredLorryId: "any",
  preferredDate: new Date().toISOString().slice(0, 10),
  contactName: "",
  phone: "",
  email: "",
  notes: "",
};

function TripEnquiryPage() {
  const { lorries, company, addEnquiry, enquiries } = useTransport();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submittedEnquiry, setSubmittedEnquiry] = useState<TripEnquiry | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const qty = Number(form.quantity);
    if (
      !form.loadingCompany.trim() ||
      !form.loadingLocation.trim() ||
      !form.deliveryCompany.trim() ||
      !form.deliveryLocation.trim() ||
      !form.chemical.trim()
    ) {
      const msg =
        "Please complete loading company, delivery company, locations, and chemical name.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      const msg = "Please enter a valid cargo quantity greater than 0.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (!form.preferredDate) {
      const msg = "Please select a preferred loading date.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (form.contactName.trim().length < 2) {
      const msg = "Please enter the contact person's full name.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (form.phone.replace(/\D/g, "").length < 10) {
      const msg = "Please enter a valid 10-digit phone number.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      const msg = "Please enter a valid work email address.";
      setError(msg);
      toast.error(msg);
      return;
    }

    const created = addEnquiry({
      loadingCompany: form.loadingCompany.trim(),
      loadingLocation: form.loadingLocation.trim(),
      deliveryCompany: form.deliveryCompany.trim(),
      deliveryLocation: form.deliveryLocation.trim(),
      chemical: form.chemical.trim(),
      quantity: qty,
      unit: form.unit,
      preferredLorryId: form.preferredLorryId,
      preferredDate: form.preferredDate,
      contactName: form.contactName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      notes: form.notes.trim(),
    });
    setSubmittedEnquiry(created);
    toast.success(`Trip Enquiry ${created.reference} submitted`, {
      description: "Our dispatch team will call you shortly with fixed trip rates.",
    });
  }

  return (
    <div className="page-enter">
      {/* Page Banner */}
      <section className="hero-surface py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">Trip Enquiry</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Request a Chemical Transport Quote
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
            Provide your loading plant, delivery destination, chemical cargo, and preferred date.
            Our dispatch desk responds quickly with lorry availability and fixed trip pricing.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.75fr]">
          {/* Enquiry Form */}
          <div className="card-surface p-6 sm:p-8">
            {submittedEnquiry ? (
              <div className="grid place-items-center py-10 text-center">
                <div className="grid size-16 place-items-center rounded-2xl bg-success-soft text-success">
                  <CheckCircle2 className="size-8" />
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-widest text-primary">
                  Reference: {submittedEnquiry.reference}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-foreground">
                  Chemical Trip Enquiry Received
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Thank you, <strong>{submittedEnquiry.contactName}</strong>. We have logged your
                  request for{" "}
                  <strong>
                    {submittedEnquiry.chemical} ({submittedEnquiry.quantity.toLocaleString("en-IN")}{" "}
                    {submittedEnquiry.unit})
                  </strong>{" "}
                  from <strong>{submittedEnquiry.loadingCompany}</strong> to{" "}
                  <strong>{submittedEnquiry.deliveryCompany}</strong>.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button
                    onClick={() => {
                      setSubmittedEnquiry(null);
                      setForm(initialForm);
                    }}
                  >
                    Submit Another Enquiry
                  </Button>
                  <Link
                    to="/fleet"
                    className="inline-flex h-10 items-center rounded-xl border bg-white px-4 text-sm font-bold text-foreground hover:bg-muted"
                  >
                    View Our 3 Lorries
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">
                    Chemical Load &amp; Route Details
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Fields marked required help us verify tanker lining compatibility and quote a
                    fixed trip rate.
                  </p>
                </div>

                {error ? (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                  >
                    <AlertTriangle className="size-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="enq-loading-co" className="form-label">
                      Loading Company Name *
                    </label>
                    <Input
                      id="enq-loading-co"
                      required
                      placeholder="e.g. Shree Chem Industries"
                      value={form.loadingCompany}
                      onChange={(e) => setForm({ ...form, loadingCompany: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="enq-loading-loc" className="form-label">
                      Loading City / Industrial Zone *
                    </label>
                    <Input
                      id="enq-loading-loc"
                      required
                      placeholder="e.g. Manali, Chennai"
                      value={form.loadingLocation}
                      onChange={(e) => setForm({ ...form, loadingLocation: e.target.value })}
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-delivery-co" className="form-label">
                      Delivery Company Name *
                    </label>
                    <Input
                      id="enq-delivery-co"
                      required
                      placeholder="e.g. Apex Agro Solutions"
                      value={form.deliveryCompany}
                      onChange={(e) => setForm({ ...form, deliveryCompany: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="enq-delivery-loc" className="form-label">
                      Delivery City / Industrial Zone *
                    </label>
                    <Input
                      id="enq-delivery-loc"
                      required
                      placeholder="e.g. SIPCOT, Hosur"
                      value={form.deliveryLocation}
                      onChange={(e) => setForm({ ...form, deliveryLocation: e.target.value })}
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-chemical" className="form-label">
                      Chemical Name *
                    </label>
                    <Input
                      id="enq-chemical"
                      required
                      placeholder="e.g. Caustic Soda Lye / Sulphuric Acid"
                      value={form.chemical}
                      onChange={(e) => setForm({ ...form, chemical: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-[1fr_96px] gap-3 sm:grid-cols-[1fr_110px]">
                    <div>
                      <label htmlFor="enq-qty" className="form-label">
                        Quantity *
                      </label>
                      <Input
                        id="enq-qty"
                        required
                        min="1"
                        type="number"
                        placeholder="12000"
                        value={form.quantity}
                        onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-unit" className="form-label">
                        Unit
                      </label>
                      <select
                        id="enq-unit"
                        className="field-select"
                        value={form.unit}
                        onChange={(e) =>
                          setForm({ ...form, unit: e.target.value as "Litres" | "Kg" })
                        }
                      >
                        <option value="Litres">Litres</option>
                        <option value="Kg">Kg</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enq-lorry" className="form-label">
                      Preferred Lorry / Tanker
                    </label>
                    <select
                      id="enq-lorry"
                      className="field-select"
                      value={form.preferredLorryId}
                      onChange={(e) => setForm({ ...form, preferredLorryId: e.target.value })}
                    >
                      <option value="any">Any Suitable Available Lorry</option>
                      {lorries.map((lorry) => (
                        <option key={lorry.id} value={lorry.id}>
                          {lorry.registration} — {lorry.model} ({lorry.capacity})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enq-date" className="form-label">
                      Preferred Loading Date *
                    </label>
                    <Input
                      id="enq-date"
                      required
                      type="date"
                      value={form.preferredDate}
                      onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="border-t pt-5">
                  <h3 className="font-display text-base font-bold text-foreground">
                    Your Contact Details
                  </h3>
                  <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label htmlFor="enq-name" className="form-label">
                        Contact Name *
                      </label>
                      <Input
                        id="enq-name"
                        required
                        placeholder="Full name"
                        value={form.contactName}
                        onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-phone" className="form-label">
                        Phone Number *
                      </label>
                      <Input
                        id="enq-phone"
                        required
                        type="tel"
                        placeholder="+91 98430 00000"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="enq-email" className="form-label">
                        Work Email *
                      </label>
                      <Input
                        id="enq-email"
                        required
                        type="email"
                        placeholder="dispatch@company.in"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="enq-notes" className="form-label">
                    Additional Loading / Safety Requirements
                  </label>
                  <textarea
                    id="enq-notes"
                    rows={3}
                    placeholder="Specific concentration %, unloading pump requirement, or plant gate timing..."
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm shadow-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/10"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full sm:w-auto">
                  <Send className="size-4" />
                  <span>Submit Trip Enquiry</span>
                </Button>
              </form>
            )}
          </div>

          {/* Side Assurance Panel */}
          <aside className="space-y-5">
            <article className="card-surface p-6">
              <div className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                <FlaskConical className="size-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-foreground">
                Why Book With {company.name}?
              </h3>
              <ul className="mt-4 space-y-3 text-xs leading-5 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>PESO-certified tankers matched to chemical compatibility</span>
                </li>
                <li className="flex items-start gap-2">
                  <Truck className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>3 owned lorries — direct dispatch without broker markups</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>All-inclusive fixed trip rate quotes within 30 minutes</span>
                </li>
              </ul>
            </article>

            <article className="rounded-2xl bg-[#0B1D3A] p-6 text-white">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-300">
                <PhoneCall className="size-4" />
                <span>Direct Dispatch Desk</span>
              </div>
              <a
                href={`tel:${company.phone.replace(/\s/g, "")}`}
                className="mt-2 inline-block font-display text-xl font-extrabold transition-colors hover:text-blue-200"
              >
                {company.phone}
              </a>
              <p className="mt-1 text-xs text-slate-300">{company.workingHours}</p>
              <p className="mt-4 border-t border-white/15 pt-4 text-xs text-blue-200">
                24/7 Emergency Line:{" "}
                <strong className="text-white">{company.emergencyPhone}</strong>
              </p>
            </article>

            {enquiries.length > 0 ? (
              <article className="card-surface p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Recent Enquiries ({enquiries.length})
                </p>
                <div className="mt-3 space-y-2.5">
                  {enquiries.slice(0, 3).map((enq) => (
                    <div key={enq.id} className="rounded-xl border bg-slate-50 p-3 text-xs">
                      <p className="font-bold text-foreground">
                        {enq.reference} • {enq.chemical}
                      </p>
                      <p className="mt-0.5 text-muted-foreground">
                        {enq.loadingCompany} → {enq.deliveryCompany}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ) : null}
          </aside>
        </div>
      </section>
    </div>
  );
}
