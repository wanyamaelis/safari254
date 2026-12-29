"use client";

import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

export function adminFieldClass(hasError) {
  return cn(
    "h-10 w-full rounded-md border bg-white px-3 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
      : "border-slate-300 focus:border-[#006ce4] focus:ring-[#006ce4]/25",
  );
}

export function adminTextareaClass(hasError) {
  return cn(
    "min-h-20 w-full resize-y rounded-md border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
      : "border-slate-300 focus:border-[#006ce4] focus:ring-[#006ce4]/25",
  );
}

export function FormField({
  id,
  label,
  error,
  hint,
  required,
  className,
  children,
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-xs font-bold text-slate-700">
        {label}
        {required ? (
          <span className="ml-0.5 text-red-500" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-[11px] font-medium leading-snug text-red-600"
        >
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11px] leading-snug text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({
  id,
  label,
  error,
  hint,
  required,
  className,
  ...inputProps
}) {
  return (
    <FormField
      id={id}
      label={label}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <input
        id={id}
        name={id}
        required={required}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={adminFieldClass(Boolean(error))}
        {...inputProps}
      />
    </FormField>
  );
}

export function VisibilitySwitch({ id, checked, onCheckedChange, label, description }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div>
        <p id={`${id}-label`} className="text-sm font-bold text-slate-900">
          {label}
        </p>
        <p className="mt-0.5 text-xs leading-snug text-slate-500">
          {description}
        </p>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-labelledby={`${id}-label`}
      />
    </div>
  );
}
