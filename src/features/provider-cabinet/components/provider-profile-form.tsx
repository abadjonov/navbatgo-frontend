import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, AlertTriangle, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { formatLocalPhoneDisplay, parseLocalPhoneInput } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Switch } from "@/shared/ui/switch";
import { Textarea } from "@/shared/ui/textarea";
import { PROVIDER_CATEGORIES, type ProviderCategory, type ProviderRead } from "../api";
import { useCreateProviderProfileMutation, useUpdateProviderProfileMutation } from "../queries";
import { providerEditSchema, type ProviderEditFormValues } from "../schemas";

const CATEGORY_LABEL_KEYS: Record<ProviderCategory, TranslationKey> = {
  barbershop: "categories.barbershop",
  repair: "categories.repair",
  tutor: "categories.tutor",
  other: "categories.other",
};

function isProfileField(field: string): field is keyof ProviderEditFormValues {
  return (
    field === "business_name" ||
    field === "category" ||
    field === "description" ||
    field === "address" ||
    field === "phone_number" ||
    field === "is_active"
  );
}

type Props = {
  mode: "create" | "edit";
  initialProfile?: ProviderRead;
  onSaved?: (profile: ProviderRead) => void;
};

export function ProviderProfileForm({ mode, initialProfile, onSaved }: Props) {
  const createMutation = useCreateProviderProfileMutation();
  const updateMutation = useUpdateProviderProfileMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProviderEditFormValues>({
    resolver: zodResolver(providerEditSchema),
    defaultValues: {
      business_name: initialProfile?.business_name ?? "",
      category: initialProfile?.category ?? "barbershop",
      description: initialProfile?.description ?? "",
      address: initialProfile?.address ?? "",
      phone_number: initialProfile?.phone_number ?? "",
      is_active: initialProfile?.is_active ?? true,
    },
  });

  const onSubmit = async (values: ProviderEditFormValues) => {
    setFormError(null);

    try {
      if (mode === "create") {
        const created = await createMutation.mutateAsync({
          business_name: values.business_name,
          category: values.category,
          description: values.description || null,
          address: values.address,
          phone_number: values.phone_number,
        });
        toast.success(t("cabinet.profileCreated"));
        onSaved?.(created);
        return;
      }

      const updated = await updateMutation.mutateAsync({
        business_name: values.business_name,
        category: values.category,
        description: values.description || null,
        address: values.address,
        phone_number: values.phone_number,
        is_active: values.is_active,
      });
      toast.success(t("cabinet.profileUpdated"));
      onSaved?.(updated);
    } catch (error: unknown) {
      if (isApiError(error)) {
        if (error.fieldErrors) {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            if (isProfileField(field)) {
              setError(field, { message });
            }
          }
        }
        setFormError(error.message);
        if (error.code === "profile_exists") {
          toast.info(error.message);
        }
        return;
      }
      setFormError(t("errors.http.serverOrNetwork"));
    }
  };

  const isBusy = isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl sm:text-2xl">
          <h1>
            {mode === "create" ? t("cabinet.profileCreateTitle") : t("cabinet.profileEditTitle")}
          </h1>
        </CardTitle>
        <CardDescription>
          {mode === "create"
            ? t("cabinet.profileCreateSubtitle")
            : t("cabinet.profileEditSubtitle")}
        </CardDescription>
      </CardHeader>

      <CardContent>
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
              <Label htmlFor="provider-business-name">{t("cabinet.businessNameLabel")}</Label>
              <Input
                id="provider-business-name"
                placeholder={t("cabinet.businessNamePlaceholder")}
                aria-invalid={Boolean(errors.business_name)}
                {...register("business_name")}
              />
              {errors.business_name ? (
                <p className="text-destructive text-xs">{errors.business_name.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="provider-category">{t("cabinet.categoryLabel")}</Label>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="provider-category" aria-invalid={Boolean(errors.category)}>
                      <SelectValue placeholder={t("cabinet.categoryPlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      {PROVIDER_CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {t(CATEGORY_LABEL_KEYS[category])}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.category ? (
                <p className="text-destructive text-xs">{errors.category.message}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="provider-address">{t("cabinet.addressLabel")}</Label>
            <Input
              id="provider-address"
              placeholder={t("cabinet.addressPlaceholder")}
              aria-invalid={Boolean(errors.address)}
              {...register("address")}
            />
            {errors.address ? (
              <p className="text-destructive text-xs">{errors.address.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="provider-phone">{t("cabinet.phoneLabel")}</Label>
            <Controller
              control={control}
              name="phone_number"
              render={({ field }) => (
                <div className="flex">
                  <span className="border-input bg-muted text-muted-foreground inline-flex items-center rounded-l-md border border-r-0 px-3 text-sm font-medium select-none">
                    +998
                  </span>
                  <Input
                    id="provider-phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder={t("auth.phonePlaceholder")}
                    aria-invalid={Boolean(errors.phone_number)}
                    className="rounded-l-none"
                    value={formatLocalPhoneDisplay(field.value)}
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(parseLocalPhoneInput(event.target.value))}
                  />
                </div>
              )}
            />
            {errors.phone_number ? (
              <p className="text-destructive text-xs">{errors.phone_number.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="provider-description">{t("cabinet.descriptionLabel")}</Label>
            <Textarea
              id="provider-description"
              rows={3}
              placeholder={t("cabinet.descriptionPlaceholder")}
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
          </div>

          {mode === "edit" ? (
            <Controller
              control={control}
              name="is_active"
              render={({ field }) => (
                <div className="space-y-3 rounded-lg border p-3.5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <Label htmlFor="provider-is-active">{t("cabinet.isActiveLabel")}</Label>
                      <p className="text-muted-foreground text-xs">{t("cabinet.isActiveDesc")}</p>
                    </div>
                    <Switch
                      id="provider-is-active"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                  {!field.value ? (
                    <div
                      role="status"
                      className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900"
                    >
                      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span>{t("cabinet.inactiveWarning")}</span>
                    </div>
                  ) : null}
                </div>
              )}
            />
          ) : null}

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isBusy}>
              {isBusy ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>{t("common.loading")}</span>
                </>
              ) : mode === "create" ? (
                t("cabinet.profileCreateSubmit")
              ) : (
                t("cabinet.profileSaveSubmit")
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
