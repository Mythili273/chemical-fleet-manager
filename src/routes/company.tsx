import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, RotateCcw, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { useTransport } from "@/components/transport-provider";
import { PageHeader } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/company")({
  head: () => ({
    meta: [
      { title: "Company Details | My Transport Manager" },
      {
        name: "description",
        content:
          "Manage your chemical transportation company profile, GSTIN, PESO hazmat permit, address, and contact details.",
      },
    ],
  }),
  component: CompanyDetailsPage,
});

function CompanyDetailsPage() {
  const { company, updateCompany, resetSampleData, lorries, trips } = useTransport();
  const [form, setForm] = useState(company);

  useEffect(() => {
    setForm(company);
  }, [company]);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateCompany(form);
    toast.success("Company details saved", {
      description: "Header, footer, about, and contact pages now reflect your changes.",
    });
  }

  function handleReset() {
    resetSampleData();
    toast.info("Sample transport data restored", {
      description: "Trips, lorries, and company defaults have been reset.",
    });
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Organization Profile"
        title="Company Details &amp; Compliance"
        description="Update business registration, PESO hazmat permit, and dispatch contact details displayed across the website."
        action={
          <Button type="button" variant="outline" onClick={handleReset}>
            <RotateCcw className="size-4" />
            <span>Reset Sample Data</span>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="space-y-4">
          <article className="hero-surface rounded-2xl p-6 text-white">
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-2xl bg-white/15">
                <Building2 className="size-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold">{company.name}</h2>
                <p className="text-xs text-blue-100">{company.brandSubtitle}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-blue-100">{company.tagline}</p>

            <div className="mt-5 space-y-2 border-t border-white/15 pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-blue-200">Director / Owner</span>
                <span className="font-bold">{company.directorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-200">GSTIN</span>
                <span className="font-bold">{company.gstin}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-200">PESO Permit</span>
                <span className="font-bold">{company.hazmatPermit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-200">Fleet Size</span>
                <span className="font-bold">{lorries.length} Tanker Lorries</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-200">Recorded Trips</span>
                <span className="font-bold">{trips.length} Trips</span>
              </div>
            </div>
          </article>

          <article className="card-surface p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-primary">
              <ShieldCheck className="size-4" />
              <span>Regulatory &amp; Safety Notice</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Changes made here automatically update your website header, footer, About page, and
              Contact dispatch details.
            </p>
          </article>
        </section>

        <section className="card-surface p-6 sm:p-8">
          <form onSubmit={handleSave} className="space-y-5">
            <h2 className="font-display text-lg font-bold text-foreground">Edit Company Profile</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="comp-name" className="form-label">
                  Company Name
                </label>
                <Input
                  id="comp-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-sub" className="form-label">
                  Portal Subtitle
                </label>
                <Input
                  id="comp-sub"
                  required
                  value={form.brandSubtitle}
                  onChange={(e) => setForm({ ...form, brandSubtitle: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="comp-tagline" className="form-label">
                  Business Tagline
                </label>
                <Input
                  id="comp-tagline"
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-director" className="form-label">
                  Director / Owner Name
                </label>
                <Input
                  id="comp-director"
                  required
                  value={form.directorName}
                  onChange={(e) => setForm({ ...form, directorName: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-year" className="form-label">
                  Established Year
                </label>
                <Input
                  id="comp-year"
                  required
                  value={form.establishedYear}
                  onChange={(e) => setForm({ ...form, establishedYear: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-gstin" className="form-label">
                  GSTIN
                </label>
                <Input
                  id="comp-gstin"
                  required
                  value={form.gstin}
                  onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-permit" className="form-label">
                  PESO Hazmat Permit No.
                </label>
                <Input
                  id="comp-permit"
                  required
                  value={form.hazmatPermit}
                  onChange={(e) => setForm({ ...form, hazmatPermit: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-phone" className="form-label">
                  Dispatch Phone
                </label>
                <Input
                  id="comp-phone"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-emergency" className="form-label">
                  24/7 Emergency Phone
                </label>
                <Input
                  id="comp-emergency"
                  required
                  value={form.emergencyPhone}
                  onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-email" className="form-label">
                  Official Email
                </label>
                <Input
                  id="comp-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-hours" className="form-label">
                  Working Hours
                </label>
                <Input
                  id="comp-hours"
                  required
                  value={form.workingHours}
                  onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-address" className="form-label">
                  Street Address
                </label>
                <Input
                  id="comp-address"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="comp-city" className="form-label">
                  City, State &amp; PIN
                </label>
                <Input
                  id="comp-city"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end border-t pt-4">
              <Button type="submit">
                <Save className="size-4" />
                <span>Save Company Details</span>
              </Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
