import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import type { AxiosAdapter } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { apiClient } from "@/shared/api/client";
import { useCreateTelegramLinkMutation } from "./queries";

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("telegram query hooks", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
  });

  it("useCreateTelegramLinkMutation returns generated deep-link", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const adapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("post");
      expect(config.url).toBe("/api/v1/telegram/link");

      return {
        data: { link: "https://t.me/NavbatGoBot?start=Token123" },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    const { result } = renderHook(() => useCreateTelegramLinkMutation(), {
      wrapper: createWrapper(queryClient),
    });

    const data = await result.current.mutateAsync();
    expect(data).toEqual({ link: "https://t.me/NavbatGoBot?start=Token123" });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });
});
