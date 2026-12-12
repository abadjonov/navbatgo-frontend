import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { apiClient } from "@/shared/api/client";
import { BUSINESS_ERROR_MESSAGES } from "@/shared/api/errors";
import { createAppointment, type AppointmentRead } from "./api";

const SAMPLE_APPOINTMENT: AppointmentRead = {
  id: 58,
  status: "pending",
  service_name: "Soch olish",
  price: 80000,
  note: "Soqolni ham to'g'rilab bersangiz",
  start_at: "2026-12-15T10:30:00+05:00",
  end_at: "2026-12-15T11:00:00+05:00",
  provider: {
    id: 3,
    business_name: "Barber Aziz",
    address: "Toshkent, Chilonzor",
    phone_number: "+998901112233",
  },
  created_at: "2026-12-12T12:00:00+05:00",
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

describe("booking api", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("posts AppointmentCreate with trimmed note or null and no extra properties", async () => {
    const sentBodies: Array<Record<string, unknown>> = [];

    const adapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("post");
      expect(config.url).toBe("/api/v1/appointments");
      sentBodies.push(JSON.parse(String(config.data)) as Record<string, unknown>);

      return {
        data: SAMPLE_APPOINTMENT,
        status: 201,
        statusText: "Created",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    const created = await createAppointment({
      service_id: 5,
      time_slot_id: 104,
      note: "  Soqolni ham to'g'rilab bersangiz  ",
    });
    expect(created).toEqual(SAMPLE_APPOINTMENT);

    await createAppointment({
      service_id: 5,
      time_slot_id: 105,
      note: "   ",
    });

    expect(sentBodies).toEqual([
      {
        service_id: 5,
        time_slot_id: 104,
        note: "Soqolni ham to'g'rilab bersangiz",
      },
      {
        service_id: 5,
        time_slot_id: 105,
        note: null,
      },
    ]);
  });

  it("rejects with ApiError on 409 slot_not_available", async () => {
    const adapter: AxiosAdapter = async (config) => {
      throw makeError(config, 409, {
        detail: "Band qilingan",
        code: "slot_not_available",
      });
    };
    apiClient.defaults.adapter = adapter;

    await expect(createAppointment({ service_id: 5, time_slot_id: 104 })).rejects.toMatchObject({
      status: 409,
      code: "slot_not_available",
      message: BUSINESS_ERROR_MESSAGES.slot_not_available,
    });
  });
});
