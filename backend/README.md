# MEDISTA — Backend

REST API for MEDISTA, the medical attention management system. Modular monolith built with
Java 21 and Spring Boot 4.0.6.

## Table of Contents
1. [Overview](#1-overview)
2. [Tech Stack](#2-tech-stack)
3. [Architecture](#3-architecture)
4. [Project Structure](#4-project-structure)
5. [Prerequisites](#5-prerequisites)
6. [Getting Started](#6-getting-started)
7. [Configuration](#7-configuration)
8. [Database & Migrations](#8-database--migrations)
9. [Running Tests](#9-running-tests)
10. [API Documentation](#10-api-documentation)
11. [Security](#11-security)
12. [Observability](#12-observability)
13. [Build & Docker](#13-build--docker)
14. [Conventions](#14-conventions)
15. [Troubleshooting](#15-troubleshooting)
16. [Related Documentation](#16-related-documentation)

---

## 1. Overview
The backend exposes the REST API used by the Angular web panel and, later, by the Android app
for students. The design defines eight modules (M1–M8). Authentication (M7) and the patient
service (M1) are the ones in progress; see the [roadmap](../README.en.md#roadmap).

## 2. Tech Stack

| Technology | Purpose |
| ---------- | ------- |
| Java 21, Spring Boot 4.0.6 | Language and framework |
| Spring Security 7, JJWT | Authentication and authorization |
| Spring Data JPA, Hibernate 7 | Persistence |
| Hibernate Envers | Entity revision history |
| PostgreSQL 16, Flyway | Database and versioned migrations |
| Redis 7 | JWT blacklist |
| Bucket4j | Login rate limiting |
| MapStruct, Lombok | Mapping and boilerplate reduction |

## 3. Architecture
Module-first modular monolith. Each module has two zones:

- `api/`: the public contract (service interfaces and DTOs). Other modules may only use this.
- `internal/`: the implementation (controllers, entities, repositories, mappers).

Full detail in [BACKEND_PACKAGE_STRUCTURE.md](../docs/03-DESIGN/BACKEND_PACKAGE_STRUCTURE.md).

## 4. Project Structure

```
src/main/java/ec/insti/medista/
├── config/          # cross-cutting configuration (security)
├── common/          # shared DTOs, exceptions and Envers revision entity
├── exception/       # global exception handler
├── security/        # M7: authentication, JWT, rate limiting
├── patient/         # M1: patients and background
└── administration/  # M8: catalogs
src/main/resources/
├── application.yml
└── db/migration/    # Flyway migrations
```

## 5. Prerequisites
- JDK 21
- Docker with Docker Compose v2 (PostgreSQL and Redis)

Maven is not required: use the `./mvnw` wrapper.

## 6. Getting Started
From the repository root, create `.env` from `.env.example`, fill it in and start the dependencies:

```bash
docker compose up -d postgres_medista redis_medista
```

Then, from `backend/`:

```bash
set -a; source ../.env; set +a
DB_HOST=localhost DB_PORT=5433 REDIS_HOST=localhost REDIS_PORT=6380 ./mvnw spring-boot:run
```

Flyway applies pending migrations on startup. The API is served at `http://localhost:8000/api`.
There is no hot reload: restart the process after changing code.

## 7. Configuration

| Variable | Default | Purpose |
| -------- | ------- | ------- |
| `DB_HOST`, `DB_PORT` | `postgres_medista`, `5432` | Database address |
| `POSTGRES_DB`, `POSTGRES_USER` | `medista_db`, `medista_user` | Database name and user |
| `POSTGRES_PASS` | development only | Database password |
| `REDIS_HOST`, `REDIS_PORT` | `localhost`, `6379` | Redis address |
| `REDIS_PASSWORD` | development only | Redis password |
| `JWT_SECRET` | development only | Token signing key, in Base64 |
| `JASYPT_PASSWORD` | development only | Key for encrypted properties |

The default database host only resolves inside the Docker network, so set `DB_HOST` and `DB_PORT`
when running on your machine. Always set the secrets explicitly in production.

## 8. Database & Migrations
Migrations live in `src/main/resources/db/migration` and are named `V<number>__<description>.sql`.

- Never edit an applied migration: Flyway stores its checksum and startup fails if it changes.
  Add a new migration instead.
- Hibernate runs with `ddl-auto: validate`, so it never creates tables. Every `@Audited` entity
  needs a migration for its `<table>_aud` table.

## 9. Running Tests

```bash
./mvnw test                                # all tests
./mvnw test -Dtest=PatientServiceImplTest  # unit tests only
```

`MedistaApplicationTests` loads the full context, so it needs PostgreSQL and Redis running and the
same environment variables as section 6.

## 10. API Documentation
The full contract is in
[API_CONTRACT_SPECIFICATIONS.md](../docs/03-DESIGN/API_CONTRACT_SPECIFICATIONS.md). Swagger UI is
not integrated yet.

Every error handled by `GlobalExceptionHandler` uses the `ErrorResponse` format: `timestamp`,
`status`, `error`, `message`, `path`, `traceId` and `fieldErrors`.

| Status | When |
| ------ | ---- |
| 400 | Field validation failed (see `fieldErrors`) |
| 401 | Login failed |
| 403 | The role has no access to the resource |
| 404 | Resource not found |
| 409 | Conflict with existing data |
| 422 | Business rule violated |
| 500 | Unexpected error |

## 11. Security
- Stateless JWT sessions: 1-hour access token and 24-hour refresh token. Logout blacklists them in Redis.
- Only `/api/v1/auth/**` is public. Everything else requires `Authorization: Bearer <accessToken>`.
- Roles: `MEDICO`, `DECANO`, `ADMINISTRADOR`, `ESTUDIANTE`.
- Login goes through Spring Security's `AuthenticationManager`. An unknown email, a wrong password
  and a disabled account get the same 401 response and take a similar time, so an attacker cannot
  find out which emails exist.
- At most 5 login attempts every 5 minutes per IP. The counter is kept in memory and resets on restart.

## 12. Observability
Actuator exposes `health`, `info` and `prometheus` under `/api/actuator`. They currently require
authentication like any other route.

## 13. Build & Docker

```bash
./mvnw clean package -DskipTests   # target/medista-0.0.1-SNAPSHOT.jar
```

From the repository root, `docker compose up -d --build backend_medista` builds the image and starts
the backend with its dependencies.

## 14. Conventions
- Code, commits and API names in English.
- Interfaces are named `XxxService` and their implementations `XxxServiceImpl`.
- Constructor injection with `@RequiredArgsConstructor`, always against the interface.
- [Conventional Commits](https://www.conventionalcommits.org/), for example
  `fix(backend/security): reject login for disabled users`.

## 15. Troubleshooting

| Symptom | Cause and fix |
| ------- | ------------- |
| `UnknownHostException: postgres_medista` | Running outside Docker without `DB_HOST` and `DB_PORT`. Use the command in section 6. |
| Flyway checksum mismatch | An applied migration was edited. Restore it and put the change in a new one. |
| `Schema validation: missing table [..._aud]` | An `@Audited` entity has no audit table. Add a migration. |
| Login returns 429 | Rate limit reached. Wait or restart the backend. |
| A code change has no effect | The process is still running the old code. Restart it. |

For any startup failure, read the last `Caused by` in the stack trace first.

## 16. Related Documentation
- [Main README](../README.en.md)
- [Data model](../docs/03-DESIGN/DATA_MODEL.md)
- [Sequence diagrams](../docs/03-DESIGN/SEQUENCE_DIAGRAM.md)
- [Architecture decision records](../docs/03-DESIGN/ADR/)
