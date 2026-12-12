import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { describe, expect, it } from "vitest";
import {
  ApiError,
  BUSINESS_ERROR_MESSAGES,
  HTTP_ERROR_MESSAGES,
  isApiError,
  toApiError,
  type BusinessErrorCode,
} from "@/shared/api/errors";

function makeAxiosError({
  status,
  data,
  url = "/api/v1/appointments",
  withResponse = true,
}: {
  status?: number;
  data?: unknown;
  url?: string;
  withResponse?: boolean;
}): AxiosError {
  const config: InternalAxiosRequestConfig = {
    url,
    headers: new AxiosHeaders(),
  };

  if (!withResponse || status === undefined) {
    return new AxiosError("Network Error", "ERR_NETWORK", config);
  }

  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, {
    status,
    statusText: "Error",
    headers: {},
    config,
    data,
  });
}

describe("toApiError", () => {
  it("returns existing ApiError instance unchanged", () => {
    const existing = new ApiError({ status: 400, code: "slot_in_past", message: "Test" });

    expect(isApiError(existing)).toBe(true);
    expect(toApiError(existing)).toBe(existing);
  });

  it("maps all 13 business error codes to Uzbek messages", () => {
    const codes = Object.keys(BUSINESS_ERROR_MESSAGES) as BusinessErrorCode[];
    expect(codes).toHaveLength(13);

    for (const code of codes) {
      const error = makeAxiosError({
        status: 409,
        data: { detail: "Backend xabari", code },
      });

      const parsed = toApiError(error);
      expect(parsed).toBeInstanceOf(ApiError);
      expect(parsed.status).toBe(409);
      expect(parsed.code).toBe(code);
      expect(parsed.message).toBe(BUSINESS_ERROR_MESSAGES[code]);
    }
  });

  it("falls back to backend detail for unknown business error code", () => {
    const error = makeAxiosError({
      status: 400,
      data: { detail: "Maxsus backend xabari", code: "unknown_custom_code" },
    });

    const parsed = toApiError(error);
    expect(parsed.status).toBe(400);
    expect(parsed.code).toBe("unknown_custom_code");
    expect(parsed.message).toBe("Maxsus backend xabari");
  });

  it("parses 422 HTTPValidationError detail[] into fieldErrors", () => {
    const error = makeAxiosError({
      status: 422,
      data: {
        detail: [
          {
            loc: ["body", "phone_number"],
            msg: "Value error, Telefon +998 bilan boshlanishi kerak",
            type: "value_error",
          },
          {
            loc: ["body", "phone_number"],
            msg: "Ikkinchi xato",
            type: "value_error",
          },
          {
            loc: ["body", "days", 0, "start_time"],
            msg: "Boshlanish vaqti noto'g'ri",
            type: "value_error",
          },
        ],
      },
    });

    const parsed = toApiError(error);
    expect(parsed.status).toBe(422);
    expect(parsed.message).toBe(HTTP_ERROR_MESSAGES.validation);
    expect(parsed.fieldErrors).toEqual({
      phone_number: "Telefon +998 bilan boshlanishi kerak",
      "days.0.start_time": "Boshlanish vaqti noto'g'ri",
    });
  });

  it("uses HTTP status fallback when backend detail is missing", () => {
    expect(toApiError(makeAxiosError({ status: 401, url: "/api/v1/auth/login" })).message).toBe(
      HTTP_ERROR_MESSAGES.loginFailed,
    );
    expect(toApiError(makeAxiosError({ status: 401, url: "/api/v1/auth/me" })).message).toBe(
      HTTP_ERROR_MESSAGES.sessionExpired,
    );
    expect(toApiError(makeAxiosError({ status: 403 })).message).toBe(HTTP_ERROR_MESSAGES.forbidden);
    expect(toApiError(makeAxiosError({ status: 404 })).message).toBe(HTTP_ERROR_MESSAGES.notFound);
    expect(toApiError(makeAxiosError({ status: 409, url: "/api/v1/auth/register" })).message).toBe(
      HTTP_ERROR_MESSAGES.emailConflict,
    );
  });

  it("returns generic message for 5xx, network errors, and non-axios errors", () => {
    const serverError = toApiError(
      makeAxiosError({ status: 503, data: { detail: "Internal stack trace" } }),
    );
    expect(serverError.status).toBe(503);
    expect(serverError.message).toBe(HTTP_ERROR_MESSAGES.serverOrNetwork);

    const networkError = toApiError(makeAxiosError({ withResponse: false }));
    expect(networkError.status).toBe(0);
    expect(networkError.message).toBe(HTTP_ERROR_MESSAGES.serverOrNetwork);

    const unknownError = toApiError(new Error("boom"));
    expect(unknownError.status).toBe(0);
    expect(unknownError.message).toBe(HTTP_ERROR_MESSAGES.serverOrNetwork);
  });
});
