export const authQueryKeys = {
  all: ["auth"] as const,
  me: () => [...authQueryKeys.all, "me"] as const,
};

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

export const providerCabinetQueryKeys = {
  all: ["provider"] as const,
  profile: () => [...providerCabinetQueryKeys.all, "profile"] as const,
  services: () => [...providerCabinetQueryKeys.all, "services"] as const,
  workingHours: () => [...providerCabinetQueryKeys.all, "working-hours"] as const,
  slots: () => [...providerCabinetQueryKeys.all, "slots"] as const,
  appointments: () => [...providerCabinetQueryKeys.all, "appointments"] as const,
};
