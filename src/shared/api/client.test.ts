import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  API_TIMEOUT_MS,
  REFRESH_TOKEN_STORAGE_KEY,
  apiClient,
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setAuthEventHandlers,
  setRefreshToken,
} from "@/shared/api/client";
import { ApiError, BUSINESS_ERROR_MESSAGES, HTTP_ERROR_MESSAGES } from "@/shared/api/errors";

function makeResponse<T>(
  config: InternalAxiosRequestConfig,
  status: number,
  data: T,
): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: status >= 200 && status < 300 ? "OK" : "Error",
    headers: {},
    config,
  };
}

function makeRejectError(config: InternalAxiosRequestConfig, status: number, data: unknown) {
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, {
    status,
    statusText: "Error",
    headers: {},
    config,
    data,
  });
}

function getAuthHeader(config: InternalAxiosRequestConfig): string | undefined {
  const value = AxiosHeaders.from(config.headers).get("Authorization");
  return typeof value === "string" ? value : undefined;
}

describe("apiClient", () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    window.localStorage.clear();
    clearAuthTokens();
    setAuthEventHandlers({});
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    setAuthEventHandlers({});
    clearAuthTokens();
    window.localStorage.clear();
  });

  it("uses 30s timeout for Render cold starts", () => {
    expect(apiClient.defaults.timeout).toBe(API_TIMEOUT_MS);
    expect(API_TIMEOUT_MS).toBe(30_000);
  });

  it("attaches Bearer token on regular requests and omits it on login", async () => {
    setAccessToken("initial-token");
    const seenHeaders: Record<string, string | undefined> = {};

    const adapter: AxiosAdapter = async (config) => {
      seenHeaders[config.url ?? ""] = getAuthHeader(config);
      return makeResponse(config, 200, { ok: true });
    };
    apiClient.defaults.adapter = adapter;

    await apiClient.get("/api/v1/auth/me");
    await apiClient.post(
      "/api/v1/auth/login",
      new URLSearchParams({ username: "a", password: "b" }),
    );

    expect(seenHeaders["/api/v1/auth/me"]).toBe("Bearer initial-token");
    expect(seenHeaders["/api/v1/auth/login"]).toBeUndefined();
  });

  it("queues concurrent 401 requests behind a single refresh call and retries all", async () => {
    setAccessToken("expired-token");
    setRefreshToken("valid-refresh");

    const onAccessTokenChange = vi.fn();
    const onAuthFailure = vi.fn();
    setAuthEventHandlers({ onAccessTokenChange, onAuthFailure });

    let refreshCount = 0;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/refresh") {
        refreshCount += 1;
        expect(JSON.parse(String(config.data))).toEqual({ refresh_token: "valid-refresh" });
        await new Promise((resolve) => setTimeout(resolve, 20));
        return makeResponse(config, 200, {
          access_token: "fresh-token",
          token_type: "bearer",
        });
      }

      if (getAuthHeader(config) !== "Bearer fresh-token") {
        throw makeRejectError(config, 401, { detail: "Token muddati tugagan" });
      }

      return makeResponse(config, 200, { url: config.url });
    };
    apiClient.defaults.adapter = adapter;

    const results = await Promise.all([
      apiClient.get<{ url: string }>("/api/v1/auth/me"),
      apiClient.get<{ url: string }>("/api/v1/appointments/my"),
      apiClient.get<{ url: string }>("/api/v1/provider/profile"),
    ]);

    expect(refreshCount).toBe(1);
    expect(getAccessToken()).toBe("fresh-token");
    expect(onAccessTokenChange).toHaveBeenCalledWith("fresh-token");
    expect(onAuthFailure).not.toHaveBeenCalled();
    expect(results.map((r) => r.data.url)).toEqual([
      "/api/v1/auth/me",
      "/api/v1/appointments/my",
      "/api/v1/provider/profile",
    ]);
  });

  it("clears tokens and invokes onAuthFailure once when refresh returns 401", async () => {
    setAccessToken("expired-token");
    setRefreshToken("expired-refresh");

    const onAuthFailure = vi.fn();
    setAuthEventHandlers({ onAuthFailure });

    let refreshCount = 0;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/refresh") {
        refreshCount += 1;
        await new Promise((resolve) => setTimeout(resolve, 15));
        throw makeRejectError(config, 401, {});
      }

      throw makeRejectError(config, 401, {});
    };
    apiClient.defaults.adapter = adapter;

    const settled = await Promise.allSettled([
      apiClient.get("/api/v1/auth/me"),
      apiClient.get("/api/v1/appointments/my"),
    ]);

    expect(refreshCount).toBe(1);
    expect(onAuthFailure).toHaveBeenCalledTimes(1);
    expect(getAccessToken()).toBeNull();
    expect(getRefreshToken()).toBeNull();
    expect(window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)).toBeNull();

    for (const outcome of settled) {
      expect(outcome.status).toBe("rejected");
      if (outcome.status === "rejected") {
        expect(outcome.reason).toBeInstanceOf(ApiError);
        expect(outcome.reason.status).toBe(401);
        expect(outcome.reason.message).toBe(HTTP_ERROR_MESSAGES.sessionExpired);
      }
    }
  });

  it("does not trigger refresh on /auth/login 401", async () => {
    setRefreshToken("existing-refresh");
    let refreshCalled = false;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/refresh") {
        refreshCalled = true;
      }
      throw makeRejectError(config, 401, {});
    };
    apiClient.defaults.adapter = adapter;

    await expect(
      apiClient.post("/api/v1/auth/login", new URLSearchParams({ username: "x", password: "y" })),
    ).rejects.toMatchObject({
      status: 401,
      message: HTTP_ERROR_MESSAGES.loginFailed,
    });

    expect(refreshCalled).toBe(false);
  });

  it("does not loop infinitely if retried request still returns 401", async () => {
    setAccessToken("expired-token");
    setRefreshToken("valid-refresh");

    let refreshCount = 0;
    let targetCount = 0;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/refresh") {
        refreshCount += 1;
        return makeResponse(config, 200, { access_token: "still-bad", token_type: "bearer" });
      }

      targetCount += 1;
      throw makeRejectError(config, 401, {});
    };
    apiClient.defaults.adapter = adapter;

    await expect(apiClient.get("/api/v1/auth/me")).rejects.toBeInstanceOf(ApiError);
    expect(refreshCount).toBe(1);
    expect(targetCount).toBe(2);
  });

  it("does not trigger recursive refresh when /auth/refresh itself returns 401", async () => {
    setRefreshToken("existing-refresh");
    let refreshCalls = 0;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/refresh") {
        refreshCalls += 1;
      }
      throw makeRejectError(config, 401, {});
    };
    apiClient.defaults.adapter = adapter;

    await expect(
      apiClient.post("/api/v1/auth/refresh", { refresh_token: "existing-refresh" }),
    ).rejects.toMatchObject({
      status: 401,
      message: HTTP_ERROR_MESSAGES.sessionExpired,
    });

    expect(refreshCalls).toBe(1);
  });

  it("calls onAuthFailure without hitting /auth/refresh when refresh token is missing", async () => {
    setAccessToken("expired-token");
    const onAuthFailure = vi.fn();
    setAuthEventHandlers({ onAuthFailure });

    let refreshCalled = false;
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/refresh") {
        refreshCalled = true;
      }
      throw makeRejectError(config, 401, {});
    };
    apiClient.defaults.adapter = adapter;

    await expect(apiClient.get("/api/v1/auth/me")).rejects.toMatchObject({
      status: 401,
      message: HTTP_ERROR_MESSAGES.sessionExpired,
    });

    expect(refreshCalled).toBe(false);
    expect(onAuthFailure).toHaveBeenCalledTimes(1);
    expect(getAccessToken()).toBeNull();
  });

  it("normalizes business error responses into ApiError", async () => {
    const adapter: AxiosAdapter = async (config) => {
      throw makeRejectError(config, 409, {
        detail: "Band",
        code: "slot_not_available",
      });
    };
    apiClient.defaults.adapter = adapter;

    await expect(apiClient.post("/api/v1/appointments", {})).rejects.toMatchObject({
      status: 409,
      code: "slot_not_available",
      message: BUSINESS_ERROR_MESSAGES.slot_not_available,
    });
  });
});
