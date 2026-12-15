import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { apiClient } from "@/shared/api/client";
import { BUSINESS_ERROR_MESSAGES } from "@/shared/api/errors";
import {
  cancelProviderAppointment,
  confirmProviderAppointment,
  createProviderProfile,
  createProviderService,
  createProviderSlot,
  deleteProviderService,
  deleteProviderSlot,
  generateProviderSlots,
  getProviderAppointments,
  getProviderOwnServices,
  getProviderProfile,
  getProviderSlots,
  getProviderWorkingHours,
  normalizeProviderAppointmentsParams,
  normalizeProviderSlotsParams,
  updateProviderProfile,
  updateProviderService,
  updateProviderSlot,
  updateProviderWorkingHours,
  type ProviderAppointmentPage,
  type ProviderAppointmentRead,
  type ProviderRead,
  type ServiceRead,
  type SlotGenerateResponse,
  type TimeSlotRead,
  type WorkingHoursRead,
} from "./api";

const SAMPLE_PROFILE: ProviderRead = {
  id: 3,
  user_id: 10,
  business_name: "Barber Aziz",
  category: "barbershop",
  description: "Erkaklar sartaroshxonasi",
  address: "Toshkent, Chilonzor",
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

const SAMPLE_WORKING_HOURS: WorkingHoursRead[] = [
  { id: 1, weekday: 0, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 2, weekday: 1, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 3, weekday: 2, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 4, weekday: 3, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 5, weekday: 4, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 6, weekday: 5, start_time: "10:00:00", end_time: "16:00:00", is_day_off: false },
  { id: 7, weekday: 6, start_time: null, end_time: null, is_day_off: true },
];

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
  note: "Soqolni ham to'g'rilab bersangiz",
  start_at: "2026-12-20T10:00:00+05:00",
  end_at: "2026-12-20T10:30:00+05:00",
  provider: {
    id: 3,
    business_name: "Barber Aziz",
    address: "Toshkent, Chilonzor",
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

function makeError(config: InternalAxiosRequestConfig, status: number, data: unknown) {
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, {
    status,
    statusText: "Error",
    headers: {},
    config,
    data,
  });
}

describe("provider-cabinet api", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("handles GET/POST/PATCH /api/v1/provider/profile and business errors", async () => {
    const requests: Array<{ method?: string; url?: string; body?: unknown }> = [];

    const adapter: AxiosAdapter = async (config) => {
      requests.push({
        method: config.method,
        url: config.url,
        body: config.data ? JSON.parse(String(config.data)) : undefined,
      });

      return {
        data: SAMPLE_PROFILE,
        status: config.method === "post" ? 201 : 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    await expect(getProviderProfile()).resolves.toEqual(SAMPLE_PROFILE);
    await createProviderProfile({
      business_name: "  Barber Aziz  ",
      category: "barbershop",
      description: "   ",
      address: "  Toshkent, Chilonzor ",
      phone_number: "+998901112233",
    });
    await updateProviderProfile({ is_active: false });

    expect(requests[1]?.body).toEqual({
      business_name: "Barber Aziz",
      category: "barbershop",
      description: null,
      address: "Toshkent, Chilonzor",
      phone_number: "+998901112233",
    });
    expect(requests[2]?.body).toEqual({ is_active: false });

    apiClient.defaults.adapter = async (config) => {
      throw makeError(config, 400, { detail: "Profil yo'q", code: "profile_required" });
    };
    await expect(getProviderProfile()).rejects.toMatchObject({
      status: 400,
      code: "profile_required",
      message: BUSINESS_ERROR_MESSAGES.profile_required,
    });
  });

  it("handles GET/POST/PATCH/DELETE /api/v1/provider/services and 409 service_has_appointments", async () => {
    const sentBodies: Record<string, unknown> = {};

    const adapter: AxiosAdapter = async (config) => {
      if (config.method === "get" && config.url === "/api/v1/provider/services") {
        return { data: [SAMPLE_SERVICE], status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.method === "post" && config.url === "/api/v1/provider/services") {
        sentBodies.post = JSON.parse(String(config.data));
        return { data: SAMPLE_SERVICE, status: 201, statusText: "Created", headers: {}, config };
      }
      if (config.method === "patch" && config.url === "/api/v1/provider/services/5") {
        sentBodies.patch = JSON.parse(String(config.data));
        return {
          data: { ...SAMPLE_SERVICE, is_active: false },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      if (config.method === "delete" && config.url === "/api/v1/provider/services/5") {
        return { data: undefined, status: 204, statusText: "No Content", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    await expect(getProviderOwnServices()).resolves.toEqual([SAMPLE_SERVICE]);
    await createProviderService({
      name: " Soch olish ",
      description: "",
      price: 80000,
      duration_minutes: 30,
    });
    await updateProviderService(5, { is_active: false });
    await expect(deleteProviderService(5)).resolves.toBeUndefined();

    expect(sentBodies.post).toEqual({
      name: "Soch olish",
      description: null,
      price: 80000,
      duration_minutes: 30,
    });
    expect(sentBodies.patch).toEqual({ is_active: false });

    apiClient.defaults.adapter = async (config) => {
      throw makeError(config, 409, { detail: "Navbat bor", code: "service_has_appointments" });
    };
    await expect(deleteProviderService(5)).rejects.toMatchObject({
      status: 409,
      code: "service_has_appointments",
      message: BUSINESS_ERROR_MESSAGES.service_has_appointments,
    });
  });

  it("handles GET/PUT /api/v1/provider/working-hours and normalizes 7-day payload", async () => {
    let putPayload: unknown;

    const adapter: AxiosAdapter = async (config) => {
      if (config.method === "get" && config.url === "/api/v1/provider/working-hours") {
        return {
          data: SAMPLE_WORKING_HOURS,
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      if (config.method === "put" && config.url === "/api/v1/provider/working-hours") {
        putPayload = JSON.parse(String(config.data));
        return {
          data: SAMPLE_WORKING_HOURS,
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    await expect(getProviderWorkingHours()).resolves.toEqual(SAMPLE_WORKING_HOURS);

    await updateProviderWorkingHours({
      days: SAMPLE_WORKING_HOURS.map((day) => ({
        weekday: day.weekday,
        is_day_off: day.is_day_off,
        start_time: day.is_day_off ? "09:00" : day.start_time,
        end_time: day.is_day_off ? "18:00" : day.end_time,
      })),
    });

    expect(putPayload).toEqual({
      days: [
        { weekday: 0, is_day_off: false, start_time: "09:00", end_time: "18:00" },
        { weekday: 1, is_day_off: false, start_time: "09:00", end_time: "18:00" },
        { weekday: 2, is_day_off: false, start_time: "09:00", end_time: "18:00" },
        { weekday: 3, is_day_off: false, start_time: "09:00", end_time: "18:00" },
        { weekday: 4, is_day_off: false, start_time: "09:00", end_time: "18:00" },
        { weekday: 5, is_day_off: false, start_time: "10:00", end_time: "16:00" },
        { weekday: 6, is_day_off: true, start_time: null, end_time: null },
      ],
    });
  });

  it("handles provider slots CRUD, generate, +05:00 offset, and slot errors", async () => {
    const captured: Array<{ method?: string; url?: string; params?: unknown; body?: unknown }> = [];
    const generateResult: SlotGenerateResponse = { created: 12, skipped: 3 };

    const adapter: AxiosAdapter = async (config) => {
      captured.push({
        method: config.method,
        url: config.url,
        params: config.params,
        body: config.data ? JSON.parse(String(config.data)) : undefined,
      });

      if (config.method === "get" && config.url === "/api/v1/provider/slots") {
        return { data: [SAMPLE_SLOT], status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.method === "post" && config.url === "/api/v1/provider/slots") {
        return { data: SAMPLE_SLOT, status: 201, statusText: "Created", headers: {}, config };
      }
      if (config.method === "post" && config.url === "/api/v1/provider/slots/generate") {
        return { data: generateResult, status: 201, statusText: "Created", headers: {}, config };
      }
      if (config.method === "patch" && config.url === "/api/v1/provider/slots/101") {
        return {
          data: { ...SAMPLE_SLOT, status: "blocked" },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      if (config.method === "delete" && config.url === "/api/v1/provider/slots/101") {
        return { data: undefined, status: 204, statusText: "No Content", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    expect(
      normalizeProviderSlotsParams({
        date_from: " 2026-12-20 ",
        date_to: " ",
        status: "available",
      }),
    ).toEqual({ date_from: "2026-12-20", status: "available" });

    await expect(
      getProviderSlots({ date_from: "2026-12-20", date_to: "2026-12-26", status: "available" }),
    ).resolves.toEqual([SAMPLE_SLOT]);
    await createProviderSlot({
      start_at: "2026-12-20T10:00:00",
      end_at: "2026-12-20T10:30:00+05:00",
    });
    await expect(
      generateProviderSlots({
        date_from: " 2026-12-20 ",
        date_to: "2026-12-26",
        slot_minutes: 30,
      }),
    ).resolves.toEqual(generateResult);
    await expect(updateProviderSlot(101, { status: "blocked" })).resolves.toMatchObject({
      id: 101,
      status: "blocked",
    });
    await expect(deleteProviderSlot(101)).resolves.toBeUndefined();

    expect(captured[0]?.params).toEqual({
      date_from: "2026-12-20",
      date_to: "2026-12-26",
      status: "available",
    });
    expect(captured[1]?.body).toEqual({
      start_at: "2026-12-20T10:00:00+05:00",
      end_at: "2026-12-20T10:30:00+05:00",
    });
    expect(captured[2]?.body).toEqual({
      date_from: "2026-12-20",
      date_to: "2026-12-26",
      slot_minutes: 30,
    });
    expect(captured[3]?.body).toEqual({ status: "blocked" });

    apiClient.defaults.adapter = async (config) => {
      throw makeError(config, 400, { detail: "O'tgan vaqt", code: "slot_in_past" });
    };
    await expect(
      createProviderSlot({
        start_at: "2025-01-01T10:00:00+05:00",
        end_at: "2025-01-01T10:30:00+05:00",
      }),
    ).rejects.toMatchObject({
      status: 400,
      code: "slot_in_past",
      message: BUSINESS_ERROR_MESSAGES.slot_in_past,
    });

    apiClient.defaults.adapter = async (config) => {
      throw makeError(config, 409, { detail: "Kesishish", code: "slot_overlap" });
    };
    await expect(
      createProviderSlot({
        start_at: "2026-12-20T10:00:00+05:00",
        end_at: "2026-12-20T10:30:00+05:00",
      }),
    ).rejects.toMatchObject({
      status: 409,
      code: "slot_overlap",
      message: BUSINESS_ERROR_MESSAGES.slot_overlap,
    });

    apiClient.defaults.adapter = async (config) => {
      throw makeError(config, 409, { detail: "Band slot", code: "slot_booked" });
    };
    await expect(deleteProviderSlot(101)).rejects.toMatchObject({
      status: 409,
      code: "slot_booked",
      message: BUSINESS_ERROR_MESSAGES.slot_booked,
    });
  });

  it("handles provider appointments list, confirm, cancel, and transition errors", async () => {
    const pageData: ProviderAppointmentPage = {
      items: [SAMPLE_APPOINTMENT],
      total: 1,
      page: 2,
      size: 10,
      pages: 1,
    };
    const captured: Array<{ method?: string; url?: string; params?: unknown; body?: unknown }> = [];

    const adapter: AxiosAdapter = async (config) => {
      captured.push({
        method: config.method,
        url: config.url,
        params: config.params,
        body: config.data ? JSON.parse(String(config.data)) : undefined,
      });

      if (config.method === "get" && config.url === "/api/v1/provider/appointments") {
        return { data: pageData, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.method === "post" && config.url === "/api/v1/provider/appointments/58/confirm") {
        return {
          data: {
            ...SAMPLE_APPOINTMENT,
            status: "confirmed",
            confirmed_at: "2026-12-16T09:00:00+05:00",
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      if (config.method === "post" && config.url === "/api/v1/provider/appointments/58/cancel") {
        return {
          data: {
            ...SAMPLE_APPOINTMENT,
            status: "cancelled",
            cancelled_by: "provider",
            cancel_reason: "Kasal bo'lib qoldim",
            cancelled_at: "2026-12-16T09:15:00+05:00",
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    expect(normalizeProviderAppointmentsParams({ page: 0, size: 500, date: "  " })).toEqual({
      page: 1,
      size: 100,
    });

    await expect(
      getProviderAppointments({ status: "pending", date: " 2026-12-20 ", page: 2, size: 10 }),
    ).resolves.toEqual(pageData);
    await expect(confirmProviderAppointment(58)).resolves.toMatchObject({
      id: 58,
      status: "confirmed",
    });
    await expect(
      cancelProviderAppointment(58, { reason: "  Kasal bo'lib qoldim  " }),
    ).resolves.toMatchObject({
      id: 58,
      status: "cancelled",
      cancelled_by: "provider",
    });

    expect(captured[0]?.params).toEqual({
      status: "pending",
      date: "2026-12-20",
      page: 2,
      size: 10,
    });
    expect(captured[1]?.body).toBeUndefined();
    expect(captured[2]?.body).toEqual({ reason: "Kasal bo'lib qoldim" });

    apiClient.defaults.adapter = async (config) => {
      throw makeError(config, 400, { detail: "Boshlangan", code: "appointment_started" });
    };
    await expect(confirmProviderAppointment(58)).rejects.toMatchObject({
      status: 400,
      code: "appointment_started",
      message: BUSINESS_ERROR_MESSAGES.appointment_started,
    });

    apiClient.defaults.adapter = async (config) => {
      throw makeError(config, 409, { detail: "Holat mos emas", code: "invalid_status_transition" });
    };
    await expect(
      cancelProviderAppointment(58, { reason: "Kasal bo'lib qoldim" }),
    ).rejects.toMatchObject({
      status: 409,
      code: "invalid_status_transition",
      message: BUSINESS_ERROR_MESSAGES.invalid_status_transition,
    });
  });
});
