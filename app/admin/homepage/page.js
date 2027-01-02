import { getAdminHomepageData } from "@/lib/admin/homepage";
import { HomepageAdmin } from "@/components/admin/homepage-admin";
import { AdminLoadError } from "@/components/admin/admin-load-error";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Homepage editor",
};

export default async function AdminHomepagePage() {
  let data = null;
  let loadError = null;

  try {
    data = await getAdminHomepageData();
  } catch (error) {
    console.error("[admin] Failed to load homepage items:", error?.message);
    loadError =
      error?.message || "Homepage items couldn't be loaded right now.";
  }

  if (!data) {
    return (
      <AdminLoadError
        title="Homepage items couldn't be loaded"
        message={loadError}
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <HomepageAdmin
        initialDestinations={data.destinations}
        initialPropertyTypes={data.propertyTypes}
        fallbackCounts={data.fallbackCounts}
      />
    </div>
  );
}
