import { z } from "zod";
import { t } from "@/shared/i18n/uz";
import { PHONE_REGEX, formatLocalPhoneDisplay, parseLocalPhoneInput } from "@/shared/lib/format";
import type { UserRole } from "./api";

export const userRoleSchema = z.enum(["client", "provider"]);

export const loginSchema = z.object({
  email: z.string().trim().min(1, t("validation.required")).email(t("validation.emailInvalid")),
  password: z.string().min(1, t("validation.required")),
});

export const registerSchema = z.object({
  role: userRoleSchema,
  full_name: z
    .string()
    .trim()
    .min(2, t("validation.minLength", { min: 2 }))
    .max(150, t("validation.maxLength", { max: 150 })),
  email: z.string().trim().min(1, t("validation.required")).email(t("validation.emailInvalid")),
  phone_number: z.string().regex(PHONE_REGEX, t("validation.phoneInvalid")),
  password: z
    .string()
    .min(8, t("validation.minLength", { min: 8 }))
    .max(128, t("validation.maxLength", { max: 128 })),
});

export const userUpdateSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, t("validation.minLength", { min: 2 }))
    .max(150, t("validation.maxLength", { max: 150 })),
  phone_number: z.string().regex(PHONE_REGEX, t("validation.phoneInvalid")),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type UserUpdateFormValues = z.infer<typeof userUpdateSchema>;

export function getRoleHomePath(role: UserRole): string {
  return role === "provider" ? "/cabinet" : "/me/appointments";
}

export function getSafeRedirectPath(rawRedirect: string | null): string | null {
  if (!rawRedirect) {
    return null;
  }

  const trimmed = rawRedirect.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }

  if (trimmed === "/login" || trimmed === "/register" || trimmed.startsWith("/login?")) {
    return null;
  }

  return trimmed;
}

export { formatLocalPhoneDisplay, parseLocalPhoneInput };
