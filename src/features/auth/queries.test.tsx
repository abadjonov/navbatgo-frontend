import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import type { AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  REFRESH_TOKEN_STORAGE_KEY,
  apiClient,
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
} from "@/shared/api/client";
import {
  authKeys,
  useCurrentUserQuery,
  useLoginMutation,
  useRegisterMutation,
  useUpdateCurrentUserMutation,
} from "./queries";

function createTestWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("auth query hooks", () => {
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

  it("useRegisterMutation returns created user", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const adapter: AxiosAdapter = async (config) => ({
      data: {
        id: 1,
        email: "new@example.com",
        full_name: "Dilshod Aliyev",
        phone_number: "+998901112233",
        role: "client",
        telegram_linked: false,
        created_at: "2026-12-12T10:00:00+05:00",
      },
      status: 201,
      statusText: "Created",
      headers: {},
      config,
    });
    apiClient.defaults.adapter = adapter;

    const { result } = renderHook(() => useRegisterMutation(), {
      wrapper: createTestWrapper(queryClient),
    });

    const user = await result.current.mutateAsync({
      email: "new@example.com",
      password: "Password123!",
      full_name: "Dilshod Aliyev",
      phone_number: "+998901112233",
      role: "client",
    });

    expect(user.email).toBe("new@example.com");
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it("useLoginMutation persists tokens and invalidates auth me query", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const adapter: AxiosAdapter = async (config) => ({
      data: {
        access_token: "live-access-token",
        refresh_token: "live-refresh-token",
        token_type: "bearer",
      },
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    });
    apiClient.defaults.adapter = adapter;

    const { result } = renderHook(() => useLoginMutation(), {
      wrapper: createTestWrapper(queryClient),
    });

    await result.current.mutateAsync({
      email: "aziz@example.com",
      password: "Password123!",
    });

    expect(getAccessToken()).toBe("live-access-token");
    expect(getRefreshToken()).toBe("live-refresh-token");
    expect(window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)).toBe("live-refresh-token");
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: authKeys.me() });
  });

  it("useCurrentUserQuery fetches user under ['auth', 'me'] and respects enabled flag", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    let callCount = 0;

    const adapter: AxiosAdapter = async (config) => {
      callCount += 1;
      return {
        data: {
          id: 9,
          email: "provider@example.com",
          full_name: "Usta Jasur",
          phone_number: "+998909876543",
          role: "provider",
          telegram_linked: false,
          created_at: "2026-12-12T10:00:00+05:00",
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    const disabledHook = renderHook(() => useCurrentUserQuery({ enabled: false }), {
      wrapper: createTestWrapper(queryClient),
    });
    expect(disabledHook.result.current.fetchStatus).toBe("idle");
    expect(callCount).toBe(0);

    const enabledHook = renderHook(() => useCurrentUserQuery({ enabled: true }), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => expect(enabledHook.result.current.isSuccess).toBe(true));
    expect(callCount).toBe(1);
    expect(enabledHook.result.current.data?.role).toBe("provider");
    expect(queryClient.getQueryData(authKeys.me())).toEqual(enabledHook.result.current.data);
  });

  it("useUpdateCurrentUserMutation updates ['auth', 'me'] cache on success", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const updatedUser = {
      id: 9,
      email: "provider@example.com",
      full_name: "Usta Jasurbek",
      phone_number: "+998901112233",
      role: "provider" as const,
      telegram_linked: true,
      created_at: "2026-12-12T10:00:00+05:00",
    };

    apiClient.defaults.adapter = async (config) => {
      expect(config.method).toBe("patch");
      expect(config.url).toBe("/api/v1/auth/me");
      return {
        data: updatedUser,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };

    const { result } = renderHook(() => useUpdateCurrentUserMutation(), {
      wrapper: createTestWrapper(queryClient),
    });

    await result.current.mutateAsync({
      full_name: "Usta Jasurbek",
      phone_number: "+998901112233",
    });

    expect(queryClient.getQueryData(authKeys.me())).toEqual(updatedUser);
  });
});
