import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/shared/api/client";
import { appointmentQueryKeys, catalogQueryKeys } from "@/shared/api/query-keys";
import type {
  ProviderAppointmentPage,
  ProviderAppointmentRead,
  ProviderRead,
  ServiceRead,
  TimeSlotRead,
  WorkingHoursRead,
} from "./api";
import {
  providerCabinetKeys,
  useCancelProviderAppointmentMutation,
  useConfirmProviderAppointmentMutation,
  useCreateProviderProfileMutation,
  useCreateProviderServiceMutation,
  useCreateProviderSlotMutation,
  useDeleteProviderServiceMutation,
  useDeleteProviderSlotMutation,
  useGenerateProviderSlotsMutation,
  useProviderAppointmentsQuery,
  useProviderProfileQuery,
  useProviderSlotsQuery,
  useUpdateProviderProfileMutation,
  useUpdateProviderSlotMutation,
  useUpdateWorkingHoursMutation,
} from "./queries";

const SAMPLE_PROFILE: ProviderRead = {
  id: 3,
  user_id: 10,
  business_name: "Barber Aziz",
  category: "barbershop",
  description: null,
  address: "Toshkent",
  phone_number: "+998901112233",
  is_active: true,
  created_at: "2026-12-01T10:00:00+05:00",
};

const SAMPLE_SERVICE: ServiceRead = {
  id: 5,
  provider_id: 3,
  name: "Soch olish",
  description: null,
  price: 80000,
  duration_minutes: 30,
  is_active: true,
  created_at: "2026-12-01T10:05:00+05:00",
};

const SAMPLE_SLOT: TimeSlotRead = {
  id: 101,
  provider_id: 3,
  start_at: "2026-12-20T10:00:00+05:00",
  end_at: "2026-12-20T10:30:00+05:00",
  status: "available",
  created_at: "2026-12-15T11:00:00+05:00",
};

const SAMPLE_APPOINTMENT: ProviderAppointmentRead = {
  id: 58,
  status: "pending",
  service_name: "Soch olish",
  price: 80000,
  note: null,
  start_at: "2026-12-20T10:00:00+05:00",
  end_at: "2026-12-20T10:30:00+05:00",
  provider: {
    id: 3,
    business_name: "Barber Aziz",
    address: "Toshkent",
    phone_number: "+998901112233",
  },
  client: {
    id: 7,
    full_name: "Aziz Karimov",
    phone_number: "+998901234567",
    email: "aziz@example.com",
  },
  created_at: "2026-12-15T12:00:00+05:00",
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

describe("provider-cabinet query hooks", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
  });

  it("does not retry 400 profile_required on useProviderProfileQuery", async () => {
    const queryClient = new QueryClient();
    let calls = 0;

    const adapter: AxiosAdapter = async (config) => {
      calls += 1;
      throw new AxiosError("Profile required", "ERR_BAD_REQUEST", config, undefined, {
        status: 400,
        statusText: "Bad Request",
        headers: {},
        config,
        data: { detail: "Profil yarating", code: "profile_required" },
      });
    };
    apiClient.defaults.adapter = adapter;

    const { result } = renderHook(() => useProviderProfileQuery(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(calls).toBe(1);
    expect(result.current.error?.code).toBe("profile_required");
  });

  it("updates profile cache and invalidates catalog on create/update profile, and refetches on profile_exists", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    apiClient.defaults.adapter = async (config) => ({
      data: SAMPLE_PROFILE,
      status: 201,
      statusText: "Created",
      headers: {},
      config,
    });

    const createHook = renderHook(() => useCreateProviderProfileMutation(), {
      wrapper: createWrapper(queryClient),
    });

    await createHook.result.current.mutateAsync({
      business_name: "Barber Aziz",
      category: "barbershop",
      address: "Toshkent",
      phone_number: "+998901112233",
    });

    expect(queryClient.getQueryData(providerCabinetKeys.profile())).toEqual(SAMPLE_PROFILE);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: catalogQueryKeys.providers() });

    apiClient.defaults.adapter = async (config) => ({
      data: { ...SAMPLE_PROFILE, is_active: false },
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    });

    const updateHook = renderHook(() => useUpdateProviderProfileMutation(), {
      wrapper: createWrapper(queryClient),
    });
    await updateHook.result.current.mutateAsync({ is_active: false });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: catalogQueryKeys.providerDetail(3) });

    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError("Exists", "ERR_BAD_REQUEST", config, undefined, {
        status: 409,
        statusText: "Conflict",
        headers: {},
        config,
        data: { detail: "Mavjud", code: "profile_exists" },
      });
    };

    await expect(
      createHook.result.current.mutateAsync({
        business_name: "Barber Aziz",
        category: "barbershop",
        address: "Toshkent",
        phone_number: "+998901112233",
      }),
    ).rejects.toMatchObject({ status: 409, code: "profile_exists" });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.profile() });
  });

  it("invalidates provider and public services caches on create/delete service and updates working hours cache", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    queryClient.setQueryData(providerCabinetKeys.profile(), SAMPLE_PROFILE);
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    apiClient.defaults.adapter = async (config) => {
      if (config.url === "/api/v1/provider/services" && config.method === "post") {
        return { data: SAMPLE_SERVICE, status: 201, statusText: "Created", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/services/5" && config.method === "delete") {
        return { data: undefined, status: 204, statusText: "No Content", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/working-hours" && config.method === "put") {
        const hours: WorkingHoursRead[] = [
          { id: 1, weekday: 0, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
        ];
        return { data: hours, status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };

    const createServiceHook = renderHook(() => useCreateProviderServiceMutation(), {
      wrapper: createWrapper(queryClient),
    });
    await createServiceHook.result.current.mutateAsync({
      name: "Soch olish",
      price: 80000,
      duration_minutes: 30,
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.services() });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: catalogQueryKeys.providerServices(3),
    });

    const deleteServiceHook = renderHook(() => useDeleteProviderServiceMutation(), {
      wrapper: createWrapper(queryClient),
    });
    await deleteServiceHook.result.current.mutateAsync(5);
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: catalogQueryKeys.providerServices(3),
    });

    const workingHoursHook = renderHook(() => useUpdateWorkingHoursMutation(), {
      wrapper: createWrapper(queryClient),
    });
    await workingHoursHook.result.current.mutateAsync({
      days: [{ weekday: 0, is_day_off: false, start_time: "09:00", end_time: "18:00" }],
    });
    expect(queryClient.getQueryData(providerCabinetKeys.workingHours())).toHaveLength(1);
  });

  it("queries provider slots, invalidates slot caches on mutations, and refetches on slot_booked", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    queryClient.setQueryData(providerCabinetKeys.profile(), SAMPLE_PROFILE);
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    apiClient.defaults.adapter = async (config) => {
      if (config.url === "/api/v1/provider/slots" && config.method === "get") {
        return { data: [SAMPLE_SLOT], status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/slots" && config.method === "post") {
        return { data: SAMPLE_SLOT, status: 201, statusText: "Created", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/slots/generate" && config.method === "post") {
        return {
          data: { created: 10, skipped: 2 },
          status: 201,
          statusText: "Created",
          headers: {},
          config,
        };
      }
      if (config.url === "/api/v1/provider/slots/101" && config.method === "patch") {
        return {
          data: { ...SAMPLE_SLOT, status: "blocked" },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      if (config.url === "/api/v1/provider/slots/101" && config.method === "delete") {
        return { data: undefined, status: 204, statusText: "No Content", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };

    const slotsQuery = renderHook(
      () => useProviderSlotsQuery({ date_from: "2026-12-20", status: "available" }),
      { wrapper: createWrapper(queryClient) },
    );
    await waitFor(() => expect(slotsQuery.result.current.isSuccess).toBe(true));
    expect(slotsQuery.result.current.data).toEqual([SAMPLE_SLOT]);

    const createSlotHook = renderHook(() => useCreateProviderSlotMutation(), {
      wrapper: createWrapper(queryClient),
    });
    await createSlotHook.result.current.mutateAsync({
      start_at: "2026-12-20T10:00:00+05:00",
      end_at: "2026-12-20T10:30:00+05:00",
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.slots() });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: catalogQueryKeys.providerSlots(3),
    });

    const generateHook = renderHook(() => useGenerateProviderSlotsMutation(), {
      wrapper: createWrapper(queryClient),
    });
    await expect(
      generateHook.result.current.mutateAsync({
        date_from: "2026-12-20",
        date_to: "2026-12-26",
        slot_minutes: 30,
      }),
    ).resolves.toEqual({ created: 10, skipped: 2 });

    const updateHook = renderHook(() => useUpdateProviderSlotMutation(), {
      wrapper: createWrapper(queryClient),
    });
    await updateHook.result.current.mutateAsync({
      slotId: 101,
      payload: { status: "blocked" },
    });

    const deleteHook = renderHook(() => useDeleteProviderSlotMutation(), {
      wrapper: createWrapper(queryClient),
    });
    await deleteHook.result.current.mutateAsync(101);

    invalidateSpy.mockClear();
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError("Booked", "ERR_BAD_REQUEST", config, undefined, {
        status: 409,
        statusText: "Conflict",
        headers: {},
        config,
        data: { detail: "Band slot", code: "slot_booked" },
      });
    };

    await expect(
      updateHook.result.current.mutateAsync({ slotId: 101, payload: { status: "blocked" } }),
    ).rejects.toMatchObject({ status: 409, code: "slot_booked" });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.slots() });

    invalidateSpy.mockClear();
    await expect(deleteHook.result.current.mutateAsync(101)).rejects.toMatchObject({
      status: 409,
      code: "slot_booked",
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.slots() });
  });

  it("queries provider appointments and invalidates appointments + slots on confirm/cancel and transition errors", async () => {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const pageResponse: ProviderAppointmentPage = {
      items: [SAMPLE_APPOINTMENT],
      total: 1,
      page: 1,
      size: 20,
      pages: 1,
    };

    apiClient.defaults.adapter = async (config) => {
      if (config.url === "/api/v1/provider/appointments" && config.method === "get") {
        return { data: pageResponse, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/appointments/58/confirm" && config.method === "post") {
        return {
          data: { ...SAMPLE_APPOINTMENT, status: "confirmed" },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      if (config.url === "/api/v1/provider/appointments/58/cancel" && config.method === "post") {
        return {
          data: {
            ...SAMPLE_APPOINTMENT,
            status: "cancelled",
            cancelled_by: "provider",
            cancel_reason: "Boshqa vaqtga ko'chirildi",
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };

    const listHook = renderHook(
      () => useProviderAppointmentsQuery({ status: "pending", page: 1 }),
      {
        wrapper: createWrapper(queryClient),
      },
    );
    await waitFor(() => expect(listHook.result.current.isSuccess).toBe(true));
    expect(listHook.result.current.data?.items).toHaveLength(1);

    const confirmHook = renderHook(() => useConfirmProviderAppointmentMutation(), {
      wrapper: createWrapper(queryClient),
    });
    await confirmHook.result.current.mutateAsync(58);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.appointments() });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: appointmentQueryKeys.myAll() });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: appointmentQueryKeys.detail(58) });

    invalidateSpy.mockClear();
    const cancelHook = renderHook(() => useCancelProviderAppointmentMutation(), {
      wrapper: createWrapper(queryClient),
    });
    await cancelHook.result.current.mutateAsync({
      appointmentId: 58,
      payload: { reason: "Boshqa vaqtga ko'chirildi" },
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.appointments() });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.slots() });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: catalogQueryKeys.providerSlots(3) });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: appointmentQueryKeys.myAll() });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: appointmentQueryKeys.detail(58) });

    invalidateSpy.mockClear();
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError("Started", "ERR_BAD_REQUEST", config, undefined, {
        status: 400,
        statusText: "Bad Request",
        headers: {},
        config,
        data: { detail: "Boshlangan", code: "appointment_started" },
      });
    };

    await expect(confirmHook.result.current.mutateAsync(58)).rejects.toMatchObject({
      status: 400,
      code: "appointment_started",
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.appointments() });

    invalidateSpy.mockClear();
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError("Invalid transition", "ERR_BAD_REQUEST", config, undefined, {
        status: 409,
        statusText: "Conflict",
        headers: {},
        config,
        data: { detail: "Holat mos emas", code: "invalid_status_transition" },
      });
    };

    await expect(
      cancelHook.result.current.mutateAsync({
        appointmentId: 58,
        payload: { reason: "Boshqa vaqtga ko'chirildi" },
      }),
    ).rejects.toMatchObject({ status: 409, code: "invalid_status_transition" });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.appointments() });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: providerCabinetKeys.slots() });
  });
});
