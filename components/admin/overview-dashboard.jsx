import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Building2,
  Compass,
  MapPin,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatShortDate } from "@/lib/admin/format";
import { BookingStatusChart, RevenueBarChart } from "./overview-charts";
import { RecentBookingsList } from "./recent-bookings-list";

function KpiCard({ label, value, meta, icon: Icon }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          {label}
        </p>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tabular-nums tracking-tight text-foreground sm:text-[28px]">
        {value}
      </p>
      <div className="mt-1.5 text-xs text-muted-foreground">{meta}</div>
    </div>
  );
}

function CatalogueRow({ label, active, total, icon: Icon, noun, showProgress = true }) {
  const percent = total > 0 ? Math.round((active / total) * 100) : 0;
  return (
    <li className="py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
          <Icon
            className="h-4 w-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          {label}
        </span>
        <span className="text-xs font-semibold tabular-nums text-muted-foreground">
          {showProgress ? (
            <>
              <span className="text-sm font-bold text-foreground">
                {active}
              </span>{" "}
              / {total} live
            </>
          ) : (
            <>
              <span className="text-sm font-bold text-foreground">
                {total}
              </span>{" "}
              in catalogue
            </>
          )}
        </span>
      </div>
      {showProgress && (
        <div
          role="progressbar"
          aria-label={`${active} of ${total} ${noun} live`}
          aria-valuenow={active}
          aria-valuemin={0}
          aria-valuemax={total}
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
    </li>
  );
}

export function OverviewDashboard({ data }) {
  const { kpis, catalogue, monthly, statusBreakdown, recentBookings, currency } =
    data;
  const delta = kpis.revenueDeltaPct;
  const dir = delta !== null && delta < 0 ? "down" : "up";
  const DeltaIcon = dir === "up" ? ArrowUpRight : ArrowDownRight;

  const chartSummary = monthly
    .map((month) => `${month.month} ${formatCurrency(month.revenue, currency)}`)
    .join(", ");

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
            Control room
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Bookings, revenue and the live homepage at a glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/bookings"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-xs font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            All bookings
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/admin/homepage"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Edit homepage
          </Link>
        </div>
      </header>

      <section
        aria-label="Key figures"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiCard
          label="Paid revenue"
          value={formatCurrency(kpis.revenueTotal, currency)}
          icon={Wallet}
          meta={
            delta !== null ? (
              <>
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 font-bold",
                    dir === "up" ? "text-primary" : "text-destructive",
                  )}
                >
                  <DeltaIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  {Math.abs(delta)}%
                </span>{" "}
                vs previous 30 days
              </>
            ) : (
              <>{formatCurrency(kpis.revenueLast30, currency)} in the last 30 days</>
            )
          }
        />

        <KpiCard
          label="Bookings"
          value={kpis.bookingsTotal}
          icon={Ticket}
          meta={
            <>
              {kpis.paidBookings} paid · {kpis.pendingBookings} pending
            </>
          }
        />

        <KpiCard
          label="Registered users"
          value={kpis.usersTotal}
          icon={Users}
          meta={
            <>
              <span className="font-bold text-primary">+{kpis.newUsers30d}</span>{" "}
              in the last 30 days
            </>
          }
        />

        <KpiCard
          label="Destinations live"
          value={catalogue.activeDestinations}
          icon={MapPin}
          meta={
            <>
              {catalogue.destinations - catalogue.activeDestinations} hidden ·{" "}
              {catalogue.activePropertyTypes} property types live
            </>
          }
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-border bg-card lg:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Revenue, last 6 months
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Paid flight and stay bookings, stacked by month
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-sm bg-secondary"
                />
                Flights
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-sm bg-tertiary"
                />
                Stays
              </span>
            </div>
          </div>
          <div className="px-2 pb-4 pt-3 sm:px-4">
            <div
              role="img"
              aria-label={`Monthly paid revenue over the last six months. ${chartSummary}.`}
              className="h-64 w-full"
            >
              <RevenueBarChart data={monthly} currency={currency} />
            </div>
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-border bg-card lg:col-span-2">
          <div className="px-5 pt-5">
            <h2 className="text-sm font-bold text-foreground">
              Payment status
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              All flight and stay bookings
            </p>
          </div>
          <div className="flex-1 px-5 pb-5 pt-4">
            <BookingStatusChart
              data={statusBreakdown}
              total={kpis.bookingsTotal}
            />
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-border bg-card lg:col-span-3">
          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Latest bookings
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Newest flight and stay reservations
              </p>
            </div>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentBookings.length > 0 ? (
            <RecentBookingsList rows={recentBookings} />
          ) : (
            <div className="border-t border-border px-5 py-12 text-center">
              <p className="text-sm font-semibold text-foreground">
                No bookings yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Flight and stay reservations will show up here as they arrive.
              </p>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card lg:col-span-2">
          <div className="px-5 pt-5">
            <h2 className="text-sm font-bold text-foreground">
              Homepage catalogue
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              What visitors can browse on the live site
            </p>
          </div>

          <ul className="divide-y divide-border px-5 pt-1">
            <CatalogueRow
              label="Safari destinations"
              active={catalogue.activeDestinations}
              total={catalogue.destinations}
              icon={MapPin}
              noun="destinations"
            />
            <CatalogueRow
              label="Property types"
              active={catalogue.activePropertyTypes}
              total={catalogue.propertyTypes}
              icon={Building2}
              noun="property types"
            />
            <CatalogueRow
              label="Stay listings"
              active={catalogue.hotels}
              total={catalogue.hotels}
              icon={BedDouble}
              noun="stay listings"
              showProgress={false}
            />
          </ul>

          <div className="px-5 pb-5 pt-4">
            <Link
              href="/admin/homepage"
              className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-border bg-background text-xs font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Open homepage editor
            </Link>
          </div>
        </div>
      </section>

      <p className="text-xs text-muted-foreground">
        Revenue is summed from paid Stripe payment records. Snapshot generated{" "}
        {formatShortDate(data.generatedAt)}.
      </p>
    </div>
  );
}
