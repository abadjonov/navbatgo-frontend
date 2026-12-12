import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { AppointmentRead } from "@/features/appointments/api";
import type { UserRead } from "@/features/auth/api";
import { apiClient, clearAuthTokens, setAccessToken } from "@/shared/api/client";
import { t } from "@/shared/i18n/uz";

const CLIENT_USER: UserRead = {
  id: 7,
  email: "client@example.com",
  full_name: "Aziz Mijoz",
  phone_number: "+998901234567",
  role: "client",
  telegram_linked: false,
  created_at: "2026-12-01T10:00:00+05:00",
};

const PENDING_APPOINTMENT: AppointmentRead = {
  id: 1,
  status: "pending",
  service_name: "Soch olish",
  price: 80000,
  note: null,
  start_at: "2026-12-20T10:00:00+05:00",
  end_at: "2026-12-20T10:30:00+05:00",
  provider: {
    id: 3,
    business_name: "Barber Aziz",
    address: "Toshkent, Chilonzor",
    phone_number: "+998901112233",
  },
  created_at: "2026-12-12T10:00:00+05:00",
  confirmed_at: null,
  cancelled_at: null,
  cancelled_by: null,
  cancel_reason: null,
};

const CANCELLED_APPOINTMENT: AppointmentRead = {
  ...PENDING_APPOINTMENT,
  id: 2,
  status: "cancelled",
  service_name: "Soqol olish",
  cancelled_by: "client",
  cancelled_at: "2026-12-12T11:00:00+05:00",
  cancel_reason: "Vaqtim bo'lmadi",
};

function renderPage(initialPath = "/me/appointments") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[initialPath]} />
    </AppProviders>,
  );
}

describe("MyAppointmentsPage (/me/appointments)", () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    window.localStorage.clear();
    clearAuthTokens();
    setAccessToken("client-token");
  });

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
    clearAuthTokens();
    window.localStorage.clear();
  });

  it("renders status tabs, filters by status, and paginates via URL params", async () => {
    const user = userEvent.setup();
    const seenParams: Array<Record<string, unknown>> = [];

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: CLIENT_USER, status: 200, statusText: "OK", headers: {}, config };
      }

      if (config.url === "/api/v1/appointments/my") {
        const params = (config.params as Record<string, unknown> | undefined) ?? {};
        seenParams.push(params);
        const status = params.status as string | undefined;
        const page = Number(params.page ?? 1);

        const all = [PENDING_APPOINTMENT, CANCELLED_APPOINTMENT];
        const filtered = status ? all.filter((item) => item.status === status) : all;

        return {
          data: {
            items: filtered,
            total: status ? filtered.length : 25,
            page,
            size: 20,
            pages: status ? 1 : 2,
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderPage("/me/appointments");

    expect(await screen.findByText("Soch olish")).toBeInTheDocument();
    expect(screen.getByText("Soqol olish")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("catalog.nextPage") }));
    await waitFor(() => expect(seenParams.some((p) => p.page === 2)).toBe(true));

    await user.click(screen.getByRole("tab", { name: t("statuses.appointment.cancelled") }));
    await waitFor(() =>
      expect(seenParams.some((p) => p.status === "cancelled" && p.page === 1)).toBe(true),
    );
    expect(screen.getByText("Soqol olish")).toBeInTheDocument();
    expect(screen.queryByText("Soch olish")).not.toBeInTheDocument();
  });

  it("shows empty state with CTA to catalog when user has no appointments", async () => {
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: CLIENT_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/appointments/my") {
        return {
          data: { items: [], total: 0, page: 1, size: 20, pages: 0 },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderPage("/me/appointments");

    expect(await screen.findByText(t("appointments.emptyTitle"))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("appointments.goToCatalog") })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
