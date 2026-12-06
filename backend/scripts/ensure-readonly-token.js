"use strict";

/*
 * Einmaliges Skript: legt einen Read-Only-Content-API-Token an und zeigt den
 * Klartext (Feld `accessKey`) einmalig an, falls noch keiner mit Key existiert.
 *
 * Aufruf:  node scripts/ensure-readonly-token.js
 */

const path = require("path");
const { createStrapi } = require("@strapi/strapi");

async function main() {
  const strapi = await createStrapi({ appDir: path.resolve(__dirname, "..") });
  await strapi.load();
  try {
    const TOKEN_UID = "admin::api-token";
    const tokens = await strapi.query(TOKEN_UID).findMany({
      where: { type: "read-only", kind: "content-api" },
    });
    const usable = tokens.find((t) => t && t.accessKey);
    if (usable) {
      console.log(`OK – Read-only-Token mit Key vorhanden (${usable.id}).`);
      return;
    }
    const token = await strapi.service(TOKEN_UID).create({
      data: { name: "Relaunch-2026 (read-only)", type: "read-only", lifecycle: "regular" },
    });
    console.log(`GELEGT – accessKey: ${token.accessKey}`);
  } finally {
    await strapi.destroy(1, 0);
    process.exit(0);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
