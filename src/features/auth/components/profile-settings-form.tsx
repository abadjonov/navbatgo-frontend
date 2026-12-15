import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, User } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
import { formatDateTime } from "@/shared/lib/date";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import type { UserRead } from "../api";
import { useUpdateCurrentUserMutation } from "../queries";
import {
  formatLocalPhoneDisplay,
  parseLocalPhoneInput,
  userUpdateSchema,
  type UserUpdateFormValues,
} from "../schemas";

function isProfileField(field: string): field is keyof UserUpdateFormValues {
  return field === "full_name" || field === "phone_number";
}

type Props = {
  user: UserRead;
};

export function ProfileSettingsForm({ user }: Props) {
  const updateMutation = useUpdateCurrentUserMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<UserUpdateFormValues>({
    resolver: zodResolver(userUpdateSchema),
    defaultValues: {
      full_name: user.full_name,
      phone_number: user.phone_number,
    },
  });

  const onSubmit = async (values: UserUpdateFormValues) => {
    setFormError(null);

    try {
      const updated = await updateMutation.mutateAsync({
        full_name: values.full_name,
        phone_number: values.phone_number,
      });
      reset({
        full_name: updated.full_name,
        phone_number: updated.phone_number,
      });
      toast.success(t("settings.profileUpdated"));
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
        return;
      }
      setFormError(t("errors.http.serverOrNetwork"));
    }
  };

  const isBusy = isSubmitting || updateMutation.isPending;
  const roleLabel = user.role === "provider" ? t("roles.provider") : t("roles.client");

  return (
    <Card>
      <CardHeader className="gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="text-primary size-5" aria-hidden="true" />
            <span>{t("settings.profileCardTitle")}</span>
          </CardTitle>
          <Badge variant="secondary">{roleLabel}</Badge>
        </div>
        <CardDescription>{t("settings.profileCardDesc")}</CardDescription>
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
              <Label htmlFor="settings-email">{t("auth.emailLabel")}</Label>
              <Input id="settings-email" type="email" value={user.email} disabled readOnly />
              <p className="text-muted-foreground text-xs">{t("settings.emailReadonlyHint")}</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="settings-role">{t("settings.roleLabel")}</Label>
              <Input id="settings-role" value={roleLabel} disabled readOnly />
              <p className="text-muted-foreground text-xs">
                {t("settings.memberSince")}: {formatDateTime(user.created_at)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="settings-full-name">{t("auth.fullNameLabel")}</Label>
              <Input
                id="settings-full-name"
                autoComplete="name"
                placeholder={t("auth.fullNamePlaceholder")}
                aria-invalid={Boolean(errors.full_name)}
                {...register("full_name")}
              />
              {errors.full_name ? (
                <p className="text-destructive text-xs">{errors.full_name.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="settings-phone">{t("auth.phoneLabel")}</Label>
              <Controller
                control={control}
                name="phone_number"
                render={({ field }) => (
                  <div className="flex items-center">
                    <span className="border-input bg-muted text-muted-foreground inline-flex h-9 items-center rounded-l-md border border-r-0 px-3 text-sm font-medium select-none">
                      +998
                    </span>
                    <Input
                      id="settings-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder={t("auth.phonePlaceholder")}
                      aria-invalid={Boolean(errors.phone_number)}
                      className="rounded-l-none"
                      value={formatLocalPhoneDisplay(field.value)}
                      onBlur={field.onBlur}
                      onChange={(event) => {
                        field.onChange(parseLocalPhoneInput(event.target.value));
                      }}
                    />
                  </div>
                )}
              />
              {errors.phone_number ? (
                <p className="text-destructive text-xs">{errors.phone_number.message}</p>
              ) : null}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" disabled={isBusy || !isDirty}>
              {isBusy ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>{t("settings.savingProfile")}</span>
                </>
              ) : (
                t("settings.saveProfile")
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
