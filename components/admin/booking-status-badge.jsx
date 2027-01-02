import { cn } from "@/lib/utils";

export const BOOKING_STATUS_META = {
  paid: { label: "Paid", className: "bg-primary/10 text-primary" },
  pending: {
    label: "Pending",
    className: "bg-tertiary/25 text-tertiary-foreground",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-destructive/10 text-destructive",
  },
  refunded: {
    label: "Refunded",
    className: "bg-muted text-muted-foreground",
  },
  failed: { label: "Failed", className: "bg-destructive/10 text-destructive" },
};

export function BookingStatusBadge({ status, className }) {
  const meta = BOOKING_STATUS_META[status] || BOOKING_STATUS_META.pending;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide",
        meta.className,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-current"
      />
      {meta.label}
    </span>
  );
}
