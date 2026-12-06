import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw, Save, Upload } from "lucide-react";
import { toast } from "sonner";

import { AdminReadOnlyBanner } from "@/components/admin/admin-ui";
import { useTransport } from "@/components/transport-provider";
import { PageHeader } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  handleLocalImageError,
  normalizeLocalImagePath,
  type CompanyDetails,
  type WebsiteContent,
} from "@/lib/transport";

export const Route = createFileRoute("/admin/content")({
  component: AdminContentPage,
});

function AdminContentPage() {
  const {
    websiteContent,
    company,
    adminPermissions,
    updateWebsiteContent,
    resetWebsiteContent,
    updateCompany,
  } = useTransport();

  const [contentForm, setContentForm] = useState<WebsiteContent>(websiteContent);
  const [companyForm, setCompanyForm] = useState<CompanyDetails>(company);

  const canEdit = adminPermissions.canManageContent;

  useEffect(() => {
    setContentForm(websiteContent);
  }, [websiteContent]);

  useEffect(() => {
    setCompanyForm(company);
  }, [company]);

  function handleImageUpload(
    field: "heroImage" | "introImage",
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Please select an image under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setContentForm((prev) => ({ ...prev, [field]: reader.result as string }));
        toast.success(`Uploaded image ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!contentForm.heroTitle.trim()) {
      toast.error("Hero title cannot be empty.");
      return;
    }
    updateWebsiteContent(contentForm);
    updateCompany(companyForm);
    toast.success("Website content & company details updated");
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="CMS & Branding"
        title="Website Content Management"
        description="Update homepage hero banners, promotional copy, images, and corporate contact details without modifying code."
        action={
          canEdit ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                resetWebsiteContent();
                toast.info("Restored default homepage banners and copy");
              }}
            >
              <RotateCcw className="size-4" />
              <span>Reset Banners</span>
            </Button>
          ) : undefined
        }
      />

      {!canEdit ? <AdminReadOnlyBanner moduleName="Website Content" /> : null}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-2">
          {/* Homepage Hero Banner */}
          <section className="card-surface space-y-4 p-5 sm:p-6">
            <div>
              <h2 className="font-display text-base font-bold">Homepage Hero Banner</h2>
              <p className="text-xs text-muted-foreground">
                Controls the top hero section, CTA text, and background tanker banner on /
              </p>
            </div>

            <div>
              <label className="form-label">Hero Badge</label>
              <Input
                disabled={!canEdit}
                value={contentForm.heroBadge}
                onChange={(e) => setContentForm({ ...contentForm, heroBadge: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Hero Headline</label>
              <Input
                required
                disabled={!canEdit}
                value={contentForm.heroTitle}
                onChange={(e) => setContentForm({ ...contentForm, heroTitle: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Hero Subtitle</label>
              <textarea
                rows={3}
                disabled={!canEdit}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary disabled:opacity-60"
                value={contentForm.heroSubtitle}
                onChange={(e) => setContentForm({ ...contentForm, heroSubtitle: e.target.value })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="form-label">Primary CTA Button Text</label>
                <Input
                  disabled={!canEdit}
                  value={contentForm.heroCtaText}
                  onChange={(e) => setContentForm({ ...contentForm, heroCtaText: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Services Heading</label>
                <Input
                  disabled={!canEdit}
                  value={contentForm.servicesSectionTitle}
                  onChange={(e) =>
                    setContentForm({ ...contentForm, servicesSectionTitle: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label className="form-label">Hero Banner Image (URL or Upload)</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  disabled={!canEdit}
                  value={contentForm.heroImage}
                  onChange={(e) => setContentForm({ ...contentForm, heroImage: e.target.value })}
                />
                {canEdit ? (
                  <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold hover:bg-muted">
                    <Upload className="size-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload("heroImage", e)}
                    />
                  </label>
                ) : null}
              </div>
              {contentForm.heroImage ? (
                <div className="mt-3 space-y-2">
                  <img
                    src={normalizeLocalImagePath(
                      contentForm.heroImage,
                      "/images/hero-chemical-tanker.jpg",
                    )}
                    alt="Hero banner preview"
                    onError={(e) =>
                      handleLocalImageError(e.currentTarget, "/images/hero-chemical-tanker.jpg")
                    }
                    className="h-32 w-full rounded-xl border object-cover"
                  />
                  {canEdit ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setContentForm((prev) => ({
                          ...prev,
                          heroImage: "/images/hero-chemical-tanker.jpg",
                        }))
                      }
                    >
                      Restore Default Banner Image
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>

          {/* Intro & Company Section */}
          <section className="card-surface space-y-4 p-5 sm:p-6">
            <div>
              <h2 className="font-display text-base font-bold">
                Company Introduction &amp; Promotional Highlights
              </h2>
              <p className="text-xs text-muted-foreground">
                Controls the homepage About &amp; Trust strip plus corporate footer info
              </p>
            </div>

            <div>
              <label className="form-label">Introduction Headline</label>
              <Input
                disabled={!canEdit}
                value={contentForm.introTitle}
                onChange={(e) => setContentForm({ ...contentForm, introTitle: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Introduction Paragraph</label>
              <textarea
                rows={3}
                disabled={!canEdit}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary disabled:opacity-60"
                value={contentForm.introDescription}
                onChange={(e) =>
                  setContentForm({ ...contentForm, introDescription: e.target.value })
                }
              />
            </div>

            <div>
              <label className="form-label">Introduction Photo (URL or Upload)</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  disabled={!canEdit}
                  value={contentForm.introImage}
                  onChange={(e) => setContentForm({ ...contentForm, introImage: e.target.value })}
                />
                {canEdit ? (
                  <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold hover:bg-muted">
                    <Upload className="size-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload("introImage", e)}
                    />
                  </label>
                ) : null}
              </div>
              {contentForm.introImage ? (
                <div className="mt-3 space-y-2">
                  <img
                    src={normalizeLocalImagePath(
                      contentForm.introImage,
                      "/images/chemical-plant-loading.jpg",
                    )}
                    alt="Intro section preview"
                    onError={(e) =>
                      handleLocalImageError(e.currentTarget, "/images/chemical-plant-loading.jpg")
                    }
                    className="h-32 w-full rounded-xl border object-cover"
                  />
                  {canEdit ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setContentForm((prev) => ({
                          ...prev,
                          introImage: "/images/chemical-plant-loading.jpg",
                        }))
                      }
                    >
                      Restore Default Intro Photo
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
              <div>
                <label className="form-label">Company Name</label>
                <Input
                  disabled={!canEdit}
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Dispatch Phone</label>
                <Input
                  disabled={!canEdit}
                  value={companyForm.phone}
                  onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Email Address</label>
                <Input
                  type="email"
                  disabled={!canEdit}
                  value={companyForm.email}
                  onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">24/7 Hazmat Control Phone</label>
                <Input
                  disabled={!canEdit}
                  value={companyForm.emergencyPhone}
                  onChange={(e) =>
                    setCompanyForm({ ...companyForm, emergencyPhone: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className="form-label">Office Address</label>
                <Input
                  disabled={!canEdit}
                  value={companyForm.address}
                  onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Trust Banner Strip */}
        <section className="card-surface p-5 sm:p-6">
          <h2 className="font-display text-base font-bold">
            Promotional Trust Highlights (4 Slots)
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {contentForm.trustHighlights.map((item, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border bg-slate-50/70 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  Highlight 0{idx + 1}
                </p>
                <Input
                  disabled={!canEdit}
                  placeholder="Headline"
                  value={item.value}
                  onChange={(e) => {
                    const next = [...contentForm.trustHighlights];
                    next[idx] = { ...item, value: e.target.value };
                    setContentForm({ ...contentForm, trustHighlights: next });
                  }}
                />
                <Input
                  disabled={!canEdit}
                  placeholder="Supporting subtitle"
                  value={item.label}
                  onChange={(e) => {
                    const next = [...contentForm.trustHighlights];
                    next[idx] = { ...item, label: e.target.value };
                    setContentForm({ ...contentForm, trustHighlights: next });
                  }}
                />
              </div>
            ))}
          </div>
        </section>

        {canEdit ? (
          <div className="flex justify-end">
            <Button type="submit" size="lg">
              <Save className="size-4" />
              <span>Save Website Content</span>
            </Button>
          </div>
        ) : null}
      </form>
    </div>
  );
}
