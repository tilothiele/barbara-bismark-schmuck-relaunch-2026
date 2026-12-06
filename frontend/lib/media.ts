import type { StrapiMedia } from "./types";

const STRAPI_URL = process.env.STRAPI_URL || "http://localhost:1337";

/** Vollständige Medien-URL (Strapi liefert relatve Pfade /uploads/…). */
export function mediaUrl(media: StrapiMedia | null | undefined): string {
  if (!media?.url) return "";
  if (/^https?:\/\//.test(media.url)) return media.url;
  return `${STRAPI_URL.replace(/\/+$/, "")}/${media.url.replace(/^\/+/, "")}`;
}

export function altOf(media: StrapiMedia | null | undefined): string {
  return media?.alternativeText || media?.caption || "";
}
