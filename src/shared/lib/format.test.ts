import { describe, expect, it } from "vitest";
import {
  PHONE_REGEX,
  formatDuration,
  formatPhone,
  formatPhoneHref,
  formatPrice,
  normalizePhoneInput,
} from "@/shared/lib/format";

describe("format utilities", () => {
  it("formats UZS prices with spaces", () => {
    expect(formatPrice(0)).toBe("0 so'm");
    expect(formatPrice(80000)).toBe("80 000 so'm");
    expect(formatPrice(1250000)).toBe("1 250 000 so'm");
    expect(formatPrice(79999.6)).toBe("80 000 so'm");
  });

  it("formats service durations in minutes and hours", () => {
    expect(formatDuration(30)).toBe("30 daqiqa");
    expect(formatDuration(60)).toBe("1 soat");
    expect(formatDuration(90)).toBe("1 soat 30 daqiqa");
    expect(formatDuration(-5)).toBe("0 daqiqa");
  });

  it("formats Uzbek phone numbers for display", () => {
    expect(formatPhone("+998901234567")).toBe("+998 90 123 45 67");
    expect(formatPhone("998901234567")).toBe("+998 90 123 45 67");
    expect(formatPhone("  +998 (91) 765-43-21 ")).toBe("+998 91 765 43 21");
    expect(formatPhone("12345")).toBe("12345");
  });

  it("normalizes user phone input to +998XXXXXXXXX", () => {
    expect(normalizePhoneInput("90 123-45-67")).toBe("+998901234567");
    expect(normalizePhoneInput("+998 (90) 123 45 67")).toBe("+998901234567");
    expect(normalizePhoneInput("+998901234567999")).toBe("+998901234567");
    expect(normalizePhoneInput("   ")).toBe("");
  });

  it("builds tel: href and validates PHONE_REGEX", () => {
    expect(formatPhoneHref("+998 90 123 45 67")).toBe("tel:+998901234567");
    expect(PHONE_REGEX.test("+998901234567")).toBe(true);
    expect(PHONE_REGEX.test("998901234567")).toBe(false);
    expect(PHONE_REGEX.test("+9989012345")).toBe(false);
  });
});
