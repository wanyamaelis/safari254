"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  CircleAlert,
  CircleCheck,
  CircleX,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { adminRequest } from "@/lib/helpers.client/adminRequest";
import { FormField, adminFieldClass } from "./form-field";

const ENVIRONMENT_OPTIONS = [
  { value: "development", label: "Development (sandbox)" },
  { value: "production", label: "Production (live)" },
];

const TEST_STYLES = {
  verified: {
    icon: CircleCheck,
    label: "Connection verified",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  attention: {
    icon: CircleAlert,
    label: "Saved — live check not available",
    className: "border-amber-200 bg-amber-50 text-amber-900",
  },
  failed: {
    icon: CircleX,
    label: "Connection failed",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

function formatTestedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return (
    date.toLocaleString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC"
  );
}

function TestResult({ test }) {
  const style = TEST_STYLES[test.status] || TEST_STYLES.failed;
  const Icon = style.icon;

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs",
        style.className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-bold">{style.label}</p>
        <p className="mt-0.5 leading-snug">{test.message}</p>
        <p className="mt-0.5 text-[11px] opacity-75">
          Tested {formatTestedAt(test.testedAt)}
        </p>
      </div>
    </div>
  );
}

export function SupplierCard({ moduleKey, supplier, onUpdated }) {
  const [current, setCurrent] = useState(supplier);
  const [environment, setEnvironment] = useState(supplier.environment);
  const [values, setValues] = useState({});
  const [visibleFields, setVisibleFields] = useState({});
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const baseUrl = `/api/admin/modules/${moduleKey}/suppliers/${supplier.key}`;
  const busy = saving || testing || toggling;
  const hasSavedCredentials = current.fields.some((field) => field.configured);

  function commit(nextSupplier) {
    setCurrent(nextSupplier);
    onUpdated(nextSupplier);
  }

  function buildCredentialPayload() {
    const credentials = {};
    for (const field of current.fields) {
      const value = (values[field.key] || "").trim();
      if (value) credentials[field.key] = value;
    }
    return credentials;
  }

  async function handleToggleEnabled(checked) {
    setToggling(true);
    try {
      const payload = await adminRequest(baseUrl, {
        method: "PATCH",
        body: JSON.stringify({ enabled: checked }),
      });
      commit(payload.supplier);
      toast.success(`${current.name} switched ${checked ? "on" : "off"}.`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setToggling(false);
    }
  }

  async function save({ silent = false } = {}) {
    const credentials = buildCredentialPayload();
    const payload = { environment };
    if (Object.keys(credentials).length > 0) payload.credentials = credentials;

    const result = await adminRequest(baseUrl, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });

    setValues({});
    setVisibleFields({});
    setEnvironment(result.supplier.environment);
    commit(result.supplier);

    if (!silent) toast.success(`${current.name} credentials saved.`);
    return result.supplier;
  }

  async function handleSave() {
    if (busy) return;
    setSaving(true);
    try {
      await save();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    if (busy) return;
    setTesting(true);
    try {
      const credentials = buildCredentialPayload();
      if (
        Object.keys(credentials).length > 0 ||
        environment !== current.environment
      ) {
        await save({ silent: true });
      }

      const payload = await adminRequest(`${baseUrl}/test`, {
        method: "POST",
      });
      commit(payload.supplier);

      const test = payload.supplier.lastTest;
      if (test?.status === "verified") toast.success(test.message);
      else if (test?.status === "attention") toast(test.message);
      else toast.error(test?.message || "Connection failed.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setTesting(false);
    }
  }

  async function handleRemoveCredentials() {
    if (busy) return;
    setSaving(true);
    try {
      const payload = await adminRequest(baseUrl, {
        method: "PATCH",
        body: JSON.stringify({ clearCredentials: true }),
      });
      setValues({});
      setConfirmRemove(false);
      commit(payload.supplier);
      toast.success(`Saved credentials removed for ${current.name}.`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  const credentialBadge = !current.needsCredentials ? (
    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
      No API needed
    </span>
  ) : current.credentialsConfigured ? (
    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
      Credentials saved
    </span>
  ) : (
    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">
      Not configured
    </span>
  );

  return (
    <section
      aria-labelledby={`supplier-${supplier.key}-name`}
      className="rounded-xl border border-border bg-card shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-4 sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              id={`supplier-${supplier.key}-name`}
              className="text-base font-extrabold tracking-tight text-foreground"
            >
              {current.name}
            </h3>
            <span className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {current.category}
            </span>
            {credentialBadge}
          </div>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {current.description}
          </p>
          {current.auth ? (
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
              <span className="font-bold text-foreground">Auth:</span>{" "}
              {current.auth}
            </p>
          ) : null}
          {current.sdk ? (
            <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
              <span className="font-bold text-foreground">SDK:</span>{" "}
              {current.sdk}
            </p>
          ) : null}
          {current.docsUrl ? (
            <a
              href={current.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex items-center gap-1 rounded-sm text-xs font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Supplier docs
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            id={`supplier-${supplier.key}-enabled`}
            className="text-xs font-bold text-muted-foreground"
          >
            {current.enabled ? "On" : "Off"}
          </span>
          <Switch
            checked={current.enabled}
            onCheckedChange={handleToggleEnabled}
            disabled={busy}
            aria-labelledby={`supplier-${supplier.key}-enabled`}
          />
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {current.needsCredentials ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id={`supplier-${supplier.key}-environment`}
              label="Environment"
              hint="Keep on Development until a test booking works."
            >
              <select
                id={`supplier-${supplier.key}-environment`}
                value={environment}
                onChange={(event) => setEnvironment(event.target.value)}
                disabled={busy}
                className={adminFieldClass(false)}
              >
                {ENVIRONMENT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>

            {current.fields.map((field) => {
              const inputId = `supplier-${supplier.key}-${field.key}`;
              const isVisible = Boolean(visibleFields[field.key]);
              const isSecret = field.secret !== false;
              const savedHint = field.configured
                ? isSecret
                  ? "Saved and encrypted. Leave blank to keep it."
                  : "Saved. Leave blank to keep it."
                : undefined;

              if (!isSecret) {
                return (
                  <FormField
                    key={field.key}
                    id={inputId}
                    label={field.label}
                    required={field.required}
                    hint={savedHint}
                  >
                    <input
                      id={inputId}
                      name={inputId}
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      disabled={busy}
                      value={values[field.key] || ""}
                      placeholder={
                        field.configured
                          ? "Saved — enter a new value to replace"
                          : field.placeholder || "Enter value"
                      }
                      onChange={(event) => {
                        const { value } = event.target;
                        setValues((previous) => ({
                          ...previous,
                          [field.key]: value,
                        }));
                      }}
                      className={adminFieldClass(false)}
                    />
                  </FormField>
                );
              }

              return (
                <FormField
                  key={field.key}
                  id={inputId}
                  label={field.label}
                  required={field.required}
                  hint={savedHint}
                >
                  <div className="relative">
                    <input
                      id={inputId}
                      name={inputId}
                      type={isVisible ? "text" : "password"}
                      autoComplete="off"
                      spellCheck={false}
                      disabled={busy}
                      value={values[field.key] || ""}
                      placeholder={
                        field.configured
                          ? "Saved — enter a new value to replace"
                          : field.placeholder || "Paste your credential"
                      }
                      onChange={(event) => {
                        const { value } = event.target;
                        setValues((previous) => ({
                          ...previous,
                          [field.key]: value,
                        }));
                      }}
                      className={cn(adminFieldClass(false), "pr-10")}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleFields((previous) => ({
                          ...previous,
                          [field.key]: !isVisible,
                        }))
                      }
                      aria-label={
                        isVisible
                          ? `Hide ${field.label}`
                          : `Show ${field.label}`
                      }
                      className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {isVisible ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </FormField>
              );
            })}
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-muted-foreground">
            This supplier runs on your own inventory — no API credentials are
            needed.
          </p>
        )}

        {current.lastTest ? <TestResult test={current.lastTest} /> : null}

        <div className="flex flex-wrap items-center gap-2">
          {current.needsCredentials ? (
            <>
              <button
                type="button"
                onClick={handleTest}
                disabled={busy}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {testing ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {testing ? "Testing connection..." : "Test API connection"}
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={busy}
                className="inline-flex h-9 items-center rounded-md border border-border bg-background px-3 text-xs font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save supplier"}
              </button>
            </>
          ) : null}

          {current.needsCredentials && hasSavedCredentials ? (
            confirmRemove ? (
              <span className="inline-flex flex-wrap items-center gap-1.5 text-xs font-semibold text-red-700">
                Remove saved credentials?
                <button
                  type="button"
                  onClick={handleRemoveCredentials}
                  disabled={busy}
                  className="rounded bg-red-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  Remove
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRemove(false)}
                  disabled={busy}
                  className="rounded border border-border px-2 py-1 text-[11px] font-bold text-foreground hover:bg-muted disabled:opacity-60"
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                disabled={busy}
                className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-xs font-bold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove credentials
              </button>
            )
          ) : null}
        </div>
      </div>
    </section>
  );
}
