import { AlertCircle } from "lucide-react";
import { useNavigate } from "react-router";
import { ProviderProfileForm } from "@/features/provider-cabinet/components/provider-profile-form";
import { useProviderProfileQuery } from "@/features/provider-cabinet/queries";
import { t } from "@/shared/i18n/uz";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

export function CabinetProfilePage() {
  const navigate = useNavigate();
  const profileQuery = useProviderProfileQuery();

  if (profileQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  if (profileQuery.error?.code === "profile_required") {
    return (
      <ProviderProfileForm
        mode="create"
        onSaved={() => {
          navigate("/cabinet", { replace: true });
        }}
      />
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <AlertCircle className="text-destructive size-8" aria-hidden="true" />
          <p className="text-sm">
            {profileQuery.error?.message ?? t("errors.http.serverOrNetwork")}
          </p>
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

  return (
    <ProviderProfileForm
      key={profileQuery.data.id}
      mode="edit"
      initialProfile={profileQuery.data}
    />
  );
}
