import { CalendarCheck } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";

export function PublicLayout() {
  const year = new Date().getFullYear();

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <header className="bg-background/95 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="focus-visible:ring-ring inline-flex items-center gap-2 rounded-md text-lg font-semibold tracking-tight focus-visible:ring-2 focus-visible:outline-none"
            >
              <CalendarCheck className="text-primary size-5" aria-hidden="true" />
              <span>{t("app.name")}</span>
            </Link>

            <nav aria-label={t("nav.mainNavigation")} className="hidden sm:flex sm:items-center">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  cn(
                    "focus-visible:ring-ring rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )
                }
              >
                {t("nav.catalog")}
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/login">{t("nav.login")}</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/register">{t("nav.register")}</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t py-6">
        <div className="text-muted-foreground mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-sm sm:flex-row sm:px-6">
          <span>{t("app.copyright", { year })}</span>
          <span>{t("app.tagline")}</span>
        </div>
      </footer>
    </div>
  );
}
