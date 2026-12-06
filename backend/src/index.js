"use strict";

/*
 * App-Bootstrap.
 *
 * Enthält einen Kompatibilitäts-Patch für Strapi 5.65:
 * Das „strapi::query“-Middleware definiert `app.request.query` als
 * non-configurable Property. Wenn die Middleware bei einem Doppel-
 * Bootstrap (z. B. via createStrapi + bootstrap) zweimal instanziiert
 * wird, wirft `Object.defineProperty` „Cannot redefine property: query“.
 * Der Patch macht die Instanziierung idempotent (zweiter Aufruf ist
 * ein No-op); beim normalen `strapi start` läuft er genau einmal.
 */

module.exports = {
  register({ strapi }) {
    try {
      const registry = strapi.get("middlewares");
      const original = registry.get("strapi::query");
      if (typeof original === "function") {
        let ran = false;
        registry.set("strapi::query", function queryOnce(...args) {
          if (ran) return undefined;
          ran = true;
          return original(...args);
        });
      }
    } catch {
      /* Registry noch nicht verfügbar – Patch überspringen. */
    }
    return Promise.resolve();
  },
  bootstrap({ strapi }) {
    void strapi;
    return Promise.resolve();
  },
};
