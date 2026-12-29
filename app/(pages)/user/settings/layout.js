import { SettingsSideBar } from "@/components/pages/settings/sections/SideBar";
import { BreadcrumbUI } from "@/components/local-ui/breadcrumb";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import routes from "@/data/routes.json";
export default async function SettingsLayout({ children }) {
  const session = await auth();
  const isLoggedIn = !!session?.user?.id;

  if (!isLoggedIn) {
    return redirect(
      routes.login.path +
        "?callbackPath=" +
        encodeURIComponent(routes.settings.path),
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7fa] pb-16">
      <div className="mx-auto w-[95%] max-w-7xl pt-6">
        <BreadcrumbUI className="mb-4" />
        <div className="mb-5">
          <h1 className="text-3xl font-bold text-[#003580]">Settings</h1>
          <p className="mt-1 text-sm text-[#595959]">
            Manage your profile, account, payments and security preferences.
          </p>
        </div>
        <div className="flex flex-col overflow-hidden rounded-lg border border-[#e7e7e7] bg-white shadow-xs md:flex-row">
          <SettingsSideBar />
          {/* Main Content */}
          <div className="flex-1 p-5 sm:p-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
