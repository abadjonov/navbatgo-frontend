import type { ReactNode } from "react";
import { CalendarCheck2, Clock, Search, Sparkles } from "lucide-react";
import { t, type TranslationKey } from "@/shared/i18n/uz";

const HOW_IT_WORKS_STEPS: ReadonlyArray<{
  icon: typeof Search;
  titleKey: TranslationKey;
  descKey: TranslationKey;
}> = [
  { icon: Search, titleKey: "catalog.howStep1Title", descKey: "catalog.howStep1Desc" },
  { icon: Clock, titleKey: "catalog.howStep2Title", descKey: "catalog.howStep2Desc" },
  { icon: CalendarCheck2, titleKey: "catalog.howStep3Title", descKey: "catalog.howStep3Desc" },
];

type Props = {
  children: ReactNode;
};

export function CatalogHero({ children }: Props) {
  return (
    <section className="relative -mx-4 -mt-6 overflow-hidden border-b bg-gradient-to-br from-sky-100 via-sky-50 to-white px-4 pt-8 pb-8 sm:-mx-6 sm:rounded-b-3xl sm:px-6 sm:pt-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-sky-300/30 blur-3xl"
      />
      <div className="relative mx-auto max-w-3xl space-y-6 text-center">
        <span className="text-primary inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white/80 px-3 py-1 text-xs font-semibold shadow-sm">
          <Sparkles className="size-3.5" aria-hidden="true" />
          {t("catalog.heroBadge")}
        </span>
        <div className="space-y-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">
            {t("catalog.title")}
          </h1>
          <p className="text-muted-foreground mx-auto max-w-xl text-base text-balance sm:text-lg">
            {t("catalog.subtitle")}
          </p>
        </div>
        <div className="text-left">{children}</div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="space-y-4">
      <h2 id="how-it-works-heading" className="text-lg font-semibold tracking-tight">
        {t("catalog.howItWorksTitle")}
      </h2>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {HOW_IT_WORKS_STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <li key={step.titleKey} className="bg-card flex items-start gap-3 rounded-xl border p-4">
              <span className="bg-accent text-primary relative flex size-10 shrink-0 items-center justify-center rounded-lg">
                <Icon className="size-5" aria-hidden="true" />
                <span className="bg-primary text-primary-foreground absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full text-[11px] font-bold">
                  {index + 1}
                </span>
              </span>
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold">{t(step.titleKey)}</h3>
                <p className="text-muted-foreground text-sm">{t(step.descKey)}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
