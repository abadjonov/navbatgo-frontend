import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { UserRead, UserUpdate } from "@/features/auth/api";
import { authKeys } from "@/features/auth/queries";
import { apiClient, clearAuthTokens, setAccessToken } from "@/shared/api/client";
import { t } from "@/shared/i18n/uz";

const CLIENT_USER: UserRead = {
  id: 7,
  email: "aziz@example.com",
  full_name: "Aziz Karimov",
  phone_number: "+998901234567",
  role: "client",
  telegram_linked: false,
  created_at: "2026-12-01T10:15:00+05:00",
};

const PROVIDER_USER: UserRead = {
  id: 2,
  email: "usta@example.com",
  full_name: "Usta Jasur",
  phone_number: "+998909876543",
  role: "provider",
  telegram_linked: false,
  created_at: "2026-12-01T10:15:00+05:00",
};

function renderSettings(client: QueryClient) {
  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={["/settings"]} />
    </AppProviders>,
  );
}

describe("SettingsPage (/settings)", () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    window.localStorage.clear();
    clearAuthTokens();
    setAccessToken("valid-token");
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    apiClient.defaults.adapter = originalAdapter;
    clearAuthTokens();
    window.localStorage.clear();
  });

  it("renders read-only email/role, updates profile via PATCH /auth/me, and updates ['auth', 'me'] cache", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const patchBodies: UserUpdate[] = [];
    let currentUser = { ...CLIENT_USER };

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me" && config.method === "get") {
        return { data: currentUser, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/auth/me" && config.method === "patch") {
        const body = JSON.parse(String(config.data)) as UserUpdate;
        patchBodies.push(body);
        currentUser = {
          ...currentUser,
          full_name: body.full_name ?? currentUser.full_name,
          phone_number: body.phone_number ?? currentUser.phone_number,
        };
        return { data: currentUser, status: 200, statusText: "OK", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderSettings(queryClient);

    expect(await screen.findByRole("heading", { name: t("settings.title") })).toBeInTheDocument();
    expect(screen.getByLabelText(t("auth.emailLabel"))).toBeDisabled();
    expect(screen.getByLabelText(t("settings.roleLabel"))).toBeDisabled();

    const nameInput = screen.getByLabelText(t("auth.fullNameLabel"));
    const phoneInput = screen.getByLabelText(t("auth.phoneLabel"));

    await user.clear(nameInput);
    await user.type(nameInput, "Azizbek Karimov");
    await user.clear(phoneInput);
    await user.type(phoneInput, "901234568");
    await user.click(screen.getByRole("button", { name: t("settings.saveProfile") }));

    await waitFor(() => expect(patchBodies).toHaveLength(1));
    expect(patchBodies[0]).toEqual({
      full_name: "Azizbek Karimov",
      phone_number: "+998901234568",
    });

    expect(queryClient.getQueryData<UserRead>(authKeys.me())?.full_name).toBe("Azizbek Karimov");
    expect(queryClient.getQueryData<UserRead>(authKeys.me())?.phone_number).toBe("+998901234568");
  });

  it("links Telegram for provider, opens deep-link, copies it, and refetches ['auth', 'me'] on window focus", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    let telegramLinked = false;
    let meCalls = 0;

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me" && config.method === "get") {
        meCalls += 1;
        return {
          data: { ...PROVIDER_USER, telegram_linked: telegramLinked },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      if (config.url === "/api/v1/telegram/link" && config.method === "post") {
        return {
          data: { link: "https://t.me/NavbatGoBot?start=LinkToken99" },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderSettings(queryClient);

    expect(await screen.findByText(t("telegram.notLinkedBadge"))).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: t("nav.cabinet") }).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: t("telegram.connectButton") }));

    expect(
      await screen.findByText("https://t.me/NavbatGoBot?start=LinkToken99"),
    ).toBeInTheDocument();
    expect(openSpy).toHaveBeenCalledWith(
      "https://t.me/NavbatGoBot?start=LinkToken99",
      "_blank",
      "noopener,noreferrer",
    );

    await user.click(screen.getByRole("button", { name: t("telegram.copyLinkButton") }));
    expect(writeTextMock).toHaveBeenCalledWith("https://t.me/NavbatGoBot?start=LinkToken99");

    telegramLinked = true;
    const callsBeforeFocus = meCalls;
    window.dispatchEvent(new Event("focus"));

    await waitFor(() => expect(meCalls).toBeGreaterThan(callsBeforeFocus));
    expect(await screen.findByText(t("telegram.linkedBadge"))).toBeInTheDocument();
  });
});
