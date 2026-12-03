import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { useTransport } from "@/components/transport-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us | ChemLine Logistics" },
      {
        name: "description",
        content:
          "Contact ChemLine Logistics for chemical tanker transport enquiries, office address, dispatch phone, and email.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { company } = useTransport();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    companyName: "",
    phone: "",
    email: "",
    subject: "",
    message: "",
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    toast.success("Message received", {
      description: `Thank you, ${form.name}. Our team will get back to you shortly.`,
    });
  }

  return (
    <div className="page-enter">
      {/* Page Banner */}
      <section className="hero-surface py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">Contact Us</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Speak With Our Chemical Transport Team
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
            Reach our Ranipet &amp; Chennai dispatch office for contract enquiries, fleet
            availability, or general corporate support.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Contact Information Cards */}
          <div className="space-y-5">
            <article className="card-surface p-6 sm:p-7">
              <h2 className="font-display text-xl font-bold text-foreground">
                {company.name} Headquarters
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">{company.tagline}</p>

              <div className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                    <Phone className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Phone
                    </p>
                    <a
                      href={`tel:${company.phone.replace(/\s/g, "")}`}
                      className="mt-0.5 block font-bold text-foreground hover:text-primary"
                    >
                      {company.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                    <Mail className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Email
                    </p>
                    <a
                      href={`mailto:${company.email}`}
                      className="mt-0.5 block font-bold text-foreground hover:text-primary"
                    >
                      {company.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                    <MapPin className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Office &amp; Tanker Yard Address
                    </p>
                    <p className="mt-0.5 font-medium text-foreground">
                      {company.address}, {company.city}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                    <Clock className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Working Hours
                    </p>
                    <p className="mt-0.5 font-medium text-foreground">{company.workingHours}</p>
                  </div>
                </div>
              </div>
            </article>

            <article className="rounded-2xl bg-[#0B1D3A] p-6 text-white">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-300">
                <ShieldAlert className="size-4" />
                <span>24/7 Emergency Hazmat Helpline</span>
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold">{company.emergencyPhone}</p>
              <p className="mt-1.5 text-xs leading-5 text-slate-300">
                Immediate coordination for active chemical tankers, route emergencies, and plant
                gate clearance.
              </p>
            </article>
          </div>

          {/* Contact Form */}
          <div className="card-surface p-6 sm:p-8">
            {submitted ? (
              <div className="grid place-items-center py-12 text-center">
                <div className="grid size-14 place-items-center rounded-2xl bg-success-soft text-success">
                  <CheckCircle2 className="size-7" />
                </div>
                <h2 className="mt-4 font-display text-xl font-bold">Thank You for Contacting Us</h2>
                <p className="mt-2 max-w-md text-sm text-muted-foreground">
                  We have received your message regarding{" "}
                  <strong>{form.subject || "your enquiry"}</strong>. Our coordinator will reply to{" "}
                  <strong>{form.email}</strong> shortly.
                </p>
                <Button
                  className="mt-6"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: "",
                      companyName: "",
                      phone: "",
                      email: "",
                      subject: "",
                      message: "",
                    });
                  }}
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">
                    Send Us a Message
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Questions about annual chemical freight contracts, tanker specs, or billing?
                    Write to us below.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="form-label">
                      Your Name *
                    </label>
                    <Input
                      id="contact-name"
                      required
                      placeholder="Full name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-company" className="form-label">
                      Company Name
                    </label>
                    <Input
                      id="contact-company"
                      placeholder="e.g. Apex Agro Solutions"
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="form-label">
                      Phone Number *
                    </label>
                    <Input
                      id="contact-phone"
                      required
                      type="tel"
                      placeholder="+91 98430 00000"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="form-label">
                      Email Address *
                    </label>
                    <Input
                      id="contact-email"
                      required
                      type="email"
                      placeholder="you@company.in"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="form-label">
                    Subject *
                  </label>
                  <Input
                    id="contact-subject"
                    required
                    placeholder="e.g. Annual Contract for Caustic Soda Transport"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="form-label">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    placeholder="Tell us about your transport requirements..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm shadow-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/10"
                  />
                </div>

                <Button type="submit" size="lg">
                  <Send className="size-4" />
                  <span>Send Message</span>
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
