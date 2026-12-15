import { useState } from "react";
import { AlertCircle, AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { isApiError } from "@/shared/api/errors";
import { t } from "@/shared/i18n/uz";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";
import type { ServiceRead } from "../api";
import { useDeleteProviderServiceMutation, useUpdateProviderServiceMutation } from "../queries";

type Props = {
  service: ServiceRead | null;
  onOpenChange: (open: boolean) => void;
};

export function DeleteServiceDialog({ service, onOpenChange }: Props) {
  const deleteMutation = useDeleteProviderServiceMutation();
  const updateMutation = useUpdateProviderServiceMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasAppointmentsConflict, setHasAppointmentsConflict] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setErrorMessage(null);
      setHasAppointmentsConflict(false);
    }
    onOpenChange(nextOpen);
  };

  const handleDelete = async () => {
    if (!service) {
      return;
    }

    setErrorMessage(null);

    try {
      await deleteMutation.mutateAsync(service.id);
      toast.success(t("cabinet.serviceDeleted"));
      handleOpenChange(false);
    } catch (error: unknown) {
      if (isApiError(error)) {
        setErrorMessage(error.message);
        if (error.code === "service_has_appointments") {
          setHasAppointmentsConflict(true);
        }
        return;
      }
      setErrorMessage(t("errors.http.serverOrNetwork"));
    }
  };

  const handleDeactivate = async () => {
    if (!service) {
      return;
    }

    setErrorMessage(null);

    try {
      await updateMutation.mutateAsync({
        serviceId: service.id,
        payload: { is_active: false },
      });
      toast.success(t("cabinet.serviceDeactivated"));
      handleOpenChange(false);
    } catch (error: unknown) {
      if (isApiError(error)) {
        setErrorMessage(error.message);
        return;
      }
      setErrorMessage(t("errors.http.serverOrNetwork"));
    }
  };

  const isBusy = deleteMutation.isPending || updateMutation.isPending;

  return (
    <AlertDialog open={Boolean(service)} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {hasAppointmentsConflict
              ? t("cabinet.deactivateInsteadTitle")
              : t("cabinet.deleteServiceTitle")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {hasAppointmentsConflict
              ? t("cabinet.deactivateInsteadDesc")
              : t("cabinet.deleteServiceDesc", { name: service?.name ?? "" })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {errorMessage ? (
          <div
            role="alert"
            className={
              hasAppointmentsConflict
                ? "flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
                : "border-destructive/50 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border p-3 text-sm"
            }
          >
            {hasAppointmentsConflict ? (
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            )}
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isBusy}>{t("common.cancel")}</AlertDialogCancel>

          {hasAppointmentsConflict ? (
            <Button type="button" disabled={isBusy} onClick={() => void handleDeactivate()}>
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>{t("common.loading")}</span>
                </>
              ) : (
                t("cabinet.deactivateServiceButton")
              )}
            </Button>
          ) : (
            <Button
              type="button"
              variant="destructive"
              disabled={isBusy}
              onClick={() => void handleDelete()}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>{t("common.loading")}</span>
                </>
              ) : (
                t("cabinet.deleteServiceConfirm")
              )}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
