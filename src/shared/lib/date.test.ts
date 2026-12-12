import { describe, expect, it } from "vitest";
import {
  formatDateShort,
  formatDateTime,
  formatDateWithWeekday,
  formatTime,
  formatTimeRange,
  formatWorkingTime,
  getTodayDateString,
  getUpcomingDates,
  getWeekdayLabel,
  isInPast,
  toTashkentIso,
} from "@/shared/lib/date";

describe("date utilities (Asia/Tashkent)", () => {
  it("converts UTC ISO strings to Asia/Tashkent (+05:00)", () => {
    expect(formatTime("2026-12-07T05:30:00Z")).toBe("10:30");
    expect(formatDateShort("2026-12-07T05:30:00Z")).toBe("7-dekabr");
    expect(formatDateTime("2026-12-07T05:30:00Z")).toBe("7-dekabr, 10:30");
    expect(getTodayDateString("2026-12-07T20:00:00Z")).toBe("2026-12-08");
  });

  it("formats time ranges and Uzbek weekday labels (0=Monday..6=Sunday)", () => {
    expect(formatTimeRange("2026-12-07T10:30:00+05:00", "2026-12-07T11:00:00+05:00")).toBe(
      "10:30–11:00",
    );
    expect(formatDateWithWeekday("2026-12-07")).toBe("Dushanba, 7-dekabr");
    expect(formatDateWithWeekday("2026-12-13")).toBe("Yakshanba, 13-dekabr");
    expect(getWeekdayLabel(0)).toBe("Dushanba");
    expect(getWeekdayLabel(6)).toBe("Yakshanba");
  });

  it("builds +05:00 ISO strings and trims working hours", () => {
    expect(toTashkentIso("2026-12-07", "09:30")).toBe("2026-12-07T09:30:00+05:00");
    expect(toTashkentIso("2026-12-07", "09:30:15")).toBe("2026-12-07T09:30:15+05:00");
    expect(formatWorkingTime("09:00:00")).toBe("09:00");
    expect(formatWorkingTime(null)).toBe("");
  });

  it("generates upcoming dates and checks past instants", () => {
    expect(getUpcomingDates(3, "2026-12-30")).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
    expect(isInPast("2026-12-07T09:00:00+05:00", "2026-12-07T10:00:00+05:00")).toBe(true);
    expect(isInPast("2026-12-07T11:00:00+05:00", "2026-12-07T10:00:00+05:00")).toBe(false);
  });
});
