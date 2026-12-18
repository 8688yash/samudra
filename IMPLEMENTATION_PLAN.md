# Implementation plan

Status date: 2026-12-18. Work is phased so that content accuracy, offline behavior and release claims remain reviewable.

## Phase 1 — Stabilize existing application (in progress)

- Preserve start revision and use a feature branch.
- Audit existing files and document baseline.
- Rebuild current bundles, syntax-check first-party scripts, inspect deployment allowlist and service-worker shell.
- Fix defects found while extending the publication library and question bank.
- Keep public production branch untouched until review and preview acceptance.

## Phase 2 — Shared assistant foundation

- Retain General / Local / Maritime separation and explicit source boundaries.
- Define a validated response envelope (answer blocks, references, warnings, related items) and safe renderer.
- Add mode-specific retrieval tests and regression fixtures.
- Add clear inference state: online, local model, retrieval-only, offline/unavailable.
- Prevent silent cloud routing when user chooses local-only operation.

## Phase 3 — Offline web platform

- Separate shell cache from user-selected content packs and model cache.
- Add IndexedDB/OPFS manifest, content versions, pack integrity checks and storage reporting.
- Verify installed PWA launch, update, recovery, document indexing and offline search on supported browsers.
- Test compact model memory/runtime on real representative Android devices before publishing compatibility claims.

## Phase 4 — Maritime library and rights-aware ingestion

- Deliver subject/category hierarchy and original in-depth educational articles in reviewed batches.
- Register source, edition, access/reuse status, verification date and supersession relationships.
- Import/reproduce text only when explicit licence/public-domain/reuse terms permit it; otherwise provide original explanation, metadata and official access link.
- Add publication sections, reading progress, saved state and content-source AI context.
- Technically review regulatory explanations before labeling them verified.

## Phase 5 — Exam learning

- Store authored questions as data records, with provenance/reuse status and reviewer fields.
- Add exam/topic filters, MCQ, descriptive rubric, numerical check, timed sessions, saved attempts, progress and offline persistence.
- Create original questions; accept third-party question imports only after permission review.

## Phase 6 — Native Android

- Decide supported Android range and model/device matrix.
- Create Capacitor shell and Kotlin plugins; integrate a supported llama.cpp/GGUF runtime only after license, ABI, memory and performance review.
- Use native background downloads with resume, SHA-256 verification and application-private storage.
- Add Room schema, lifecycle handling and device instrumentation tests.
- Sign debug/release builds and document reproducible release process.

## Phase 7 — Data, CMS, sync and accounts

- Apply reviewed Postgres migrations with least-privilege RLS.
- Add explicit admin roles, review/publish/supersede workflow and audit history.
- Keep guest/offline use independent from cloud; add opt-in sync with conflict policy.
- Add subscription/billing only after a legal entity, pricing, payment provider, entitlements and refund/support process are chosen.

## Phase 8 — Production gate

- Complete PWA, retrieval, offline pack, question-bank, Android, security, privacy, accessibility and performance tests.
- Validate official source references and current editions.
- Verify preview deployment from feature branch; review PR; deploy only after passing acceptance criteria.
- Publish known limitations and update schedule.

## Definition of present completion

This branch is a platform foundation and content-library/exam-bank increment, not the complete master prompt. The detailed deliverables, release conditions, and current gaps are listed in `REPOSITORY_AUDIT.md`, `OFFLINE_ARCHITECTURE.md`, `MARITIME_CONTENT_PLAN.md`, `QUESTION_BANK_PLAN.md`, `ANDROID_ARCHITECTURE.md`, and `TESTING_PLAN.md`.
