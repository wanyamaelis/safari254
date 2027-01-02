import { getAdminModulesData } from "@/lib/admin/modules";
import { ModulesAdmin } from "@/components/admin/modules-admin";
import { AdminLoadError } from "@/components/admin/admin-load-error";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Modules & partners",
};

export default async function AdminModulesPage() {
  let data = null;
  let loadError = null;

  try {
    data = await getAdminModulesData();
  } catch (error) {
    console.error("[admin] Failed to load modules:", error?.message);
    loadError = error?.message || "Modules couldn't be loaded right now.";
  }

  if (!data) {
    return (
      <AdminLoadError title="Modules couldn't be loaded" message={loadError} />
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <ModulesAdmin initialModules={data.modules} />
    </div>
  );
}
