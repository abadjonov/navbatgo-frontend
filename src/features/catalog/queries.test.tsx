import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { apiClient } from "@/shared/api/client";
import { BUSINESS_ERROR_MESSAGES } from "@/shared/api/errors";
import {
  catalogKeys,
  useProviderDetailQuery,
  useProviderServicesQuery,
  useProviderSlotsQuery,
  useProvidersQuery,
} from "./queries";

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("catalog query hooks", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
  });

  it("useProvidersQuery keeps previous page data while loading next page", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    const adapter: AxiosAdapter = async (config) => {
      const page = (config.params as { page?: number } | undefined)?.page ?? 1;
      if (page === 2) {
        await new Promise((resolve) => setTimeout(resolve, 25));
      }

      return {
        data: {
          items: [
            {
              id: page,
              user_id: page,
              business_name: `Provider ${page}`,
              category: "barbershop",
              description: null,
              address: "Toshkent",
              phone_number: "+998901112233",
              is_active: true,
              created_at: "2026-12-01T10:00:00+05:00",
            },
          ],
          total: 2,
          page,
          size: 1,
          pages: 2,
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    const { result, rerender } = renderHook(({ page }) => useProvidersQuery({ page, size: 1 }), {
      initialProps: { page: 1 },
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.items[0]?.business_name).toBe("Provider 1");

    rerender({ page: 2 });

    expect(result.current.isPlaceholderData).toBe(true);
    expect(result.current.data?.items[0]?.business_name).toBe("Provider 1");

    await waitFor(() => expect(result.current.isPlaceholderData).toBe(false));
    expect(result.current.data?.items[0]?.business_name).toBe("Provider 2");
  });

  it("skips invalid providerId and does not retry 404 on detail or services queries", async () => {
    const queryClient = new QueryClient();
    let calls = 0;

    const adapter: AxiosAdapter = async (config) => {
      calls += 1;
      throw new AxiosError("Not found", "ERR_BAD_REQUEST", config, undefined, {
        status: 404,
        statusText: "Not Found",
        headers: {},
        config,
        data: {},
      });
    };
    apiClient.defaults.adapter = adapter;

    const invalidDetail = renderHook(() => useProviderDetailQuery(null), {
      wrapper: createWrapper(queryClient),
    });
    const invalidServices = renderHook(() => useProviderServicesQuery(0), {
      wrapper: createWrapper(queryClient),
    });
    expect(invalidDetail.result.current.fetchStatus).toBe("idle");
    expect(invalidServices.result.current.fetchStatus).toBe("idle");
    expect(calls).toBe(0);

    const missingDetail = renderHook(() => useProviderDetailQuery(404), {
      wrapper: createWrapper(queryClient),
    });
    await waitFor(() => expect(missingDetail.result.current.isError).toBe(true));
    expect(calls).toBe(1);
    expect(missingDetail.result.current.error?.status).toBe(404);
  });

  it("useProviderSlotsQuery caches by filter and surfaces 400 service_inactive without retry", async () => {
    const queryClient = new QueryClient();
    let calls = 0;

    const adapter: AxiosAdapter = async (config) => {
      calls += 1;
      const serviceId = (config.params as { service_id?: number } | undefined)?.service_id;

      if (serviceId === 99) {
        throw new AxiosError("Inactive", "ERR_BAD_REQUEST", config, undefined, {
          status: 400,
          statusText: "Bad Request",
          headers: {},
          config,
          data: { detail: "Nofaol", code: "service_inactive" },
        });
      }

      return {
        data: [
          {
            id: 1,
            start_at: "2026-12-15T10:00:00+05:00",
            end_at: "2026-12-15T10:30:00+05:00",
          },
        ],
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    const okHook = renderHook(
      () => useProviderSlotsQuery(3, { date: "2026-12-15", service_id: 12 }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(okHook.result.current.isSuccess).toBe(true));
    expect(
      queryClient.getQueryData(
        catalogKeys.providerSlotsByFilter(3, { date: "2026-12-15", service_id: 12 }),
      ),
    ).toHaveLength(1);

    calls = 0;
    const inactiveHook = renderHook(
      () => useProviderSlotsQuery(3, { date: "2026-12-15", service_id: 99 }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(inactiveHook.result.current.isError).toBe(true));
    expect(calls).toBe(1);
    expect(inactiveHook.result.current.error?.code).toBe("service_inactive");
    expect(inactiveHook.result.current.error?.message).toBe(
      BUSINESS_ERROR_MESSAGES.service_inactive,
    );
  });
});
