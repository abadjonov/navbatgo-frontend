import { ArrowLeft, MapPin, Phone } from "lucide-react";
import { Link } from "react-router";
import { InitialsAvatar } from "@/shared/components/initials-avatar";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { formatPhone, formatPhoneHref } from "@/shared/lib/format";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import type { ProviderRead } from "../api";
import { CATEGORY_META } from "../category-meta";

type Props = {
  provider: ProviderRead;
};

export function ProviderProfileHeader({ provider }: Props) {
  const category = CATEGORY_META[provider.category];
  const CategoryIcon = category.icon;

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" asChild className="-ml-2 gap-1.5">
        <Link to="/">
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{t("catalog.backToCatalog")}</span>
        </Link>
      </Button>

      <Card className="gap-0 overflow-hidden py-0">
        <div
          aria-hidden="true"
          className="h-20 bg-gradient-to-r from-sky-600 via-sky-500 to-cyan-400 sm:h-24"
        />
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end">
            <InitialsAvatar
              name={provider.business_name}
              size="lg"
              className="ring-card size-20 text-2xl shadow-md ring-4"
            />
            <div className="min-w-0 space-y-2 sm:pb-1">
              <Badge variant="outline" className={cn("gap-1", category.badgeClassName)}>
                <CategoryIcon className="size-3" aria-hidden="true" />
                {t(category.labelKey)}
              </Badge>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {provider.business_name}
              </h1>
            </div>
          </div>

          {provider.description ? (
            <p className="text-muted-foreground max-w-3xl text-sm leading-relaxed sm:text-base">
              {provider.description}
            </p>
          ) : null}

          <div className="flex flex-col gap-2 text-sm sm:flex-row sm:flex-wrap sm:items-center">
            <div className="bg-muted text-foreground inline-flex items-start gap-2 rounded-full px-3 py-1.5">
              <MapPin className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{provider.address}</span>
            </div>

            <a
              href={formatPhoneHref(provider.phone_number)}
              aria-label={`${t("catalog.callPhone")}: ${formatPhone(provider.phone_number)}`}
              className="bg-accent text-primary focus-visible:ring-ring inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-semibold transition-colors hover:bg-sky-100 focus-visible:ring-2 focus-visible:outline-none"
            >
              <Phone className="size-4 shrink-0" aria-hidden="true" />
              <span>{formatPhone(provider.phone_number)}</span>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function ProviderProfileSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-36" />
      <Card className="gap-0 overflow-hidden py-0">
        <Skeleton className="h-20 rounded-none sm:h-24" />
        <CardContent className="space-y-4 p-5 sm:p-6">
          <Skeleton className="-mt-12 size-20 rounded-xl" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-full max-w-xl" />
          <div className="flex flex-wrap gap-3">
            <Skeleton className="h-8 w-56 rounded-full" />
            <Skeleton className="h-8 w-40 rounded-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
