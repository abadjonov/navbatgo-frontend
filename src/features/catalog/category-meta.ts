import { GraduationCap, Scissors, Store, Wrench, type LucideIcon } from "lucide-react";
import type { TranslationKey } from "@/shared/i18n/uz";
import type { ProviderCategory } from "./api";

type CategoryMeta = {
  labelKey: TranslationKey;
  icon: LucideIcon;
  badgeClassName: string;
};

export const CATEGORY_META: Record<ProviderCategory, CategoryMeta> = {
  barbershop: {
    labelKey: "categories.barbershop",
    icon: Scissors,
    badgeClassName: "border-sky-200 bg-sky-50 text-sky-800",
  },
  repair: {
    labelKey: "categories.repair",
    icon: Wrench,
    badgeClassName: "border-orange-200 bg-orange-50 text-orange-800",
  },
  tutor: {
    labelKey: "categories.tutor",
    icon: GraduationCap,
    badgeClassName: "border-violet-200 bg-violet-50 text-violet-800",
  },
  other: {
    labelKey: "categories.other",
    icon: Store,
    badgeClassName: "border-slate-200 bg-slate-50 text-slate-700",
  },
};
