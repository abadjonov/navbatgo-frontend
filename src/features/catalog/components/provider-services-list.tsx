import { AlertCircle, Briefcase, CheckCircle2, Clock } from "lucide-react";
import type { ApiError } from "@/shared/api/errors";
import { StateMessage } from "@/shared/components/state-message";
import { StepHeading } from "@/shared/components/step-heading";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { formatDuration, formatPrice } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import type { ServiceRead } from "../api";

type Props = {
  services: ServiceRead[];
  selectedServiceId: number | null;
  onSelectService: (service: ServiceRead) => void;
  isLoading: boolean;
  error: ApiError | null;
  onRetry: () => void;
};

export function ProviderServicesList({
  services,
  selectedServiceId,
  onSelectService,
  isLoading,
  error,
  onRetry,
}: Props) {
  return (
    <section className="space-y-4" aria-labelledby="provider-services-heading">
      <StepHeading
        id="provider-services-heading"
        step={1}
        title={t("catalog.serviceStepTitle")}
        description={t("catalog.servicesSubtitle")}
        done={selectedServiceId !== null}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Card key={index}>
              <CardContent className="space-y-2 p-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-full" />
                <div className="flex justify-between pt-2">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <StateMessage
          compact
          variant="error"
          icon={AlertCircle}
          description={error.message}
          action={
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              {t("common.retry")}
            </Button>
          }
        />
      ) : services.length === 0 ? (
        <StateMessage
          compact
          variant="empty"
          icon={Briefcase}
          description={t("catalog.noServices")}
        />
      ) : (
        <div
          role="radiogroup"
          aria-label={t("catalog.servicesTitle")}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {services.map((service) => {
            const isSelected = service.id === selectedServiceId;

            return (
              <button
                key={service.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectService(service)}
                className={cn(
                  "bg-card text-card-foreground focus-visible:ring-ring flex flex-col justify-between gap-3 rounded-xl border p-4 text-left shadow-sm transition-all focus-visible:ring-2 focus-visible:outline-none",
                  isSelected
                    ? "border-primary bg-accent ring-primary ring-2"
                    : "border-border hover:border-primary/50 hover:shadow-md",
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold">{service.name}</span>
                    {isSelected ? (
                      <CheckCircle2 className="text-primary size-5 shrink-0" aria-hidden="true" />
                    ) : null}
                  </div>
                  {service.description ? (
                    <p className="text-muted-foreground line-clamp-2 text-xs">
                      {service.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 border-t pt-2.5 text-sm">
                  <span className="text-primary text-base font-bold">
                    {formatPrice(service.price)}
                  </span>
                  <span className="text-muted-foreground bg-muted inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs">
                    <Clock className="size-3.5" aria-hidden="true" />
                    <span>{formatDuration(service.duration_minutes)}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
