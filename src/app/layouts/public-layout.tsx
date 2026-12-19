import { CalendarCheck, Clock } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router";
import { UserMenu } from "@/features/auth/components/user-menu";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";

export function PublicLayout() {
  const year = new Date().getFullYear();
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
          <div className="flex items-center gap-6">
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

            <nav aria-label={t("nav.mainNavigation")} className="hidden sm:flex sm:items-center">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  cn(
                    "focus-visible:ring-ring rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    isActive
                      ? "bg-accent text-primary font-semibold"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                  )
                }
              >
                {t("nav.catalog")}
              </NavLink>
            </nav>
          </div>

          <UserMenu />
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus:outline-none sm:px-6"
      >
        <Outlet />
      </main>

      <footer className="bg-card mt-8 border-t">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 sm:grid-cols-3 sm:px-6">
          <div className="space-y-2.5">
            <Link
              to="/"
              className="focus-visible:ring-ring font-heading inline-flex items-center gap-2 rounded-md text-base font-bold tracking-tight focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-lg">
                <CalendarCheck className="size-3.5" aria-hidden="true" />
              </span>
              <span>
                {brandPrefix}
                {brandSuffix ? <span className="text-primary">{brandSuffix}</span> : null}
              </span>
            </Link>
            <p className="text-muted-foreground max-w-xs text-sm leading-relaxed">
              {t("app.description")}
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-semibold">{t("app.footerNavTitle")}</p>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-muted-foreground hover:text-primary focus-visible:ring-ring rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                  {t("nav.catalog")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold">{t("app.tagline")}</p>
            <p className="text-muted-foreground inline-flex items-center gap-2">
              <Clock className="text-primary size-4 shrink-0" aria-hidden="true" />
              <span>{t("app.footerTimezone")}</span>
            </p>
          </div>
        </div>

        <div className="border-t">
          <div className="text-muted-foreground mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs sm:flex-row sm:px-6">
            <span>{t("app.copyright", { year })}</span>
            <span>{t("app.tagline")}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
