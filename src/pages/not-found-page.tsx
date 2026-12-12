import { Compass } from "lucide-react";
import { Link } from "react-router";
import { t } from "@/shared/i18n/uz";
import { Button } from "@/shared/ui/button";

export function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center">
      <div className="bg-muted text-muted-foreground mb-4 flex size-14 items-center justify-center rounded-full">
        <Compass className="size-7" aria-hidden="true" />
      </div>
      <p className="text-muted-foreground text-sm font-semibold tracking-wider">
        {t("notFound.code")}
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">{t("notFound.title")}</h1>
      <p className="text-muted-foreground mt-2 text-sm">{t("notFound.description")}</p>
      <Button className="mt-6" asChild>
        <Link to="/">{t("notFound.backHome")}</Link>
      </Button>
    </section>
  );
}
