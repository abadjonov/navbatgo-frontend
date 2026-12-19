import { CalendarCheck, CalendarClock, Compass, LayoutDashboard, Settings } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router";
import { useAuth } from "@/features/auth/auth-context";
import { UserMenu } from "@/features/auth/components/user-menu";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";

type NavItem = {
  to: string;
  labelKey: TranslationKey;
  end?: boolean;
  icon: typeof Compass;
};

const CLIENT_NAV_ITEMS: readonly NavItem[] = [
  { to: "/", labelKey: "nav.catalog", end: true, icon: Compass },
  { to: "/me/appointments", labelKey: "nav.myAppointments", icon: CalendarClock },
  { to: "/settings", labelKey: "nav.settings", icon: Settings },
];

const PROVIDER_NAV_ITEMS: readonly NavItem[] = [
  { to: "/", labelKey: "nav.catalog", end: true, icon: Compass },
  { to: "/cabinet", labelKey: "nav.cabinet", icon: LayoutDashboard },
  { to: "/settings", labelKey: "nav.settings", icon: Settings },
];

export function ClientLayout() {
  const { user } = useAuth();
  const navItems = user?.role === "provider" ? PROVIDER_NAV_ITEMS : CLIENT_NAV_ITEMS;
  const brandName = t("app.name");
  const hasGoSuffix = brandName.endsWith("Go");
  const brandPrefix = hasGoSuffix ? brandName.slice(0, -2) : brandName;
  const brandSuffix = hasGoSuffix ? "Go" : "";

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col overflow-x-hidden">
      <a
        href="#main-content"
        className="focus:bg-primary focus:text-primary-foreground focus:ring-ring sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md focus:ring-2 focus:outline-none"
      >
        {t("nav.skipToContent")}
      </a>
      <header className="bg-card/95 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="focus-visible:ring-ring font-heading inline-flex items-center gap-2.5 rounded-md text-lg font-bold tracking-tight focus-visible:ring-2 focus-visible:outline-none"
          >
            <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg shadow-xs">
              <CalendarCheck className="size-4" aria-hidden="true" />
            </span>
            <span>
              {brandPrefix}
              {brandSuffix ? <span className="text-primary">{brandSuffix}</span> : null}
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <nav
              aria-label={t("nav.clientNavigation")}
              className="hidden items-center gap-1 md:flex"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        "focus-visible:ring-ring inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                        isActive
                          ? "bg-accent text-primary font-semibold"
                          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                      )
                    }
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    <span>{t(item.labelKey)}</span>
                  </NavLink>
                );
              })}
            </nav>

            <UserMenu />
          </div>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-20 focus:outline-none sm:px-6 md:pb-8"
      >
        <Outlet />
      </main>

      <nav
        aria-label={t("nav.clientNavigation")}
        className="bg-card/95 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "focus-visible:ring-ring flex min-h-14 flex-col items-center justify-center gap-1 border-t-2 px-2 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    isActive
                      ? "border-primary text-primary font-semibold"
                      : "text-muted-foreground border-transparent",
                  )
                }
              >
                <Icon className="size-5" aria-hidden="true" />
                <span className="truncate">{t(item.labelKey)}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
