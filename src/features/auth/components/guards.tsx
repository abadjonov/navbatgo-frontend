import { Navigate, Outlet, useLocation, useSearchParams, type Location } from "react-router";
import { Skeleton } from "@/shared/ui/skeleton";
import type { UserRole } from "../api";
import { useAuth } from "../auth-context";
import { getRoleHomePath, getSafeRedirectPath } from "../schemas";

function buildLoginRedirect(location: Location): string {
  const fullPath = `${location.pathname}${location.search}${location.hash}`;
  return `/login?redirect=${encodeURIComponent(fullPath)}`;
}

function AuthGuardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 py-8">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

export function RequireGuest() {
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return <AuthGuardSkeleton />;
  }

  if (isAuthenticated && user) {
    const target = getSafeRedirectPath(searchParams.get("redirect")) ?? getRoleHomePath(user.role);
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}

export function RequireAuth() {
  const location = useLocation();
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return <AuthGuardSkeleton />;
  }

  if (!isAuthenticated) {
    return <Navigate to={buildLoginRedirect(location)} replace />;
  }

  return <Outlet />;
}

type RequireRoleProps = {
  role: UserRole;
};

export function RequireRole({ role }: RequireRoleProps) {
  const location = useLocation();
  const { user, isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return <AuthGuardSkeleton />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={buildLoginRedirect(location)} replace />;
  }

  if (user.role !== role) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <Outlet />;
}
