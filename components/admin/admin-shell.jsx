"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Compass,
  ExternalLink,
  LayoutDashboard,
  Menu,
  Puzzle,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import LogoutBtn from "@/components/LogoutBtn";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/admin/homepage", label: "Homepage", icon: Compass },
  { href: "/admin/modules", label: "Modules & partners", icon: Puzzle },
];

function isActivePath(pathname, item) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function BrandMark() {
  return (
    <span className="flex items-center gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[4px] bg-tertiary text-sm font-black tracking-tight text-tertiary-foreground">
        MS
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-tertiary">
          Matson Safaris
        </span>
        <span className="block truncate text-sm font-extrabold tracking-tight text-white">
          Operations
        </span>
      </span>
    </span>
  );
}

function SidebarContent({ pathname, user, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-6">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
        >
          <BrandMark />
        </Link>
      </div>

      <nav
        aria-label="Admin sections"
        className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3"
      >
        <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
          Workspace
        </p>
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(pathname, item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary",
                active
                  ? "bg-white/10 text-white"
                  : "text-white/65 hover:bg-white/5 hover:text-white",
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-tertiary"
                />
              )}
              <Icon
                aria-hidden="true"
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  active ? "text-tertiary" : "text-white/45",
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-4">
        <Link
          href="/"
          className="flex items-center justify-between gap-2 rounded-md border border-white/15 px-3 py-2.5 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
        >
          View live site
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>

        <div className="flex items-start gap-2 px-1 pt-1">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-tertiary"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">
              {user?.name || "Administrator"}
            </p>
            <p
              className="truncate text-[11px] text-white/55"
              title={user?.email || ""}
            >
              {user?.email || "Admin access"}
            </p>
          </div>
        </div>

        <LogoutBtn
          variant="ghost"
          size="sm"
          btnContent="Sign out"
          className="w-full justify-start gap-2 text-xs font-semibold text-white/65 hover:bg-white/10 hover:text-white"
        />
      </div>
    </div>
  );
}

export function AdminShell({ user, children }) {
  const pathname = usePathname() || "/admin";
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-muted/40 lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <a
        href="#admin-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-foreground focus:shadow-md"
      >
        Skip to content
      </a>

      <aside className="hidden bg-secondary lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <SidebarContent pathname={pathname} user={user} />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur lg:hidden">
          <Link
            href="/admin"
            className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-[4px] bg-tertiary text-xs font-black text-tertiary-foreground">
                MS
              </span>
              <span className="text-sm font-extrabold tracking-tight text-foreground">
                Operations
              </span>
            </span>
          </Link>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open admin navigation"
                className="grid h-9 w-9 place-items-center rounded-md border border-border text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-72 border-none bg-secondary p-0 text-white [&>button]:text-white"
            >
              <SheetTitle className="sr-only">Admin navigation</SheetTitle>
              <SidebarContent
                pathname={pathname}
                user={user}
                onNavigate={() => setMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>
        </header>

        <main id="admin-content" className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
