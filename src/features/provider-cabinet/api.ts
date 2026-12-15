import { apiClient } from "@/shared/api/client";
import type { components } from "@/shared/api/generated/schema";
import { formatWorkingTime, TASHKENT_OFFSET, toTashkent } from "@/shared/lib/date";

export type ProviderCategory = components["schemas"]["ProviderCategory"];
export type ProviderRead = components["schemas"]["ProviderRead"];
export type ProviderCreate = components["schemas"]["ProviderCreate"];
export type ProviderUpdate = components["schemas"]["ProviderUpdate"];
export type ServiceRead = components["schemas"]["ServiceRead"];
export type ServiceCreate = components["schemas"]["ServiceCreate"];
export type ServiceUpdate = components["schemas"]["ServiceUpdate"];
export type WorkingHoursDayInput = components["schemas"]["WorkingHoursDayInput"];
export type WorkingHoursRead = components["schemas"]["WorkingHoursRead"];
export type WorkingHoursUpdate = components["schemas"]["WorkingHoursUpdate"];
export type SlotStatus = components["schemas"]["SlotStatus"];
export type TimeSlotRead = components["schemas"]["TimeSlotRead"];
export type TimeSlotCreate = components["schemas"]["TimeSlotCreate"];
export type TimeSlotUpdate = components["schemas"]["TimeSlotUpdate"];
export type SlotGenerateRequest = components["schemas"]["SlotGenerateRequest"];
export type SlotGenerateResponse = components["schemas"]["SlotGenerateResponse"];
export type AppointmentStatus = components["schemas"]["AppointmentStatus"];
export type AppointmentClientSummary = components["schemas"]["AppointmentClientSummary"];
export type ProviderAppointmentRead = components["schemas"]["ProviderAppointmentRead"];
export type ProviderAppointmentPage = components["schemas"]["Page_ProviderAppointmentRead_"];
export type ProviderCancelRequest = components["schemas"]["ProviderCancelRequest"];

export const PROVIDER_CATEGORIES: readonly ProviderCategory[] = [
  "barbershop",
  "repair",
  "tutor",
  "other",
];

export const WEEKDAY_INDICES = [0, 1, 2, 3, 4, 5, 6] as const;

export const SLOT_STATUSES: readonly SlotStatus[] = ["available", "booked", "blocked"];

export const PROVIDER_APPOINTMENT_STATUSES: readonly AppointmentStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
];

export const DEFAULT_PROVIDER_APPOINTMENTS_PAGE = 1;
export const DEFAULT_PROVIDER_APPOINTMENTS_PAGE_SIZE = 20;
export const MAX_PROVIDER_APPOINTMENTS_PAGE_SIZE = 100;
export const MAX_SLOT_GENERATE_DAYS = 30;
export const MIN_SLOT_MINUTES = 15;
export const MAX_SLOT_MINUTES = 240;
export const MIN_PROVIDER_CANCEL_REASON_LENGTH = 3;
export const MAX_PROVIDER_CANCEL_REASON_LENGTH = 500;

export type ProviderSlotsParams = {
  date_from?: string;
  date_to?: string;
  status?: SlotStatus;
};

export type NormalizedProviderSlotsParams = {
  date_from?: string;
  date_to?: string;
  status?: SlotStatus;
};

export type ProviderAppointmentsParams = {
  status?: AppointmentStatus;
  date?: string;
  page?: number;
  size?: number;
};

export type NormalizedProviderAppointmentsParams = {
  status?: AppointmentStatus;
  date?: string;
  page: number;
  size: number;
};

function normalizeOptionalText(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function ensureTashkentIso(value: string): string {
  const trimmed = value.trim();
  const parsed = toTashkent(trimmed);

  if (!parsed.isValid()) {
    return trimmed;
  }

  return `${parsed.format("YYYY-MM-DDTHH:mm:ss")}${TASHKENT_OFFSET}`;
}

export function normalizeProviderSlotsParams(
  params: ProviderSlotsParams = {},
): NormalizedProviderSlotsParams {
  const normalized: NormalizedProviderSlotsParams = {};
  const dateFrom = params.date_from?.trim();
  const dateTo = params.date_to?.trim();

  if (dateFrom) {
    normalized.date_from = dateFrom;
  }
  if (dateTo) {
    normalized.date_to = dateTo;
  }
  if (params.status) {
    normalized.status = params.status;
  }

  return normalized;
}

export function normalizeProviderAppointmentsParams(
  params: ProviderAppointmentsParams = {},
): NormalizedProviderAppointmentsParams {
  const page =
    typeof params.page === "number" && Number.isInteger(params.page) && params.page >= 1
      ? params.page
      : DEFAULT_PROVIDER_APPOINTMENTS_PAGE;

  const size =
    typeof params.size === "number" && Number.isInteger(params.size) && params.size >= 1
      ? Math.min(params.size, MAX_PROVIDER_APPOINTMENTS_PAGE_SIZE)
      : DEFAULT_PROVIDER_APPOINTMENTS_PAGE_SIZE;

  const normalized: NormalizedProviderAppointmentsParams = { page, size };

  if (params.status) {
    normalized.status = params.status;
  }

  const trimmedDate = params.date?.trim();
  if (trimmedDate) {
    normalized.date = trimmedDate;
  }

  return normalized;
}

export async function getProviderProfile(): Promise<ProviderRead> {
  const response = await apiClient.get<ProviderRead>("/api/v1/provider/profile");
  return response.data;
}

export async function createProviderProfile(payload: ProviderCreate): Promise<ProviderRead> {
  const body: ProviderCreate = {
    business_name: payload.business_name.trim(),
    category: payload.category,
    description: normalizeOptionalText(payload.description),
    address: payload.address.trim(),
    phone_number: payload.phone_number.trim(),
  };

  const response = await apiClient.post<ProviderRead>("/api/v1/provider/profile", body);
  return response.data;
}

export async function updateProviderProfile(payload: ProviderUpdate): Promise<ProviderRead> {
  const body: ProviderUpdate = {};

  if (payload.business_name !== undefined) {
    body.business_name = payload.business_name?.trim() ?? null;
  }
  if (payload.category !== undefined) {
    body.category = payload.category;
  }
  if (payload.description !== undefined) {
    body.description = normalizeOptionalText(payload.description);
  }
  if (payload.address !== undefined) {
    body.address = payload.address?.trim() ?? null;
  }
  if (payload.phone_number !== undefined) {
    body.phone_number = payload.phone_number?.trim() ?? null;
  }
  if (payload.is_active !== undefined) {
    body.is_active = payload.is_active;
  }

  const response = await apiClient.patch<ProviderRead>("/api/v1/provider/profile", body);
  return response.data;
}

export async function getProviderOwnServices(): Promise<ServiceRead[]> {
  const response = await apiClient.get<ServiceRead[]>("/api/v1/provider/services");
  return response.data;
}

export async function createProviderService(payload: ServiceCreate): Promise<ServiceRead> {
  const body: ServiceCreate = {
    name: payload.name.trim(),
    description: normalizeOptionalText(payload.description),
    price: Math.round(payload.price),
    duration_minutes: Math.round(payload.duration_minutes),
  };

  const response = await apiClient.post<ServiceRead>("/api/v1/provider/services", body);
  return response.data;
}

export async function updateProviderService(
  serviceId: number,
  payload: ServiceUpdate,
): Promise<ServiceRead> {
  const body: ServiceUpdate = {};

  if (payload.name !== undefined) {
    body.name = payload.name?.trim() ?? null;
  }
  if (payload.description !== undefined) {
    body.description = normalizeOptionalText(payload.description);
  }
  if (payload.price !== undefined) {
    body.price = payload.price === null ? null : Math.round(payload.price);
  }
  if (payload.duration_minutes !== undefined) {
    body.duration_minutes =
      payload.duration_minutes === null ? null : Math.round(payload.duration_minutes);
  }
  if (payload.is_active !== undefined) {
    body.is_active = payload.is_active;
  }

  const response = await apiClient.patch<ServiceRead>(
    `/api/v1/provider/services/${serviceId}`,
    body,
  );
  return response.data;
}

export async function deleteProviderService(serviceId: number): Promise<void> {
  await apiClient.delete(`/api/v1/provider/services/${serviceId}`);
}

export async function getProviderWorkingHours(): Promise<WorkingHoursRead[]> {
  const response = await apiClient.get<WorkingHoursRead[]>("/api/v1/provider/working-hours");
  return response.data;
}

export async function updateProviderWorkingHours(
  payload: WorkingHoursUpdate,
): Promise<WorkingHoursRead[]> {
  const body: WorkingHoursUpdate = {
    days: payload.days.map((day) => ({
      weekday: day.weekday,
      is_day_off: day.is_day_off,
      start_time: day.is_day_off ? null : formatWorkingTime(day.start_time) || null,
      end_time: day.is_day_off ? null : formatWorkingTime(day.end_time) || null,
    })),
  };

  const response = await apiClient.put<WorkingHoursRead[]>("/api/v1/provider/working-hours", body);
  return response.data;
}

export async function getProviderSlots(params: ProviderSlotsParams = {}): Promise<TimeSlotRead[]> {
  const queryParams = normalizeProviderSlotsParams(params);
  const response = await apiClient.get<TimeSlotRead[]>("/api/v1/provider/slots", {
    params: queryParams,
  });
  return response.data;
}

export async function createProviderSlot(payload: TimeSlotCreate): Promise<TimeSlotRead> {
  const body: TimeSlotCreate = {
    start_at: ensureTashkentIso(payload.start_at),
    end_at: ensureTashkentIso(payload.end_at),
  };

  const response = await apiClient.post<TimeSlotRead>("/api/v1/provider/slots", body);
  return response.data;
}

export async function generateProviderSlots(
  payload: SlotGenerateRequest,
): Promise<SlotGenerateResponse> {
  const body: SlotGenerateRequest = {
    date_from: payload.date_from.trim(),
    date_to: payload.date_to.trim(),
    slot_minutes: Math.round(payload.slot_minutes),
  };

  const response = await apiClient.post<SlotGenerateResponse>(
    "/api/v1/provider/slots/generate",
    body,
  );
  return response.data;
}

export async function updateProviderSlot(
  slotId: number,
  payload: TimeSlotUpdate,
): Promise<TimeSlotRead> {
  const body: TimeSlotUpdate = {
    status: payload.status,
  };

  const response = await apiClient.patch<TimeSlotRead>(`/api/v1/provider/slots/${slotId}`, body);
  return response.data;
}

export async function deleteProviderSlot(slotId: number): Promise<void> {
  await apiClient.delete(`/api/v1/provider/slots/${slotId}`);
}

export async function getProviderAppointments(
  params: ProviderAppointmentsParams = {},
): Promise<ProviderAppointmentPage> {
  const queryParams = normalizeProviderAppointmentsParams(params);
  const response = await apiClient.get<ProviderAppointmentPage>("/api/v1/provider/appointments", {
    params: queryParams,
  });
  return response.data;
}

export async function confirmProviderAppointment(
  appointmentId: number,
): Promise<ProviderAppointmentRead> {
  const response = await apiClient.post<ProviderAppointmentRead>(
    `/api/v1/provider/appointments/${appointmentId}/confirm`,
  );
  return response.data;
}

export async function cancelProviderAppointment(
  appointmentId: number,
  payload: ProviderCancelRequest,
): Promise<ProviderAppointmentRead> {
  const body: ProviderCancelRequest = {
    reason: payload.reason.trim(),
  };

  const response = await apiClient.post<ProviderAppointmentRead>(
    `/api/v1/provider/appointments/${appointmentId}/cancel`,
    body,
  );
  return response.data;
}
