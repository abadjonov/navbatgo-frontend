import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/shared/api/errors";
import {
  appointmentQueryKeys,
  catalogQueryKeys,
  providerCabinetQueryKeys,
} from "@/shared/api/query-keys";
import {
  cancelProviderAppointment,
  confirmProviderAppointment,
  createProviderProfile,
  createProviderService,
  createProviderSlot,
  deleteProviderService,
  deleteProviderSlot,
  generateProviderSlots,
  getProviderAppointments,
  getProviderOwnServices,
  getProviderProfile,
  getProviderSlots,
  getProviderWorkingHours,
  normalizeProviderAppointmentsParams,
  normalizeProviderSlotsParams,
  updateProviderProfile,
  updateProviderService,
  updateProviderSlot,
  updateProviderWorkingHours,
  type NormalizedProviderAppointmentsParams,
  type NormalizedProviderSlotsParams,
  type ProviderAppointmentPage,
  type ProviderAppointmentRead,
  type ProviderAppointmentsParams,
  type ProviderCancelRequest,
  type ProviderCreate,
  type ProviderRead,
  type ProviderSlotsParams,
  type ProviderUpdate,
  type ServiceCreate,
  type ServiceRead,
  type ServiceUpdate,
  type SlotGenerateRequest,
  type SlotGenerateResponse,
  type TimeSlotCreate,
  type TimeSlotRead,
  type TimeSlotUpdate,
  type WorkingHoursRead,
  type WorkingHoursUpdate,
} from "./api";

const APPOINTMENT_REFETCH_CODES: ReadonlySet<string> = new Set([
  "appointment_started",
  "invalid_status_transition",
]);

export const providerCabinetKeys = {
  ...providerCabinetQueryKeys,
  slotsList: (params: NormalizedProviderSlotsParams) =>
    [...providerCabinetQueryKeys.slots(), params] as const,
  appointmentsList: (params: NormalizedProviderAppointmentsParams) =>
    [...providerCabinetQueryKeys.appointments(), params] as const,
};

function shouldRetryProviderQuery(failureCount: number, error: ApiError): boolean {
  return error.status !== 400 && error.status !== 403 && error.status !== 404 && failureCount < 1;
}

async function invalidateProviderAndCatalogSlots(
  queryClient: ReturnType<typeof useQueryClient>,
  providerId?: number,
): Promise<void> {
  const resolvedProviderId =
    providerId ?? queryClient.getQueryData<ProviderRead>(providerCabinetKeys.profile())?.id;
  const tasks: Array<Promise<void>> = [
    queryClient.invalidateQueries({ queryKey: providerCabinetKeys.slots() }),
  ];

  if (resolvedProviderId !== undefined) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: catalogQueryKeys.providerSlots(resolvedProviderId),
      }),
    );
  }

  await Promise.all(tasks);
}

export function useProviderProfileQuery(options?: { enabled?: boolean }) {
  return useQuery<ProviderRead, ApiError>({
    queryKey: providerCabinetKeys.profile(),
    queryFn: getProviderProfile,
    enabled: options?.enabled ?? true,
    retry: shouldRetryProviderQuery,
  });
}

export function useCreateProviderProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation<ProviderRead, ApiError, ProviderCreate>({
    mutationFn: createProviderProfile,
    onSuccess: async (profile) => {
      queryClient.setQueryData(providerCabinetKeys.profile(), profile);
      await queryClient.invalidateQueries({ queryKey: catalogQueryKeys.providers() });
    },
    onError: async (error) => {
      if (error.code === "profile_exists") {
        await queryClient.invalidateQueries({ queryKey: providerCabinetKeys.profile() });
      }
    },
  });
}

export function useUpdateProviderProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation<ProviderRead, ApiError, ProviderUpdate>({
    mutationFn: updateProviderProfile,
    onSuccess: async (profile) => {
      queryClient.setQueryData(providerCabinetKeys.profile(), profile);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: catalogQueryKeys.providers() }),
        queryClient.invalidateQueries({ queryKey: catalogQueryKeys.providerDetail(profile.id) }),
      ]);
    },
  });
}

export function useProviderOwnServicesQuery(options?: { enabled?: boolean }) {
  return useQuery<ServiceRead[], ApiError>({
    queryKey: providerCabinetKeys.services(),
    queryFn: getProviderOwnServices,
    enabled: options?.enabled ?? true,
    retry: shouldRetryProviderQuery,
  });
}

export function useCreateProviderServiceMutation() {
  const queryClient = useQueryClient();

  return useMutation<ServiceRead, ApiError, ServiceCreate>({
    mutationFn: createProviderService,
    onSuccess: async (service) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: providerCabinetKeys.services() }),
        queryClient.invalidateQueries({
          queryKey: catalogQueryKeys.providerServices(service.provider_id),
        }),
      ]);
    },
  });
}

export type UpdateProviderServiceInput = {
  serviceId: number;
  payload: ServiceUpdate;
};

export function useUpdateProviderServiceMutation() {
  const queryClient = useQueryClient();

  return useMutation<ServiceRead, ApiError, UpdateProviderServiceInput>({
    mutationFn: ({ serviceId, payload }) => updateProviderService(serviceId, payload),
    onSuccess: async (service) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: providerCabinetKeys.services() }),
        queryClient.invalidateQueries({
          queryKey: catalogQueryKeys.providerServices(service.provider_id),
        }),
      ]);
    },
  });
}

export function useDeleteProviderServiceMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    mutationFn: deleteProviderService,
    onSuccess: async () => {
      const cachedProfile = queryClient.getQueryData<ProviderRead>(providerCabinetKeys.profile());
      const tasks: Array<Promise<void>> = [
        queryClient.invalidateQueries({ queryKey: providerCabinetKeys.services() }),
      ];

      if (cachedProfile) {
        tasks.push(
          queryClient.invalidateQueries({
            queryKey: catalogQueryKeys.providerServices(cachedProfile.id),
          }),
        );
      }

      await Promise.all(tasks);
    },
  });
}

export function useProviderWorkingHoursQuery(options?: { enabled?: boolean }) {
  return useQuery<WorkingHoursRead[], ApiError>({
    queryKey: providerCabinetKeys.workingHours(),
    queryFn: getProviderWorkingHours,
    enabled: options?.enabled ?? true,
    retry: shouldRetryProviderQuery,
  });
}

export function useUpdateWorkingHoursMutation() {
  const queryClient = useQueryClient();

  return useMutation<WorkingHoursRead[], ApiError, WorkingHoursUpdate>({
    mutationFn: updateProviderWorkingHours,
    onSuccess: (days) => {
      queryClient.setQueryData(providerCabinetKeys.workingHours(), days);
    },
  });
}

export function useProviderSlotsQuery(
  params: ProviderSlotsParams = {},
  options?: { enabled?: boolean },
) {
  const normalizedParams = normalizeProviderSlotsParams(params);

  return useQuery<TimeSlotRead[], ApiError>({
    queryKey: providerCabinetKeys.slotsList(normalizedParams),
    queryFn: () => getProviderSlots(normalizedParams),
    enabled: options?.enabled ?? true,
    retry: shouldRetryProviderQuery,
  });
}

export function useCreateProviderSlotMutation() {
  const queryClient = useQueryClient();

  return useMutation<TimeSlotRead, ApiError, TimeSlotCreate>({
    mutationFn: createProviderSlot,
    onSuccess: async (slot) => {
      await invalidateProviderAndCatalogSlots(queryClient, slot.provider_id);
    },
  });
}

export function useGenerateProviderSlotsMutation() {
  const queryClient = useQueryClient();

  return useMutation<SlotGenerateResponse, ApiError, SlotGenerateRequest>({
    mutationFn: generateProviderSlots,
    onSuccess: async () => {
      await invalidateProviderAndCatalogSlots(queryClient);
    },
  });
}

export type UpdateProviderSlotInput = {
  slotId: number;
  payload: TimeSlotUpdate;
};

export function useUpdateProviderSlotMutation() {
  const queryClient = useQueryClient();

  return useMutation<TimeSlotRead, ApiError, UpdateProviderSlotInput>({
    mutationFn: ({ slotId, payload }) => updateProviderSlot(slotId, payload),
    onSuccess: async (slot) => {
      await invalidateProviderAndCatalogSlots(queryClient, slot.provider_id);
    },
    onError: async (error) => {
      if (error.code === "slot_booked") {
        await queryClient.invalidateQueries({ queryKey: providerCabinetKeys.slots() });
      }
    },
  });
}

export function useDeleteProviderSlotMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    mutationFn: deleteProviderSlot,
    onSuccess: async () => {
      await invalidateProviderAndCatalogSlots(queryClient);
    },
    onError: async (error) => {
      if (error.code === "slot_booked") {
        await queryClient.invalidateQueries({ queryKey: providerCabinetKeys.slots() });
      }
    },
  });
}

export function useProviderAppointmentsQuery(
  params: ProviderAppointmentsParams = {},
  options?: { enabled?: boolean },
) {
  const normalizedParams = normalizeProviderAppointmentsParams(params);

  return useQuery<ProviderAppointmentPage, ApiError>({
    queryKey: providerCabinetKeys.appointmentsList(normalizedParams),
    queryFn: () => getProviderAppointments(normalizedParams),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
    retry: shouldRetryProviderQuery,
  });
}

export function useConfirmProviderAppointmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<ProviderAppointmentRead, ApiError, number>({
    mutationFn: confirmProviderAppointment,
    onSuccess: async (updated) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: providerCabinetKeys.appointments() }),
        queryClient.invalidateQueries({ queryKey: appointmentQueryKeys.myAll() }),
        queryClient.invalidateQueries({ queryKey: appointmentQueryKeys.detail(updated.id) }),
      ]);
    },
    onError: async (error) => {
      if (error.code && APPOINTMENT_REFETCH_CODES.has(error.code)) {
        await queryClient.invalidateQueries({ queryKey: providerCabinetKeys.appointments() });
      }
    },
  });
}

export type CancelProviderAppointmentInput = {
  appointmentId: number;
  payload: ProviderCancelRequest;
};

export function useCancelProviderAppointmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<ProviderAppointmentRead, ApiError, CancelProviderAppointmentInput>({
    mutationFn: ({ appointmentId, payload }) => cancelProviderAppointment(appointmentId, payload),
    onSuccess: async (updated) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: providerCabinetKeys.appointments() }),
        invalidateProviderAndCatalogSlots(queryClient, updated.provider.id),
        queryClient.invalidateQueries({ queryKey: appointmentQueryKeys.myAll() }),
        queryClient.invalidateQueries({ queryKey: appointmentQueryKeys.detail(updated.id) }),
      ]);
    },
    onError: async (error) => {
      if (error.code && APPOINTMENT_REFETCH_CODES.has(error.code)) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: providerCabinetKeys.appointments() }),
          queryClient.invalidateQueries({ queryKey: providerCabinetKeys.slots() }),
        ]);
      }
    },
  });
}
