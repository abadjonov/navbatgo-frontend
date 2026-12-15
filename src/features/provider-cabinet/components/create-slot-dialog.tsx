import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
import { toTashkent, toTashkentIso } from "@/shared/lib/date";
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
import { useCreateProviderSlotMutation } from "../queries";
import { manualSlotSchema, type ManualSlotFormValues } from "../schemas";

function mapBackendField(field: string): keyof ManualSlotFormValues | null {
  if (field === "start_at") {
    return "start_time";
  }
  if (field === "end_at") {
    return "end_time";
  }
  return null;
}

type BodyProps = {
  onClose: () => void;
};

function CreateSlotBody({ onClose }: BodyProps) {
  const createMutation = useCreateProviderSlotMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const defaultDate = toTashkent().add(1, "day").format("YYYY-MM-DD");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ManualSlotFormValues>({
    resolver: zodResolver(manualSlotSchema),
    defaultValues: {
      date: defaultDate,
      start_time: "10:00",
      end_time: "10:30",
    },
  });

  const onSubmit = async (values: ManualSlotFormValues) => {
    setFormError(null);

    try {
      await createMutation.mutateAsync({
        start_at: toTashkentIso(values.date, values.start_time),
        end_at: toTashkentIso(values.date, values.end_time),
      });
      toast.success(t("cabinet.slotCreatedToast"));
      onClose();
    } catch (error: unknown) {
      if (isApiError(error)) {
        if (error.fieldErrors) {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            const target = mapBackendField(field);
            if (target) {
              setError(target, { message });
            }
          }
        }
        setFormError(error.message);
        toast.error(error.message);
        return;
      }
      setFormError(t("errors.http.serverOrNetwork"));
    }
  };

  const isBusy = isSubmitting || createMutation.isPending;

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

      <div className="space-y-1.5">
        <Label htmlFor="manual-slot-date">{t("cabinet.slotDateLabel")}</Label>
        <Input
          id="manual-slot-date"
          type="date"
          aria-invalid={Boolean(errors.date)}
          {...register("date")}
        />
        {errors.date ? <p className="text-destructive text-xs">{errors.date.message}</p> : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="manual-slot-start">{t("cabinet.startTimeLabel")}</Label>
          <Input
            id="manual-slot-start"
            type="time"
            aria-invalid={Boolean(errors.start_time)}
            {...register("start_time")}
          />
          {errors.start_time ? (
            <p className="text-destructive text-xs">{errors.start_time.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="manual-slot-end">{t("cabinet.endTimeLabel")}</Label>
          <Input
            id="manual-slot-end"
            type="time"
            aria-invalid={Boolean(errors.end_time)}
            {...register("end_time")}
          />
          {errors.end_time ? (
            <p className="text-destructive text-xs">{errors.end_time.message}</p>
          ) : null}
        </div>
      </div>

      <DialogFooter className="gap-2 sm:gap-2">
        <Button type="button" variant="outline" disabled={isBusy} onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={isBusy}>
          {isBusy ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>{t("cabinet.createSlotSubmitting")}</span>
            </>
          ) : (
            t("cabinet.createSlotSubmit")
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

export function CreateSlotDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("cabinet.createSlotTitle")}</DialogTitle>
          <DialogDescription>{t("cabinet.createSlotDesc")}</DialogDescription>
        </DialogHeader>

        {open ? <CreateSlotBody onClose={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}
