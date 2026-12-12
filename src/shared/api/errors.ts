import axios from "axios";
import type { components } from "@/shared/api/generated/schema";

type ErrorResponse = components["schemas"]["ErrorResponse"];
type HTTPValidationError = components["schemas"]["HTTPValidationError"];
type ValidationError = components["schemas"]["ValidationError"];

export const BUSINESS_ERROR_MESSAGES = {
  profile_required: "Avval biznes profilingizni yarating.",
  profile_exists: "Biznes profili allaqachon yaratilgan.",
  service_has_appointments: "Bu xizmatga bog'langan navbatlar bor, o'chirib bo'lmaydi.",
  slot_in_past: "O'tgan vaqtga slot yaratish yoki navbat olish mumkin emas.",
  slot_overlap: "Tanlangan vaqt mavjud slot bilan kesishmoqda.",
  slot_booked: "Band qilingan slotni o'zgartirib yoki o'chirib bo'lmaydi.",
  slot_not_found: "Tanlangan vaqt sloti yoki xizmat topilmadi.",
  slot_not_available: "Bu vaqt allaqachon band qilingan. Boshqa vaqt tanlang.",
  slot_service_mismatch: "Tanlangan xizmat bu ustaga tegishli emas.",
  service_inactive: "Bu xizmat hozircha faol emas.",
  service_too_long: "Xizmat davomiyligi tanlangan vaqt slotiga sig'maydi.",
  appointment_started: "Uchrashuv vaqti allaqachon boshlangan, amal bajarib bo'lmaydi.",
  invalid_status_transition: "Navbatning joriy holati uchun bu amal ruxsat etilmagan.",
} as const;

export type BusinessErrorCode = keyof typeof BUSINESS_ERROR_MESSAGES;

export const HTTP_ERROR_MESSAGES = {
  loginFailed: "Email yoki parol noto'g'ri.",
  sessionExpired: "Sessiya muddati tugadi. Qaytadan kiring.",
  forbidden: "Bu bo'limga kirish huquqingiz yo'q.",
  notFound: "So'ralgan ma'lumot topilmadi.",
  emailConflict: "Bu email allaqachon ro'yxatdan o'tgan.",
  validation: "Ma'lumotlarni tekshirib, qaytadan kiriting.",
  serverOrNetwork: "Server bilan bog'lanib bo'lmadi. Keyinroq urinib ko'ring.",
} as const;

export type ApiErrorInit = {
  status: number;
  message: string;
  code?: string;
  fieldErrors?: Record<string, string>;
};

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fieldErrors?: Record<string, string>;

  constructor({ status, message, code, fieldErrors }: ApiErrorInit) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBusinessErrorCode(code: string): code is BusinessErrorCode {
  return Object.prototype.hasOwnProperty.call(BUSINESS_ERROR_MESSAGES, code);
}

function isValidationError(value: unknown): value is ValidationError {
  if (!isRecord(value)) {
    return false;
  }

  return (
    Array.isArray(value.loc) &&
    value.loc.every((part) => typeof part === "string" || typeof part === "number") &&
    typeof value.msg === "string" &&
    typeof value.type === "string"
  );
}

function isHttpValidationError(
  value: unknown,
): value is HTTPValidationError & { detail: ValidationError[] } {
  if (!isRecord(value) || !Array.isArray(value.detail)) {
    return false;
  }

  return value.detail.every(isValidationError);
}

function isErrorResponse(value: unknown): value is ErrorResponse {
  return isRecord(value) && typeof value.detail === "string" && typeof value.code === "string";
}

function normalizeValidationMessage(message: string): string {
  const prefix = "Value error, ";
  const cleaned = message.startsWith(prefix) ? message.slice(prefix.length) : message;
  return cleaned.trim();
}

function extractFieldErrors(items: ValidationError[]): Record<string, string> | undefined {
  const fieldErrors: Record<string, string> = {};

  for (const item of items) {
    const pathParts = item.loc.length > 1 ? item.loc.slice(1) : item.loc;
    const fieldName = pathParts.map(String).join(".");
    if (!fieldName || fieldErrors[fieldName]) {
      continue;
    }

    const message = normalizeValidationMessage(item.msg);
    if (message) {
      fieldErrors[fieldName] = message;
    }
  }

  return Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined;
}

function getDefaultHttpMessage(status: number, url?: string): string {
  const normalizedUrl = url ?? "";

  switch (status) {
    case 401:
      return normalizedUrl.includes("/auth/login")
        ? HTTP_ERROR_MESSAGES.loginFailed
        : HTTP_ERROR_MESSAGES.sessionExpired;
    case 403:
      return HTTP_ERROR_MESSAGES.forbidden;
    case 404:
      return HTTP_ERROR_MESSAGES.notFound;
    case 409:
      return normalizedUrl.includes("/auth/register")
        ? HTTP_ERROR_MESSAGES.emailConflict
        : HTTP_ERROR_MESSAGES.serverOrNetwork;
    case 422:
      return HTTP_ERROR_MESSAGES.validation;
    default:
      return HTTP_ERROR_MESSAGES.serverOrNetwork;
  }
}

export function toApiError(error: unknown): ApiError {
  if (isApiError(error)) {
    return error;
  }

  if (!axios.isAxiosError(error)) {
    return new ApiError({
      status: 0,
      message: HTTP_ERROR_MESSAGES.serverOrNetwork,
    });
  }

  const response = error.response;
  const requestUrl = error.config?.url;

  if (!response) {
    return new ApiError({
      status: 0,
      message: HTTP_ERROR_MESSAGES.serverOrNetwork,
    });
  }

  const { status, data } = response;

  if (status >= 500) {
    return new ApiError({
      status,
      message: HTTP_ERROR_MESSAGES.serverOrNetwork,
    });
  }

  if (status === 422 && isHttpValidationError(data)) {
    return new ApiError({
      status,
      message: HTTP_ERROR_MESSAGES.validation,
      fieldErrors: extractFieldErrors(data.detail),
    });
  }

  if (isErrorResponse(data)) {
    const code = data.code.trim() || undefined;
    const mappedMessage =
      code && isBusinessErrorCode(code) ? BUSINESS_ERROR_MESSAGES[code] : undefined;
    const detailMessage = data.detail.trim() || undefined;

    return new ApiError({
      status,
      code,
      message: mappedMessage ?? detailMessage ?? getDefaultHttpMessage(status, requestUrl),
    });
  }

  if (isRecord(data) && typeof data.detail === "string") {
    const rawCode = typeof data.code === "string" ? data.code.trim() : "";
    const code = rawCode || undefined;
    const mappedMessage =
      code && isBusinessErrorCode(code) ? BUSINESS_ERROR_MESSAGES[code] : undefined;
    const detailMessage = data.detail.trim() || undefined;

    return new ApiError({
      status,
      code,
      message: mappedMessage ?? detailMessage ?? getDefaultHttpMessage(status, requestUrl),
    });
  }

  return new ApiError({
    status,
    message: getDefaultHttpMessage(status, requestUrl),
  });
}
