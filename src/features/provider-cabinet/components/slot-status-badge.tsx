import { t, type TranslationKey } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { Badge } from "@/shared/ui/badge";
import type { SlotStatus } from "../api";

const SLOT_STATUS_META: Record<SlotStatus, { labelKey: TranslationKey; className: string }> = {
  available: {
    labelKey: "statuses.slot.available",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-50",
  },
  booked: {
    labelKey: "statuses.slot.booked",
    className: "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-50",
  },
  blocked: {
    labelKey: "statuses.slot.blocked",
    className: "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-100",
  },
};

type Props = {
  status: SlotStatus;
  className?: string;
};

export function SlotStatusBadge({ status, className }: Props) {
  const meta = SLOT_STATUS_META[status];

  return (
    <Badge variant="outline" className={cn(meta.className, className)}>
      {t(meta.labelKey)}
    </Badge>
  );
}
