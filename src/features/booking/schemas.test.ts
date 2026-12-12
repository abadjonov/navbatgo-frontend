import { describe, expect, it } from "vitest";
import { bookingFormSchema } from "./schemas";

describe("bookingFormSchema", () => {
  it("accepts empty and valid notes up to 500 characters", () => {
    expect(bookingFormSchema.safeParse({ note: "" }).success).toBe(true);
    expect(bookingFormSchema.safeParse({ note: "Soqolni ham to'g'rilab bering" }).success).toBe(
      true,
    );
    expect(bookingFormSchema.safeParse({ note: "a".repeat(500) }).success).toBe(true);
  });

  it("rejects notes longer than 500 characters", () => {
    expect(bookingFormSchema.safeParse({ note: "a".repeat(501) }).success).toBe(false);
  });
});
