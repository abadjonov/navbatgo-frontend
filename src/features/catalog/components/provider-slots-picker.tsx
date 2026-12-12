import { useEffect, useMemo, useRef } from "react";
import { AlertCircle, CalendarCheck, CalendarX2, Clock } from "lucide-react";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import {
  formatDateShort,
  formatTimeRange,
  getTodayDateString,
  getUpcomingDates,
  getWeekdayShortLabel,
  toBackendWeekday,
  toTashkent,
} from "@/shared/lib/date";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import type { PublicTimeSlotRead, ServiceRead } from "../api";
import { useProviderSlotsQuery } from "../queries";

const UPCOMING_DAYS_COUNT = 14;

type Props = {
  providerId: number;
  selectedService: ServiceRead | null;
  selectedDate: string;
  onDateChange: (date: string) => void;
  selectedSlot: PublicTimeSlotRead | null;
  onSelectSlot: (slot: PublicTimeSlotRead) => void;
  onInvalidService?: () => void;
};

export function ProviderSlotsPicker({
  providerId,
  selectedService,
  selectedDate,
  onDateChange,
  selectedSlot,
  onSelectSlot,
  onInvalidService,
}: Props) {
  const todayDate = getTodayDateString();
  const dateOptions = useMemo(() => {
    const upcoming = getUpcomingDates(UPCOMING_DAYS_COUNT, todayDate);
    return upcoming.includes(selectedDate) ? upcoming : [selectedDate, ...upcoming];
  }, [selectedDate, todayDate]);

  const slotsQuery = useProviderSlotsQuery(
    providerId,
    {
      date: selectedDate,
      service_id: selectedService?.id,
    },
    { enabled: Boolean(selectedService) },
  );

  const handledErrorRef = useRef<unknown>(null);

  useEffect(() => {
    const err = slotsQuery.error;
    if (
      err &&
      err !== handledErrorRef.current &&
      (err.code === "service_inactive" || err.code === "slot_service_mismatch")
    ) {
      handledErrorRef.current = err;
      onInvalidService?.();
    }
  }, [onInvalidService, slotsQuery.error]);

  const slots = slotsQuery.data ?? [];

  return (
    <section className="space-y-4" aria-labelledby="provider-slots-heading">
      <div>
        <h2 id="provider-slots-heading" className="text-lg font-semibold tracking-tight">
          {t("catalog.slotsTitle")}
        </h2>
        <p className="text-muted-foreground text-sm">{t("catalog.slotsSubtitle")}</p>
      </div>

      <div
        role="group"
        aria-label={t("catalog.datesLabel")}
        className="flex gap-2 overflow-x-auto pb-2"
      >
        {dateOptions.map((dateStr) => {
          const parsed = toTashkent(dateStr);
          const isSelected = dateStr === selectedDate;
          const isToday = dateStr === todayDate;

          return (
            <button
              key={dateStr}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onDateChange(dateStr)}
              className={cn(
                "focus-visible:ring-ring flex min-h-16 min-w-20 shrink-0 flex-col items-center justify-center rounded-xl border px-3 py-2 text-center transition-colors focus-visible:ring-2 focus-visible:outline-none",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-card-foreground hover:bg-accent",
              )}
            >
              <span
                className={cn(
                  "text-xs font-medium",
                  isSelected ? "text-primary-foreground/80" : "text-muted-foreground",
                )}
              >
                {isToday ? t("catalog.today") : getWeekdayShortLabel(toBackendWeekday(parsed))}
              </span>
              <span className="mt-0.5 text-sm font-semibold">{formatDateShort(dateStr)}</span>
            </button>
          );
        })}
      </div>

      {!selectedService ? (
        <Card>
          <CardContent className="text-muted-foreground flex flex-col items-center gap-2 py-8 text-center">
            <Clock className="size-7" aria-hidden="true" />
            <p className="text-sm">{t("catalog.selectServicePrompt")}</p>
          </CardContent>
        </Card>
      ) : slotsQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-11 rounded-md" />
          ))}
        </div>
      ) : slotsQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <AlertCircle className="text-destructive size-7" aria-hidden="true" />
            <p className="text-sm">{slotsQuery.error.message}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void slotsQuery.refetch()}
            >
              {t("common.retry")}
            </Button>
          </CardContent>
        </Card>
      ) : slots.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground flex flex-col items-center gap-2 py-8 text-center">
            <CalendarX2 className="size-7" aria-hidden="true" />
            <p className="text-sm">{t("catalog.noSlotsForDate")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {slots.map((slot) => {
              const isSelected = selectedSlot?.id === slot.id;
              return (
                <Button
                  key={slot.id}
                  type="button"
                  variant={isSelected ? "default" : "outline"}
                  aria-pressed={isSelected}
                  onClick={() => onSelectSlot(slot)}
                  className="min-h-[44px] text-sm font-medium"
                >
                  {formatTimeRange(slot.start_at, slot.end_at)}
                </Button>
              );
            })}
          </div>

          {selectedSlot ? (
            <div className="bg-primary/5 border-primary/30 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm">
              <CalendarCheck className="text-primary size-4 shrink-0" aria-hidden="true" />
              <span>
                {t("catalog.selectedSlotSummary", {
                  service: selectedService.name,
                  date: formatDateShort(selectedDate),
                  time: formatTimeRange(selectedSlot.start_at, selectedSlot.end_at),
                })}
              </span>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
