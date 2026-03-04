# Music Store Platform

A full-stack showcase of a production-style microservices architecture built on the [Chinook dataset](https://github.com/lerocha/chinook-database) — a digital music store with tracks, albums, artists, customers, and invoices.

The goal of this project is to demonstrate how a modern backend system is actually put together: typed APIs, async messaging, distributed tracing, structured logs, and a real frontend — not just a CRUD app with a database. Observability is handled by the LGTM stack (Loki, Grafana, Tempo, Prometheus), provisioned and ready on first boot.

---

## Architecture

```
Browser (React + Refine)
        │  HTTP + Bearer token
        ▼
  NestJS API  (:3000)
        │  RabbitMQ RPC
        ▼
  Python Workers
        │  SQLAlchemy
        ▼
  PostgreSQL (Chinook)
```

**Request flow:** The NestJS web-api handles HTTP and auth. For any data query or mutation, it publishes a message to RabbitMQ and waits for a reply. Python workers consume those messages, query PostgreSQL via SQLAlchemy, and reply with the result. This keeps the API stateless and the data logic isolated in workers.

**Why RabbitMQ RPC instead of direct DB access from NestJS?** It demonstrates the messaging pattern, allows workers to be scaled or replaced independently, and gives a realistic backbone for a system that would eventually have more async workloads.

---

## Stack

| Layer         | Technology                                      |
|---------------|-------------------------------------------------|
| Frontend      | React, [Refine](https://refine.dev), MUI, Vite  |
| API           | NestJS (TypeScript)                             |
| Workers       | Python, SQLAlchemy, Pika                        |
| Database      | PostgreSQL (Chinook dataset)                    |
| Messaging     | RabbitMQ (RPC pattern)                          |
| Auth          | [Better Auth](https://www.better-auth.com) (email/password + bearer tokens) |
| Observability | Grafana, Tempo (traces), Loki (logs), Prometheus (metrics) |

---

## Screenshots

**Tracks** — 3,503 tracks from the Chinook dataset with live search across name, artist, and album.

![Tracks list](screenshots/ui-view-tracks.png)

**Create Invoice** — select a customer and pick tracks from the full catalogue. Submitting the form triggers a RabbitMQ RPC call to the Python workers, which write the invoice to PostgreSQL and reply with the result.

![Create invoice](screenshots/ui-create-invoice.png)

**Swagger UI** — all endpoints documented and explorable at `/docs`, including bearer token auth.

![Swagger UI](screenshots/swagger.png)

**Distributed trace** — a single `GET /tracks` request traced end-to-end across two services: NestJS middleware stack → RabbitMQ publish → Python worker → PostgreSQL queries → reply. 20 spans, 281 ms total.

![Distributed trace in Tempo](screenshots/grafana-trace.png)

**Metrics** — 320+ Prometheus metrics scraped from both services, browsable in Grafana's metrics drilldown. Includes DB connection pool stats, operation duration histograms, and runtime metrics.

![Prometheus metrics in Grafana](screenshots/grafana-metrics.png)

---

## Prerequisites

| Tool | Required for |
|------|-------------|
| [Docker](https://docs.docker.com/get-docker/) & Docker Compose | All options |
| [Node.js](https://nodejs.org/) + [pnpm](https://pnpm.io/installation) | Options B and C |
| [uv](https://docs.astral.sh/uv/) | Option C (workers) |

---

## Getting Started

### Option A — Production (single command)

Everything runs in Docker. Requires Docker only.

```bash
docker compose -f docker-compose.prod.yml up --build
```

### Option B — Development in Docker (hot reload)

Everything runs in Docker; source code is volume-mounted so any file change is picked up immediately — no rebuild needed.

```bash
docker compose -f docker-compose.dev.yml up --build
```

`--build` is only required on the first run to install dependencies into named volumes. After that, `up` is enough.

- **web-api** — NestJS watch mode (`nest start --watch`)
- **workers** — `watchfiles` restarts the process on any `.py` change
- **frontend** — Vite HMR (`pnpm dev --host`)

### Option C — Development (local services + Docker infra)

Infrastructure runs in Docker; application services run locally for maximum flexibility.

**Terminal 1 — infrastructure & observability**
```bash
docker compose up
```

Starts PostgreSQL, RabbitMQ, Grafana, Tempo, Loki, Prometheus, Adminer, and Promtail.

**Terminal 2 — API**
```bash
cd web-api
pnpm install
pnpm start:dev
```

**Terminal 3 — workers**
```bash
cd workers
uv sync        # creates venv + installs deps from pyproject.toml
uv run python main.py
```

> Install [uv](https://docs.astral.sh/uv/) if you don't have it: `curl -LsSf https://astral.sh/uv/install.sh | sh`

**Terminal 4 — frontend**
```bash
cd frontend
pnpm install
pnpm dev
```

Once everything is up:
- **App** → http://localhost:5173
- **Grafana** → http://localhost:3001 (admin / admin)
- **Swagger** → http://localhost:3000/docs

---

## Services

| Service    | URL / address                |
|------------|------------------------------|
| Frontend   | http://localhost:5173        |
| API        | http://localhost:3000        |
| Swagger    | http://localhost:3000/docs   |
| Health     | http://localhost:3000/health |
| Grafana    | http://localhost:3001        |
| Prometheus | http://localhost:9090        |
| RabbitMQ   | http://localhost:15672       |
| Adminer    | http://localhost:8080        |
| Postgres   | `localhost:5432`             |
| Loki       | `localhost:3100`             |
| Tempo      | `localhost:3200`             |

---

## Auth

All data endpoints require authentication. A demo user is seeded automatically:

| Field    | Value               |
|----------|---------------------|
| Email    | `user1@example.com` |
| Password | `a12345`            |

Log in via the frontend, or get a token from the API directly:

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email": "user1@example.com", "password": "a12345"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")
```

Register additional users:

```bash
curl -X POST http://localhost:3000/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{"email": "you@example.com", "password": "yourpassword", "name": "Your Name"}'
```

---

## API

All data endpoints require `Authorization: Bearer $TOKEN`. Full docs at http://localhost:3000/docs.

```bash
# Search tracks
curl "http://localhost:3000/tracks?search=queen" -H "Authorization: Bearer $TOKEN"

# All customers
curl http://localhost:3000/customers -H "Authorization: Bearer $TOKEN"

# All invoices
curl http://localhost:3000/invoices -H "Authorization: Bearer $TOKEN"

# Invoices for a specific customer
curl http://localhost:3000/invoices/customer/1 -H "Authorization: Bearer $TOKEN"

# Create an invoice
curl -X POST http://localhost:3000/invoices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"customer_id": 1, "track_ids": [1, 2, 3]}'
```

---

## Observability

Grafana is pre-configured with Tempo, Loki, and Prometheus as datasources and ships with a **Music Store — Overview** dashboard (Grafana → Dashboards → Music Store folder). No manual setup needed.

| Signal  | Implementation                                                         |
|---------|------------------------------------------------------------------------|
| Traces  | Both services emit OTLP traces → Tempo (`:4318`). Correlation IDs flow HTTP → RabbitMQ headers → worker logs, so you can trace a request end-to-end. |
| Logs    | NestJS via `pino-loki`, Python workers via `python-logging-loki`. Structured JSON. Log lines containing a trace ID show an "Open in Tempo" link. |
| Metrics | Prometheus scrapes NestJS (`:9464`) and workers (`:9465`). Tempo generates service graph and span metrics (request rate, error rate, latency). |

The dashboard includes a live service map, request rate / error rate / p99 latency panels, a recent traces table with direct links into Tempo, and an application log panel.

---

## Database (Adminer)

Open http://localhost:8080 and connect with:

| Field    | Value      |
|----------|------------|
| System   | PostgreSQL |
| Server   | `db`       |
| Username | `postgres` |
| Password | `postgres` |
| Database | `chinook`  |

---

## Stop

```bash
# Infra only
docker compose down

# Dev (Docker hot reload)
docker compose -f docker-compose.dev.yml down

# Production
docker compose -f docker-compose.prod.yml down

# Add -v to any of the above to also delete volumes
```
