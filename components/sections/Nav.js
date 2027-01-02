import { ActiveNavLink } from "@/components/local-ui/nav/ActiveNavLink";
import { Logo } from "@/components/Logo";
import { AvatarWithName } from "@/components/local-ui/nav/AvatarWithName";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SideBar } from "@/components/local-ui/nav/SideBar";
import { cn } from "@/lib/utils";
import routes from "@/data/routes.json";
import user from "@/public/icons/user.svg";
import card from "@/public/icons/card.svg";
import settings from "@/public/icons/settings.svg";
import Image from "next/image";
import { BookCopyIcon, Heart, HelpCircle, ShieldCheck, Sparkles } from "lucide-react";
import { getUserDetails } from "@/lib/services/user";
import { isAdminIdentity } from "@/lib/auth/adminAccess";

export async function Nav({ className, type = "default", session, ...props }) {
  const isLoggedIn = !!session?.user;
  let nameOfUser, avatar, isAdmin = false;
  if (isLoggedIn) {
    const userData = await getUserDetails(session?.user?.id);
    avatar = userData?.profileImage;
    nameOfUser = (userData?.firstName || "Guest") + " " + (userData?.lastName || "");
    isAdmin = isAdminIdentity({
      role: userData?.role,
      email: session?.user?.email || userData?.email,
    });
  }

  const sideBarLinksUser = [
    ...(isAdmin
      ? [
          {
            title: "Admin dashboard",
            href: "/admin",
            icon: <ShieldCheck height={18} width={18} />,
          },
        ]
      : []),
    {
      title: "Profile",
      href: "/user/profile",
      icon: <Image src={user} alt="user_icon" height={18} width={18} />,
    },
    {
      title: "My Bookings",
      href: "/user/my_bookings",
      icon: <BookCopyIcon height={18} width={18} />,
    },
    {
      title: "Payments",
      href: "/user/payments",
      icon: <Image src={card} alt="card_icon" height={18} width={18} />,
    },
    {
      title: "Settings",
      href: "/user/settings",
      icon: <Image src={settings} alt="settings_icon" height={18} width={18} />,
    },
  ];

  return (
    <header className={cn("w-full bg-[#003580] text-white shadow-md select-none", className)} {...props}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Header Row */}
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-6">
            <Logo otherFill="white" />
          </div>

          {/* Right Action Utilities (Booking.com style) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Currency */}
            <button
              type="button"
              className="hidden sm:inline-flex items-center justify-center text-xs font-bold text-white hover:bg-white/10 rounded-[4px] px-2.5 py-1.5 transition-colors"
              title="Currency: USD"
            >
              USD
            </button>

            {/* Language / Region */}
            <span
              className="hidden md:inline-flex items-center gap-1 text-xs font-semibold text-white/90 hover:bg-white/10 rounded-[4px] px-2 py-1.5 transition-colors cursor-default"
            >
              <span className="text-sm">🇬🇧</span>
              <span>EN</span>
            </span>

            {/* Help / Support */}
            <Link
              href="/#support"
              className="hidden lg:inline-flex items-center gap-1 text-xs font-medium text-white/90 hover:bg-white/10 rounded-[4px] px-2.5 py-1.5 transition-colors"
              title="Customer Service Help"
            >
              <HelpCircle className="h-4 w-4" />
              <span>Help</span>
            </Link>

            {/* Partner / Lodge listing link */}
            <Link
              href="/#partner"
              className="hidden xl:inline-flex items-center text-xs font-semibold text-white hover:bg-white/10 rounded-[4px] px-3 py-1.5 border border-white/40 transition-colors"
            >
              List your property
            </Link>

            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                {/* Saved / Favourites */}
                <Link
                  href={routes.favourites.path}
                  className="inline-flex items-center justify-center p-2 text-white hover:bg-white/10 rounded-[4px] transition-colors"
                  title="Saved Favourites"
                >
                  <Heart className="h-5 w-5" />
                </Link>

                {/* User menu with Genius badge */}
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-flex items-center gap-1 rounded bg-[#febb02] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#1a1a1a] shadow-xs">
                    <Sparkles className="h-3 w-3 fill-current" />
                    Genius
                  </span>
                  <AvatarWithName
                    sideBarLinksUser={sideBarLinksUser}
                    profileName={nameOfUser}
                    profilePic={avatar}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  asChild
                  size="sm"
                  className="bg-white text-[#003580] hover:bg-white/90 font-bold px-3 py-1.5 text-xs sm:text-sm rounded-[4px] shadow-sm"
                >
                  <Link href={routes.signup.path}>Register</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="bg-white text-[#003580] hover:bg-white/90 font-bold px-3 py-1.5 text-xs sm:text-sm rounded-[4px] shadow-sm"
                >
                  <Link href={routes.login.path}>Sign in</Link>
                </Button>
              </div>
            )}

            {/* Mobile menu hamburger */}
            <div className="lg:hidden ml-1">
              <SideBar
                isLoggedIn={isLoggedIn}
                sideBarLinksUser={sideBarLinksUser}
                profileName={nameOfUser}
                profilePic={avatar}
              />
            </div>
          </div>
        </div>

        {/* Product / Service Navigation Tabs (Booking.com style) */}
        <div className="py-2.5 border-t border-white/10 overflow-x-auto scrollbar-hide">
          <ActiveNavLink />
        </div>
      </div>
    </header>
  );
}
