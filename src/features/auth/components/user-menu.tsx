import { useEffect, useRef, useState } from "react";
import { CalendarClock, ChevronDown, LayoutDashboard, LogOut, Settings, User } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { t } from "@/shared/i18n/uz";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { useAuth } from "../auth-context";

export function UserMenu() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isInitializing, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
        return;
      }

      const items = menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
      if (!items || items.length === 0) {
        return;
      }

      event.preventDefault();
      const activeIndex = Array.from(items).findIndex((item) => item === document.activeElement);
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex =
        activeIndex === -1
          ? event.key === "ArrowDown"
            ? 0
            : items.length - 1
          : (activeIndex + delta + items.length) % items.length;
      items[nextIndex]?.focus();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (isInitializing) {
    return <Skeleton className="h-9 w-28" />;
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/login">{t("nav.login")}</Link>
        </Button>
        <Button size="sm" asChild>
          <Link to="/register">{t("nav.register")}</Link>
        </Button>
      </div>
    );
  }

  const isProvider = user.role === "provider";
  const primaryLink = isProvider
    ? { to: "/cabinet", label: t("nav.cabinet"), icon: LayoutDashboard }
    : { to: "/me/appointments", label: t("nav.myAppointments"), icon: CalendarClock };
  const PrimaryIcon = primaryLink.icon;

  const handleLogout = async () => {
    setIsOpen(false);
    await navigate("/", { replace: true });
    logout();
    toast.success(t("auth.logoutSuccess"));
  };

  return (
    <div ref={containerRef} className="relative">
      <Button
        ref={triggerRef}
        type="button"
        variant="outline"
        size="sm"
        aria-label={t("nav.userMenu")}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((prev) => !prev)}
        className="max-w-48 gap-2"
      >
        <User className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden truncate sm:inline">{user.full_name}</span>
        <ChevronDown className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
      </Button>

      {isOpen ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label={t("nav.userMenu")}
          className="bg-popover text-popover-foreground absolute right-0 z-50 mt-2 w-60 rounded-lg border p-1.5 shadow-md"
        >
          <div className="border-b px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium">{user.full_name}</p>
              <Badge variant="secondary" className="shrink-0 text-[11px]">
                {isProvider ? t("roles.provider") : t("roles.client")}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-0.5 truncate text-xs">{user.email}</p>
          </div>

          <div className="py-1">
            <Link
              to={primaryLink.to}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <PrimaryIcon className="size-4 shrink-0" aria-hidden="true" />
              <span>{primaryLink.label}</span>
            </Link>

            <Link
              to="/settings"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <Settings className="size-4 shrink-0" aria-hidden="true" />
              <span>{t("nav.settings")}</span>
            </Link>
          </div>

          <div className="border-t pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="text-destructive hover:bg-destructive/10 focus-visible:ring-ring flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <LogOut className="size-4 shrink-0" aria-hidden="true" />
              <span>{t("nav.logout")}</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
