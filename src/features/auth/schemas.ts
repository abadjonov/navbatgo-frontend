import { z } from "zod";
import { t } from "@/shared/i18n/uz";
import { PHONE_REGEX } from "@/shared/lib/format";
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

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;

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

export function formatLocalPhoneDisplay(fullPhone: string): string {
  const digits = fullPhone.replace(/\D/g, "");
  const local = digits.startsWith("998") ? digits.slice(3, 12) : digits.slice(0, 9);

  if (local.length <= 2) {
    return local;
  }
  if (local.length <= 5) {
    return `${local.slice(0, 2)} ${local.slice(2)}`;
  }
  if (local.length <= 7) {
    return `${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
  }
  return `${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
}

export function parseLocalPhoneInput(rawInput: string): string {
  const digits = rawInput.replace(/\D/g, "");
  if (!digits) {
    return "";
  }

  const local =
    digits.startsWith("998") && (rawInput.trim().startsWith("+") || digits.length > 9)
      ? digits.slice(3, 12)
      : digits.slice(0, 9);

  return local ? `+998${local}` : "";
}
