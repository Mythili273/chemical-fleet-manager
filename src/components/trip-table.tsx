import { ChevronRight, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState, TripStatusBadge } from "@/components/transport-ui";
import {
  formatDate,
  formatMoney,
  getLorry,
  tripExpenses,
  tripProfit,
  type Lorry,
  type Trip,
} from "@/lib/transport";

interface TripTableProps {
  trips: Trip[];
  lorries: Lorry[];
  onManage: (trip: Trip) => void;
  emptyTitle?: string;
}

export function TripTable({
  trips,
  lorries,
  onManage,
  emptyTitle = "No trips found",
}: TripTableProps) {
  if (trips.length === 0) {
    return (
      <EmptyState
        icon={<MapPin className="size-5" />}
        title={emptyTitle}
        description="Try another filter or add a new trip to see it here."
      />
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <th className="px-5 py-3.5">Trip &amp; Route</th>
              <th className="px-4 py-3.5">Schedule &amp; Lorry</th>
              <th className="px-4 py-3.5 text-right">Fixed Amount</th>
              <th className="px-4 py-3.5 text-right">Expenses</th>
              <th className="px-4 py-3.5 text-right">Profit</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {trips.map((trip) => {
              const lorry = getLorry(trip, lorries);
              const profit = tripProfit(trip);
              return (
                <tr key={trip.id} className="group transition-colors hover:bg-muted/30">
                  <td className="max-w-[320px] px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-primary">{trip.tripNumber}</span>
                      <span className="text-xs font-medium text-muted-foreground">
                        • {trip.chemical}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate text-sm font-semibold text-foreground">
                      {trip.pickupCompany} <span className="font-normal text-primary">→</span>{" "}
                      {trip.deliveryCompany}
                    </p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {trip.quantity.toLocaleString("en-IN")} {trip.unit}
                      {trip.pickupLocation && trip.deliveryLocation
                        ? ` • ${trip.pickupLocation} → ${trip.deliveryLocation}`
                        : ""}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="whitespace-nowrap text-sm font-medium">{formatDate(trip.date)}</p>
                    <p className="mt-1 whitespace-nowrap text-xs text-muted-foreground">
                      {lorry?.registration} • {lorry?.driver.name}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-right text-sm font-bold">
                    {formatMoney(trip.payment)}
                  </td>
                  <td className="px-4 py-4 text-right text-sm text-muted-foreground">
                    {formatMoney(tripExpenses(trip))}
                  </td>
                  <td
                    className={`px-4 py-4 text-right text-sm font-bold ${
                      profit >= 0 ? "text-success" : "text-destructive"
                    }`}
                  >
                    {formatMoney(profit)}
                  </td>
                  <td className="px-4 py-4">
                    <TripStatusBadge status={trip.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button variant="ghost" size="sm" onClick={() => onManage(trip)}>
                      Manage <ChevronRight />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y md:hidden">
        {trips.map((trip) => {
          const lorry = getLorry(trip, lorries);
          return (
            <article key={trip.id} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-primary">{trip.tripNumber}</span>
                <TripStatusBadge status={trip.status} />
              </div>
              <h3 className="mt-3 text-sm font-bold">{trip.chemical}</h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {trip.pickupCompany}
                {trip.pickupLocation ? ` (${trip.pickupLocation})` : ""}
                <br />
                <span className="text-primary">↓</span> {trip.deliveryCompany}
                {trip.deliveryLocation ? ` (${trip.deliveryLocation})` : ""}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-muted/60 p-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Date &amp; lorry</p>
                  <p className="mt-1 font-semibold">{formatDate(trip.date)}</p>
                  <p className="mt-0.5">{lorry?.registration}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Amount / profit</p>
                  <p className="mt-1 font-semibold">{formatMoney(trip.payment)}</p>
                  <p className="mt-0.5 font-bold text-success">
                    {formatMoney(tripProfit(trip))} profit
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 w-full"
                onClick={() => onManage(trip)}
              >
                Manage trip <ChevronRight />
              </Button>
            </article>
          );
        })}
      </div>
    </>
  );
}
