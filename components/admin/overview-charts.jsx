"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactCurrency, formatCurrency } from "@/lib/admin/format";

const SERIES = {
  flights: { label: "Flights", color: "hsl(var(--secondary))" },
  stays: { label: "Stays", color: "hsl(var(--tertiary))" },
};

const STATUS_COLORS = {
  paid: "hsl(var(--primary))",
  pending: "hsl(var(--tertiary))",
  refunded: "hsl(var(--muted-foreground) / 0.45)",
  failed: "hsl(var(--destructive))",
};

function RevenueTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="font-bold text-foreground">{label}</p>
      <dl className="mt-1.5 space-y-1">
        <div className="flex items-center justify-between gap-6">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-sm"
              style={{ backgroundColor: SERIES.flights.color }}
            />
            Flights
          </dt>
          <dd className="font-semibold tabular-nums text-foreground">
            {formatCurrency(point.flights, currency)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-6">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-sm"
              style={{ backgroundColor: SERIES.stays.color }}
            />
            Stays
          </dt>
          <dd className="font-semibold tabular-nums text-foreground">
            {formatCurrency(point.stays, currency)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-6 border-t border-border pt-1">
          <dt className="font-semibold text-foreground">Total</dt>
          <dd className="font-bold tabular-nums text-foreground">
            {formatCurrency(point.revenue, currency)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function StatusTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="font-bold text-foreground">{item.label}</p>
      <p className="mt-0.5 text-muted-foreground">
        {item.value} {item.value === 1 ? "booking" : "bookings"}
      </p>
    </div>
  );
}

export function RevenueBarChart({ data, currency = "USD" }) {
  const hasRevenue = data.some((month) => month.flights > 0 || month.stays > 0);

  if (!hasRevenue) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 px-4 text-center">
        <p className="text-sm font-semibold text-foreground">
          No payments recorded yet
        </p>
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
          Revenue will appear here as soon as the first booking is paid.
        </p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 8, right: 4, bottom: 0, left: -8 }}
        barCategoryGap="28%"
      >
        <CartesianGrid
          vertical={false}
          stroke="hsl(var(--border))"
          strokeDasharray="3 3"
        />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          dy={8}
          tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={58}
          tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          tickFormatter={(value) => formatCompactCurrency(value, currency)}
        />
        <Tooltip
          cursor={{ fill: "hsl(var(--muted))", radius: 4 }}
          content={<RevenueTooltip currency={currency} />}
        />
        <Bar
          dataKey="flights"
          name="Flights"
          stackId="revenue"
          fill={SERIES.flights.color}
          radius={[0, 0, 3, 3]}
          maxBarSize={36}
        />
        <Bar
          dataKey="stays"
          name="Stays"
          stackId="revenue"
          fill={SERIES.stays.color}
          radius={[4, 4, 0, 0]}
          maxBarSize={36}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function BookingStatusChart({ data, total }) {
  const chartData = data.filter((item) => item.value > 0);

  return (
    <div className="flex h-full flex-col">
      <div className="relative mx-auto h-44 w-full max-w-[220px]">
        {total > 0 && chartData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={58}
                  outerRadius={80}
                  paddingAngle={chartData.length > 1 ? 3 : 0}
                  strokeWidth={0}
                >
                  {chartData.map((item) => (
                    <Cell
                      key={item.key}
                      fill={
                        STATUS_COLORS[item.key] ||
                        "hsl(var(--muted-foreground))"
                      }
                    />
                  ))}
                </Pie>
                <Tooltip content={<StatusTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold tabular-nums tracking-tight text-foreground">
                {total}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {total === 1 ? "Booking" : "Bookings"}
              </span>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center rounded-full border border-dashed border-border bg-muted/40 text-xs text-muted-foreground">
            No bookings yet
          </div>
        )}
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2">
        {data.map((item) => (
          <li
            key={item.key}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <span className="flex items-center gap-2 text-muted-foreground">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-sm"
                style={{
                  backgroundColor:
                    STATUS_COLORS[item.key] || "hsl(var(--muted-foreground))",
                }}
              />
              {item.label}
            </span>
            <span className="font-bold tabular-nums text-foreground">
              {item.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
