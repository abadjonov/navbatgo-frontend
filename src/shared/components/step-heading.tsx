import { Check } from "lucide-react";
import { t } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";

type Props = {
  id?: string;
  step: number;
  title: string;
  description?: string;
  done?: boolean;
};

export function StepHeading({ id, step, title, description, done = false }: Props) {
  return (
    <div className="flex items-start gap-3">
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
          done ? "bg-emerald-600 text-white" : "bg-primary text-primary-foreground",
        )}
        aria-hidden="true"
      >
        {done ? <Check className="size-4" /> : step}
      </span>
      <div className="space-y-0.5">
        <p className="text-primary text-xs font-semibold tracking-wide uppercase">
          {t("common.stepLabel", { step })}
        </p>
        <h2 id={id} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        {description ? <p className="text-muted-foreground text-sm">{description}</p> : null}
      </div>
    </div>
  );
}
