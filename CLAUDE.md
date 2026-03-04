# Music Store Platform — Claude Context

## What this project is

A full-stack showcase demonstrating how a production-grade system should be built.
Domain: digital music store (Chinook dataset — tracks, albums, artists, customers, invoices).

## Stack

- **frontend** — React + Refine + MUI, port 5173
- **web-api** — NestJS (TypeScript), port 3000
- **workers** — Python (structlog, SQLAlchemy, Pika), managed with uv
- **db** — PostgreSQL (Chinook dataset)
- **messaging** — RabbitMQ RPC pattern (web-api publishes, workers consume and reply)
- **observability** — LGTM stack (Loki, Grafana, Tempo v2.7.1, Prometheus)
- **auth** — Better Auth (email/password + bearer tokens)

## Running the project

Terminal 1 — infrastructure:
```bash
docker compose up
```

Terminal 2 — web-api:
```bash
cd web-api && pnpm start:dev
```

Terminal 3 — workers:
```bash
cd workers && uv run python main.py
```

Terminal 4 — frontend:
```bash
cd frontend && pnpm dev
```

## Known issues / decisions

- `NODE_OPTIONS=--experimental-require-module` is required in all web-api start scripts.
  Reason: better-auth is ESM-only and conflicts with require-in-the-middle (used by OpenTelemetry).
- Specific OTEL instrumentations are used (not `getNodeAutoInstrumentations`) for the same reason.
- Tempo is pinned to `grafana/tempo:2.7.1` — v3 has breaking config changes for single-instance setups.
- Workers use uv for dependency management (`uv sync` + `uv run python main.py`).

## What has been built

- React/Refine frontend with MUI — tracks, customers, invoices pages + create invoice form
- REST API with Swagger at http://localhost:3000/docs
- Auth on all data endpoints (Bearer token via Better Auth)
- Health check at http://localhost:3000/health (DB + RabbitMQ)
- Global exception filter (consistent error response shape)
- Correlation IDs propagated HTTP → RabbitMQ headers → workers structlog context
- Full LGTM observability: traces (Tempo), logs (Loki), metrics (Prometheus), dashboards (Grafana)
- Tempo metrics generator (service-graphs, span-metrics, local-blocks processors)

## What still needs to be done

- Input validation (class-validator)
- Pagination on list endpoints
- Dockerfiles for web-api, workers, and frontend
- Graceful shutdown
- Tests + CI/CD
- Rate limiting + Helmet
- Dead letter queue for failed RabbitMQ messages

## API endpoints

| Method | Path                      | Description            | Auth |
|--------|---------------------------|------------------------|------|
| POST   | /api/auth/sign-up/email   | Register               | No   |
| POST   | /api/auth/sign-in/email   | Login (returns token)  | No   |
| POST   | /api/auth/sign-out        | Logout                 | Yes  |
| GET    | /api/auth/get-session     | Validate session       | Yes  |
| GET    | /tracks?search=           | Search tracks          | Yes  |
| GET    | /customers                | All customers          | Yes  |
| GET    | /invoices                 | All invoices           | Yes  |
| GET    | /invoices/customer/:id    | Invoices by customer   | Yes  |
| POST   | /invoices                 | Generate invoice       | Yes  |
| GET    | /health                   | Health check           | No   |
| GET    | /docs                     | Swagger UI             | No   |
