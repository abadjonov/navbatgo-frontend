import { useEffect, useState } from "react";
import { AlertCircle, SearchX } from "lucide-react";
import { useSearchParams } from "react-router";
import {
  DEFAULT_CATALOG_PAGE,
  DEFAULT_CATALOG_PAGE_SIZE,
  MAX_CATALOG_PAGE_SIZE,
  MAX_CATALOG_SEARCH_LENGTH,
  PROVIDER_CATEGORIES,
  type ProviderCategory,
} from "@/features/catalog/api";
import { CatalogFilters } from "@/features/catalog/components/catalog-filters";
import { CatalogHero, HowItWorks } from "@/features/catalog/components/catalog-hero";
import { CatalogPagination } from "@/features/catalog/components/catalog-pagination";
import { ProviderCard, ProviderCardSkeleton } from "@/features/catalog/components/provider-card";
import { useProvidersQuery } from "@/features/catalog/queries";
import { StateMessage } from "@/shared/components/state-message";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";

function parseCategory(raw: string | null): ProviderCategory | undefined {
  if (!raw) {
    return undefined;
  }
  return PROVIDER_CATEGORIES.find((item) => item === raw);
}

function parsePositiveInt(raw: string | null, fallback: number, max?: number): number {
  if (!raw) {
    return fallback;
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) {
    return fallback;
  }
  return max ? Math.min(value, max) : value;
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = parseCategory(searchParams.get("category"));
  const urlSearch = (searchParams.get("search") ?? "").trim().slice(0, MAX_CATALOG_SEARCH_LENGTH);
  const page = parsePositiveInt(searchParams.get("page"), DEFAULT_CATALOG_PAGE);
  const size = parsePositiveInt(
    searchParams.get("size"),
    DEFAULT_CATALOG_PAGE_SIZE,
    MAX_CATALOG_PAGE_SIZE,
  );

  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  useEffect(() => {
    const normalized = debouncedSearch.trim().slice(0, MAX_CATALOG_SEARCH_LENGTH);
    if (normalized === urlSearch) {
      return;
    }

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (normalized) {
          next.set("search", normalized);
        } else {
          next.delete("search");
        }
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  }, [debouncedSearch, setSearchParams, urlSearch]);

  const providersQuery = useProvidersQuery({
    category,
    search: urlSearch || undefined,
    page,
    size,
  });

  const handleCategoryChange = (nextCategory?: ProviderCategory) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextCategory) {
        next.set("category", nextCategory);
      } else {
        next.delete("category");
      }
      next.delete("page");
      return next;
    });
  };

  const handlePageChange = (nextPage: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextPage <= 1) {
        next.delete("page");
      } else {
        next.set("page", String(nextPage));
      }
      return next;
    });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const hasActiveFilters = Boolean(category || urlSearch);
  const items = providersQuery.data?.items ?? [];

  return (
    <div className="space-y-8">
      <CatalogHero>
        <CatalogFilters
          search={searchInput}
          onSearchChange={setSearchInput}
          category={category}
          onCategoryChange={handleCategoryChange}
        />
      </CatalogHero>

      {hasActiveFilters ? null : <HowItWorks />}

      {providersQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <ProviderCardSkeleton key={index} />
          ))}
        </div>
      ) : providersQuery.isError ? (
        <StateMessage
          variant="error"
          icon={AlertCircle}
          title={t("common.errorTitle")}
          description={providersQuery.error.message}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void providersQuery.refetch()}
            >
              {t("common.retry")}
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <StateMessage
          variant="empty"
          icon={SearchX}
          title={t("catalog.emptyTitle")}
          description={
            hasActiveFilters ? t("catalog.emptyDescription") : t("catalog.emptyNoFilters")
          }
          action={
            hasActiveFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
                {t("catalog.resetFilters")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-6">
          <p className="text-muted-foreground text-sm font-medium">
            {t("catalog.totalFound", { total: providersQuery.data?.total ?? items.length })}
          </p>

          <div
            className={cn(
              "grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3",
              providersQuery.isPlaceholderData && "opacity-60",
            )}
          >
            {items.map((provider) => (
              <ProviderCard key={provider.id} provider={provider} />
            ))}
          </div>

          {providersQuery.data ? (
            <CatalogPagination
              page={providersQuery.data.page}
              pages={providersQuery.data.pages}
              total={providersQuery.data.total}
              isFetching={providersQuery.isFetching}
              onPageChange={handlePageChange}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
