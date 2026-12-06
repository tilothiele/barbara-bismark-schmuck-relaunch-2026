import type {
  Collection,
  GlobalSettings,
  NewsItem,
  Page,
  Piece,
} from "./types";

const STRAPI_URL = process.env.STRAPI_URL || "http://localhost:1337";
// Read-only-API-Token des Strapi-Backends (nur Serverseitig, kein NEXT_PUBLIC_).
const STRAPI_TOKEN = process.env.STRAPI_TOKEN || "";
// Bei Image-Builds ohne erreichbares Backend: API-Calls sofort überspringen,
// damit die Seiten als Fallback-Shell gebaut werden (Inhalt kommt per ISR).
const STRAPI_DISABLED =
  (process.env.STRAPI_DISABLED || "").toLowerCase() === "true" ||
  (process.env.STRAPI_DISABLED || "") === "1";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

/**
 * Strapi-5.65-REST-Grundlagen:
 * - Jeder öffentliche Aufruf braucht ein Bearer-API-Token (es gibt keine "Public"-Role mehr).
 * - Populieren: `populate=*` (alles) statt `populate[feld]=*`.
 * - Dynamic Zone: `populate[body][populate]=*` lädt die Medien der Komponenten mit.
 * - Sortierung: `sort[feld]=asc|desc` (mehrere: sort[feld1]=asc&sort[feld2]=asc).
 * - Filter: `filters[feld]=wert` bzw. `filters[feld][$eq]=wert`.
 * - Pagination: `pagination[page]&pagination[pageSize]`, `pagination[withCount]=true` für Meta.
 */
async function strapiRaw<T>(path: string): Promise<T> {
  if (STRAPI_DISABLED) {
    throw new ApiError(503, "Strapi deaktiviert (Build ohne Backend)");
  }
  const res = await fetch(`${STRAPI_URL}/api${path}`, {
    // Seiten werden beim Build gerendert und 60 s lang zwischengespeichert.
    next: { revalidate: 60 },
    headers: STRAPI_TOKEN
      ? { Authorization: `Bearer ${STRAPI_TOKEN}` }
      : undefined,
  });
  if (!res.ok) {
    throw new ApiError(res.status, `Strapi ${path} → HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

/** Strapi-Rumpf (`{ data, meta }`) wird abgewickelt, `data` retour. */
async function strapi<T>(path: string): Promise<T> {
  const body = await strapiRaw<{ data?: T }>(path);
  return (body.data ?? body) as T;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

// ------------------------------------------------------------------- Queries

export function getGlobal(): Promise<GlobalSettings> {
  return strapi<GlobalSettings>("/global?populate=*");
}

export async function getPageBySlug(slug: string): Promise<Page> {
  // Strapi 5.65 erlaubt `populate=*` und `populate[body][populate]=*` nicht
  // parallel (400). Daher zwei Aufrufe:
  //  1) alles inkl. SEO-Komponente   – 2) Dynamic Zone inkl. Komponenten-Medien.
  const slugFilter = `filters[slug]=${encodeURIComponent(slug)}`;
  const [full, withMedia] = await Promise.all([
    strapi<Page | Page[]>(`/pages?${slugFilter}&populate=*`),
    strapi<Page | Page[]>(`/pages?${slugFilter}&populate[body][populate]=*`),
  ]);
  const page = Array.isArray(full) ? full[0] : full;
  if (!page || !page.id) {
    throw new ApiError(404, `Seite „${slug}“ nicht gefunden`);
  }
  const mediaCarrying = Array.isArray(withMedia) ? withMedia[0] : withMedia;
  if (mediaCarrying?.body) {
    page.body = mediaCarrying.body;
  }
  return page;
}

export async function getPageSlugs(): Promise<string[]> {
  const list = await strapi<{ slug: string }[]>(
    "/pages?fields[0]=slug"
  );
  return Array.isArray(list) ? list.map((p) => p.slug).filter(Boolean) : [];
}

export function getCollections(): Promise<Collection[]> {
  return strapi<Collection[]>(
    "/collections?sort[position]=asc&sort[title]=asc&populate=*"
  );
}

function piecesQuery(extra = ""): string {
  return (
    `/pieces?sort[position]=asc&sort[title]=asc` +
    "&populate=*" +
    extra
  );
}

export function getPieceSelection(query: {
  collectionId?: number;
  limit?: number;
} = {}): Promise<Piece[]> {
  const where = query.collectionId
    ? `&filters[collection]=${query.collectionId}`
    : "";
  const limit = query.limit ? `&pagination[pageSize]=${query.limit}` : "";
  return strapi<Piece[]>(piecesQuery(where + limit));
}

export async function getCollectionWithPieces(
  slug: string,
  page = 1,
  pageSize = 12
): Promise<{ collection: Collection; pieces: Paginated<Piece> }> {
  const result = await strapi<Collection | Collection[]>(
    `/collections?filters[slug]=${encodeURIComponent(slug)}&populate=*`
  );
  const collection = Array.isArray(result) ? result[0] : result;
  if (!collection || !collection.id) {
    throw new ApiError(404, `Kollektion „${slug}“ nicht gefunden`);
  }
  // Vollständige Antwort inkl. `meta.pagination` (Seitenzähler für die Pager).
  const pieces = await strapiRaw<Paginated<Piece>>(
    piecesQuery(
      `&filters[collection]=${collection.id}` +
        `&pagination[page]=${page}` +
        `&pagination[pageSize]=${pageSize}` +
        "&pagination[withCount]=true"
    )
  );
  // Defensive: Strapi liefert Listen unter `data`; ohne `meta` bei 404-Fällen.
  if (!pieces.data) {
    throw new ApiError(502, "Strapi: Stücke-Liste ohne Daten");
  }
  return { collection, pieces };
}

export function getLatestNews(limit = 5): Promise<NewsItem[]> {
  return strapi<NewsItem[]>(
    `/news-items?sort[date]=desc&sort[title]=asc` +
      `&pagination[pageSize]=${limit}&populate=*`
  );
}
