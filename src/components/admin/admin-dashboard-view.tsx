import { Link } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Building2,
  Clock3,
  FileWarning,
  MessageSquare,
  Package,
  Truck,
  Users,
  Wrench,
} from "lucide-react";

import { useTransport } from "@/components/transport-provider";
import { PageHeader, StatCard, TripStatusBadge } from "@/components/transport-ui";
import { daysUntilDate, getDocumentExpiryStatus, getVehicleAdminStatus } from "@/lib/admin";
import {
  formatDate,
  formatMoney,
  getLorry,
  getMonthlySeries,
  isBillableTrip,
} from "@/lib/transport";

export function AdminDashboardPage() {
  const {
    lorries,
    drivers,
    trips,
    maintenanceRecords,
    documents,
    notifications,
    customers,
    services,
    categories,
    enquiries,
    contactMessages,
  } = useTransport();

  const totalEnquiriesCount = enquiries.length + contactMessages.length;
  const newOrPendingEnquiries =
    enquiries.filter((e) => (e.status ?? "New") !== "Resolved").length +
    contactMessages.filter((m) => m.status !== "Resolved").length;

  const recentActivities = [
    ...trips.slice(0, 4).map((t) => ({
      id: `act-trip-${t.id}`,
      date: t.date,
      title: `Shipment ${t.tripNumber} (${t.status})`,
      detail: `${t.chemical} • ${t.pickupCompany} → ${t.deliveryCompany}`,
      route: "/admin/shipments" as const,
      kind: "Shipment",
    })),
    ...enquiries.slice(0, 3).map((e) => ({
      id: `act-enq-${e.id}`,
      date: e.createdAt.slice(0, 10),
      title: `Trip Enquiry ${e.reference} (${e.status ?? "New"})`,
      detail: `${e.contactName} • ${e.chemical} (${e.loadingCompany})`,
      route: "/admin/enquiries" as const,
      kind: "Enquiry",
    })),
    ...contactMessages.slice(0, 3).map((m) => ({
      id: `act-msg-${m.id}`,
      date: m.createdAt.slice(0, 10),
      title: `Message ${m.reference} (${m.status})`,
      detail: `${m.name} • ${m.subject}`,
      route: "/admin/enquiries" as const,
      kind: "Message",
    })),
    ...customers.slice(0, 3).map((c) => ({
      id: `act-cust-${c.id}`,
      date: c.createdAt,
      title: `Customer: ${c.companyName}`,
      detail: `${c.contactPerson} • ${c.city || c.email || "Client account"}`,
      route: "/admin/customers" as const,
      kind: "Customer",
    })),
    ...maintenanceRecords.slice(0, 2).map((m) => ({
      id: `act-maint-${m.id}`,
      date: m.date,
      title: `Maintenance: ${m.title}`,
      detail: `${m.type} • ${m.status}`,
      route: "/admin/maintenance" as const,
      kind: "Maintenance",
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const recentEnquiries = [
    ...enquiries.map((e) => ({
      id: `enq-${e.id}`,
      reference: e.reference,
      kind: "Trip Enquiry",
      contact: e.contactName,
      topic: `${e.chemical} (${e.loadingCompany} → ${e.deliveryCompany})`,
      date: e.createdAt.slice(0, 10),
      status: e.status ?? "New",
    })),
    ...contactMessages.map((m) => ({
      id: `msg-${m.id}`,
      reference: m.reference,
      kind: "Contact Message",
      contact: m.name,
      topic: m.subject,
      date: m.createdAt.slice(0, 10),
      status: m.status,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const activeShipments = trips.filter((t) => t.status === "In Transit");
  const pendingDeliveries = trips.filter(
    (t) => t.status === "Pending" || t.status === "In Transit",
  );
  const maintenanceAlerts = maintenanceRecords.filter(
    (m) =>
      m.status === "Overdue" || (m.status !== "Completed" && daysUntilDate(m.nextDueDate) <= 14),
  );
  const expiringDocs = documents.filter(
    (d) => getDocumentExpiryStatus(d.expiryDate).status !== "Valid",
  );

  const monthlySeries = getMonthlySeries(trips);

  const vehicleUtilizationSeries = lorries.map((lorry) => {
    const vehicleTrips = trips.filter((t) => t.lorryId === lorry.id && isBillableTrip(t));
    const revenue = vehicleTrips.reduce((sum, t) => sum + t.payment, 0);
    const maintCost = maintenanceRecords
      .filter((m) => m.lorryId === lorry.id)
      .reduce((sum, m) => sum + m.cost, 0);
    return {
      name: lorry.registration,
      trips: vehicleTrips.length,
      revenue,
      maintCost,
    };
  });

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Admin Overview"
        title="Fleet Operations Control Centre"
        description="Real-time metrics across vehicles, drivers, chemical shipments, maintenance alerts, and compliance documents."
        action={
          <Link
            to="/admin/shipments"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-sm hover:bg-primary-dark"
          >
            <Package className="size-4" />
            <span>Manage Shipments</span>
          </Link>
        }
      />

      {/* Primary Business & Operations KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Customers"
          value={String(customers.length)}
          detail={`${customers.filter((c) => c.status === "Active").length} active client companies`}
          icon={<Building2 className="size-5" />}
        />
        <StatCard
          label="Transport Services"
          value={String(services.filter((s) => s.active).length)}
          detail={`${categories.filter((c) => c.active).length} active cargo categories`}
          icon={<Briefcase className="size-5" />}
        />
        <StatCard
          label="Total Shipments"
          value={String(trips.length)}
          detail={`${activeShipments.length} in transit • ${pendingDeliveries.length} pending`}
          icon={<Package className="size-5" />}
          accent
        />
        <StatCard
          label="Total Enquiries"
          value={String(totalEnquiriesCount)}
          detail={`${newOrPendingEnquiries} open / awaiting action`}
          icon={<MessageSquare className="size-5" />}
        />
      </section>

      {/* Fleet Operations Summary Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Vehicles"
          value={String(lorries.length)}
          detail={`${lorries.filter((l) => getVehicleAdminStatus(l, trips) === "Available").length} available now`}
          icon={<Truck className="size-5" />}
        />
        <StatCard
          label="Total Drivers"
          value={String(drivers.length)}
          detail={`${drivers.filter((d) => d.status === "Active").length} active roster`}
          icon={<Users className="size-5" />}
        />
        <StatCard
          label="Pending Deliveries"
          value={String(pendingDeliveries.length)}
          detail={`${trips.filter((t) => t.status === "Pending").length} awaiting dispatch`}
          icon={<Clock3 className="size-5" />}
        />
        <StatCard
          label="Maintenance Alerts"
          value={String(maintenanceAlerts.length)}
          detail={`${expiringDocs.length} doc expiry alert(s)`}
          icon={<Wrench className="size-5" />}
        />
      </section>

      {/* Charts Row */}
      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <article className="card-surface min-w-0 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold">
                Monthly Shipment Revenue &amp; Profit
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Financial performance computed from live shipment records
              </p>
            </div>
            <Link to="/admin/reports" className="text-xs font-bold text-primary hover:underline">
              Full Reports →
            </Link>
          </div>
          <div className="mt-5 h-[270px] w-full">
            {monthlySeries.length === 0 ? (
              <div className="grid h-full place-items-center rounded-xl border border-dashed bg-slate-50/70 p-6 text-center">
                <div>
                  <Package className="mx-auto size-7 text-primary/70" />
                  <p className="mt-2 text-sm font-bold text-foreground">No shipment records yet</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Create a real chemical shipment to view monthly revenue and profit trends.
                  </p>
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="adminIncomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Revenue"
                    stroke="var(--primary)"
                    strokeWidth={2.5}
                    fill="url(#adminIncomeFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    name="Net Profit"
                    stroke="var(--chart-3)"
                    strokeWidth={2}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="card-surface min-w-0 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-base font-bold">Vehicle Revenue vs. Maintenance</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Per-lorry earnings compared against recorded maintenance costs
            </p>
          </div>
          <div className="mt-5 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={vehicleUtilizationSeries}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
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
                  dataKey="revenue"
                  name="Shipment Revenue"
                  fill="var(--primary)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="maintCost"
                  name="Maintenance Cost"
                  fill="var(--chart-4)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Alerts + Recent Activities + Recent Enquiries */}
      <section className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <article className="card-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Recent Activities</h2>
            <span className="text-xs font-semibold text-muted-foreground">Live feed</span>
          </div>

          <div className="mt-4 space-y-3">
            {recentActivities.map((item) => (
              <Link
                key={item.id}
                to={item.route}
                className="flex items-start gap-3 rounded-xl border bg-background/60 p-3 text-xs transition-colors hover:bg-secondary/40"
              >
                <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                  <Activity className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-bold text-foreground">{item.title}</p>
                    <span className="shrink-0 text-[10px] text-muted-foreground">{item.date}</span>
                  </div>
                  <p className="mt-0.5 truncate text-muted-foreground">{item.detail}</p>
                </div>
              </Link>
            ))}
            {recentActivities.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No recent activity recorded yet. New shipments, enquiries, and customer updates
                appear here automatically.
              </p>
            ) : null}
          </div>
        </article>

        <article className="card-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Priority Alerts</h2>
            <Link
              to="/admin/notifications"
              className="text-xs font-bold text-primary hover:underline"
            >
              All ({notifications.length})
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {notifications.slice(0, 5).map((alert) => (
              <Link
                key={alert.id}
                to={alert.route}
                className="flex items-start gap-3 rounded-xl border bg-background/60 p-3 text-xs transition-colors hover:bg-secondary/40"
              >
                <div
                  className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${
                    alert.severity === "critical"
                      ? "bg-destructive-soft text-destructive"
                      : alert.severity === "warning"
                        ? "bg-warning-soft text-warning"
                        : "bg-info-soft text-primary"
                  }`}
                >
                  {alert.category === "Document Expiry" ? (
                    <FileWarning className="size-4" />
                  ) : (
                    <AlertTriangle className="size-4" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-foreground">{alert.title}</p>
                  <p className="mt-0.5 truncate text-muted-foreground">{alert.description}</p>
                </div>
              </Link>
            ))}
            {notifications.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No pending alerts or overdue records.
              </p>
            ) : null}
          </div>
        </article>

        <article className="card-surface p-5 sm:p-6 lg:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Recent Enquiries</h2>
            <Link to="/admin/enquiries" className="text-xs font-bold text-primary hover:underline">
              All ({totalEnquiriesCount})
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {recentEnquiries.map((item) => (
              <Link
                key={item.id}
                to="/admin/enquiries"
                className="flex items-start gap-3 rounded-xl border bg-background/60 p-3 text-xs transition-colors hover:bg-secondary/40"
              >
                <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                  <MessageSquare className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-bold text-foreground">
                      {item.reference} • {item.contact}
                    </p>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-foreground">
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-muted-foreground">{item.topic}</p>
                </div>
              </Link>
            ))}
            {recentEnquiries.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No trip enquiries or contact messages received yet.
              </p>
            ) : null}
          </div>
        </article>
      </section>

      <section className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="font-display text-base font-bold">Recent Shipments</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Latest chemical deliveries and active loads
            </p>
          </div>
          <Link
            to="/admin/shipments"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <span>View all</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {trips.length === 0 ? (
          <div className="p-10 text-center text-xs text-muted-foreground">
            <Package className="mx-auto mb-2.5 size-6 text-primary/70" />
            <p className="font-semibold text-foreground">No shipments recorded yet</p>
            <p className="mt-1">Create a new chemical shipment from the Shipments module.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3">Shipment</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {trips.slice(0, 6).map((trip) => {
                  const lorry = getLorry(trip, lorries);
                  return (
                    <tr key={trip.id} className="hover:bg-muted/25">
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-bold text-primary">{trip.tripNumber}</p>
                        <p className="text-xs font-semibold text-foreground">{trip.chemical}</p>
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3.5 text-xs text-muted-foreground">
                        {trip.pickupCompany} → {trip.deliveryCompany}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold">
                        {lorry?.registration ?? "Unassigned"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                        {formatDate(trip.date)}
                      </td>
                      <td className="px-5 py-3.5">
                        <TripStatusBadge status={trip.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
