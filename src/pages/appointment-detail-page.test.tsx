import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { AppointmentRead } from "@/features/appointments/api";
import type { UserRead } from "@/features/auth/api";
import { apiClient, clearAuthTokens, setAccessToken } from "@/shared/api/client";
import { BUSINESS_ERROR_MESSAGES } from "@/shared/api/errors";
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

const CONFIRMED_FUTURE_APPOINTMENT: AppointmentRead = {
  id: 58,
  status: "confirmed",
  service_name: "Soch olish",
  price: 80000,
  note: "Tezroq qilib bersangiz",
  start_at: "2099-12-20T10:30:00+05:00",
  end_at: "2099-12-20T11:00:00+05:00",
  provider: {
    id: 3,
    business_name: "Barber Aziz",
    address: "Toshkent, Chilonzor 9-kvartal",
    phone_number: "+998901112233",
  },
  created_at: "2026-12-12T10:00:00+05:00",
  confirmed_at: "2026-12-12T11:30:00+05:00",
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

describe("AppointmentDetailPage (/me/appointments/:appointmentId)", () => {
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

  it("shows provider contacts, confirmed_at, and cancels appointment via AlertDialog", async () => {
    const user = userEvent.setup();
    let current = CONFIRMED_FUTURE_APPOINTMENT;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: CLIENT_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/appointments/58" && config.method === "get") {
        return { data: current, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/appointments/58/cancel" && config.method === "post") {
        expect(JSON.parse(String(config.data))).toEqual({ reason: "Safarga chiqdim" });
        current = {
          ...current,
          status: "cancelled",
          cancelled_by: "client",
          cancelled_at: "2026-12-12T15:00:00+05:00",
          cancel_reason: "Safarga chiqdim",
        };
        return { data: current, status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderDetail("/me/appointments/58");

    expect(await screen.findByText("Barber Aziz")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "+998 90 111 22 33" })).toHaveAttribute(
      "href",
      "tel:+998901112233",
    );
    expect(screen.getByText(t("appointments.confirmedAt"))).toBeInTheDocument();
    expect(screen.getByText("12-dekabr, 11:30")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("appointments.cancelButton") }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();

    await user.type(screen.getByLabelText(t("appointments.cancelReasonLabel")), "Safarga chiqdim");
    await user.click(screen.getByRole("button", { name: t("appointments.cancelConfirmButton") }));

    expect(await screen.findByText(t("appointments.cancelledSection"))).toBeInTheDocument();
    expect(screen.getByText(t("appointments.cancelledByClient"))).toBeInTheDocument();
    expect(screen.getByText("Safarga chiqdim")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: t("appointments.cancelButton") }),
    ).not.toBeInTheDocument();
  });

  it("displays appointment_started error inside cancel AlertDialog", async () => {
    const user = userEvent.setup();

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: CLIENT_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/appointments/58" && config.method === "get") {
        return {
          data: CONFIRMED_FUTURE_APPOINTMENT,
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      if (config.url === "/api/v1/appointments/58/cancel" && config.method === "post") {
        throw new AxiosError("Started", "ERR_BAD_REQUEST", config, undefined, {
          status: 400,
          statusText: "Bad Request",
          headers: {},
          config,
          data: { detail: "Boshlangan", code: "appointment_started" },
        });
      }
      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderDetail("/me/appointments/58");

    await user.click(await screen.findByRole("button", { name: t("appointments.cancelButton") }));
    await user.click(screen.getByRole("button", { name: t("appointments.cancelConfirmButton") }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      BUSINESS_ERROR_MESSAGES.appointment_started,
    );
  });

  it("renders 404 NotFoundPage when appointment does not exist", async () => {
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: CLIENT_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      throw new AxiosError("Not found", "ERR_BAD_REQUEST", config, undefined, {
        status: 404,
        statusText: "Not Found",
        headers: {},
        config,
        data: {},
      });
    };
    apiClient.defaults.adapter = adapter;

    renderDetail("/me/appointments/999");
    expect(await screen.findByRole("heading", { name: t("notFound.title") })).toBeInTheDocument();
  });
});
