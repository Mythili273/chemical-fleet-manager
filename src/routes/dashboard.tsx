import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Plus,
  Route as RouteIcon,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { useTripDialog } from "@/components/app-shell";
import { useTransport } from "@/components/transport-provider";
import { PageHeader, StatCard, TripStatusBadge, TripStatusBar } from "@/components/transport-ui";
import {
  formatDate,
  formatMoney,
  getLorry,
  getLorryAvailability,
  getMonthlySeries,
  isBillableTrip,
  tripProfit,
  type TripStatus,
} from "@/lib/transport";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard | My Transport Manager" },
      {
        name: "description",
        content:
          "Live operations dashboard showing total trips, active trips, completed trips, income, pending payments and lorry availability.",
      },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { trips, lorries, company, updateTrip } = useTransport();
  const { openAddTrip, openTrip } = useTripDialog();

  const activeTrips = trips.filter((trip) => trip.status === "In Transit");
  const completedTrips = trips.filter((trip) => trip.status === "Delivered");
  const billableTrips = trips.filter(isBillableTrip);
  const income = billableTrips.reduce((sum, trip) => sum + trip.payment, 0);
  const pendingPayments = billableTrips.filter((trip) => trip.paymentStatus === "Pending");
  const pendingPaymentAmount = pendingPayments.reduce((sum, trip) => sum + trip.payment, 0);
  const totalProfit = billableTrips.reduce((sum, trip) => sum + tripProfit(trip), 0);

  const currentTrips = trips
    .filter((trip) => trip.status === "Pending" || trip.status === "In Transit")
    .slice(0, 6);
  const monthlySeries = getMonthlySeries(trips);

  function changeStatus(id: string, tripNumber: string, status: TripStatus) {
    updateTrip(id, { status });
    toast.success(`${tripNumber} marked ${status}`);
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Operations Dashboard"
        title={`Welcome back, ${company.directorName}`}
        description="Real-time overview of total trips, active dispatches, completed deliveries, income and pending payments."
        action={
          <button
            type="button"
            onClick={openAddTrip}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary-dark"
          >
            <Plus className="size-4" />
            <span>Create Trip</span>
          </button>
        }
      />

      {/* 5 Core KPI Cards */}
      <section
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        aria-label="Business summary"
      >
        <StatCard
          label="Total Trips"
          value={String(trips.length)}
          detail={`${trips.filter((t) => t.status === "Pending").length} pending dispatch`}
          icon={<RouteIcon className="size-5" />}
          trend="up"
        />
        <StatCard
          label="Active Trips"
          value={String(activeTrips.length)}
          detail="Lorries currently in transit"
          icon={<Truck className="size-5" />}
        />
        <StatCard
          label="Completed Trips"
          value={String(completedTrips.length)}
          detail={`${trips.length ? Math.round((completedTrips.length / trips.length) * 100) : 0}% completion rate`}
          icon={<CheckCircle2 className="size-5" />}
          trend="up"
        />
        <StatCard
          label="Total Income"
          value={formatMoney(income, true)}
          detail={`${formatMoney(totalProfit, true)} net profit`}
          icon={<CircleDollarSign className="size-5" />}
          trend="up"
          accent
        />
        <StatCard
          label="Pending Payments"
          value={formatMoney(pendingPaymentAmount, true)}
          detail={`${pendingPayments.length} invoices awaiting`}
          icon={<Wallet className="size-5" />}
        />
      </section>

      {/* Status Bar */}
      <TripStatusBar trips={trips} />

      {/* Chart + Fleet Availability */}
      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.75fr)]">
        <article className="card-surface min-w-0 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold">Income &amp; Net Profit Trend</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Monthly performance across scheduled and completed chemical loads
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-primary" />
                Income
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-chart-2" />
                Profit
              </span>
            </div>
          </div>

          <div className="mt-6 h-[280px] w-full">
            {monthlySeries.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 p-6 text-center text-sm text-muted-foreground">
                No trip revenue recorded yet. Add a shipment to view monthly income and profit
                trends.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.24} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    tickFormatter={(value: number) => `₹${Math.round(value / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "12px",
                      boxShadow: "var(--shadow-float)",
                      fontSize: "12px",
                    }}
                    formatter={(value) => formatMoney(Number(value))}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="var(--primary)"
                    strokeWidth={2.5}
                    fill="url(#incomeFill)"
                    activeDot={{ r: 5 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    name="Profit"
                    stroke="var(--chart-2)"
                    strokeWidth={2}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="card-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold">Lorry Availability</h2>
              <p className="mt-1 text-xs text-muted-foreground">Live status of all 3 tankers</p>
            </div>
            <Link to="/fleet" className="text-xs font-bold text-primary hover:underline">
              Manage
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {lorries.map((lorry) => {
              const { status, currentTrip, nextTrip } = getLorryAvailability(lorry.id, trips);
              return (
                <div key={lorry.id} className="rounded-xl border bg-background/50 p-3.5">
                  <div className="flex items-start gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                      <Truck className="size-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold">{lorry.registration}</p>
                        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-muted-foreground">
                          <span
                            className={`size-2 rounded-full ${
                              status === "On Trip"
                                ? "bg-primary animate-pulse"
                                : status === "Scheduled"
                                  ? "bg-warning"
                                  : "bg-success"
                            }`}
                          />
                          {status}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {currentTrip
                          ? `${currentTrip.chemical} → ${currentTrip.deliveryCompany}`
                          : nextTrip
                            ? `Next: ${nextTrip.deliveryCompany}`
                            : `${lorry.driver.name} • Ready`}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between rounded-xl bg-secondary px-4 py-3">
            <div>
              <p className="text-xs text-muted-foreground">Fleet utilisation</p>
              <p className="mt-0.5 text-sm font-bold text-secondary-foreground">
                {activeTrips.length} of 3 on the road
              </p>
            </div>
            <span className="font-display text-xl font-bold text-primary">
              {Math.round((activeTrips.length / 3) * 100)}%
            </span>
          </div>
        </article>
      </section>

      {/* Current Active & Upcoming Trips */}
      <section className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-base font-bold">Active &amp; Upcoming Trips</h2>
            <p className="mt-1 text-xs text-muted-foreground">Update trip progress in real time</p>
          </div>
          <Link
            to="/trips"
            className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            View all trips <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[880px] text-left">
            <thead>
              <tr className="border-b bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="px-6 py-3">Trip &amp; Chemical</th>
                <th className="px-4 py-3">Pickup → Delivery</th>
                <th className="px-4 py-3">Lorry &amp; Driver</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {currentTrips.map((trip) => {
                const lorry = getLorry(trip, lorries);
                return (
                  <tr key={trip.id} className="hover:bg-muted/25">
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-primary">{trip.tripNumber}</p>
                      <p className="mt-1 text-sm font-semibold">{trip.chemical}</p>
                    </td>
                    <td className="max-w-[240px] px-4 py-4">
                      <p className="truncate text-sm">
                        {trip.pickupCompany} → {trip.deliveryCompany}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {trip.quantity.toLocaleString("en-IN")} {trip.unit} •{" "}
                        {formatMoney(trip.payment)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm font-medium">{lorry?.registration}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{lorry?.driver.name}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm">{formatDate(trip.date)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <TripStatusBadge status={trip.status} />
                        <select
                          aria-label={`Update ${trip.tripNumber} status`}
                          className="h-8 rounded-lg border bg-card px-2 text-xs font-semibold outline-none focus:border-primary"
                          value={trip.status}
                          onChange={(event) =>
                            changeStatus(trip.id, trip.tripNumber, event.target.value as TripStatus)
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Transit">In Transit</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openTrip(trip)}
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="divide-y md:hidden">
          {currentTrips.map((trip) => (
            <div key={trip.id} className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary">{trip.tripNumber}</span>
                <TripStatusBadge status={trip.status} />
              </div>
              <p className="mt-2 text-sm font-bold">{trip.chemical}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {trip.pickupCompany} → {trip.deliveryCompany} • {formatDate(trip.date)}
              </p>
              <select
                aria-label={`Update ${trip.tripNumber} status`}
                className="field-select mt-3"
                value={trip.status}
                onChange={(event) =>
                  changeStatus(trip.id, trip.tripNumber, event.target.value as TripStatus)
                }
              >
                <option value="Pending">Pending</option>
                <option value="In Transit">In Transit</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <button
                type="button"
                onClick={() => openTrip(trip)}
                className="mt-3 flex items-center gap-1 text-xs font-bold text-primary"
              >
                View trip details <ArrowRight className="size-3.5" />
              </button>
            </div>
          ))}
        </div>

        {currentTrips.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            <Clock3 className="mx-auto mb-3 size-6 text-primary" />
            No pending or active trips. Your fleet is ready for a new assignment.
          </div>
        ) : null}
      </section>
    </div>
  );
}
