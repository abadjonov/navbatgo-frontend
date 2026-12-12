import { apiClient } from "@/shared/api/client";
import type { components } from "@/shared/api/generated/schema";

export type AppointmentRead = components["schemas"]["AppointmentRead"];
export type AppointmentPage = components["schemas"]["Page_AppointmentRead_"];
export type AppointmentStatus = components["schemas"]["AppointmentStatus"];
export type CancelledBy = components["schemas"]["CancelledBy"];
export type ClientCancelRequest = components["schemas"]["ClientCancelRequest"];

export const DEFAULT_APPOINTMENTS_PAGE = 1;
export const DEFAULT_APPOINTMENTS_PAGE_SIZE = 20;
export const MAX_APPOINTMENTS_PAGE_SIZE = 100;
export const MAX_CANCEL_REASON_LENGTH = 500;

export const APPOINTMENT_STATUSES: readonly AppointmentStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
];

export type MyAppointmentsParams = {
  status?: AppointmentStatus;
  page?: number;
  size?: number;
};

export type NormalizedMyAppointmentsParams = {
  status?: AppointmentStatus;
  page: number;
  size: number;
};

export function normalizeMyAppointmentsParams(
  params: MyAppointmentsParams = {},
): NormalizedMyAppointmentsParams {
  const page =
    typeof params.page === "number" && Number.isInteger(params.page) && params.page >= 1
      ? params.page
      : DEFAULT_APPOINTMENTS_PAGE;

  const size =
    typeof params.size === "number" && Number.isInteger(params.size) && params.size >= 1
      ? Math.min(params.size, MAX_APPOINTMENTS_PAGE_SIZE)
      : DEFAULT_APPOINTMENTS_PAGE_SIZE;

  const normalized: NormalizedMyAppointmentsParams = { page, size };

  if (params.status) {
    normalized.status = params.status;
  }

  return normalized;
}

export async function getMyAppointments(
  params: MyAppointmentsParams = {},
): Promise<AppointmentPage> {
  const queryParams = normalizeMyAppointmentsParams(params);
  const response = await apiClient.get<AppointmentPage>("/api/v1/appointments/my", {
    params: queryParams,
  });
  return response.data;
}

export async function getAppointmentDetail(appointmentId: number): Promise<AppointmentRead> {
  const response = await apiClient.get<AppointmentRead>(`/api/v1/appointments/${appointmentId}`);
  return response.data;
}

export async function cancelClientAppointment(
  appointmentId: number,
  payload?: ClientCancelRequest | null,
): Promise<AppointmentRead> {
  const trimmedReason = payload?.reason?.trim();
  const body: ClientCancelRequest | null = trimmedReason ? { reason: trimmedReason } : null;

  const response = await apiClient.post<AppointmentRead>(
    `/api/v1/appointments/${appointmentId}/cancel`,
    body,
  );
  return response.data;
}
