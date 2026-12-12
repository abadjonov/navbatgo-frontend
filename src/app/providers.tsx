import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/features/auth/auth-provider";
import { Toaster } from "@/shared/ui/sonner";

type Props = {
  children: ReactNode;
  client?: QueryClient;
};

function buildDefaultQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

export function AppProviders({ children, client }: Props) {
  const [defaultClient] = useState(buildDefaultQueryClient);

  return (
    <QueryClientProvider client={client ?? defaultClient}>
      <AuthProvider>{children}</AuthProvider>
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
