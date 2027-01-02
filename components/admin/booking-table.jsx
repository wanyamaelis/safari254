import { BedDouble, Plane } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatShortDate } from "@/lib/admin/format";
import { BookingStatusBadge } from "./booking-status-badge";

function BookingTypeMark({ type }) {
  const isFlight = type === "flight";
  const Icon = isFlight ? Plane : BedDouble;
  return (
    <span
      className={cn(
        "grid h-8 w-8 shrink-0 place-items-center rounded-md",
        isFlight
          ? "bg-primary/10 text-primary"
          : "bg-tertiary/25 text-tertiary-foreground",
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}

export function BookingsTable({ rows, caption = "Bookings" }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            <th scope="col" className="py-2.5 pl-4 pr-3 sm:pl-5">
              Booking
            </th>
            <th scope="col" className="px-3 py-2.5">
              Guest
            </th>
            <th scope="col" className="px-3 py-2.5">
              Trip
            </th>
            <th scope="col" className="px-3 py-2.5 text-right">
              Amount
            </th>
            <th scope="col" className="px-3 py-2.5">
              Status
            </th>
            <th scope="col" className="py-2.5 pl-3 pr-4 text-right sm:pr-5">
              Booked
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={`${row.type}-${row.id}`} className="align-middle">
              <td className="py-3 pl-4 pr-3 sm:pl-5">
                <span className="flex items-center gap-2.5">
                  <BookingTypeMark type={row.type} />
                  <span className="min-w-0">
                    <span className="block whitespace-nowrap font-bold text-foreground">
                      {row.reference}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {row.type === "flight" ? "Flight" : "Stay"}
                    </span>
                  </span>
                </span>
              </td>
              <td className="px-3 py-3">
                <span className="block max-w-[180px] truncate font-semibold text-foreground">
                  {row.guestName}
                </span>
                <span className="block max-w-[180px] truncate text-xs text-muted-foreground">
                  {row.guestEmail || "No email on file"}
                </span>
              </td>
              <td className="px-3 py-3">
                <span className="block max-w-[200px] truncate font-semibold text-foreground">
                  {row.summary}
                </span>
                <span className="block max-w-[200px] truncate text-xs text-muted-foreground">
                  {row.detail}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-right font-bold tabular-nums text-foreground">
                {formatCurrency(row.amount, row.currency)}
              </td>
              <td className="px-3 py-3">
                <BookingStatusBadge status={row.status} />
              </td>
              <td className="whitespace-nowrap py-3 pl-3 pr-4 text-right text-xs text-muted-foreground sm:pr-5">
                {formatShortDate(row.date)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
