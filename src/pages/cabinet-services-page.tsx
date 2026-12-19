import { useState } from "react";
import { AlertCircle, Briefcase, Clock, Pencil, Plus, Trash2 } from "lucide-react";
import type { ServiceRead } from "@/features/provider-cabinet/api";
import { DeleteServiceDialog } from "@/features/provider-cabinet/components/delete-service-dialog";
import { ServiceFormDialog } from "@/features/provider-cabinet/components/service-form-dialog";
import { useProviderOwnServicesQuery } from "@/features/provider-cabinet/queries";
import { StateMessage } from "@/shared/components/state-message";
import { t } from "@/shared/i18n/uz";
import { formatDuration, formatPrice } from "@/shared/lib/format";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";

export function CabinetServicesPage() {
  const servicesQuery = useProviderOwnServicesQuery();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceRead | null>(null);
  const [deletingService, setDeletingService] = useState<ServiceRead | null>(null);

  const openCreateDialog = () => {
    setEditingService(null);
    setIsFormOpen(true);
  };

  const openEditDialog = (service: ServiceRead) => {
    setEditingService(service);
    setIsFormOpen(true);
  };

  const services = servicesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("cabinet.servicesTitle")}
          </h1>
          <p className="text-muted-foreground text-sm">{t("cabinet.servicesSubtitle")}</p>
        </div>

        <Button
          type="button"
          onClick={openCreateDialog}
          className="gap-1.5 self-start sm:self-auto"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>{t("cabinet.addService")}</span>
        </Button>
      </div>

      {servicesQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Card key={index}>
              <CardHeader className="gap-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardFooter className="justify-between border-t pt-3">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-8 w-24" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : servicesQuery.isError ? (
        <StateMessage
          variant="error"
          icon={AlertCircle}
          title={t("common.errorTitle")}
          description={servicesQuery.error.message}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void servicesQuery.refetch()}
            >
              {t("common.retry")}
            </Button>
          }
        />
      ) : services.length === 0 ? (
        <StateMessage
          variant="empty"
          icon={Briefcase}
          title={t("cabinet.servicesEmptyTitle")}
          description={t("cabinet.servicesEmptyDesc")}
          action={
            <Button type="button" size="sm" onClick={openCreateDialog} className="gap-1.5">
              <Plus className="size-4" aria-hidden="true" />
              <span>{t("cabinet.addService")}</span>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {services.map((service) => (
            <Card key={service.id} className="flex flex-col justify-between">
              <div>
                <CardHeader className="gap-2 pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base sm:text-lg">{service.name}</CardTitle>
                    <Badge
                      variant="outline"
                      className={
                        service.is_active
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-slate-100 text-slate-600"
                      }
                    >
                      {service.is_active
                        ? t("cabinet.serviceActiveBadge")
                        : t("cabinet.serviceInactiveBadge")}
                    </Badge>
                  </div>
                  {service.description ? (
                    <p className="text-muted-foreground text-sm">{service.description}</p>
                  ) : null}
                </CardHeader>

                <CardContent className="flex items-center justify-between gap-2 pb-4 text-sm">
                  <span className="font-semibold">{formatPrice(service.price)}</span>
                  <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                    <Clock className="size-3.5" aria-hidden="true" />
                    <span>{formatDuration(service.duration_minutes)}</span>
                  </span>
                </CardContent>
              </div>

              <CardFooter className="justify-end gap-2 border-t pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEditDialog(service)}
                  className="gap-1.5"
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  <span>{t("common.edit")}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`${t("common.delete")}: ${service.name}`}
                  onClick={() => setDeletingService(service)}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive gap-1.5"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  <span>{t("common.delete")}</span>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <ServiceFormDialog open={isFormOpen} onOpenChange={setIsFormOpen} service={editingService} />

      <DeleteServiceDialog
        service={deletingService}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setDeletingService(null);
          }
        }}
      />
    </div>
  );
}
