import { describe, expect, it } from "vitest";
import { clientCancelSchema } from "./schemas";

describe("clientCancelSchema", () => {
  it("accepts empty and optional reasons up to 500 characters", () => {
    expect(clientCancelSchema.safeParse({ reason: "" }).success).toBe(true);
    expect(clientCancelSchema.safeParse({ reason: "Rejalarim o'zgardi" }).success).toBe(true);
    expect(clientCancelSchema.safeParse({ reason: "a".repeat(500) }).success).toBe(true);
  });

  it("rejects reasons longer than 500 characters", () => {
    expect(clientCancelSchema.safeParse({ reason: "a".repeat(501) }).success).toBe(false);
  });
});
