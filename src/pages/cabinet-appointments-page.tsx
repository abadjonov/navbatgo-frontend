import { useState } from "react";
import { AlertCircle, CalendarX2, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useSearchParams } from "react-router";
import {
  DEFAULT_PROVIDER_APPOINTMENTS_PAGE,
  DEFAULT_PROVIDER_APPOINTMENTS_PAGE_SIZE,
  MAX_PROVIDER_APPOINTMENTS_PAGE_SIZE,
  PROVIDER_APPOINTMENT_STATUSES,
  type AppointmentStatus,
  type ProviderAppointmentRead,
} from "@/features/provider-cabinet/api";
import { ConfirmAppointmentDialog } from "@/features/provider-cabinet/components/confirm-appointment-dialog";
import {
  ProviderAppointmentCard,
  ProviderAppointmentCardSkeleton,
} from "@/features/provider-cabinet/components/provider-appointment-card";
import { ProviderCancelDialog } from "@/features/provider-cabinet/components/provider-cancel-dialog";
import { useProviderAppointmentsQuery } from "@/features/provider-cabinet/queries";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/tabs";

const ALL_STATUS_TAB = "all";

const STATUS_TAB_KEYS: Record<AppointmentStatus, TranslationKey> = {
  pending: "statuses.appointment.pending",
  confirmed: "statuses.appointment.confirmed",
  completed: "statuses.appointment.completed",
  cancelled: "statuses.appointment.cancelled",
};

function parseStatus(raw: string | null): AppointmentStatus | undefined {
  if (!raw) {
    return undefined;
  }
  return PROVIDER_APPOINTMENT_STATUSES.find((item) => item === raw);
}

function parsePositiveInt(raw: string | null, fallback: number, max?: number): number {
  if (!raw) {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }
  return max ? Math.min(parsed, max) : parsed;
}

export function CabinetAppointmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [confirmingAppointment, setConfirmingAppointment] =
    useState<ProviderAppointmentRead | null>(null);
  const [cancellingAppointment, setCancellingAppointment] =
    useState<ProviderAppointmentRead | null>(null);

  const status = parseStatus(searchParams.get("status"));
  const date = searchParams.get("date")?.trim() || undefined;
  const page = parsePositiveInt(searchParams.get("page"), DEFAULT_PROVIDER_APPOINTMENTS_PAGE);
  const size = parsePositiveInt(
    searchParams.get("size"),
    DEFAULT_PROVIDER_APPOINTMENTS_PAGE_SIZE,
    MAX_PROVIDER_APPOINTMENTS_PAGE_SIZE,
  );

  const appointmentsQuery = useProviderAppointmentsQuery({ status, date, page, size });

  const handleStatusChange = (nextTab: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextTab === ALL_STATUS_TAB) {
        next.delete("status");
      } else {
        next.set("status", nextTab);
      }
      next.delete("page");
      return next;
    });
  };

  const handleDateChange = (nextDate: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!nextDate) {
        next.delete("date");
      } else {
        next.set("date", nextDate);
      }
      next.delete("page");
      return next;
    });
  };

  const handlePageChange = (nextPage: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextPage <= 1) {
        next.delete("page");
      } else {
        next.set("page", String(nextPage));
      }
      return next;
    });
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const items = appointmentsQuery.data?.items ?? [];
  const data = appointmentsQuery.data;
  const hasFilters = Boolean(status || date);

  return (
    <div className="space-y-6">
      <section className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("cabinet.appointmentsTitle")}
        </h1>
        <p className="text-muted-foreground text-sm">{t("cabinet.appointmentsSubtitle")}</p>
      </section>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <Tabs
          value={status ?? ALL_STATUS_TAB}
          onValueChange={handleStatusChange}
          className="w-full lg:w-auto"
        >
          <TabsList className="h-auto w-full justify-start overflow-x-auto p-1">
            <TabsTrigger value={ALL_STATUS_TAB} className="min-h-9 shrink-0 px-3">
              {t("appointments.allTab")}
            </TabsTrigger>
            {PROVIDER_APPOINTMENT_STATUSES.map((item) => (
              <TabsTrigger key={item} value={item} className="min-h-9 shrink-0 px-3">
                {t(STATUS_TAB_KEYS[item])}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-end gap-2">
          <div className="w-full space-y-1 sm:w-48">
            <Label htmlFor="cabinet-appointments-date" className="text-xs">
              {t("cabinet.appointmentsDateLabel")}
            </Label>
            <Input
              id="cabinet-appointments-date"
              type="date"
              value={date ?? ""}
              onChange={(event) => handleDateChange(event.target.value)}
            />
          </div>
          {date ? (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("cabinet.appointmentsClearDate")}
              onClick={() => handleDateChange("")}
              className="size-10 shrink-0"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </div>

      {appointmentsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <ProviderAppointmentCardSkeleton key={index} />
          ))}
        </div>
      ) : appointmentsQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <AlertCircle className="text-destructive size-8" aria-hidden="true" />
            <p className="text-sm">{appointmentsQuery.error.message}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void appointmentsQuery.refetch()}
            >
              {t("common.retry")}
            </Button>
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <CalendarX2 className="text-muted-foreground size-9" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-semibold">{t("cabinet.appointmentsEmptyTitle")}</h2>
              <p className="text-muted-foreground text-sm">
                {hasFilters
                  ? t("cabinet.appointmentsEmptyFilteredDesc")
                  : t("cabinet.appointmentsEmptyAllDesc")}
              </p>
            </div>
            {hasFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
                {t("cabinet.appointmentsResetFilters")}
              </Button>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div
            className={cn(
              "grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2",
              appointmentsQuery.isPlaceholderData && "opacity-60",
            )}
          >
            {items.map((appointment) => (
              <ProviderAppointmentCard
                key={appointment.id}
                appointment={appointment}
                onConfirm={setConfirmingAppointment}
                onCancel={setCancellingAppointment}
              />
            ))}
          </div>

          {data && data.pages > 1 ? (
            <nav
              aria-label={t("catalog.paginationLabel")}
              className="flex flex-col items-center justify-between gap-3 border-t pt-4 sm:flex-row"
            >
              <p className="text-muted-foreground text-sm">
                {t("catalog.pageInfo", { page: data.page, pages: data.pages })} ·{" "}
                {t("catalog.totalFound", { total: data.total })}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={data.page <= 1 || appointmentsQuery.isFetching}
                  onClick={() => handlePageChange(data.page - 1)}
                  className="min-h-10 gap-1"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  <span>{t("catalog.prevPage")}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={data.page >= data.pages || appointmentsQuery.isFetching}
                  onClick={() => handlePageChange(data.page + 1)}
                  className="min-h-10 gap-1"
                >
                  <span>{t("catalog.nextPage")}</span>
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </nav>
          ) : null}
        </div>
      )}

      <ConfirmAppointmentDialog
        appointment={confirmingAppointment}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setConfirmingAppointment(null);
          }
        }}
      />

      <ProviderCancelDialog
        appointment={cancellingAppointment}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setCancellingAppointment(null);
          }
        }}
      />
    </div>
  );
}
