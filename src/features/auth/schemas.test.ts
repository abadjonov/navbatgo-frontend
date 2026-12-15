import { describe, expect, it } from "vitest";
import {
  formatLocalPhoneDisplay,
  getRoleHomePath,
  getSafeRedirectPath,
  loginSchema,
  parseLocalPhoneInput,
  registerSchema,
  userUpdateSchema,
} from "./schemas";

describe("auth schemas and helpers", () => {
  it("validates loginSchema correctly", () => {
    expect(loginSchema.safeParse({ email: " aziz@example.com ", password: "secret" }).success).toBe(
      true,
    );
    expect(loginSchema.safeParse({ email: "not-an-email", password: "secret" }).success).toBe(
      false,
    );
    expect(loginSchema.safeParse({ email: "aziz@example.com", password: "" }).success).toBe(false);
  });

  it("enforces schema.yml constraints on registerSchema", () => {
    const valid = {
      role: "client" as const,
      full_name: "Aziz Karimov",
      email: "aziz@example.com",
      phone_number: "+998901234567",
      password: "Password123!",
    };

    expect(registerSchema.safeParse(valid).success).toBe(true);
    expect(registerSchema.safeParse({ ...valid, role: "provider" }).success).toBe(true);
    expect(registerSchema.safeParse({ ...valid, role: "admin" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, full_name: "A" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, full_name: "A".repeat(151) }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, password: "short" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, password: "p".repeat(129) }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, phone_number: "998901234567" }).success).toBe(
      false,
    );
    expect(registerSchema.safeParse({ ...valid, phone_number: "+9989012345" }).success).toBe(false);
  });

  it("formats and parses local Uzbek phone input", () => {
    expect(parseLocalPhoneInput("90 123-45-67")).toBe("+998901234567");
    expect(parseLocalPhoneInput("+998 (90) 123 45 67")).toBe("+998901234567");
    expect(parseLocalPhoneInput("")).toBe("");
    expect(formatLocalPhoneDisplay("+998901234567")).toBe("90 123 45 67");
    expect(formatLocalPhoneDisplay("+99890123")).toBe("90 123");
  });

  it("resolves role home paths and guards against open redirects", () => {
    expect(getRoleHomePath("client")).toBe("/me/appointments");
    expect(getRoleHomePath("provider")).toBe("/cabinet");

    expect(getSafeRedirectPath("/providers/12?date=2026-12-12")).toBe(
      "/providers/12?date=2026-12-12",
    );
    expect(getSafeRedirectPath("https://evil.com")).toBeNull();
    expect(getSafeRedirectPath("//evil.com")).toBeNull();
    expect(getSafeRedirectPath("/login")).toBeNull();
    expect(getSafeRedirectPath("/register")).toBeNull();
    expect(getSafeRedirectPath(null)).toBeNull();
  });

  it("enforces schema.yml constraints on userUpdateSchema (full_name 2-150, +998 phone)", () => {
    expect(
      userUpdateSchema.safeParse({
        full_name: "  Azizbek Karimov  ",
        phone_number: "+998901234567",
      }).success,
    ).toBe(true);

    expect(
      userUpdateSchema.safeParse({ full_name: "A", phone_number: "+998901234567" }).success,
    ).toBe(false);
    expect(
      userUpdateSchema.safeParse({ full_name: "A".repeat(151), phone_number: "+998901234567" })
        .success,
    ).toBe(false);
    expect(
      userUpdateSchema.safeParse({ full_name: "Azizbek", phone_number: "998901234567" }).success,
    ).toBe(false);
    expect(
      userUpdateSchema.safeParse({ full_name: "Azizbek", phone_number: "+99890123" }).success,
    ).toBe(false);
  });
});
