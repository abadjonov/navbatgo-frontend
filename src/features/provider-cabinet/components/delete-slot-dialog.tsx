import { useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
import { formatDateWithWeekday, formatTimeRange } from "@/shared/lib/date";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";
import type { TimeSlotRead } from "../api";
import { useDeleteProviderSlotMutation } from "../queries";

type Props = {
  slot: TimeSlotRead | null;
  onOpenChange: (open: boolean) => void;
};

export function DeleteSlotDialog({ slot, onOpenChange }: Props) {
  const deleteMutation = useDeleteProviderSlotMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setErrorMessage(null);
    }
    onOpenChange(nextOpen);
  };

  const handleDelete = async () => {
    if (!slot) {
      return;
    }

    setErrorMessage(null);

    try {
      await deleteMutation.mutateAsync(slot.id);
      toast.success(t("cabinet.slotDeletedToast"));
      handleOpenChange(false);
    } catch (error: unknown) {
      if (isApiError(error)) {
        setErrorMessage(error.message);
        toast.error(error.message);
        return;
      }
      setErrorMessage(t("errors.http.serverOrNetwork"));
    }
  };

  const dateLabel = slot ? formatDateWithWeekday(slot.start_at) : "";
  const timeLabel = slot ? formatTimeRange(slot.start_at, slot.end_at) : "";

  return (
    <AlertDialog open={Boolean(slot)} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("cabinet.deleteSlotTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("cabinet.deleteSlotDesc", { date: dateLabel, time: timeLabel })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {errorMessage ? (
          <div
            role="alert"
            className="border-destructive/50 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border p-3 text-sm"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={deleteMutation.isPending}
            onClick={() => void handleDelete()}
          >
            {deleteMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>{t("common.loading")}</span>
              </>
            ) : (
              t("cabinet.deleteSlotConfirm")
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
