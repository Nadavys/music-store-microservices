# Chinook Database (PostgreSQL Docker)

A Dockerized PostgreSQL database pre-populated with the [Chinook sample database](https://github.com/lerocha/chinook-database) — a digital media store with tables for artists, albums, tracks, invoices, and customers.

## Quick Start

```bash
docker compose up -d
```

## Connection Details

| Parameter | Value       |
|-----------|-------------|
| Host      | `localhost` |
| Port      | `5432`      |
| Database  | `chinook` |
| User      | `postgres`  |
| Password  | `postgres`  |

```bash
psql -h localhost -U postgres -d chinook
```

## Re-initializing the Database

The SQL init script only runs on first startup (when the volume is empty). To re-initialize from scratch:

```bash
docker compose down -v
docker compose up -d
```
