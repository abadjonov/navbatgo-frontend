import { ArrowLeft, MapPin, Phone } from "lucide-react";
import { Link } from "react-router";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { formatPhone, formatPhoneHref } from "@/shared/lib/format";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import type { ProviderCategory, ProviderRead } from "../api";

const CATEGORY_LABEL_KEYS: Record<ProviderCategory, TranslationKey> = {
  barbershop: "categories.barbershop",
  repair: "categories.repair",
  tutor: "categories.tutor",
  other: "categories.other",
};

type Props = {
  provider: ProviderRead;
};

export function ProviderProfileHeader({ provider }: Props) {
  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" asChild className="-ml-2 gap-1.5">
        <Link to="/">
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{t("catalog.backToCatalog")}</span>
        </Link>
      </Button>

      <Card>
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="secondary">{t(CATEGORY_LABEL_KEYS[provider.category])}</Badge>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {provider.business_name}
            </h1>
            {provider.description ? (
              <p className="text-muted-foreground max-w-3xl text-sm leading-relaxed sm:text-base">
                {provider.description}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 border-t pt-4 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
            <div className="text-muted-foreground flex items-start gap-2">
              <MapPin className="text-foreground mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{provider.address}</span>
            </div>

            <a
              href={formatPhoneHref(provider.phone_number)}
              aria-label={`${t("catalog.callPhone")}: ${formatPhone(provider.phone_number)}`}
              className="text-primary focus-visible:ring-ring inline-flex items-center gap-2 rounded-sm font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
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
      <Card>
        <CardContent className="space-y-4 p-5 sm:p-6">
          <Skeleton className="h-5 w-28 rounded-full" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-full max-w-xl" />
          <div className="flex flex-wrap gap-6 border-t pt-4">
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-4 w-40" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
