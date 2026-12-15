import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { UserRead } from "@/features/auth/api";
import type {
  ProviderRead,
  ServiceRead,
  WorkingHoursRead,
  WorkingHoursUpdate,
} from "@/features/provider-cabinet/api";
import { apiClient, clearAuthTokens, setAccessToken } from "@/shared/api/client";
import { BUSINESS_ERROR_MESSAGES } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

const PROVIDER_USER: UserRead = {
  id: 2,
  email: "provider@example.com",
  full_name: "Usta Jasur",
  phone_number: "+998909876543",
  role: "provider",
  telegram_linked: false,
  created_at: "2026-12-01T10:00:00+05:00",
};

const PROFILE: ProviderRead = {
  id: 3,
  user_id: 2,
  business_name: "Barber Aziz",
  category: "barbershop",
  description: "Tajribali usta",
  address: "Toshkent, Chilonzor",
  phone_number: "+998901112233",
  is_active: true,
  created_at: "2026-12-01T10:00:00+05:00",
};

const SERVICE: ServiceRead = {
  id: 10,
  provider_id: 3,
  name: "Soch olish",
  description: null,
  price: 80000,
  duration_minutes: 30,
  is_active: true,
  created_at: "2026-12-01T10:05:00+05:00",
};

const WORKING_HOURS: WorkingHoursRead[] = [
  { id: 1, weekday: 0, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 2, weekday: 1, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 3, weekday: 2, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 4, weekday: 3, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 5, weekday: 4, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 6, weekday: 5, start_time: "10:00:00", end_time: "16:00:00", is_day_off: false },
  { id: 7, weekday: 6, start_time: null, end_time: null, is_day_off: true },
];

function renderCabinet(initialPath: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[initialPath]} />
    </AppProviders>,
  );
}

describe("Provider Cabinet I pages and onboarding", () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    window.localStorage.clear();
    clearAuthTokens();
    setAccessToken("provider-token");
  });

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
    clearAuthTokens();
    window.localStorage.clear();
  });

  it("redirects from /cabinet/services to /cabinet/profile onboarding on profile_required and creates profile", async () => {
    const user = userEvent.setup();
    let hasProfile = false;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: PROVIDER_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/profile" && config.method === "get") {
        if (!hasProfile) {
          throw new AxiosError("Profile required", "ERR_BAD_REQUEST", config, undefined, {
            status: 400,
            statusText: "Bad Request",
            headers: {},
            config,
            data: { detail: "Avval profil yarating", code: "profile_required" },
          });
        }
        return { data: PROFILE, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/profile" && config.method === "post") {
        expect(JSON.parse(String(config.data))).toEqual({
          business_name: "Barber Aziz",
          category: "barbershop",
          description: null,
          address: "Toshkent, Chilonzor",
          phone_number: "+998901112233",
        });
        hasProfile = true;
        return { data: PROFILE, status: 201, statusText: "Created", headers: {}, config };
      }
      if (
        config.url === "/api/v1/provider/services" ||
        config.url === "/api/v1/provider/working-hours" ||
        config.url === "/api/v1/provider/slots"
      ) {
        return { data: [], status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderCabinet("/cabinet/services");

    expect(await screen.findByText(t("cabinet.profileCreateTitle"))).toBeInTheDocument();

    await user.type(screen.getByLabelText(t("cabinet.businessNameLabel")), "Barber Aziz");
    await user.type(screen.getByLabelText(t("cabinet.addressLabel")), "Toshkent, Chilonzor");
    await user.type(screen.getByLabelText(t("cabinet.phoneLabel")), "901112233");
    await user.click(screen.getByRole("button", { name: t("cabinet.profileCreateSubmit") }));

    expect(await screen.findByRole("heading", { name: "Barber Aziz" })).toBeInTheDocument();
    expect(screen.getByText("1 / 4")).toBeInTheDocument();
  });

  it("manages services CRUD and offers deactivation on 409 service_has_appointments", async () => {
    const user = userEvent.setup();
    let services: ServiceRead[] = [SERVICE];
    let deactivatedPayload: unknown = null;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: PROVIDER_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/profile") {
        return { data: PROFILE, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/services" && config.method === "get") {
        return { data: services, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/services/10" && config.method === "delete") {
        throw new AxiosError("Has appointments", "ERR_BAD_REQUEST", config, undefined, {
          status: 409,
          statusText: "Conflict",
          headers: {},
          config,
          data: { detail: "Navbatlar bor", code: "service_has_appointments" },
        });
      }
      if (config.url === "/api/v1/provider/services/10" && config.method === "patch") {
        deactivatedPayload = JSON.parse(String(config.data));
        services = [{ ...SERVICE, is_active: false }];
        return { data: services[0], status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderCabinet("/cabinet/services");

    expect(await screen.findByText("Soch olish")).toBeInTheDocument();
    expect(screen.getByText(t("cabinet.serviceActiveBadge"))).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: `${t("common.delete")}: Soch olish` }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("cabinet.deleteServiceConfirm") }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      BUSINESS_ERROR_MESSAGES.service_has_appointments,
    );

    await user.click(screen.getByRole("button", { name: t("cabinet.deactivateServiceButton") }));

    await waitFor(() => expect(deactivatedPayload).toEqual({ is_active: false }));
    expect(await screen.findByText(t("cabinet.serviceInactiveBadge"))).toBeInTheDocument();
  });

  it("submits 7-day working hours with null times for day off", async () => {
    const user = userEvent.setup();
    const putBodies: WorkingHoursUpdate[] = [];

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: PROVIDER_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/profile") {
        return { data: PROFILE, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/working-hours" && config.method === "get") {
        return { data: WORKING_HOURS, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/working-hours" && config.method === "put") {
        putBodies.push(JSON.parse(String(config.data)) as WorkingHoursUpdate);
        return { data: WORKING_HOURS, status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderCabinet("/cabinet/working-hours");

    expect(await screen.findByText(t("cabinet.workingHoursTitle"))).toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: `Dushanba: ${t("cabinet.dayOffLabel")}` }));
    await user.click(screen.getByRole("button", { name: t("cabinet.workingHoursSave") }));

    await waitFor(() => expect(putBodies).toHaveLength(1));
    const saved = putBodies[0];
    expect(saved?.days).toHaveLength(7);
    expect(saved?.days[0]).toEqual({
      weekday: 0,
      is_day_off: true,
      start_time: null,
      end_time: null,
    });
    expect(saved?.days[6]).toEqual({
      weekday: 6,
      is_day_off: true,
      start_time: null,
      end_time: null,
    });
  });
});
