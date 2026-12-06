"use strict";

/*
 * REST-Endpunkte für die API „collection“ (Strapi-5.65 Core-Factory).
 *
 * Der Router-Prefix des Content-API-Routers ist standardmäßig /api
 * (config "api.rest.prefix"); der Pfad enthält schon den Plural aus dem
 * Schemas-info (z. B. /pages, /news-items, /global).
 */

const { factories } = require("@strapi/core");

module.exports = factories.createCoreRouter("api::collection.collection", {
  type: "content-api",
});
