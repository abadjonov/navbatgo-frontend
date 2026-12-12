import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, renderHook } from "@testing-library/react";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/shared/api/client";
import { appointmentQueryKeys, catalogQueryKeys } from "@/shared/api/query-keys";
import type { AppointmentRead } from "./api";
import { useCreateAppointmentMutation } from "./queries";

const CREATED_APPOINTMENT: AppointmentRead = {
  id: 58,
  status: "pending",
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
  confirmed_at: null,
  cancelled_at: null,
  cancelled_by: null,
  cancel_reason: null,
};

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useCreateAppointmentMutation", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
  });

  it("caches detail and invalidates my appointments + provider slots on success", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const adapter: AxiosAdapter = async (config) => ({
      data: CREATED_APPOINTMENT,
      status: 201,
      statusText: "Created",
      headers: {},
      config,
    });
    apiClient.defaults.adapter = adapter;

    const { result } = renderHook(() => useCreateAppointmentMutation({ providerId: 3 }), {
      wrapper: createWrapper(queryClient),
    });

    await result.current.mutateAsync({ service_id: 5, time_slot_id: 104 });

    expect(queryClient.getQueryData(appointmentQueryKeys.detail(58))).toEqual(CREATED_APPOINTMENT);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: appointmentQueryKeys.myAll() });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: catalogQueryKeys.providerSlots(3) });
  });

  it("invalidates provider slots immediately on 409 slot_not_available", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const adapter: AxiosAdapter = async (config) => {
      throw new AxiosError("Conflict", "ERR_BAD_REQUEST", config, undefined, {
        status: 409,
        statusText: "Conflict",
        headers: {},
        config,
        data: { detail: "Band", code: "slot_not_available" },
      });
    };
    apiClient.defaults.adapter = adapter;

    const { result } = renderHook(() => useCreateAppointmentMutation({ providerId: 3 }), {
      wrapper: createWrapper(queryClient),
    });

    await expect(
      result.current.mutateAsync({ service_id: 5, time_slot_id: 104 }),
    ).rejects.toMatchObject({
      status: 409,
      code: "slot_not_available",
    });

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: catalogQueryKeys.providerSlots(3) });
  });
});
