# syntax=docker/dockerfile:1
# ---------------------------------------------------------------------------
# Barbara Bismark — Next.js 15 Frontend
# Fonts sind lokal (vendor/fonts), Build braucht daher kein Google.
# Der Build ist CMS-frei (STRAPI_DISABLED); die Inhalts-Seiten sind
# force-dynamic und rendern bei jedem Request gegen das Backend.
#
# Build args:
#   STRAPI_DISABLED  1 (Default) → API-Calls beim Build überspringen
#   STRAPI_HOSTS     erlaubte Hosts für next/image (kommagetrennt)
#
# Laufzeit:
#   STRAPI_URL    Basis-URL des Backends (Default http://strapi:1337)
#   STRAPI_TOKEN  read-only-Token aus dem Seed-Output
# ---------------------------------------------------------------------------
FROM node:22-slim AS base
WORKDIR /app
ENV NODE_ENV=production

# --- Stage 1: Dependencies --------------------------------------------------
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# --- Stage 2: Build (next build) --------------------------------------------
FROM base AS build
# Der Build läuft bewusst ohne CMS: STRAPI_DISABLED=1 sorgt dafür, dass
# die Content-Endpunkte beim Build sofort Fehler liefern und die Inhalte
# nicht eingebacken werden (Seiten sind force-dynamic, 404-Prüfungen
# werden vom try/catch in den Pages gebändigt).
ARG STRAPI_DISABLED=1
ARG STRAPI_HOSTS="localhost,strapi,strapi-backend,host.docker.internal"
ENV STRAPI_DISABLED=$STRAPI_DISABLED \
    STRAPI_HOSTS=$STRAPI_HOSTS \
    NODE_OPTIONS=--max-old-space-size=3072
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN mkdir -p public && npm run build

# --- Stage 3: Runtime --------------------------------------------------------
FROM base
ENV HOSTNAME=0.0.0.0 \
    PORT=3000 \
    STRAPI_URL="http://strapi:1337"
# STRAPI_TOKEN wird zur Laufzeit durch die Umgebung gesetzt (Seed-Output)
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/package.json ./
# next start lädt die Config zur LAUFEIT — ohne next.config.ts wäre
# images.remotePatterns leer und /_next/image lehnt alle Strapi-Hosts ab.
COPY --from=build /app/next.config.ts ./next.config.ts
COPY --from=build /app/tsconfig.json ./tsconfig.json

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"

CMD ["npm", "run", "start"]
