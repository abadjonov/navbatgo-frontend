import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { UserRead } from "@/features/auth/api";
import type { AppointmentRead } from "@/features/booking/api";
import type { ProviderRead, PublicTimeSlotRead, ServiceRead } from "@/features/catalog/api";
import { apiClient, clearAuthTokens, setAccessToken } from "@/shared/api/client";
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
  { id: 1, start_at: "2026-12-20T10:00:00+05:00", end_at: "2026-12-20T10:30:00+05:00" },
  { id: 2, start_at: "2026-12-20T10:30:00+05:00", end_at: "2026-12-20T11:00:00+05:00" },
];

const SLOTS_FOR_102: PublicTimeSlotRead[] = [
  { id: 3, start_at: "2026-12-20T14:00:00+05:00", end_at: "2026-12-20T15:00:00+05:00" },
];

const CLIENT_USER: UserRead = {
  id: 7,
  email: "client@example.com",
  full_name: "Aziz Mijoz",
  phone_number: "+998901234567",
  role: "client",
  telegram_linked: false,
  created_at: "2026-12-01T10:00:00+05:00",
};

const PROVIDER_USER: UserRead = {
  ...CLIENT_USER,
  id: 8,
  email: "provider@example.com",
  role: "provider",
};

const CREATED_APPOINTMENT: AppointmentRead = {
  id: 58,
  status: "pending",
  service_name: "Soch va soqol",
  price: 120000,
  note: "Iltimos vaqtida bo'lsin",
  start_at: "2026-12-20T14:00:00+05:00",
  end_at: "2026-12-20T15:00:00+05:00",
  provider: {
    id: 5,
    business_name: "Barber Aziz",
    address: "Toshkent, Chilonzor 9-kvartal",
    phone_number: "+998901112233",
  },
  created_at: "2026-12-12T12:00:00+05:00",
  confirmed_at: null,
  cancelled_at: null,
  cancelled_by: null,
  cancel_reason: null,
};

function renderDetail(initialPath: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[initialPath]} />
    </AppProviders>,
  );
}

describe("ProviderDetailPage (/providers/:providerId)", () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    window.localStorage.clear();
    clearAuthTokens();
  });

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
    clearAuthTokens();
    window.localStorage.clear();
  });

  it("redirects guest to /login when clicking a slot after filtering by service_id", async () => {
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

    renderDetail("/providers/5?date=2026-12-20");

    expect(await screen.findByRole("heading", { name: "Barber Aziz" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /\+998 90 111 22 33/ })).toHaveAttribute(
      "href",
      "tel:+998901112233",
    );

    expect(await screen.findByText("80 000 so'm")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /Soch va soqol/ }));
    expect(await screen.findByRole("button", { name: "14:00–15:00" })).toBeInTheDocument();
    expect(slotRequests).toContainEqual({ date: "2026-12-20", service_id: 102 });

    await user.click(screen.getByRole("button", { name: "14:00–15:00" }));
    expect(await screen.findByText(t("auth.loginTitle"))).toBeInTheDocument();
  });

  it("blocks booking for provider role and shows restriction notice", async () => {
    const user = userEvent.setup();
    setAccessToken("prov-token");

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: PROVIDER_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5") {
        return { data: PROVIDER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5/services") {
        return { data: SERVICES, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5/slots") {
        return { data: SLOTS_FOR_101, status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderDetail("/providers/5?date=2026-12-20");

    expect(await screen.findByText(t("booking.providerCannotBook"))).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "10:00–10:30" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("allows client to book via dialog and redirects to appointment detail", async () => {
    const user = userEvent.setup();
    setAccessToken("client-token");

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: CLIENT_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5") {
        return { data: PROVIDER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5/services") {
        return { data: SERVICES, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5/slots") {
        return { data: SLOTS_FOR_102, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/appointments" && config.method === "post") {
        expect(JSON.parse(String(config.data))).toEqual({
          service_id: 102,
          time_slot_id: 3,
          note: "Iltimos vaqtida bo'lsin",
        });
        return {
          data: CREATED_APPOINTMENT,
          status: 201,
          statusText: "Created",
          headers: {},
          config,
        };
      }
      if (config.url === "/api/v1/appointments/58") {
        return { data: CREATED_APPOINTMENT, status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderDetail("/providers/5?date=2026-12-20&service=102");

    await user.click(await screen.findByRole("button", { name: "14:00–15:00" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    await user.type(screen.getByLabelText(t("booking.noteLabel")), "Iltimos vaqtida bo'lsin");
    await user.click(screen.getByRole("button", { name: t("booking.confirmButton") }));

    expect(await screen.findByText(t("appointments.detailTitle"))).toBeInTheDocument();
    expect(screen.getByText("Iltimos vaqtida bo'lsin")).toBeInTheDocument();
  });

  it("shows slot_not_available alert and immediately refetches available slots", async () => {
    const user = userEvent.setup();
    setAccessToken("client-token");
    let slotCalls = 0;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: CLIENT_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5") {
        return { data: PROVIDER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5/services") {
        return { data: SERVICES, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/providers/5/slots") {
        slotCalls += 1;
        return { data: SLOTS_FOR_101, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/appointments" && config.method === "post") {
        throw new AxiosError("Conflict", "ERR_BAD_REQUEST", config, undefined, {
          status: 409,
          statusText: "Conflict",
          headers: {},
          config,
          data: { detail: "Band", code: "slot_not_available" },
        });
      }
      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderDetail("/providers/5?date=2026-12-20");

    await user.click(await screen.findByRole("button", { name: "10:00–10:30" }));
    expect(slotCalls).toBe(1);

    await user.click(screen.getByRole("button", { name: t("booking.confirmButton") }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      BUSINESS_ERROR_MESSAGES.slot_not_available,
    );
    await waitFor(() => expect(slotCalls).toBe(2));
  });

  it("renders 404 NotFoundPage when provider is missing", async () => {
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

    renderDetail("/providers/5?date=2026-12-20&service=101");

    expect(await screen.findByText(BUSINESS_ERROR_MESSAGES.service_inactive)).toBeInTheDocument();
    await waitFor(() => expect(servicesCalls).toBeGreaterThanOrEqual(2));
  });
});
