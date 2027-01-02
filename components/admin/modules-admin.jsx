"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { adminRequest } from "@/lib/helpers.client/adminRequest";
import { ModuleIcon } from "./module-icon";

const FILTERS = [
  { value: "all", label: "All modules" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
      <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-xl font-extrabold tracking-tight text-foreground">
        {value}
      </dd>
      <dd className="text-[11px] text-muted-foreground">{hint}</dd>
    </div>
  );
}

function ModuleCard({ module, pending, onToggle }) {
  const active = module.status === "active";

  return (
    <article className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-secondary text-tertiary">
          <ModuleIcon icon={module.icon} className="h-5 w-5" />
        </span>

        <div className="flex items-center gap-2">
          {module.kind === "extension" ? (
            <span className="rounded-full bg-tertiary/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-foreground">
              Extension
            </span>
          ) : null}
          <Switch
            checked={active}
            onCheckedChange={(checked) => onToggle(module, checked)}
            disabled={pending}
            aria-label={`${module.name} module active`}
          />
        </div>
      </div>

      <h2 className="mt-4 text-base font-extrabold tracking-tight text-foreground">
        {module.name}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {module.summary}
      </p>

      <dl className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-muted/60 px-3 py-2.5 text-xs">
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Currency
          </dt>
          <dd className="mt-0.5 font-extrabold text-foreground">
            {module.currency}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Suppliers
          </dt>
          <dd className="mt-0.5 font-extrabold text-foreground">
            {module.activeSupplierCount} / {module.supplierCount} on
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            B2C markup
          </dt>
          <dd className="mt-0.5 font-extrabold text-foreground">
            {module.markup.b2cPercent}%
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-4">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-bold",
            active ? "text-emerald-700" : "text-muted-foreground",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              active ? "bg-emerald-500" : "bg-muted-foreground/40",
            )}
          />
          {active ? "Taking bookings" : "Switched off"}
        </span>

        <Link
          href={`/admin/modules/${module.key}`}
          className="inline-flex items-center gap-1 rounded-sm text-xs font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Configure
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function ModulesAdmin({ initialModules }) {
  const [modules, setModules] = useState(initialModules);
  const [filter, setFilter] = useState("all");
  const [pendingKeys, setPendingKeys] = useState(() => new Set());

  const summary = useMemo(
    () => ({
      activeModules: modules.filter((module) => module.status === "active")
        .length,
      activeExtensions: modules.filter(
        (module) => module.kind === "extension" && module.status === "active",
      ).length,
      extensionModules: modules.filter((module) => module.kind === "extension")
        .length,
      connectedSuppliers: modules.reduce(
        (total, module) => total + module.connectedSupplierCount,
        0,
      ),
      totalSuppliers: modules.reduce(
        (total, module) => total + module.supplierCount,
        0,
      ),
    }),
    [modules],
  );

  const visibleModules = modules.filter((module) =>
    filter === "all" ? true : module.status === filter,
  );

  async function handleToggle(module, nextActive) {
    setPendingKeys((previous) => new Set(previous).add(module.key));
    try {
      const payload = await adminRequest(`/api/admin/modules/${module.key}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: nextActive ? "active" : "inactive",
        }),
      });
      setModules((previous) =>
        previous.map((entry) =>
          entry.key === payload.module.key ? payload.module : entry,
        ),
      );
      toast.success(
        nextActive
          ? `${module.name} module is now active.`
          : `${module.name} module is switched off.`,
      );
    } catch (error) {
      toast.error(error.message);
    } finally {
      setPendingKeys((previous) => {
        const next = new Set(previous);
        next.delete(module.key);
        return next;
      });
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
          Distribution
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Modules &amp; partners
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Switch on only the modules you sell. Each module can run on your own
          inventory, live supplier APIs, or both in the same search — supplier
          APIs need your own contract and credentials with each partner.
        </p>
      </header>

      <dl className="grid gap-3 sm:grid-cols-3">
        <Stat
          label="Active modules"
          value={`${summary.activeModules} / ${modules.length}`}
          hint="Switched on for customers"
        />
        <Stat
          label="Extension modules"
          value={`${summary.activeExtensions} / ${summary.extensionModules}`}
          hint="Modules beyond stays and flights"
        />
        <Stat
          label="Suppliers connected"
          value={`${summary.connectedSuppliers} / ${summary.totalSuppliers}`}
          hint="Enabled with credentials in place"
        />
      </dl>

      <section
        aria-label="Filter modules"
        className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 sm:p-4"
      >
        {FILTERS.map((option) => {
          const active = filter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(option.value)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </section>

      {visibleModules.length > 0 ? (
        <section
          aria-label="Modules"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {visibleModules.map((module) => (
            <ModuleCard
              key={module.key}
              module={module}
              pending={pendingKeys.has(module.key)}
              onToggle={handleToggle}
            />
          ))}
        </section>
      ) : (
        <div className="rounded-xl border border-border bg-card px-5 py-14 text-center">
          <p className="text-sm font-semibold text-foreground">
            No modules match this filter
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {filter === "active"
              ? "Switch a module on from All modules to see it here."
              : "Every module is currently switched on."}
          </p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="mt-4 inline-flex h-9 items-center rounded-md bg-primary px-3 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Show all modules
          </button>
        </div>
      )}
    </div>
  );
}
