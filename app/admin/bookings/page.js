import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BOOKING_STATUS_OPTIONS,
  BOOKING_TYPE_OPTIONS,
  BOOKINGS_PER_PAGE,
  getAdminBookings,
  parseBookingFilters,
} from "@/lib/admin/bookings";
import { BookingsTable } from "@/components/admin/booking-table";
import { AdminLoadError } from "@/components/admin/admin-load-error";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Bookings",
};

function filterHref({ type, status, page }) {
  const params = new URLSearchParams();
  if (type && type !== "all") params.set("type", type);
  if (status && status !== "all") params.set("status", status);
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/bookings?${query}` : "/admin/bookings";
}

function FilterPill({ href, active, children }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

function PageLink({ href, disabled, children }) {
  if (disabled) {
    return (
      <span className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-bold text-muted-foreground opacity-50">
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      scroll={false}
      className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {children}
    </Link>
  );
}

export default async function AdminBookingsPage({ searchParams }) {
  const filters = parseBookingFilters(searchParams);
  let result = null;
  let loadError = null;

  try {
    result = await getAdminBookings(filters);
  } catch (error) {
    console.error("[admin] Failed to load bookings:", error?.message);
    loadError = error?.message || "Bookings couldn't be loaded right now.";
  }

  if (!result) {
    return (
      <AdminLoadError title="Bookings couldn't be loaded" message={loadError} />
    );
  }

  const hasFilters = filters.type !== "all" || filters.status !== "all";
  const firstRow = result.total === 0 ? 0 : (result.page - 1) * BOOKINGS_PER_PAGE + 1;
  const lastRow = Math.min(result.page * BOOKINGS_PER_PAGE, result.total);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
          Reservations
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Bookings
        </h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Every flight and stay reservation, newest first.
        </p>
      </header>

      <section
        aria-label="Filter bookings"
        className="space-y-3 rounded-xl border border-border bg-card p-3 sm:p-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 w-14 shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Type
          </span>
          {BOOKING_TYPE_OPTIONS.map((option) => (
            <FilterPill
              key={option.value}
              href={filterHref({
                type: option.value,
                status: filters.status,
              })}
              active={filters.type === option.value}
            >
              {option.label}
            </FilterPill>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 w-14 shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Status
          </span>
          {BOOKING_STATUS_OPTIONS.map((option) => (
            <FilterPill
              key={option.value}
              href={filterHref({
                type: filters.type,
                status: option.value,
              })}
              active={filters.status === option.value}
            >
              {option.label}
            </FilterPill>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <h2 className="text-sm font-bold text-foreground">
            {result.total === 0
              ? "No bookings found"
              : `Showing ${firstRow}–${lastRow} of ${result.total}`}
          </h2>
          <p className="text-xs text-muted-foreground">
            {result.counts.flights} flight
            {result.counts.flights === 1 ? "" : "s"} · {result.counts.stays}{" "}
            stay{result.counts.stays === 1 ? "" : "s"}
          </p>
        </div>

        {result.rows.length > 0 ? (
          <div className="border-t border-border">
            <BookingsTable rows={result.rows} caption="Filtered bookings" />
          </div>
        ) : (
          <div className="border-t border-border px-5 py-14 text-center">
            <p className="text-sm font-semibold text-foreground">
              No bookings match these filters
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {hasFilters
                ? "Try a different type or status."
                : "New reservations will appear here as they come in."}
            </p>
            {hasFilters && (
              <Link
                href="/admin/bookings"
                className="mt-4 inline-flex h-9 items-center rounded-md bg-primary px-3 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Clear filters
              </Link>
            )}
          </div>
        )}
      </section>

      {result.totalPages > 1 && (
        <nav
          aria-label="Bookings pagination"
          className="flex items-center justify-between gap-3"
        >
          <PageLink
            href={filterHref({
              type: filters.type,
              status: filters.status,
              page: result.page - 1,
            })}
            disabled={result.page <= 1}
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous
          </PageLink>

          <p className="text-xs font-semibold text-muted-foreground">
            Page {result.page} of {result.totalPages}
          </p>

          <PageLink
            href={filterHref({
              type: filters.type,
              status: filters.status,
              page: result.page + 1,
            })}
            disabled={result.page >= result.totalPages}
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </PageLink>
        </nav>
      )}
    </div>
  );
}
