import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { UserRead } from "@/features/auth/api";
import { apiClient, clearAuthTokens, setAccessToken } from "@/shared/api/client";
import { t } from "@/shared/i18n/uz";

const CLIENT_USER: UserRead = {
  id: 1,
  email: "client@example.com",
  full_name: "Aziz Mijoz",
  phone_number: "+998901234567",
  role: "client",
  telegram_linked: false,
  created_at: "2026-12-12T10:00:00+05:00",
};

const PROVIDER_USER: UserRead = {
  id: 2,
  email: "provider@example.com",
  full_name: "Usta Jasur",
  phone_number: "+998909876543",
  role: "provider",
  telegram_linked: true,
  created_at: "2026-12-12T10:00:00+05:00",
};

function mockAuthenticatedUser(user: UserRead) {
  setAccessToken("valid-token");
  const adapter: AxiosAdapter = async (config) => {
    if (config.url === "/api/v1/auth/me") {
      return {
        data: user,
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    }
    if (config.url === "/api/v1/providers" || config.url === "/api/v1/appointments/my") {
      return {
        data: { items: [], total: 0, page: 1, size: 20, pages: 0 },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    }
    if (config.url === "/api/v1/provider/profile") {
      return {
        data: {
          id: 3,
          user_id: user.id,
          business_name: "Barber Aziz",
          category: "barbershop",
          description: null,
          address: "Toshkent",
          phone_number: "+998901112233",
          is_active: true,
          created_at: "2026-12-01T10:00:00+05:00",
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    }
    if (
      config.url === "/api/v1/provider/services" ||
      config.url === "/api/v1/provider/working-hours" ||
      config.url === "/api/v1/provider/slots"
    ) {
      return {
        data: [],
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    }
    throw new Error(`Unexpected request: ${config.url}`);
  };
  apiClient.defaults.adapter = adapter;
}

function renderRouter(initialPath: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[initialPath]} />
    </AppProviders>,
  );
}

describe("AppRouter, guards, layouts, and UserMenu", () => {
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

  it("renders catalog route inside PublicLayout for guests", () => {
    apiClient.defaults.adapter = async (config) => ({
      data: { items: [], total: 0, page: 1, size: 20, pages: 0 },
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    });

    renderRouter("/");

    expect(screen.getByRole("heading", { name: t("catalog.title") })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("nav.login") })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: t("nav.register") })).toHaveAttribute(
      "href",
      "/register",
    );
  });

  it("redirects unauthenticated guests from protected routes to /login", async () => {
    renderRouter("/me/appointments");

    expect(await screen.findByText(t("auth.loginTitle"))).toBeInTheDocument();
  });

  it("allows client on /me/appointments, blocks /cabinet, and logs out via UserMenu", async () => {
    const user = userEvent.setup();
    mockAuthenticatedUser(CLIENT_USER);

    renderRouter("/cabinet");

    expect(
      await screen.findByRole("heading", { name: t("appointments.title") }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("nav.userMenu") }));
    expect(screen.getByRole("menuitem", { name: t("nav.myAppointments") })).toHaveAttribute(
      "href",
      "/me/appointments",
    );
    expect(screen.getByRole("menuitem", { name: t("nav.settings") })).toHaveAttribute(
      "href",
      "/settings",
    );

    await user.click(screen.getByRole("menuitem", { name: t("nav.logout") }));
    expect(await screen.findByRole("heading", { name: t("catalog.title") })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("nav.login") })).toBeInTheDocument();
  });

  it("allows provider on /cabinet, redirects /login to /cabinet, and toggles mobile menu", async () => {
    const user = userEvent.setup();
    mockAuthenticatedUser(PROVIDER_USER);

    renderRouter("/login");

    expect(await screen.findByText(t("cabinet.checklistTitle"))).toBeInTheDocument();

    const openButton = screen.getByRole("button", { name: t("nav.openMenu") });
    await user.click(openButton);
    expect(screen.getByRole("button", { name: t("nav.closeMenu") })).toBeInTheDocument();
  });

  it("renders 404 NotFoundPage for unknown paths", () => {
    renderRouter("/mavjud-bolmagan-sahifa");

    expect(screen.getByText(t("notFound.code"))).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: t("notFound.title") })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("notFound.backHome") })).toHaveAttribute("href", "/");
  });
});
