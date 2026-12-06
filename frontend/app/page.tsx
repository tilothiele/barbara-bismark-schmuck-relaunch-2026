import type { Metadata } from "next";
import Link from "next/link";
import {
  getGlobal,
  getCollections,
  getPageBySlug,
  getPieceSelection,
  getLatestNews,
} from "@/lib/api";
import { Sections } from "@/components/sections";
import { Unavailable } from "@/components/unavailable";

// Inhalts-Seiten werden zur Laufzeit gegen das CMS gerendert (SSR).
// Der Build läuft ohne erreichbares CMS ab — wir liefern daher keine
// statische Fallback-Shell aus, sondern rendern bei Bedarf frisch.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const page = await getPageBySlug("home");
    const global = await getGlobal();
    const title = page.seo?.metaTitle || `${global?.brandName}`;
    return {
      title,
      description:
        page.seo?.metaDescription ||
        "Handgefertigter Schmuck aus Krefeld: Unikate, Kleinserien und Dauerbrenner in Gold und Silber.",
      openGraph: page.seo?.ogImage
        ? { images: [`${process.env.STRAPI_URL}${page.seo.ogImage.url}`] }
        : undefined,
    };
  } catch {
    return {};
  }
}

export default async function Home() {
  const [page, global, collections, pieces, news] = await Promise.all([
    getPageBySlug("home").catch(() => null),
    getGlobal().catch(() => null),
    getCollections().catch(() => []),
    getPieceSelection({ limit: 6 }).catch(() => []),
    getLatestNews(5).catch(() => []),
  ]);

  if (!page) {
    // Build ohne reachables Backend oder fehlende „home“-Seite →
    // Fallback-Shell; die vollständige Seite wird zur Laufzeit nachgeladen.
    return <Unavailable kicker="Barbara Bismark · Schmuckwerkstatt" />;
  }

  return (
    <>
      <Sections
        sections={page.body}
        data={{ global, collections, pieces, news }}
      />
    </>
  );
}
