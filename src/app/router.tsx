import { useState } from "react";
import {
  createBrowserRouter,
  createMemoryRouter,
  RouterProvider,
  type RouteObject,
} from "react-router";
import { CabinetLayout } from "@/app/layouts/cabinet-layout";
import { ClientLayout } from "@/app/layouts/client-layout";
import { PublicLayout } from "@/app/layouts/public-layout";
import { RequireAuth, RequireGuest, RequireRole } from "@/features/auth/components/guards";
import { RequireProviderProfile } from "@/features/provider-cabinet/components/require-provider-profile";
import { AppointmentDetailPage } from "@/pages/appointment-detail-page";
import { CabinetAppointmentsPage } from "@/pages/cabinet-appointments-page";
import { CabinetDashboardPage } from "@/pages/cabinet-dashboard-page";
import { CabinetProfilePage } from "@/pages/cabinet-profile-page";
import { CabinetServicesPage } from "@/pages/cabinet-services-page";
import { CabinetSlotsPage } from "@/pages/cabinet-slots-page";
import { CabinetWorkingHoursPage } from "@/pages/cabinet-working-hours-page";
import { CatalogPage } from "@/pages/catalog-page";
import { LoginPage } from "@/pages/login-page";
import { MyAppointmentsPage } from "@/pages/my-appointments-page";
import { NotFoundPage } from "@/pages/not-found-page";
import { ProviderDetailPage } from "@/pages/provider-detail-page";
import { RegisterPage } from "@/pages/register-page";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { Card, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";

type PlaceholderProps = {
  titleKey: TranslationKey;
};

function RoutePlaceholder({ titleKey }: PlaceholderProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t(titleKey)}</CardTitle>
        <CardDescription>{t("placeholders.comingSoon")}</CardDescription>
      </CardHeader>
    </Card>
  );
}

const ROUTES: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <CatalogPage /> },
      { path: "/providers/:providerId", element: <ProviderDetailPage /> },
      {
        element: <RequireGuest />,
        children: [
          { path: "/login", element: <LoginPage /> },
          { path: "/register", element: <RegisterPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <ClientLayout />,
        children: [
          { path: "/settings", element: <RoutePlaceholder titleKey="placeholders.settings" /> },
          {
            element: <RequireRole role="client" />,
            children: [
              { path: "/me/appointments", element: <MyAppointmentsPage /> },
              { path: "/me/appointments/:appointmentId", element: <AppointmentDetailPage /> },
            ],
          },
        ],
      },
      {
        element: <RequireRole role="provider" />,
        children: [
          {
            element: <CabinetLayout />,
            children: [
              { path: "/cabinet", element: <CabinetDashboardPage /> },
              { path: "/cabinet/profile", element: <CabinetProfilePage /> },
              {
                element: <RequireProviderProfile />,
                children: [
                  { path: "/cabinet/services", element: <CabinetServicesPage /> },
                  { path: "/cabinet/working-hours", element: <CabinetWorkingHoursPage /> },
                  { path: "/cabinet/slots", element: <CabinetSlotsPage /> },
                  { path: "/cabinet/appointments", element: <CabinetAppointmentsPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

type Props = {
  initialEntries?: string[];
};

export function AppRouter({ initialEntries }: Props) {
  const [router] = useState(() =>
    initialEntries ? createMemoryRouter(ROUTES, { initialEntries }) : createBrowserRouter(ROUTES),
  );

  return <RouterProvider router={router} />;
}
