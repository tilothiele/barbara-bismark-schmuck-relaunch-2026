import Link from "next/link";
import type {
  Collection,
  GlobalSettings,
  NewsItem,
  Piece,
  Section,
} from "@/lib/types";
import { Prose } from "@/lib/prose";
import { Plate } from "./plate";

export interface SectionData {
  global?: GlobalSettings | null;
  collections?: Collection[];
  pieces?: Piece[];
  news?: NewsItem[];
}

const DE_MONTHS = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  if (!match) return iso;
  const year = match[1];
  const month = DE_MONTHS[Number(match[2]) - 1];
  return `${Number(match[3])}. ${month} ${year}`;
}

function LinkPlate({
  href,
  media,
  name,
  material,
  caption,
}: {
  href: string;
  media: Piece["image"] | Collection["cover"] | null;
  name?: string | null;
  material?: string | null;
  caption?: string | null;
}) {
  return (
    <Link href={href} aria-label={name || undefined}>
      <Plate media={media} name={name} material={material} caption={caption} />
    </Link>
  );
}

// ---------------------------------------------------------------- Hero

function Hero({ section, data }: { section: Section; data: SectionData }) {
  const s = section as Extract<Section, { __component: "sections.hero" }>;
  return (
    <section className="hero section">
      <div className="container hero-grid">
        <div className="hero-anim">
          {s.kicker && <p className="kicker">{s.kicker}</p>}
          <h1>{s.headline}</h1>
          {s.lead && <p className="lead">{s.lead}</p>}
          {s.linkLabel && s.linkUrl && (
            <p style={{ marginTop: "2rem" }}>
              <Link className="textlink" href={s.linkUrl}>
                {s.linkLabel}
              </Link>
            </p>
          )}
        </div>
        <div>
          <Plate media={s.image} caption={s.imageCaption} />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Intro

function Intro({ section }: { section: Section; data: SectionData }) {
  const s = section as Extract<Section, { __component: "sections.intro" }>;
  return (
    <section className="section">
      <div className="container">
        {s.heading && (
          <div className="sec-head">
            <h2>{s.heading}</h2>
          </div>
        )}
        <div className="prose">
          <Prose blocks={s.text} />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Collections

function Collections({ section, data }: { section: Section; data: SectionData }) {
  const s = section as Extract<Section, { __component: "sections.collections" }>;
  const collections = (data.collections || []).slice(0, 3);
  return (
    <section className="section">
      <div className="container">
        <div className="sec-head">
          <h2>{s.heading || "Kollektionen"}</h2>
          {s.intro && <p className="lead">{s.intro}</p>}
        </div>
        <div className="grid-3">
          {collections.map((c) => (
            <LinkPlate
              key={c.id}
              href={`/schmuck/${c.slug}`}
              media={c.cover}
              name={c.title}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Pieces

function Pieces({ section, data }: { section: Section; data: SectionData }) {
  const s = section as Extract<Section, { __component: "sections.pieces" }>;
  const pieces = (data.pieces || []).slice(0, s.limit || 6);
  return (
    <section className="section">
      <div className="container">
        <div className="sec-head">
          <h2>{s.heading}</h2>
          {s.intro && <p className="lead">{s.intro}</p>}
        </div>
        {pieces.length > 0 && (
          <div className="grid-3">
            {pieces.map((p) => (
              <LinkPlate
                key={p.id}
                href={
                  p.collection?.slug
                    ? `/schmuck/${p.collection.slug}`
                    : "/schmuck"
                }
                media={p.image}
                name={p.title}
                material={p.material}
              />
            ))}
          </div>
        )}
        {s.linkLabel && s.linkUrl && (
          <p style={{ marginTop: "2.5rem" }}>
            <Link className="textlink" href={s.linkUrl}>
              {s.linkLabel}
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- ImageText

function ImageText({ section }: { section: Section; data: SectionData }) {
  const s = section as Extract<Section, { __component: "sections.image-text" }>;
  // imagePosition aus dem CMS: "left" → Bild erst (DOM), sonst Text erst.
  const imgLeft = s.imagePosition === "left";
  return (
    <section className="section">
      <div className={`container imagetext${imgLeft ? " img-left" : ""}`}>
        <div className="textcol">
          {s.heading && <h2>{s.heading}</h2>}
          <div className="prose">
            <Prose blocks={s.text} />
          </div>
        </div>
        <div>
          <Plate media={s.image} caption={s.caption} />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Timeline

function Timeline({ section }: { section: Section; data: SectionData }) {
  const s = section as Extract<Section, { __component: "sections.timeline" }>;
  return (
    <section className="section">
      <div className="container">
        {s.heading && (
          <div className="sec-head">
            <h2>{s.heading}</h2>
          </div>
        )}
        <ul className="timeline">
          {(s.entries || []).map((e, i) => (
            <li key={i}>
              <span className="tl-label">{e.label}</span>
              <span className="tl-text">{e.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- News

function News({ section, data }: { section: Section; data: SectionData }) {
  const s = section as Extract<Section, { __component: "sections.news" }>;
  const news = (data.news || []).slice(0, s.limit || 5);
  return (
    <section className="section">
      <div className="container">
        {s.heading && (
          <div className="sec-head">
            <h2>{s.heading}</h2>
          </div>
        )}
        <div className="newslist">
          {news.map((n) => (
            <article key={n.id}>
              <time dateTime={n.date}>{formatDate(n.date)}</time>
              <div>
                <h3>{n.title}</h3>
                <p>{n.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- CTA

function Cta({ section }: { section: Section; data: SectionData }) {
  const s = section as Extract<Section, { __component: "sections.cta" }>;
  return (
    <section className="section section-tight">
      <div className="container cta-band">
        <h2>{s.heading}</h2>
        {s.text && <p className="lead" style={{ margin: "0" }}>{s.text}</p>}
        <div className="cta-actions">
          {s.buttonLabel && s.buttonUrl && (
            <Link className="button" href={s.buttonUrl}>
              {s.buttonLabel}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Contact

function Contact({ section, data }: { section: Section; data: SectionData }) {
  const s = section as Extract<Section, { __component: "sections.contact" }>;
  const g = data.global;
  return (
    <section className="section">
      <div className="container">
        {s.heading && (
          <div className="sec-head">
            <h2>{s.heading}</h2>
          </div>
        )}
        <div className="contact-grid">
          <div>
            <h3 style={{ marginTop: 0 }}>Adresse</h3>
            {g?.street && <p>{g.street}</p>}
            {g?.city && <p>{g.city}</p>}
            {g?.addressNote && <p className="lead">{g.addressNote}</p>}
            <ul className="contact-list">
              {(g?.phone || []).map((p) => (
                <li key={p.text}>
                  <a href={`tel:${p.text.replace(/[^\d+]/g, "")}`}>{p.text}</a>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: "1.5rem", color: "var(--ink-soft)" }}>
              {g?.email}
            </p>
          </div>
          <div>
            <h3 style={{ marginTop: 0 }}>Öffnungszeiten</h3>
            <ul className="contact-list">
              {(g?.openingHours || []).map((h) => (
                <li key={h.text}>{h.text}</li>
              ))}
            </ul>
            {g?.footerNote && (
              <p style={{ marginTop: "1.5rem", color: "var(--ink-soft)", fontSize: "0.9rem" }}>
                {g.footerNote}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Registry

const RENDERERS: Record<string, (p: { section: Section; data: SectionData }) => React.ReactNode> = {
  "sections.hero": (p) => <Hero {...p} />,
  "sections.intro": (p) => <Intro {...p} />,
  "sections.collections": (p) => <Collections {...p} />,
  "sections.pieces": (p) => <Pieces {...p} />,
  "sections.image-text": (p) => <ImageText {...p} />,
  "sections.timeline": (p) => <Timeline {...p} />,
  "sections.news": (p) => <News {...p} />,
  "sections.cta": (p) => <Cta {...p} />,
  "sections.contact": (p) => <Contact {...p} />,
};

export function SectionRenderer({ section, data }: { section: Section; data: SectionData }) {
  const render = RENDERERS[section?.__component];
  if (!render) return null; // unbekannte Section still ignorieren (CMS-forward-kompatibel)
  return render({ section, data });
}

export function Sections({ sections, data }: { sections: Section[]; data: SectionData }) {
  return (
    <>
      {/* Key = Typ + Position in der Zone: Die Komponente-IDs aus der DB sind
          nicht eindeutig (Draft/Live-Model), daher nicht als Key tauglich. */}
      {sections.map((s, i) => (
        <SectionRenderer key={`${(s as { __component?: string })?.__component || "section"}-${i}`} section={s} data={data} />
      ))}
    </>
  );
}
