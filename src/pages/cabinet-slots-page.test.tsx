import { QueryClient } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosAdapter } from "axios";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import type { UserRead } from "@/features/auth/api";
import type {
  ProviderRead,
  SlotGenerateRequest,
  TimeSlotCreate,
  TimeSlotRead,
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

const INITIAL_SLOTS: TimeSlotRead[] = [
  {
    id: 101,
    provider_id: 3,
    start_at: "2099-05-10T09:00:00+05:00",
    end_at: "2099-05-10T09:30:00+05:00",
    status: "available",
    created_at: "2026-12-15T10:00:00+05:00",
  },
  {
    id: 102,
    provider_id: 3,
    start_at: "2099-05-10T10:00:00+05:00",
    end_at: "2099-05-10T10:30:00+05:00",
    status: "booked",
    created_at: "2026-12-15T10:00:00+05:00",
  },
  {
    id: 103,
    provider_id: 3,
    start_at: "2099-05-11T11:00:00+05:00",
    end_at: "2099-05-11T11:30:00+05:00",
    status: "blocked",
    created_at: "2026-12-15T10:00:00+05:00",
  },
];

function renderSlotsPage(initialPath = "/cabinet/slots") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <AppProviders client={client}>
      <AppRouter initialEntries={[initialPath]} />
    </AppProviders>,
  );
}

describe("CabinetSlotsPage (/cabinet/slots)", () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    window.localStorage.clear();
    clearAuthTokens();
    setAccessToken("provider-token");
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    apiClient.defaults.adapter = originalAdapter;
    clearAuthTokens();
    window.localStorage.clear();
  });

  it("renders grouped slots, disables booked slot actions, toggles block, and deletes slot", async () => {
    const user = userEvent.setup();
    let slots = [...INITIAL_SLOTS];
    const patchBodies: Array<{ url?: string; body: unknown }> = [];

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: PROVIDER_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/profile") {
        return { data: PROFILE, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/slots" && config.method === "get") {
        return { data: slots, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/slots/101" && config.method === "patch") {
        const body = JSON.parse(String(config.data)) as { status: "available" | "blocked" };
        patchBodies.push({ url: config.url, body });
        slots = slots.map((item) => (item.id === 101 ? { ...item, status: body.status } : item));
        return { data: slots[0], status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/slots/103" && config.method === "delete") {
        slots = slots.filter((item) => item.id !== 103);
        return { data: undefined, status: 204, statusText: "No Content", headers: {}, config };
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderSlotsPage();

    expect(await screen.findByText("09:00–09:30")).toBeInTheDocument();
    expect(screen.getByText("10:00–10:30")).toBeInTheDocument();
    expect(screen.getByText("11:00–11:30")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: `${t("cabinet.slotBlockButton")}: 10:00–10:30` }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: `${t("common.delete")}: 10:00–10:30` }),
    ).toBeDisabled();

    await user.click(
      screen.getByRole("button", { name: `${t("cabinet.slotBlockButton")}: 09:00–09:30` }),
    );
    await waitFor(() => expect(patchBodies).toHaveLength(1));
    expect(patchBodies[0]?.body).toEqual({ status: "blocked" });

    await user.click(screen.getByRole("button", { name: `${t("common.delete")}: 11:00–11:30` }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: t("cabinet.deleteSlotConfirm") }));

    await waitFor(() => expect(screen.queryByText("11:00–11:30")).not.toBeInTheDocument());
  });

  it("generates slots with { created, skipped } toast and handles manual slot +05:00 and slot_overlap", async () => {
    const user = userEvent.setup();
    const toastSuccessSpy = vi.spyOn(toast, "success");
    const generateBodies: SlotGenerateRequest[] = [];
    const createBodies: TimeSlotCreate[] = [];

    const adapter: AxiosAdapter = async (config) => {
      if (config.url === "/api/v1/auth/me") {
        return { data: PROVIDER_USER, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/profile") {
        return { data: PROFILE, status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/slots" && config.method === "get") {
        return { data: [], status: 200, statusText: "OK", headers: {}, config };
      }
      if (config.url === "/api/v1/provider/slots/generate" && config.method === "post") {
        generateBodies.push(JSON.parse(String(config.data)) as SlotGenerateRequest);
        return {
          data: { created: 18, skipped: 4 },
          status: 201,
          statusText: "Created",
          headers: {},
          config,
        };
      }
      if (config.url === "/api/v1/provider/slots" && config.method === "post") {
        createBodies.push(JSON.parse(String(config.data)) as TimeSlotCreate);
        throw new AxiosError("Overlap", "ERR_BAD_REQUEST", config, undefined, {
          status: 409,
          statusText: "Conflict",
          headers: {},
          config,
          data: { detail: "Kesishish", code: "slot_overlap" },
        });
      }
      throw new Error(`Unexpected request: ${config.method} ${config.url}`);
    };
    apiClient.defaults.adapter = adapter;

    renderSlotsPage();

    expect(await screen.findByText(t("cabinet.slotsEmptyTitle"))).toBeInTheDocument();

    const generateButtons = screen.getAllByRole("button", {
      name: t("cabinet.generateSlotsButton"),
    });
    await user.click(generateButtons[0]!);
    expect(await screen.findByText(t("cabinet.generateSlotsTitle"))).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t("cabinet.generateSlotsSubmit") }));

    await waitFor(() => expect(generateBodies).toHaveLength(1));
    expect(generateBodies[0]?.slot_minutes).toBe(30);
    expect(toastSuccessSpy).toHaveBeenCalledWith(
      t("cabinet.slotsGeneratedToast", { created: 18, skipped: 4 }),
    );

    const createButtons = screen.getAllByRole("button", {
      name: t("cabinet.createSlotButton"),
    });
    await user.click(createButtons[0]!);
    expect(await screen.findByText(t("cabinet.createSlotTitle"))).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(t("cabinet.slotDateLabel")), {
      target: { value: "2099-05-12" },
    });
    fireEvent.change(screen.getByLabelText(t("cabinet.startTimeLabel")), {
      target: { value: "14:00" },
    });
    fireEvent.change(screen.getByLabelText(t("cabinet.endTimeLabel")), {
      target: { value: "14:45" },
    });

    await user.click(screen.getByRole("button", { name: t("cabinet.createSlotSubmit") }));

    await waitFor(() => expect(createBodies).toHaveLength(1));
    expect(createBodies[0]).toEqual({
      start_at: "2099-05-12T14:00:00+05:00",
      end_at: "2099-05-12T14:45:00+05:00",
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      BUSINESS_ERROR_MESSAGES.slot_overlap,
    );
  });
});
