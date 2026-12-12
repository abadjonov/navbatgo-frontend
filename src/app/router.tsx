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
import { CatalogPage } from "@/pages/catalog-page";
import { LoginPage } from "@/pages/login-page";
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
              {
                path: "/me/appointments",
                element: <RoutePlaceholder titleKey="placeholders.myAppointments" />,
              },
              {
                path: "/me/appointments/:appointmentId",
                element: <RoutePlaceholder titleKey="placeholders.appointmentDetail" />,
              },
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
              {
                path: "/cabinet",
                element: <RoutePlaceholder titleKey="placeholders.cabinetDashboard" />,
              },
              {
                path: "/cabinet/profile",
                element: <RoutePlaceholder titleKey="placeholders.cabinetProfile" />,
              },
              {
                path: "/cabinet/services",
                element: <RoutePlaceholder titleKey="placeholders.cabinetServices" />,
              },
              {
                path: "/cabinet/working-hours",
                element: <RoutePlaceholder titleKey="placeholders.cabinetWorkingHours" />,
              },
              {
                path: "/cabinet/slots",
                element: <RoutePlaceholder titleKey="placeholders.cabinetSlots" />,
              },
              {
                path: "/cabinet/appointments",
                element: <RoutePlaceholder titleKey="placeholders.cabinetAppointments" />,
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
