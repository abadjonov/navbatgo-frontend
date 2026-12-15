import { useAuth } from "@/features/auth/auth-context";
import { ProfileSettingsForm } from "@/features/auth/components/profile-settings-form";
import { TelegramLinkCard } from "@/features/telegram/components/telegram-link-card";
import { t } from "@/shared/i18n/uz";
import { Skeleton } from "@/shared/ui/skeleton";

export function SettingsPage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("settings.title")}</h1>
        <p className="text-muted-foreground text-sm sm:text-base">{t("settings.subtitle")}</p>
      </section>

      <ProfileSettingsForm key={user.id} user={user} />

      <TelegramLinkCard telegramLinked={user.telegram_linked} />
    </div>
  );
}
