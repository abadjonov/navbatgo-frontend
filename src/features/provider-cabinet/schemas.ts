import { z } from "zod";
import { t } from "@/shared/i18n/uz";
import { formatWorkingTime, isInPast, toTashkent, toTashkentIso } from "@/shared/lib/date";
import { PHONE_REGEX } from "@/shared/lib/format";
import {
  MAX_PROVIDER_CANCEL_REASON_LENGTH,
  MAX_SLOT_GENERATE_DAYS,
  MAX_SLOT_MINUTES,
  MIN_PROVIDER_CANCEL_REASON_LENGTH,
  MIN_SLOT_MINUTES,
  WEEKDAY_INDICES,
  type WorkingHoursRead,
} from "./api";

export const TIME_HHMM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
export const DATE_YYYYMMDD_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(value: string): boolean {
  if (!DATE_YYYYMMDD_REGEX.test(value)) {
    return false;
  }

  const parsed = toTashkent(value);
  return parsed.isValid() && parsed.format("YYYY-MM-DD") === value;
}

export const providerCategorySchema = z.enum(["barbershop", "repair", "tutor", "other"]);

export const providerCreateSchema = z.object({
  business_name: z
    .string()
    .trim()
    .min(2, t("validation.minLength", { min: 2 }))
    .max(150, t("validation.maxLength", { max: 150 })),
  category: providerCategorySchema,
  description: z.string().trim(),
  address: z
    .string()
    .trim()
    .min(2, t("validation.minLength", { min: 2 }))
    .max(255, t("validation.maxLength", { max: 255 })),
  phone_number: z.string().regex(PHONE_REGEX, t("validation.phoneInvalid")),
});

export const providerEditSchema = providerCreateSchema.extend({
  is_active: z.boolean(),
});

export const serviceCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, t("validation.minLength", { min: 2 }))
    .max(150, t("validation.maxLength", { max: 150 })),
  description: z.string().trim(),
  price: z
    .number({ error: t("validation.numberInvalid") })
    .int(t("validation.integerInvalid"))
    .min(0, t("validation.minValue", { min: 0 })),
  duration_minutes: z
    .number({ error: t("validation.numberInvalid") })
    .int(t("validation.integerInvalid"))
    .min(5, t("validation.minValue", { min: 5 }))
    .max(480, t("validation.maxValue", { max: 480 })),
});

export const serviceEditSchema = serviceCreateSchema.extend({
  is_active: z.boolean(),
});

export const workingHoursDaySchema = z
  .object({
    weekday: z.number().int().min(0).max(6),
    is_day_off: z.boolean(),
    start_time: z.string().nullable(),
    end_time: z.string().nullable(),
  })
  .superRefine((day, ctx) => {
    if (day.is_day_off) {
      return;
    }

    if (!day.start_time || !day.end_time) {
      ctx.addIssue({
        code: "custom",
        path: ["start_time"],
        message: t("validation.workingTimeRequired"),
      });
      return;
    }

    if (!TIME_HHMM_REGEX.test(day.start_time)) {
      ctx.addIssue({
        code: "custom",
        path: ["start_time"],
        message: t("validation.timeInvalid"),
      });
      return;
    }

    if (!TIME_HHMM_REGEX.test(day.end_time)) {
      ctx.addIssue({
        code: "custom",
        path: ["end_time"],
        message: t("validation.timeInvalid"),
      });
      return;
    }

    if (day.start_time >= day.end_time) {
      ctx.addIssue({
        code: "custom",
        path: ["end_time"],
        message: t("validation.endTimeAfterStart"),
      });
    }
  });

export const workingHoursSchema = z
  .object({
    days: z.array(workingHoursDaySchema).length(7, t("validation.sevenDaysRequired")),
  })
  .superRefine((data, ctx) => {
    const uniqueWeekdays = new Set(data.days.map((day) => day.weekday));
    if (uniqueWeekdays.size !== 7) {
      ctx.addIssue({
        code: "custom",
        path: ["days"],
        message: t("validation.sevenDaysRequired"),
      });
    }
  });

export const slotGenerateSchema = z
  .object({
    date_from: z.string().refine(isValidDateString, t("validation.dateInvalid")),
    date_to: z.string().refine(isValidDateString, t("validation.dateInvalid")),
    slot_minutes: z
      .number({ error: t("validation.numberInvalid") })
      .int(t("validation.integerInvalid"))
      .min(MIN_SLOT_MINUTES, t("validation.minValue", { min: MIN_SLOT_MINUTES }))
      .max(MAX_SLOT_MINUTES, t("validation.maxValue", { max: MAX_SLOT_MINUTES })),
  })
  .superRefine((data, ctx) => {
    if (!isValidDateString(data.date_from) || !isValidDateString(data.date_to)) {
      return;
    }

    const start = toTashkent(data.date_from).startOf("day");
    const end = toTashkent(data.date_to).startOf("day");
    const diffDays = end.diff(start, "day");

    if (diffDays < 0) {
      ctx.addIssue({
        code: "custom",
        path: ["date_to"],
        message: t("validation.dateRangeOrder"),
      });
      return;
    }

    if (diffDays + 1 > MAX_SLOT_GENERATE_DAYS) {
      ctx.addIssue({
        code: "custom",
        path: ["date_to"],
        message: t("validation.dateRangeMaxDays", { max: MAX_SLOT_GENERATE_DAYS }),
      });
    }
  });

export const manualSlotSchema = z
  .object({
    date: z.string().refine(isValidDateString, t("validation.dateInvalid")),
    start_time: z.string().regex(TIME_HHMM_REGEX, t("validation.timeInvalid")),
    end_time: z.string().regex(TIME_HHMM_REGEX, t("validation.timeInvalid")),
  })
  .superRefine((data, ctx) => {
    if (!TIME_HHMM_REGEX.test(data.start_time) || !TIME_HHMM_REGEX.test(data.end_time)) {
      return;
    }

    if (data.start_time >= data.end_time) {
      ctx.addIssue({
        code: "custom",
        path: ["end_time"],
        message: t("validation.endTimeAfterStart"),
      });
      return;
    }

    if (isValidDateString(data.date)) {
      const startIso = toTashkentIso(data.date, data.start_time);
      if (isInPast(startIso)) {
        ctx.addIssue({
          code: "custom",
          path: ["start_time"],
          message: t("validation.slotInPast"),
        });
      }
    }
  });

export const providerCancelSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(
      MIN_PROVIDER_CANCEL_REASON_LENGTH,
      t("validation.minLength", { min: MIN_PROVIDER_CANCEL_REASON_LENGTH }),
    )
    .max(
      MAX_PROVIDER_CANCEL_REASON_LENGTH,
      t("validation.maxLength", { max: MAX_PROVIDER_CANCEL_REASON_LENGTH }),
    ),
});

export type ProviderCreateFormValues = z.infer<typeof providerCreateSchema>;
export type ProviderEditFormValues = z.infer<typeof providerEditSchema>;
export type ServiceCreateFormValues = z.infer<typeof serviceCreateSchema>;
export type ServiceEditFormValues = z.infer<typeof serviceEditSchema>;
export type WorkingHoursFormValues = z.infer<typeof workingHoursSchema>;
export type SlotGenerateFormValues = z.infer<typeof slotGenerateSchema>;
export type ManualSlotFormValues = z.infer<typeof manualSlotSchema>;
export type ProviderCancelFormValues = z.infer<typeof providerCancelSchema>;

export function buildDefaultWorkingHours(existing?: WorkingHoursRead[]): WorkingHoursFormValues {
  const byWeekday = new Map<number, WorkingHoursRead>();
  for (const item of existing ?? []) {
    byWeekday.set(item.weekday, item);
  }

  return {
    days: WEEKDAY_INDICES.map((weekday) => {
      const saved = byWeekday.get(weekday);
      if (saved) {
        return {
          weekday,
          is_day_off: saved.is_day_off,
          start_time: saved.is_day_off ? null : formatWorkingTime(saved.start_time) || "09:00",
          end_time: saved.is_day_off ? null : formatWorkingTime(saved.end_time) || "18:00",
        };
      }

      const isSunday = weekday === 6;
      return {
        weekday,
        is_day_off: isSunday,
        start_time: isSunday ? null : "09:00",
        end_time: isSunday ? null : "18:00",
      };
    }),
  };
}
