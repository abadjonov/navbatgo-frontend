import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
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
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { MAX_PROVIDER_CANCEL_REASON_LENGTH, type ProviderAppointmentRead } from "../api";
import { useCancelProviderAppointmentMutation } from "../queries";
import { providerCancelSchema, type ProviderCancelFormValues } from "../schemas";

type BodyProps = {
  appointment: ProviderAppointmentRead;
  onClose: () => void;
};

function ProviderCancelBody({ appointment, onClose }: BodyProps) {
  const cancelMutation = useCancelProviderAppointmentMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProviderCancelFormValues>({
    resolver: zodResolver(providerCancelSchema),
    defaultValues: { reason: "" },
  });

  const onSubmit = async (values: ProviderCancelFormValues) => {
    setFormError(null);

    try {
      await cancelMutation.mutateAsync({
        appointmentId: appointment.id,
        payload: { reason: values.reason },
      });
      toast.success(t("cabinet.appointmentCancelledToast"));
      onClose();
    } catch (error: unknown) {
      if (isApiError(error)) {
        if (error.fieldErrors?.reason) {
          setError("reason", { message: error.fieldErrors.reason });
        }
        setFormError(error.message);
        toast.error(error.message);
        return;
      }
      setFormError(t("errors.http.serverOrNetwork"));
    }
  };

  const isBusy = isSubmitting || cancelMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError ? (
        <div
          role="alert"
          className="border-destructive/50 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border p-3 text-sm"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      ) : null}

      <Controller
        control={control}
        name="reason"
        render={({ field }) => (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="provider-cancel-reason">{t("cabinet.cancelReasonLabel")}</Label>
              <span className="text-muted-foreground text-xs">
                {t("booking.charCount", {
                  count: field.value.length,
                  max: MAX_PROVIDER_CANCEL_REASON_LENGTH,
                })}
              </span>
            </div>
            <Textarea
              id="provider-cancel-reason"
              rows={3}
              maxLength={MAX_PROVIDER_CANCEL_REASON_LENGTH}
              placeholder={t("cabinet.cancelReasonPlaceholder")}
              aria-invalid={Boolean(errors.reason)}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
            />
            {errors.reason ? (
              <p className="text-destructive text-xs">{errors.reason.message}</p>
            ) : null}
          </div>
        )}
      />

      <AlertDialogFooter>
        <AlertDialogCancel type="button" disabled={isBusy}>
          {t("appointments.cancelKeepButton")}
        </AlertDialogCancel>
        <Button type="submit" variant="destructive" disabled={isBusy}>
          {isBusy ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>{t("cabinet.cancelDialogSubmitting")}</span>
            </>
          ) : (
            t("cabinet.cancelDialogSubmit")
          )}
        </Button>
      </AlertDialogFooter>
    </form>
  );
}

type Props = {
  appointment: ProviderAppointmentRead | null;
  onOpenChange: (open: boolean) => void;
};

export function ProviderCancelDialog({ appointment, onOpenChange }: Props) {
  const dateLabel = appointment ? formatDateWithWeekday(appointment.start_at) : "";
  const timeLabel = appointment ? formatTimeRange(appointment.start_at, appointment.end_at) : "";

  return (
    <AlertDialog open={Boolean(appointment)} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("cabinet.cancelDialogTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("cabinet.cancelDialogDesc", {
              client: appointment?.client.full_name ?? "",
              service: appointment?.service_name ?? "",
              date: dateLabel,
              time: timeLabel,
            })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {appointment ? (
          <ProviderCancelBody
            key={appointment.id}
            appointment={appointment}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </AlertDialogContent>
    </AlertDialog>
  );
}
