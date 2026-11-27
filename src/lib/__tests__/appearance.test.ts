import { describe, expect, it } from "vitest";
import { isThemeId, schemeOf, THEMES, themeColors } from "../appearance";

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * c((n >> 16) & 255) + 0.7152 * c((n >> 8) & 255) + 0.0722 * c(n & 255);
}

function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

describe("appearance themes", () => {
  it("recognizes apocalypse and baobhan themes", () => {
    expect(isThemeId("apocalypse")).toBe(true);
    expect(isThemeId("baobhan")).toBe(true);
    expect(schemeOf(themeColors("apocalypse", ""))).toBe("dark");
    expect(schemeOf(themeColors("baobhan", ""))).toBe("dark");
  });

  it("keeps high body contrast and accessible accents across all presets", () => {
    for (const [id, t] of Object.entries(THEMES)) {
      expect(contrast(t.fg, t.bg), `${id} fg/bg`).toBeGreaterThanOrEqual(7);
      expect(contrast(t.accent, t.bg), `${id} accent/bg`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.danger, t.bg), `${id} danger/bg`).toBeGreaterThanOrEqual(4.5);
      expect(t.bg.toLowerCase()).not.toBe("#000000");
      expect(t.fg.toLowerCase()).not.toBe("#ffffff");
    }
  });
});
