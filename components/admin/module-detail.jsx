"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminRequest } from "@/lib/helpers.client/adminRequest";
import { FormField, TextField, adminFieldClass } from "./form-field";
import { ModuleIcon } from "./module-icon";
import { SupplierCard } from "./supplier-card";

function toForm(module) {
  return {
    status: module.status,
    currency: module.currency,
    b2cPercent: String(module.markup.b2cPercent ?? 0),
    b2bPercent: String(module.markup.b2bPercent ?? 0),
    taxPercent: String(module.markup.taxPercent ?? 0),
  };
}

export function ModuleDetail({ initialModule, currencies }) {
  const [module, setModule] = useState(initialModule);
  const [activeTab, setActiveTab] = useState("settings");
  const [form, setForm] = useState(() => toForm(initialModule));
  const [errors, setErrors] = useState({});
  const [savingSettings, setSavingSettings] = useState(false);

  const counts = useMemo(() => {
    const suppliers = module.suppliers || [];
    return {
      active: suppliers.filter((supplier) => supplier.enabled).length,
      connected: suppliers.filter(
        (supplier) =>
          supplier.enabled &&
          (supplier.credentialsConfigured || !supplier.needsCredentials),
      ).length,
      total: suppliers.length,
    };
  }, [module.suppliers]);

  function handleSupplierUpdated(updatedSupplier) {
    setModule((previous) => ({
      ...previous,
      suppliers: previous.suppliers.map((supplier) =>
        supplier.key === updatedSupplier.key ? updatedSupplier : supplier,
      ),
    }));
  }

  async function handleSaveSettings(event) {
    event.preventDefault();
    if (savingSettings) return;

    const nextErrors = {};
    const markup = {};

    for (const [field, label] of [
      ["b2cPercent", "B2C markup"],
      ["b2bPercent", "B2B markup"],
      ["taxPercent", "Tax"],
    ]) {
      const raw = form[field].trim();
      if (raw === "" || Number.isNaN(Number(raw))) {
        nextErrors[field] = `${label} must be a number.`;
        continue;
      }
      const value = Number(raw);
      if (value < 0 || value > 100) {
        nextErrors[field] = `${label} must be between 0 and 100.`;
        continue;
      }
      markup[field] = value;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSavingSettings(true);
    setErrors({});
    try {
      const payload = await adminRequest(`/api/admin/modules/${module.key}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: form.status,
          currency: form.currency,
          markup,
        }),
      });
      setModule(payload.module);
      setForm(toForm(payload.module));
      toast.success("Module settings saved.");
    } catch (error) {
      setErrors(error.errors || {});
      toast.error(error.message || "Couldn't save the module settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  const isActive = module.status === "active";

  return (
    <div className="space-y-6">
      <Link
        href="/admin/modules"
        className="inline-flex items-center gap-1.5 rounded-sm text-xs font-bold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        All modules
      </Link>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-secondary text-tertiary">
            <ModuleIcon icon={module.icon} className="h-6 w-6" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {module.name}
              </h1>
              <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {module.kind === "extension" ? "Extension module" : "Core module"}
              </span>
            </div>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {module.description}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
                  isActive
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-muted text-muted-foreground",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isActive ? "bg-emerald-500" : "bg-muted-foreground/40",
                  )}
                />
                {isActive ? "Active" : "Inactive"}
              </span>
              <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                {module.currency}
              </span>
              <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                {counts.active} of {counts.total} suppliers on
              </span>
              <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                {counts.connected} connected
              </span>
            </div>
          </div>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="settings">Module settings</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers &amp; API credentials</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="mt-0">
          <form onSubmit={handleSaveSettings} className="space-y-4" noValidate>
            <section className="rounded-xl border border-border bg-card shadow-sm">
              <div className="border-b border-border px-4 py-3 sm:px-5">
                <h2 className="text-sm font-extrabold text-foreground">
                  Module status &amp; currency
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Switch the module on only when its suppliers are ready to
                  take bookings.
                </p>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4 rounded-lg border border-border bg-muted/50 p-3">
                  <div>
                    <p
                      id="module-status-label"
                      className="text-sm font-bold text-foreground"
                    >
                      Module status
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                      {form.status === "active"
                        ? "Active — customers can search and book this module."
                        : "Inactive — customers can't book this module until you switch it on."}
                    </p>
                  </div>
                  <Switch
                    id="module-status"
                    checked={form.status === "active"}
                    onCheckedChange={(checked) =>
                      setForm((previous) => ({
                        ...previous,
                        status: checked ? "active" : "inactive",
                      }))
                    }
                    disabled={savingSettings}
                    aria-labelledby="module-status-label"
                  />
                </div>

                <FormField
                  id="module-currency"
                  label="Booking currency"
                  hint="Rates from every supplier in this module are shown in this currency."
                >
                  <select
                    id="module-currency"
                    value={form.currency}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        currency: event.target.value,
                      }))
                    }
                    disabled={savingSettings}
                    className={adminFieldClass(false)}
                  >
                    {currencies.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card shadow-sm">
              <div className="border-b border-border px-4 py-3 sm:px-5">
                <h2 className="text-sm font-extrabold text-foreground">
                  Markup &amp; tax
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Applied on top of supplier rates for retail customers and
                  B2B agents.
                </p>
              </div>

              <div className="grid gap-4 p-4 sm:grid-cols-3 sm:p-5">
                <TextField
                  id="module-b2c"
                  label="B2C markup (%)"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="100"
                  step="0.1"
                  disabled={savingSettings}
                  error={errors.b2cPercent}
                  hint="Added to the supplier rate shown to retail customers."
                  value={form.b2cPercent}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      b2cPercent: event.target.value,
                    }))
                  }
                />
                <TextField
                  id="module-b2b"
                  label="B2B markup (%)"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="100"
                  step="0.1"
                  disabled={savingSettings}
                  error={errors.b2bPercent}
                  hint="Applied to agent and business bookings."
                  value={form.b2bPercent}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      b2bPercent: event.target.value,
                    }))
                  }
                />
                <TextField
                  id="module-tax"
                  label="Tax (%)"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="100"
                  step="0.1"
                  disabled={savingSettings}
                  error={errors.taxPercent}
                  hint="Added on top of the marked-up rate."
                  value={form.taxPercent}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      taxPercent: event.target.value,
                    }))
                  }
                />
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {savingSettings ? "Saving..." : "Save settings"}
              </button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="suppliers" className="mt-0 space-y-4">
          <p className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            <span className="font-bold text-foreground">
              How supplier connections work:{" "}
            </span>
            supplier APIs need your own contract and credentials with each
            supplier. Connecting one gives the booking flow access to its
            inventory — it doesn&apos;t supply inventory by itself. Keep each
            supplier on Development until a test booking works, then switch it
            to Production.
          </p>

          {module.suppliers.map((supplier) => (
            <SupplierCard
              key={supplier.key}
              moduleKey={module.key}
              supplier={supplier}
              onUpdated={handleSupplierUpdated}
            />
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
