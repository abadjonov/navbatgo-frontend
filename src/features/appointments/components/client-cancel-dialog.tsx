import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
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
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { MAX_CANCEL_REASON_LENGTH } from "../api";
import { useCancelClientAppointmentMutation } from "../queries";
import { clientCancelSchema, type ClientCancelFormValues } from "../schemas";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointmentId: number;
  serviceName: string;
};

export function ClientCancelDialog({ open, onOpenChange, appointmentId, serviceName }: Props) {
  const cancelMutation = useCancelClientAppointmentMutation();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ClientCancelFormValues>({
    resolver: zodResolver(clientCancelSchema),
    defaultValues: {
      reason: "",
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSubmitError(null);
      reset({ reason: "" });
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = async (values: ClientCancelFormValues) => {
    setSubmitError(null);

    try {
      await cancelMutation.mutateAsync({
        appointmentId,
        reason: values.reason.trim() || null,
      });

      toast.success(t("appointments.cancelSuccess"));
      handleOpenChange(false);
    } catch (error: unknown) {
      if (isApiError(error)) {
        if (error.fieldErrors?.reason) {
          setError("reason", { message: error.fieldErrors.reason });
        }
        setSubmitError(error.message);
        if (error.code === "appointment_started" || error.code === "invalid_status_transition") {
          toast.error(error.message);
        }
        return;
      }

      setSubmitError(t("errors.http.serverOrNetwork"));
    }
  };

  const isBusy = isSubmitting || cancelMutation.isPending;

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("appointments.cancelDialogTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("appointments.cancelDialogDescription", { service: serviceName })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {submitError ? (
            <div
              role="alert"
              className="border-destructive/50 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border p-3 text-sm"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Controller
              control={control}
              name="reason"
              render={({ field }) => (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="client-cancel-reason">
                      {t("appointments.cancelReasonLabel")}
                    </Label>
                    <span className="text-muted-foreground text-xs">
                      {t("booking.charCount", {
                        count: field.value.length,
                        max: MAX_CANCEL_REASON_LENGTH,
                      })}
                    </span>
                  </div>
                  <Textarea
                    id="client-cancel-reason"
                    rows={3}
                    maxLength={MAX_CANCEL_REASON_LENGTH}
                    placeholder={t("appointments.cancelReasonPlaceholder")}
                    aria-invalid={Boolean(errors.reason)}
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={field.onChange}
                  />
                </>
              )}
            />
            {errors.reason ? (
              <p className="text-destructive text-xs">{errors.reason.message}</p>
            ) : null}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBusy}>
              {t("appointments.cancelKeepButton")}
            </AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={isBusy}>
              {isBusy ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>{t("appointments.cancellingButton")}</span>
                </>
              ) : (
                t("appointments.cancelConfirmButton")
              )}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
