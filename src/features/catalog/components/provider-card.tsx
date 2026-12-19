import { ArrowRight, MapPin, Phone } from "lucide-react";
import { Link } from "react-router";
import { InitialsAvatar } from "@/shared/components/initials-avatar";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { formatPhone } from "@/shared/lib/format";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import type { ProviderRead } from "../api";
import { CATEGORY_META } from "../category-meta";

type Props = {
  provider: ProviderRead;
};

export function ProviderCard({ provider }: Props) {
  const category = CATEGORY_META[provider.category];
  const CategoryIcon = category.icon;

  return (
    <Card className="group hover:border-primary/40 focus-within:ring-ring relative flex h-full flex-col justify-between gap-4 transition-all duration-200 focus-within:ring-2 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="space-y-4">
        <CardHeader className="flex flex-row items-start gap-3 pb-0">
          <InitialsAvatar name={provider.business_name} />
          <div className="min-w-0 flex-1 space-y-1.5">
            <h3 className="group-hover:text-primary line-clamp-1 text-lg leading-tight font-semibold transition-colors">
              {provider.business_name}
            </h3>
            <Badge variant="outline" className={cn("gap-1", category.badgeClassName)}>
              <CategoryIcon className="size-3" aria-hidden="true" />
              {t(category.labelKey)}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 text-sm">
          {provider.description ? (
            <p className="text-muted-foreground line-clamp-2">{provider.description}</p>
          ) : null}
          <div className="bg-muted/60 space-y-1.5 rounded-lg p-3">
            <div className="text-muted-foreground flex items-start gap-2">
              <MapPin className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span className="line-clamp-1">{provider.address}</span>
            </div>
            <div className="text-muted-foreground flex items-center gap-2">
              <Phone className="text-primary size-4 shrink-0" aria-hidden="true" />
              <span>{formatPhone(provider.phone_number)}</span>
            </div>
          </div>
        </CardContent>
      </div>

      <CardFooter className="border-t pt-4">
        {/* after:absolute — butun kartani bosiladigan qiladi, lekin fokus nuqtasi bitta qoladi */}
        <Link
          to={`/providers/${provider.id}`}
          className="text-primary inline-flex w-full items-center justify-between text-sm font-semibold after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none"
        >
          <span>{t("catalog.viewDetails")}</span>
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </CardFooter>
    </Card>
  );
}

export function ProviderCardSkeleton() {
  return (
    <Card className="flex h-full flex-col justify-between gap-4">
      <CardHeader className="flex flex-row items-start gap-3 pb-0">
        <Skeleton className="size-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-16 w-full rounded-lg" />
      </CardContent>
      <CardFooter className="border-t pt-4">
        <Skeleton className="h-5 w-40" />
      </CardFooter>
    </Card>
  );
}
