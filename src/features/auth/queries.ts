import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { setAccessToken, setRefreshToken } from "@/shared/api/client";
import type { ApiError } from "@/shared/api/errors";
import { authQueryKeys } from "@/shared/api/query-keys";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  updateCurrentUser,
  type LoginCredentials,
  type TokenResponse,
  type UserCreate,
  type UserRead,
  type UserUpdate,
} from "./api";

export const authKeys = authQueryKeys;

export function useCurrentUserQuery(options?: { enabled?: boolean }) {
  return useQuery<UserRead, ApiError>({
    queryKey: authKeys.me(),
    queryFn: getCurrentUser,
    enabled: options?.enabled ?? true,
    retry: false,
  });
}

export function useRegisterMutation() {
  return useMutation<UserRead, ApiError, UserCreate>({
    mutationFn: registerUser,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation<TokenResponse, ApiError, LoginCredentials>({
    mutationFn: loginUser,
    onSuccess: async (tokens) => {
      setAccessToken(tokens.access_token);
      setRefreshToken(tokens.refresh_token);
      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}

export function useUpdateCurrentUserMutation() {
  const queryClient = useQueryClient();

  return useMutation<UserRead, ApiError, UserUpdate>({
    mutationFn: updateCurrentUser,
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(authKeys.me(), updatedUser);
    },
  });
}
