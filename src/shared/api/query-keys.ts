export const catalogQueryKeys = {
  all: ["catalog"] as const,
  providers: () => [...catalogQueryKeys.all, "providers"] as const,
  providerDetail: (providerId: number) =>
    [...catalogQueryKeys.providers(), "detail", providerId] as const,
  providerServices: (providerId: number) =>
    [...catalogQueryKeys.providers(), "services", providerId] as const,
  providerSlots: (providerId: number) =>
    [...catalogQueryKeys.providers(), "slots", providerId] as const,
};

export const appointmentQueryKeys = {
  all: ["appointments"] as const,
  myAll: () => [...appointmentQueryKeys.all, "my"] as const,
  detail: (appointmentId: number) =>
    [...appointmentQueryKeys.all, "detail", appointmentId] as const,
};
