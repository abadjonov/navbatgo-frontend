import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CalendarCheck, Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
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
import { useAuth } from "../auth-context";
import { useLoginMutation } from "../queries";
import {
  getRoleHomePath,
  getSafeRedirectPath,
  loginSchema,
  type LoginFormValues,
} from "../schemas";

export function LoginForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setSession } = useAuth();
  const loginMutation = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const redirectParam = searchParams.get("redirect");
  const registerHref = redirectParam
    ? `/register?redirect=${encodeURIComponent(redirectParam)}`
    : "/register";

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);

    try {
      const tokens = await loginMutation.mutateAsync(values);
      const user = await setSession(tokens);
      toast.success(t("auth.loginSuccess"));
      const target = getSafeRedirectPath(redirectParam) ?? getRoleHomePath(user.role);
      navigate(target, { replace: true });
    } catch (error: unknown) {
      if (isApiError(error)) {
        if (error.fieldErrors) {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            const targetField = field === "username" ? "email" : field;
            if (targetField === "email" || targetField === "password") {
              setError(targetField, { message });
            }
          }
        }
        setFormError(error.message);
        return;
      }

      setFormError(t("errors.http.serverOrNetwork"));
    }
  };

  const isBusy = isSubmitting || loginMutation.isPending;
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
            <h1>{t("auth.loginTitle")}</h1>
          </CardTitle>
          <CardDescription>{t("auth.loginSubtitle")}</CardDescription>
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

          <div className="space-y-1.5">
            <Label htmlFor="login-email">{t("auth.emailLabel")}</Label>
            <Input
              id="login-email"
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
            <Label htmlFor="login-password">{t("auth.passwordLabel")}</Label>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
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
                <span>{t("auth.loginSubmitting")}</span>
              </>
            ) : (
              t("auth.loginSubmit")
            )}
          </Button>

          <p className="text-muted-foreground text-center text-sm">
            {t("auth.noAccount")}{" "}
            <Link
              to={registerHref}
              className="text-primary focus-visible:ring-ring rounded-sm font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
            >
              {t("auth.registerLink")}
            </Link>
          </p>
        </CardFooter>
      </form>
      </Card>
    </div>
  );
}
