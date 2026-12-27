# MEDISTA — Backend

REST API for MEDISTA, the medical attention management system. Modular monolith built with
Java 21 and Spring Boot 4.0.6.

## Table of Contents
1. Overview
2. Tech Stack
3. Architecture
4. Project Structure
5. Prerequisites
6. Getting Started
7. Configuration
8. Database & Migrations
9. Running Tests
10. API Documentation
11. Security
12. Observability
13. Build & Docker
14. Conventions
15. Troubleshooting
16. Related Documentation

---

## 1. Overview
The backend exposes the REST API used by the Angular web panel and, later, by the Android app
for students. The design defines eight modules (M1–M8). Authentication (M7) and the patient
service (M1) are the ones in progress; see the [roadmap](../README.md#roadmap).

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
- Flyway location and naming (`V1__*.sql`)
- How to add a migration
- Rule: never edit an applied migration
- Envers audit tables (`*_aud`)

## 9. Running Tests
- Unit, integration, architecture (ArchUnit)
- Commands for each
- Coverage report (if you use JaCoCo)

## 10. API Documentation
- Swagger/OpenAPI URL (dev only)
- Link to the API contracts doc
- Standard error format (`ErrorResponse`, `ValidationErrorResponse`)
  and the status-code table

## 11. Security
- JWT auth flow (summary), roles
- Rate limiting, audit log (HMAC-SHA256)
- LOPDP / MSP compliance note
- How to report a vulnerability

## 12. Observability
Actuator endpoints, Prometheus metrics, logging conventions.

## 13. Build & Docker
- `./mvnw clean package`
- Dockerfile usage
- Link to the deployment docs (Docker Compose + Nginx)

## 14. Conventions
- Class naming table (Xxx, XxxService, XxxServiceImpl, ...)
- Package naming (`medicalattendance`, not `medical-attendance`)
- Conventional Commits examples
- Branch strategy

## 15. Troubleshooting
Common errors (port 8080 in use, Flyway checksum mismatch,
Redis connection refused, invalid JWT key).

## 16. Related Documentation
Links to docs/ (ERS, data model, API contracts, sequence diagrams).