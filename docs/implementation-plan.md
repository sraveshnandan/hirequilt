# HireQuilt implementation plan

The plan is deliberately staged around user value and risk. No phase may silently introduce unattended application submission.

## Phase 0 — foundation and validation (current)

Deliverables:

- Separate Next.js web and TypeScript API applications.
- Shared Zod contracts package.
- PostgreSQL with Drizzle migrations.
- Docker Compose for web, API, and private database networking.
- Product, safety, architecture, and validation documentation.
- Health endpoint and build/lint/typecheck gates.

Exit criteria:

- `pnpm run verify` passes.
- `docker compose build` passes.
- Compose smoke test returns `200` from web and `/v1/health`.
- 15–20 target-user interviews are scheduled and five real, consented workflows are available for testing.

## Phase 1 — candidate identity and resume evidence

Current implementation in this phase branch:

- Editable candidate profile API and `/profile` workspace.
- Private PDF/DOCX storage metadata with checksum, size/type limits, content-signature checks, and deletion.
- Profile export and deletion paths.
- Development-only owner header for local testing; production requests fail closed until a real session provider is added.
- Resume parsing remains explicitly `pending` and cannot invent evidence.

Build:

- Authentication and session boundary.
- Private resume upload (PDF/DOCX) with size/type limits.
- Structured resume extraction into editable evidence.
- Candidate profile and preferences: role family, location, work mode, authorization, graduation date, and salary floor.
- Immutable original document plus versioned edits.
- Data export and deletion paths.

Exit criteria:

- A candidate can import, correct, approve, export, and delete a profile.
- Unsupported generated claims are rejected by schema and review tests.
- No raw resume or credential is exposed through a public URL or log.

## Phase 2 — permitted job discovery

Build:

- User-provided job URL ingestion.
- Official employer pages and permitted ATS connectors (Greenhouse, Lever, Ashby, Workable) behind a source adapter interface.
- Normalized posting model with source URL, observed timestamp, freshness, content hash, and deduplication key.
- Stale, duplicate, and suspicious-posting signals.
- Rate limits, retries, robots/terms checks, and source-level kill switches.

Exit criteria:

- Every displayed role has a traceable source and freshness signal.
- Duplicate ingestion is idempotent.
- A blocked or disallowed source fails closed and is visible to operators.

## Phase 3 — explainable fit and truthful tailoring

Build:

- Transparent match components: required-skill coverage, experience level, location/work mode, authorization, preference fit, and freshness.
- Evidence-to-requirement mapping with missing information clearly labeled.
- Resume and cover-letter drafts with side-by-side diffs.
- Candidate evidence ledger for every generated statement.
- User-editable approval queue.

Exit criteria:

- Candidates can explain why a role was recommended.
- Manual review finds no fabricated experience, dates, employers, degrees, or skills.
- The score is presented as fit guidance, never hiring probability.

## Phase 4 — application workspace and outcomes

Build:

- Saved roles and application state machine: saved → preparing → ready for review → submitted → assessment → interview → offer/closed.
- Deadlines, follow-ups, notes, confirmation evidence, and resume version used.
- Immutable application event log.
- Dashboard views for “needs your review” and “follow-up due”.

Exit criteria:

- A candidate can reconstruct what was sent, when, and with which approved materials.
- Duplicate applications are blocked by a user/role constraint.
- Failed writes can be safely retried with an idempotency key.

## Phase 5 — human-assisted browser handoff

Build only after Phases 1–4 show repeat usage:

- Cloud computer session lifecycle.
- Supported ATS adapters, starting with one or two permitted flows.
- User-controlled login and field-level preview.
- Pause at missing information, CAPTCHA, 2FA, unusual screening questions, or policy walls.
- Screenshot/audit history and a mandatory final-submit confirmation.

Exit criteria:

- No password or session cookie is stored in application data.
- The agent cannot click the final submit control without a fresh user approval.
- Unsupported sites stop cleanly and return control to the candidate.

## Phase 6 — production hardening and distribution

Build:

- Observability, rate-limit dashboards, source health, and kill switches.
- Privacy controls, retention jobs, consent records, and incident response runbooks.
- Accessibility, mobile, performance, and security testing.
- University/bootcamp workspace experiments and referral loops.
- Pricing experiments that reward quality, not application volume.

Launch gates:

- Legal review of source terms, privacy, and target markets.
- Security review of document storage, auth, and browser isolation.
- Reliability targets for ingestion, matching, and application-event persistence.
- Manual review confirms the product remains candidate-side and human-controlled.
