import { describe, expect, it } from "vitest";
import { STRINGS, t } from "@/lib/i18n";

describe("t", () => {
  it("defaults to Bahasa Melayu and fills {placeholders}", () => {
    expect(t("updatedAgo", { n: 3 })).toBe("Dikemas kini 3 min lalu");
    expect(t("updatedAgo", { n: 3 }, "en")).toBe("Updated 3 min ago");
  });
  it("has every key in both languages", () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.ms).sort());
  });
  it("never calls a level safe", () => {
    const all = [...Object.values(STRINGS.ms), ...Object.values(STRINGS.en)].join(" ").toLowerCase();
    expect(all).not.toMatch(/\bselamat\b|\bsafe\b/);
  });
});
