# Spezifikation — Relaunch barbara-bismark-schmuck.de

Stand: 2026-12-06 · Status: funktionsfähiger Proof of Concept (Backend + Frontend + Seed + Postgres)
Zielordner: `relaunch-2026/` (Backend `backend/`, Frontend `frontend/`)

## 1. Auftrag

Neuaufbau der Website von Barbara Bismark, Schmuckwerkstatt Krefeld:

- Inhalte (Seiten, Kollektionen, Schmuckstücke, Aktuelles, Menü, Kontaktdaten) sind im
  CMS veränderbar, ohne am Layout zu rütteln.
- Das Layout ist hart-kodiert (kein Page-Builder-Frontend, keine Theme-Packs).
- Sections werden im CMS als Dynamic Zones komponiert; das Frontend kennt eine feste
  Registry bekannter Section-Typen und rendert sie in der CMS-Reihenfolge.
- Mobile first; Desktop ≥ 720/1080 px mit mehrspaltigen Bereichen.
- Design gemäß Kundenbrief: natürlich, hochwertig, ruhig, galeriehaft, Großformat,
  Weißraum als Hauptmaterial. Palette Creme `#F5F1E9` / Sand `#D8CBB9` / Anthrazit `#292824` /
  Salbei `#9A9C85`. Details in `DESIGN.md`.
- Betrieb: Docker-Images für Backend und Frontend, gemeinsamer Makefile-Aufruf zum
  Bauen/Pushen; Repository über Env-Variable umsteuerbar (Default leer).
- Datenbank: eingebettetes SQLite aus der Box, PostgreSQL auf Umgebungsvariablen-Basis.

## 2. Stack & Versionen

| Teil | Technologie | Version |
|---|---|---|
| CMS/Backend | Strapi (Community) | 5.65.0 (`@strapi/strapi`) |
| Datenbank | SQLite (default) / PostgreSQL | SQLite via `better-sqlite3` 11.x; `pg` 8.x |
| Frontend | Next.js (App Router, React Server Components, handgeschriebenes CSS) | 15.5.x, React 19 |
| Sprache | TypeScript (Frontend) / JavaScript (Backend) | TS 5.9 |
| Laufzeit | Node.js | **22.x zwingend** (`engines: >=22 <=26`) |
| Fonts | lokal gehostet (`next/font/local`, Woff2 in `frontend/vendor/fonts/`) | Cormorant Garamond 300–600 + italisch; Manrope 400–700 |

## 3. Architektur

```
┌────────────────────────┐        REST (Bearer)      ┌─────────────────────────┐
│  Next.js 15 (RSC/SSG)  │ ────────────────────────▶ │  Strapi 5.65            │
│  app/…                │  /api/global              │  src/api/{global,page,  │
│  components/sections  │  /api/pages, …            │   collection,piece,news}│
│  lib/api.ts (Client)  │                          │  + Upload (public/)      │
└────────────────────────┘                          └─────────────────────────┘
        │                                                     │
        ▼                                                     ▼
  Bilder über /_next/image                       Dateien: backend/public/uploads/*.jpg
  (Server-seitig von Strapi geholt)              (lokal serviert, kein Provider)
```

- **Rendering:** Alle Seiten werden beim Build statisch gerendert (SSG), mit
  `revalidate: 60` (ISR) und dynamisch nachgeladen, wenn der Slug neu angelegt wurde.
- **Zugriff:** In Strapi 5.65 gibt es für die API keine offene „Public“-Role mehr —
  jeder öffentliche Aufruf braucht ein **read-only API-Token** (Bearer). Das Frontend
  hält das Token serverseitig (`STRAPI_TOKEN`); es steht **nicht** in `NEXT_PUBLIC_*`.
- **Bilder:** 22 Produktfotos liegen als Dateien in `backend/public/uploads/`; die
  Media-Records (DB) referenzieren sie per Pfad. Strapi liefert sie unter
  `/uploads/<name>`; das Frontend lädt sie über `next/image` (Server holt die Bytes
  von Strapi, `remotePatterns` in `next.config.ts`).

## 4. Content-Modell

| UID | Art | Beschreibung |
|---|---|---|
| `global` (Single Type) | globale Einstellungen | Marke, Adresse, Telefon, Öffnungszeiten, Footernotiz, Menü (`nav-item`[]) |
| `api::page.page` | Collection (Dynamic Zone `body`) | Seiten: `home`, `ueber-mich`, `kontakt-aktuelles`, `impressum` |
| `api::collection.collection` | Collection | Kollektionen mit `cover` (Medien), `description` (Blocks), `position` |
| `api::piece.piece` | Collection | Schmuckstücke mit `image` (Medien), `material`, `collection` (Relation), `position` |
| `api::news.news` (Plural `news` → Endpoint `news-items`) | Collection | Aktuelles (`date`, `body`) |

Alle Collection/Single-Typen außer `global` nutzen `draftAndPublish: true`; der Seed
setzt `publishedAt` und publiziert direkt.

Komponenten (`src/components/…`):

| Namespace | Komponenten |
|---|---|
| `global.*` | `nav-item`, `contact-line`, `seo` |
| `sections.*` | `hero` (inkl. `image`+`imageCaption`), `intro`, `collections`, `pieces`, `image-text` (inkl. `image`+`caption`+`imagePosition`), `timeline` (+`timeline-entry`), `news`, `cta`, `contact` |

Der Frontend-Renderer liegt in `frontend/components/sections.tsx` (Registry
`RENDERERS`: key = `__component`). Unbekannte Section-Typen werden still ignoriert —
das CMS kann neue Komponenten anlegen, ohne das Frontend zu brechen (sie erscheinen
dann schlicht nicht).

Seiten-Struktur (Seed):

- `home`: Hero → Kollektionen → Stücke-Auswahl (6) → Bild/Text (Mohnring) → Kontakt
- `ueber-mich`: Bild/Text (Material & Oberfläche) → Zeitachse → Kontakt
- `kontakt-aktuelles`: Kontakt → Aktuelles (4)
- `impressum`: Fließtext

## 5. REST-API (Strapi 5.65, getestet)

Alle Endpunkte unter `http://<host>:1337/api/…`, mit Header
`Authorization: Bearer <read-only-Token>`.

Beispiele:

```
GET /api/global?populate=*
GET /api/pages?filters[slug]=home&populate=*                    # Meta inkl. SEO-Komponente
GET /api/pages?filters[slug]=home&populate[body][populate]=*    # Dynamic Zone inkl. Medien
GET /api/collections?sort[position]=asc&sort[title]=asc&populate=*
GET /api/pieces?sort[position]=asc&filters[collection]=2&populate=*
GET /api/pieces?…&pagination[page]=2&pagination[pageSize]=12&pagination[withCount]=true
GET /api/news-items?sort[date]=desc&sort[title]=asc&populate=*
```

Sonderregeln (in 5.65 beobachtet, alle getestet):

- `populate[*]` und `populate[<zone>][populate]=*` sind in **einem Request
  inkompatibel** (HTTP 400). → `frontend/lib/api.ts` macht daher zwei parallele Calls
  für eine Seite und verschmilzt `body` (Medien) mit der Vollantwort (SEO).
- Medien **innerhalb von Dynamic-Zone-Komponenten** (z. B. `hero.image`) werden nur
  von `populate[body][populate]=*` geladen — nicht von barem `populate=*`.
- Filter auf Relationen: `filters[collection]=2` oder `filters[collection][$eq]=2`
  (Nicht: `filters[collection][id][$eq]=2` → 0 Treffer).
- Sortierung ist stackbar: `sort[position]=asc&sort[title]=asc`.
- Fields: `fields[0]=slug` (für `generateStaticParams`).
- Pagination: `pagination[page]`, `pagination[pageSize]`, Meta via
  `pagination[withCount]=true`.
- Status-Filter `status=public` ist entbehrlich, da der Seed alles publiziert.

## 6. Tokens & Secrets

- **API-Token:** `strapi.service("admin::api-token").create({ data: { name, type: "read-only" } })`.
  Der Klartext erscheint **nur im Create-Response** unter `accessKey` (die DB-Spalte
  `accessKey` enthält den HMAC-SHA512-Hash mit Salt aus `API_TOKEN_SALT`).
  Der Seed zeigt ihn beim Erstellen an und ist idempotent (existierendes Token
  mit demselben Namen wird nicht doppelt angelegt).
- **Aktives Arbeits-Token (dev, read-only, SQLite-Instanz):** siehe `frontend/.env.local`
  (`STRAPI_TOKEN`) und `/tmp/tok.txt`. Bei Verlust neu erzeugen (siehe oben) — alte
  Tokens lassen sich in der DB nur löschen, nicht enthashen.
- Admin-Login: `admin@barbara-bismark.local` / Passwort in `backend/.env`
  (`ADMIN_PASSWORD`).
- `APP_KEYS`, `API_TOKEN_SALT`, `TRANSFER_TOKEN_SALT`, `ADMIN_JWT_SECRET` in
  `backend/.env` (gitignoriert).

## 7. Umgebungsvariablen

### Backend (`backend/`)

| Variable | Default | Zweck |
|---|---|---|
| `APP_NAME` | `Barbara Bismark CMS` | Admin-Titel |
| `APP_KEYS` | — | zwei Base64-Keys, JWT-Signing (Pflicht) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@barbara-bismark.local` / — | Seed-Admin |
| `DATABASE_CLIENT` | `sqlite` | `sqlite` oder `postgresql` |
| `DATABASE_FILENAME` | `.data/strapi.sqlite` | SQLite-Datei |
| `POSTGRES_HOST` / `POSTGRES_PORT` / `POSTGRES_NAME` | `localhost` / `5432` / `barbara_bismark` | Postgres-Ziel |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | `strapi` / (leer) | Postgres-Login |
| `POSTGRES_SSL` | — | `true` → SSL (rejectUnauthorized: false) |
| `HOST` / `PORT` | `0.0.0.0` / `1337` | Server |
| `ALLOW_ORIGIN` | `http://localhost:3000` | CORS |
| `API_TOKEN_SALT`, `TRANSFER_TOKEN_SALT`, `ADMIN_JWT_SECRET` | — | Pflicht |

### Frontend (`frontend/`)

| Variable | Default | Zweck |
|---|---|---|
| `STRAPI_URL` | `http://localhost:1337` | API-Basis (serverseitig) |
| `STRAPI_TOKEN` | — | read-only Bearer-Token (serverseitig, **kein** `NEXT_PUBLIC_`) |
| `STRAPI_HOST` / `STRAPI_PORT` | `localhost` / `1337` | `remotePatterns` für `next/image` |

## 8. Projektstruktur

```
relaunch-2026/
├── DESIGN.md                  # Designplan (Farbe, Typo, Layout, Prinzipien)
├── SPEC.md                    # diese Datei
├── backend/
│   ├── config/                # app.js, server.js, admin.js, database.js, middlewares.js, plugins.js
│   ├── src/api/{global,page,collection,piece,news}/    # Content-APIs (Core Router/Controller/Service)
│   ├── src/components/{global,sections}/*.json         # 13 Componentschemas
│   ├── scripts/seed.js        # idempotenter Seed (22 Media + Inhalte + Admin + Token)
│   ├── public/uploads/*.jpg   # 22 Produktfotos
│   ├── .env                   # Secrets (gitignoriert)
│   └── package.json           # @strapi/strapi 5.65, better-sqlite3, pg
└── frontend/
    ├── app/{layout,page,[slug]/page,schmuck/…,not-found}.tsx
    ├── components/{header,footer,plate,sections,skip-link}.tsx
    ├── lib/{api,types,media,prose}.*(tsx)
    ├── vendor/fonts/*.woff2   # lokal gehostete Fonts (Build ohne Google-Abhängigkeit)
    ├── next.config.ts         # remotePatterns für Strapi-Uploads
    └── .env.local             # STRAPI_URL + STRAPI_TOKEN
```

## 9. Entwicklung & Betrieb

### Lokal (Node 22 erforderlich: `PATH="$HOME/.nvm/versions/node/v22.22.3/bin:$PATH"`)

```bash
# Backend (SQLite)
cd backend && npm run develop          # → http://localhost:1337, Admin unter /admin
cd backend && npm run seed             # Inhalte + Admin + Token (idempotent)

# Frontend
cd frontend && npm install
# .env.local: STRAPI_URL, STRAPI_TOKEN eintragen
cd frontend && npm run dev             # → http://localhost:3000
```

### Frische DB bei Schema-/Datenbruch

```bash
cd backend && rm -f .data/strapi.sqlite* && npm run seed
# oder komplett: Strapi stoppen, .data/ löschen, entwickeln, seeden
```

### Postgres

`DATABASE_CLIENT=postgresql` + `POSTGRES_*` setzen (Default-Werte in `config/database.js`).
Getestet mit PostgreSQL 14 (Treiber `pg` 8.23 in den Dependencies): Migrations, Seed,
REST-Antworten (inkl. Dynamic-Zone-Medien) und Uploads verhalten sich identisch zu SQLite.

```bash
createdb barbara_bismark
DATABASE_CLIENT=postgresql POSTGRES_HOST=localhost POSTGRES_PORT=5432 \
POSTGRES_NAME=barbara_bismark POSTGRES_USER=strapi POSTGRES_PASSWORD=… npm run develop
```

### Routen

| Pfad | Quelle |
|---|---|
| `/` | CMS-Seite `home` (app/page.tsx) |
| `/schmuck` | Kollektions-Übersicht (statisch) |
| `/schmuck/<slug>` | Kollektions-Detail, Seiten à 12 (Pager) |
| `/ueber-mich`, `/kontakt-aktuelles`, `/impressum` | CMS-Seiten (`/[slug]`) |
| unbekannt | `app/not-found.tsx` |

## 10. Bekannte 5.65-Besonderheiten

- CLI lives in `@strapi/strapi` (das Root-Paket `strapi` bleibt bei 3.6.11).
- `createStrapi`, nicht `createCore`; Apps-Dir-Param heißt `appDir`.
- Configs in `backend/config/`, nicht `src/`; `src/index.js` darf keinen `name`-Key haben.
- `config/admin.js` braucht `apiToken.salt`, `auth.secret`, `transfer.token.salt`.
- Media-UID: `plugin::upload.file`; `folderPath` ist ein Pflichtfeld (mindestens `/`).
- Kein `strapi.documentService` in 5.65 — dafür `strapi.documents(uid)` / `strapi.query(uid)`.
- `next/font/google` bricht in dieser Umgebung beim Build (loader.js:122) — daher Fonts
  selbst hosten (`next/font/local`, `vendor/fonts/`).
- `strapi develop` akzeptiert kein `--watcher=false`.
- `better-sqlite3` ist an die Node-Version gebunden (NODE_MODULE_VERSION) — immer Node 22.
