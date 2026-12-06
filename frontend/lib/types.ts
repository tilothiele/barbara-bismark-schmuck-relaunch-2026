// Strapi-Antworttypen für barbara-bismark-schmuck.de (Strapi 5)

export interface StrapiMedia {
  id: number;
  url: string;
  alternativeText?: string | null;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
  ext?: string | null;
  mime?: string | null;
  name?: string;
}

/**
 * Strapi-5-„blocks“-Format (ProseMirror-basiert):
 * Blöcke haben `children` (Text-/Inlinenodes), Inline-Text trägt optional `marks`.
 */
export interface StrapiInlineText {
  type?: "text";
  text?: string;
  marks?: { type: string; [key: string]: unknown }[];
}

export interface StrapiInlineLink {
  type: "link";
  attrs?: { href: string };
  children?: StrapiInline[];
}

export type StrapiInline = StrapiInlineText | StrapiInlineLink;

export interface StrapiBlock {
  type: string;
  children?: StrapiInline[];
  attrs?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface NavItem {
  title: string;
  url: string;
}

export interface ContactLine {
  text: string;
}

export interface GlobalSettings {
  id: number;
  brandName: string;
  brandSub?: string | null;
  logo?: StrapiMedia | null;
  cityLine?: string | null;
  street?: string | null;
  city?: string | null;
  addressNote?: string | null;
  email?: string | null;
  phone: ContactLine[];
  openingHours: ContactLine[];
  footerNote?: string | null;
  menu: NavItem[];
}

export interface Collection {
  id: number;
  title: string;
  slug: string;
  description?: StrapiBlock[] | null;
  cover: StrapiMedia | null;
  position: number;
}

export interface Piece {
  id: number;
  title: string;
  material?: string | null;
  image: StrapiMedia | null;
  collection: Collection | null;
  position: number;
}

export interface NewsItem {
  id: number;
  title: string;
  date: string;
  body?: string | null;
}

interface BaseSection {
  __component: string;
  id?: number;
  [key: string]: unknown;
}

export interface HeroSection extends BaseSection {
  __component: "sections.hero";
  kicker?: string | null;
  headline: string;
  lead?: string | null;
  linkLabel?: string | null;
  linkUrl?: string | null;
  image?: StrapiMedia | null;
  imageCaption?: string | null;
}

export interface IntroSection extends BaseSection {
  __component: "sections.intro";
  heading?: string | null;
  text: StrapiBlock[];
}

export interface ImageTextSection extends BaseSection {
  __component: "sections.image-text";
  heading?: string | null;
  text: StrapiBlock[];
  image: StrapiMedia | null;
  caption?: string | null;
  imagePosition?: "left" | "right";
}

export interface CollectionsSection extends BaseSection {
  __component: "sections.collections";
  heading?: string | null;
  intro?: string | null;
}

export interface PiecesSection extends BaseSection {
  __component: "sections.pieces";
  heading: string;
  intro?: string | null;
  collection: Collection | null;
  limit?: number;
  linkLabel?: string | null;
  linkUrl?: string | null;
}

export interface TimelineEntry {
  label: string;
  text: string;
}

export interface TimelineSection extends BaseSection {
  __component: "sections.timeline";
  heading?: string | null;
  entries: TimelineEntry[];
}

export interface NewsSection extends BaseSection {
  __component: "sections.news";
  heading?: string | null;
  limit?: number;
}

export interface CtaSection extends BaseSection {
  __component: "sections.cta";
  heading: string;
  text?: string | null;
  buttonLabel: string;
  buttonUrl: string;
}

export interface ContactSection extends BaseSection {
  __component: "sections.contact";
  heading?: string | null;
  intro?: string | null;
}

export type Section =
  | HeroSection
  | IntroSection
  | ImageTextSection
  | CollectionsSection
  | PiecesSection
  | TimelineSection
  | NewsSection
  | CtaSection
  | ContactSection;

export interface Page {
  id: number;
  title: string;
  slug: string;
  intro?: StrapiBlock[] | null;
  body: Section[];
  seo?: {
    metaTitle?: string | null;
    metaDescription?: string | null;
    ogImage?: StrapiMedia | null;
  } | null;
}
