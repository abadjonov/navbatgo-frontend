import { useCallback, useState } from "react";
import { AlertCircle } from "lucide-react";
import { useParams, useSearchParams } from "react-router";
import type { PublicTimeSlotRead, ServiceRead } from "@/features/catalog/api";
import {
  ProviderProfileHeader,
  ProviderProfileSkeleton,
} from "@/features/catalog/components/provider-profile-header";
import { ProviderServicesList } from "@/features/catalog/components/provider-services-list";
import { ProviderSlotsPicker } from "@/features/catalog/components/provider-slots-picker";
import { useProviderDetailQuery, useProviderServicesQuery } from "@/features/catalog/queries";
import { NotFoundPage } from "@/pages/not-found-page";
import { t } from "@/shared/i18n/uz";
import { getTodayDateString } from "@/shared/lib/date";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parsePositiveId(raw?: string | null): number | null {
  if (!raw) {
    return null;
  }
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : null;
}

function parseDateParam(raw: string | null): string {
  if (raw && ISO_DATE_REGEX.test(raw)) {
    return raw;
  }
  return getTodayDateString();
}

export function ProviderDetailPage() {
  const { providerId: rawProviderId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedSlot, setSelectedSlot] = useState<PublicTimeSlotRead | null>(null);

  const providerId = parsePositiveId(rawProviderId);
  const selectedDate = parseDateParam(searchParams.get("date"));
  const urlServiceId = parsePositiveId(searchParams.get("service"));

  const detailQuery = useProviderDetailQuery(providerId);
  const servicesQuery = useProviderServicesQuery(providerId);

  const handleInvalidService = useCallback(() => {
    setSelectedSlot(null);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("service");
        return next;
      },
      { replace: true },
    );
    void servicesQuery.refetch();
  }, [servicesQuery, setSearchParams]);

  if (providerId === null || detailQuery.error?.status === 404) {
    return <NotFoundPage />;
  }

  if (detailQuery.isLoading) {
    return <ProviderProfileSkeleton />;
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <AlertCircle className="text-destructive size-8" aria-hidden="true" />
          <p className="text-sm">
            {detailQuery.error?.message ?? t("errors.http.serverOrNetwork")}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void detailQuery.refetch()}
          >
            {t("common.retry")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const services = servicesQuery.data ?? [];
  const selectedService =
    services.find((service) => service.id === urlServiceId) ?? services[0] ?? null;

  const handleSelectService = (service: ServiceRead) => {
    setSelectedSlot(null);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("service", String(service.id));
        return next;
      },
      { replace: true },
    );
  };

  const handleDateChange = (nextDate: string) => {
    setSelectedSlot(null);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("date", nextDate);
        return next;
      },
      { replace: true },
    );
  };

  return (
    <div className="space-y-8">
      <ProviderProfileHeader provider={detailQuery.data} />

      <ProviderServicesList
        services={services}
        selectedServiceId={selectedService?.id ?? null}
        onSelectService={handleSelectService}
        isLoading={servicesQuery.isLoading}
        error={servicesQuery.error}
        onRetry={() => void servicesQuery.refetch()}
      />

      <ProviderSlotsPicker
        providerId={providerId}
        selectedService={selectedService}
        selectedDate={selectedDate}
        onDateChange={handleDateChange}
        selectedSlot={selectedSlot}
        onSelectSlot={setSelectedSlot}
        onInvalidService={handleInvalidService}
      />
    </div>
  );
}
