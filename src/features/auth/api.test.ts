import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { apiClient, clearAuthTokens } from "@/shared/api/client";
import { HTTP_ERROR_MESSAGES } from "@/shared/api/errors";
import {
  getCurrentUser,
  loginUser,
  refreshAuthToken,
  registerUser,
  updateCurrentUser,
  type UserCreate,
  type UserRead,
} from "./api";

function makeError(config: InternalAxiosRequestConfig, status: number, data: unknown) {
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, {
    status,
    statusText: "Error",
    headers: {},
    config,
    data,
  });
}

describe("auth api", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    clearAuthTokens();
    window.localStorage.clear();
  });

  it("registers a new user via JSON POST /api/v1/auth/register", async () => {
    const payload: UserCreate = {
      email: "aziz@example.com",
      password: "StrongPassword123!",
      full_name: "Aziz Karimov",
      phone_number: "+998901234567",
      role: "client",
    };

    const createdUser: UserRead = {
      id: 7,
      email: payload.email,
      full_name: payload.full_name,
      phone_number: payload.phone_number,
      role: payload.role,
      telegram_linked: false,
      created_at: "2026-12-12T10:00:00+05:00",
    };

    const adapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("post");
      expect(config.url).toBe("/api/v1/auth/register");
      expect(JSON.parse(String(config.data))).toEqual(payload);

      return {
        data: createdUser,
        status: 201,
        statusText: "Created",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    await expect(registerUser(payload)).resolves.toEqual(createdUser);
  });

  it("rejects with ApiError on 409 duplicate email during register", async () => {
    const adapter: AxiosAdapter = async (config) => {
      throw makeError(config, 409, {});
    };
    apiClient.defaults.adapter = adapter;

    await expect(
      registerUser({
        email: "taken@example.com",
        password: "StrongPassword123!",
        full_name: "Aziz Karimov",
        phone_number: "+998901234567",
        role: "provider",
      }),
    ).rejects.toMatchObject({
      status: 409,
      message: HTTP_ERROR_MESSAGES.emailConflict,
    });
  });

  it("logs in via application/x-www-form-urlencoded with username=email", async () => {
    const adapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("post");
      expect(config.url).toBe("/api/v1/auth/login");

      const contentType = AxiosHeaders.from(config.headers).get("Content-Type");
      expect(String(contentType)).toContain("application/x-www-form-urlencoded");

      const bodyString =
        config.data instanceof URLSearchParams ? config.data.toString() : String(config.data);
      const parsed = new URLSearchParams(bodyString);
      expect(parsed.get("username")).toBe("aziz@example.com");
      expect(parsed.get("password")).toBe("StrongPassword123!");

      return {
        data: {
          access_token: "acc-123",
          refresh_token: "ref-456",
          token_type: "bearer",
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    await expect(
      loginUser({ email: "aziz@example.com", password: "StrongPassword123!" }),
    ).resolves.toEqual({
      access_token: "acc-123",
      refresh_token: "ref-456",
      token_type: "bearer",
    });
  });

  it("refreshes access token via JSON POST /api/v1/auth/refresh", async () => {
    const adapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("post");
      expect(config.url).toBe("/api/v1/auth/refresh");
      expect(JSON.parse(String(config.data))).toEqual({ refresh_token: "ref-456" });

      return {
        data: {
          access_token: "acc-789",
          token_type: "bearer",
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    await expect(refreshAuthToken({ refresh_token: "ref-456" })).resolves.toEqual({
      access_token: "acc-789",
      token_type: "bearer",
    });
  });

  it("fetches current user via GET /api/v1/auth/me", async () => {
    const currentUser: UserRead = {
      id: 7,
      email: "aziz@example.com",
      full_name: "Aziz Karimov",
      phone_number: "+998901234567",
      role: "client",
      telegram_linked: true,
      created_at: "2026-12-12T10:00:00+05:00",
    };

    const adapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("get");
      expect(config.url).toBe("/api/v1/auth/me");

      return {
        data: currentUser,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    await expect(getCurrentUser()).resolves.toEqual(currentUser);
  });

  it("updates current user via strict PATCH /api/v1/auth/me payload and handles 422 fieldErrors", async () => {
    const updatedUser: UserRead = {
      id: 7,
      email: "aziz@example.com",
      full_name: "Azizbek Karimov",
      phone_number: "+998901234568",
      role: "client",
      telegram_linked: false,
      created_at: "2026-12-12T10:00:00+05:00",
    };

    const adapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("patch");
      expect(config.url).toBe("/api/v1/auth/me");
      expect(JSON.parse(String(config.data))).toEqual({
        full_name: "Azizbek Karimov",
        phone_number: "+998901234568",
      });

      return {
        data: updatedUser,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    await expect(
      updateCurrentUser({
        full_name: "  Azizbek Karimov  ",
        phone_number: " +998901234568 ",
      }),
    ).resolves.toEqual(updatedUser);

    apiClient.defaults.adapter = async (config) => {
      throw makeError(config, 422, {
        detail: [
          {
            loc: ["body", "phone_number"],
            msg: "String should match pattern",
            type: "string_pattern_mismatch",
          },
        ],
      });
    };

    await expect(updateCurrentUser({ phone_number: "12345" })).rejects.toMatchObject({
      status: 422,
      fieldErrors: { phone_number: "String should match pattern" },
    });
  });
});
