import type { Schema, Struct } from '@strapi/strapi';

export interface GlobalContactLine extends Struct.ComponentSchema {
  collectionName: 'components_global_contact_line';
  info: {
    displayName: 'Zeile';
    innerCategory: 'forms';
  };
  attributes: {
    text: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface GlobalNavItem extends Struct.ComponentSchema {
  collectionName: 'components_global_nav_item';
  info: {
    displayName: 'Men\u00FCeintrag';
    innerCategory: 'navigation';
  };
  attributes: {
    title: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface GlobalSeo extends Struct.ComponentSchema {
  collectionName: 'components_global_seo';
  info: {
    displayName: 'SEO';
    innerCategory: 'shared';
  };
  attributes: {
    metaDescription: Schema.Attribute.Text;
    metaTitle: Schema.Attribute.String;
    ogImage: Schema.Attribute.Media<'images'>;
  };
}

export interface SectionsCollections extends Struct.ComponentSchema {
  collectionName: 'components_sections_collections';
  info: {
    description: 'Listet alle ver\u00F6ffentlichten Kollektionen in Positionsreihenfolge.';
    displayName: 'Kollektionen';
    innerCategory: 'sections';
  };
  attributes: {
    heading: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Kollektionen'>;
    intro: Schema.Attribute.Text;
  };
}

export interface SectionsContact extends Struct.ComponentSchema {
  collectionName: 'components_sections_contact';
  info: {
    description: 'Zeigt Anschrift, Telefon und \u00D6ffnungszeiten aus den Statischen Inhalten.';
    displayName: 'Kontakt & Zeiten';
    innerCategory: 'sections';
  };
  attributes: {
    heading: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Besuch & Zeiten'>;
    intro: Schema.Attribute.Text;
  };
}

export interface SectionsCta extends Struct.ComponentSchema {
  collectionName: 'components_sections_cta';
  info: {
    description: 'Kurzer Aufruf mit Link, z. B. Besuchs- Hinweis.';
    displayName: 'Aufforderung';
    innerCategory: 'sections';
  };
  attributes: {
    buttonLabel: Schema.Attribute.String & Schema.Attribute.Required;
    buttonUrl: Schema.Attribute.String & Schema.Attribute.Required;
    heading: Schema.Attribute.String & Schema.Attribute.Required;
    text: Schema.Attribute.Text;
  };
}

export interface SectionsHero extends Struct.ComponentSchema {
  collectionName: 'components_sections_hero';
  info: {
    description: 'Aufmacher: gro\u00DFe \u00DCberschrift, Einleitung, Einzelbild.';
    displayName: 'Hero';
    innerCategory: 'sections';
  };
  attributes: {
    headline: Schema.Attribute.String & Schema.Attribute.Required;
    image: Schema.Attribute.Media<'images'>;
    imageCaption: Schema.Attribute.String;
    kicker: Schema.Attribute.String;
    lead: Schema.Attribute.Text;
    linkLabel: Schema.Attribute.String;
    linkUrl: Schema.Attribute.String;
  };
}

export interface SectionsImageText extends Struct.ComponentSchema {
  collectionName: 'components_sections_image_text';
  info: {
    description: 'Bild neben Text, seitenweise umschaltbar.';
    displayName: 'Bild + Text';
    innerCategory: 'sections';
  };
  attributes: {
    caption: Schema.Attribute.String;
    heading: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'> & Schema.Attribute.Required;
    imagePosition: Schema.Attribute.Enumeration<['right', 'left']> &
      Schema.Attribute.DefaultTo<'right'>;
    text: Schema.Attribute.Blocks & Schema.Attribute.Required;
  };
}

export interface SectionsIntro extends Struct.ComponentSchema {
  collectionName: 'components_sections_intro';
  info: {
    description: '\u00DCberschrift und Flie\u00DFtext.';
    displayName: 'Text';
    innerCategory: 'sections';
  };
  attributes: {
    heading: Schema.Attribute.String;
    text: Schema.Attribute.Blocks & Schema.Attribute.Required;
  };
}

export interface SectionsNews extends Struct.ComponentSchema {
  collectionName: 'components_sections_news';
  info: {
    description: 'Zeigt die neuesten Eintr\u00E4ge aus \u201EAktuelles\u201C (neueste zuerst).';
    displayName: 'Aktuelles';
    innerCategory: 'sections';
  };
  attributes: {
    heading: Schema.Attribute.String & Schema.Attribute.DefaultTo<'Aktuelles'>;
    limit: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<4>;
  };
}

export interface SectionsPieces extends Struct.ComponentSchema {
  collectionName: 'components_sections_pieces';
  info: {
    description: 'W\u00E4hlt Schmuckst\u00FCcke aus einer Kollektion (oder allen) aus.';
    displayName: 'St\u00FCckauswahl';
    innerCategory: 'sections';
  };
  attributes: {
    collection: Schema.Attribute.Relation<
      'manyToOne',
      'api::collection.collection'
    >;
    heading: Schema.Attribute.String & Schema.Attribute.Required;
    intro: Schema.Attribute.Text;
    limit: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<6>;
    linkLabel: Schema.Attribute.String;
    linkUrl: Schema.Attribute.String;
  };
}

export interface SectionsTimeline extends Struct.ComponentSchema {
  collectionName: 'components_sections_timeline';
  info: {
    description: 'Bemerkenswerte Abschnitte: linkes Jahr/Beschriftung, rechts Text.';
    displayName: 'Zeitleiste';
    innerCategory: 'sections';
  };
  attributes: {
    entries: Schema.Attribute.Component<'sections.timeline-entry', true>;
    heading: Schema.Attribute.String;
  };
}

export interface SectionsTimelineEntry extends Struct.ComponentSchema {
  collectionName: 'components_sections_timeline_entry';
  info: {
    displayName: 'Zeitleisten-Eintrag';
    innerCategory: 'sections';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    text: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'global.contact-line': GlobalContactLine;
      'global.nav-item': GlobalNavItem;
      'global.seo': GlobalSeo;
      'sections.collections': SectionsCollections;
      'sections.contact': SectionsContact;
      'sections.cta': SectionsCta;
      'sections.hero': SectionsHero;
      'sections.image-text': SectionsImageText;
      'sections.intro': SectionsIntro;
      'sections.news': SectionsNews;
      'sections.pieces': SectionsPieces;
      'sections.timeline': SectionsTimeline;
      'sections.timeline-entry': SectionsTimelineEntry;
    }
  }
}
