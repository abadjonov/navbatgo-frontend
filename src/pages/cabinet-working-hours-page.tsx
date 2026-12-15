import { AlertCircle } from "lucide-react";
import { WorkingHoursForm } from "@/features/provider-cabinet/components/working-hours-form";
import { useProviderWorkingHoursQuery } from "@/features/provider-cabinet/queries";
import { t } from "@/shared/i18n/uz";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

export function CabinetWorkingHoursPage() {
  const workingHoursQuery = useProviderWorkingHoursQuery();

  if (workingHoursQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (workingHoursQuery.isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <AlertCircle className="text-destructive size-8" aria-hidden="true" />
          <p className="text-sm">{workingHoursQuery.error.message}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void workingHoursQuery.refetch()}
          >
            {t("common.retry")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const dataKey = (workingHoursQuery.data ?? [])
    .map((item) => `${item.weekday}:${item.is_day_off}:${item.start_time}:${item.end_time}`)
    .join("|");

  return <WorkingHoursForm key={dataKey || "default"} initialDays={workingHoursQuery.data} />;
}
