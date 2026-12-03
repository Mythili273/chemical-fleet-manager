import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CircleDollarSign, Download, Fuel, ReceiptIndianRupee, TrendingUp } from "lucide-react";
import { toast } from "sonner";

import { useTripDialog } from "@/components/app-shell";
import { useTransport } from "@/components/transport-provider";
import { PageHeader, StatCard } from "@/components/transport-ui";
import { TripTable } from "@/components/trip-table";
import { Button } from "@/components/ui/button";
import {
  formatMoney,
  getExpenseBreakdown,
  getMonthlySeries,
  isBillableTrip,
  monthLabel,
  tripProfit,
} from "@/lib/transport";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Monthly Reports | My Transport Manager" },
      {
        name: "description",
        content:
          "Monthly income, diesel, toll, driver salary, maintenance expenses and profit charts with CSV export.",
      },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { trips, lorries } = useTransport();
  const { openTrip } = useTripDialog();

  const months = useMemo(
    () => [...new Set(trips.map((trip) => trip.date.slice(0, 7)))].sort().reverse(),
    [trips],
  );
  const [selectedMonth, setSelectedMonth] = useState(
    months[0] ?? new Date().toISOString().slice(0, 7),
  );

  const monthTrips = trips.filter((trip) => trip.date.startsWith(selectedMonth));
  const billableMonthTrips = monthTrips.filter(isBillableTrip);

  const income = billableMonthTrips.reduce((sum, trip) => sum + trip.payment, 0);
  const breakdown = getExpenseBreakdown(billableMonthTrips);
  const profit = billableMonthTrips.reduce((sum, trip) => sum + tripProfit(trip), 0);
  const received = billableMonthTrips
    .filter((trip) => trip.paymentStatus === "Received")
    .reduce((sum, trip) => sum + trip.payment, 0);

  const series = getMonthlySeries(trips);

  function exportCsv() {
    const rows = [
      [
        "Trip",
        "Date",
        "Pickup company",
        "Delivery company",
        "Chemical",
        "Quantity",
        "Unit",
        "Status",
        "Fixed payment (INR)",
        "Diesel (INR)",
        "Toll (INR)",
        "Driver Salary (INR)",
        "Maintenance (INR)",
        "Other (INR)",
        "Profit (INR)",
        "Payment status",
      ],
      ...monthTrips.map((trip) => [
        trip.tripNumber,
        trip.date,
        trip.pickupCompany,
        trip.deliveryCompany,
        trip.chemical,
        trip.quantity,
        trip.unit,
        trip.status,
        trip.payment,
        trip.diesel,
        trip.toll,
        trip.driverSalary ?? 0,
        trip.maintenance ?? 0,
        trip.other,
        tripProfit(trip),
        trip.paymentStatus === "Received" ? "Paid" : "Pending",
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `transport-report-${selectedMonth}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Monthly report downloaded", {
      description: `${monthTrips.length} trips exported for ${monthLabel(selectedMonth)}.`,
    });
  }

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Financial Reports"
        title="Monthly Income, Expenses &amp; Profit"
        description="Analyse monthly revenue, diesel, toll, driver salary, maintenance costs, and net operating profit."
        action={
          <Button onClick={exportCsv} disabled={monthTrips.length === 0}>
            <Download />
            Export CSV
          </Button>
        }
      />

      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold">Reporting Period</p>
          <p className="mt-1 text-xs text-muted-foreground">
            All summary metrics and tables below update for the selected month.
          </p>
        </div>
        <select
          aria-label="Reporting month"
          className="field-select sm:w-56"
          value={selectedMonth}
          onChange={(event) => setSelectedMonth(event.target.value)}
        >
          {months.map((month) => (
            <option key={month} value={month}>
              {monthLabel(month)}
            </option>
          ))}
        </select>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Monthly Income"
          value={formatMoney(income, true)}
          detail={`${billableMonthTrips.length} billable trips`}
          icon={<CircleDollarSign className="size-5" />}
        />
        <StatCard
          label="Monthly Expenses"
          value={formatMoney(breakdown.total, true)}
          detail="Diesel, toll, salary & maintenance"
          icon={<Fuel className="size-5" />}
        />
        <StatCard
          label="Monthly Net Profit"
          value={formatMoney(profit, true)}
          detail={`${income ? Math.round((profit / income) * 100) : 0}% operating margin`}
          icon={<TrendingUp className="size-5" />}
          trend="up"
          accent
        />
        <StatCard
          label="Paid Collections"
          value={formatMoney(received, true)}
          detail={`${formatMoney(income - received, true)} still pending`}
          icon={<ReceiptIndianRupee className="size-5" />}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(290px,0.75fr)]">
        <article className="card-surface min-w-0 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-base font-bold">
              Monthly Income, Expenses &amp; Profit Chart
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Side-by-side monthly performance across all operating months
            </p>
          </div>
          <div className="mt-6 h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={series}
                margin={{ top: 4, right: 4, left: -12, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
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
                    fontSize: "12px",
                  }}
                  formatter={(value) => formatMoney(Number(value))}
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="var(--primary)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="var(--chart-2)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="profit"
                  name="Profit"
                  fill="var(--chart-3)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-primary" />
              Income
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-chart-2" />
              Expenses
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-chart-3" />
              Profit
            </span>
          </div>
        </article>

        <article className="card-surface p-5 sm:p-6">
          <h2 className="font-display text-base font-bold">Expense Breakdown</h2>
          <p className="mt-1 text-xs text-muted-foreground">{monthLabel(selectedMonth)}</p>
          <div className="mt-6 space-y-4">
            {[
              { label: "Diesel", value: breakdown.diesel, color: "bg-primary" },
              { label: "Toll charges", value: breakdown.toll, color: "bg-chart-2" },
              { label: "Driver salary", value: breakdown.driverSalary, color: "bg-chart-3" },
              { label: "Maintenance", value: breakdown.maintenance, color: "bg-chart-4" },
              { label: "Other expenses", value: breakdown.other, color: "bg-chart-5" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium">{item.label}</span>
                  <span className="font-bold">{formatMoney(item.value)}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: `${breakdown.total ? (item.value / breakdown.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl bg-secondary p-4">
            <p className="text-xs text-muted-foreground">Average expense per trip</p>
            <p className="mt-1 font-display text-2xl font-bold text-primary">
              {formatMoney(
                billableMonthTrips.length ? breakdown.total / billableMonthTrips.length : 0,
              )}
            </p>
          </div>
        </article>
      </section>

      <section className="card-surface overflow-hidden">
        <div className="border-b px-5 py-4 sm:px-6">
          <h2 className="font-display text-base font-bold">
            {monthLabel(selectedMonth)} Trip Register
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Fixed trip amounts, itemised expenses and calculated net profit
          </p>
        </div>
        <TripTable
          trips={monthTrips}
          lorries={lorries}
          onManage={openTrip}
          emptyTitle="No trips in this month"
        />
      </section>
    </div>
  );
}
