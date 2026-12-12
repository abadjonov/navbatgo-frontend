import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/shared/api/errors";
import { appointmentQueryKeys, catalogQueryKeys } from "@/shared/api/query-keys";
import {
  cancelClientAppointment,
  getAppointmentDetail,
  getMyAppointments,
  normalizeMyAppointmentsParams,
  type AppointmentPage,
  type AppointmentRead,
  type MyAppointmentsParams,
  type NormalizedMyAppointmentsParams,
} from "./api";

const CANCEL_REFETCH_CODES: ReadonlySet<string> = new Set([
  "appointment_started",
  "invalid_status_transition",
]);

function isValidAppointmentId(id: number | null): id is number {
  return typeof id === "number" && Number.isInteger(id) && id >= 1;
}

export const appointmentKeys = {
  ...appointmentQueryKeys,
  my: (params: NormalizedMyAppointmentsParams) =>
    [...appointmentQueryKeys.myAll(), params] as const,
};

export function useMyAppointmentsQuery(params: MyAppointmentsParams = {}) {
  const normalizedParams = normalizeMyAppointmentsParams(params);

  return useQuery<AppointmentPage, ApiError>({
    queryKey: appointmentKeys.my(normalizedParams),
    queryFn: () => getMyAppointments(normalizedParams),
    placeholderData: keepPreviousData,
  });
}

export function useAppointmentDetailQuery(appointmentId: number | null) {
  const validId = isValidAppointmentId(appointmentId);

  return useQuery<AppointmentRead, ApiError>({
    queryKey: appointmentKeys.detail(validId ? appointmentId : 0),
    queryFn: () => getAppointmentDetail(validId ? appointmentId : 0),
    enabled: validId,
    retry: (failureCount, error) => error.status !== 404 && failureCount < 1,
  });
}

export type CancelClientAppointmentInput = {
  appointmentId: number;
  reason?: string | null;
};

export function useCancelClientAppointmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<AppointmentRead, ApiError, CancelClientAppointmentInput>({
    mutationFn: ({ appointmentId, reason }) =>
      cancelClientAppointment(appointmentId, reason ? { reason } : null),
    onSuccess: async (updated) => {
      queryClient.setQueryData(appointmentKeys.detail(updated.id), updated);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: appointmentKeys.myAll() }),
        queryClient.invalidateQueries({
          queryKey: catalogQueryKeys.providerSlots(updated.provider.id),
        }),
      ]);
    },
    onError: async (error, variables) => {
      if (!error.code || !CANCEL_REFETCH_CODES.has(error.code)) {
        return;
      }

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: appointmentKeys.detail(variables.appointmentId),
        }),
        queryClient.invalidateQueries({ queryKey: appointmentKeys.myAll() }),
      ]);
    },
  });
}
