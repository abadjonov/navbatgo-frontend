import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Phone,
  Store,
  XCircle,
} from "lucide-react";
import { Link, useParams } from "react-router";
import type { AppointmentStatus } from "@/features/appointments/api";
import { ClientCancelDialog } from "@/features/appointments/components/client-cancel-dialog";
import { useAppointmentDetailQuery } from "@/features/appointments/queries";
import { NotFoundPage } from "@/pages/not-found-page";
import { AppointmentStatusBadge } from "@/shared/components/appointment-status-badge";
import { DateBlock } from "@/shared/components/date-block";
import { InitialsAvatar } from "@/shared/components/initials-avatar";
import { StateMessage } from "@/shared/components/state-message";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import {
  formatDateTime,
  formatDateWithWeekday,
  formatTimeRange,
  isInPast,
} from "@/shared/lib/date";
import { formatPhone, formatPhoneHref, formatPrice } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

const STATUS_BORDER_CLASS: Record<AppointmentStatus, string> = {
  pending: "border-l-amber-400",
  confirmed: "border-l-emerald-500",
  cancelled: "border-l-red-400",
  completed: "border-l-slate-300",
};

function parsePositiveId(raw?: string): number | null {
  if (!raw) {
    return null;
  }
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : null;
}

export function AppointmentDetailPage() {
  const { appointmentId: rawId } = useParams();
  const appointmentId = parsePositiveId(rawId);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const detailQuery = useAppointmentDetailQuery(appointmentId);

  if (appointmentId === null || detailQuery.error?.status === 404) {
    return <NotFoundPage />;
  }

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-36 w-full rounded-xl" />
      </div>
    );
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

  const appointment = detailQuery.data;
  const canCancel =
    (appointment.status === "pending" || appointment.status === "confirmed") &&
    !isInPast(appointment.start_at);

  const cancelledByLabel =
    appointment.cancelled_by === "provider"
      ? t("appointments.cancelledByProvider")
      : t("appointments.cancelledByClient");

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2 gap-1.5">
        <Link to="/me/appointments">
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{t("appointments.backToList")}</span>
        </Link>
      </Button>

      <Card className={cn("border-l-4", STATUS_BORDER_CLASS[appointment.status])}>
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-4">
              <DateBlock date={appointment.start_at} className="w-16" />
              <div>
                <p className="text-muted-foreground text-xs font-medium uppercase">
                  {t("appointments.detailTitle")}
                </p>
                <CardTitle className="mt-1 text-xl sm:text-2xl">
                  <h1>{appointment.service_name}</h1>
                </CardTitle>
              </div>
            </div>
            <AppointmentStatusBadge status={appointment.status} />
          </div>
        </CardHeader>

        <CardContent className="space-y-4 text-sm">
          <div className="bg-accent/60 grid grid-cols-1 gap-3 rounded-xl border border-sky-100 p-4 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-muted-foreground text-xs">{t("booking.dateTimeLabel")}</p>
              <p className="inline-flex items-center gap-2 font-medium">
                <CalendarClock className="text-primary size-4 shrink-0" aria-hidden="true" />
                <span>
                  {formatDateWithWeekday(appointment.start_at)},{" "}
                  {formatTimeRange(appointment.start_at, appointment.end_at)}
                </span>
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground text-xs">{t("booking.priceLabel")}</p>
              <p className="text-primary text-lg font-bold">{formatPrice(appointment.price)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-2">
            <div>
              <p className="text-muted-foreground text-xs">{t("appointments.createdAt")}</p>
              <p className="mt-0.5 font-medium">{formatDateTime(appointment.created_at)}</p>
            </div>

            {appointment.confirmed_at ? (
              <div>
                <p className="text-muted-foreground text-xs">{t("appointments.confirmedAt")}</p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  <span>{formatDateTime(appointment.confirmed_at)}</span>
                </p>
              </div>
            ) : null}
          </div>

          {appointment.note ? (
            <div className="border-t pt-4">
              <p className="text-muted-foreground mb-1 inline-flex items-center gap-1.5 text-xs">
                <MessageSquare className="size-3.5" aria-hidden="true" />
                <span>{t("appointments.noteSection")}</span>
              </p>
              <p className="whitespace-pre-wrap">{appointment.note}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">{t("appointments.providerSection")}</CardTitle>
            <Button variant="link" size="sm" asChild className="h-auto p-0">
              <Link to={`/providers/${appointment.provider.id}`}>
                {t("appointments.viewProvider")}
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-2.5 text-sm">
          <div className="flex items-center gap-3 font-medium">
            <InitialsAvatar name={appointment.provider.business_name} size="sm" />
            <span className="inline-flex items-center gap-2">
              <Store className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
              <span>{appointment.provider.business_name}</span>
            </span>
          </div>
          <div className="text-muted-foreground flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{appointment.provider.address}</span>
          </div>
          <div>
            <a
              href={formatPhoneHref(appointment.provider.phone_number)}
              className="text-primary focus-visible:ring-ring inline-flex items-center gap-2 rounded-sm font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
            >
              <Phone className="size-4 shrink-0" aria-hidden="true" />
              <span>{formatPhone(appointment.provider.phone_number)}</span>
            </a>
          </div>
        </CardContent>
      </Card>

      {appointment.status === "cancelled" || appointment.cancelled_at ? (
        <Card className="border-red-200 bg-red-50/40">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base text-red-900">
              <XCircle className="size-4 text-red-600" aria-hidden="true" />
              <span>{t("appointments.cancelledSection")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {appointment.cancelled_by ? (
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-muted-foreground">{t("appointments.cancelledBy")}</span>
                <span className="font-medium">{cancelledByLabel}</span>
              </div>
            ) : null}
            {appointment.cancelled_at ? (
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-muted-foreground">{t("appointments.cancelledAt")}</span>
                <span className="font-medium">{formatDateTime(appointment.cancelled_at)}</span>
              </div>
            ) : null}
            <div className="border-t border-red-200/70 pt-2">
              <p className="text-muted-foreground text-xs">{t("appointments.cancelReason")}</p>
              <p className="mt-0.5">
                {appointment.cancel_reason || t("appointments.cancelReasonEmpty")}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {canCancel ? (
        <div className="flex justify-end">
          <Button type="button" variant="destructive" onClick={() => setIsCancelOpen(true)}>
            {t("appointments.cancelButton")}
          </Button>
        </div>
      ) : null}

      <ClientCancelDialog
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        appointmentId={appointment.id}
        serviceName={appointment.service_name}
      />
    </div>
  );
}
