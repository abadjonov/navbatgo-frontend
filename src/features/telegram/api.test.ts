import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { apiClient, clearAuthTokens } from "@/shared/api/client";
import { HTTP_ERROR_MESSAGES } from "@/shared/api/errors";
import { createTelegramLink, type TelegramLinkResponse } from "./api";

function makeError(config: InternalAxiosRequestConfig, status: number, data: unknown) {
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, {
    status,
    statusText: "Error",
    headers: {},
    config,
    data,
  });
}

describe("telegram api", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    clearAuthTokens();
    window.localStorage.clear();
  });

  it("creates a one-time Telegram deep-link via POST /api/v1/telegram/link", async () => {
    const responseData: TelegramLinkResponse = {
      link: "https://t.me/NavbatGoBot?start=Xk3pQ9vT2mLw8aR1",
    };

    const adapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("post");
      expect(config.url).toBe("/api/v1/telegram/link");
      expect(config.data).toBeUndefined();

      return {
        data: responseData,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    await expect(createTelegramLink()).resolves.toEqual(responseData);
  });

  it("rejects with ApiError when unauthenticated (401)", async () => {
    apiClient.defaults.adapter = async (config) => {
      throw makeError(config, 401, {});
    };

    await expect(createTelegramLink()).rejects.toMatchObject({
      status: 401,
      message: HTTP_ERROR_MESSAGES.sessionExpired,
    });
  });
});
