import { AlertCircle, CalendarX2, ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import {
  APPOINTMENT_STATUSES,
  DEFAULT_APPOINTMENTS_PAGE,
  DEFAULT_APPOINTMENTS_PAGE_SIZE,
  MAX_APPOINTMENTS_PAGE_SIZE,
  type AppointmentStatus,
} from "@/features/appointments/api";
import {
  AppointmentCard,
  AppointmentCardSkeleton,
} from "@/features/appointments/components/appointment-card";
import { useMyAppointmentsQuery } from "@/features/appointments/queries";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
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
  return APPOINTMENT_STATUSES.find((item) => item === raw);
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

export function MyAppointmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const page = parsePositiveInt(searchParams.get("page"), DEFAULT_APPOINTMENTS_PAGE);
  const size = parsePositiveInt(
    searchParams.get("size"),
    DEFAULT_APPOINTMENTS_PAGE_SIZE,
    MAX_APPOINTMENTS_PAGE_SIZE,
  );

  const appointmentsQuery = useMyAppointmentsQuery({ status, page, size });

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

  const items = appointmentsQuery.data?.items ?? [];
  const data = appointmentsQuery.data;

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("appointments.title")}</h1>
        <p className="text-muted-foreground text-sm sm:text-base">{t("appointments.subtitle")}</p>
      </section>

      <Tabs value={status ?? ALL_STATUS_TAB} onValueChange={handleStatusChange}>
        <TabsList className="h-auto w-full justify-start overflow-x-auto p-1">
          <TabsTrigger value={ALL_STATUS_TAB} className="min-h-9 shrink-0 px-3">
            {t("appointments.allTab")}
          </TabsTrigger>
          {APPOINTMENT_STATUSES.map((item) => (
            <TabsTrigger key={item} value={item} className="min-h-9 shrink-0 px-3">
              {t(STATUS_TAB_KEYS[item])}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {appointmentsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <AppointmentCardSkeleton key={index} />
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
              <h2 className="text-base font-semibold">{t("appointments.emptyTitle")}</h2>
              <p className="text-muted-foreground text-sm">
                {status
                  ? t("appointments.emptyFilteredDescription")
                  : t("appointments.emptyAllDescription")}
              </p>
            </div>
            {status ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleStatusChange(ALL_STATUS_TAB)}
              >
                {t("appointments.showAll")}
              </Button>
            ) : (
              <Button size="sm" asChild>
                <Link to="/">{t("appointments.goToCatalog")}</Link>
              </Button>
            )}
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
              <AppointmentCard key={appointment.id} appointment={appointment} />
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
    </div>
  );
}
