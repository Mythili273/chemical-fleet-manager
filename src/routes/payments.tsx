import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, CircleDollarSign, Clock3, WalletCards } from "lucide-react";
import { toast } from "sonner";

import { useTripDialog } from "@/components/app-shell";
import { useTransport } from "@/components/transport-provider";
import { PageHeader, PaymentBadge, StatCard, TripStatusBadge } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import { formatDate, formatMoney, isBillableTrip, type PaymentStatus } from "@/lib/transport";

export const Route = createFileRoute("/payments")({
  head: () => ({
    meta: [
      { title: "Payments | My Transport Manager" },
      {
        name: "description",
        content: "Track fixed trip payments, paid collections and pending balances.",
      },
    ],
  }),
  component: PaymentsPage,
});

function PaymentsPage() {
  const { trips, updateTrip } = useTransport();
  const { openTrip } = useTripDialog();
  const [filter, setFilter] = useState<"All" | PaymentStatus>("All");

  const billableTrips = trips.filter(isBillableTrip);
  const pending = billableTrips.filter((trip) => trip.paymentStatus === "Pending");
  const paid = billableTrips.filter((trip) => trip.paymentStatus === "Received");
  const pendingAmount = pending.reduce((sum, trip) => sum + trip.payment, 0);
  const paidAmount = paid.reduce((sum, trip) => sum + trip.payment, 0);
  const total = pendingAmount + paidAmount;

  const filtered =
    filter === "All"
      ? billableTrips
      : billableTrips.filter((trip) => trip.paymentStatus === filter);

  function markPaid(id: string, tripNumber: string) {
    updateTrip(id, { paymentStatus: "Received" });
    toast.success(`${tripNumber} marked as Paid`, {
      description: "Paid and pending payment totals have been updated.",
    });
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Payment Section"
        title="Paid &amp; Pending Payments"
        description="Track fixed trip billing, collected payments and outstanding invoices awaiting settlement."
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Pending Payments"
          value={formatMoney(pendingAmount, true)}
          detail={`${pending.length} trips awaiting payment`}
          icon={<Clock3 className="size-5" />}
        />
        <StatCard
          label="Paid Payments"
          value={formatMoney(paidAmount, true)}
          detail={`${paid.length} trips settled`}
          icon={<WalletCards className="size-5" />}
          trend="up"
        />
        <StatCard
          label="Collection Rate"
          value={`${total ? Math.round((paidAmount / total) * 100) : 0}%`}
          detail={`${formatMoney(total, true)} total billed revenue`}
          icon={<CircleDollarSign className="size-5" />}
          accent
        />
      </section>

      <section className="card-surface overflow-hidden">
        <div className="flex flex-col gap-4 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold">Payment Register</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Fixed trip amounts for {billableTrips.length} active &amp; delivered trips
            </p>
          </div>
          <div className="flex rounded-xl bg-muted p-1">
            {(
              [
                { value: "All", label: "All" },
                { value: "Received", label: "Paid" },
                { value: "Pending", label: "Pending" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`flex-1 rounded-lg px-4 py-2 text-xs font-bold transition-colors sm:flex-none ${
                  filter === item.value
                    ? "bg-card text-primary shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3.5">Trip &amp; Customer</th>
                <th className="px-4 py-3.5">Trip Date</th>
                <th className="px-4 py-3.5">Delivery Status</th>
                <th className="px-4 py-3.5 text-right">Fixed Trip Amount</th>
                <th className="px-4 py-3.5">Payment Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((trip) => (
                <tr key={trip.id} className="hover:bg-muted/30">
                  <td className="px-5 py-4">
                    <p className="text-xs font-bold text-primary">{trip.tripNumber}</p>
                    <p className="mt-1 text-sm font-semibold">{trip.deliveryCompany}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{trip.chemical}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm">{formatDate(trip.date)}</td>
                  <td className="px-4 py-4">
                    <TripStatusBadge status={trip.status} />
                  </td>
                  <td className="px-4 py-4 text-right font-display text-sm font-bold">
                    {formatMoney(trip.payment)}
                  </td>
                  <td className="px-4 py-4">
                    <PaymentBadge status={trip.paymentStatus} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => openTrip(trip)}>
                        Details
                      </Button>
                      {trip.paymentStatus === "Pending" ? (
                        <Button size="sm" onClick={() => markPaid(trip.id, trip.tripNumber)}>
                          <Check />
                          Mark Paid
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y md:hidden">
          {filtered.map((trip) => (
            <article key={trip.id} className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary">{trip.tripNumber}</span>
                <PaymentBadge status={trip.paymentStatus} />
              </div>
              <p className="mt-2 text-sm font-bold">{trip.deliveryCompany}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {trip.chemical} • {formatDate(trip.date)}
              </p>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-muted/60 p-3">
                <span className="text-xs text-muted-foreground">Fixed trip amount</span>
                <span className="font-display font-bold">{formatMoney(trip.payment)}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openTrip(trip)}
                >
                  Details
                </Button>
                {trip.paymentStatus === "Pending" ? (
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => markPaid(trip.id, trip.tripNumber)}
                  >
                    <Check />
                    Mark Paid
                  </Button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
