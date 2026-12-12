import { describe, expect, it } from "vitest";
import { cn } from "@/shared/lib/cn";

describe("cn", () => {
  it("merges conditional classes and resolves Tailwind conflicts", () => {
    const isActive = true;
    const isDisabled = false;

    expect(cn("px-2 py-1", isActive && "px-4", isDisabled && "opacity-50")).toBe("py-1 px-4");
  });
});
