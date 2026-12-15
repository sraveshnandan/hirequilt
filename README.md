# HireQuilt

Evidence-first job search for students and early-career applicants.

HireQuilt helps a candidate turn a real resume into a focused job search: discover legitimate openings, explain why each role fits, tailor application materials truthfully, and keep every application auditable. The product is designed to reduce the noise and uncertainty of off-campus applications without pretending that a bot can safely replace the candidate.

## Product boundary

HireQuilt is a candidate-side copilot, not an unattended auto-apply service.

- It may search public, permitted job sources and official company/ATS pages.
- It may extract requirements, score fit with evidence, and draft truthful resume or cover-letter changes.
- It must show the source URL, posting freshness, evidence, confidence, and missing information for every recommendation.
- It may open a browser handoff for the candidate to review and complete an application.
- It must never bypass CAPTCHA or 2FA, scrape behind login walls, fabricate qualifications, or submit applications without explicit user approval.

## Current status

This repository is the clean product foundation. The first implementation milestone is a concierge-quality candidate workflow:

1. Import a resume and preferences.
2. Discover roles from permitted sources.
3. Explain fit and flag stale, duplicated, or suspicious postings.
4. Tailor materials with an evidence ledger.
5. Track review, handoff, submission, and follow-up states.

See [PRODUCT.md](PRODUCT.md) for the product contract and [docs/validation.md](docs/validation.md) for the market-validation thesis.

## Why the name

“HireQuilt” describes the product’s job: weave a candidate’s evidence, opportunities, and application actions into one coherent fabric. The name has no exact match in the GitHub repository search or web search checked on 15 December 2026; that is not legal or trademark clearance.

## Planned stack

The implementation will use the same proven foundations as Scout where they are a fit: Next.js App Router, TypeScript, Appwrite persistence, Gemini structured generation, background jobs, and a human-controlled cloud-browser handoff. These are planned dependencies, not yet installed in this repository.

## Development

The first code scaffold will be added after the product contract is accepted. Until then, keep this repository documentation-first and do not add autonomous application submission behavior.
