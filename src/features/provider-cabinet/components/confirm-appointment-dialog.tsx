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
import type { ProviderAppointmentRead } from "../api";
import { useConfirmProviderAppointmentMutation } from "../queries";

type Props = {
  appointment: ProviderAppointmentRead | null;
  onOpenChange: (open: boolean) => void;
};

export function ConfirmAppointmentDialog({ appointment, onOpenChange }: Props) {
  const confirmMutation = useConfirmProviderAppointmentMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setErrorMessage(null);
    }
    onOpenChange(nextOpen);
  };

  const handleConfirm = async () => {
    if (!appointment) {
      return;
    }

    setErrorMessage(null);

    try {
      await confirmMutation.mutateAsync(appointment.id);
      toast.success(t("cabinet.appointmentConfirmedToast"));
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

  const dateLabel = appointment ? formatDateWithWeekday(appointment.start_at) : "";
  const timeLabel = appointment ? formatTimeRange(appointment.start_at, appointment.end_at) : "";

  return (
    <AlertDialog open={Boolean(appointment)} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("cabinet.confirmDialogTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("cabinet.confirmDialogDesc", {
              client: appointment?.client.full_name ?? "",
              service: appointment?.service_name ?? "",
              date: dateLabel,
              time: timeLabel,
            })}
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
          <AlertDialogCancel disabled={confirmMutation.isPending}>
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            disabled={confirmMutation.isPending}
            onClick={() => void handleConfirm()}
          >
            {confirmMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>{t("cabinet.confirmDialogSubmitting")}</span>
              </>
            ) : (
              t("cabinet.confirmDialogSubmit")
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
