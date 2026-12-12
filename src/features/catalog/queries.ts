import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/shared/api/errors";
import {
  getProviderDetail,
  getProviders,
  getProviderServices,
  getProviderSlots,
  normalizeProvidersListParams,
  normalizeProviderSlotsParams,
  type NormalizedProvidersListParams,
  type ProviderPage,
  type ProviderRead,
  type ProvidersListParams,
  type ProviderSlotsParams,
  type PublicTimeSlotRead,
  type ServiceRead,
} from "./api";

function isValidProviderId(providerId: number | null): providerId is number {
  return typeof providerId === "number" && Number.isInteger(providerId) && providerId >= 1;
}

export const catalogKeys = {
  all: ["catalog"] as const,
  providers: () => [...catalogKeys.all, "providers"] as const,
  providerList: (params: NormalizedProvidersListParams) =>
    [...catalogKeys.providers(), "list", params] as const,
  providerDetail: (providerId: number) =>
    [...catalogKeys.providers(), "detail", providerId] as const,
  providerServices: (providerId: number) =>
    [...catalogKeys.providers(), "services", providerId] as const,
  providerSlots: (providerId: number) => [...catalogKeys.providers(), "slots", providerId] as const,
  providerSlotsByFilter: (providerId: number, params: ProviderSlotsParams) =>
    [...catalogKeys.providerSlots(providerId), params] as const,
};

export function useProvidersQuery(params: ProvidersListParams = {}) {
  const normalizedParams = normalizeProvidersListParams(params);

  return useQuery<ProviderPage, ApiError>({
    queryKey: catalogKeys.providerList(normalizedParams),
    queryFn: () => getProviders(normalizedParams),
    placeholderData: keepPreviousData,
  });
}

export function useProviderDetailQuery(providerId: number | null) {
  const validId = isValidProviderId(providerId);

  return useQuery<ProviderRead, ApiError>({
    queryKey: catalogKeys.providerDetail(validId ? providerId : 0),
    queryFn: () => getProviderDetail(validId ? providerId : 0),
    enabled: validId,
    retry: (failureCount, error) => error.status !== 404 && failureCount < 1,
  });
}

export function useProviderServicesQuery(providerId: number | null) {
  const validId = isValidProviderId(providerId);

  return useQuery<ServiceRead[], ApiError>({
    queryKey: catalogKeys.providerServices(validId ? providerId : 0),
    queryFn: () => getProviderServices(validId ? providerId : 0),
    enabled: validId,
    retry: (failureCount, error) => error.status !== 404 && failureCount < 1,
  });
}

export function useProviderSlotsQuery(
  providerId: number | null,
  params: ProviderSlotsParams = {},
  options?: { enabled?: boolean },
) {
  const validId = isValidProviderId(providerId);
  const normalizedParams = normalizeProviderSlotsParams(params);

  return useQuery<PublicTimeSlotRead[], ApiError>({
    queryKey: catalogKeys.providerSlotsByFilter(validId ? providerId : 0, normalizedParams),
    queryFn: () => getProviderSlots(validId ? providerId : 0, normalizedParams),
    enabled: validId && (options?.enabled ?? true),
    retry: (failureCount, error) =>
      error.status !== 400 && error.status !== 404 && failureCount < 1,
  });
}
