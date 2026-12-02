import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, CircleCheck, Clock3, Truck } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PaymentStatus, TripStatus } from "@/lib/transport";

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.16em] text-primary">{eyebrow}</p> : null}
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[1.75rem]">{title}</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function StatCard({ label, value, detail, icon, trend, accent = false }: { label: string; value: string; detail: string; icon: ReactNode; trend?: "up" | "down"; accent?: boolean }) {
  return (
    <article className={cn("stat-card", accent && "stat-card-accent")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={cn("text-sm font-medium text-muted-foreground", accent && "text-accent-card-foreground/70")}>{label}</p>
          <p className={cn("mt-3 font-display text-[1.7rem] font-bold tracking-tight text-foreground", accent && "text-accent-card-foreground")}>{value}</p>
        </div>
        <div className={cn("grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary", accent && "bg-accent-card-foreground/10 text-accent-card-foreground")}>{icon}</div>
      </div>
      <div className={cn("mt-3 flex items-center gap-1.5 text-xs text-muted-foreground", accent && "text-accent-card-foreground/70")}>
        {trend === "up" ? <ArrowUpRight className="size-3.5 text-success" /> : null}
        {trend === "down" ? <ArrowDownRight className="size-3.5 text-destructive" /> : null}
        <span>{detail}</span>
      </div>
    </article>
  );
}

export function TripStatusBadge({ status }: { status: TripStatus }) {
  const Icon = status === "Delivered" ? CircleCheck : status === "In Transit" ? Truck : Clock3;
  return <span className={cn("status-badge", status === "Delivered" && "status-delivered", status === "In Transit" && "status-transit", status === "Pending" && "status-pending")}><Icon className="size-3.5" />{status}</span>;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return <span className={cn("status-badge", status === "Received" ? "status-delivered" : "status-payment-pending")}>{status}</span>;
}

export function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return (
    <div className="grid place-items-center px-6 py-16 text-center">
      <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-secondary text-primary">{icon}</div>
      <h3 className="font-display text-base font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
