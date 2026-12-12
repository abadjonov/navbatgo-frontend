import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { apiClient } from "@/shared/api/client";
import { BUSINESS_ERROR_MESSAGES, HTTP_ERROR_MESSAGES } from "@/shared/api/errors";
import {
  cancelClientAppointment,
  getAppointmentDetail,
  getMyAppointments,
  type AppointmentPage,
  type AppointmentRead,
} from "./api";

const SAMPLE_APPOINTMENT: AppointmentRead = {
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

function makeError(config: InternalAxiosRequestConfig, status: number, data: unknown) {
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, {
    status,
    statusText: "Error",
    headers: {},
    config,
    data,
  });
}

describe("appointments api", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("fetches paginated client appointments with normalized params", async () => {
    const pageData: AppointmentPage = {
      items: [SAMPLE_APPOINTMENT],
      total: 1,
      page: 2,
      size: 100,
      pages: 2,
    };

    let capturedParams: unknown;
    const adapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("get");
      expect(config.url).toBe("/api/v1/appointments/my");
      capturedParams = config.params;

      return {
        data: pageData,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    await expect(getMyAppointments({ status: "pending", page: 2, size: 200 })).resolves.toEqual(
      pageData,
    );
    expect(capturedParams).toEqual({ status: "pending", page: 2, size: 100 });
  });

  it("fetches appointment detail and rejects with 404 ApiError", async () => {
    const okAdapter: AxiosAdapter = async (config) => {
      expect(config.url).toBe("/api/v1/appointments/58");
      return {
        data: SAMPLE_APPOINTMENT,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = okAdapter;
    await expect(getAppointmentDetail(58)).resolves.toEqual(SAMPLE_APPOINTMENT);

    const missingAdapter: AxiosAdapter = async (config) => {
      throw makeError(config, 404, {});
    };
    apiClient.defaults.adapter = missingAdapter;
    await expect(getAppointmentDetail(999)).rejects.toMatchObject({
      status: 404,
      message: HTTP_ERROR_MESSAGES.notFound,
    });
  });

  it("cancels appointment with trimmed reason or null and maps business errors", async () => {
    const sentData: unknown[] = [];

    const okAdapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("post");
      expect(config.url).toBe("/api/v1/appointments/58/cancel");
      sentData.push(config.data);

      return {
        data: {
          ...SAMPLE_APPOINTMENT,
          status: "cancelled",
          cancelled_by: "client",
          cancel_reason: "Rejalarim o'zgardi",
          cancelled_at: "2026-12-13T09:00:00+05:00",
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = okAdapter;

    const cancelled = await cancelClientAppointment(58, { reason: "  Rejalarim o'zgardi  " });
    expect(cancelled.status).toBe("cancelled");

    await cancelClientAppointment(58, { reason: "   " });
    await cancelClientAppointment(58, null);

    expect(JSON.parse(String(sentData[0]))).toEqual({ reason: "Rejalarim o'zgardi" });
    expect(sentData[1]).toBeNull();
    expect(sentData[2]).toBeNull();

    const startedAdapter: AxiosAdapter = async (config) => {
      throw makeError(config, 400, { detail: "Boshlangan", code: "appointment_started" });
    };
    apiClient.defaults.adapter = startedAdapter;

    await expect(cancelClientAppointment(58)).rejects.toMatchObject({
      status: 400,
      code: "appointment_started",
      message: BUSINESS_ERROR_MESSAGES.appointment_started,
    });
  });
});
