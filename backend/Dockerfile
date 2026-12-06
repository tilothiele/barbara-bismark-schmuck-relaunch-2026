# syntax=docker/dockerfile:1
# ---------------------------------------------------------------------------
# Barbara Bismark — Strapi 5.65 Backend
# Multi-Stage: Build (Admin-Panel) → Runtime (slim, Native-Modul-kompatibel)
# Build-Arg: STRAPI_ADMIN_PASSWORD optional (wird für den Seed genutzt)
# ---------------------------------------------------------------------------
FROM node:22-slim AS base
WORKDIR /app
ENV NODE_ENV=production

# --- Stage 1: Produktions-Dependencies -------------------------------------
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# --- Stage 2: Admin-Panel bauen (strapi build → ./build) --------------------
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY config ./config
COPY src ./src
COPY public ./public
COPY package.json ./
RUN npx strapi build

# --- Stage 3: Lauffähiges Image --------------------------------------------
FROM base
# Health-Checks ohne curl: node ist vorhanden, /_health per node
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY --from=build /app/config ./config
COPY --from=build /app/src ./src
# public/ enthält die Uploaded-Dateien (uploads/); Volume für Persistenz mounten.
COPY --from=build /app/public ./public
COPY --from=build /app/package.json ./
COPY scripts ./scripts

ENV HOST=0.0.0.0 \
    PORT=1337 \
    DATABASE_CLIENT=sqlite \
    DATABASE_FILENAME=/data/strapi.sqlite
VOLUME ["/data", "/app/public/uploads"]

EXPOSE 1337
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:1337/_health').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"

CMD ["npm", "run", "start"]
