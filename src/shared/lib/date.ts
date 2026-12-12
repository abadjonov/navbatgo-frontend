import dayjs, { type ConfigType, type Dayjs } from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { uz } from "@/shared/i18n/uz";

dayjs.extend(utc);
dayjs.extend(timezone);

export const TASHKENT_TIMEZONE = "Asia/Tashkent";
export const TASHKENT_OFFSET = "+05:00";

dayjs.tz.setDefault(TASHKENT_TIMEZONE);

const HAS_TIMEZONE_SUFFIX = /([zZ]|[+-]\d{2}:?\d{2})$/;

export function toTashkent(input?: ConfigType): Dayjs {
  if (input === undefined) {
    return dayjs().tz(TASHKENT_TIMEZONE);
  }

  if (typeof input === "string" && !HAS_TIMEZONE_SUFFIX.test(input.trim())) {
    return dayjs.tz(input.trim(), TASHKENT_TIMEZONE);
  }

  return dayjs(input).tz(TASHKENT_TIMEZONE);
}

export function getTodayDateString(now?: ConfigType): string {
  return toTashkent(now).format("YYYY-MM-DD");
}

export function toTashkentIso(date: string, time: string): string {
  const trimmedDate = date.trim();
  const trimmedTime = time.trim();
  const normalizedTime = trimmedTime.length === 5 ? `${trimmedTime}:00` : trimmedTime;

  return `${trimmedDate}T${normalizedTime}${TASHKENT_OFFSET}`;
}

export function toBackendWeekday(date: Dayjs): number {
  // Backend: 0=Dushanba..6=Yakshanba; JS dayjs().day(): 0=Yakshanba..6=Shanba.
  return (date.day() + 6) % 7;
}

export function getWeekdayLabel(weekday: number): string {
  return uz.dates.weekdays[weekday] ?? "";
}

export function getWeekdayShortLabel(weekday: number): string {
  return uz.dates.weekdaysShort[weekday] ?? "";
}

export function formatDateShort(input: ConfigType): string {
  const date = toTashkent(input);
  const month = uz.dates.months[date.month()] ?? "";

  return `${date.date()}-${month}`;
}

export function formatDateWithWeekday(input: ConfigType): string {
  const date = toTashkent(input);
  const weekday = getWeekdayLabel(toBackendWeekday(date));

  return `${weekday}, ${formatDateShort(date)}`;
}

export function formatTime(input: ConfigType): string {
  return toTashkent(input).format("HH:mm");
}

export function formatDateTime(input: ConfigType): string {
  const date = toTashkent(input);

  return `${formatDateShort(date)}, ${date.format("HH:mm")}`;
}

export function formatTimeRange(start: ConfigType, end: ConfigType): string {
  return `${formatTime(start)}–${formatTime(end)}`;
}

export function formatWorkingTime(time: string | null | undefined): string {
  if (!time) {
    return "";
  }

  return time.trim().slice(0, 5);
}

export function getUpcomingDates(days: number, fromDate?: ConfigType): string[] {
  const start = toTashkent(fromDate).startOf("day");
  const count = Math.max(0, Math.floor(days));

  return Array.from({ length: count }, (_, index) => start.add(index, "day").format("YYYY-MM-DD"));
}

export function isInPast(input: ConfigType, now?: ConfigType): boolean {
  return toTashkent(input).isBefore(toTashkent(now));
}
