import { createContext, useContext } from "react";
import type { TokenResponse, UserRead } from "./api";

export type AuthContextValue = {
  user: UserRead | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  setSession: (tokens: TokenResponse) => Promise<UserRead>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
