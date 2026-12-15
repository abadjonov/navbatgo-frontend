import { describe, expect, it } from "vitest";
import {
  buildDefaultWorkingHours,
  manualSlotSchema,
  providerCancelSchema,
  providerCreateSchema,
  serviceCreateSchema,
  slotGenerateSchema,
  workingHoursSchema,
} from "./schemas";

describe("provider-cabinet schemas", () => {
  it("validates ProviderCreate constraints", () => {
    const valid = {
      business_name: "Barber Aziz",
      category: "barbershop" as const,
      description: "Erkaklar sartaroshxonasi",
      address: "Toshkent, Chilonzor",
      phone_number: "+998901112233",
    };

    expect(providerCreateSchema.safeParse(valid).success).toBe(true);
    expect(providerCreateSchema.safeParse({ ...valid, business_name: "A" }).success).toBe(false);
    expect(providerCreateSchema.safeParse({ ...valid, address: "A" }).success).toBe(false);
    expect(providerCreateSchema.safeParse({ ...valid, phone_number: "998901112233" }).success).toBe(
      false,
    );
    expect(providerCreateSchema.safeParse({ ...valid, category: "invalid" }).success).toBe(false);
  });

  it("validates ServiceCreate constraints (name 2-150, price >= 0, duration 5-480)", () => {
    const valid = {
      name: "Soch olish",
      description: "",
      price: 80000,
      duration_minutes: 30,
    };

    expect(serviceCreateSchema.safeParse(valid).success).toBe(true);
    expect(serviceCreateSchema.safeParse({ ...valid, price: 0 }).success).toBe(true);
    expect(serviceCreateSchema.safeParse({ ...valid, name: "A" }).success).toBe(false);
    expect(serviceCreateSchema.safeParse({ ...valid, price: -1 }).success).toBe(false);
    expect(serviceCreateSchema.safeParse({ ...valid, price: 50.5 }).success).toBe(false);
    expect(serviceCreateSchema.safeParse({ ...valid, duration_minutes: 4 }).success).toBe(false);
    expect(serviceCreateSchema.safeParse({ ...valid, duration_minutes: 481 }).success).toBe(false);
  });

  it("validates WorkingHoursUpdate (exactly 7 unique days, start < end, day-off null)", () => {
    const defaults = buildDefaultWorkingHours();
    expect(defaults.days).toHaveLength(7);
    expect(workingHoursSchema.safeParse(defaults).success).toBe(true);

    expect(workingHoursSchema.safeParse({ days: defaults.days.slice(0, 6) }).success).toBe(false);

    const duplicateWeekday = {
      days: defaults.days.map((day, idx) => (idx === 1 ? { ...day, weekday: 0 } : day)),
    };
    expect(workingHoursSchema.safeParse(duplicateWeekday).success).toBe(false);

    const invalidRange = {
      days: defaults.days.map((day, idx) =>
        idx === 0 ? { ...day, start_time: "18:00", end_time: "09:00" } : day,
      ),
    };
    expect(workingHoursSchema.safeParse(invalidRange).success).toBe(false);

    const missingTimeOnWorkDay = {
      days: defaults.days.map((day, idx) =>
        idx === 0 ? { ...day, is_day_off: false, start_time: null } : day,
      ),
    };
    expect(workingHoursSchema.safeParse(missingTimeOnWorkDay).success).toBe(false);
  });

  it("validates SlotGenerateRequest (<= 30 days, date_to >= date_from, slot_minutes 15-240)", () => {
    expect(
      slotGenerateSchema.safeParse({
        date_from: "2026-12-01",
        date_to: "2026-12-01",
        slot_minutes: 15,
      }).success,
    ).toBe(true);

    expect(
      slotGenerateSchema.safeParse({
        date_from: "2026-12-01",
        date_to: "2026-12-30",
        slot_minutes: 240,
      }).success,
    ).toBe(true);

    expect(
      slotGenerateSchema.safeParse({
        date_from: "2026-12-10",
        date_to: "2026-12-09",
        slot_minutes: 30,
      }).success,
    ).toBe(false);

    expect(
      slotGenerateSchema.safeParse({
        date_from: "2026-12-01",
        date_to: "2026-12-31",
        slot_minutes: 30,
      }).success,
    ).toBe(false);

    expect(
      slotGenerateSchema.safeParse({
        date_from: "2026-12-01",
        date_to: "2026-12-07",
        slot_minutes: 14,
      }).success,
    ).toBe(false);

    expect(
      slotGenerateSchema.safeParse({
        date_from: "2026-12-01",
        date_to: "2026-12-07",
        slot_minutes: 241,
      }).success,
    ).toBe(false);
  });

  it("validates manual slot form (future date, end_time > start_time)", () => {
    expect(
      manualSlotSchema.safeParse({
        date: "2099-05-10",
        start_time: "10:00",
        end_time: "10:30",
      }).success,
    ).toBe(true);

    expect(
      manualSlotSchema.safeParse({
        date: "2099-05-10",
        start_time: "10:30",
        end_time: "10:00",
      }).success,
    ).toBe(false);

    expect(
      manualSlotSchema.safeParse({
        date: "2020-01-01",
        start_time: "10:00",
        end_time: "10:30",
      }).success,
    ).toBe(false);
  });

  it("validates ProviderCancelRequest (mandatory reason 3-500 chars)", () => {
    expect(providerCancelSchema.safeParse({ reason: "  Uzr  " }).success).toBe(true);
    expect(providerCancelSchema.safeParse({ reason: "a".repeat(500) }).success).toBe(true);
    expect(providerCancelSchema.safeParse({ reason: "yo" }).success).toBe(false);
    expect(providerCancelSchema.safeParse({ reason: "   " }).success).toBe(false);
    expect(providerCancelSchema.safeParse({ reason: "a".repeat(501) }).success).toBe(false);
  });
});
