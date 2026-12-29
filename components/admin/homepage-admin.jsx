"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Building2,
  Compass,
  Eye,
  EyeOff,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DestinationFormDialog } from "./destination-form-dialog";
import { PropertyTypeFormDialog } from "./property-type-form-dialog";
import { DeleteItemDialog } from "./delete-item-dialog";

async function apiRequest(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      cache: "no-store",
    });
  } catch {
    throw new Error("Network error. Check your connection and try again.");
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    const error = new Error(
      payload?.message || "The request could not be completed.",
    );
    error.errors = payload?.errors || {};
    error.status = response.status;
    throw error;
  }

  return payload;
}

const endpointFor = (collection, id) =>
  `/api/admin/homepage/${collection}${id ? `/${id}` : ""}`;

export function HomepageAdmin({
  initialDestinations,
  initialPropertyTypes,
  fallbackCounts,
}) {
  const [destinations, setDestinations] = useState(initialDestinations);
  const [propertyTypes, setPropertyTypes] = useState(initialPropertyTypes);
  const [activeTab, setActiveTab] = useState("destinations");
  const [destinationDialog, setDestinationDialog] = useState({
    open: false,
    item: null,
  });
  const [propertyTypeDialog, setPropertyTypeDialog] = useState({
    open: false,
    item: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [pendingIds, setPendingIds] = useState(() => new Set());
  const [reordering, setReordering] = useState(null);

  const liveDestinations = destinations.filter((item) => item.isActive).length;
  const livePropertyTypes = propertyTypes.filter(
    (item) => item.isActive,
  ).length;

  const activeCollection =
    activeTab === "destinations" ? "destinations" : "property-types";
  const activeNoun =
    activeCollection === "destinations" ? "destination" : "property type";
  const activeItems =
    activeCollection === "destinations" ? destinations : propertyTypes;
  const isReordering = reordering === activeCollection;

  const updateList = (collection, updater) => {
    if (collection === "destinations") {
      setDestinations((previous) => updater(previous));
    } else {
      setPropertyTypes((previous) => updater(previous));
    }
  };

  const markPending = (id, pending) => {
    setPendingIds((previous) => {
      const next = new Set(previous);
      if (pending) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const openCreateDialog = () => {
    if (activeCollection === "destinations") {
      setDestinationDialog({ open: true, item: null });
    } else {
      setPropertyTypeDialog({ open: true, item: null });
    }
  };

  async function handleToggleActive(collection, item) {
    const nextActive = !item.isActive;
    markPending(item.id, true);
    try {
      const payload = await apiRequest(endpointFor(collection, item.id), {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextActive }),
      });
      updateList(collection, (items) =>
        items.map((entry) =>
          entry.id === payload.item.id ? payload.item : entry,
        ),
      );
      toast.success(
        nextActive
          ? `${item.name} is now visible on the homepage.`
          : `${item.name} is hidden from the homepage.`,
      );
    } catch (error) {
      toast.error(error.message);
    } finally {
      markPending(item.id, false);
    }
  }

  async function handleMove(collection, index, direction) {
    if (reordering) return;

    const items =
      collection === "destinations" ? destinations : propertyTypes;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    const reordered = [...items];
    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ];

    updateList(collection, () => reordered);
    setReordering(collection);

    try {
      const payload = await apiRequest(endpointFor(collection), {
        method: "PUT",
        body: JSON.stringify({ ids: reordered.map((item) => item.id) }),
      });
      updateList(collection, () => payload.items);
    } catch (error) {
      updateList(collection, () => items);
      toast.error(error.message);
    } finally {
      setReordering(null);
    }
  }

  async function saveDestination(values, id) {
    const payload = await apiRequest(endpointFor("destinations", id), {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(values),
    });

    if (id) {
      updateList("destinations", (items) =>
        items.map((entry) =>
          entry.id === payload.item.id ? payload.item : entry,
        ),
      );
      toast.success("Destination updated.");
    } else {
      updateList("destinations", (items) => [...items, payload.item]);
      toast.success("Destination added to the homepage.");
    }
  }

  async function savePropertyType(values, id) {
    const payload = await apiRequest(endpointFor("property-types", id), {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(values),
    });

    if (id) {
      updateList("property-types", (items) =>
        items.map((entry) =>
          entry.id === payload.item.id ? payload.item : entry,
        ),
      );
      toast.success("Property type updated.");
    } else {
      updateList("property-types", (items) => [...items, payload.item]);
      toast.success("Property type added to the homepage.");
    }
  }

  async function handleDeleteConfirmed() {
    if (!deleteTarget || deleting) return;

    const { collection, item } = deleteTarget;
    setDeleting(true);
    try {
      await apiRequest(endpointFor(collection, item.id), { method: "DELETE" });
      updateList(collection, (items) =>
        items.filter((entry) => entry.id !== item.id),
      );
      toast.success(
        collection === "destinations"
          ? "Destination deleted."
          : "Property type deleted.",
      );
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#003580]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#003580]">
            <Compass className="h-3.5 w-3.5" />
            Homepage content
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Homepage editor
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
            Manage the featured safari destinations and property types shown on
            the homepage. Edits publish as soon as you save.
          </p>
        </div>

        <dl className="flex shrink-0 gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
            <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Destinations live
            </dt>
            <dd className="mt-0.5 text-base font-extrabold text-slate-900">
              {liveDestinations}
              <span className="text-xs font-semibold text-slate-400">
                {" "}
                / {destinations.length}
              </span>
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
            <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Property types live
            </dt>
            <dd className="mt-0.5 text-base font-extrabold text-slate-900">
              {livePropertyTypes}
              <span className="text-xs font-semibold text-slate-400">
                {" "}
                / {propertyTypes.length}
              </span>
            </dd>
          </div>
        </dl>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="h-auto w-full justify-start gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm sm:w-auto">
            <TabsTrigger
              value="destinations"
              className="gap-1.5 rounded-md px-3 py-2 text-xs font-bold data-[state=active]:bg-[#003580] data-[state=active]:text-white data-[state=active]:shadow-sm"
            >
              Safari destinations
              <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-extrabold">
                {destinations.length}
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="property-types"
              className="gap-1.5 rounded-md px-3 py-2 text-xs font-bold data-[state=active]:bg-[#003580] data-[state=active]:text-white data-[state=active]:shadow-sm"
            >
              Property types
              <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-extrabold">
                {propertyTypes.length}
              </span>
            </TabsTrigger>
          </TabsList>

          <button
            type="button"
            onClick={openCreateDialog}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[4px] bg-[#006ce4] px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0057b8]"
          >
            <Plus className="h-4 w-4" />
            Add {activeNoun}
          </button>
        </div>

        <TabsContent value="destinations" className="mt-0">
          <DestinationList
            items={destinations}
            fallbackCount={fallbackCounts?.destinations ?? 0}
            pendingIds={pendingIds}
            reordering={isReordering}
            onAdd={openCreateDialog}
            onEdit={(item) => setDestinationDialog({ open: true, item })}
            onDelete={(item) =>
              setDeleteTarget({ collection: "destinations", item })
            }
            onToggle={(item) => handleToggleActive("destinations", item)}
            onMove={(index, direction) =>
              handleMove("destinations", index, direction)
            }
          />
        </TabsContent>

        <TabsContent value="property-types" className="mt-0">
          <PropertyTypeList
            items={propertyTypes}
            fallbackCount={fallbackCounts?.propertyTypes ?? 0}
            pendingIds={pendingIds}
            reordering={isReordering}
            onAdd={openCreateDialog}
            onEdit={(item) => setPropertyTypeDialog({ open: true, item })}
            onDelete={(item) =>
              setDeleteTarget({ collection: "property-types", item })
            }
            onToggle={(item) => handleToggleActive("property-types", item)}
            onMove={(index, direction) =>
              handleMove("property-types", index, direction)
            }
          />
        </TabsContent>
      </Tabs>

      <DestinationFormDialog
        open={destinationDialog.open}
        item={destinationDialog.item}
        onOpenChange={(open) =>
          setDestinationDialog((previous) => ({ ...previous, open }))
        }
        onSave={saveDestination}
      />

      <PropertyTypeFormDialog
        open={propertyTypeDialog.open}
        item={propertyTypeDialog.item}
        onOpenChange={(open) =>
          setPropertyTypeDialog((previous) => ({ ...previous, open }))
        }
        onSave={savePropertyType}
      />

      <DeleteItemDialog
        target={deleteTarget}
        deleting={deleting}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={handleDeleteConfirmed}
      />
    </div>
  );
}

function DestinationList({
  items,
  fallbackCount,
  pendingIds,
  reordering,
  onAdd,
  onEdit,
  onDelete,
  onToggle,
  onMove,
}) {
  if (!items.length) {
    return (
      <EmptyState
        icon={Compass}
        title="No safari destinations yet"
        description={
          fallbackCount > 0
            ? `The homepage is showing ${fallbackCount} built-in fallback destinations until you add the first one here.`
            : "Add a destination to start filling the homepage carousel."
        }
        actionLabel="Add your first destination"
        onAction={onAdd}
      />
    );
  }

  return (
    <section
      aria-label="Safari destinations"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <ul className="divide-y divide-slate-100">
        {items.map((item, index) => {
          const pending = pendingIds.has(item.id);
          return (
            <li
              key={item.id}
              className={cn(
                "flex flex-col gap-4 p-4 transition-opacity sm:flex-row sm:items-center",
                pending && "opacity-60",
              )}
            >
              <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-20 sm:w-32">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, 128px"
                  className="object-cover"
                />
                {!item.isActive ? (
                  <span
                    className="absolute inset-0 bg-slate-900/45"
                    aria-hidden="true"
                  />
                ) : null}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                    {item.name}
                  </h2>
                  {item.badge ? (
                    <span className="rounded-[3px] bg-[#003580]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#003580]">
                      {item.badge}
                    </span>
                  ) : null}
                  {!item.isActive ? (
                    <span className="rounded-[3px] bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      Hidden
                    </span>
                  ) : null}
                </div>

                <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    {[item.city, item.country].filter(Boolean).join(", ")}
                  </span>
                  {item.category ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                    </>
                  ) : null}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">
                    {item.rating.toFixed(1)}{" "}
                    {item.ratingLabel ? (
                      <span className="font-normal text-slate-500">
                        {item.ratingLabel}
                      </span>
                    ) : null}
                  </span>
                  <span>
                    From ${item.startingPrice.toLocaleString("en-US")}/night
                  </span>
                  <span>
                    {item.verifiedLodges.toLocaleString("en-US")} verified stays
                  </span>
                </div>
              </div>

              <ItemControls
                name={item.name}
                noun="destination"
                index={index}
                total={items.length}
                isActive={item.isActive}
                pending={pending}
                reordering={reordering}
                onToggle={() => onToggle(item)}
                onEdit={() => onEdit(item)}
                onDelete={() => onDelete(item)}
                onMoveUp={() => onMove(index, -1)}
                onMoveDown={() => onMove(index, 1)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function PropertyTypeList({
  items,
  fallbackCount,
  pendingIds,
  reordering,
  onAdd,
  onEdit,
  onDelete,
  onToggle,
  onMove,
}) {
  if (!items.length) {
    return (
      <EmptyState
        icon={Building2}
        title="No property types yet"
        description={
          fallbackCount > 0
            ? `The homepage is showing ${fallbackCount} built-in fallback property types until you add the first one here.`
            : "Add a property type to populate the Browse by property type section."
        }
        actionLabel="Add your first property type"
        onAction={onAdd}
      />
    );
  }

  return (
    <section
      aria-label="Property types"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <ul className="divide-y divide-slate-100">
        {items.map((item, index) => {
          const pending = pendingIds.has(item.id);
          return (
            <li
              key={item.id}
              className={cn(
                "flex flex-col gap-4 p-4 transition-opacity sm:flex-row sm:items-center",
                pending && "opacity-60",
              )}
            >
              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-16 sm:w-24">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, 96px"
                  className="object-cover"
                />
                {!item.isActive ? (
                  <span
                    className="absolute inset-0 bg-slate-900/45"
                    aria-hidden="true"
                  />
                ) : null}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                    {item.name}
                  </h2>
                  {!item.isActive ? (
                    <span className="rounded-[3px] bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      Hidden
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {item.count ? (
                    <>
                      <span>{item.count}</span>
                      <span aria-hidden="true"> · </span>
                    </>
                  ) : null}
                  <span>
                    Links to{" "}
                    <span className="font-mono text-slate-600">
                      {item.href}
                    </span>
                  </span>
                </p>
              </div>

              <ItemControls
                name={item.name}
                noun="property type"
                index={index}
                total={items.length}
                isActive={item.isActive}
                pending={pending}
                reordering={reordering}
                onToggle={() => onToggle(item)}
                onEdit={() => onEdit(item)}
                onDelete={() => onDelete(item)}
                onMoveUp={() => onMove(index, -1)}
                onMoveDown={() => onMove(index, 1)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ItemControls({
  name,
  noun,
  index,
  total,
  isActive,
  pending,
  reordering,
  onToggle,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
}) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
      <div
        className="flex items-center gap-1"
        role="group"
        aria-label={`Reorder ${name}`}
      >
        <IconButton
          label={`Move ${name} up`}
          onClick={onMoveUp}
          disabled={index === 0 || reordering}
        >
          <ArrowUp className="h-4 w-4" />
        </IconButton>
        <IconButton
          label={`Move ${name} down`}
          onClick={onMoveDown}
          disabled={index === total - 1 || reordering}
        >
          <ArrowDown className="h-4 w-4" />
        </IconButton>
      </div>

      <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600">
        <Switch
          checked={isActive}
          disabled={pending}
          onCheckedChange={onToggle}
          aria-label={`Show ${name} on homepage`}
        />
        <span className="inline-flex items-center gap-1">
          {isActive ? (
            <Eye className="h-3.5 w-3.5 text-[#008009]" />
          ) : (
            <EyeOff className="h-3.5 w-3.5 text-slate-400" />
          )}
          {isActive ? "Live" : "Hidden"}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onEdit}
          disabled={pending}
          className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 transition-colors hover:border-[#006ce4] hover:text-[#006ce4] disabled:opacity-50"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>
        <IconButton
          label={`Delete ${noun} ${name}`}
          onClick={onDelete}
          disabled={pending}
          tone="danger"
        >
          <Trash2 className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  );
}

function IconButton({ label, onClick, disabled, children, tone = "default" }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-[4px] border bg-white transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        tone === "danger"
          ? "border-slate-200 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
          : "border-slate-200 text-slate-600 hover:border-[#006ce4] hover:bg-[#f0f6fd] hover:text-[#006ce4]",
      )}
    >
      {children}
    </button>
  );
}

function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#003580]/10 text-[#003580]">
        <Icon className="h-5 w-5" />
      </div>
      <h2 className="mt-3 text-base font-bold text-slate-900">{title}</h2>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-slate-500">
        {description}
      </p>
      <button
        type="button"
        onClick={onAction}
        className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-[4px] bg-[#006ce4] px-4 text-sm font-bold text-white transition-colors hover:bg-[#0057b8]"
      >
        <Plus className="h-4 w-4" />
        {actionLabel}
      </button>
    </div>
  );
}
