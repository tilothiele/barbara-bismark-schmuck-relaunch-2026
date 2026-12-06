"use strict";

const path = require("path");
const fs = require("fs");
const { createStrapi } = require("@strapi/strapi");

async function main() {
  const strapi = await createStrapi({ appDir: path.resolve(__dirname, "..") });
  await strapi.load();
  try {
    const TOKEN_UID = "admin::api-token";
    const token = await strapi.service(TOKEN_UID).create({
      data: { name: "Relaunch-2026 (read-only) #2", type: "read-only", lifecycle: "regular" },
    });
    const key = (token.accessKey || "").trim();
    fs.writeFileSync("/tmp/tok2.txt", key + "\n", { mode: 0o600 });
    console.log(`id=${token.id} key=${key ? key.slice(0, 12) + "… (len " + key.length + ")" : "LEER"}`);
  } finally {
    await strapi.destroy(1, 0);
    process.exit(0);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
