import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, IdCard, Pencil, Phone, ShieldCheck, Truck, Users } from "lucide-react";

import { DriverFormDialog } from "@/components/driver-form-dialog";
import { useTransport } from "@/components/transport-provider";
import { PageHeader, StatCard } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import { formatMoney, getLorryAvailability, type Lorry } from "@/lib/transport";

export const Route = createFileRoute("/drivers")({
  head: () => ({
    meta: [
      { title: "Driver Details | My Transport Manager" },
      {
        name: "description",
        content:
          "View and update driver contact details, hazmat licences, assigned lorries, and trip performance.",
      },
    ],
  }),
  component: DriversPage,
});

function DriversPage() {
  const { lorries, trips } = useTransport();
  const [selectedLorry, setSelectedLorry] = useState<Lorry | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const onDutyCount = lorries.filter(
    (l) => getLorryAvailability(l.id, trips).status === "On Trip",
  ).length;

  function openEdit(lorry: Lorry) {
    setSelectedLorry(lorry);
    setDialogOpen(true);
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Driver Roster"
        title="Driver Details &amp; Licences"
        description="Manage hazmat-certified drivers assigned to each of your 3 chemical lorries."
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Drivers"
          value={String(lorries.length)}
          detail="1 dedicated driver per lorry"
          icon={<Users className="size-5" />}
        />
        <StatCard
          label="Currently On Route"
          value={String(onDutyCount)}
          detail={`${lorries.length - onDutyCount} drivers available at base`}
          icon={<Truck className="size-5" />}
        />
        <StatCard
          label="Hazmat Certified"
          value="100%"
          detail="All licences active & verified"
          icon={<ShieldCheck className="size-5" />}
          accent
        />
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        {lorries.map((lorry) => {
          const { status, lorryTrips } = getLorryAvailability(lorry.id, trips);
          const deliveredTrips = lorryTrips.filter((t) => t.status === "Delivered").length;
          const totalDriverSalary = lorryTrips.reduce((sum, t) => sum + (t.driverSalary ?? 0), 0);

          return (
            <article key={lorry.id} className="card-surface flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="grid size-12 place-items-center rounded-2xl bg-primary font-display text-base font-bold text-white">
                      {lorry.driver.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </div>
                    <div>
                      <h2 className="font-display text-base font-bold text-foreground">
                        {lorry.driver.name}
                      </h2>
                      <p className="text-xs font-semibold text-primary">
                        {lorry.driver.experience ?? "Hazmat Tanker Driver"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`status-badge ${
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

                <div className="mt-5 space-y-3 rounded-xl border bg-background/60 p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Phone className="size-3.5 text-primary" />
                      Phone
                    </span>
                    <a
                      href={`tel:${lorry.driver.phone.replace(/\s/g, "")}`}
                      className="font-bold text-foreground hover:text-primary"
                    >
                      {lorry.driver.phone}
                    </a>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <IdCard className="size-3.5 text-primary" />
                      Licence No.
                    </span>
                    <span className="font-semibold text-foreground">{lorry.driver.license}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Truck className="size-3.5 text-primary" />
                      Assigned Lorry
                    </span>
                    <span className="font-bold text-primary">{lorry.registration}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <BadgeCheck className="size-3.5 text-primary" />
                      Vehicle Model
                    </span>
                    <span className="font-medium text-foreground">{lorry.model}</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl bg-secondary/55 p-3">
                    <p className="font-display text-lg font-bold text-foreground">
                      {deliveredTrips}
                    </p>
                    <p className="text-[11px] text-muted-foreground">Completed Trips</p>
                  </div>
                  <div className="rounded-xl bg-secondary/55 p-3">
                    <p className="font-display text-lg font-bold text-primary">
                      {formatMoney(totalDriverSalary, true)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">Trip Allowances</p>
                  </div>
                </div>
              </div>

              <Button variant="outline" className="mt-5 w-full" onClick={() => openEdit(lorry)}>
                <Pencil className="size-4" />
                <span>Update Driver Details</span>
              </Button>
            </article>
          );
        })}
      </section>

      <DriverFormDialog lorry={selectedLorry} open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
