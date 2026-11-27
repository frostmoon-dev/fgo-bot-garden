// Themes and fonts. Colors follow dark-UI guidance: no pure black or pure white,
// body text at 7:1 or more, one muted accent used sparingly.

export interface ThemeColors {
  bg: string;
  fg: string;
  accent: string;
  danger: string;
}

export const THEMES = {
  night: { label: "Night", hint: "Deep navy with warm gold accents", bg: "#0f1724", fg: "#edf1f4", accent: "#d7b06a", danger: "#e17c67" },
  chaldea: { label: "Chaldea", hint: "Blue steel with brass highlights", bg: "#111d2b", fg: "#e8edf4", accent: "#d0a35d", danger: "#ea8379" },
  dusk: { label: "Dusk", hint: "Low-light umber with soft gold", bg: "#191511", fg: "#f3eadc", accent: "#d7a96b", danger: "#eb7c69" },
  apocalypse: { label: "AHS: Apocalypse", hint: "Outpost ash with smoldering ember", bg: "#171213", fg: "#efe7e0", accent: "#d97552", danger: "#e87872" },
  baobhan: { label: "Baobhan Sith", hint: "Fae plum with thorny rose", bg: "#17111b", fg: "#f2eaf2", accent: "#e06f9b", danger: "#eb7c6f" },
  paper: { label: "Paper", hint: "Warm parchment with dark ink", bg: "#f6f0e8", fg: "#2d2a27", accent: "#8a5b2b", danger: "#b9483f" },
} satisfies Record<string, ThemeColors & { label: string; hint: string }>;

export type ThemeId = keyof typeof THEMES | "custom";

// The one font the whole app uses: text, titles and names. "fgo" is the default id, kept so saved settings still match.
export const FONTS = {
  fgo: { label: "Figtree", family: "Figtree", hint: "Clear and warm. The default." },
  clear: { label: "Clear", family: "Atkinson Hyperlegible Next", hint: "Made by the Braille Institute. Every letter is easy to tell apart." },
  dyslexic: { label: "Dyslexic", family: "OpenDyslexic", hint: "Heavy letter bottoms and wider spacing." },
} as const;

export type FontId = keyof typeof FONTS;

// How narration and actions (yours and the characters') are set apart from spoken lines.
export const NARRATION_STYLES = {
  italic: { label: "Italic", hint: "Slanted, like *actions* in a roleplay chat." },
  plain: { label: "Plain", hint: "Upright and slightly dimmer, as in FGO." },
} as const;

export type NarrationStyle = keyof typeof NARRATION_STYLES;

// The story screen's frames. FGO follows the game's story screen: a wide navy message window, the name
// on a blue tab, outline buttons, and pieces of the game's UI (public/assets/ui/fgo) for menus and place cards.
export const FRAME_STYLES = {
  fgo: { label: "FGO", hint: "Like the game: a wide navy message window, the name on a blue tab, outline buttons." },
  simple: { label: "Simple", hint: "Plain translucent boxes in your color theme." },
} as const;

export type FrameStyle = keyof typeof FRAME_STYLES;

export function isThemeId(value: string): value is ThemeId {
  return value === "custom" || value in THEMES;
}

export function isFontId(value: string): value is FontId {
  return value in FONTS;
}

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function themeColors(theme: string, customBg: string): ThemeColors {
  if (theme === "custom" && /^#[0-9a-f]{6}$/i.test(customBg)) {
    const light = luminance(customBg) > 0.35;
    const base = light ? THEMES.paper : THEMES.night;
    return { bg: customBg, fg: base.fg, accent: base.accent, danger: base.danger };
  }
  const preset = THEMES[theme as keyof typeof THEMES] ?? THEMES.night;
  return { bg: preset.bg, fg: preset.fg, accent: preset.accent, danger: preset.danger };
}

// Light or dark, for styles that need a different texture on light themes.
export function schemeOf(colors: ThemeColors): "light" | "dark" {
  return luminance(colors.bg) > 0.35 ? "light" : "dark";
}

export function themeStyle(colors: ThemeColors): Record<string, string> {
  return {
    "--bg": colors.bg,
    "--fg": colors.fg,
    "--accent": colors.accent,
    "--danger": colors.danger,
    colorScheme: luminance(colors.bg) > 0.35 ? "light" : "dark",
  };
}
