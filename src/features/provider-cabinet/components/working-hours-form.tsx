import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
import { getWeekdayLabel } from "@/shared/lib/date";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Switch } from "@/shared/ui/switch";
import type { WorkingHoursRead } from "../api";
import { useUpdateWorkingHoursMutation } from "../queries";
import {
  buildDefaultWorkingHours,
  workingHoursSchema,
  type WorkingHoursFormValues,
} from "../schemas";

type Props = {
  initialDays?: WorkingHoursRead[];
};

export function WorkingHoursForm({ initialDays }: Props) {
  const updateMutation = useUpdateWorkingHoursMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<WorkingHoursFormValues>({
    resolver: zodResolver(workingHoursSchema),
    defaultValues: buildDefaultWorkingHours(initialDays),
  });

  const { fields } = useFieldArray({
    control,
    name: "days",
  });

  const onSubmit = async (values: WorkingHoursFormValues) => {
    setFormError(null);

    try {
      await updateMutation.mutateAsync({
        days: values.days.map((day) => ({
          weekday: day.weekday,
          is_day_off: day.is_day_off,
          start_time: day.is_day_off ? null : day.start_time,
          end_time: day.is_day_off ? null : day.end_time,
        })),
      });
      toast.success(t("cabinet.workingHoursSaved"));
    } catch (error: unknown) {
      if (isApiError(error)) {
        setFormError(error.message);
        return;
      }
      setFormError(t("errors.http.serverOrNetwork"));
    }
  };

  const isBusy = isSubmitting || updateMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl sm:text-2xl">
          <h1>{t("cabinet.workingHoursTitle")}</h1>
        </CardTitle>
        <CardDescription>{t("cabinet.workingHoursSubtitle")}</CardDescription>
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

          <div className="space-y-3">
            {fields.map((field, index) => {
              const weekdayLabel = getWeekdayLabel(field.weekday);
              const dayError =
                errors.days?.[index]?.start_time?.message ??
                errors.days?.[index]?.end_time?.message;

              return (
                <Controller
                  key={field.id}
                  control={control}
                  name={`days.${index}.is_day_off`}
                  render={({ field: dayOffField }) => {
                    const isDayOff = dayOffField.value;
                    return (
                      <div className="space-y-2 rounded-lg border p-3.5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center justify-between gap-4 sm:min-w-44">
                            <span className="font-medium">{weekdayLabel}</span>
                            <div className="flex items-center gap-2">
                              <Switch
                                id={`day-off-${field.weekday}`}
                                checked={isDayOff}
                                aria-label={`${weekdayLabel}: ${t("cabinet.dayOffLabel")}`}
                                onCheckedChange={(checked) => {
                                  dayOffField.onChange(checked);
                                  if (checked) {
                                    setValue(`days.${index}.start_time`, null);
                                    setValue(`days.${index}.end_time`, null);
                                    clearErrors([
                                      `days.${index}.start_time`,
                                      `days.${index}.end_time`,
                                    ]);
                                  } else {
                                    setValue(`days.${index}.start_time`, "09:00");
                                    setValue(`days.${index}.end_time`, "18:00");
                                  }
                                }}
                              />
                              <Label
                                htmlFor={`day-off-${field.weekday}`}
                                className="text-muted-foreground text-xs font-normal"
                              >
                                {t("cabinet.dayOffLabel")}
                              </Label>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 sm:w-72">
                            <Controller
                              control={control}
                              name={`days.${index}.start_time`}
                              render={({ field: startField }) => (
                                <div className="space-y-1">
                                  <Label
                                    htmlFor={`start-time-${field.weekday}`}
                                    className="text-muted-foreground text-xs"
                                  >
                                    {t("cabinet.startTimeLabel")}
                                  </Label>
                                  <Input
                                    id={`start-time-${field.weekday}`}
                                    type="time"
                                    disabled={isDayOff}
                                    aria-invalid={Boolean(errors.days?.[index]?.start_time)}
                                    value={startField.value ?? ""}
                                    onBlur={startField.onBlur}
                                    onChange={(event) =>
                                      startField.onChange(event.target.value || null)
                                    }
                                  />
                                </div>
                              )}
                            />

                            <Controller
                              control={control}
                              name={`days.${index}.end_time`}
                              render={({ field: endField }) => (
                                <div className="space-y-1">
                                  <Label
                                    htmlFor={`end-time-${field.weekday}`}
                                    className="text-muted-foreground text-xs"
                                  >
                                    {t("cabinet.endTimeLabel")}
                                  </Label>
                                  <Input
                                    id={`end-time-${field.weekday}`}
                                    type="time"
                                    disabled={isDayOff}
                                    aria-invalid={Boolean(errors.days?.[index]?.end_time)}
                                    value={endField.value ?? ""}
                                    onBlur={endField.onBlur}
                                    onChange={(event) =>
                                      endField.onChange(event.target.value || null)
                                    }
                                  />
                                </div>
                              )}
                            />
                          </div>
                        </div>

                        {dayError ? <p className="text-destructive text-xs">{dayError}</p> : null}
                      </div>
                    );
                  }}
                />
              );
            })}
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isBusy}>
              {isBusy ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>{t("common.loading")}</span>
                </>
              ) : (
                t("cabinet.workingHoursSave")
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
