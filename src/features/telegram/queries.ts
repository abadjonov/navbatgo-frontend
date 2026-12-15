import { useMutation } from "@tanstack/react-query";
import type { ApiError } from "@/shared/api/errors";
import { createTelegramLink, type TelegramLinkResponse } from "./api";

export function useCreateTelegramLinkMutation() {
  return useMutation<TelegramLinkResponse, ApiError, void>({
    mutationFn: createTelegramLink,
  });
}
