import { AlertCircle, ArrowRight, CheckCircle2, Circle, Store } from "lucide-react";
import { Link } from "react-router";
import {
  useProviderOwnServicesQuery,
  useProviderProfileQuery,
  useProviderSlotsQuery,
  useProviderWorkingHoursQuery,
} from "@/features/provider-cabinet/queries";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { getTodayDateString } from "@/shared/lib/date";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

type ChecklistStep = {
  id: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  to: string;
  done: boolean;
  disabled?: boolean;
};

export function CabinetDashboardPage() {
  const profileQuery = useProviderProfileQuery();
  const hasProfile = Boolean(profileQuery.data);
  const isProfileRequired = profileQuery.error?.code === "profile_required";

  const servicesQuery = useProviderOwnServicesQuery({ enabled: hasProfile });
  const workingHoursQuery = useProviderWorkingHoursQuery({ enabled: hasProfile });
  const slotsQuery = useProviderSlotsQuery(
    { date_from: getTodayDateString() },
    { enabled: hasProfile },
  );

  if (profileQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (profileQuery.isError && !isProfileRequired) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <AlertCircle className="text-destructive size-8" aria-hidden="true" />
          <p className="text-sm">{profileQuery.error.message}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void profileQuery.refetch()}
          >
            {t("common.retry")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const hasServices = (servicesQuery.data?.length ?? 0) > 0;
  const hasWorkingHours = (workingHoursQuery.data?.length ?? 0) === 7;
  const hasSlots = (slotsQuery.data?.length ?? 0) > 0;
  const hasChecklistError =
    hasProfile && (servicesQuery.isError || workingHoursQuery.isError || slotsQuery.isError);

  const handleRetryChecklist = () => {
    if (servicesQuery.isError) {
      void servicesQuery.refetch();
    }
    if (workingHoursQuery.isError) {
      void workingHoursQuery.refetch();
    }
    if (slotsQuery.isError) {
      void slotsQuery.refetch();
    }
  };

  const steps: readonly ChecklistStep[] = [
    {
      id: "profile",
      titleKey: "cabinet.step1Title",
      descKey: "cabinet.step1Desc",
      to: "/cabinet/profile",
      done: hasProfile,
    },
    {
      id: "services",
      titleKey: "cabinet.step2Title",
      descKey: "cabinet.step2Desc",
      to: "/cabinet/services",
      done: hasServices,
      disabled: !hasProfile,
    },
    {
      id: "working-hours",
      titleKey: "cabinet.step3Title",
      descKey: "cabinet.step3Desc",
      to: "/cabinet/working-hours",
      done: hasWorkingHours,
      disabled: !hasProfile,
    },
    {
      id: "slots",
      titleKey: "cabinet.step4Title",
      descKey: "cabinet.step4Desc",
      to: "/cabinet/slots",
      done: hasSlots,
      disabled: !hasProfile,
    },
  ];

  const completedCount = steps.filter((step) => step.done).length;

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {profileQuery.data?.business_name ?? t("cabinet.dashboardTitle")}
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          {t("cabinet.dashboardSubtitle")}
        </p>
      </section>

      {isProfileRequired ? (
        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Store className="text-primary mt-0.5 size-6 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="font-semibold">{t("cabinet.onboardingBannerTitle")}</h2>
                <p className="text-muted-foreground text-sm">{t("cabinet.onboardingBannerDesc")}</p>
              </div>
            </div>
            <Button asChild className="shrink-0">
              <Link to="/cabinet/profile">{t("cabinet.startOnboarding")}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <CardTitle>{t("cabinet.checklistTitle")}</CardTitle>
            <CardDescription>
              {t("cabinet.checklistProgress", { done: completedCount, total: steps.length })}
            </CardDescription>
          </div>
          <Badge variant="secondary">
            {completedCount} / {steps.length}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-3">
          {hasChecklistError ? (
            <div
              role="alert"
              className="border-destructive/50 bg-destructive/10 text-destructive flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm"
            >
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                <span>{t("cabinet.checklistLoadError")}</span>
              </span>
              <Button type="button" variant="outline" size="sm" onClick={handleRetryChecklist}>
                {t("common.retry")}
              </Button>
            </div>
          ) : null}

          {steps.map((step) => (
            <div
              key={step.id}
              className="flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                {step.done ? (
                  <CheckCircle2
                    className="mt-0.5 size-5 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle
                    className="text-muted-foreground mt-0.5 size-5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{t(step.titleKey)}</p>
                    <Badge variant={step.done ? "secondary" : "outline"} className="text-[11px]">
                      {step.done ? t("cabinet.stepDone") : t("cabinet.stepPending")}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-xs sm:text-sm">{t(step.descKey)}</p>
                </div>
              </div>

              {step.disabled ? (
                <Button type="button" variant="outline" size="sm" disabled className="shrink-0">
                  {t("cabinet.stepOpen")}
                </Button>
              ) : (
                <Button variant="outline" size="sm" asChild className="shrink-0 gap-1.5">
                  <Link to={step.to}>
                    <span>{t("cabinet.stepOpen")}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
