import { Search, X } from "lucide-react";
import { t, type TranslationKey } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { MAX_CATALOG_SEARCH_LENGTH, PROVIDER_CATEGORIES, type ProviderCategory } from "../api";

const CATEGORY_LABEL_KEYS: Record<ProviderCategory, TranslationKey> = {
  barbershop: "categories.barbershop",
  repair: "categories.repair",
  tutor: "categories.tutor",
  other: "categories.other",
};

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  category?: ProviderCategory;
  onCategoryChange: (category?: ProviderCategory) => void;
};

export function CatalogFilters({ search, onSearchChange, category, onCategoryChange }: Props) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={search}
          maxLength={MAX_CATALOG_SEARCH_LENGTH}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t("catalog.searchPlaceholder")}
          aria-label={t("catalog.searchLabel")}
          className="h-11 pr-10 pl-9"
        />
        {search ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("catalog.clearSearch")}
            onClick={() => onSearchChange("")}
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1.5 -translate-y-1/2"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        ) : null}
      </div>

      <div
        role="group"
        aria-label={t("catalog.categoriesLabel")}
        className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
      >
        <Button
          type="button"
          size="sm"
          variant={category === undefined ? "default" : "outline"}
          aria-pressed={category === undefined}
          onClick={() => onCategoryChange(undefined)}
          className={cn("min-h-10 shrink-0 rounded-full px-4")}
        >
          {t("categories.all")}
        </Button>

        {PROVIDER_CATEGORIES.map((item) => {
          const isSelected = category === item;
          return (
            <Button
              key={item}
              type="button"
              size="sm"
              variant={isSelected ? "default" : "outline"}
              aria-pressed={isSelected}
              onClick={() => onCategoryChange(item)}
              className="min-h-10 shrink-0 rounded-full px-4"
            >
              {t(CATEGORY_LABEL_KEYS[item])}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
