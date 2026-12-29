import { redirect } from "next/navigation";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { getAdminAccess } from "@/lib/auth/admin";
import { AdminForbidden } from "@/components/admin/admin-forbidden";
import routes from "@/data/routes.json";

export const metadata = {
  title: {
    default: "Homepage editor",
    template: "%s | Matson Safaris Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }) {
  const access = await getAdminAccess();

  if (access.reason === "unauthenticated") {
    redirect(
      routes.login.path + "?callbackPath=" + encodeURIComponent("/admin"),
    );
  }

  if (!access.isAdmin) {
    return <AdminForbidden email={access.user?.email} />;
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#003580] text-white shadow-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-[#febb02]">
              Matson Safaris
            </span>
            <span className="hidden h-5 w-px bg-white/25 sm:block" />
            <span className="hidden items-center gap-1.5 text-sm font-bold sm:inline-flex">
              <ShieldCheck className="h-4 w-4 text-[#febb02]" />
              Admin
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <span
              className="hidden max-w-[220px] truncate text-xs text-white/75 md:inline"
              title={access.user?.email}
            >
              {access.user?.email}
            </span>
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/35 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              View homepage
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      {children}
    </div>
  );
}
