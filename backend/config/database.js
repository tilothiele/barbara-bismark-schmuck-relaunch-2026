"use strict";

/**
 * Datenbank-Konfiguration.
 *
 * Unterstützt zwei Client-Typen über ENV:
 *
 *  - sqlite (Default, eingebettet):
 *      DATABASE_CLIENT=sqlite
 *      DATABASE_FILENAME=.data/strapi.sqlite   (relativ zum Projektordner)
 *
 *  - postgres:
 *      DATABASE_CLIENT=postgresql
 *      POSTGRES_HOST=localhost
 *      POSTGRES_PORT=5432
 *      POSTGRES_NAME=barbara_bismark
 *      POSTGRES_USER=strapi
 *      POSTGRES_PASSWORD=change_me
 */

const path = require("path");

const client = (process.env.DATABASE_CLIENT || "sqlite").toLowerCase();

if (client === "postgres" || client === "postgresql") {
  module.exports = {
    connection: {
      client: "postgres",
      connection: {
        host: process.env.POSTGRES_HOST || "localhost",
        port: process.env.POSTGRES_PORT ? Number(process.env.POSTGRES_PORT) : 5432,
        database: process.env.POSTGRES_NAME || "barbara_bismark",
        user: process.env.POSTGRES_USER || "strapi",
        password: process.env.POSTGRES_PASSWORD || "",
        schema: "public",
        ssl: process.env.POSTGRES_SSL === "true" ? { rejectUnauthorized: false } : false,
      },
      debug: false,
    },
    settings: {
      inferForeignKeys: true,
    },
  };

  return;
}

// Default: eingebettetes SQLite
module.exports = {
  connection: {
    client: "sqlite",
    connection: {
      filename:
        process.env.DATABASE_FILENAME ||
        path.join(__dirname, "..", ".data", "strapi.sqlite"),
    },
    useNullAsDefault: true,
  },
  settings: {
    inferForeignKeys: true,
  },
};
