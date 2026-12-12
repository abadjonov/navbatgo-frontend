import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/shared/api/client";
import { catalogQueryKeys } from "@/shared/api/query-keys";
import type { AppointmentRead } from "./api";
import {
  appointmentKeys,
  useAppointmentDetailQuery,
  useCancelClientAppointmentMutation,
  useMyAppointmentsQuery,
} from "./queries";

const SAMPLE_APPOINTMENT: AppointmentRead = {
  id: 58,
  status: "confirmed",
  service_name: "Soch olish",
  price: 80000,
  note: null,
  start_at: "2026-12-15T10:30:00+05:00",
  end_at: "2026-12-15T11:00:00+05:00",
  provider: {
    id: 3,
    business_name: "Barber Aziz",
    address: "Toshkent",
    phone_number: "+998901112233",
  },
  created_at: "2026-12-12T12:00:00+05:00",
  confirmed_at: "2026-12-12T13:00:00+05:00",
  cancelled_at: null,
  cancelled_by: null,
  cancel_reason: null,
};

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("appointments query hooks", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
  });

  it("useMyAppointmentsQuery keeps previous page data while loading next page", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    const adapter: AxiosAdapter = async (config) => {
      const page = (config.params as { page?: number } | undefined)?.page ?? 1;
      if (page === 2) {
        await new Promise((resolve) => setTimeout(resolve, 25));
      }

      return {
        data: {
          items: [{ ...SAMPLE_APPOINTMENT, id: page }],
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

    const { result, rerender } = renderHook(
      ({ page }) => useMyAppointmentsQuery({ page, size: 1 }),
      {
        initialProps: { page: 1 },
        wrapper: createWrapper(queryClient),
      },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.items[0]?.id).toBe(1);

    rerender({ page: 2 });
    expect(result.current.isPlaceholderData).toBe(true);
    expect(result.current.data?.items[0]?.id).toBe(1);

    await waitFor(() => expect(result.current.isPlaceholderData).toBe(false));
    expect(result.current.data?.items[0]?.id).toBe(2);
  });

  it("useAppointmentDetailQuery skips invalid id and does not retry 404", async () => {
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

    const idleHook = renderHook(() => useAppointmentDetailQuery(null), {
      wrapper: createWrapper(queryClient),
    });
    expect(idleHook.result.current.fetchStatus).toBe("idle");
    expect(calls).toBe(0);

    const missingHook = renderHook(() => useAppointmentDetailQuery(999), {
      wrapper: createWrapper(queryClient),
    });
    await waitFor(() => expect(missingHook.result.current.isError).toBe(true));
    expect(calls).toBe(1);
    expect(missingHook.result.current.error?.status).toBe(404);
  });

  it("useCancelClientAppointmentMutation updates detail and invalidates my list + provider slots", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const cancelledAppointment: AppointmentRead = {
      ...SAMPLE_APPOINTMENT,
      status: "cancelled",
      cancelled_by: "client",
      cancel_reason: "Boshqa kunga qoldirdim",
      cancelled_at: "2026-12-13T10:00:00+05:00",
    };

    const adapter: AxiosAdapter = async (config) => ({
      data: cancelledAppointment,
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    });
    apiClient.defaults.adapter = adapter;

    const { result } = renderHook(() => useCancelClientAppointmentMutation(), {
      wrapper: createWrapper(queryClient),
    });

    await result.current.mutateAsync({
      appointmentId: 58,
      reason: "Boshqa kunga qoldirdim",
    });

    expect(queryClient.getQueryData(appointmentKeys.detail(58))).toEqual(cancelledAppointment);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: appointmentKeys.myAll() });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: catalogQueryKeys.providerSlots(3) });
  });
});
