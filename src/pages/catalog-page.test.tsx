import { QueryClient } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { ProviderRead } from "@/features/catalog/api";
import { apiClient } from "@/shared/api/client";
import { HTTP_ERROR_MESSAGES } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";

const BARBER_PROVIDER: ProviderRead = {
  id: 1,
  user_id: 10,
  business_name: "Barber Aziz",
  category: "barbershop",
  description: "Erkaklar sartaroshxonasi",
  address: "Toshkent, Chilonzor",
  phone_number: "+998901112233",
  is_active: true,
  created_at: "2026-12-01T10:00:00+05:00",
};

const REPAIR_PROVIDER: ProviderRead = {
  id: 2,
  user_id: 11,
  business_name: "Texno Ustaxona",
  category: "repair",
  description: "Telefon va noutbuk ta'mirlash",
  address: "Toshkent, Yunusobod",
  phone_number: "+998909876543",
  is_active: true,
  created_at: "2026-12-02T10:00:00+05:00",
};

function renderCatalog(initialPath = "/") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[initialPath]} />
    </AppProviders>,
  );
}

describe("CatalogPage (/)", () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    cleanup();
    apiClient.defaults.adapter = originalAdapter;
  });

  it("renders providers, filters by category and debounced search, and paginates via URL params", async () => {
    const user = userEvent.setup();
    const seenParams: Array<Record<string, unknown>> = [];

    const adapter: AxiosAdapter = async (config) => {
      const params = (config.params as Record<string, unknown> | undefined) ?? {};
      seenParams.push(params);

      const category = params.category as string | undefined;
      const search = (params.search as string | undefined)?.toLowerCase();
      const page = Number(params.page ?? 1);

      let items = [BARBER_PROVIDER, REPAIR_PROVIDER];
      if (category) {
        items = items.filter((item) => item.category === category);
      }
      if (search) {
        items = items.filter((item) => item.business_name.toLowerCase().includes(search));
      }

      return {
        data: {
          items: page === 2 ? [REPAIR_PROVIDER] : items,
          total: items.length > 1 ? 25 : items.length,
          page,
          size: 20,
          pages: items.length > 1 ? 2 : 1,
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    renderCatalog("/");

    expect(await screen.findByText("Barber Aziz")).toBeInTheDocument();
    expect(screen.getByText("Texno Ustaxona")).toBeInTheDocument();
    expect(screen.getByText("+998 90 111 22 33")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("catalog.nextPage") }));
    await waitFor(() => expect(seenParams.some((params) => params.page === 2)).toBe(true));

    await user.click(screen.getByRole("button", { name: t("categories.barbershop") }));
    await waitFor(() =>
      expect(
        seenParams.some((params) => params.category === "barbershop" && params.page === 1),
      ).toBe(true),
    );
    expect(screen.getByText("Barber Aziz")).toBeInTheDocument();
    expect(screen.queryByText("Texno Ustaxona")).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(t("catalog.searchLabel")), "Aziz");
    await waitFor(() =>
      expect(
        seenParams.some((params) => params.category === "barbershop" && params.search === "Aziz"),
      ).toBe(true),
    );
  });

  it("shows empty state with reset filters button when no providers match", async () => {
    const user = userEvent.setup();
    const adapter: AxiosAdapter = async (config) => {
      const params = (config.params as Record<string, unknown> | undefined) ?? {};
      const items = params.category === "tutor" ? [] : [BARBER_PROVIDER];

      return {
        data: { items, total: items.length, page: 1, size: 20, pages: items.length ? 1 : 0 },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    renderCatalog("/?category=tutor");

    expect(await screen.findByText(t("catalog.emptyTitle"))).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: t("catalog.resetFilters") }));

    expect(await screen.findByText("Barber Aziz")).toBeInTheDocument();
  });

  it("shows error state and retries on button click", async () => {
    const user = userEvent.setup();
    let shouldFail = true;

    const adapter: AxiosAdapter = async (config) => {
      if (shouldFail) {
        throw new AxiosError("Server down", "ERR_BAD_RESPONSE", config, undefined, {
          status: 503,
          statusText: "Service Unavailable",
          headers: {},
          config,
          data: {},
        });
      }

      return {
        data: { items: [BARBER_PROVIDER], total: 1, page: 1, size: 20, pages: 1 },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    apiClient.defaults.adapter = adapter;

    renderCatalog("/");

    expect(await screen.findByText(HTTP_ERROR_MESSAGES.serverOrNetwork)).toBeInTheDocument();

    shouldFail = false;
    await user.click(screen.getByRole("button", { name: t("common.retry") }));

    expect(await screen.findByText("Barber Aziz")).toBeInTheDocument();
  });
});
