import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCollectionWithPieces,
  getCollections,
  getPageSlugs,
} from "@/lib/api";
import { Plate } from "@/components/plate";
import { Prose } from "@/lib/prose";
import { Unavailable } from "@/components/unavailable";

// Zur Laufzeit gegen das CMS rendern (der Build ist CMS-frei).
export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

export async function generateStaticParams() {
  try {
    const collections = await getCollections();
    return collections.map((c) => ({ slug: c.slug }));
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
    const { collection } = await getCollectionWithPieces(slug);
    return {
      title: collection.title,
      description: `„${collection.title}“ – Schmuckstücke aus der Barbara Bismark Schmuckwerkstatt in Krefeld, in Gold und Silber.`,
    };
  } catch {
    return {};
  }
}

export default async function CollectionDetail({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp?.page) || 1);

  let result: Awaited<ReturnType<typeof getCollectionWithPieces>> | null = null;
  try {
    result = await getCollectionWithPieces(slug, page, PAGE_SIZE);
  } catch (e) {
    if ((e as { status?: number }).status === 404) notFound();
    return <Unavailable kicker="Kollektion" />;
  }
  if (!result) notFound();
  const { collection, pieces } = result;
  const pageCount = pieces.meta?.pagination?.pageCount || 1;

  const pageLinks: (number | "…")[] = [];
  if (pageCount <= 7) {
    for (let i = 1; i <= pageCount; i++) pageLinks.push(i);
  } else {
    pageLinks.push(1);
    if (page > 3) pageLinks.push("…");
    for (
      let i = Math.max(2, page - 1);
      i <= Math.min(pageCount - 1, page + 1);
      i++
    ) {
      pageLinks.push(i);
    }
    if (page < pageCount - 2) pageLinks.push("…");
    pageLinks.push(pageCount);
  }

  return (
    <>
      <div className="page-head">
        <div className="container">
          <p style={{ margin: "0 0 1rem" }}>
            <Link className="textlink" href="/schmuck" style={{ fontSize: "0.85rem" }}>
              Zurück zu allen Kollektionen
            </Link>
          </p>
        </div>
        <div className="container detail-hero">
          <div>
            <p className="kicker">Kollektion</p>
            <h1>{collection.title}</h1>
          </div>
          <div>
            <Plate media={collection.cover} />
          </div>
        </div>
      </div>

      {collection.description && (
        <div className="container" style={{ paddingBottom: "1rem" }}>
          <div className="prose" style={{ marginTop: "1.25rem", maxWidth: "58ch" }}>
            <Prose blocks={collection.description} />
          </div>
        </div>
      )}

      <section className="section" style={{ paddingTop: "2.5rem" }} aria-label="Schmuckstücke">
        <div className="container">
          <div className="gallery">
            {pieces.data.map((p) => (
              <Plate
                key={p.id}
                media={p.image}
                name={p.title}
                material={p.material}
              />
            ))}
          </div>

          {pageCount > 1 && (
            <nav className="pager" aria-label="Seitennavigation">
              {page > 1 && (
                <Link
                  className="page-btn nav"
                  href={`/schmuck/${slug}?page=${page - 1}`}
                >
                  Vorherige
                </Link>
              )}
              {pageLinks.map((p, i) =>
                p === "…" ? (
                  <span key={`gap${i}`} className="gap" aria-hidden>
                    …
                  </span>
                ) : (
                  <Link
                    key={p}
                    className="page-btn"
                    href={
                      p === 1
                        ? `/schmuck/${slug}`
                        : `/schmuck/${slug}?page=${p}`
                    }
                    aria-current={p === page ? "page" : undefined}
                  >
                    {p}
                  </Link>
                )
              )}
              {page < pageCount && (
                <Link
                  className="page-btn nav"
                  href={`/schmuck/${slug}?page=${page + 1}`}
                >
                  Weiter
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
