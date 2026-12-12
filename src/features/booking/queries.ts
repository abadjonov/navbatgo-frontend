import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/shared/api/errors";
import { appointmentQueryKeys, catalogQueryKeys } from "@/shared/api/query-keys";
import { createAppointment, type AppointmentCreate, type AppointmentRead } from "./api";

export const BOOKING_SLOT_REFETCH_CODES: ReadonlySet<string> = new Set([
  "slot_not_available",
  "slot_in_past",
  "service_too_long",
  "service_inactive",
  "slot_not_found",
]);

const BOOKING_SERVICE_REFETCH_CODES: ReadonlySet<string> = new Set([
  "service_inactive",
  "slot_service_mismatch",
]);

export function useCreateAppointmentMutation(options?: { providerId?: number }) {
  const queryClient = useQueryClient();

  return useMutation<AppointmentRead, ApiError, AppointmentCreate>({
    mutationFn: createAppointment,
    onSuccess: async (appointment) => {
      queryClient.setQueryData(appointmentQueryKeys.detail(appointment.id), appointment);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: appointmentQueryKeys.myAll() }),
        queryClient.invalidateQueries({
          queryKey: catalogQueryKeys.providerSlots(appointment.provider.id),
        }),
      ]);
    },
    onError: async (error) => {
      const providerId = options?.providerId;
      if (!providerId || !error.code) {
        return;
      }

      const tasks: Array<Promise<void>> = [];
      if (BOOKING_SLOT_REFETCH_CODES.has(error.code)) {
        tasks.push(
          queryClient.invalidateQueries({ queryKey: catalogQueryKeys.providerSlots(providerId) }),
        );
      }
      if (BOOKING_SERVICE_REFETCH_CODES.has(error.code)) {
        tasks.push(
          queryClient.invalidateQueries({
            queryKey: catalogQueryKeys.providerServices(providerId),
          }),
        );
      }

      if (tasks.length > 0) {
        await Promise.all(tasks);
      }
    },
  });
}
