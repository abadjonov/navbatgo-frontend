import { z } from "zod";
import { t } from "@/shared/i18n/uz";
import { MAX_CANCEL_REASON_LENGTH } from "./api";

export const clientCancelSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(MAX_CANCEL_REASON_LENGTH, t("validation.maxLength", { max: MAX_CANCEL_REASON_LENGTH })),
});

export type ClientCancelFormValues = z.infer<typeof clientCancelSchema>;
