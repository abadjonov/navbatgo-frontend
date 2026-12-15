import { CalendarDays, Clock, Loader2, Lock, Trash2, Unlock } from "lucide-react";
import { t } from "@/shared/i18n/uz";
import { formatDateWithWeekday, formatTimeRange } from "@/shared/lib/date";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import type { TimeSlotRead } from "../api";
import { SlotStatusBadge } from "./slot-status-badge";

type Props = {
  dateKey: string;
  slots: readonly TimeSlotRead[];
  togglingSlotId: number | null;
  onToggleBlock: (slot: TimeSlotRead) => void;
  onRequestDelete: (slot: TimeSlotRead) => void;
};

export function ProviderSlotsGroup({
  dateKey,
  slots,
  togglingSlotId,
  onToggleBlock,
  onRequestDelete,
}: Props) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <CalendarDays className="text-primary size-4 shrink-0" aria-hidden="true" />
          <span>{formatDateWithWeekday(dateKey)}</span>
        </CardTitle>
        <Badge variant="secondary">{t("cabinet.slotsDayCount", { count: slots.length })}</Badge>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map((slot) => {
          const isBooked = slot.status === "booked";
          const isBlocked = slot.status === "blocked";
          const isToggling = togglingSlotId === slot.id;
          const timeRange = formatTimeRange(slot.start_at, slot.end_at);
          const toggleLabel = isBlocked
            ? t("cabinet.slotUnblockButton")
            : t("cabinet.slotBlockButton");

          return (
            <div
              key={slot.id}
              className="flex flex-col justify-between gap-3 rounded-lg border p-3"
              title={isBooked ? t("cabinet.slotBookedLockedHint") : undefined}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                  <Clock className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
                  <span>{timeRange}</span>
                </span>
                <SlotStatusBadge status={slot.status} />
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBooked || isToggling}
                  aria-label={`${toggleLabel}: ${timeRange}`}
                  onClick={() => onToggleBlock(slot)}
                  className="min-h-9 gap-1.5"
                >
                  {isToggling ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : isBlocked ? (
                    <Unlock className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Lock className="size-3.5" aria-hidden="true" />
                  )}
                  <span>{toggleLabel}</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isBooked || isToggling}
                  aria-label={`${t("common.delete")}: ${timeRange}`}
                  onClick={() => onRequestDelete(slot)}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive min-h-9 px-2.5"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
