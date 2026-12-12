import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { apiClient } from "@/shared/api/client";
import { BUSINESS_ERROR_MESSAGES, HTTP_ERROR_MESSAGES } from "@/shared/api/errors";
import {
  MAX_CATALOG_SEARCH_LENGTH,
  getProviderDetail,
  getProviderServices,
  getProviderSlots,
  getProviders,
  type ProviderPage,
  type ProviderRead,
  type PublicTimeSlotRead,
  type ServiceRead,
} from "./api";

const SAMPLE_PROVIDER: ProviderRead = {
  id: 3,
  user_id: 11,
  business_name: "Barber Aziz",
  category: "barbershop",
  description: "Erkaklar sartaroshxonasi",
  address: "Toshkent, Chilonzor",
  phone_number: "+998901112233",
  is_active: true,
  created_at: "2026-12-01T10:00:00+05:00",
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

describe("catalog api", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it("fetches paginated providers with normalized category, search <= 100, page and size", async () => {
    const pageData: ProviderPage = {
      items: [SAMPLE_PROVIDER],
      total: 1,
      page: 2,
      size: 100,
      pages: 1,
    };

    const longSearch = `  ${"a".repeat(130)}  `;
    let capturedParams: unknown;

    const adapter: AxiosAdapter = async (config) => {
      expect(config.method).toBe("get");
      expect(config.url).toBe("/api/v1/providers");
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

    const result = await getProviders({
      category: "barbershop",
      search: longSearch,
      page: 2,
      size: 150,
    });

    expect(result).toEqual(pageData);
    expect(capturedParams).toEqual({
      category: "barbershop",
      search: "a".repeat(MAX_CATALOG_SEARCH_LENGTH),
      page: 2,
      size: 100,
    });
  });

  it("omits empty search and applies default pagination params", async () => {
    let capturedParams: unknown;

    const adapter: AxiosAdapter = async (config) => {
      capturedParams = config.params;
      return {
        data: { items: [], total: 0, page: 1, size: 20, pages: 0 },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    await getProviders({ search: "   ", page: 0, size: -5 });
    expect(capturedParams).toEqual({ page: 1, size: 20 });
  });

  it("fetches provider detail and rejects with 404 ApiError when missing", async () => {
    const okAdapter: AxiosAdapter = async (config) => {
      expect(config.url).toBe("/api/v1/providers/3");
      return {
        data: SAMPLE_PROVIDER,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = okAdapter;
    await expect(getProviderDetail(3)).resolves.toEqual(SAMPLE_PROVIDER);

    const notFoundAdapter: AxiosAdapter = async (config) => {
      throw makeError(config, 404, {});
    };
    apiClient.defaults.adapter = notFoundAdapter;
    await expect(getProviderDetail(999)).rejects.toMatchObject({
      status: 404,
      message: HTTP_ERROR_MESSAGES.notFound,
    });
  });

  it("fetches provider active services", async () => {
    const services: ServiceRead[] = [
      {
        id: 12,
        provider_id: 3,
        name: "Soch olish",
        description: null,
        price: 80000,
        duration_minutes: 30,
        is_active: true,
        created_at: "2026-12-01T10:00:00+05:00",
      },
    ];

    const adapter: AxiosAdapter = async (config) => {
      expect(config.url).toBe("/api/v1/providers/3/services");
      return {
        data: services,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    await expect(getProviderServices(3)).resolves.toEqual(services);
  });

  it("fetches provider available slots by date and service_id and surfaces business errors", async () => {
    const slots: PublicTimeSlotRead[] = [
      {
        id: 55,
        start_at: "2026-12-15T10:00:00+05:00",
        end_at: "2026-12-15T10:30:00+05:00",
      },
    ];

    const okAdapter: AxiosAdapter = async (config) => {
      expect(config.url).toBe("/api/v1/providers/3/slots");
      expect(config.params).toEqual({ date: "2026-12-15", service_id: 12 });
      return {
        data: slots,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = okAdapter;

    await expect(getProviderSlots(3, { date: "2026-12-15", service_id: 12 })).resolves.toEqual(
      slots,
    );

    const mismatchAdapter: AxiosAdapter = async (config) => {
      throw makeError(config, 400, { detail: "Mismatch", code: "slot_service_mismatch" });
    };
    apiClient.defaults.adapter = mismatchAdapter;

    await expect(getProviderSlots(3, { service_id: 99 })).rejects.toMatchObject({
      status: 400,
      code: "slot_service_mismatch",
      message: BUSINESS_ERROR_MESSAGES.slot_service_mismatch,
    });
  });
});
