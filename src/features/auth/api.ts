import { apiClient, refreshAccessToken } from "@/shared/api/client";
import type { components } from "@/shared/api/generated/schema";

export type UserCreate = components["schemas"]["UserCreate"];
export type UserRead = components["schemas"]["UserRead"];
export type UserUpdate = components["schemas"]["UserUpdate"];
export type UserRole = components["schemas"]["UserRole"];
export type TokenResponse = components["schemas"]["TokenResponse"];
export type RefreshRequest = components["schemas"]["RefreshRequest"];
export type AccessTokenResponse = components["schemas"]["AccessTokenResponse"];

type LoginFormBody = components["schemas"]["Body_login_api_v1_auth_login_post"];

export type LoginCredentials = {
  email: LoginFormBody["username"];
  password: LoginFormBody["password"];
};

export async function registerUser(payload: UserCreate): Promise<UserRead> {
  const response = await apiClient.post<UserRead>("/api/v1/auth/register", payload);
  return response.data;
}

export async function loginUser({ email, password }: LoginCredentials): Promise<TokenResponse> {
  const body = new URLSearchParams({
    username: email,
    password,
  });

  const response = await apiClient.post<TokenResponse>("/api/v1/auth/login", body, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  return response.data;
}

export async function refreshAuthToken(payload: RefreshRequest): Promise<AccessTokenResponse> {
  const response = await apiClient.post<AccessTokenResponse>("/api/v1/auth/refresh", payload);
  return response.data;
}

export async function getCurrentUser(): Promise<UserRead> {
  const response = await apiClient.get<UserRead>("/api/v1/auth/me");
  return response.data;
}

export async function updateCurrentUser(payload: UserUpdate): Promise<UserRead> {
  const body: UserUpdate = {};

  if (payload.full_name !== undefined) {
    body.full_name = payload.full_name?.trim() ?? null;
  }
  if (payload.phone_number !== undefined) {
    body.phone_number = payload.phone_number?.trim() ?? null;
  }

  const response = await apiClient.patch<UserRead>("/api/v1/auth/me", body);
  return response.data;
}

export { refreshAccessToken };
