import { ChevronLeft, ChevronRight } from "lucide-react";
import { t } from "@/shared/i18n/uz";
import { Button } from "@/shared/ui/button";

type Props = {
  page: number;
  pages: number;
  total: number;
  isFetching?: boolean;
  onPageChange: (nextPage: number) => void;
};

export function CatalogPagination({ page, pages, total, isFetching = false, onPageChange }: Props) {
  if (pages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label={t("catalog.paginationLabel")}
      className="flex flex-col items-center justify-between gap-3 border-t pt-4 sm:flex-row"
    >
      <p className="text-muted-foreground text-sm">
        {t("catalog.pageInfo", { page, pages })} · {t("catalog.totalFound", { total })}
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1 || isFetching}
          onClick={() => onPageChange(page - 1)}
          className="min-h-10 gap-1"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>{t("catalog.prevPage")}</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= pages || isFetching}
          onClick={() => onPageChange(page + 1)}
          className="min-h-10 gap-1"
        >
          <span>{t("catalog.nextPage")}</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
