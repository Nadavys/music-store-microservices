FROM python:3.12-slim AS base
WORKDIR /app
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv
COPY . .

FROM base AS runner
RUN uv sync --frozen --no-dev
EXPOSE 9465
CMD ["uv", "run", "python", "main.py"]

FROM base AS dev
RUN uv sync --frozen
EXPOSE 9465
CMD ["uv", "run", "watchfiles", "python main.py", "."]
