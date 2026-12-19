import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { Card, CardContent } from "@/shared/ui/card";

type Variant = "empty" | "error" | "info";

type Props = {
  variant: Variant;
  icon: LucideIcon;
  title?: string;
  description: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
};

const ICON_STYLES: Record<Variant, string> = {
  empty: "bg-accent text-primary",
  error: "bg-destructive/10 text-destructive",
  info: "bg-muted text-muted-foreground",
};

export function StateMessage({
  variant,
  icon: Icon,
  title,
  description,
  action,
  compact = false,
  className,
}: Props) {
  return (
    <Card className={cn("border-dashed shadow-none", className)}>
      <CardContent
        role={variant === "error" ? "alert" : undefined}
        className={cn(
          "flex flex-col items-center gap-3 text-center",
          compact ? "py-8" : "py-12",
        )}
      >
        <span
          className={cn(
            "flex items-center justify-center rounded-full",
            compact ? "size-12" : "size-14",
            ICON_STYLES[variant],
          )}
        >
          <Icon className={compact ? "size-6" : "size-7"} aria-hidden="true" />
        </span>
        <div className="max-w-md space-y-1">
          {title ? <h2 className="text-base font-semibold">{title}</h2> : null}
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
        {action ? <div className="pt-1">{action}</div> : null}
      </CardContent>
    </Card>
  );
}
