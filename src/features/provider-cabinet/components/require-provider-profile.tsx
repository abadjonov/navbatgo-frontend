import { AlertCircle } from "lucide-react";
import { Navigate, Outlet } from "react-router";
import { t } from "@/shared/i18n/uz";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import { useProviderProfileQuery } from "../queries";

export function RequireProviderProfile() {
  const profileQuery = useProviderProfileQuery();

  if (profileQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-36 w-full rounded-xl" />
      </div>
    );
  }

  if (profileQuery.error?.code === "profile_required") {
    return <Navigate to="/cabinet/profile" replace />;
  }

  if (profileQuery.isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <AlertCircle className="text-destructive size-8" aria-hidden="true" />
          <p className="text-sm">{profileQuery.error.message}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void profileQuery.refetch()}
          >
            {t("common.retry")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return <Outlet />;
}
