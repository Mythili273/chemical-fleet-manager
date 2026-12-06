import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCheck,
  Clock3,
  FileWarning,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { useTransport } from "@/components/transport-provider";
import { EmptyState, PageHeader } from "@/components/transport-ui";
import { Button } from "@/components/ui/button";
import type { NotificationCategory } from "@/lib/admin";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/notifications")({
  component: AdminNotificationsPage,
});

function AdminNotificationsPage() {
  const {
    notifications,
    readNotificationIds,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useTransport();

  const [categoryFilter, setCategoryFilter] = useState<"All" | NotificationCategory>("All");

  const filtered = useMemo(() => {
    if (categoryFilter === "All") return notifications;
    return notifications.filter((item) => item.category === categoryFilter);
  }, [notifications, categoryFilter]);

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        eyebrow="Operational Alerts"
        title="Notifications &amp; Compliance Alerts"
        description="Automated alerts for pending shipments, delayed deliveries, document expirations, and vehicle maintenance."
        action={
          unreadNotificationCount > 0 ? (
            <Button
              variant="outline"
              onClick={() => {
                markAllNotificationsRead();
                toast.success("All notifications marked as read");
              }}
            >
              <CheckCheck className="size-4" />
              <span>Mark All Read ({unreadNotificationCount})</span>
            </Button>
          ) : undefined
        }
      />

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            "All",
            "Pending Shipment",
            "Delayed Delivery",
            "Document Expiry",
            "Maintenance Alert",
          ] as const
        ).map((cat) => {
          const count =
            cat === "All"
              ? notifications.length
              : notifications.filter((n) => n.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                "rounded-xl border px-4 py-2 text-xs font-bold transition-colors",
                categoryFilter === cat
                  ? "border-primary bg-primary text-white"
                  : "bg-white text-muted-foreground hover:bg-secondary hover:text-primary",
              )}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      <section className="card-surface overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Bell className="size-5" />}
            title="No alerts in this category"
            description="Your shipments, compliance documents, and maintenance schedules are clear."
          />
        ) : (
          <div className="divide-y">
            {filtered.map((item) => {
              const isRead = readNotificationIds.includes(item.id);
              const Icon =
                item.category === "Document Expiry"
                  ? FileWarning
                  : item.category === "Maintenance Alert"
                    ? Wrench
                    : item.category === "Delayed Delivery"
                      ? AlertTriangle
                      : Clock3;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex flex-col justify-between gap-4 p-5 transition-colors sm:flex-row sm:items-center",
                    !isRead && "bg-secondary/35",
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        "grid size-11 shrink-0 place-items-center rounded-xl",
                        item.severity === "critical"
                          ? "bg-destructive-soft text-destructive"
                          : item.severity === "warning"
                            ? "bg-warning-soft text-warning"
                            : "bg-info-soft text-primary",
                      )}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "status-badge",
                            item.severity === "critical"
                              ? "status-cancelled"
                              : item.severity === "warning"
                                ? "status-pending"
                                : "status-transit",
                          )}
                        >
                          {item.category}
                        </span>
                        <span className="text-xs text-muted-foreground">{item.date}</span>
                        {!isRead ? (
                          <span className="size-2 rounded-full bg-primary" title="Unread" />
                        ) : null}
                      </div>
                      <h3 className="mt-2 font-display text-sm font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {!isRead ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markNotificationRead(item.id)}
                      >
                        Mark Read
                      </Button>
                    ) : null}
                    <Link
                      to={item.route}
                      onClick={() => markNotificationRead(item.id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-white px-3 text-xs font-bold text-primary hover:bg-secondary"
                    >
                      <span>Open Module</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
