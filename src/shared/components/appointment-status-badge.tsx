import type { components } from "@/shared/api/generated/schema";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { Badge } from "@/shared/ui/badge";

type AppointmentStatus = components["schemas"]["AppointmentStatus"];

const STATUS_META: Record<AppointmentStatus, { labelKey: TranslationKey; className: string }> = {
  pending: {
    labelKey: "statuses.appointment.pending",
    className: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-50",
  },
  confirmed: {
    labelKey: "statuses.appointment.confirmed",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-50",
  },
  cancelled: {
    labelKey: "statuses.appointment.cancelled",
    className: "border-red-200 bg-red-50 text-red-800 hover:bg-red-50",
  },
  completed: {
    labelKey: "statuses.appointment.completed",
    className: "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-100",
  },
};

type Props = {
  status: AppointmentStatus;
  className?: string;
};

export function AppointmentStatusBadge({ status, className }: Props) {
  const meta = STATUS_META[status];

  return (
    <Badge variant="outline" className={cn(meta.className, className)}>
      {t(meta.labelKey)}
    </Badge>
  );
}
