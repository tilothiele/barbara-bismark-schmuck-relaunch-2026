"use strict";
const path = require("path");
const fs = require("fs");
const { createStrapi } = require("@strapi/strapi");

async function main() {
  const strapi = await createStrapi({ appDir: path.resolve(__dirname, "..") });
  await strapi.load();
  try {
    const tokens = await strapi.query("admin::api-token").findMany({
      where: { type: "read-only", kind: "content-api" },
    });
    const t = tokens.find((x) => x && x.accessKey);
    if (!t) {
      console.error("Kein Token mit Key gefunden.");
      process.exit(1);
    }
    fs.writeFileSync("/tmp/tok.txt", t.accessKey.trim() + "\n", { mode: 0o600 });
    console.log(`Key (id=${t.id}, name=${t.name || "-"}) → /tmp/tok.txt`);
  } finally {
    await strapi.destroy(1, 0);
    process.exit(0);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
