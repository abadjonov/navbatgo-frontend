import { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  CalendarCheck,
  CalendarCheck2,
  CalendarDays,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Store,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/auth-context";
import { InitialsAvatar } from "@/shared/components/initials-avatar";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";

type CabinetNavItem = {
  to: string;
  labelKey: TranslationKey;
  end?: boolean;
  icon: typeof LayoutDashboard;
};

const CABINET_NAV_ITEMS: readonly CabinetNavItem[] = [
  { to: "/cabinet", labelKey: "nav.dashboard", end: true, icon: LayoutDashboard },
  { to: "/cabinet/profile", labelKey: "nav.profile", icon: Store },
  { to: "/cabinet/services", labelKey: "nav.services", icon: Briefcase },
  { to: "/cabinet/working-hours", labelKey: "nav.workingHours", icon: Clock },
  { to: "/cabinet/slots", labelKey: "nav.slots", icon: CalendarDays },
  { to: "/cabinet/appointments", labelKey: "nav.appointments", icon: CalendarCheck2 },
  { to: "/settings", labelKey: "nav.settings", icon: Settings },
];

export function CabinetLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    setIsMobileMenuOpen(false);
    await navigate("/", { replace: true });
    logout();
    toast.success(t("auth.logoutSuccess"));
  };

  const brandName = t("app.name");
  const hasGoSuffix = brandName.endsWith("Go");
  const brandPrefix = hasGoSuffix ? brandName.slice(0, -2) : brandName;
  const brandSuffix = hasGoSuffix ? "Go" : "";

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col overflow-x-hidden md:flex-row">
      <a
        href="#main-content"
        className="focus:bg-primary focus:text-primary-foreground focus:ring-ring sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md focus:ring-2 focus:outline-none"
      >
        {t("nav.skipToContent")}
      </a>
      <aside className="bg-sidebar hidden w-64 shrink-0 border-r md:flex md:flex-col">
        <div className="flex h-16 items-center justify-between border-b px-4">
          <Link
            to="/cabinet"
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
          <Badge variant="secondary" className="font-medium">
            {t("nav.cabinet")}
          </Badge>
        </div>

        <nav aria-label={t("nav.cabinetNavigation")} className="flex flex-1 flex-col gap-1 p-3">
          {CABINET_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "focus-visible:ring-ring flex items-center gap-3 rounded-lg border-l-[3px] px-3 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    isActive
                      ? "border-primary bg-accent text-primary font-semibold"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground border-transparent",
                  )
                }
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{t(item.labelKey)}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t p-3">
          {user ? (
            <div className="mb-2.5 flex items-center gap-2.5 rounded-lg px-2 py-1.5">
              <InitialsAvatar name={user.full_name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{user.full_name}</p>
                <p className="text-muted-foreground truncate text-xs">{user.email}</p>
              </div>
            </div>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive w-full justify-start gap-2"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            <span>{t("nav.logout")}</span>
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-card/95 sticky top-0 z-40 border-b backdrop-blur md:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link
              to="/cabinet"
              className="focus-visible:ring-ring font-heading inline-flex items-center gap-2 rounded-md text-base font-bold tracking-tight focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-lg shadow-xs">
                <CalendarCheck className="size-4" aria-hidden="true" />
              </span>
              <span>
                {brandPrefix}
                {brandSuffix ? <span className="text-primary">{brandSuffix}</span> : null}
              </span>
              <Badge variant="secondary" className="font-sans font-medium">
                {t("nav.cabinet")}
              </Badge>
            </Link>

            <Button
              ref={menuButtonRef}
              type="button"
              variant="ghost"
              size="icon"
              aria-label={isMobileMenuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              {isMobileMenuOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </Button>
          </div>

          {isMobileMenuOpen ? (
            <nav
              aria-label={t("nav.cabinetNavigation")}
              className="bg-card flex flex-col gap-1 border-t p-3"
            >
              {CABINET_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-lg border-l-[3px] px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                        isActive
                          ? "border-primary bg-accent text-primary font-semibold"
                          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground border-transparent",
                      )
                    }
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span>{t(item.labelKey)}</span>
                  </NavLink>
                );
              })}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive mt-1 min-h-11 w-full justify-start gap-3 px-3"
              >
                <LogOut className="size-4 shrink-0" aria-hidden="true" />
                <span>{t("nav.logout")}</span>
              </Button>
            </nav>
          ) : null}
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
