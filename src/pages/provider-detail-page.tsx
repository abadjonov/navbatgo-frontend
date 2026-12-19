import { useCallback, useState } from "react";
import { AlertCircle, Info } from "lucide-react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/auth-context";
import { BookingConfirmDialog } from "@/features/booking/components/booking-confirm-dialog";
import type { PublicTimeSlotRead, ServiceRead } from "@/features/catalog/api";
import {
  ProviderProfileHeader,
  ProviderProfileSkeleton,
} from "@/features/catalog/components/provider-profile-header";
import { ProviderServicesList } from "@/features/catalog/components/provider-services-list";
import { ProviderSlotsPicker } from "@/features/catalog/components/provider-slots-picker";
import { useProviderDetailQuery, useProviderServicesQuery } from "@/features/catalog/queries";
import { NotFoundPage } from "@/pages/not-found-page";
import { StateMessage } from "@/shared/components/state-message";
import { t } from "@/shared/i18n/uz";
import { getTodayDateString } from "@/shared/lib/date";
import { Button } from "@/shared/ui/button";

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
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  const [selectedSlot, setSelectedSlot] = useState<PublicTimeSlotRead | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const providerId = parsePositiveId(rawProviderId);
  const selectedDate = parseDateParam(searchParams.get("date"));
  const urlServiceId = parsePositiveId(searchParams.get("service"));

  const detailQuery = useProviderDetailQuery(providerId);
  const servicesQuery = useProviderServicesQuery(providerId);

  const handleInvalidService = useCallback(() => {
    setSelectedSlot(null);
    setIsBookingOpen(false);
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
      <StateMessage
        variant="error"
        icon={AlertCircle}
        title={t("common.errorTitle")}
        description={detailQuery.error?.message ?? t("errors.http.serverOrNetwork")}
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void detailQuery.refetch()}
          >
            {t("common.retry")}
          </Button>
        }
      />
    );
  }

  const services = servicesQuery.data ?? [];
  const selectedService =
    services.find((service) => service.id === urlServiceId) ?? services[0] ?? null;

  const handleSelectService = (service: ServiceRead) => {
    setSelectedSlot(null);
    setIsBookingOpen(false);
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
    setIsBookingOpen(false);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("date", nextDate);
        return next;
      },
      { replace: true },
    );
  };

  const handleSelectSlot = (slot: PublicTimeSlotRead) => {
    if (!isAuthenticated || !user) {
      const returnPath = `${location.pathname}${location.search}`;
      navigate(`/login?redirect=${encodeURIComponent(returnPath)}`);
      return;
    }

    if (user.role === "provider") {
      toast.info(t("booking.providerCannotBook"));
      return;
    }

    setSelectedSlot(slot);
    setIsBookingOpen(true);
  };

  return (
    <div className="space-y-8">
      <ProviderProfileHeader provider={detailQuery.data} />

      {user?.role === "provider" ? (
        <div
          role="status"
          className="border-amber-200 bg-amber-50 text-amber-900 flex items-start gap-2.5 rounded-lg border p-3.5 text-sm"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{t("booking.providerCannotBook")}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <ProviderServicesList
          services={services}
          selectedServiceId={selectedService?.id ?? null}
          onSelectService={handleSelectService}
          isLoading={servicesQuery.isLoading}
          error={servicesQuery.error}
          onRetry={() => void servicesQuery.refetch()}
        />

        {/* Desktop'da slot tanlash ko'rinib tursin — xizmatlar ro'yxati uzun bo'lsa ham */}
        <div className="bg-card rounded-2xl border p-4 shadow-sm sm:p-5 lg:sticky lg:top-20">
          <ProviderSlotsPicker
            providerId={providerId}
            selectedService={selectedService}
            selectedDate={selectedDate}
            onDateChange={handleDateChange}
            selectedSlot={selectedSlot}
            onSelectSlot={handleSelectSlot}
            onInvalidService={handleInvalidService}
          />
        </div>
      </div>

      <BookingConfirmDialog
        open={isBookingOpen}
        onOpenChange={(nextOpen) => {
          setIsBookingOpen(nextOpen);
          if (!nextOpen) {
            setSelectedSlot(null);
          }
        }}
        providerId={providerId}
        providerName={detailQuery.data.business_name}
        service={
          selectedService
            ? {
                id: selectedService.id,
                name: selectedService.name,
                price: selectedService.price,
                durationMinutes: selectedService.duration_minutes,
              }
            : null
        }
        slot={
          selectedSlot
            ? {
                id: selectedSlot.id,
                startAt: selectedSlot.start_at,
                endAt: selectedSlot.end_at,
              }
            : null
        }
        onBooked={(appointment) => {
          setIsBookingOpen(false);
          setSelectedSlot(null);
          navigate(`/me/appointments/${appointment.id}`);
        }}
      />
    </div>
  );
}
