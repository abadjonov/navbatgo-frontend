import { CalendarClock, Check, Mail, MessageSquare, Phone, User, X } from "lucide-react";
import { AppointmentStatusBadge } from "@/shared/components/appointment-status-badge";
import { t } from "@/shared/i18n/uz";
import {
  formatDateTime,
  formatDateWithWeekday,
  formatTimeRange,
  isInPast,
} from "@/shared/lib/date";
import { formatPhone, formatPhoneHref, formatPrice } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import type { ProviderAppointmentRead } from "../api";

type Props = {
  appointment: ProviderAppointmentRead;
  onConfirm: (appointment: ProviderAppointmentRead) => void;
  onCancel: (appointment: ProviderAppointmentRead) => void;
};

export function ProviderAppointmentCard({ appointment, onConfirm, onCancel }: Props) {
  const isFuture = !isInPast(appointment.start_at);
  const canConfirm = appointment.status === "pending" && isFuture;
  const canCancel =
    (appointment.status === "pending" || appointment.status === "confirmed") && isFuture;

  const cancelledByLabel =
    appointment.cancelled_by === "provider"
      ? t("cabinet.cancelledByProvider")
      : t("cabinet.cancelledByClient");

  return (
    <Card className="flex flex-col justify-between">
      <div>
        <CardHeader className="gap-2 pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base sm:text-lg">{appointment.service_name}</CardTitle>
            <AppointmentStatusBadge status={appointment.status} className="shrink-0" />
          </div>

          <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="size-4 shrink-0" aria-hidden="true" />
              <span>
                {formatDateWithWeekday(appointment.start_at)},{" "}
                {formatTimeRange(appointment.start_at, appointment.end_at)}
              </span>
            </span>
            <span className="text-foreground font-semibold">{formatPrice(appointment.price)}</span>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pb-4 text-sm">
          <div className="bg-muted/40 space-y-1.5 rounded-lg border p-3">
            <p className="text-muted-foreground text-xs font-medium uppercase">
              {t("cabinet.clientSection")}
            </p>
            <p className="flex items-center gap-1.5 font-medium">
              <User className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
              <span>{appointment.client.full_name}</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
              <a
                href={formatPhoneHref(appointment.client.phone_number)}
                className="text-primary focus-visible:ring-ring inline-flex items-center gap-1.5 rounded-sm hover:underline focus-visible:ring-2 focus-visible:outline-none"
              >
                <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{formatPhone(appointment.client.phone_number)}</span>
              </a>
              <a
                href={`mailto:${appointment.client.email}`}
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex items-center gap-1.5 rounded-sm break-all hover:underline focus-visible:ring-2 focus-visible:outline-none"
              >
                <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{appointment.client.email}</span>
              </a>
            </div>
          </div>

          {appointment.note ? (
            <div className="flex items-start gap-2 rounded-md border p-2.5 text-xs sm:text-sm">
              <MessageSquare
                className="text-muted-foreground mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="text-muted-foreground text-xs font-medium">
                  {t("cabinet.clientNoteLabel")}
                </p>
                <p>{appointment.note}</p>
              </div>
            </div>
          ) : null}

          {appointment.confirmed_at && appointment.status !== "cancelled" ? (
            <p className="text-muted-foreground text-xs">
              {t("appointments.confirmedAt")}: {formatDateTime(appointment.confirmed_at)}
            </p>
          ) : null}

          {appointment.status === "cancelled" ? (
            <div className="rounded-md border border-red-200 bg-red-50/60 p-2.5 text-xs text-red-900">
              <p className="font-medium">
                {t("appointments.cancelledBy")}: {cancelledByLabel}
              </p>
              <p className="mt-0.5">
                {t("appointments.cancelReason")}:{" "}
                {appointment.cancel_reason || t("appointments.cancelReasonEmpty")}
              </p>
              {appointment.cancelled_at ? (
                <p className="mt-0.5 opacity-80">
                  {t("appointments.cancelledAt")}: {formatDateTime(appointment.cancelled_at)}
                </p>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </div>

      {canConfirm || canCancel ? (
        <CardFooter className="justify-end gap-2 border-t pt-3">
          {canCancel ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onCancel(appointment)}
              className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive min-h-9 gap-1.5"
            >
              <X className="size-4" aria-hidden="true" />
              <span>{t("cabinet.cancelAppointmentButton")}</span>
            </Button>
          ) : null}

          {canConfirm ? (
            <Button
              type="button"
              size="sm"
              onClick={() => onConfirm(appointment)}
              className="min-h-9 gap-1.5"
            >
              <Check className="size-4" aria-hidden="true" />
              <span>{t("cabinet.confirmAppointmentButton")}</span>
            </Button>
          ) : null}
        </CardFooter>
      ) : null}
    </Card>
  );
}

export function ProviderAppointmentCardSkeleton() {
  return (
    <Card>
      <CardHeader className="gap-2 pb-3">
        <div className="flex items-start justify-between gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <Skeleton className="h-4 w-56" />
      </CardHeader>
      <CardContent className="space-y-3 pb-4">
        <Skeleton className="h-20 w-full rounded-lg" />
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t pt-3">
        <Skeleton className="h-9 w-28" />
        <Skeleton className="h-9 w-28" />
      </CardFooter>
    </Card>
  );
}
