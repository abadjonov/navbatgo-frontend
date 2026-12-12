import { describe, expect, it } from "vitest";
import { t } from "@/shared/i18n/uz";

describe("uz i18n helper", () => {
  it("resolves nested Uzbek keys", () => {
    expect(t("app.name")).toBe("NavbatGo");
    expect(t("statuses.appointment.pending")).toBe("Kutilmoqda");
    expect(t("statuses.slot.blocked")).toBe("Yopiq");
    expect(t("errors.business.slot_not_available")).toBe(
      "Bu vaqt allaqachon band qilingan. Boshqa vaqt tanlang.",
    );
  });

  it("interpolates template parameters", () => {
    expect(t("app.copyright", { year: 2026 })).toBe("© 2026 NavbatGo");
  });
});
