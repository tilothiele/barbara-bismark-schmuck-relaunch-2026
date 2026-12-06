import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getGlobal,
  getCollections,
  getPageBySlug,
  getPieceSelection,
  getLatestNews,
  getPageSlugs,
} from "@/lib/api";
import { Prose } from "@/lib/prose";
import { Sections } from "@/components/sections";
import { Unavailable } from "@/components/unavailable";

// Zur Laufzeit gegen das CMS rendern (der Build ist CMS-frei).
export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  try {
    const slugs = await getPageSlugs();
    // „home“ ist app/page.tsx; „schmuck“ ist app/schmuck/ (statisch).
    return slugs.filter((s) => s !== "home" && s !== "schmuck").map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const page = await getPageBySlug(slug);
    const global = await getGlobal();
    return {
      title: page.seo?.metaTitle || page.title,
      description:
        page.seo?.metaDescription ||
        (page.intro?.[0] as unknown as string) ||
        `Barbara Bismark, Schmuckwerkstatt in Krefeld.`,
      openGraph: page.seo?.ogImage
        ? { images: [`${process.env.STRAPI_URL}${page.seo.ogImage.url}`] }
        : undefined,
    };
  } catch {
    return {};
  }
}

export default async function CmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let page: Awaited<ReturnType<typeof getPageBySlug>> | null = null;
  try {
    page = await getPageBySlug(slug);
  } catch (e) {
    // 404 bleibt 404; Netzwerk-/CMS-Fehlern (z. B. Image-Build ohne Backend)
    // geben wir eine Fallback-Shell, statt den Build/Request zu brechen.
    if ((e as { status?: number }).status === 404) notFound();
    return (
      <>
        <div className="page-head">
          <div className="container">
            <p className="kicker">Barbara Bismark · Schmuckwerkstatt</p>
            <h1>{slug}</h1>
          </div>
        </div>
        <Unavailable />
      </>
    );
  }

  const [global, collections, pieces, news] = await Promise.all([
    getGlobal().catch(() => null),
    getCollections().catch(() => []),
    getPieceSelection({ limit: 6 }).catch(() => []),
    getLatestNews(6).catch(() => []),
  ]);

  return (
    <>
      <div className="page-head">
        <div className="container">
          <p className="kicker">Barbara Bismark · Schmuckwerkstatt</p>
          <h1>{page.title}</h1>
          {page.intro && page.intro.length > 0 && (
            <div className="prose" style={{ marginTop: "1.25rem" }}>
              <Prose blocks={page.intro} />
            </div>
          )}
        </div>
      </div>
      <Sections sections={page.body} data={{ global, collections, pieces, news }} />
    </>
  );
}
