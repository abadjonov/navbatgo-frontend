import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { AppointmentRead } from "@/features/appointments/api";
import type { UserRead } from "@/features/auth/api";
import type { PublicTimeSlotRead } from "@/features/catalog/api";
import type {
  ProviderAppointmentRead,
  ProviderRead,
  ServiceRead,
  TimeSlotRead,
} from "@/features/provider-cabinet/api";
import { apiClient, clearAuthTokens, setAccessToken } from "@/shared/api/client";
import { getTodayDateString, toTashkent } from "@/shared/lib/date";
import { t } from "@/shared/i18n/uz";

const CLIENT_USER: UserRead = {
  id: 7,
  email: "aziz@example.com",
  full_name: "Aziz Karimov",
  phone_number: "+998901234567",
  role: "client",
  telegram_linked: false,
  created_at: "2026-12-01T10:00:00+05:00",
};

const PROVIDER_USER: UserRead = {
  id: 2,
  email: "provider@example.com",
  full_name: "Usta Jasur",
  phone_number: "+998909876543",
  role: "provider",
  telegram_linked: true,
  created_at: "2026-12-01T10:00:00+05:00",
};

const BARBER_PROVIDER: ProviderRead = {
  id: 3,
  user_id: 2,
  business_name: "Barber Aziz",
  category: "barbershop",
  description: "Erkaklar sartaroshxonasi",
  address: "Toshkent, Chilonzor",
  phone_number: "+998901112233",
  is_active: true,
  created_at: "2026-12-01T10:00:00+05:00",
};

const REPAIR_PROVIDER: ProviderRead = {
  id: 4,
  user_id: 9,
  business_name: "Usta Botir",
  category: "repair",
  description: "Telefon ta'mirlash",
  address: "Toshkent, Yunusobod",
  phone_number: "+998902223344",
  is_active: true,
  created_at: "2026-12-01T10:00:00+05:00",
};

const SERVICE: ServiceRead = {
  id: 5,
  provider_id: 3,
  name: "Soch olish",
  description: "Klassik soch turmagi",
  price: 80000,
  duration_minutes: 30,
  is_active: true,
  created_at: "2026-12-01T10:05:00+05:00",
};

function renderApp(initialPath: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, retryDelay: 0 }, mutations: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[initialPath]} />
    </AppProviders>,
  );
}

describe("End-to-end multi-screen integration flows", () => {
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

  it("completes catalog filter -> provider detail -> guest login redirect -> book -> client cancel journey", async () => {
    const user = userEvent.setup();
    const tomorrow = toTashkent(getTodayDateString()).add(1, "day").format("YYYY-MM-DD");
    let slotAvailable = true;
    let appointment: AppointmentRead | null = null;

    const adapter: AxiosAdapter = async (config) => {
      const params = (config.params ?? {}) as Record<string, unknown>;

      if (config.url === "/api/v1/providers" && config.method === "get") {
        let items = [BARBER_PROVIDER, REPAIR_PROVIDER];
        if (params.category) {
          items = items.filter((item) => item.category === params.category);
        }
        if (typeof params.search === "string" && params.search.trim()) {
          const needle = params.search.toLowerCase();
          items = items.filter((item) => item.business_name.toLowerCase().includes(needle));
        }
        return {
          data: { items, total: items.length, page: 1, size: 20, pages: 1 },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (config.url === "/api/v1/providers/3" && config.method === "get") {
        return { data: BARBER_PROVIDER, status: 200, statusText: "OK", headers: {}, config };
      }

      if (config.url === "/api/v1/providers/3/services" && config.method === "get") {
        return { data: [SERVICE], status: 200, statusText: "OK", headers: {}, config };
      }

      if (config.url === "/api/v1/providers/3/slots" && config.method === "get") {
        const publicSlots: PublicTimeSlotRead[] = slotAvailable
          ? [
              {
                id: 101,
                start_at: `${tomorrow}T10:30:00+05:00`,
                end_at: `${tomorrow}T11:00:00+05:00`,
              },
            ]
          : [];
        return { data: publicSlots, status: 200, statusText: "OK", headers: {}, config };
      }

      if (config.url === "/api/v1/auth/login" && config.method === "post") {
        return {
          data: { access_token: "client-jwt", refresh_token: "client-ref", token_type: "bearer" },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (config.url === "/api/v1/auth/me" && config.method === "get") {
        return { data: CLIENT_USER, status: 200, statusText: "OK", headers: {}, config };
      }

      if (config.url === "/api/v1/appointments" && config.method === "post") {
        const body = JSON.parse(String(config.data)) as {
          service_id: number;
          time_slot_id: number;
          note?: string | null;
        };
        slotAvailable = false;
        appointment = {
          id: 58,
          status: "pending",
          service_name: SERVICE.name,
          price: SERVICE.price,
          note: body.note ?? null,
          start_at: `${tomorrow}T10:30:00+05:00`,
          end_at: `${tomorrow}T11:00:00+05:00`,
          provider: {
            id: BARBER_PROVIDER.id,
            business_name: BARBER_PROVIDER.business_name,
            address: BARBER_PROVIDER.address,
            phone_number: BARBER_PROVIDER.phone_number,
          },
          created_at: "2026-12-15T12:00:00+05:00",
        };
        return { data: appointment, status: 201, statusText: "Created", headers: {}, config };
      }

      if (config.url === "/api/v1/appointments/58" && config.method === "get" && appointment) {
        return { data: appointment, status: 200, statusText: "OK", headers: {}, config };
      }

      if (
        config.url === "/api/v1/appointments/58/cancel" &&
        config.method === "post" &&
        appointment
      ) {
        const body = config.data
          ? (JSON.parse(String(config.data)) as { reason?: string | null })
          : null;
        slotAvailable = true;
        appointment = {
          ...appointment,
          status: "cancelled",
          cancelled_by: "client",
          cancel_reason: body?.reason ?? null,
          cancelled_at: "2026-12-15T12:15:00+05:00",
        };
        return { data: appointment, status: 200, statusText: "OK", headers: {}, config };
      }

      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderApp("/");

    expect(await screen.findByText("Barber Aziz")).toBeInTheDocument();
    expect(screen.getByText("Usta Botir")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("categories.barbershop") }));
    await waitFor(() => expect(screen.queryByText("Usta Botir")).not.toBeInTheDocument());

    await user.type(screen.getByLabelText(t("catalog.searchLabel")), "Aziz");
    await user.click(await screen.findByRole("link", { name: t("catalog.viewDetails") }));

    expect(await screen.findByRole("heading", { name: "Barber Aziz" })).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "10:30–11:00" }));

    expect(await screen.findByRole("heading", { name: t("auth.loginTitle") })).toBeInTheDocument();
    await user.type(screen.getByLabelText(t("auth.emailLabel")), "aziz@example.com");
    await user.type(screen.getByLabelText(t("auth.passwordLabel")), "StrongPass123!");
    await user.click(screen.getByRole("button", { name: t("auth.loginSubmit") }));

    expect(await screen.findByRole("heading", { name: "Barber Aziz" })).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "10:30–11:00" }));

    expect(await screen.findByText(t("booking.dialogTitle"))).toBeInTheDocument();
    await user.type(screen.getByLabelText(t("booking.noteLabel")), "Iltimos vaqtida");
    await user.click(screen.getByRole("button", { name: t("booking.confirmButton") }));

    expect(await screen.findByRole("heading", { name: "Soch olish" })).toBeInTheDocument();
    expect(screen.getByText(t("statuses.appointment.pending"))).toBeInTheDocument();
    expect(screen.getByText("Iltimos vaqtida")).toBeInTheDocument();
    expect(slotAvailable).toBe(false);

    await user.click(screen.getByRole("button", { name: t("appointments.cancelButton") }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
    await user.type(
      screen.getByLabelText(t("appointments.cancelReasonLabel")),
      "Rejalarim o'zgardi",
    );
    await user.click(screen.getByRole("button", { name: t("appointments.cancelConfirmButton") }));

    expect(await screen.findByText(t("statuses.appointment.cancelled"))).toBeInTheDocument();
    expect(screen.getByText("Rejalarim o'zgardi")).toBeInTheDocument();
    expect(slotAvailable).toBe(true);
  });

  it("completes provider confirm -> mandatory-reason cancel -> slot restored to available journey", async () => {
    const user = userEvent.setup();
    const tomorrow = toTashkent(getTodayDateString()).add(1, "day").format("YYYY-MM-DD");
    setAccessToken("provider-jwt");

    let slot: TimeSlotRead = {
      id: 202,
      provider_id: 3,
      start_at: `${tomorrow}T14:00:00+05:00`,
      end_at: `${tomorrow}T14:30:00+05:00`,
      status: "booked",
      created_at: "2026-12-15T09:00:00+05:00",
    };

    let appointment: ProviderAppointmentRead = {
      id: 77,
      status: "pending",
      service_name: "Soch olish",
      price: 80000,
      note: null,
      start_at: slot.start_at,
      end_at: slot.end_at,
      provider: {
        id: BARBER_PROVIDER.id,
        business_name: BARBER_PROVIDER.business_name,
        address: BARBER_PROVIDER.address,
        phone_number: BARBER_PROVIDER.phone_number,
      },
      client: {
        id: 11,
        full_name: "Dilshod Aliyev",
        phone_number: "+998905556677",
        email: "dilshod@example.com",
      },
      created_at: "2026-12-15T10:00:00+05:00",
      confirmed_at: null,
      cancelled_at: null,
      cancelled_by: null,
      cancel_reason: null,
    };

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: PROVIDER_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/profile") {
        return { data: BARBER_PROVIDER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/appointments" && config.method === "get") {
        return {
          data: { items: [appointment], total: 1, page: 1, size: 20, pages: 1 },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      if (config.url === "/api/v1/provider/appointments/77/confirm" && config.method === "post") {
        appointment = {
          ...appointment,
          status: "confirmed",
          confirmed_at: "2026-12-15T11:00:00+05:00",
        };
        return { data: appointment, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/appointments/77/cancel" && config.method === "post") {
        const body = JSON.parse(String(config.data)) as { reason: string };
        appointment = {
          ...appointment,
          status: "cancelled",
          cancelled_by: "provider",
          cancel_reason: body.reason,
          cancelled_at: "2026-12-15T11:10:00+05:00",
        };
        slot = { ...slot, status: "available" };
        return { data: appointment, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/slots" && config.method === "get") {
        return { data: [slot], status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderApp("/cabinet/appointments");

    expect(await screen.findByText("Dilshod Aliyev")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("cabinet.confirmAppointmentButton") }));
    await user.click(await screen.findByRole("button", { name: t("cabinet.confirmDialogSubmit") }));

    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: t("cabinet.confirmAppointmentButton") }),
      ).not.toBeInTheDocument(),
    );

    await user.click(screen.getByRole("button", { name: t("cabinet.cancelAppointmentButton") }));
    const reasonInput = await screen.findByLabelText(t("cabinet.cancelReasonLabel"));
    await user.type(reasonInput, "Ustaxona ta'mirlanmoqda");
    await user.click(screen.getByRole("button", { name: t("cabinet.cancelDialogSubmit") }));

    expect(await screen.findByText(/Ustaxona ta'mirlanmoqda/)).toBeInTheDocument();

    const slotsLinks = screen.getAllByRole("link", { name: t("nav.slots") });
    await user.click(slotsLinks[0]!);

    expect(await screen.findByText("14:00–14:30")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: `${t("cabinet.slotBlockButton")}: 14:00–14:30` }),
    ).toBeEnabled();
  });
});
