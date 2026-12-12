import { apiClient } from "@/shared/api/client";
import type { components } from "@/shared/api/generated/schema";

export type AppointmentCreate = components["schemas"]["AppointmentCreate"];
export type AppointmentRead = components["schemas"]["AppointmentRead"];

export const MAX_BOOKING_NOTE_LENGTH = 500;

export async function createAppointment(payload: AppointmentCreate): Promise<AppointmentRead> {
  const trimmedNote = payload.note?.trim();
  const body: AppointmentCreate = {
    service_id: payload.service_id,
    time_slot_id: payload.time_slot_id,
    ...(trimmedNote ? { note: trimmedNote } : { note: null }),
  };

  const response = await apiClient.post<AppointmentRead>("/api/v1/appointments", body);
  return response.data;
}
