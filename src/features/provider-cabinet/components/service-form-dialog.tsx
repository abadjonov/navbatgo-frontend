import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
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
import { Switch } from "@/shared/ui/switch";
import { Textarea } from "@/shared/ui/textarea";
import type { ServiceRead } from "../api";
import { useCreateProviderServiceMutation, useUpdateProviderServiceMutation } from "../queries";
import { serviceEditSchema, type ServiceEditFormValues } from "../schemas";

function isServiceField(field: string): field is keyof ServiceEditFormValues {
  return (
    field === "name" ||
    field === "description" ||
    field === "price" ||
    field === "duration_minutes" ||
    field === "is_active"
  );
}

type FormProps = {
  service: ServiceRead | null;
  onClose: () => void;
};

function ServiceFormBody({ service, onClose }: FormProps) {
  const isEdit = Boolean(service);
  const createMutation = useCreateProviderServiceMutation();
  const updateMutation = useUpdateProviderServiceMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ServiceEditFormValues>({
    resolver: zodResolver(serviceEditSchema),
    defaultValues: {
      name: service?.name ?? "",
      description: service?.description ?? "",
      price: service?.price ?? 50000,
      duration_minutes: service?.duration_minutes ?? 30,
      is_active: service?.is_active ?? true,
    },
  });

  const onSubmit = async (values: ServiceEditFormValues) => {
    setFormError(null);

    try {
      if (service) {
        await updateMutation.mutateAsync({
          serviceId: service.id,
          payload: {
            name: values.name,
            description: values.description || null,
            price: values.price,
            duration_minutes: values.duration_minutes,
            is_active: values.is_active,
          },
        });
        toast.success(t("cabinet.serviceUpdated"));
      } else {
        await createMutation.mutateAsync({
          name: values.name,
          description: values.description || null,
          price: values.price,
          duration_minutes: values.duration_minutes,
        });
        toast.success(t("cabinet.serviceCreated"));
      }
      onClose();
    } catch (error: unknown) {
      if (isApiError(error)) {
        if (error.fieldErrors) {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            if (isServiceField(field)) {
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

  const isBusy = isSubmitting || createMutation.isPending || updateMutation.isPending;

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
        <Label htmlFor="service-name">{t("cabinet.serviceNameLabel")}</Label>
        <Input
          id="service-name"
          placeholder={t("cabinet.serviceNamePlaceholder")}
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
        {errors.name ? <p className="text-destructive text-xs">{errors.name.message}</p> : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="service-price">{t("cabinet.servicePriceLabel")}</Label>
          <Input
            id="service-price"
            type="number"
            min={0}
            step={1000}
            aria-invalid={Boolean(errors.price)}
            {...register("price", { valueAsNumber: true })}
          />
          {errors.price ? <p className="text-destructive text-xs">{errors.price.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="service-duration">{t("cabinet.serviceDurationLabel")}</Label>
          <Input
            id="service-duration"
            type="number"
            min={5}
            max={480}
            step={5}
            aria-invalid={Boolean(errors.duration_minutes)}
            {...register("duration_minutes", { valueAsNumber: true })}
          />
          {errors.duration_minutes ? (
            <p className="text-destructive text-xs">{errors.duration_minutes.message}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="service-description">{t("cabinet.descriptionLabel")}</Label>
        <Textarea
          id="service-description"
          rows={2}
          placeholder={t("cabinet.descriptionPlaceholder")}
          {...register("description")}
        />
      </div>

      {isEdit ? (
        <Controller
          control={control}
          name="is_active"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label htmlFor="service-is-active">{t("cabinet.serviceIsActiveLabel")}</Label>
                <p className="text-muted-foreground text-xs">{t("cabinet.serviceIsActiveDesc")}</p>
              </div>
              <Switch
                id="service-is-active"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </div>
          )}
        />
      ) : null}

      <DialogFooter className="gap-2 sm:gap-2">
        <Button type="button" variant="outline" disabled={isBusy} onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={isBusy}>
          {isBusy ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>{t("common.loading")}</span>
            </>
          ) : (
            t("common.save")
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: ServiceRead | null;
};

export function ServiceFormDialog({ open, onOpenChange, service }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {service ? t("cabinet.serviceEditTitle") : t("cabinet.serviceCreateTitle")}
          </DialogTitle>
          <DialogDescription>{t("cabinet.serviceDialogDesc")}</DialogDescription>
        </DialogHeader>

        {open ? (
          <ServiceFormBody
            key={service?.id ?? "new"}
            service={service}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
