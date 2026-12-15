import { uz } from "@/shared/i18n/uz";

export const PHONE_REGEX = /^\+998\d{9}$/;

const UZ_PHONE_PARTS_REGEX = /^\+?998(\d{2})(\d{3})(\d{2})(\d{2})$/;

export function formatPrice(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  return `${sign}${formatted} ${uz.common.currency}`;
}

export function formatDuration(minutes: number): string {
  const safeMinutes = Math.max(0, Math.round(minutes));

  if (safeMinutes < 60) {
    return `${safeMinutes} ${uz.common.minute}`;
  }

  const hours = Math.floor(safeMinutes / 60);
  const remainingMinutes = safeMinutes % 60;

  if (remainingMinutes === 0) {
    return `${hours} ${uz.common.hour}`;
  }

  return `${hours} ${uz.common.hour} ${remainingMinutes} ${uz.common.minute}`;
}

export function formatPhone(phone: string): string {
  const compact = phone.replace(/[\s()-]/g, "");
  const match = UZ_PHONE_PARTS_REGEX.exec(compact);

  if (!match) {
    return phone.trim();
  }

  const [, operator, part1, part2, part3] = match;
  return `+998 ${operator} ${part1} ${part2} ${part3}`;
}

export function normalizePhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) {
    return "";
  }

  const withoutPrefix =
    digits.startsWith("998") && (raw.trim().startsWith("+") || digits.length > 9)
      ? digits.slice(3)
      : digits;
  const localDigits = withoutPrefix.slice(0, 9);

  return localDigits ? `+998${localDigits}` : "";
}

export function formatPhoneHref(phone: string): string {
  const normalized = normalizePhoneInput(phone);
  return normalized ? `tel:${normalized}` : `tel:${phone.replace(/\s+/g, "")}`;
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
  return normalizePhoneInput(rawInput);
}
