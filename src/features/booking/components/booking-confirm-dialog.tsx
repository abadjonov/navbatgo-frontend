import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CalendarClock, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
import { formatDateWithWeekday, formatTimeRange } from "@/shared/lib/date";
import { formatDuration, formatPrice } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { MAX_BOOKING_NOTE_LENGTH, type AppointmentRead } from "../api";
import { BOOKING_SLOT_REFETCH_CODES, useCreateAppointmentMutation } from "../queries";
import { bookingFormSchema, type BookingFormValues } from "../schemas";

type BookingServiceSummary = {
  id: number;
  name: string;
  price: number;
  durationMinutes: number;
};

type BookingSlotSummary = {
  id: number;
  startAt: string;
  endAt: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  providerId: number;
  providerName: string;
  service: BookingServiceSummary | null;
  slot: BookingSlotSummary | null;
  onBooked: (appointment: AppointmentRead) => void;
};

export function BookingConfirmDialog({
  open,
  onOpenChange,
  providerId,
  providerName,
  service,
  slot,
  onBooked,
}: Props) {
  const createMutation = useCreateAppointmentMutation({ providerId });
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      note: "",
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSubmitError(null);
      reset({ note: "" });
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = async (values: BookingFormValues) => {
    if (!service || !slot) {
      return;
    }

    setSubmitError(null);

    try {
      const created = await createMutation.mutateAsync({
        service_id: service.id,
        time_slot_id: slot.id,
        note: values.note.trim() || null,
      });

      reset({ note: "" });
      toast.success(t("booking.success"));
      onBooked(created);
    } catch (error: unknown) {
      if (isApiError(error)) {
        if (error.fieldErrors?.note) {
          setError("note", { message: error.fieldErrors.note });
        }
        setSubmitError(error.message);
        if (error.code && BOOKING_SLOT_REFETCH_CODES.has(error.code)) {
          toast.error(error.message);
        }
        return;
      }

      setSubmitError(t("errors.http.serverOrNetwork"));
    }
  };

  const isBusy = isSubmitting || createMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("booking.dialogTitle")}</DialogTitle>
          <DialogDescription>{t("booking.dialogDescription")}</DialogDescription>
        </DialogHeader>

        {service && slot ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="bg-muted/50 space-y-2 rounded-lg border p-3.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t("booking.providerLabel")}</span>
                <span className="text-right font-medium">{providerName}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t("booking.serviceLabel")}</span>
                <span className="text-right font-medium">{service.name}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t("booking.dateTimeLabel")}</span>
                <span className="inline-flex items-center gap-1.5 text-right font-medium">
                  <CalendarClock className="text-primary size-4" aria-hidden="true" />
                  <span>
                    {formatDateWithWeekday(slot.startAt)},{" "}
                    {formatTimeRange(slot.startAt, slot.endAt)}
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t pt-2">
                <span className="text-muted-foreground">
                  {t("booking.priceLabel")} · {formatDuration(service.durationMinutes)}
                </span>
                <span className="font-semibold">{formatPrice(service.price)}</span>
              </div>
            </div>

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
                name="note"
                render={({ field }) => (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="booking-note">{t("booking.noteLabel")}</Label>
                      <span className="text-muted-foreground text-xs">
                        {t("booking.charCount", {
                          count: field.value.length,
                          max: MAX_BOOKING_NOTE_LENGTH,
                        })}
                      </span>
                    </div>
                    <Textarea
                      id="booking-note"
                      rows={3}
                      maxLength={MAX_BOOKING_NOTE_LENGTH}
                      placeholder={t("booking.notePlaceholder")}
                      aria-invalid={Boolean(errors.note)}
                      value={field.value}
                      onBlur={field.onBlur}
                      onChange={field.onChange}
                    />
                  </>
                )}
              />
              {errors.note ? (
                <p className="text-destructive text-xs">{errors.note.message}</p>
              ) : null}
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={() => handleOpenChange(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={isBusy}>
                {isBusy ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    <span>{t("booking.submittingButton")}</span>
                  </>
                ) : (
                  t("booking.confirmButton")
                )}
              </Button>
            </DialogFooter>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
