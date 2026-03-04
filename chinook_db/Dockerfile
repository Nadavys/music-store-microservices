FROM postgres:17

COPY datasources/Chinook_PostgreSql.sql /docker-entrypoint-initdb.d/01_chinook.sql
COPY datasources/auth_schema.sql /docker-entrypoint-initdb.d/02_auth_schema.sql

ENV POSTGRES_DB=postgres
ENV POSTGRES_USER=postgres
ENV POSTGRES_PASSWORD=postgres
ENV POSTGRES_INITDB_ARGS="--encoding=UTF8 --locale=en_US.utf8"
ENV LANG=en_US.utf8
