# HireQuilt initial architecture

## Runtime topology

```text
Browser
  │
  ├── Next.js web (:3000)
  │       └── server-side calls to API_INTERNAL_URL
  │
  └── Fastify API (:4000)
          ├── Drizzle ORM
          └── PostgreSQL (private Compose network)
```

The frontend and backend are separate deployable applications. The browser never receives database credentials. Postgres is not published to the host by default; local administration happens through `docker compose exec postgres ...` or a deliberate development override.

## Why these choices

- **Next.js App Router** gives the product a strong server-rendered web foundation and keeps browser-only code explicit.
- **Fastify** provides a small, typed HTTP boundary with predictable lifecycle and plugin support for security headers and CORS.
- **TypeScript** is used across the workspace so contracts and domain types can be shared without copying shapes.
- **Zod contracts** validate external input and response shapes at the boundary.
- **Drizzle + PostgreSQL** keeps schema changes reviewable and gives us relational constraints for candidate, role, and application state.
- **Docker Compose** makes local topology match deployment topology while keeping services independently replaceable.
- **pnpm workspaces** provide fast, deterministic dependency management without prematurely adding a task orchestrator.

## Boundary rules

1. The API owns authentication, authorization, persistence, AI orchestration, source ingestion, and audit events.
2. The web app owns presentation, navigation, progressive enhancement, and user approval interactions.
3. Shared packages contain only stable, runtime-safe contracts—not database clients or secrets.
4. Browser assistance is a later adapter behind an explicit approval boundary; it is never hidden inside generic request handlers.
5. Every write path will receive an idempotency key and emit an audit event before production launch.

## First domain tables

The initial migration contains only `candidate_profiles` and `service_metadata`. Later migrations will add resumes, job sources, postings, matches, applications, events, consent records, and browser sessions in that order. Each table should arrive with its API contract, ownership rule, retention decision, and tests.
