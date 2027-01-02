import { getAdminDashboardData } from "@/lib/admin/dashboard";
import { OverviewDashboard } from "@/components/admin/overview-dashboard";
import { AdminLoadError } from "@/components/admin/admin-load-error";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Overview",
};

export default async function AdminOverviewPage() {
  let data = null;
  let loadError = null;

  try {
    data = await getAdminDashboardData();
  } catch (error) {
    console.error("[admin] Failed to load dashboard data:", error?.message);
    loadError = error?.message || "Dashboard data couldn't be loaded right now.";
  }

  if (!data) {
    return (
      <AdminLoadError
        title="Dashboard couldn't be loaded"
        message={loadError}
      />
    );
  }

  return <OverviewDashboard data={data} />;
}
