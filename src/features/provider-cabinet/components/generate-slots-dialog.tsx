import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
import { getTodayDateString, toTashkent } from "@/shared/lib/date";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { MAX_SLOT_MINUTES, MIN_SLOT_MINUTES } from "../api";
import { useGenerateProviderSlotsMutation } from "../queries";
import { slotGenerateSchema, type SlotGenerateFormValues } from "../schemas";

const QUICK_SLOT_MINUTES = [15, 30, 45, 60] as const;

function isGenerateField(field: string): field is keyof SlotGenerateFormValues {
  return field === "date_from" || field === "date_to" || field === "slot_minutes";
}

type BodyProps = {
  onClose: () => void;
};

function GenerateSlotsBody({ onClose }: BodyProps) {
  const generateMutation = useGenerateProviderSlotsMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const defaultFrom = getTodayDateString();
  const defaultTo = toTashkent().add(6, "day").format("YYYY-MM-DD");

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SlotGenerateFormValues>({
    resolver: zodResolver(slotGenerateSchema),
    defaultValues: {
      date_from: defaultFrom,
      date_to: defaultTo,
      slot_minutes: 30,
    },
  });

  const onSubmit = async (values: SlotGenerateFormValues) => {
    setFormError(null);

    try {
      const result = await generateMutation.mutateAsync({
        date_from: values.date_from,
        date_to: values.date_to,
        slot_minutes: values.slot_minutes,
      });
      toast.success(
        t("cabinet.slotsGeneratedToast", {
          created: result.created,
          skipped: result.skipped,
        }),
      );
      onClose();
    } catch (error: unknown) {
      if (isApiError(error)) {
        if (error.fieldErrors) {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            if (isGenerateField(field)) {
              setError(field, { message });
            }
          }
        }
        setFormError(error.message);
        return;
      }
      setFormError(t("errors.http.serverOrNetwork"));
    }
  };

  const isBusy = isSubmitting || generateMutation.isPending;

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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="generate-date-from">{t("cabinet.slotsDateFrom")}</Label>
          <Input
            id="generate-date-from"
            type="date"
            aria-invalid={Boolean(errors.date_from)}
            {...register("date_from")}
          />
          {errors.date_from ? (
            <p className="text-destructive text-xs">{errors.date_from.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="generate-date-to">{t("cabinet.slotsDateTo")}</Label>
          <Input
            id="generate-date-to"
            type="date"
            aria-invalid={Boolean(errors.date_to)}
            {...register("date_to")}
          />
          {errors.date_to ? (
            <p className="text-destructive text-xs">{errors.date_to.message}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="generate-slot-minutes">{t("cabinet.slotMinutesLabel")}</Label>
        <Input
          id="generate-slot-minutes"
          type="number"
          min={MIN_SLOT_MINUTES}
          max={MAX_SLOT_MINUTES}
          step={5}
          aria-invalid={Boolean(errors.slot_minutes)}
          {...register("slot_minutes", { valueAsNumber: true })}
        />
        <div className="flex flex-wrap gap-2">
          {QUICK_SLOT_MINUTES.map((minutes) => (
            <Button
              key={minutes}
              type="button"
              variant="outline"
              size="sm"
              disabled={isBusy}
              onClick={() => setValue("slot_minutes", minutes, { shouldValidate: true })}
            >
              {minutes} {t("common.minute")}
            </Button>
          ))}
        </div>
        <p className="text-muted-foreground text-xs">{t("cabinet.slotMinutesHint")}</p>
        {errors.slot_minutes ? (
          <p className="text-destructive text-xs">{errors.slot_minutes.message}</p>
        ) : null}
      </div>

      <DialogFooter className="gap-2 sm:gap-2">
        <Button type="button" variant="outline" disabled={isBusy} onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={isBusy}>
          {isBusy ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>{t("cabinet.generateSlotsSubmitting")}</span>
            </>
          ) : (
            t("cabinet.generateSlotsSubmit")
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function GenerateSlotsDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("cabinet.generateSlotsTitle")}</DialogTitle>
          <DialogDescription>{t("cabinet.generateSlotsDesc")}</DialogDescription>
        </DialogHeader>

        {open ? <GenerateSlotsBody onClose={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}
