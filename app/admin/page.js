import { getAdminHomepageData } from "@/lib/admin/homepage";
import { HomepageAdmin } from "@/components/admin/homepage-admin";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Homepage editor",
};

export default async function AdminPage() {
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
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-900"
        >
          <h1 className="text-base font-bold">
            Homepage items couldn&apos;t be loaded
          </h1>
          <p className="mt-1">{loadError}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <HomepageAdmin
        initialDestinations={data.destinations}
        initialPropertyTypes={data.propertyTypes}
        fallbackCounts={data.fallbackCounts}
      />
    </main>
  );
}
