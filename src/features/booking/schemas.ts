import { z } from "zod";
import { t } from "@/shared/i18n/uz";
import { MAX_BOOKING_NOTE_LENGTH } from "./api";

export const bookingFormSchema = z.object({
  note: z
    .string()
    .trim()
    .max(MAX_BOOKING_NOTE_LENGTH, t("validation.maxLength", { max: MAX_BOOKING_NOTE_LENGTH })),
});

export type BookingFormValues = z.infer<typeof bookingFormSchema>;
