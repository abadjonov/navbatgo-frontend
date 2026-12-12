import { ArrowRight, MapPin, Phone } from "lucide-react";
import { Link } from "react-router";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { formatPhone } from "@/shared/lib/format";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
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

export function ProviderCard({ provider }: Props) {
  return (
    <Card className="flex h-full flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        <CardHeader className="gap-2 pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-1 text-lg">{provider.business_name}</CardTitle>
            <Badge variant="secondary" className="shrink-0">
              {t(CATEGORY_LABEL_KEYS[provider.category])}
            </Badge>
          </div>
          {provider.description ? (
            <p className="text-muted-foreground line-clamp-2 text-sm">{provider.description}</p>
          ) : null}
        </CardHeader>

        <CardContent className="space-y-2 pb-4 text-sm">
          <div className="text-muted-foreground flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="line-clamp-2">{provider.address}</span>
          </div>
          <div className="text-muted-foreground flex items-center gap-2">
            <Phone className="size-4 shrink-0" aria-hidden="true" />
            <span>{formatPhone(provider.phone_number)}</span>
          </div>
        </CardContent>
      </div>

      <CardFooter className="pt-0">
        <Button variant="outline" className="w-full justify-between" asChild>
          <Link to={`/providers/${provider.id}`}>
            <span>{t("catalog.viewDetails")}</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function ProviderCardSkeleton() {
  return (
    <Card className="flex h-full flex-col justify-between">
      <CardHeader className="gap-2 pb-3">
        <div className="flex items-start justify-between gap-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </CardHeader>
      <CardContent className="space-y-2 pb-4">
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-40" />
      </CardContent>
      <CardFooter className="pt-0">
        <Skeleton className="h-9 w-full" />
      </CardFooter>
    </Card>
  );
}
