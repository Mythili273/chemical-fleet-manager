import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Fuel, Milestone, Pencil, ReceiptIndianRupee, Users, Wrench } from "lucide-react";

import { useTripDialog } from "@/components/app-shell";
import { useTransport } from "@/components/transport-provider";
import { PageHeader, StatCard, TripStatusBadge } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import {
  formatDate,
  formatMoney,
  getExpenseBreakdown,
  getLorry,
  isBillableTrip,
  tripExpenses,
} from "@/lib/transport";

export const Route = createFileRoute("/expenses")({
  head: () => ({
    meta: [
      { title: "Expense Management | My Transport Manager" },
      {
        name: "description",
        content:
          "Track diesel, toll charges, driver salary, and vehicle maintenance expenses across all 3 chemical lorries.",
      },
    ],
  }),
  component: ExpensesPage,
});

function ExpensesPage() {
  const { trips, lorries } = useTransport();
  const { openTrip } = useTripDialog();
  const [selectedLorryId, setSelectedLorryId] = useState("All");

  const billableTrips = useMemo(
    () =>
      trips.filter(
        (trip) =>
          isBillableTrip(trip) && (selectedLorryId === "All" || trip.lorryId === selectedLorryId),
      ),
    [trips, selectedLorryId],
  );

  const breakdown = getExpenseBreakdown(billableTrips);

  const categoryChartData = [
    { category: "Diesel", amount: breakdown.diesel },
    { category: "Toll", amount: breakdown.toll },
    { category: "Driver Salary", amount: breakdown.driverSalary },
    { category: "Maintenance", amount: breakdown.maintenance },
    { category: "Other", amount: breakdown.other },
  ];

  const lorryExpenseData = lorries.map((lorry) => {
    const lorryTrips = trips.filter((t) => t.lorryId === lorry.id && isBillableTrip(t));
    const lorryBreakdown = getExpenseBreakdown(lorryTrips);
    return {
      lorry,
      ...lorryBreakdown,
      tripCount: lorryTrips.length,
    };
  });

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Expense Management"
        title="Fleet Operating Expenses"
        description="Monitor diesel, toll charges, driver salary and lorry maintenance costs per trip and per lorry."
        action={
          <select
            aria-label="Filter expenses by lorry"
            className="field-select sm:w-56"
            value={selectedLorryId}
            onChange={(e) => setSelectedLorryId(e.target.value)}
          >
            <option value="All">All 3 Lorries</option>
            {lorries.map((lorry) => (
              <option key={lorry.id} value={lorry.id}>
                {lorry.registration}
              </option>
            ))}
          </select>
        }
      />

      {/* 5 Expense KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Diesel"
          value={formatMoney(breakdown.diesel, true)}
          detail={`${breakdown.total ? Math.round((breakdown.diesel / breakdown.total) * 100) : 0}% of total cost`}
          icon={<Fuel className="size-5" />}
        />
        <StatCard
          label="Toll Charges"
          value={formatMoney(breakdown.toll, true)}
          detail={`${breakdown.total ? Math.round((breakdown.toll / breakdown.total) * 100) : 0}% of total cost`}
          icon={<Milestone className="size-5" />}
        />
        <StatCard
          label="Driver Salary"
          value={formatMoney(breakdown.driverSalary, true)}
          detail={`${breakdown.total ? Math.round((breakdown.driverSalary / breakdown.total) * 100) : 0}% of total cost`}
          icon={<Users className="size-5" />}
        />
        <StatCard
          label="Maintenance"
          value={formatMoney(breakdown.maintenance, true)}
          detail={`${breakdown.total ? Math.round((breakdown.maintenance / breakdown.total) * 100) : 0}% of total cost`}
          icon={<Wrench className="size-5" />}
        />
        <StatCard
          label="Total Expenses"
          value={formatMoney(breakdown.total, true)}
          detail={`Across ${billableTrips.length} active/completed trips`}
          icon={<ReceiptIndianRupee className="size-5" />}
          accent
        />
      </section>

      {/* Chart + Lorry Summary */}
      <section className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
        <article className="card-surface min-w-0 p-5 sm:p-6">
          <h2 className="font-display text-base font-bold">Expense Category Comparison</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Diesel, toll, driver salary, maintenance and other costs
          </p>
          <div className="mt-6 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                margin={{ top: 8, right: 8, left: -10, bottom: 0 }}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                <XAxis
                  dataKey="category"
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
                  dataKey="amount"
                  name="Expense"
                  fill="var(--primary)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="card-surface p-5 sm:p-6">
          <h2 className="font-display text-base font-bold">Expenses by Lorry</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Breakdown across your 3 chemical lorries
          </p>
          <div className="mt-5 space-y-3.5">
            {lorryExpenseData.map(
              ({ lorry, diesel, toll, driverSalary, maintenance, total, tripCount }) => (
                <div key={lorry.id} className="rounded-xl border bg-background/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-foreground">{lorry.registration}</p>
                      <p className="text-xs text-muted-foreground">
                        {lorry.driver.name} • {tripCount} trips
                      </p>
                    </div>
                    <p className="font-display text-base font-bold text-primary">
                      {formatMoney(total)}
                    </p>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-2 border-t pt-2.5 text-[11px]">
                    <div>
                      <p className="text-muted-foreground">Diesel</p>
                      <p className="font-bold">{formatMoney(diesel, true)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Toll</p>
                      <p className="font-bold">{formatMoney(toll, true)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Salary</p>
                      <p className="font-bold">{formatMoney(driverSalary, true)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Maint.</p>
                      <p className="font-bold">{formatMoney(maintenance, true)}</p>
                    </div>
                  </div>
                </div>
              ),
            )}
          </div>
        </article>
      </section>

      {/* Itemised Expense Register */}
      <section className="card-surface overflow-hidden">
        <div className="border-b px-5 py-4 sm:px-6">
          <h2 className="font-display text-base font-bold">Trip Expense Ledger</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Click &ldquo;Edit Expenses&rdquo; on any trip to update diesel, toll, driver salary or
            maintenance
          </p>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[960px] text-left">
            <thead>
              <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3.5">Trip &amp; Lorry</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Diesel</th>
                <th className="px-4 py-3.5 text-right">Toll</th>
                <th className="px-4 py-3.5 text-right">Driver Salary</th>
                <th className="px-4 py-3.5 text-right">Maintenance</th>
                <th className="px-4 py-3.5 text-right">Total Expense</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {billableTrips.map((trip) => {
                const lorry = getLorry(trip, lorries);
                return (
                  <tr key={trip.id} className="hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <p className="text-xs font-bold text-primary">
                        {trip.tripNumber} • {formatDate(trip.date)}
                      </p>
                      <p className="mt-1 text-sm font-semibold">{trip.chemical}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {lorry?.registration} • {trip.deliveryCompany}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <TripStatusBadge status={trip.status} />
                    </td>
                    <td className="px-4 py-4 text-right text-sm">{formatMoney(trip.diesel)}</td>
                    <td className="px-4 py-4 text-right text-sm">{formatMoney(trip.toll)}</td>
                    <td className="px-4 py-4 text-right text-sm">
                      {formatMoney(trip.driverSalary ?? 0)}
                    </td>
                    <td className="px-4 py-4 text-right text-sm">
                      {formatMoney(trip.maintenance ?? 0)}
                    </td>
                    <td className="px-4 py-4 text-right font-display text-sm font-bold text-primary">
                      {formatMoney(tripExpenses(trip))}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => openTrip(trip)}>
                        <Pencil className="size-3.5" />
                        <span>Edit</span>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="divide-y md:hidden">
          {billableTrips.map((trip) => (
            <div key={trip.id} className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary">{trip.tripNumber}</span>
                <TripStatusBadge status={trip.status} />
              </div>
              <p className="mt-2 text-sm font-bold">{trip.chemical}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-muted/60 p-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Diesel:</span>{" "}
                  <strong>{formatMoney(trip.diesel)}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Toll:</span>{" "}
                  <strong>{formatMoney(trip.toll)}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Salary:</span>{" "}
                  <strong>{formatMoney(trip.driverSalary ?? 0)}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Maint.:</span>{" "}
                  <strong>{formatMoney(trip.maintenance ?? 0)}</strong>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs font-bold text-primary">
                  Total: {formatMoney(tripExpenses(trip))}
                </span>
                <Button variant="outline" size="sm" onClick={() => openTrip(trip)}>
                  Edit Expenses
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
