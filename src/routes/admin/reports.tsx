import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  Briefcase,
  Building2,
  Download,
  MessageSquare,
  Package,
  Truck,
  Users,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { useTransport } from "@/components/transport-provider";
import { PageHeader, StatCard, TripStatusBadge } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatDate,
  formatMoney,
  getLorry,
  isBillableTrip,
  monthLabel,
  tripExpenses,
  tripProfit,
} from "@/lib/transport";

export const Route = createFileRoute("/admin/reports")({
  component: AdminReportsPage,
});

type ReportTab =
  "shipments" | "vehicles" | "drivers" | "maintenance" | "customers" | "services" | "enquiries";

function inDateRange(dateStr: string, fromDate: string, toDate: string) {
  const day = dateStr.slice(0, 10);
  if (fromDate && day < fromDate) return false;
  if (toDate && day > toDate) return false;
  return true;
}

function AdminReportsPage() {
  const {
    trips,
    lorries,
    drivers,
    maintenanceRecords,
    customers,
    services,
    enquiries,
    contactMessages,
  } = useTransport();

  const months = useMemo(
    () => ["All", ...new Set(trips.map((t) => t.date.slice(0, 7)))].sort().reverse(),
    [trips],
  );
  const [activeTab, setActiveTab] = useState<ReportTab>("shipments");
  const [monthFilter, setMonthFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredTrips = useMemo(() => {
    return trips.filter((t) => {
      const mMonth = monthFilter === "All" || t.date.startsWith(monthFilter);
      const mVeh = vehicleFilter === "All" || t.lorryId === vehicleFilter;
      const mStat = statusFilter === "All" || t.status === statusFilter;
      return mMonth && mVeh && mStat && inDateRange(t.date, fromDate, toDate);
    });
  }, [trips, monthFilter, vehicleFilter, statusFilter, fromDate, toDate]);

  const filteredMaint = useMemo(() => {
    return maintenanceRecords.filter((m) => {
      const mMonth = monthFilter === "All" || m.date.startsWith(monthFilter);
      const mVeh = vehicleFilter === "All" || m.lorryId === vehicleFilter;
      return mMonth && mVeh && inDateRange(m.date, fromDate, toDate);
    });
  }, [maintenanceRecords, monthFilter, vehicleFilter, fromDate, toDate]);

  const customerReportRows = useMemo(() => {
    return customers.map((customer) => {
      const key = customer.companyName.trim().toLowerCase();
      const cTrips = filteredTrips.filter(
        (t) =>
          (t.pickupCompany.trim().toLowerCase() === key ||
            t.deliveryCompany.trim().toLowerCase() === key) &&
          isBillableTrip(t),
      );
      const cEnquiries = enquiries.filter(
        (e) =>
          (e.loadingCompany.trim().toLowerCase() === key ||
            e.deliveryCompany.trim().toLowerCase() === key) &&
          inDateRange(e.createdAt, fromDate, toDate),
      );
      return {
        customer,
        shipments: cTrips.length,
        enquiries: cEnquiries.length,
        revenue: cTrips.reduce((s, t) => s + t.payment, 0),
      };
    });
  }, [customers, filteredTrips, enquiries, fromDate, toDate]);

  const enquiryReportRows = useMemo(() => {
    const tripEnq = enquiries
      .filter((e) => {
        const mMonth = monthFilter === "All" || e.createdAt.startsWith(monthFilter);
        return mMonth && inDateRange(e.createdAt, fromDate, toDate);
      })
      .map((e) => ({
        id: e.id,
        reference: e.reference,
        type: "Trip Enquiry",
        contact: `${e.contactName} (${e.loadingCompany})`,
        subject: `${e.chemical} (${e.quantity} ${e.unit})`,
        date: e.createdAt.slice(0, 10),
        status: e.status ?? "New",
      }));
    const contactEnq = contactMessages
      .filter((m) => {
        const mMonth = monthFilter === "All" || m.createdAt.startsWith(monthFilter);
        return mMonth && inDateRange(m.createdAt, fromDate, toDate);
      })
      .map((m) => ({
        id: m.id,
        reference: m.reference,
        type: "Contact Message",
        contact: `${m.name}${m.companyName ? ` (${m.companyName})` : ""}`,
        subject: m.subject,
        date: m.createdAt.slice(0, 10),
        status: m.status,
      }));
    return [...tripEnq, ...contactEnq].sort((a, b) => b.date.localeCompare(a.date));
  }, [enquiries, contactMessages, monthFilter, fromDate, toDate]);

  const vehicleReportRows = useMemo(() => {
    return lorries
      .filter((l) => vehicleFilter === "All" || l.id === vehicleFilter)
      .map((lorry) => {
        const vTrips = filteredTrips.filter((t) => t.lorryId === lorry.id && isBillableTrip(t));
        const revenue = vTrips.reduce((s, t) => s + t.payment, 0);
        const expenses = vTrips.reduce((s, t) => s + tripExpenses(t), 0);
        const profit = vTrips.reduce((s, t) => s + tripProfit(t), 0);
        const maintCost = filteredMaint
          .filter((m) => m.lorryId === lorry.id)
          .reduce((s, m) => s + m.cost, 0);
        return {
          lorry,
          tripCount: vTrips.length,
          delivered: vTrips.filter((t) => t.status === "Delivered").length,
          revenue,
          expenses,
          profit,
          maintCost,
        };
      });
  }, [lorries, vehicleFilter, filteredTrips, filteredMaint]);

  const driverReportRows = useMemo(() => {
    return drivers.map((driver) => {
      const dTrips = filteredTrips.filter(
        (t) => t.lorryId === driver.assignedLorryId && isBillableTrip(t),
      );
      const salary = dTrips.reduce((s, t) => s + (t.driverSalary ?? 0), 0);
      const revenue = dTrips.reduce((s, t) => s + t.payment, 0);
      return {
        driver,
        vehicleReg:
          lorries.find((l) => l.id === driver.assignedLorryId)?.registration ?? "Unassigned",
        tripCount: dTrips.length,
        delivered: dTrips.filter((t) => t.status === "Delivered").length,
        salary,
        revenue,
      };
    });
  }, [drivers, lorries, filteredTrips]);

  const chartData = vehicleReportRows.map((row) => ({
    name: row.lorry.registration,
    revenue: row.revenue,
    expenses: row.expenses,
    maintenance: row.maintCost,
  }));

  function exportCurrentReportCsv() {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];

    if (activeTab === "shipments") {
      headers = [
        "Trip",
        "Date",
        "Chemical",
        "Pickup",
        "Delivery",
        "Vehicle",
        "Status",
        "Revenue",
        "Expenses",
        "Profit",
      ];
      rows = filteredTrips.map((t) => [
        t.tripNumber,
        t.date,
        t.chemical,
        t.pickupCompany,
        t.deliveryCompany,
        getLorry(t, lorries)?.registration ?? "",
        t.status,
        t.payment,
        tripExpenses(t),
        tripProfit(t),
      ]);
    } else if (activeTab === "vehicles") {
      headers = [
        "Registration",
        "Model",
        "Trips",
        "Delivered",
        "Revenue",
        "Trip Expenses",
        "Net Profit",
        "Maintenance Spend",
      ];
      rows = vehicleReportRows.map((r) => [
        r.lorry.registration,
        r.lorry.model,
        r.tripCount,
        r.delivered,
        r.revenue,
        r.expenses,
        r.profit,
        r.maintCost,
      ]);
    } else if (activeTab === "drivers") {
      headers = [
        "Driver",
        "Licence",
        "Vehicle",
        "Trips",
        "Delivered",
        "Driver Salary",
        "Trip Revenue",
      ];
      rows = driverReportRows.map((r) => [
        r.driver.name,
        r.driver.license,
        r.vehicleReg,
        r.tripCount,
        r.delivered,
        r.salary,
        r.revenue,
      ]);
    } else if (activeTab === "customers") {
      headers = [
        "Company",
        "Contact",
        "City",
        "Phone",
        "Status",
        "Shipments",
        "Enquiries",
        "Revenue",
      ];
      rows = customerReportRows.map((r) => [
        r.customer.companyName,
        r.customer.contactPerson,
        r.customer.city,
        r.customer.phone,
        r.customer.status,
        r.shipments,
        r.enquiries,
        r.revenue,
      ]);
    } else if (activeTab === "services") {
      headers = ["Title", "Category Tag", "Capacity", "Pricing Guidance", "Status", "Featured"];
      rows = services.map((s) => [
        s.title,
        s.tag,
        s.capacityRange,
        s.rateLabel,
        s.active ? "Active" : "Inactive",
        s.featured ? "Yes" : "No",
      ]);
    } else if (activeTab === "enquiries") {
      headers = ["Reference", "Type", "Contact", "Topic", "Date", "Status"];
      rows = enquiryReportRows.map((e) => [
        e.reference,
        e.type,
        e.contact,
        e.subject,
        e.date,
        e.status,
      ]);
    } else {
      headers = ["Date", "Next Due", "Vehicle", "Type", "Title", "Vendor", "Status", "Cost"];
      rows = filteredMaint.map((m) => [
        m.date,
        m.nextDueDate,
        lorries.find((l) => l.id === m.lorryId)?.registration ?? "",
        m.type,
        m.title,
        m.vendor,
        m.status,
        m.cost,
      ]);
    }

    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin-${activeTab}-report-${monthFilter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${activeTab} report CSV`);
  }

  const totalRevenue = filteredTrips.filter(isBillableTrip).reduce((s, t) => s + t.payment, 0);
  const totalMaintCost = filteredMaint.reduce((s, m) => s + m.cost, 0);

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Analytics & Exports"
        title="Admin Fleet Reports"
        description="Shipment, vehicle, driver, and maintenance performance reports with multi-filter support and CSV export."
        action={
          <Button onClick={exportCurrentReportCsv}>
            <Download className="size-4" />
            <span>Export CSV</span>
          </Button>
        }
      />

      {/* Filter Bar */}
      <section className="card-surface flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap rounded-xl bg-muted p-1">
          {(
            [
              { id: "shipments", label: "Shipments", icon: Package },
              { id: "customers", label: "Customers", icon: Building2 },
              { id: "services", label: "Services", icon: Briefcase },
              { id: "enquiries", label: "Enquiries", icon: MessageSquare },
              { id: "vehicles", label: "Vehicles", icon: Truck },
              { id: "drivers", label: "Drivers", icon: Users },
              { id: "maintenance", label: "Maintenance", icon: Wrench },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                activeTab === tab.id
                  ? "bg-card text-primary shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="size-3.5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter report by month"
            className="field-select sm:w-44"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
          >
            <option value="All">All Months</option>
            {months
              .filter((m) => m !== "All")
              .map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
          </select>

          <select
            aria-label="Filter report by vehicle"
            className="field-select sm:w-44"
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
          >
            <option value="All">All Vehicles</option>
            {lorries.map((l) => (
              <option key={l.id} value={l.id}>
                {l.registration}
              </option>
            ))}
          </select>

          {activeTab === "shipments" ? (
            <select
              aria-label="Filter shipments by status"
              className="field-select sm:w-36"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          ) : null}

          <Input
            type="date"
            aria-label="Filter from date"
            className="h-10 w-36 text-xs"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
          <Input
            type="date"
            aria-label="Filter to date"
            className="h-10 w-36 text-xs"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
      </section>

      {/* Summary Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Filtered Shipments"
          value={String(filteredTrips.length)}
          detail={`${filteredTrips.filter((t) => t.status === "Delivered").length} delivered`}
          icon={<Package className="size-5" />}
        />
        <StatCard
          label="Shipment Revenue"
          value={formatMoney(totalRevenue, true)}
          detail="Across billable shipments"
          icon={<Truck className="size-5" />}
          accent
        />
        <StatCard
          label="Active Drivers"
          value={String(drivers.filter((d) => d.status === "Active").length)}
          detail={`${drivers.length} total drivers`}
          icon={<Users className="size-5" />}
        />
        <StatCard
          label="Maintenance Cost"
          value={formatMoney(totalMaintCost, true)}
          detail={`${filteredMaint.length} service records`}
          icon={<Wrench className="size-5" />}
        />
      </section>

      {/* Comparison Chart */}
      <article className="card-surface min-w-0 p-5 sm:p-6">
        <h2 className="font-display text-base font-bold">
          Vehicle Revenue, Trip Expenses &amp; Maintenance Comparison
        </h2>
        <div className="mt-5 h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                formatter={(v) => formatMoney(Number(v))}
              />
              <Bar
                dataKey="revenue"
                name="Revenue"
                fill="var(--primary)"
                radius={[5, 5, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="expenses"
                name="Trip Expenses"
                fill="var(--chart-2)"
                radius={[5, 5, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="maintenance"
                name="Maintenance"
                fill="var(--chart-4)"
                radius={[5, 5, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

      {/* Tabular Report View */}
      <section className="card-surface overflow-hidden">
        {activeTab === "shipments" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Shipment</th>
                  <th className="px-4 py-3.5">Route</th>
                  <th className="px-4 py-3.5">Vehicle</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Revenue</th>
                  <th className="px-4 py-3.5 text-right">Profit</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredTrips.map((t) => (
                  <tr key={t.id} className="hover:bg-muted/25">
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-bold text-primary">{t.tripNumber}</p>
                      <p className="text-xs font-semibold">{t.chemical}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {t.pickupCompany} → {t.deliveryCompany}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium">
                      {getLorry(t, lorries)?.registration ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs">{formatDate(t.date)}</td>
                    <td className="px-4 py-3.5 text-right font-bold">{formatMoney(t.payment)}</td>
                    <td className="px-4 py-3.5 text-right font-bold text-success">
                      {formatMoney(tripProfit(t))}
                    </td>
                    <td className="px-5 py-3.5">
                      <TripStatusBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : activeTab === "vehicles" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Vehicle</th>
                  <th className="px-4 py-3.5 text-right">Trips</th>
                  <th className="px-4 py-3.5 text-right">Delivered</th>
                  <th className="px-4 py-3.5 text-right">Revenue</th>
                  <th className="px-4 py-3.5 text-right">Trip Expenses</th>
                  <th className="px-4 py-3.5 text-right">Net Profit</th>
                  <th className="px-5 py-3.5 text-right">Maintenance</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {vehicleReportRows.map((row) => (
                  <tr key={row.lorry.id}>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-bold text-primary">{row.lorry.registration}</p>
                      <p className="text-xs text-muted-foreground">{row.lorry.model}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold">{row.tripCount}</td>
                    <td className="px-4 py-3.5 text-right">{row.delivered}</td>
                    <td className="px-4 py-3.5 text-right font-bold">{formatMoney(row.revenue)}</td>
                    <td className="px-4 py-3.5 text-right">{formatMoney(row.expenses)}</td>
                    <td className="px-4 py-3.5 text-right font-bold text-success">
                      {formatMoney(row.profit)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-warning">
                      {formatMoney(row.maintCost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : activeTab === "drivers" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Driver</th>
                  <th className="px-4 py-3.5">Licence</th>
                  <th className="px-4 py-3.5">Assigned Vehicle</th>
                  <th className="px-4 py-3.5 text-right">Trips</th>
                  <th className="px-4 py-3.5 text-right">Delivered</th>
                  <th className="px-5 py-3.5 text-right">Driver Allowances</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {driverReportRows.map((row) => (
                  <tr key={row.driver.id}>
                    <td className="px-5 py-3.5 font-bold">{row.driver.name}</td>
                    <td className="px-4 py-3.5 text-xs">{row.driver.license}</td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-primary">
                      {row.vehicleReg}
                    </td>
                    <td className="px-4 py-3.5 text-right">{row.tripCount}</td>
                    <td className="px-4 py-3.5 text-right">{row.delivered}</td>
                    <td className="px-5 py-3.5 text-right font-bold">{formatMoney(row.salary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : activeTab === "customers" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Company</th>
                  <th className="px-4 py-3.5">Contact Person</th>
                  <th className="px-4 py-3.5">City</th>
                  <th className="px-4 py-3.5 text-right">Shipments</th>
                  <th className="px-4 py-3.5 text-right">Enquiries</th>
                  <th className="px-5 py-3.5 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {customerReportRows.map((row) => (
                  <tr key={row.customer.id}>
                    <td className="px-5 py-3.5 font-bold text-foreground">
                      {row.customer.companyName}
                    </td>
                    <td className="px-4 py-3.5 text-xs">{row.customer.contactPerson}</td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {row.customer.city || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold">{row.shipments}</td>
                    <td className="px-4 py-3.5 text-right">{row.enquiries}</td>
                    <td className="px-5 py-3.5 text-right font-bold text-success">
                      {formatMoney(row.revenue)}
                    </td>
                  </tr>
                ))}
                {customerReportRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-xs text-muted-foreground">
                      No customer records available for this report.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        ) : activeTab === "services" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Service Title</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Capacity</th>
                  <th className="px-4 py-3.5">Rate Guidance</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {services.map((svc) => (
                  <tr key={svc.id}>
                    <td className="px-5 py-3.5 font-bold text-foreground">{svc.title}</td>
                    <td className="px-4 py-3.5 text-xs text-primary font-semibold">{svc.tag}</td>
                    <td className="px-4 py-3.5 text-xs">{svc.capacityRange}</td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">{svc.rateLabel}</td>
                    <td className="px-5 py-3.5 text-xs font-bold">
                      {svc.active ? "Active" : "Inactive"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : activeTab === "enquiries" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Reference</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Contact</th>
                  <th className="px-4 py-3.5">Topic</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {enquiryReportRows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-5 py-3.5 text-xs font-bold text-primary">{row.reference}</td>
                    <td className="px-4 py-3.5 text-xs font-semibold">{row.type}</td>
                    <td className="px-4 py-3.5 text-xs">{row.contact}</td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">{row.subject}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                      {formatDate(row.date)}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold">{row.status}</td>
                  </tr>
                ))}
                {enquiryReportRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-xs text-muted-foreground">
                      No enquiries or contact messages recorded for the selected filters.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-4 py-3.5">Vehicle</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Vendor</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredMaint.map((m) => (
                  <tr key={m.id}>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-bold text-primary">{m.type}</p>
                      <p className="text-xs font-semibold">{m.title}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold">
                      {lorries.find((l) => l.id === m.lorryId)?.registration ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs">{formatDate(m.date)}</td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">{m.vendor}</td>
                    <td className="px-4 py-3.5 text-xs font-bold">{m.status}</td>
                    <td className="px-5 py-3.5 text-right font-bold">{formatMoney(m.cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
