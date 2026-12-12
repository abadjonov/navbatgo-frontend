import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/app/router";
import { t } from "@/shared/i18n/uz";

describe("AppRouter and layouts", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders catalog route inside PublicLayout", () => {
    render(
      <AppProviders>
        <AppRouter initialEntries={["/"]} />
      </AppProviders>,
    );

    expect(screen.getByText(t("placeholders.catalog"))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("nav.login") })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: t("nav.register") })).toHaveAttribute(
      "href",
      "/register",
    );
  });

  it("renders client route inside ClientLayout", () => {
    render(
      <AppProviders>
        <AppRouter initialEntries={["/me/appointments"]} />
      </AppProviders>,
    );

    expect(screen.getAllByText(t("placeholders.myAppointments")).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: t("nav.settings") })[0]).toHaveAttribute(
      "href",
      "/settings",
    );
  });

  it("renders cabinet route inside CabinetLayout and toggles mobile menu", async () => {
    const user = userEvent.setup();

    render(
      <AppProviders>
        <AppRouter initialEntries={["/cabinet"]} />
      </AppProviders>,
    );

    expect(screen.getByText(t("placeholders.cabinetDashboard"))).toBeInTheDocument();

    const openButton = screen.getByRole("button", { name: t("nav.openMenu") });
    await user.click(openButton);
    expect(screen.getByRole("button", { name: t("nav.closeMenu") })).toBeInTheDocument();
  });

  it("renders 404 NotFoundPage for unknown paths", () => {
    render(
      <AppProviders>
        <AppRouter initialEntries={["/mavjud-bolmagan-sahifa"]} />
      </AppProviders>,
    );

    expect(screen.getByText(t("notFound.code"))).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: t("notFound.title") })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("notFound.backHome") })).toHaveAttribute("href", "/");
  });
});
