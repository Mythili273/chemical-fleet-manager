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
import { formatMoney, getMonthlySeries, monthLabel, tripExpenses, tripProfit } from "@/lib/transport";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [
    { title: "Monthly Reports | My Transport Manager" },
    { name: "description", content: "Monthly chemical transport income, diesel, toll, expenses, profit and downloadable trip reports." },
    { property: "og:title", content: "Monthly Reports | My Transport Manager" },
    { property: "og:description", content: "Understand transport profitability with clear monthly reports." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ReportsPage,
});

function ReportsPage() {
  const { trips, lorries } = useTransport();
  const { openTrip } = useTripDialog();
  const months = useMemo(() => [...new Set(trips.map((trip) => trip.date.slice(0, 7)))].sort().reverse(), [trips]);
  const [selectedMonth, setSelectedMonth] = useState(months[0] ?? new Date().toISOString().slice(0, 7));
  const monthTrips = trips.filter((trip) => trip.date.startsWith(selectedMonth));
  const income = monthTrips.reduce((sum, trip) => sum + trip.payment, 0);
  const expenses = monthTrips.reduce((sum, trip) => sum + tripExpenses(trip), 0);
  const profit = monthTrips.reduce((sum, trip) => sum + tripProfit(trip), 0);
  const received = monthTrips.filter((trip) => trip.paymentStatus === "Received").reduce((sum, trip) => sum + trip.payment, 0);
  const diesel = monthTrips.reduce((sum, trip) => sum + trip.diesel, 0);
  const toll = monthTrips.reduce((sum, trip) => sum + trip.toll, 0);
  const other = monthTrips.reduce((sum, trip) => sum + trip.other, 0);
  const series = getMonthlySeries(trips);

  function exportCsv() {
    const rows = [
      ["Trip", "Date", "Pickup company", "Delivery company", "Chemical", "Quantity", "Unit", "Status", "Fixed payment (INR)", "Diesel (INR)", "Toll (INR)", "Other (INR)", "Profit (INR)", "Payment status"],
      ...monthTrips.map((trip) => [trip.tripNumber, trip.date, trip.pickupCompany, trip.deliveryCompany, trip.chemical, trip.quantity, trip.unit, trip.status, trip.payment, trip.diesel, trip.toll, trip.other, tripProfit(trip), trip.paymentStatus]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `transport-report-${selectedMonth}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Monthly report downloaded", { description: `${monthTrips.length} trips exported for ${monthLabel(selectedMonth)}.` });
  }

  return <div className="page-enter">
    <PageHeader eyebrow="Business intelligence" title="Monthly reports" description="Review trip income, operating costs and profit for any month, then export the full register." action={<Button onClick={exportCsv} disabled={monthTrips.length === 0}><Download />Export CSV</Button>} />
    <div className="card-surface mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold">Reporting period</p><p className="mt-1 text-xs text-muted-foreground">All figures below update with the selected month.</p></div><select aria-label="Reporting month" className="field-select sm:w-56" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)}>{months.map((month) => <option key={month} value={month}>{monthLabel(month)}</option>)}</select></div>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Trip income" value={formatMoney(income, true)} detail={`${monthTrips.length} trips in ${monthLabel(selectedMonth)}`} icon={<CircleDollarSign className="size-5" />} /><StatCard label="Operating expenses" value={formatMoney(expenses, true)} detail="Diesel, toll and other costs" icon={<Fuel className="size-5" />} /><StatCard label="Net trip profit" value={formatMoney(profit, true)} detail={`${income ? Math.round((profit / income) * 100) : 0}% operating margin`} icon={<TrendingUp className="size-5" />} trend="up" accent /><StatCard label="Payment received" value={formatMoney(received, true)} detail={`${formatMoney(income - received, true)} still pending`} icon={<ReceiptIndianRupee className="size-5" />} /></section>
    <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.7fr)]">
      <article className="card-surface min-w-0 p-5 sm:p-6"><div><h2 className="font-display text-base font-bold">Monthly comparison</h2><p className="mt-1 text-xs text-muted-foreground">Income against operating expenses</p></div><div className="mt-6 h-[280px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={series} margin={{ top: 4, right: 4, left: -12, bottom: 0 }} barGap={4}><CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickFormatter={(value: number) => `₹${value / 1000}k`} /><Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "12px", fontSize: "12px" }} formatter={(value) => formatMoney(Number(value))} /><Bar dataKey="income" name="Income" fill="var(--primary)" radius={[5, 5, 0, 0]} maxBarSize={30} /><Bar dataKey="expenses" name="Expenses" fill="var(--chart-2)" radius={[5, 5, 0, 0]} maxBarSize={30} /></BarChart></ResponsiveContainer></div><div className="mt-3 flex justify-center gap-5 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-primary" />Income</span><span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-chart-2" />Expenses</span></div></article>
      <article className="card-surface p-5 sm:p-6"><h2 className="font-display text-base font-bold">Expense breakdown</h2><p className="mt-1 text-xs text-muted-foreground">{monthLabel(selectedMonth)}</p><div className="mt-7 space-y-6">{[{ label: "Diesel", value: diesel, color: "bg-primary" }, { label: "Toll charges", value: toll, color: "bg-chart-2" }, { label: "Other expenses", value: other, color: "bg-chart-4" }].map((item) => <div key={item.label}><div className="flex items-center justify-between text-sm"><span className="font-medium">{item.label}</span><span className="font-bold">{formatMoney(item.value)}</span></div><div className="mt-2.5 h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${item.color}`} style={{ width: `${expenses ? (item.value / expenses) * 100 : 0}%` }} /></div><p className="mt-1.5 text-right text-[10px] text-muted-foreground">{expenses ? Math.round((item.value / expenses) * 100) : 0}% of total</p></div>)}</div><div className="mt-7 rounded-xl bg-secondary p-4"><p className="text-xs text-muted-foreground">Average cost per trip</p><p className="mt-1 font-display text-2xl font-bold text-primary">{formatMoney(monthTrips.length ? expenses / monthTrips.length : 0)}</p></div></article>
    </section>
    <section className="card-surface mt-6 overflow-hidden"><div className="border-b px-5 py-4 sm:px-6"><h2 className="font-display text-base font-bold">{monthLabel(selectedMonth)} trip register</h2><p className="mt-1 text-xs text-muted-foreground">Fixed payments, itemised expenses and calculated profit</p></div><TripTable trips={monthTrips} lorries={lorries} onManage={openTrip} emptyTitle="No trips in this month" /></section>
  </div>;
}
