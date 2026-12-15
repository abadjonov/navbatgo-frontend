import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { AppointmentRead } from "@/features/appointments/api";
import type { UserRead } from "@/features/auth/api";
import type { ProviderRead, WorkingHoursRead } from "@/features/provider-cabinet/api";
import { SlotStatusBadge } from "@/features/provider-cabinet/components/slot-status-badge";
import { apiClient, clearAuthTokens, setAccessToken } from "@/shared/api/client";
import { AppointmentStatusBadge } from "@/shared/components/appointment-status-badge";
import { t } from "@/shared/i18n/uz";

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

const CLIENT_USER: UserRead = {
  id: 1,
  email: "client@example.com",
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

const PROVIDER_PROFILE: ProviderRead = {
  id: 3,
  user_id: 2,
  business_name: "Barber Aziz",
  category: "barbershop",
  description: "Tajribali sartarosh",
  address: "Toshkent, Chilonzor",
  phone_number: "+998901112233",
  is_active: true,
  created_at: "2026-12-01T10:00:00+05:00",
};

const SAMPLE_APPOINTMENT: AppointmentRead = {
  id: 58,
  status: "pending",
  service_name: "Soch olish",
  price: 80000,
  note: null,
  start_at: "2099-05-10T10:30:00+05:00",
  end_at: "2099-05-10T11:00:00+05:00",
  provider: {
    id: 3,
    business_name: "Barber Aziz",
    address: "Toshkent",
    phone_number: "+998901112233",
  },
  created_at: "2026-12-15T12:00:00+05:00",
};

const SAMPLE_HOURS: WorkingHoursRead[] = [
  { id: 1, weekday: 0, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 2, weekday: 1, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 3, weekday: 2, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 4, weekday: 3, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 5, weekday: 4, start_time: "09:00:00", end_time: "18:00:00", is_day_off: false },
  { id: 6, weekday: 5, start_time: "10:00:00", end_time: "16:00:00", is_day_off: false },
  { id: 7, weekday: 6, start_time: null, end_time: null, is_day_off: true },
];

function makeServerError(config: InternalAxiosRequestConfig) {
  return new AxiosError("Server error", "ERR_BAD_RESPONSE", config, undefined, {
    status: 500,
    statusText: "Internal Server Error",
    headers: {},
    config,
    data: {},
  });
}

function buildHappyAdapter(role: "guest" | "client" | "provider"): AxiosAdapter {
  return async (config) => {
    if (config.url === "/api/v1/auth/me") {
      return {
        data: role === "provider" ? PROVIDER_USER : CLIENT_USER,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    }
    if (
      config.url === "/api/v1/providers" ||
      config.url === "/api/v1/appointments/my" ||
      config.url === "/api/v1/provider/appointments"
    ) {
      return {
        data: { items: [], total: 0, page: 1, size: 20, pages: 0 },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    }
    if (config.url === "/api/v1/providers/3" || config.url === "/api/v1/provider/profile") {
      return { data: PROVIDER_PROFILE, status: 200, statusText: "OK", headers: {}, config };
    }
    if (config.url === "/api/v1/appointments/58") {
      return { data: SAMPLE_APPOINTMENT, status: 200, statusText: "OK", headers: {}, config };
    }
    if (config.url === "/api/v1/provider/working-hours") {
      return { data: SAMPLE_HOURS, status: 200, statusText: "OK", headers: {}, config };
    }
    if (
      config.url === "/api/v1/providers/3/services" ||
      config.url === "/api/v1/providers/3/slots" ||
      config.url === "/api/v1/provider/services" ||
      config.url === "/api/v1/provider/slots"
    ) {
      return { data: [], status: 200, statusText: "OK", headers: {}, config };
    }
    throw new Error(`Unexpected request: ${config.method} ${config.url}`);
  };
}

function renderRoute(path: string, role: "guest" | "client" | "provider", adapter?: AxiosAdapter) {
  clearAuthTokens();
  if (role !== "guest") {
    setAccessToken(`${role}-token`);
  }
  apiClient.defaults.adapter = adapter ?? buildHappyAdapter(role);

  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, retryDelay: 0 }, mutations: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[path]} />
    </AppProviders>,
  );
}

describe("UX, responsiveness landmarks, data states, and accessibility", () => {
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

  const allRoutes: Array<{ path: string; role: "guest" | "client" | "provider" }> = [
    { path: "/", role: "guest" },
    { path: "/providers/3", role: "guest" },
    { path: "/login", role: "guest" },
    { path: "/register", role: "guest" },
    { path: "/me/appointments", role: "client" },
    { path: "/me/appointments/58", role: "client" },
    { path: "/settings", role: "client" },
    { path: "/cabinet", role: "provider" },
    { path: "/cabinet/profile", role: "provider" },
    { path: "/cabinet/services", role: "provider" },
    { path: "/cabinet/working-hours", role: "provider" },
    { path: "/cabinet/slots", role: "provider" },
    { path: "/cabinet/appointments", role: "provider" },
    { path: "/mavjud-emas", role: "guest" },
  ];

  it.each(allRoutes)(
    "renders skip-to-content link, <main id='main-content'>, and <h1> on $path ($role)",
    async ({ path, role }) => {
      renderRoute(path, role);

      const heading = await screen.findByRole("heading", { level: 1 });
      expect(heading).toBeInTheDocument();

      const skipLink = screen.getByRole("link", { name: t("nav.skipToContent") });
      expect(skipLink).toHaveAttribute("href", "#main-content");

      const main = screen.getByRole("main");
      expect(main).toHaveAttribute("id", "main-content");
    },
  );

  it("shows error with retry button and recovers to empty state across data screens", async () => {
    const user = userEvent.setup();
    const screensToCheck: Array<{
      path: string;
      role: "guest" | "client" | "provider";
      failingUrl: string;
      emptyText: string;
    }> = [
      {
        path: "/",
        role: "guest",
        failingUrl: "/api/v1/providers",
        emptyText: t("catalog.emptyTitle"),
      },
      {
        path: "/me/appointments",
        role: "client",
        failingUrl: "/api/v1/appointments/my",
        emptyText: t("appointments.emptyTitle"),
      },
      {
        path: "/cabinet/services",
        role: "provider",
        failingUrl: "/api/v1/provider/services",
        emptyText: t("cabinet.servicesEmptyTitle"),
      },
      {
        path: "/cabinet/slots",
        role: "provider",
        failingUrl: "/api/v1/provider/slots",
        emptyText: t("cabinet.slotsEmptyTitle"),
      },
      {
        path: "/cabinet/appointments",
        role: "provider",
        failingUrl: "/api/v1/provider/appointments",
        emptyText: t("cabinet.appointmentsEmptyTitle"),
      },
    ];

    for (const item of screensToCheck) {
      let shouldFail = true;
      const baseAdapter = buildHappyAdapter(item.role);
      const adapter: AxiosAdapter = async (config) => {
        if (config.url === item.failingUrl && shouldFail) {
          throw makeServerError(config);
        }
        return baseAdapter(config);
      };

      renderRoute(item.path, item.role, adapter);

      const retryButton = await screen.findByRole("button", { name: t("common.retry") });
      shouldFail = false;
      await user.click(retryButton);

      expect(await screen.findByText(item.emptyText)).toBeInTheDocument();
      cleanup();
    }
  });

  it("supports keyboard navigation on UserMenu, CabinetLayout drawer, aria-invalid on forms, and text status badges", async () => {
    const user = userEvent.setup();

    renderRoute("/me/appointments", "client");
    const menuTrigger = await screen.findByRole("button", { name: t("nav.userMenu") });
    await user.click(menuTrigger);
    expect(screen.getByRole("menu", { name: t("nav.userMenu") })).toBeInTheDocument();

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: t("nav.myAppointments") })).toHaveFocus();

    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("menu", { name: t("nav.userMenu") })).not.toBeInTheDocument(),
    );
    expect(menuTrigger).toHaveFocus();
    cleanup();

    renderRoute("/cabinet", "provider");
    const drawerTrigger = await screen.findByRole("button", { name: t("nav.openMenu") });
    await user.click(drawerTrigger);
    expect(screen.getByRole("button", { name: t("nav.closeMenu") })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: t("nav.openMenu") })).toHaveFocus();
    cleanup();

    renderRoute("/login", "guest");
    await user.click(await screen.findByRole("button", { name: t("auth.loginSubmit") }));
    expect(await screen.findByLabelText(t("auth.emailLabel"))).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    cleanup();

    render(
      <div>
        <AppointmentStatusBadge status="pending" />
        <AppointmentStatusBadge status="confirmed" />
        <AppointmentStatusBadge status="cancelled" />
        <AppointmentStatusBadge status="completed" />
        <SlotStatusBadge status="available" />
        <SlotStatusBadge status="booked" />
        <SlotStatusBadge status="blocked" />
      </div>,
    );

    expect(screen.getByText(t("statuses.appointment.pending"))).toBeInTheDocument();
    expect(screen.getByText(t("statuses.appointment.confirmed"))).toBeInTheDocument();
    expect(screen.getByText(t("statuses.appointment.cancelled"))).toBeInTheDocument();
    expect(screen.getByText(t("statuses.appointment.completed"))).toBeInTheDocument();
    expect(screen.getByText(t("statuses.slot.available"))).toBeInTheDocument();
    expect(screen.getByText(t("statuses.slot.booked"))).toBeInTheDocument();
    expect(screen.getByText(t("statuses.slot.blocked"))).toBeInTheDocument();
  });
});
