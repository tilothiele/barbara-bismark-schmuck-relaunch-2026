# ============================================================================
# Barbara Bismark — Relaunch 2026
#
# Usage:
#   make build                  # beide Images bauen
#   make push REPO=ghcr.io/me/ VERSION=v2026.12  # bauen + pushen
#   make up / down / logs       # docker-compose (Postgres + Backend + Frontend)
#   make seed                   # Seed in die laufende Backend-Instanz
#
# REPO      Präfix für die Image-Namen, default leer (lokal)
# VERSION   Tag, default "latest"
# ============================================================================

REPO     ?=
VERSION  ?= latest
COMPOSE  ?= docker compose

BACKEND_IMAGE  := $(REPO)barbara-bismark-backend:$(VERSION)
FRONTEND_IMAGE := $(REPO)barbara-bismark-frontend:$(VERSION)

.PHONY: build build-backend build-frontend push up down logs ps seed reset

build: build-backend build-frontend

build-backend:
	$(info → build $(BACKEND_IMAGE))
	docker build -t $(BACKEND_IMAGE) relaunch-2026/backend

build-frontend:
	$(info → build $(FRONTEND_IMAGE))
	docker build -t $(FRONTEND_IMAGE) relaunch-2026/frontend

push:
	@test -n "$(REPO)" || { echo "REPO ist leer — setze z. B. REPO=ghcr.io/me/"; exit 1; }
	$(info → push $(BACKEND_IMAGE))
	docker push $(BACKEND_IMAGE)
	$(info → push $(FRONTEND_IMAGE))
	docker push $(FRONTEND_IMAGE)

up:
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f --tail=100

ps:
	$(COMPOSE) ps

# Seed in die (Postgres-)Instanz hinter strapi:1337
seed:
	$(COMPOSE) run --rm strapi npm run seed

# Komplett zurücksetzen (DB-Volumen + Uploads) — ACHTUNG: löscht alle Daten
reset: down
	$(COMPOSE) up -d --build
	@echo "Seed danach mit: make seed"
