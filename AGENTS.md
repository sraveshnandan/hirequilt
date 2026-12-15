# HireQuilt agent guidelines

## Product and safety invariants

- HireQuilt is a candidate-side copilot. Never implement unattended job applications, recruiter messaging, connection requests, or social actions.
- Never bypass CAPTCHA, 2FA, login walls, rate limits, robots policies, or a source’s terms. Stop and hand control to the user when a human checkpoint is required.
- Never invent candidate facts. Generated resume, cover-letter, or profile text must link to candidate-provided evidence and remain editable before export.
- Preserve source URL, source type, observed time, freshness, and confidence for each job record.
- Keep external side effects behind an explicit human approval action and an auditable event record.
- Minimize candidate data, encrypt secrets, redact credentials from logs, and provide export/deletion paths.

## Engineering defaults

- Use `pnpm` for package installation and scripts; never add `package-lock.json`.
- Read the installed Next.js guide in `node_modules/next/dist/docs/` before writing Next.js code.
- In Next.js 16 request APIs, await `cookies()`, `headers()`, and route `params`.
- Keep server-only AI and credential code out of client bundles.
- Use structured, schema-validated model output for AI features.
- Add tests for candidate data boundaries, approval gates, stale-source handling, and failure recovery.

## Review gate

Before a change is merged, run dependency checks, lint, typecheck, build, security scanning, and affected-flow tests. Any change that increases automation or external side effects needs a written safety review and a human confirmation path before implementation.
