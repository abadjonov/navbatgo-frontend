import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CalendarCheck, Eye, EyeOff, Loader2, Store, User } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import type { UserRole } from "../api";
import { useAuth } from "../auth-context";
import { useLoginMutation, useRegisterMutation } from "../queries";
import {
  formatLocalPhoneDisplay,
  getRoleHomePath,
  getSafeRedirectPath,
  parseLocalPhoneInput,
  registerSchema,
  type RegisterFormValues,
} from "../schemas";

const ROLE_OPTIONS: readonly {
  value: UserRole;
  titleKey: "roles.client" | "roles.provider";
  descKey: "auth.clientRoleDesc" | "auth.providerRoleDesc";
  icon: typeof User;
}[] = [
  { value: "client", titleKey: "roles.client", descKey: "auth.clientRoleDesc", icon: User },
  { value: "provider", titleKey: "roles.provider", descKey: "auth.providerRoleDesc", icon: Store },
];

function isRegisterField(field: string): field is keyof RegisterFormValues {
  return (
    field === "role" ||
    field === "full_name" ||
    field === "email" ||
    field === "phone_number" ||
    field === "password"
  );
}

export function RegisterForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setSession } = useAuth();
  const registerMutation = useRegisterMutation();
  const loginMutation = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "client",
      full_name: "",
      email: "",
      phone_number: "",
      password: "",
    },
  });

  const redirectParam = searchParams.get("redirect");
  const loginHref = redirectParam
    ? `/login?redirect=${encodeURIComponent(redirectParam)}`
    : "/login";

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null);

    try {
      await registerMutation.mutateAsync(values);
    } catch (error: unknown) {
      if (isApiError(error)) {
        if (error.status === 409) {
          setError("email", { message: error.message });
          return;
        }
        if (error.fieldErrors) {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            if (isRegisterField(field)) {
              setError(field, { message });
            }
          }
        }
        setFormError(error.message);
        return;
      }

      setFormError(t("errors.http.serverOrNetwork"));
      return;
    }

    try {
      const tokens = await loginMutation.mutateAsync({
        email: values.email,
        password: values.password,
      });
      const user = await setSession(tokens);
      toast.success(t("auth.registerSuccess"));
      const target = getSafeRedirectPath(redirectParam) ?? getRoleHomePath(user.role);
      navigate(target, { replace: true });
    } catch {
      toast.warning(t("auth.registerAutoLoginFailed"));
      navigate(loginHref, { replace: true });
    }
  };

  const isBusy = isSubmitting || registerMutation.isPending || loginMutation.isPending;
  const brandName = t("app.name");
  const hasGoSuffix = brandName.endsWith("Go");
  const brandPrefix = hasGoSuffix ? brandName.slice(0, -2) : brandName;
  const brandSuffix = hasGoSuffix ? "Go" : "";

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl bg-gradient-to-b from-sky-50/80 to-transparent px-1 py-4 sm:py-8">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <div className="font-heading inline-flex items-center gap-2.5 text-xl font-bold tracking-tight">
          <span className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl shadow-sm">
            <CalendarCheck className="size-5" aria-hidden="true" />
          </span>
          <span>
            {brandPrefix}
            {brandSuffix ? <span className="text-primary">{brandSuffix}</span> : null}
          </span>
        </div>
        <p className="text-muted-foreground text-sm">{t("app.tagline")}</p>
      </div>

      <Card className="w-full shadow-md">
        <CardHeader>
          <CardTitle className="text-xl">
            <h1>{t("auth.registerTitle")}</h1>
          </CardTitle>
          <CardDescription>{t("auth.registerSubtitle")}</CardDescription>
        </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardContent className="space-y-4">
          {formError ? (
            <div
              role="alert"
              className="border-destructive/50 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border p-3 text-sm"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label>{t("auth.roleLabel")}</Label>
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <div
                  role="radiogroup"
                  aria-label={t("auth.roleLabel")}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                >
                  {ROLE_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = field.value === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => field.onChange(option.value)}
                        className={cn(
                          "focus-visible:ring-ring flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none",
                          isSelected
                            ? "border-primary bg-accent ring-primary ring-1"
                            : "border-border hover:bg-accent/50",
                        )}
                      >
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <Icon className="text-primary size-4" aria-hidden="true" />
                          <span>{t(option.titleKey)}</span>
                        </div>
                        <p className="text-muted-foreground text-xs">{t(option.descKey)}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="register-full-name">{t("auth.fullNameLabel")}</Label>
            <Input
              id="register-full-name"
              type="text"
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
            <Label htmlFor="register-email">{t("auth.emailLabel")}</Label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder={t("auth.emailPlaceholder")}
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email ? (
              <p className="text-destructive text-xs">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="register-phone">{t("auth.phoneLabel")}</Label>
            <Controller
              control={control}
              name="phone_number"
              render={({ field }) => (
                <div className="flex">
                  <span className="border-input bg-muted text-muted-foreground inline-flex items-center rounded-l-md border border-r-0 px-3 text-sm font-medium select-none">
                    +998
                  </span>
                  <Input
                    id="register-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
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
            <Label htmlFor="register-password">{t("auth.passwordLabel")}</Label>
            <div className="relative">
              <Input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder={t("auth.passwordPlaceholder")}
                aria-invalid={Boolean(errors.password)}
                className="pr-10"
                {...register("password")}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1 -translate-y-1/2"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </Button>
            </div>
            {errors.password ? (
              <p className="text-destructive text-xs">{errors.password.message}</p>
            ) : null}
          </div>
        </CardContent>

        <CardFooter className="mt-2 flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={isBusy}>
            {isBusy ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>{t("auth.registerSubmitting")}</span>
              </>
            ) : (
              t("auth.registerSubmit")
            )}
          </Button>

          <p className="text-muted-foreground text-center text-sm">
            {t("auth.hasAccount")}{" "}
            <Link
              to={loginHref}
              className="text-primary focus-visible:ring-ring rounded-sm font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
            >
              {t("auth.loginLink")}
            </Link>
          </p>
        </CardFooter>
      </form>
      </Card>
    </div>
  );
}
