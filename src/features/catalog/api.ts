import { apiClient } from "@/shared/api/client";
import type { components } from "@/shared/api/generated/schema";

export type ProviderCategory = components["schemas"]["ProviderCategory"];
export type ProviderRead = components["schemas"]["ProviderRead"];
export type ProviderPage = components["schemas"]["Page_ProviderRead_"];
export type ServiceRead = components["schemas"]["ServiceRead"];
export type PublicTimeSlotRead = components["schemas"]["PublicTimeSlotRead"];

export const DEFAULT_CATALOG_PAGE = 1;
export const DEFAULT_CATALOG_PAGE_SIZE = 20;
export const MAX_CATALOG_PAGE_SIZE = 100;
export const MAX_CATALOG_SEARCH_LENGTH = 100;

export const PROVIDER_CATEGORIES: readonly ProviderCategory[] = [
  "barbershop",
  "repair",
  "tutor",
  "other",
];

export type ProvidersListParams = {
  category?: ProviderCategory;
  search?: string;
  page?: number;
  size?: number;
};

export type NormalizedProvidersListParams = {
  category?: ProviderCategory;
  search?: string;
  page: number;
  size: number;
};

export type ProviderSlotsParams = {
  date?: string;
  service_id?: number;
};

export function normalizeProvidersListParams(
  params: ProvidersListParams = {},
): NormalizedProvidersListParams {
  const page =
    typeof params.page === "number" && Number.isInteger(params.page) && params.page >= 1
      ? params.page
      : DEFAULT_CATALOG_PAGE;

  const size =
    typeof params.size === "number" && Number.isInteger(params.size) && params.size >= 1
      ? Math.min(params.size, MAX_CATALOG_PAGE_SIZE)
      : DEFAULT_CATALOG_PAGE_SIZE;

  const trimmedSearch = params.search?.trim();
  const search = trimmedSearch ? trimmedSearch.slice(0, MAX_CATALOG_SEARCH_LENGTH) : undefined;

  const normalized: NormalizedProvidersListParams = { page, size };

  if (params.category) {
    normalized.category = params.category;
  }
  if (search) {
    normalized.search = search;
  }

  return normalized;
}

export function normalizeProviderSlotsParams(
  params: ProviderSlotsParams = {},
): ProviderSlotsParams {
  const normalized: ProviderSlotsParams = {};
  const trimmedDate = params.date?.trim();

  if (trimmedDate) {
    normalized.date = trimmedDate;
  }
  if (
    typeof params.service_id === "number" &&
    Number.isInteger(params.service_id) &&
    params.service_id >= 1
  ) {
    normalized.service_id = params.service_id;
  }

  return normalized;
}

export async function getProviders(params: ProvidersListParams = {}): Promise<ProviderPage> {
  const queryParams = normalizeProvidersListParams(params);
  const response = await apiClient.get<ProviderPage>("/api/v1/providers", {
    params: queryParams,
  });
  return response.data;
}

export async function getProviderDetail(providerId: number): Promise<ProviderRead> {
  const response = await apiClient.get<ProviderRead>(`/api/v1/providers/${providerId}`);
  return response.data;
}

export async function getProviderServices(providerId: number): Promise<ServiceRead[]> {
  const response = await apiClient.get<ServiceRead[]>(`/api/v1/providers/${providerId}/services`);
  return response.data;
}

export async function getProviderSlots(
  providerId: number,
  params: ProviderSlotsParams = {},
): Promise<PublicTimeSlotRead[]> {
  const queryParams = normalizeProviderSlotsParams(params);
  const response = await apiClient.get<PublicTimeSlotRead[]>(
    `/api/v1/providers/${providerId}/slots`,
    { params: queryParams },
  );
  return response.data;
}
