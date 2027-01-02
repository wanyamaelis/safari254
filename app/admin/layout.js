import { redirect } from "next/navigation";
import { getAdminAccess } from "@/lib/auth/admin";
import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { AdminShell } from "@/components/admin/admin-shell";
import routes from "@/data/routes.json";

export const metadata = {
  title: {
    default: "Admin",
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

  return <AdminShell user={access.user}>{children}</AdminShell>;
}
