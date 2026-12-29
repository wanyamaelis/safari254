"use client";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import routes from "@/data/routes.json";
import {
  CreditCard,
  Palette,
  ShieldCheck,
  UserRound,
  Settings2,
} from "lucide-react";

const tabIcons = {
  profile: UserRound,
  account: Settings2,
  payments: CreditCard,
  security: ShieldCheck,
  appearance: Palette,
};

export function SettingsSideBar() {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab");
  const activeTab = currentTab || "profile";

  const settingTabs = [
    "profile",
    "account",
    "payments",
    "security",
    "appearance",
  ];
  return (
    <nav
      aria-label="Settings sections"
      className="w-full shrink-0 border-b border-[#e7e7e7] bg-[#f9fafc] p-3 md:w-60 md:border-b-0 md:border-r xl:w-72"
    >
      <ul className="flex flex-col gap-1">
        {settingTabs.map((tab) => {
          const Icon = tabIcons[tab];
          const isActive = activeTab === tab;
          return (
            <li key={tab}>
              <Link
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold capitalize transition-colors",
                  isActive
                    ? "bg-[#ebf3ff] text-[#006ce4]"
                    : "text-[#1a1a1a] hover:bg-white hover:text-[#006ce4]",
                )}
                href={`${routes.settings.path}?tab=${tab}`}
              >
                {Icon && <Icon className="h-4 w-4" />}
                {tab}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
