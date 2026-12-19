import { ArrowRight, CalendarClock, MapPin, Store } from "lucide-react";
import { Link } from "react-router";
import { AppointmentStatusBadge } from "@/shared/components/appointment-status-badge";
import { DateBlock } from "@/shared/components/date-block";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { formatDateWithWeekday, formatTimeRange } from "@/shared/lib/date";
import { formatPrice } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import type { AppointmentRead, AppointmentStatus } from "../api";

const STATUS_BORDER_CLASS: Record<AppointmentStatus, string> = {
  pending: "border-l-amber-400",
  confirmed: "border-l-emerald-500",
  cancelled: "border-l-red-400",
  completed: "border-l-slate-300",
};

type Props = {
  appointment: AppointmentRead;
};

export function AppointmentCard({ appointment }: Props) {
  return (
    <Card
      className={cn(
        "gap-4 border-l-4 transition-shadow hover:shadow-md",
        STATUS_BORDER_CLASS[appointment.status],
      )}
    >
      <CardHeader className="flex flex-row items-start gap-4 pb-0">
        <DateBlock date={appointment.start_at} />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base leading-tight font-semibold sm:text-lg">
              {appointment.service_name}
            </h3>
            <AppointmentStatusBadge status={appointment.status} />
          </div>
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <CalendarClock className="text-primary size-4 shrink-0" aria-hidden="true" />
            <span>
              {formatDateWithWeekday(appointment.start_at)},{" "}
              {formatTimeRange(appointment.start_at, appointment.end_at)}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-1.5 text-sm">
        <div className="text-muted-foreground flex items-center gap-2">
          <Store className="size-4 shrink-0" aria-hidden="true" />
          <span className="text-foreground font-medium">{appointment.provider.business_name}</span>
        </div>
        <div className="text-muted-foreground flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span className="line-clamp-1">{appointment.provider.address}</span>
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3 border-t">
        <span className="text-primary text-base font-bold">{formatPrice(appointment.price)}</span>
        <Button variant="outline" size="sm" asChild className="gap-1.5">
          <Link to={`/me/appointments/${appointment.id}`}>
            <span>{t("appointments.viewDetails")}</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function AppointmentCardSkeleton() {
  return (
    <Card className="gap-4">
      <CardHeader className="flex flex-row items-start gap-4 pb-0">
        <Skeleton className="h-16 w-14 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
          <Skeleton className="h-4 w-56" />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-4 w-64" />
      </CardContent>
      <CardFooter className="flex items-center justify-between border-t">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-8 w-24" />
      </CardFooter>
    </Card>
  );
}
