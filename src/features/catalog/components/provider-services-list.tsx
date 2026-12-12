import { AlertCircle, Briefcase, CheckCircle2, Clock } from "lucide-react";
import type { ApiError } from "@/shared/api/errors";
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
    <section className="space-y-3" aria-labelledby="provider-services-heading">
      <div>
        <h2 id="provider-services-heading" className="text-lg font-semibold tracking-tight">
          {t("catalog.servicesTitle")}
        </h2>
        <p className="text-muted-foreground text-sm">{t("catalog.servicesSubtitle")}</p>
      </div>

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
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <AlertCircle className="text-destructive size-7" aria-hidden="true" />
            <p className="text-sm">{error.message}</p>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              {t("common.retry")}
            </Button>
          </CardContent>
        </Card>
      ) : services.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground flex flex-col items-center gap-2 py-8 text-center">
            <Briefcase className="size-7" aria-hidden="true" />
            <p className="text-sm">{t("catalog.noServices")}</p>
          </CardContent>
        </Card>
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
                  "bg-card text-card-foreground focus-visible:ring-ring flex flex-col justify-between gap-3 rounded-xl border p-4 text-left transition-all focus-visible:ring-2 focus-visible:outline-none",
                  isSelected
                    ? "border-primary bg-primary/5 ring-primary ring-1"
                    : "border-border hover:border-primary/50 hover:bg-accent/40",
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium">{service.name}</span>
                    {isSelected ? (
                      <CheckCircle2 className="text-primary size-4 shrink-0" aria-hidden="true" />
                    ) : null}
                  </div>
                  {service.description ? (
                    <p className="text-muted-foreground line-clamp-2 text-xs">
                      {service.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 border-t pt-2.5 text-sm">
                  <span className="font-semibold">{formatPrice(service.price)}</span>
                  <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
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
