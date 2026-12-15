import { apiClient } from "@/shared/api/client";
import type { components } from "@/shared/api/generated/schema";

export type TelegramLinkResponse = components["schemas"]["TelegramLinkResponse"];

export async function createTelegramLink(): Promise<TelegramLinkResponse> {
  const response = await apiClient.post<TelegramLinkResponse>("/api/v1/telegram/link");
  return response.data;
}
