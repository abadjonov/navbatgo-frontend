import type { ConfigType } from "dayjs";
import { uz } from "@/shared/i18n/uz";
import { cn } from "@/shared/lib/cn";
import { getWeekdayShortLabel, toBackendWeekday, toTashkent } from "@/shared/lib/date";

type Props = {
  date: ConfigType;
  className?: string;
};

// To'liq sana kartaning matnida bor — bu blok faqat vizual tayanch, shuning uchun aria-hidden
export function DateBlock({ date, className }: Props) {
  const parsed = toTashkent(date);
  const month = (uz.dates.months[parsed.month()] ?? "").slice(0, 3);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "bg-accent text-accent-foreground flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-2 leading-none",
        className,
      )}
    >
      <span className="text-[11px] font-medium uppercase">
        {getWeekdayShortLabel(toBackendWeekday(parsed))}
      </span>
      <span className="font-heading text-primary my-0.5 text-2xl font-extrabold">
        {parsed.date()}
      </span>
      <span className="text-[11px] font-medium">{month}</span>
    </div>
  );
}
