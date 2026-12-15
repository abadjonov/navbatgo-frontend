import { useState } from "react";
import { AlertCircle, CalendarClock, Plus, RotateCcw, Sparkles } from "lucide-react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { SLOT_STATUSES, type SlotStatus, type TimeSlotRead } from "@/features/provider-cabinet/api";
import { CreateSlotDialog } from "@/features/provider-cabinet/components/create-slot-dialog";
import { DeleteSlotDialog } from "@/features/provider-cabinet/components/delete-slot-dialog";
import { GenerateSlotsDialog } from "@/features/provider-cabinet/components/generate-slots-dialog";
import { ProviderSlotsGroup } from "@/features/provider-cabinet/components/provider-slots-group";
import {
  useProviderSlotsQuery,
  useUpdateProviderSlotMutation,
} from "@/features/provider-cabinet/queries";
import { isApiError } from "@/shared/api/errors";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { getTodayDateString, toTashkent } from "@/shared/lib/date";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Skeleton } from "@/shared/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/tabs";

const ALL_STATUS_TAB = "all";

const SLOT_STATUS_LABELS: Record<SlotStatus, TranslationKey> = {
  available: "statuses.slot.available",
  booked: "statuses.slot.booked",
  blocked: "statuses.slot.blocked",
};

function parseSlotStatus(raw: string | null): SlotStatus | undefined {
  if (!raw) {
    return undefined;
  }
  return SLOT_STATUSES.find((item) => item === raw);
}

function groupSlotsByDate(slots: readonly TimeSlotRead[]): Array<[string, TimeSlotRead[]]> {
  const sorted = [...slots].sort(
    (a, b) => toTashkent(a.start_at).valueOf() - toTashkent(b.start_at).valueOf(),
  );
  const map = new Map<string, TimeSlotRead[]>();

  for (const slot of sorted) {
    const key = toTashkent(slot.start_at).format("YYYY-MM-DD");
    const existing = map.get(key);
    if (existing) {
      existing.push(slot);
    } else {
      map.set(key, [slot]);
    }
  }

  return Array.from(map.entries());
}

export function CabinetSlotsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deletingSlot, setDeletingSlot] = useState<TimeSlotRead | null>(null);
  const [togglingSlotId, setTogglingSlotId] = useState<number | null>(null);

  const defaultFrom = getTodayDateString();
  const defaultTo = toTashkent().add(6, "day").format("YYYY-MM-DD");

  const dateFrom = searchParams.get("date_from") ?? defaultFrom;
  const dateTo = searchParams.get("date_to") ?? defaultTo;
  const status = parseSlotStatus(searchParams.get("status"));
  const hasCustomFilters =
    searchParams.has("date_from") || searchParams.has("date_to") || Boolean(status);

  const slotsQuery = useProviderSlotsQuery({ date_from: dateFrom, date_to: dateTo, status });
  const updateSlotMutation = useUpdateProviderSlotMutation();

  const updateParam = (key: "date_from" | "date_to" | "status", value: string | null) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!value) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      return next;
    });
  };

  const handleToggleBlock = async (slot: TimeSlotRead) => {
    if (slot.status === "booked") {
      return;
    }

    const nextStatus = slot.status === "blocked" ? "available" : "blocked";
    setTogglingSlotId(slot.id);

    try {
      await updateSlotMutation.mutateAsync({
        slotId: slot.id,
        payload: { status: nextStatus },
      });
      toast.success(
        nextStatus === "blocked" ? t("cabinet.slotBlockedToast") : t("cabinet.slotUnblockedToast"),
      );
    } catch (error: unknown) {
      toast.error(isApiError(error) ? error.message : t("errors.http.serverOrNetwork"));
    } finally {
      setTogglingSlotId(null);
    }
  };

  const groupedSlots = groupSlotsByDate(slotsQuery.data ?? []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("cabinet.slotsTitle")}
          </h1>
          <p className="text-muted-foreground text-sm">{t("cabinet.slotsSubtitle")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsCreateOpen(true)}
            className="gap-1.5"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>{t("cabinet.createSlotButton")}</span>
          </Button>
          <Button type="button" onClick={() => setIsGenerateOpen(true)} className="gap-1.5">
            <Sparkles className="size-4" aria-hidden="true" />
            <span>{t("cabinet.generateSlotsButton")}</span>
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="slots-filter-from">{t("cabinet.slotsDateFrom")}</Label>
              <Input
                id="slots-filter-from"
                type="date"
                value={dateFrom}
                onChange={(event) => updateParam("date_from", event.target.value || null)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slots-filter-to">{t("cabinet.slotsDateTo")}</Label>
              <Input
                id="slots-filter-to"
                type="date"
                value={dateTo}
                onChange={(event) => updateParam("date_to", event.target.value || null)}
              />
            </div>

            {hasCustomFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSearchParams(new URLSearchParams())}
                className="min-h-10 gap-1.5"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                <span>{t("cabinet.slotsResetFilters")}</span>
              </Button>
            ) : null}
          </div>

          <Tabs
            value={status ?? ALL_STATUS_TAB}
            onValueChange={(value) =>
              updateParam("status", value === ALL_STATUS_TAB ? null : value)
            }
          >
            <TabsList
              aria-label={t("cabinet.slotsStatusFilter")}
              className="h-auto w-full justify-start overflow-x-auto p-1"
            >
              <TabsTrigger value={ALL_STATUS_TAB} className="min-h-9 shrink-0 px-3">
                {t("cabinet.slotsAllStatus")}
              </TabsTrigger>
              {SLOT_STATUSES.map((item) => (
                <TabsTrigger key={item} value={item} className="min-h-9 shrink-0 px-3">
                  {t(SLOT_STATUS_LABELS[item])}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {slotsQuery.isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      ) : slotsQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <AlertCircle className="text-destructive size-8" aria-hidden="true" />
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
      ) : groupedSlots.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <CalendarClock className="text-muted-foreground size-9" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-semibold">{t("cabinet.slotsEmptyTitle")}</h2>
              <p className="text-muted-foreground text-sm">{t("cabinet.slotsEmptyDesc")}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => setIsGenerateOpen(true)}
                className="gap-1.5"
              >
                <Sparkles className="size-4" aria-hidden="true" />
                <span>{t("cabinet.generateSlotsButton")}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreateOpen(true)}
                className="gap-1.5"
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>{t("cabinet.createSlotButton")}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {groupedSlots.map(([dateKey, slots]) => (
            <ProviderSlotsGroup
              key={dateKey}
              dateKey={dateKey}
              slots={slots}
              togglingSlotId={togglingSlotId}
              onToggleBlock={(slot) => void handleToggleBlock(slot)}
              onRequestDelete={setDeletingSlot}
            />
          ))}
        </div>
      )}

      <GenerateSlotsDialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen} />
      <CreateSlotDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      <DeleteSlotDialog
        slot={deletingSlot}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setDeletingSlot(null);
          }
        }}
      />
    </div>
  );
}
