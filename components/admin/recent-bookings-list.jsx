import Link from "next/link";
import { BedDouble, Plane } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatShortDate } from "@/lib/admin/format";
import { BookingStatusBadge } from "./booking-status-badge";

function TypeMark({ type }) {
  const isFlight = type === "flight";
  const Icon = isFlight ? Plane : BedDouble;
  return (
    <span
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-md",
        isFlight
          ? "bg-primary/10 text-primary"
          : "bg-tertiary/25 text-tertiary-foreground",
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}

export function RecentBookingsList({ rows }) {
  return (
    <ul className="divide-y divide-border border-t border-border">
      {rows.map((row) => (
        <li key={`${row.type}-${row.id}`}>
          <Link
            href="/admin/bookings"
            className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:px-5"
          >
            <TypeMark type={row.type} />

            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm font-bold text-foreground">
                  {row.reference}
                </span>
                <BookingStatusBadge status={row.status} />
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                {row.guestName} · {row.summary}
              </span>
            </span>

            <span className="shrink-0 text-right">
              <span className="block text-sm font-bold tabular-nums text-foreground">
                {formatCurrency(row.amount, row.currency)}
              </span>
              <span className="block text-[11px] text-muted-foreground">
                {formatShortDate(row.date)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
