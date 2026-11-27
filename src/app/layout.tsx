import "@fontsource/opendyslexic/400.css";
import { ClickSound } from "@/components/ui/ClickSound";
import { DialogHost } from "@/components/ui/DialogHost";
import "@fontsource/opendyslexic/700.css";
import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Figtree } from "next/font/google";
import { schemeOf, themeColors, themeStyle } from "@/lib/appearance";
import { getSettings } from "@/lib/data/queries";
import "./globals.css";

// One family, used everywhere, as in FGO's own UI: Figtree, a clear humanist sans. Titles and names differ
// by weight and size. Atkinson Hyperlegible replaces it for the "Clear" font setting, OpenDyslexic for "Dyslexic".
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
// Next.js has no size metrics for this newer font, so it can't build a size-matched fallback
// (and warns on every compile). Use plain system fallbacks instead.
const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  adjustFontFallback: false,
  fallback: ["system-ui", "Segoe UI", "Arial", "sans-serif"],
  preload: false,
});

const fontVariables = [figtree, atkinson].map((f) => f.variable).join(" ");

// Appearance settings live in the database, so every page renders per request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bond Garden",
  description: "A personal Fate/Grand Order style visual novel chat",
  // Opened from the home screen, the page runs full screen under a see-through status bar (see the safe-area padding).
  appleWebApp: { capable: true, title: "Bond Garden", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0f1724",
  // The on-screen keyboard shrinks the page instead of covering it, so the reply box stays in view (Android).
  interactiveWidget: "resizes-content",
};

async function appearance() {
  try {
    const s = await getSettings();
    return { theme: s.theme, customBg: s.customBg, font: s.font, narration: s.narrationStyle, frames: s.frameStyle };
  } catch {
    // The login page must still render if the database is unreachable.
    return { theme: "night", customBg: "", font: "fgo", narration: "italic", frames: "fgo" };
  }
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { theme, customBg, font, narration, frames } = await appearance();
  const colors = themeColors(theme, customBg);
  return (
    <html
      lang="en"
      data-theme={theme}
      data-font={font}
      data-narration={narration}
      data-frames={frames}
      data-scheme={schemeOf(colors)}
      style={themeStyle(colors)}
      className={`${fontVariables} h-full antialiased`}
    >
      <body className="min-h-full">
        {children}
        <DialogHost />
        <ClickSound />
      </body>
    </html>
  );
}
