import { AlertCircle } from "lucide-react";
import { WorkingHoursForm } from "@/features/provider-cabinet/components/working-hours-form";
import { useProviderWorkingHoursQuery } from "@/features/provider-cabinet/queries";
import { StateMessage } from "@/shared/components/state-message";
import { t } from "@/shared/i18n/uz";
import { Button } from "@/shared/ui/button";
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
      <StateMessage
        variant="error"
        icon={AlertCircle}
        title={t("common.errorTitle")}
        description={workingHoursQuery.error.message}
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void workingHoursQuery.refetch()}
          >
            {t("common.retry")}
          </Button>
        }
      />
    );
  }

  const dataKey = (workingHoursQuery.data ?? [])
    .map((item) => `${item.weekday}:${item.is_day_off}:${item.start_time}:${item.end_time}`)
    .join("|");

  return <WorkingHoursForm key={dataKey || "default"} initialDays={workingHoursQuery.data} />;
}
