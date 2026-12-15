import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import { apiClient, clearAuthTokens } from "@/shared/api/client";
import { HTTP_ERROR_MESSAGES } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";

function renderAt(path: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[path]} />
    </AppProviders>,
  );
}

describe("LoginForm and RegisterForm", () => {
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

  it("toggles password visibility and displays 401 error on LoginForm", async () => {
    const user = userEvent.setup();
    const adapter: AxiosAdapter = async (config) => {
      throw new AxiosError("Unauthorized", "ERR_BAD_REQUEST", config, undefined, {
        status: 401,
        statusText: "Unauthorized",
        headers: {},
        config,
        data: {},
      });
    };
    apiClient.defaults.adapter = adapter;

    renderAt("/login");

    const passwordInput = screen.getByLabelText(t("auth.passwordLabel"));
    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: t("auth.showPassword") }));
    expect(passwordInput).toHaveAttribute("type", "text");

    await user.click(screen.getByRole("button", { name: t("auth.hidePassword") }));
    expect(passwordInput).toHaveAttribute("type", "password");

    await user.type(screen.getByLabelText(t("auth.emailLabel")), "aziz@example.com");
    await user.type(passwordInput, "WrongPass123!");
    await user.click(screen.getByRole("button", { name: t("auth.loginSubmit") }));

    expect(await screen.findByRole("alert")).toHaveTextContent(HTTP_ERROR_MESSAGES.loginFailed);
  });

  it("redirects to safe ?redirect= path after successful login", async () => {
    const user = userEvent.setup();
    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/login") {
        return {
          data: { access_token: "tok-1", refresh_token: "ref-1", token_type: "bearer" },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (config.url === "/api/v1/auth/me") {
        return {
          data: {
            id: 7,
            email: "aziz@example.com",
            full_name: "Aziz Karimov",
            phone_number: "+998901234567",
            role: "client",
            telegram_linked: false,
            created_at: "2026-12-12T10:00:00+05:00",
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (config.url === "/api/v1/providers/5") {
        return {
          data: {
            id: 5,
            user_id: 20,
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

      if (config.url === "/api/v1/providers/5/services") {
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

    renderAt("/login?redirect=%2Fproviders%2F5");

    await user.type(screen.getByLabelText(t("auth.emailLabel")), "aziz@example.com");
    await user.type(screen.getByLabelText(t("auth.passwordLabel")), "StrongPass123!");
    await user.click(screen.getByRole("button", { name: t("auth.loginSubmit") }));

    expect(await screen.findByRole("heading", { name: "Barber Aziz" })).toBeInTheDocument();
  });

  it("registers a provider with +998 phone mask and performs auto-login to /cabinet", async () => {
    const user = userEvent.setup();
    let registeredBody: Record<string, unknown> | null = null;
    let loginCalled = false;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/register") {
        registeredBody = JSON.parse(String(config.data)) as Record<string, unknown>;
        return {
          data: {
            id: 10,
            email: "usta@example.com",
            full_name: "Usta Jasur",
            phone_number: "+998901234567",
            role: "provider",
            telegram_linked: false,
            created_at: "2026-12-12T10:00:00+05:00",
          },
          status: 201,
          statusText: "Created",
          headers: {},
          config,
        };
      }

      if (config.url === "/api/v1/auth/login") {
        loginCalled = true;
        return {
          data: { access_token: "prov-acc", refresh_token: "prov-ref", token_type: "bearer" },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (config.url === "/api/v1/auth/me") {
        return {
          data: {
            id: 10,
            email: "usta@example.com",
            full_name: "Usta Jasur",
            phone_number: "+998901234567",
            role: "provider",
            telegram_linked: false,
            created_at: "2026-12-12T10:00:00+05:00",
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (config.url === "/api/v1/provider/profile") {
        throw new AxiosError("Profile required", "ERR_BAD_REQUEST", config, undefined, {
          status: 400,
          statusText: "Bad Request",
          headers: {},
          config,
          data: { detail: "Avval profil yarating", code: "profile_required" },
        });
      }

      throw new Error(`Unexpected request: ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderAt("/register");

    await user.click(screen.getByRole("radio", { name: new RegExp(t("roles.provider")) }));
    await user.type(screen.getByLabelText(t("auth.fullNameLabel")), "Usta Jasur");
    await user.type(screen.getByLabelText(t("auth.emailLabel")), "usta@example.com");

    const phoneInput = screen.getByLabelText(t("auth.phoneLabel"));
    await user.type(phoneInput, "901234567");
    expect(phoneInput).toHaveValue("90 123 45 67");

    await user.type(screen.getByLabelText(t("auth.passwordLabel")), "StrongPass123!");
    await user.click(screen.getByRole("button", { name: t("auth.registerSubmit") }));

    expect(await screen.findByText(t("cabinet.onboardingBannerTitle"))).toBeInTheDocument();
    expect(loginCalled).toBe(true);
    expect(registeredBody).toEqual({
      role: "provider",
      full_name: "Usta Jasur",
      email: "usta@example.com",
      phone_number: "+998901234567",
      password: "StrongPass123!",
    });
  });

  it("shows 409 duplicate email error on email field in RegisterForm", async () => {
    const user = userEvent.setup();
    const adapter: AxiosAdapter = async (config) => {
      throw new AxiosError("Conflict", "ERR_BAD_REQUEST", config, undefined, {
        status: 409,
        statusText: "Conflict",
        headers: {},
        config,
        data: {},
      });
    };
    apiClient.defaults.adapter = adapter;

    renderAt("/register");

    await user.type(screen.getByLabelText(t("auth.fullNameLabel")), "Aziz Karimov");
    await user.type(screen.getByLabelText(t("auth.emailLabel")), "taken@example.com");
    await user.type(screen.getByLabelText(t("auth.phoneLabel")), "901234567");
    await user.type(screen.getByLabelText(t("auth.passwordLabel")), "StrongPass123!");
    await user.click(screen.getByRole("button", { name: t("auth.registerSubmit") }));

    await waitFor(() =>
      expect(screen.getByText(HTTP_ERROR_MESSAGES.emailConflict)).toBeInTheDocument(),
    );
    expect(screen.getByLabelText(t("auth.emailLabel"))).toHaveAttribute("aria-invalid", "true");
  });
});
