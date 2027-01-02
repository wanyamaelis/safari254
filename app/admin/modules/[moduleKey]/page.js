import { notFound } from "next/navigation";
import { SUPPORTED_CURRENCIES, getModuleDefinition } from "@/data/modules";
import { getAdminModule } from "@/lib/admin/modules";
import { ModuleDetail } from "@/components/admin/module-detail";
import { AdminLoadError } from "@/components/admin/admin-load-error";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }) {
  const moduleDef = getModuleDefinition(params.moduleKey);
  return {
    title: moduleDef ? `${moduleDef.name} module` : "Module",
  };
}

export default async function AdminModuleDetailPage({ params }) {
  const moduleDef = getModuleDefinition(params.moduleKey);
  if (!moduleDef) notFound();

  let moduleData = null;
  let loadError = null;

  try {
    moduleData = await getAdminModule(params.moduleKey);
  } catch (error) {
    console.error(
      `[admin] Failed to load ${params.moduleKey} module:`,
      error?.message,
    );
    loadError = error?.message || "This module couldn't be loaded right now.";
  }

  if (!moduleData) {
    return (
      <AdminLoadError
        title={`${moduleDef.name} module couldn't be loaded`}
        message={loadError}
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <ModuleDetail
        initialModule={moduleData}
        currencies={SUPPORTED_CURRENCIES}
      />
    </div>
  );
}
