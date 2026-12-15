import { QueryClient } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { UserRead } from "@/features/auth/api";
import type {
  ProviderAppointmentPage,
  ProviderAppointmentRead,
  ProviderCancelRequest,
  ProviderRead,
} from "@/features/provider-cabinet/api";
import { apiClient, clearAuthTokens, setAccessToken } from "@/shared/api/client";
import { BUSINESS_ERROR_MESSAGES } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";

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
  description: null,
  address: "Toshkent, Chilonzor",
  phone_number: "+998901112233",
  is_active: true,
  created_at: "2026-12-01T10:00:00+05:00",
};

const PENDING_APPOINTMENT: ProviderAppointmentRead = {
  id: 58,
  status: "pending",
  service_name: "Soch olish",
  price: 80000,
  note: "Soqolni ham to'g'rilab bersangiz",
  start_at: "2099-05-10T10:30:00+05:00",
  end_at: "2099-05-10T11:00:00+05:00",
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

function renderAppointmentsPage(initialPath = "/cabinet/appointments") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[initialPath]} />
    </AppProviders>,
  );
}

describe("CabinetAppointmentsPage (/cabinet/appointments)", () => {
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

  it("filters by status and date, paginates, shows client contacts, and confirms appointment", async () => {
    const user = userEvent.setup();
    const listRequests: Array<Record<string, unknown>> = [];
    let current = { ...PENDING_APPOINTMENT };

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: PROVIDER_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/profile") {
        return { data: PROFILE, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/appointments" && config.method === "get") {
        const params = (config.params ?? {}) as Record<string, unknown>;
        listRequests.push(params);
        const page = typeof params.page === "number" ? params.page : 1;
        const response: ProviderAppointmentPage = {
          items: [current],
          total: 25,
          page,
          size: 20,
          pages: 2,
        };
        return { data: response, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/appointments/58/confirm" && config.method === "post") {
        current = {
          ...current,
          status: "confirmed",
          confirmed_at: "2026-12-16T10:00:00+05:00",
        };
        return { data: current, status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderAppointmentsPage();

    expect(await screen.findByText("Aziz Karimov")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "+998 90 123 45 67" })).toHaveAttribute(
      "href",
      "tel:+998901234567",
    );
    expect(screen.getByRole("link", { name: "aziz@example.com" })).toHaveAttribute(
      "href",
      "mailto:aziz@example.com",
    );

    await user.click(screen.getByRole("tab", { name: t("statuses.appointment.pending") }));
    await waitFor(() =>
      expect(listRequests.some((params) => params.status === "pending")).toBe(true),
    );

    fireEvent.change(screen.getByLabelText(t("cabinet.appointmentsDateLabel")), {
      target: { value: "2099-05-10" },
    });
    await waitFor(() =>
      expect(listRequests.some((params) => params.date === "2099-05-10")).toBe(true),
    );

    await user.click(screen.getByRole("button", { name: t("catalog.nextPage") }));
    await waitFor(() => expect(listRequests.some((params) => params.page === 2)).toBe(true));

    await user.click(screen.getByRole("button", { name: t("cabinet.confirmAppointmentButton") }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: t("cabinet.confirmDialogSubmit") }));

    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: t("cabinet.confirmAppointmentButton") }),
      ).not.toBeInTheDocument(),
    );
  });

  it("enforces mandatory 3-500 reason on provider cancel and shows transition errors", async () => {
    const user = userEvent.setup();
    const cancelBodies: ProviderCancelRequest[] = [];
    let shouldFailTransition = true;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: PROVIDER_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/profile") {
        return { data: PROFILE, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/appointments" && config.method === "get") {
        const response: ProviderAppointmentPage = {
          items: [{ ...PENDING_APPOINTMENT, status: "confirmed" }],
          total: 1,
          page: 1,
          size: 20,
          pages: 1,
        };
        return { data: response, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/appointments/58/cancel" && config.method === "post") {
        cancelBodies.push(JSON.parse(String(config.data)) as ProviderCancelRequest);
        if (shouldFailTransition) {
          shouldFailTransition = false;
          throw new AxiosError("Started", "ERR_BAD_REQUEST", config, undefined, {
            status: 400,
            statusText: "Bad Request",
            headers: {},
            config,
            data: { detail: "Boshlangan", code: "appointment_started" },
          });
        }
        return {
          data: {
            ...PENDING_APPOINTMENT,
            status: "cancelled",
            cancelled_by: "provider",
            cancel_reason: "Ustaxona ta'mirda",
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

    renderAppointmentsPage();

    expect(await screen.findByText("Aziz Karimov")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("cabinet.cancelAppointmentButton") }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();

    const reasonField = screen.getByLabelText(t("cabinet.cancelReasonLabel"));
    await user.type(reasonField, "yo");
    await user.click(screen.getByRole("button", { name: t("cabinet.cancelDialogSubmit") }));

    expect(await screen.findByText(t("validation.minLength", { min: 3 }))).toBeInTheDocument();
    expect(cancelBodies).toHaveLength(0);

    await user.clear(reasonField);
    await user.type(reasonField, "Ustaxona ta'mirda");
    await user.click(screen.getByRole("button", { name: t("cabinet.cancelDialogSubmit") }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      BUSINESS_ERROR_MESSAGES.appointment_started,
    );
    expect(cancelBodies[0]).toEqual({ reason: "Ustaxona ta'mirda" });
  });
});
