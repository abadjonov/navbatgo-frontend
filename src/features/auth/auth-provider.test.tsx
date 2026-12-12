import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { AxiosError, AxiosHeaders, type AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  REFRESH_TOKEN_STORAGE_KEY,
  apiClient,
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setRefreshToken,
} from "@/shared/api/client";
import type { UserRead } from "./api";
import { useAuth } from "./auth-context";
import { AuthProvider } from "./auth-provider";
import { authKeys } from "./queries";

const SAMPLE_USER: UserRead = {
  id: 7,
  email: "aziz@example.com",
  full_name: "Aziz Karimov",
  phone_number: "+998901234567",
  role: "client",
  telegram_linked: false,
  created_at: "2026-12-12T10:00:00+05:00",
};

function createWrapper(queryClient: QueryClient, onSessionExpired?: () => void) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <AuthProvider onSessionExpired={onSessionExpired}>{children}</AuthProvider>
      </QueryClientProvider>
    );
  };
}

describe("AuthProvider and useAuth", () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    window.localStorage.clear();
    clearAuthTokens();
  });

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
    clearAuthTokens();
    window.localStorage.clear();
  });

  it("starts immediately as guest when no refresh token is stored", () => {
    const queryClient = new QueryClient();
    const adapterSpy = vi.fn<AxiosAdapter>();
    apiClient.defaults.adapter = adapterSpy;

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.isInitializing).toBe(false);
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(result.current.accessToken).toBeNull();
    expect(adapterSpy).not.toHaveBeenCalled();
  });

  it("restores session on mount via POST /auth/refresh then GET /auth/me", async () => {
    setRefreshToken("stored-refresh-token");
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/refresh") {
        expect(JSON.parse(String(config.data))).toEqual({ refresh_token: "stored-refresh-token" });
        return {
          data: { access_token: "restored-access-token", token_type: "bearer" },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (config.url === "/api/v1/auth/me") {
        expect(AxiosHeaders.from(config.headers).get("Authorization")).toBe(
          "Bearer restored-access-token",
        );
        return {
          data: SAMPLE_USER,
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.isInitializing).toBe(true);

    await waitFor(() => expect(result.current.isInitializing).toBe(false));
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.accessToken).toBe("restored-access-token");
    expect(result.current.user).toEqual(SAMPLE_USER);
    expect(getAccessToken()).toBe("restored-access-token");
    expect(getRefreshToken()).toBe("stored-refresh-token");
  });

  it("clears tokens and query cache when stored refresh token is rejected with 401", async () => {
    setRefreshToken("expired-refresh-token");
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const clearSpy = vi.spyOn(queryClient, "clear");
    const onSessionExpired = vi.fn();

    const adapter: AxiosAdapter = async (config) => {
      throw new AxiosError("Unauthorized", "ERR_BAD_REQUEST", config, undefined, {
        status: 401,
        statusText: "Unauthorized",
        headers: {},
        config,
        data: {},
      });
    };
    apiClient.defaults.adapter = adapter;

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient, onSessionExpired),
    });

    await waitFor(() => expect(result.current.isInitializing).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(result.current.accessToken).toBeNull();
    expect(window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)).toBeNull();
    expect(clearSpy).toHaveBeenCalledTimes(1);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });

  it("setSession stores tokens + loads user, and logout clears tokens + query cache", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const clearSpy = vi.spyOn(queryClient, "clear");

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return {
          data: SAMPLE_USER,
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(queryClient),
    });

    let loadedUser: UserRead | undefined;
    await act(async () => {
      loadedUser = await result.current.setSession({
        access_token: "new-access",
        refresh_token: "new-refresh",
        token_type: "bearer",
      });
    });

    expect(loadedUser).toEqual(SAMPLE_USER);
    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
    expect(result.current.user).toEqual(SAMPLE_USER);
    expect(getAccessToken()).toBe("new-access");
    expect(window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)).toBe("new-refresh");
    expect(queryClient.getQueryData(authKeys.me())).toEqual(SAMPLE_USER);

    act(() => {
      result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(result.current.accessToken).toBeNull();
    expect(getAccessToken()).toBeNull();
    expect(window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)).toBeNull();
    expect(clearSpy).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryData(authKeys.me())).toBeUndefined();
  });

  it("throws when useAuth is called outside AuthProvider", () => {
    expect(() => renderHook(() => useAuth())).toThrow(
      "useAuth must be used within an AuthProvider",
    );
  });
});
