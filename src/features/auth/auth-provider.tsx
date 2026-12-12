import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  refreshAccessToken,
  setAccessToken,
  setAuthEventHandlers,
  setRefreshToken,
} from "@/shared/api/client";
import { getCurrentUser, type TokenResponse, type UserRead } from "./api";
import { AuthContext, type AuthContextValue } from "./auth-context";
import { authKeys, useCurrentUserQuery } from "./queries";

type Props = {
  children: ReactNode;
  onSessionExpired?: () => void;
};

export function AuthProvider({ children, onSessionExpired }: Props) {
  const queryClient = useQueryClient();
  const [accessToken, setTokenState] = useState<string | null>(() => getAccessToken());
  const [isRestoring, setIsRestoring] = useState<boolean>(
    () => !getAccessToken() && Boolean(getRefreshToken()),
  );

  useEffect(() => {
    setAuthEventHandlers({
      onAccessTokenChange: (nextToken) => {
        setTokenState(nextToken);
      },
      onAuthFailure: () => {
        setTokenState(null);
        queryClient.clear();
        onSessionExpired?.();
      },
    });

    return () => {
      setAuthEventHandlers({});
    };
  }, [onSessionExpired, queryClient]);

  useEffect(() => {
    if (!isRestoring) {
      return;
    }

    let isActive = true;

    void refreshAccessToken()
      .then((nextToken) => {
        if (isActive) {
          setTokenState(nextToken);
        }
      })
      .catch(() => {
        // Yaroqsiz refresh token holati client.ts onAuthFailure orqali tozalanadi.
      })
      .finally(() => {
        if (isActive) {
          setIsRestoring(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [isRestoring]);

  const meQuery = useCurrentUserQuery({ enabled: Boolean(accessToken) });

  const setSession = useCallback(
    async (tokens: TokenResponse): Promise<UserRead> => {
      setAccessToken(tokens.access_token);
      setRefreshToken(tokens.refresh_token);

      return queryClient.fetchQuery({
        queryKey: authKeys.me(),
        queryFn: getCurrentUser,
      });
    },
    [queryClient],
  );

  const logout = useCallback(() => {
    clearAuthTokens();
    queryClient.clear();
  }, [queryClient]);

  const user = accessToken ? (meQuery.data ?? null) : null;
  const isInitializing = isRestoring || (Boolean(accessToken) && meQuery.isLoading);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(accessToken && user),
      isInitializing,
      setSession,
      logout,
    }),
    [accessToken, isInitializing, logout, setSession, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
