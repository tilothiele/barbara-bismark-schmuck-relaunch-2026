import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getGlobal } from "@/lib/api";
import { altOf, mediaUrl } from "@/lib/media";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SkipLink } from "@/components/skip-link";

// Fonts werden lokal gehostet (Woff2 in vendor/fonts/), damit der Build
// ohne Google-Fonts-Konnektivität funktioniert.
const cormorant = localFont({
  src: [
    { path: "../vendor/fonts/cormorant-garamond-300.woff2", weight: "300", style: "normal" },
    { path: "../vendor/fonts/cormorant-garamond-400.woff2", weight: "400", style: "normal" },
    { path: "../vendor/fonts/cormorant-garamond-500.woff2", weight: "500", style: "normal" },
    { path: "../vendor/fonts/cormorant-garamond-600.woff2", weight: "600", style: "normal" },
    { path: "../vendor/fonts/cormorant-garamond-400i.woff2", weight: "400", style: "italic" },
    { path: "../vendor/fonts/cormorant-garamond-500i.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = localFont({
  src: [
    { path: "../vendor/fonts/manrope-400.woff2", weight: "400", style: "normal" },
    { path: "../vendor/fonts/manrope-500.woff2", weight: "500", style: "normal" },
    { path: "../vendor/fonts/manrope-600.woff2", weight: "600", style: "normal" },
    { path: "../vendor/fonts/manrope-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-manrope",
  display: "swap",
});

async function loadGlobal() {
  try {
    return await getGlobal();
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const global = await loadGlobal();
  return {
    title: {
      default: `${global?.brandName || "Barbara Bismark"} — Schmuckwerkstatt Krefeld`,
      template: `%s — ${global?.brandName || "Barbara Bismark"}`,
    },
    description:
      "Handgefertigter Schmuck aus Krefeld: Unikate, Kleinserien und Dauerbrenner aus Gold und Silber. Pflanzenabgüsse, Fundstücke, Farbe & Form.",
    icons: {
      icon: [
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon.ico" },
      ],
      apple: [{ url: "/apple-icon-180x180.png", sizes: "180x180" }],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const global = await loadGlobal();
  const logoSrc = global?.logo ? mediaUrl(global.logo) : undefined;

  return (
    <html lang="de" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>
        <SkipLink />
        <Header
          brand={global?.brandName || undefined}
          menu={global?.menu}
          logoSrc={logoSrc}
          logoAlt={global?.logo ? altOf(global.logo) : undefined}
        />
        <main id="inhalt">{children}</main>
        <Footer global={global} menu={global?.menu} />
      </body>
    </html>
  );
}
