import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";

export function AdminForbidden({ email }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7fa] px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#003580]/10 text-[#003580]">
          <LockKeyhole className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          Admin access required
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {email ? (
            <>
              You&apos;re signed in as{" "}
              <span className="font-semibold text-slate-800">{email}</span>,
              which isn&apos;t an admin account.{" "}
            </>
          ) : null}
          An administrator can grant this account access by promoting it to the
          admin role or adding its email to the site&apos;s admin allowlist.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-2 rounded-[4px] bg-[#006ce4] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#0057b8]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to homepage
        </Link>
      </div>
    </main>
  );
}
