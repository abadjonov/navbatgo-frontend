import { ArrowRight, CalendarClock, MapPin, Store } from "lucide-react";
import { Link } from "react-router";
import { AppointmentStatusBadge } from "@/shared/components/appointment-status-badge";
import { t } from "@/shared/i18n/uz";
import { formatDateWithWeekday, formatTimeRange } from "@/shared/lib/date";
import { formatPrice } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import type { AppointmentRead } from "../api";

type Props = {
  appointment: AppointmentRead;
};

export function AppointmentCard({ appointment }: Props) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="gap-2 pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <CardTitle className="text-base sm:text-lg">{appointment.service_name}</CardTitle>
          <AppointmentStatusBadge status={appointment.status} />
        </div>
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <CalendarClock className="text-primary size-4 shrink-0" aria-hidden="true" />
          <span>
            {formatDateWithWeekday(appointment.start_at)},{" "}
            {formatTimeRange(appointment.start_at, appointment.end_at)}
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-2 pb-4 text-sm">
        <div className="text-muted-foreground flex items-center gap-2">
          <Store className="size-4 shrink-0" aria-hidden="true" />
          <span className="text-foreground font-medium">{appointment.provider.business_name}</span>
        </div>
        <div className="text-muted-foreground flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span className="line-clamp-1">{appointment.provider.address}</span>
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3 border-t pt-3">
        <span className="text-sm font-semibold">{formatPrice(appointment.price)}</span>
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
    <Card>
      <CardHeader className="gap-2 pb-3">
        <div className="flex items-start justify-between gap-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <Skeleton className="h-4 w-56" />
      </CardHeader>
      <CardContent className="space-y-2 pb-4">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-4 w-64" />
      </CardContent>
      <CardFooter className="flex items-center justify-between border-t pt-3">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-8 w-24" />
      </CardFooter>
    </Card>
  );
}
