import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { ProviderRead, PublicTimeSlotRead, ServiceRead } from "@/features/catalog/api";
import { apiClient } from "@/shared/api/client";
import { BUSINESS_ERROR_MESSAGES } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";

const PROVIDER: ProviderRead = {
  id: 5,
  user_id: 20,
  business_name: "Barber Aziz",
  category: "barbershop",
  description: "10 yillik tajribaga ega sartaroshxona",
  address: "Toshkent, Chilonzor 9-kvartal",
  phone_number: "+998901112233",
  is_active: true,
  created_at: "2026-12-01T10:00:00+05:00",
};

const SERVICES: ServiceRead[] = [
  {
    id: 101,
    provider_id: 5,
    name: "Soch olish",
    description: "Klassik turmak",
    price: 80000,
    duration_minutes: 30,
    is_active: true,
    created_at: "2026-12-01T10:00:00+05:00",
  },
  {
    id: 102,
    provider_id: 5,
    name: "Soch va soqol",
    description: "Kompleks xizmat",
    price: 120000,
    duration_minutes: 60,
    is_active: true,
    created_at: "2026-12-01T10:00:00+05:00",
  },
];

const SLOTS_FOR_101: PublicTimeSlotRead[] = [
  { id: 1, start_at: "2026-12-15T10:00:00+05:00", end_at: "2026-12-15T10:30:00+05:00" },
  { id: 2, start_at: "2026-12-15T10:30:00+05:00", end_at: "2026-12-15T11:00:00+05:00" },
];

const SLOTS_FOR_102: PublicTimeSlotRead[] = [
  { id: 3, start_at: "2026-12-15T14:00:00+05:00", end_at: "2026-12-15T15:00:00+05:00" },
];

function renderDetail(initialPath: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[initialPath]} />
    </AppProviders>,
  );
}

describe("ProviderDetailPage (/providers/:providerId)", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
  });

  it("renders profile, active services, and filters slots by selected service_id and date", async () => {
    const user = userEvent.setup();
    const slotRequests: Array<Record<string, unknown>> = [];

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/providers/5") {
        return { data: PROVIDER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5/services") {
        return { data: SERVICES, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5/slots") {
        const params = (config.params as Record<string, unknown> | undefined) ?? {};
        slotRequests.push(params);
        const data = params.service_id === 102 ? SLOTS_FOR_102 : SLOTS_FOR_101;
        return { data, status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderDetail("/providers/5?date=2026-12-15");

    expect(await screen.findByRole("heading", { name: "Barber Aziz" })).toBeInTheDocument();
    expect(screen.getByText("Toshkent, Chilonzor 9-kvartal")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /\+998 90 111 22 33/ })).toHaveAttribute(
      "href",
      "tel:+998901112233",
    );

    expect(await screen.findByText("80 000 so'm")).toBeInTheDocument();
    expect(screen.getByText("30 daqiqa")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "10:00–10:30" })).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: /Soch va soqol/ }));

    expect(await screen.findByRole("button", { name: "14:00–15:00" })).toBeInTheDocument();
    expect(slotRequests).toContainEqual({ date: "2026-12-15", service_id: 102 });

    await user.click(screen.getByRole("button", { name: "14:00–15:00" }));
    expect(screen.getByText(/Soch va soqol — 15-dekabr, 14:00–15:00/)).toBeInTheDocument();
  });

  it("renders 404 NotFoundPage when provider is missing or id is invalid", async () => {
    const adapter: AxiosAdapter = async (config) => {
      throw new AxiosError("Not found", "ERR_BAD_REQUEST", config, undefined, {
        status: 404,
        statusText: "Not Found",
        headers: {},
        config,
        data: {},
      });
    };
    apiClient.defaults.adapter = adapter;

    renderDetail("/providers/999");

    expect(await screen.findByRole("heading", { name: t("notFound.title") })).toBeInTheDocument();
  });

  it("displays service_inactive message and refetches services", async () => {
    let servicesCalls = 0;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/providers/5") {
        return { data: PROVIDER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5/services") {
        servicesCalls += 1;
        return { data: SERVICES, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5/slots") {
        throw new AxiosError("Inactive", "ERR_BAD_REQUEST", config, undefined, {
          status: 400,
          statusText: "Bad Request",
          headers: {},
          config,
          data: { detail: "Xizmat nofaol", code: "service_inactive" },
        });
      }
      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderDetail("/providers/5?date=2026-12-15&service=101");

    expect(await screen.findByText(BUSINESS_ERROR_MESSAGES.service_inactive)).toBeInTheDocument();
    await waitFor(() => expect(servicesCalls).toBeGreaterThanOrEqual(2));
  });
});
