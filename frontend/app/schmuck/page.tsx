import type { Metadata } from "next";
import Link from "next/link";
import { getCollections, getPieceSelection } from "@/lib/api";
import type { Collection, Piece } from "@/lib/types";
import { Plate } from "@/components/plate";
import { Prose } from "@/lib/prose";
import { Unavailable } from "@/components/unavailable";

export const metadata: Metadata = {
  title: "Schmuck",
  description:
    "Alle Schmuckstücke der Barbara Bismark Schmuckwerkstatt in Krefeld — Pflanzenabgüsse, Fundstücke und Farbe & Form, in Gold und Silber.",
};

// Zur Laufzeit gegen das CMS rendern (der Build ist CMS-frei) — Details in
// app/page.tsx. Daten bleiben 60 s im Fetch-Cache.
export const dynamic = "force-dynamic";

export default async function Schmuck() {
  const collections = await getCollections().catch(() => []);
  if (collections.length === 0) {
    return (
      <>
        <div className="page-head">
          <div className="container">
            <p className="kicker">Schmuck</p>
            <h1 style={{ maxWidth: "18ch" }}>Schmuck aus der Werkstatt</h1>
          </div>
        </div>
        <Unavailable kicker="Schmuck" />
      </>
    );
  }

  return (
    <>
      <div className="page-head">
        <div className="container">
          <p className="kicker">Schmuck</p>
          <h1 style={{ maxWidth: "18ch" }}>Schmuck aus der Werkstatt</h1>
          <p className="lead" style={{ marginTop: "1rem", maxWidth: "52ch" }}>
            Unikate, Kleinserien und Dauerbrenner in Gold und Silber — organische
            Formen aus der Natur, Fundstücke und klare, farbige Formen. Jedes Stück
            ist einzeln gefertigt; die Oberflächen bleiben bewusst matt.
          </p>
        </div>
      </div>

      {collections.map((c) => (
        <CollectionBlock key={c.id} collection={c} />
      ))}
    </>
  );
}

async function CollectionBlock({ collection }: { collection: Collection }) {
  const pieces = await getPieceSelection({
    collectionId: collection.id,
    limit: 24,
  }).catch(() => [] as Piece[]);

  return (
    <section className="section" aria-label={collection.title}>
      <div className="container">
        <div className="sec-head">
          <h2>{collection.title}</h2>
        </div>
        {collection.description && (
          <div className="prose" style={{ marginBottom: "2.5rem" }}>
            <Prose blocks={collection.description} />
          </div>
        )}
        {pieces.length > 0 && (
          <div className="gallery">
            {pieces.map((p) => (
              <Link key={p.id} href={`/schmuck/${collection.slug}`} aria-label={p.title}>
                <Plate media={p.image} name={p.title} material={p.material} />
              </Link>
            ))}
          </div>
        )}
        <p style={{ marginTop: "2.25rem" }}>
          <Link className="textlink" href={`/schmuck/${collection.slug}`}>
            Alle Stücke aus „{collection.title}“ ansehen
          </Link>
        </p>
      </div>
    </section>
  );
}
