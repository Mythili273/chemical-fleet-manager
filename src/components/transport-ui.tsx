import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, CircleCheck, Clock3, Truck, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  getPaymentDisplayLabel,
  type PaymentStatus,
  type Trip,
  type TripStatus,
} from "@/lib/transport";

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.16em] text-primary">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[1.75rem]">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
  icon,
  trend,
  accent = false,
}: {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
  trend?: "up" | "down";
  accent?: boolean;
}) {
  return (
    <article className={cn("stat-card", accent && "stat-card-accent")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p
            className={cn(
              "text-sm font-medium text-muted-foreground",
              accent && "text-accent-card-foreground/80",
            )}
          >
            {label}
          </p>
          <p
            className={cn(
              "mt-2.5 font-display text-[1.65rem] font-bold tracking-tight text-foreground",
              accent && "text-accent-card-foreground",
            )}
          >
            {value}
          </p>
        </div>
        <div
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary",
            accent && "bg-white/15 text-accent-card-foreground",
          )}
        >
          {icon}
        </div>
      </div>
      <div
        className={cn(
          "mt-3 flex items-center gap-1.5 text-xs text-muted-foreground",
          accent && "text-accent-card-foreground/80",
        )}
      >
        {trend === "up" ? (
          <ArrowUpRight className={cn("size-3.5 text-success", accent && "text-white")} />
        ) : null}
        {trend === "down" ? (
          <ArrowDownRight className={cn("size-3.5 text-destructive", accent && "text-white")} />
        ) : null}
        <span>{detail}</span>
      </div>
    </article>
  );
}

export function TripStatusBadge({ status }: { status: TripStatus }) {
  const Icon =
    status === "Delivered"
      ? CircleCheck
      : status === "In Transit"
        ? Truck
        : status === "Cancelled"
          ? XCircle
          : Clock3;
  return (
    <span
      className={cn(
        "status-badge",
        status === "Delivered" && "status-delivered",
        status === "In Transit" && "status-transit",
        status === "Pending" && "status-pending",
        status === "Cancelled" && "status-cancelled",
      )}
    >
      <Icon className="size-3.5" />
      {status}
    </span>
  );
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  const label = getPaymentDisplayLabel(status);
  return (
    <span
      className={cn(
        "status-badge",
        status === "Received" ? "status-delivered" : "status-payment-pending",
      )}
    >
      {label}
    </span>
  );
}

const STATUS_ITEMS: {
  status: TripStatus;
  label: string;
  description: string;
  dotClass: string;
  pillClass: string;
  activeBorderClass: string;
}[] = [
  {
    status: "Pending",
    label: "Pending",
    description: "Scheduled & awaiting dispatch",
    dotClass: "bg-warning",
    pillClass: "bg-warning-soft text-warning",
    activeBorderClass: "border-warning bg-warning-soft/50",
  },
  {
    status: "In Transit",
    label: "In Transit",
    description: "Lorries currently on route",
    dotClass: "bg-primary animate-pulse",
    pillClass: "bg-info-soft text-primary",
    activeBorderClass: "border-primary bg-secondary",
  },
  {
    status: "Delivered",
    label: "Delivered",
    description: "Completed & unloaded safely",
    dotClass: "bg-success",
    pillClass: "bg-success-soft text-success",
    activeBorderClass: "border-success bg-success-soft/50",
  },
  {
    status: "Cancelled",
    label: "Cancelled",
    description: "Aborted or rescheduled loads",
    dotClass: "bg-destructive",
    pillClass: "bg-destructive-soft text-destructive",
    activeBorderClass: "border-destructive bg-destructive-soft/50",
  },
];

export function TripStatusBar({
  trips,
  activeStatus,
  onSelectStatus,
}: {
  trips: Trip[];
  activeStatus?: string;
  onSelectStatus?: (status: "All" | TripStatus) => void;
}) {
  return (
    <section aria-label="Trip status indicators" className="card-surface p-3.5 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-primary" />
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Live Status Bar
          </p>
        </div>
        {onSelectStatus ? (
          <button
            type="button"
            onClick={() => onSelectStatus("All")}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-bold transition-colors",
              activeStatus === "All"
                ? "bg-primary text-primary-foreground"
                : "text-primary hover:bg-secondary",
            )}
          >
            All trips ({trips.length})
          </button>
        ) : (
          <span className="text-xs font-semibold text-muted-foreground">
            {trips.length} total trips tracked
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {STATUS_ITEMS.map((item) => {
          const count = trips.filter((trip) => trip.status === item.status).length;
          const isActive = activeStatus === item.status;
          const content = (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={cn("size-2.5 shrink-0 rounded-full", item.dotClass)} />
                  <span className="text-xs font-bold text-foreground">{item.label}</span>
                </div>
                <p className="mt-1 truncate text-[11px] text-muted-foreground">
                  {item.description}
                </p>
              </div>
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-lg font-display text-sm font-bold",
                  item.pillClass,
                )}
              >
                {count}
              </span>
            </div>
          );

          if (onSelectStatus) {
            return (
              <button
                key={item.status}
                type="button"
                onClick={() => onSelectStatus(isActive ? "All" : item.status)}
                className={cn(
                  "rounded-xl border bg-background/60 p-3 text-left transition-all hover:bg-muted/60",
                  isActive && item.activeBorderClass,
                )}
              >
                {content}
              </button>
            );
          }

          return (
            <div key={item.status} className="rounded-xl border bg-background/60 p-3">
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="grid place-items-center px-6 py-16 text-center">
      <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
        {icon}
      </div>
      <h3 className="font-display text-base font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
