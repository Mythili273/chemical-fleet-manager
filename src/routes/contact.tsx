import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldAlert,
} from "lucide-react";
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
  const { company, addContactMessage } = useTransport();
  const [submitted, setSubmitted] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");
  const [error, setError] = useState("");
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
    setError("");

    const cleanName = form.name.trim();
    const cleanPhone = form.phone.trim();
    const cleanEmail = form.email.trim();
    const cleanSubject = form.subject.trim();
    const cleanMessage = form.message.trim();

    if (cleanName.length < 2) {
      const msg = "Please enter your full name.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (cleanPhone.replace(/\D/g, "").length < 10) {
      const msg = "Please enter a valid 10-digit phone number.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = "Please enter a valid email address.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (!cleanSubject) {
      const msg = "Please enter a subject for your message.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (cleanMessage.length < 10) {
      const msg = "Please enter a message of at least 10 characters.";
      setError(msg);
      toast.error(msg);
      return;
    }

    const saved = addContactMessage({
      name: cleanName,
      companyName: form.companyName.trim(),
      phone: cleanPhone,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
    });
    setSubmittedRef(saved.reference);
    setSubmitted(true);
    toast.success(`Message ${saved.reference} received`, {
      description: `Thank you, ${cleanName}. Our team will get back to you shortly.`,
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

                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                    <Mail className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Email
                    </p>
                    <a
                      href={`mailto:${company.email}`}
                      className="mt-0.5 block break-all font-bold text-foreground hover:text-primary"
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
              <div className="mt-4 flex flex-col gap-2.5 border-t border-white/15 pt-4 sm:flex-row sm:flex-wrap">
                <a
                  href="https://wa.me/917339365686?text=Hello!%20I%20am%20interested%20in%20your%20transport%20services."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 sm:w-auto"
                >
                  <MessageCircle className="size-3.5" />
                  <span>WhatsApp Dispatch</span>
                </a>
                <a
                  href={`tel:${company.phone.replace(/\s/g, "")}`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20 sm:w-auto"
                >
                  <Phone className="size-3.5" />
                  <span>{company.phone}</span>
                </a>
              </div>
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
                {submittedRef ? (
                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-primary">
                    Reference: {submittedRef}
                  </p>
                ) : null}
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
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">
                    Send Us a Message
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Questions about annual chemical freight contracts, tanker specs, or billing?
                    Write to us below.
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

                <Button type="submit" size="lg" className="w-full sm:w-auto">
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
