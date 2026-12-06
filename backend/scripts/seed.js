"use strict";

/*
 * Seed-Skript für das Barbara-Bismark-CMS (Strapi v5).
 *
 * - Legt Admin-Konto und einen Read-only-API-Token an.
 * - Registriert lokale Medien aus public/uploads/ (echte Produktfotos).
 * - Belegt Globals, Kollektionen, Schmuckstücke, Seiten und Aktuelles.
 *
 * Aufruf:  npm run seed   (nach npm install)
 */

const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { createStrapi } = require("@strapi/strapi");

const log = (...a) => console.log(...a);
const UPLOAD_DIR = path.join(__dirname, "..", "public", "uploads");

const files = fs.existsSync(UPLOAD_DIR)
  ? fs.readdirSync(UPLOAD_DIR).filter((f) => /\.(jpe?g|png|webp|avif|gif)$/i.test(f))
  : [];

log(`Medien in public/uploads: ${files.join(", ") || "(keine)"}\n`);

function fileExt(name) {
  const m = /\.([a-z0-9]+)$/i.exec(name);
  return m ? m[1].toLowerCase() : "jpg";
}
const MIMES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif" };

function slugToText(slug) {
  return slug
    .replace(/\.[a-z0-9]+$/i, "")
    .split(/[-_]/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

/**
 * Normiert Blocks-Arrays auf das Strapi-5-Format.
 * Legacy `{ type, content }` wird zu `{ type, children: [{ type: "text", text }] }`;
 * Medien-Blöcke bekommen leere `children`.
 */
function withChildren(value) {
  if (Array.isArray(value)) {
    const isBlocks =
      value.length > 0 &&
      value.every((b) => b && typeof b === "object" && typeof b.type === "string");
    if (isBlocks) {
      return value.map((b) => {
        if (Array.isArray(b.children)) return b;
        if (typeof b.content === "string") {
          const { content, ...rest } = b;
          if (content.trim()) {
            return { ...rest, children: [{ type: "text", text: content }] };
          }
          return { ...rest, children: [] };
        }
        return { ...b, children: [] };
      });
    }
    return value.map(withChildren);
  }
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = withChildren(v);
    return out;
  }
  return value;
}

async function main() {
  const strapi = await createStrapi({ appDir: path.resolve(__dirname, "..") });
  await strapi.load();

  const MEDIA_UID = "plugin::upload.file";

  /** Registriert ein lokales Bild als Strapi-Medium oder liefert null. */
  async function media(file, alt, dims) {
    if (!files.some((f) => f.toLowerCase() === file.toLowerCase())) return null;
    const found = await strapi.query(MEDIA_UID).findOne({ where: { url: `/uploads/${file}` } });
    if (found) return found;
    const ext = fileExt(file);
    const name = file.replace(/\.[a-z0-9]+$/i, "");
    const abs = path.join(UPLOAD_DIR, file);
    const size = fs.existsSync(abs) ? fs.statSync(abs).size : 1;
    const width = dims?.width || 484;
    const height = dims?.height || 363;
    const created = await strapi.entityService.create(MEDIA_UID, {
      data: {
        alternativeText: alt || slugToText(name),
        name,
        hash: "bb" + crypto.createHash("md5").update(file).digest("hex"),
        ext,
        mime: MIMES[ext] || "image/jpeg",
        size,
        width,
        height,
        provider: "local",
        url: `/uploads/${file}`,
        folderPath: "/",
      },
    });
    return created;
  }

  // ---------------------------------------------------------------- Globals
  const GLOBAL_UID = "api::global.global";

  // Original-Logo (aus der Legacy-Seite) als Medium registrieren.
  const logo = await media("logo-barbara-bismark.png", "Barbara Bismark · Schmuck", { width: 286, height: 63 });

  try {
    const existing = await strapi.query(GLOBAL_UID).findOne();
    if (existing) {
      if (logo && !existing.logo) {
        await strapi.entityService.update(GLOBAL_UID, existing.id, { data: { logo } });
        log("✓ Globals: Logo angehängt (Rest bleibt erhalten)");
      } else {
        log("Globals existiert bereits – vorhanden.");
      }
    } else {
      await strapi.entityService.create(GLOBAL_UID, {
        data: {
          brandName: "Barbara Bismark",
          brandSub: "Schmuckwerkstatt",
          logo,
          cityLine: "Krefeld · An der Alten Kirche",
          street: "Wiedenhofstraße 58",
          city: "47800 Krefeld",
          addressNote: "Gegenüber der Alten Kirche",
          phone: [
            { text: "02151 5353797" },
            { text: "02151 772398" },
          ],
          openingHours: [
            { text: "Montags geschlossen" },
            { text: "Dienstag bis Freitag 10–13 und 15–18 Uhr" },
            { text: "Samstags 10–14 Uhr" },
          ],
          footerNote:
            "Ich melde mich telefonisch nur zurück, wenn Sie es ausdrücklich wünschen – dann bitte eine kurze Nachricht mit Ihrer Telefonnummer hinterlassen.",
          menu: [
            { title: "Home", url: "/" },
            { title: "Schmuck", url: "/schmuck" },
            { title: "Über mich", url: "/ueber-mich" },
            { title: "Kontakt & Aktuelles", url: "/kontakt-aktuelles" },
            { title: "Impressum", url: "/impressum" },
          ],
        },
      });
      log("✓ Globals");
    }
  } catch (e) {
    log("! Globals:", e.message);
  }

  // ------------------------------------------------------------ Kollektionen
  const COLL_UID = "api::collection.collection";
  const collections = [
    {
      slug: "pflanzenabguesse",
      title: "Pflanzenabgüsse",
      position: 10,
      cover: "kaktus-ring.jpg",
      coverAlt: "Kaktus-Ringe aus Gold und Silber mit organischer Gusshaut",
      description: [
        {
          type: "paragraph",
          content:
            "Oft lasse ich mich von der Natur inspirieren und verwende Pflanzenabgüsse. Die entstehenden Schmuckstücke haben organische Formen und Strukturen, die man mit normalen Goldschmiedetechniken kaum erhalten kann. Die weißlich matte Oberfläche, die sogenannte Gusshaut, belasse ich bewusst.",
        },
      ],
    },
    {
      slug: "fundstuecke",
      title: "Fundstücke",
      position: 20,
      cover: "kiesel-kette.jpg",
      coverAlt: "Kiese, Kette und Armband aus Silber mit Fundsteinen",
      description: [
        {
          type: "paragraph",
          content:
            "Sehr gerne integriere ich die unterschiedlichsten Fundstücke in meinen Schmuck: Ketten aus Kieselsteinen und Strandgut, Ohrhänger mit Glasscherben, Ohrstecker aus Schiefer, Ringe mit angelaufenen Messingknöpfen – in gedeckten, erdigen Farbtönen.",
        },
      ],
    },
    {
      slug: "farbe-form",
      title: "Farbe & Form",
      position: 30,
      cover: "email-kreis.jpg",
      coverAlt: "Ring und Ohrhänger aus Gold und Silber mit Emaille-Kreis",
      description: [
        {
          type: "paragraph",
          content:
            "Immer wieder komme ich auf Entwürfe zurück, die sich durch eine hohe Klarheit in Farbe und Form auszeichnen: satte, reine Farben und geometrische Grundformen, zwischen floral und verspielt.",
        },
      ],
    },
  ];

  const collBySlug = {};
  for (const c of collections) {
    try {
      const existing = await strapi.query(COLL_UID).findOne({ where: { slug: c.slug } });
      if (existing) {
        collBySlug[c.slug] = existing;
        continue;
      }
      const cover = await media(c.cover, c.coverAlt);
      if (!cover) throw new Error(`fehlendes Cover-Bild: ${c.cover}`);
      const created = await strapi.entityService.create(COLL_UID, {
        data: {
          title: c.title,
          slug: c.slug,
          position: c.position,
          description: withChildren(c.description),
          cover,
          publishedAt: new Date().toISOString(),
        },
      });
      collBySlug[c.slug] = created;
      log(`✓ Kollektion „${c.title}“`);
    } catch (e) {
      log(`! Kollektion „${c.title}“: ${e.message}`);
    }
  }

  // ------------------------------------------------------------- Schmuckstücke
  const PIECE_UID = "api::piece.piece";
  const pieces = [
    // Pflanzenabgüsse
    { title: "Kaktus-Ringe", material: "Gold, Silber, Gusshaut", file: "kaktus-ring.jpg", alt: "Kaktus-Ringe aus Gold und Silber mit organischer Gusshaut", coll: "pflanzenabguesse", pos: 10 },
    { title: "Mohnring & -Ohrhänger", material: "Gold", file: "mohn-haenger.jpg", alt: "Mohnring und Mohn-Ohrhänger, Gold", coll: "pflanzenabguesse", pos: 20 },
    { title: "Mohnring & Ohrstecker", material: "Gold", file: "mohn-ausschnitt.jpg", alt: "Mohnring und -Ohrstecker, Gold", coll: "pflanzenabguesse", pos: 30 },
    { title: "Kornrade-Collier", material: "Gold, Lederband", file: "kornrade-collier.jpg", alt: "Collier aus Gold mit Kornrade-Motiv und Lederband", coll: "pflanzenabguesse", pos: 40 },
    { title: "Samenkapsel-Collier", material: "Gold", file: "kapsel-collier.jpg", alt: "Samenkapsel-Collier, Gold", coll: "pflanzenabguesse", pos: 50 },
    { title: "Ast-Ringe", material: "Gold, Silber", file: "ast-ringe.jpg", alt: "Ast-Ringe aus Gold und Silber", coll: "pflanzenabguesse", pos: 60 },
    { title: "Feldahorn-Collier", material: "Silber, Baumwollband", file: "feldahorn-collier.jpg", alt: "Feldahorn-Collier aus Silber mit Baumwollband", coll: "pflanzenabguesse", pos: 70 },
    { title: "Blütenknospen-Collier", material: "Silber, Baumwolle", file: "knospe-collier.jpg", alt: "Blütenknospen-Collier aus Silber", coll: "pflanzenabguesse", pos: 80 },
    { title: "Liliencollier & -Ohrhänger", material: "Silber, Baumwollband", file: "lilly-collier.jpg", alt: "Liliencollier und -Ohrhänger, Silber", coll: "pflanzenabguesse", pos: 90 },
    { title: "Cotyledon Undulata-Ringe", material: "Gold, Silber", file: "undulata-ringe.jpg", alt: "Cotyledon Undulata-Ringe, Gold und Silber", coll: "pflanzenabguesse", pos: 100 },
    // Fundstücke
    { title: "Kieselstein-Collier", material: "Silber, Fundstein", file: "kiesel-collier.jpg", alt: "Collier aus Silber mit Fundstein", coll: "fundstuecke", pos: 10 },
    { title: "Kieselstein-Kette, Armband & Ohrhänger", material: "Silber, Fundsteine", file: "kiesel-kette.jpg", alt: "Kiese, Kette und Armband aus Silber mit Fundsteinen", coll: "fundstuecke", pos: 20 },
    { title: "Kieselstein-Ohrring", material: "Silber, Fundstein", file: "kiesel-ohrring.jpg", alt: "Ohrring aus Silber mit Fundstein", coll: "fundstuecke", pos: 30 },
    { title: "Glasscherben-Ring & -Ohrhänger", material: "Silber, Fundglas", file: "glasscherben.jpg", alt: "Ring und Ohrhänger aus Silber mit abgebrochenem Fundglas", coll: "fundstuecke", pos: 40 },
    { title: "Bakelit-Collier", material: "Gold, Bakelit-Fundstück", file: "bakelit-collier.jpg", alt: "Collier aus Gold mit Bakelit-Fundstück und Baumwollband", coll: "fundstuecke", pos: 50 },
    { title: "Plastikgranulat-Kette", material: "Gold, Plastikgranulat", file: "plastikgranulat.jpg", alt: "Kette aus Gold mit Plastikgranulat vom Strand", coll: "fundstuecke", pos: 60 },
    // Farbe & Form
    { title: "Emaille-Kreis & Ohrhänger", material: "Gold, Silber, Emaille", file: "email-kreis.jpg", alt: "Ring und Ohrhänger aus Gold und Silber mit Emaille-Kreis", coll: "farbe-form", pos: 10 },
    { title: "Ringe & Ohrstecker mit Quarz", material: "Gold, Silber, Quarz", file: "stillleben-ringe.jpg", alt: "Ringe und Ohrstecker aus Gold, Silber, Quarz", coll: "farbe-form", pos: 20 },
    { title: "Keramiktellerring", material: "Gold, Silber, Keramik", file: "tellerring.jpg", alt: "Ring aus Gold und Silber mit Bruchstück eines Keramiktellers", coll: "farbe-form", pos: 30 },
    { title: "Opal-Collier", material: "Gold, Silber, Opal", file: "opal-collier.jpg", alt: "Collier aus Gold und Silber mit Opal und Baumwollband", coll: "farbe-form", pos: 40 },
    { title: "Fundknopf-Ohrstecker & Ring", material: "Gold, Silber, Fundknöpfe", file: "knopf-set.jpg", alt: "Ohrstecker und Ring aus Gold, Silber mit Fundknöpfen", coll: "farbe-form", pos: 50 },
    { title: "Perlenkette", material: "Gold, Zuchtperlen", file: "perlen-kette.jpg", alt: "Kette aus Gold mit Zuchtperlen", coll: "farbe-form", pos: 60 },
  ];

  for (const p of pieces) {
    const image = await media(p.file, p.alt);
    if (!image) {
      log(`! Stück „${p.title}“ übersprungen (kein Bild „${p.file}“). Bild in public/uploads legen und erneut seeden.`);
      continue;
    }
    try {
      const coll = collBySlug[p.coll];
      if (!coll) throw new Error("Kollektion nicht gefunden");
      const existing = await strapi.query(PIECE_UID).findOne({ where: { title: p.title, collection: coll.id } });
      if (existing) continue;
      await strapi.entityService.create(PIECE_UID, {
        data: {
          title: p.title,
          material: p.material,
          image,
          collection: coll,
          position: p.pos,
          publishedAt: new Date().toISOString(),
        },
      });
      log(`✓ Stück „${p.title}“`);
    } catch (e) {
      log(`! Stück „${p.title}“: ${e.message}`);
    }
  }

  // ------------------------------------------------------------------ News
  const NEWS_UID = "api::news.news";
  const news = [
    { date: "2026-11-29", title: "Ab dem ersten Advent", body: "Ab dem ersten Advent sind ausgewählte Einzelstücke reduziert im Angebot. Reduzierte Ware ist vom Umtausch ausgeschlossen. Schauen Sie sich inspiriert an." },
    { date: "2026-12-19", title: "Weihnachtliche Zeiten", body: "Ab dem ersten Advent ist die Schmuckwerkstatt an allen Wochentagen zwischen 10 und 18 Uhr geöffnet." },
    { date: "2026-12-24", title: "Heiligabend", body: "Am Heiligabend ist der Laden bis 14 Uhr geöffnet." },
    { date: "2026-12-28", title: "Winterpause", body: "Nach den Feiertagen bleibt die Werkstatt bis zum 10. Januar 2027 geschlossen." },
  ];
  for (const n of news) {
    const existing = await strapi.query(NEWS_UID).findOne({ where: { title: n.title } });
    if (existing) continue;
    await strapi.entityService.create(NEWS_UID, {
      data: { ...n, publishedAt: new Date().toISOString() },
    });
    log(`✓ Aktuelles „${n.title}“`);
  }

  // ------------------------------------------------------------------ Seiten
  const PAGE_UID = "api::page.page";
  async function upsertPage(slug, entry) {
    const existing = await strapi.query(PAGE_UID).findMany({ where: { slug } });
    if (existing.length > 0) {
      // 5.65: Update berührt nur die Draft-Zeile, die API liefert die
      // Live-Zeile eines Dokuments (beide teilen document_id). Sauberer Weg:
      // alle Zeilen löschen und neu mit `publishedAt` anlegen (publiziert).
      for (const row of existing) {
        await strapi.entityService.delete(PAGE_UID, row.id);
      }
      await strapi.entityService.create(PAGE_UID, {
        data: withChildren({ slug, ...entry, publishedAt: new Date().toISOString() }),
      });
      log(`✓ Seite „${slug}“ neu angelegt`);
    } else {
      await strapi.entityService.create(PAGE_UID, {
        data: withChildren({ slug, ...entry, publishedAt: new Date().toISOString() }),
      });
      log(`✓ Seite „${slug}“ erstellt`);
    }
  }

  const heroImage = await media("kaktus-ring.jpg", "Kaktus-Ringe, Gold und Silber, Gusshaut");
  const mohnImage = await media("mohn-haenger.jpg", "Mohnring und -Ohrhänger, Gold");
  const stilllebenImage = await media("stillleben-ringe.jpg", "Ringe und Ohrstecker, Gold, Silber, Quarz");
  const portraitImage = await media("barbara-portrait.jpg", "Barbara Bismark, Goldschmiedin", {
    width: 292,
    height: 363,
  });

  // --- Home
  await upsertPage("home", {
    title: "Home",
    body: [
      {
        __component: "sections.hero",
        kicker: "Schmuckwerkstatt · Krefeld",
        headline: "Unikate, Kleinserien und Dauerbrenner aus Gold und Silber",
        lead: "Handgefertigt in Krefeld. Oft inspiriert von der Natur, teils in klaren Farben und einfachen Formen – die Oberflächen bleiben bewusst matt.",
        linkLabel: "Kollektionen ansehen",
        linkUrl: "/schmuck",
        image: heroImage,
        imageCaption: "Kaktus-Ringe, Gold und Silber – die matte Gusshaut bleibt bewusst",
      },
      {
        __component: "sections.collections",
        heading: "Kollektionen",
        intro: "Drei Wege in die Werkstatt: organisch, gefunden, klar.",
      },
      {
        __component: "sections.pieces",
        heading: "Aus der Werkstatt",
        intro: "Ein paar Stücke, die gerade auf dem Tisch liegen.",
        limit: 6,
        linkLabel: "Alle Stücke ansehen",
        linkUrl: "/schmuck",
      },
      {
        __component: "sections.image-text",
        heading: "Einfache Dinge, gut gemacht",
        text: [
          {
            type: "paragraph",
            content:
              "Bei meinen Schmuckstücken steht nicht der materielle Wert im Vordergrund, sondern die Ästhetik, die vom Material und vom Entwurf ausgeht. Neben Fundstücken verwende ich wertfreie Materialien wie Glasperlen, Papier, Horn, Knochen oder Holz – so entstehen Einzelstücke und kleinere Serien, die die Schönheit einfacher Dinge hervorheben.",
          },
          {
            type: "paragraph",
            content:
              "Das Grundmaterial ist zumeist Silber, bisweilen Kupfer oder auch hochkarätiges Gold. Die Oberflächen halte ich stets matt, und die einfachen Verschlüsse fertige ich weitmöglichst selbst, um sie gut in die Gestaltung integrieren zu können.",
          },
        ],
        image: mohnImage,
        caption: "Mohnring und -Ohrhänger, Gold",
        imagePosition: "right",
      },
      {
        __component: "sections.contact",
        heading: "Besuch in Krefeld",
        intro: "Wiedenhofstraße 58, gegenüber der Alten Kirche. Die Zeiten stehen in Kontakt & Aktuelles.",
      },
    ],
  });

  // --- Über mich
  await upsertPage("ueber-mich", {
    title: "Über mich",
    intro: [
      {
        type: "paragraph",
        content:
          "Barbara Bismark ist seit 1998 Goldschmiedin – zuerst in Quimper (Frankreich), dann in Meerbusch und Krefeld, seit 2011 selbstständig. Ihre Schmuckstücke leben nicht vom materiellen Wert, sondern von Form, Material und der Hand, die sie macht.",
      },
    ],
    body: [
      {
        __component: "sections.image-text",
        heading: "Barbara Bismark",
        text: [
          {
            type: "paragraph",
            content:
              "Goldschmiedin seit 1998 – zuerst in Quimper (Frankreich), dann in Meerbusch und Krefeld, seit 2011 mit eigener Werkstatt. Jede Arbeit entsteht an der Werkbank: Entwürfen, gießen, fassen, mattieren.",
          },
        ],
        image: portraitImage,
        caption: "Barbara Bismark, Goldschmiedin",
        imagePosition: "right",
      },
      {
        __component: "sections.image-text",
        heading: "Material & Oberfläche",
        text: [
          {
            type: "paragraph",
            content:
              "Das Grundmaterial ist zumeist Silber, bisweilen Kupfer oder auch hochkarätiges Gold, das ich in manchen Fällen mit den grauen Metallen Titan und Tantal absetze. Die Oberflächen halte ich stets matt.",
          },
        ],
        image: stilllebenImage,
        caption: "Ringe und Ohrstecker, Gold, Silber, Quarz",
        imagePosition: "left",
      },
      {
        __component: "sections.timeline",
        heading: "Mein Weg",
        entries: [
          { label: "Seit November 2025", text: "Werkstatt in der Wiedenhofstraße 58, in der Innenstadt" },
          { label: "2019 – 2025", text: "Schmuckwerkstatt in der Friedrich-Ebert-Straße 209, Krefeld" },
          { label: "Seit 2011", text: "Selbständige Goldschmiedin" },
          { label: "2003 – 2011", text: "Goldschmiedin in Quimper (Frankreich), Meerbusch und Krefeld" },
          { label: "1998 – 2002", text: "Goldschmiedelehre in Pforzheim und Eisingen, Gesellenprüfung" },
          { label: "1998", text: "Zweites Staatsexamen zur Grund- und Hauptschullehrerin in Niebüll" },
          { label: "1991", text: "Abitur in Celle" },
          { label: "1971", text: "Geboren in Münster" },
        ],
      },
      {
        __component: "sections.cta",
        heading: "Zu Besuch in der Werkstatt",
        text: "Zeiten und Hinweise stehen in Kontakt & Aktuelles.",
        buttonLabel: "Kontakt & Zeiten ansehen",
        buttonUrl: "/kontakt-aktuelles",
      },
    ],
  });

  // --- Kontakt & Aktuelles
  await upsertPage("kontakt-aktuelles", {
    title: "Kontakt & Aktuelles",
    intro: [
      {
        type: "paragraph",
        content:
          "Der Umzug von der Friedrich-Ebert-Straße liegt hinter uns! Seit Ende November finden Sie die Schmuckwerkstatt in der Krefelder Innenstadt – gegenüber der Alten Kirche.",
      },
    ],
    body: [
      {
        __component: "sections.contact",
        heading: "Kontakt & Zeiten",
      },
      {
        __component: "sections.intro",
        heading: "Zahlung & Altgold",
        text: [
          { type: "paragraph", content: "Barzahlung, EC-Karte, Echtzeitüberweisung." },
          {
            type: "paragraph",
            content:
              "Für den Ankauf von Altgold kann der Betrag direkt per Echtzeitüberweisung auf Ihr Konto angewiesen werden – nur gegen Vorlage eines gültigen Personalausweises.",
          },
        ],
      },
      {
        __component: "sections.news",
        heading: "Aktuelles",
        limit: 5,
      },
    ],
  });

  // --- Impressum
  await upsertPage("impressum", {
    title: "Impressum",
    intro: [
      { type: "paragraph", content: "Angaben gemäß § 5 TMG" },
      { type: "paragraph", content: "Barbara Bismark · Schmuckwerkstatt" },
      { type: "paragraph", content: "Wiedenhofstraße 58, 47800 Krefeld" },
      { type: "paragraph", content: "Telefon: 02151 5353797" },
      { type: "paragraph", content: "Inhaberin: Barbara Bismark" },
      { type: "paragraph", content: "Berufsbezeichnung: Goldschmiedin (verliehen in der Bundesrepublik Deutschland)" },
      {
        type: "paragraph",
        content:
          "Hinweis: Beispieldaten für den Relaunch – vor dem Livegang durch verbindliche Angaben ersetzen.",
      },
    ],
    body: [],
  });

  // ------------------------------------------------------------------ Admin
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@barbara-bismark.local";
    const adminPassword = process.env.ADMIN_PASSWORD || "BBismark-2026-Relaunch";
    const adminCount = (await strapi.query("admin::user").findMany()).length;
    if (adminCount > 0) {
      log(`Admin-Konto(s) vorhanden (${adminCount}) – übersprungen.`);
    } else {
      // Strapi 5.65: `create`/`createFirstAdmin` nehmen die Attribute DIREKT
      // (keine `{data: …}`-Hülle — die erzeugt User ohne E-Mail/Password).
      // `createFirstAdmin` setzt isActive, Super-Admin-Rolle und löscht das
      // registrationToken korrekt. Login-Pfad der Instanz: POST /admin/login
      await strapi.service("admin::user").createFirstAdmin({
        email: adminEmail,
        password: adminPassword,
        firstname: "Barbara",
        lastname: "Bismark",
      });
      log(`✓ Admin-Konto (Super-Admin): ${adminEmail}`);
      log(`   (Login: UI unter /admin, API über POST /admin/login)`);
    }
  } catch (e) {
    log(`! Admin-Konto: ${e.message}`);
  }

  try {
    const TOKEN_UID = "admin::api-token";
    // 5.65: Das `name`-Attribut wird bei entityService-Creates nicht
    // persistiert (Spalte bleibt null) — Idempotenz daher über die Existenz
    // eines read-only-Content-API-Tokens prüfen.
    const already =
      (await strapi.query(TOKEN_UID).findMany({ where: { type: "read-only", kind: "content-api" } })).length > 0;
    if (already) {
      log("API-Token (read-only) existiert bereits – kein neuer Token.");
      log("     Hinweis: Der Klartext wird nur beim Erstellen einmalig angezeigt (Feld `accessKey`).");
    } else {
      const token = await strapi.service("admin::api-token").create({
        data: { name: "Relaunch-2026 (read-only)", type: "read-only", lifecycle: "regular" },
      });
      log(`✓ API-Token (read-only) erstellt: ${token.accessKey}`);
      log("     Klartext jetzt speichern – er wird in der DB nur als Hash abgelegt.");
    }
  } catch (e) {
    log("! API-Token:", e.message);
  }

  await strapi.destroy(1, 0);
  log("\nSeed abgeschlossen.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
