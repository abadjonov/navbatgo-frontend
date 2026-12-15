import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { ApiError, HTTP_ERROR_MESSAGES, toApiError } from "@/shared/api/errors";
import type { components } from "@/shared/api/generated/schema";

declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

type RefreshRequest = components["schemas"]["RefreshRequest"];
type AccessTokenResponse = components["schemas"]["AccessTokenResponse"];

export const API_TIMEOUT_MS = 30_000;
export const REFRESH_TOKEN_STORAGE_KEY = "navbatgo.refresh";

const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000";
const LOGIN_ENDPOINT = "/api/v1/auth/login";
const REFRESH_ENDPOINT = "/api/v1/auth/refresh";

export type AuthEventHandlers = {
  onAccessTokenChange?: (token: string | null) => void;
  onAuthFailure?: () => void;
};

let accessToken: string | null = null;
let authEventHandlers: AuthEventHandlers = {};
let refreshPromise: Promise<string> | null = null;

export function setAuthEventHandlers(handlers: AuthEventHandlers): void {
  authEventHandlers = handlers;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
  authEventHandlers.onAccessTokenChange?.(token);
}

export function getRefreshToken(): string | null {
  try {
    return window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setRefreshToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Storage cheklangan muhitda (private mode / SSR) jim o'tkazib yuboriladi.
  }
}

export function clearAuthTokens(): void {
  setAccessToken(null);
  setRefreshToken(null);
}

function isRefreshExcludedUrl(url?: string): boolean {
  if (!url) {
    return false;
  }

  return url.includes(LOGIN_ENDPOINT) || url.includes(REFRESH_ENDPOINT);
}

function setAuthorizationHeader(config: InternalAxiosRequestConfig, token: string): void {
  const headers = AxiosHeaders.from(config.headers);
  headers.set("Authorization", `Bearer ${token}`);
  config.headers = headers;
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL,
  timeout: API_TIMEOUT_MS,
});

export function refreshAccessToken(): Promise<string> {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearAuthTokens();
    authEventHandlers.onAuthFailure?.();
    return Promise.reject(
      new ApiError({
        status: 401,
        message: HTTP_ERROR_MESSAGES.sessionExpired,
      }),
    );
  }

  const payload: RefreshRequest = { refresh_token: refreshToken };

  const pendingRefresh = axios
    .post<AccessTokenResponse>(REFRESH_ENDPOINT, payload, {
      baseURL: apiClient.defaults.baseURL,
      timeout: apiClient.defaults.timeout,
      adapter: apiClient.defaults.adapter,
    })
    .then((response) => {
      const nextToken = response.data.access_token;
      setAccessToken(nextToken);
      return nextToken;
    })
    .catch((refreshError: unknown) => {
      const apiError = toApiError(refreshError);
      if (apiError.status >= 400 && apiError.status < 500) {
        clearAuthTokens();
        authEventHandlers.onAuthFailure?.();
      }
      throw apiError;
    })
    .finally(() => {
      refreshPromise = null;
    });

  refreshPromise = pendingRefresh;
  return pendingRefresh;
}

apiClient.interceptors.request.use((config) => {
  if (accessToken && !isRefreshExcludedUrl(config.url)) {
    setAuthorizationHeader(config, accessToken);
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(toApiError(error));
    }

    const originalRequest = error.config;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshExcludedUrl(originalRequest.url)
    ) {
      if (!getRefreshToken()) {
        clearAuthTokens();
        authEventHandlers.onAuthFailure?.();
        return Promise.reject(toApiError(error));
      }

      originalRequest._retry = true;

      try {
        const nextAccessToken = await refreshAccessToken();
        setAuthorizationHeader(originalRequest, nextAccessToken);
        return await apiClient.request(originalRequest);
      } catch (refreshError: unknown) {
        return Promise.reject(toApiError(refreshError));
      }
    }

    return Promise.reject(toApiError(error));
  },
);
