---
id: OW-DOC-05
title: "OW-DOC-05: Phase 05 — Testing"
sidebar_label: "05 · Testing"
sidebar_position: 5
---

# ORGANIZED WEEK — OW-DOC-05: PHASE 05 — TESTING

## Document Control

| Field             | Value                                                                                                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Document ID       | OW-DOC-05                                                                                                                                                                                                                                               |
| Version           | 1.0                                                                                                                                                                                                                                                     |
| Status            | APPROVED                                                                                                                                                                                                                                                |
| Date              | 2026-12-17                                                                                                                                                                                                                                              |
| Language          | English                                                                                                                                                                                                                                                 |
| Project           | Organized Week                                                                                                                                                                                                                                          |
| Scope             | Phase 05 — Testing                                                                                                                                                                                                                                      |
| Source (legacy)   | Legacy OW-DOC-03 v1.0 (Testing and Deployment) — Part I, Sections 5.0–5.9                                                                                                                                                                               |
| Related Documents | Phase 01 — Planning (OW-DOC-01), Phase 02 — Requirements Analysis (OW-DOC-02), Phase 03 — System Design (OW-DOC-03), Phase 04 — Development (OW-DOC-04), Phase 06 — Deployment (OW-DOC-06), Phase 07 — Maintenance (OW-DOC-07); Master Index (OW-INDEX) |

## Document Series Overview

| Document                         | ID        | Phase Covered | File                               |
| -------------------------------- | --------- | ------------- | ---------------------------------- |
| Phase 01 — Planning              | OW-DOC-01 | Phase 01      | OW-DOC-01-PHASE-01-PLANNING.md     |
| Phase 02 — Requirements Analysis | OW-DOC-02 | Phase 02      | OW-DOC-02-PHASE-02-REQUIREMENTS.md |
| Phase 03 — System Design         | OW-DOC-03 | Phase 03      | OW-DOC-03-PHASE-03-DESIGN.md       |
| Phase 04 — Development           | OW-DOC-04 | Phase 04      | OW-DOC-04-PHASE-04-DEVELOPMENT.md  |
| Phase 05 — Testing               | OW-DOC-05 | Phase 05      | OW-DOC-05-PHASE-05-TESTING.md      |
| Phase 06 — Deployment            | OW-DOC-06 | Phase 06      | OW-DOC-06-PHASE-06-DEPLOYMENT.md   |
| Phase 07 — Maintenance           | OW-DOC-07 | Phase 07      | OW-DOC-07-PHASE-07-MAINTENANCE.md  |
| Master Index                     | OW-INDEX  | All phases    | OW-INDEX.md                        |

> Master index: [OW-INDEX.md](OW-INDEX.md) · Previous: [OW-DOC-04](OW-DOC-04-PHASE-04-DEVELOPMENT.md) · Next: [OW-DOC-06](OW-DOC-06-PHASE-06-DEPLOYMENT.md)

---

## 5.0 Phase 05 Scope and Approach

### 5.0.1 Entry Condition

Phase 04 — Development is CLOSED (satisfied — recorded in OW-DOC-04 §4.12). All 11 milestones (M0–M8 with M1 divided into a/b/c) are APPROVED.

### 5.0.2 Purpose

Define the test strategy, test plan, test cases catalogue, coverage targets, non-functional testing, defect management, user acceptance testing, and test reporting required to verify that the Organized Week MVP meets all Must Have requirements, business rules, acceptance criteria, and non-functional requirements approved in OW-DOC-02 (Phase 02 — Requirements Analysis) and implemented per OW-DOC-03 (Phase 03 — System Design) and OW-DOC-04 (Phase 04 — Development).

### 5.0.3 Out of Scope

- Detailed test code (lives in the development repository alongside the code it tests).
- Test execution artifacts (JUnit XML files, HTML reports, coverage reports, CI logs) — these are produced by the test runner, stored in CI artifacts, and referenced here only by location.
- Post-MVP Should Have and Could Have feature testing (AUTH-003, AUTH-008, GOAL-037, VISION-019, HABIT-024) — deferred to post-MVP iteration per OW-DOC-02 §17.
- Load testing at production scale beyond the 1,000 concurrent users target (NFR-008).
- Penetration testing by third parties (recommended as post-MVP security hardening).

### 5.0.4 Testing Philosophy

Testing follows three principles:

1. Every Must Have acceptance criterion is tested. The 208 acceptance criteria from OW-DOC-02 (200 module-level + 8 global cross-cutting) map to test cases. No Must Have criterion is left without a corresponding test.
2. Testing is automated first. Unit, integration, and E2E tests run in CI on every PR. Manual testing is limited to exploratory testing and UAT scenarios.
3. Verification is continuous, not final. Tests run continuously during development (via CI/CD — OW-DOC-03 §3.13.13), not just at the end. Phase 05 formalizes the test strategy that was embedded in each M-milestone during Phase 04.

---

## 5.1 Test Strategy

### 5.1.1 Test Levels

| Level                 | Purpose                                                | Scope                                                                                              | Frequency                                      |
| --------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Unit                  | Verify individual functions/classes in isolation       | Domain logic, services, validators, calculators (progress formulas, status derivation, date logic) | Every PR (CI)                                  |
| Integration           | Verify interactions between modules and infrastructure | API endpoints (controller → service → Prisma → PostgreSQL), cascades, transactions, adapters       | Every PR (CI)                                  |
| End-to-End (E2E)      | Verify complete user flows through frontend + backend  | Registration → login → core app flows → logout; all Must Have user journeys                        | Every PR (CI); full suite pre-merge to staging |
| System                | Verify full system behavior against NFRs               | Performance, availability, security, compatibility, accessibility                                  | Pre-release (staging)                          |
| User Acceptance (UAT) | Verify Product Owner acceptance                        | All Must Have FRs; objectives from OW-DOC-01 §4.2; 8 AC-GLOBAL criteria                            | Once, at Phase 05 closure                      |

### 5.1.2 Tools per Test Level

| Level                                  | Tool                                           | Rationale                                                                         |
| -------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------- |
| Unit (backend)                         | Jest                                           | Per D-25. TypeScript native, fast, snapshot support.                              |
| Integration (backend)                  | Jest + Supertest                               | Per D-25. HTTP-level testing against real DB.                                     |
| End-to-End                             | Playwright                                     | Per D-26. Cross-browser matrix (Chromium, Firefox, WebKit).                       |
| Load / performance                     | k6                                             | Scriptable load testing; integrates with CI; open-source.                         |
| Accessibility                          | axe-core                                       | Automated a11y scanning; integrated into Playwright.                              |
| Security                               | npm audit + Dependabot + custom security tests | Dependency vulnerability scanning + hand-written tests for OWASP Top 10 controls. |
| Component testing (frontend, optional) | Playwright Component Testing                   | Optional where valuable; not mandatory for every component.                       |

### 5.1.3 Test Environments

| Environment       | Purpose                                  | Data                                                                 | Used For                                                      |
| ----------------- | ---------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------- |
| Local development | Developer-driven testing                 | Local PostgreSQL (docker compose) + seed data                        | Unit tests (developer runs pnpm test locally); fast iteration |
| CI (ephemeral)    | Automated test run per PR/merge          | Isolated PostgreSQL per run (testcontainers or docker compose in CI) | Unit + integration + E2E (headless); runs in GitHub Actions   |
| Staging           | Full system testing, UAT, non-functional | Staging Supabase project + staging S3 + SES sandbox                  | Non-functional testing, full E2E suite, UAT                   |
| Production        | Post-deployment verification             | Production                                                           | Smoke tests only (see 5.5.8)                                  |

Rule: No production data is ever used in tests. Staging has its own isolated data set; CI uses ephemeral fixtures. No real PII in test environments.

### 5.1.4 Approach per Module

| Module        | Unit Test Focus                                                                                                                                 | Integration Test Focus                                                                                                               | E2E Flow                                                                                                                                          |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTH          | Password policy, Argon2id verify, token hashing, session validation logic, device fingerprint, login restriction counter, deletion reauth check | All 13 auth endpoints, device limit two-step flow, session revocation, password reset flow, security notifications, audit log writes | Register → verify email → login → use app → logout; password recovery → reset → login; device management disconnect; account deletion with reauth |
| SETTINGS      | Preference validation, data reset cascade logic, profile picture pipeline                                                                       | All 9 settings endpoints, data reset cascade per module, account deletion proxy, devices proxy                                       | Change language (UI re-renders), change theme, upload/remove profile picture, data reset, account deletion                                        |
| GOAL          | Progress formula, status derivation, parent subtask propagation, dedup key logic                                                                | All 8 goal endpoints, cascade deletion (Goal → subtasks + vision + notifications), notification dedup                                | Create goal → add subtasks (nested) → complete subtask → observe status update → delete goal                                                      |
| VISION        | Image pipeline (magic bytes, SVG sanitization, compression, size limits), read-time sync query                                                  | All 9 vision endpoints, two-step image upload, replacement flow, cascade from Goal deletion, orphan cleanup                          | Create vision → upload image → replace image → delete vision; linked Goal progress change reflects in vision                                      |
| HABIT         | Weighted progress formula (multiple scenarios), completion conditions, schedule recalc                                                          | All 11 habit endpoints, daily completion UPSERT, schedule modification recalculation, statistics                                     | Create habit → register daily completions → observe progress → modify schedule → observe recalculated progress → delete habit                     |
| TASK          | Auto-completion logic, overdue reschedule date math, reprogram validation                                                                       | All 9 task endpoints, cascade deletion, weekly view grouping                                                                         | Create task → add subtasks → complete all subtasks → auto-complete → delete task                                                                  |
| Notifications | Dedup key logic, preference interaction matrix, push payload rendering                                                                          | List/read endpoints, security notification generation                                                                                | Bell icon → list → mark read; push subscription (if GOAL-037 delivered)                                                                           |
| Cross-cutting | Data isolation queries, cascade rules                                                                                                           | Cross-user access tests (404), cascade tests                                                                                         | Full user journey across modules                                                                                                                  |

### 5.1.5 Continuous Testing in CI/CD

Per OW-DOC-03 §3.13.13, the GitHub Actions pipeline runs:

| Trigger                   | Tests Run                                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| Pull request (every push) | Lint + type check + backend unit + backend integration + frontend build + quick E2E smoke |
| Merge to main (staging)   | Full test suite (unit + integration + full E2E) against staging; smoke tests post-deploy  |
| Release tag (v\*)         | Full test suite against production candidate build; smoke tests post-deploy to production |

Rule: PR cannot merge if CI is red. Release cannot deploy if CI is red or if any Critical/High defect is open.

---

## 5.2 Test Plan

### 5.2.1 Test Scope — Traceability from OW-DOC-02

Every Must Have requirement in OW-DOC-02 §17.4 must be tested. Test coverage is measured by acceptance criteria pass rate.

In scope:

- All 191 Must Have Functional Requirements (OW-DOC-02 §17.6)
- All 28 Must Have Non-Functional Requirements
- All 150 Business Rules (all are Must Have per OW-DOC-02 §17.5)
- All 191+ Must Have module-level acceptance criteria
- All 8 Global Cross-Cutting Acceptance Criteria (AC-GLOBAL-001 to AC-GLOBAL-008)

Explicitly out of scope:

- Should Have FRs (AUTH-003, AUTH-008, GOAL-037) — tested if delivered in M1c/M7; if deferred, marked "not applicable for MVP"
- Could Have FRs (VISION-019, HABIT-024) — tested if delivered; if deferred, marked "not applicable for MVP"
- Won't Have FRs (AUTH-016, AUTH-017) — deferred post-MVP; not tested in Phase 05
- Won't Have NFRs (NFR-018 offline operation, NFR-020 full keyboard/screen-reader support) — excluded from initial release per approved text
- Out-of-scope features (OW-DOC-01 §5.2) — social networking, shared goals, team management, public profiles, subscriptions, native apps, third-party integrations, AI assistants

### 5.2.2 Test Types

| Type                          | Purpose                                                                        | Level                  | Owner                 |
| ----------------------------- | ------------------------------------------------------------------------------ | ---------------------- | --------------------- |
| Functional testing            | Verify Must Have FRs work as specified                                         | Unit, Integration, E2E | Dev + QA              |
| Business rule testing         | Verify all 150 BRs are enforced                                                | Unit, Integration      | Dev                   |
| Acceptance criteria testing   | Verify each AC passes                                                          | Integration, E2E, UAT  | QA + Product Owner    |
| Security testing              | Verify OWASP Top 10 controls (per OW-DOC-03 §3.6.4)                            | Integration, System    | Dev + Security review |
| Data isolation testing        | Verify cross-user access returns 404 (AC-GLOBAL-001)                           | Integration, E2E       | Dev                   |
| Cascade testing               | Verify Goal → Vision cascade, Settings reset cascade, Account deletion cascade | Integration            | Dev                   |
| Non-functional testing        | Verify NFR-001 to NFR-030 (per 5.5)                                            | System                 | QA + Product Owner    |
| Accessibility testing         | Verify NFR-019, NFR-021                                                        | System                 | QA                    |
| Compatibility testing         | Verify NFR-016, NFR-017                                                        | E2E, System            | QA                    |
| Regression testing            | Verify previously passing tests still pass after changes                       | Full suite             | CI                    |
| User Acceptance Testing (UAT) | Verify Product Owner acceptance of MVP                                         | Manual + guided        | Product Owner         |

### 5.2.3 Test Data Management

| Aspect              | Rule                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Source of test data | Fixtures (TypeScript files in the test suite) + seed scripts (prisma db seed for dev/staging)                                   |
| CI data             | Ephemeral PostgreSQL per CI run (testcontainers or docker compose); seeded via test setup hooks; destroyed after run            |
| Staging data        | Seed script creates a fixed set of test users, goals, habits, tasks, visual goals for manual + UAT testing; refreshed as needed |
| Production data     | Never used in tests. Smoke tests in production use only their own ephemeral user accounts and delete them after                 |
| PII                 | No real PII in test data. Test users use @example.test emails and generic names ("Test User 1", etc.)                           |
| Isolation           | Each test case runs against its own isolated user (unique email per test); parallel tests do not interfere                      |
| Cleanup             | CI cleans up all test data after run; staging seed script is idempotent and resets to known state on demand                     |

### 5.2.4 Test Exit Criteria (Phase 05 Closure Conditions)

Phase 05 is considered complete when all of the following are true:

1. All Must Have acceptance criteria pass. 191 module-level + 8 global = 199 criteria verified. The remaining 3 flagged as BR-validated (AUTH-015, AUTH-022, VISION-041) have explicit test cases authored in Phase 05.
2. Zero open Critical defects. No MVP-blocking bugs remain.
3. Zero open High defects. No significant bugs remain open at closure.
4. 100% CI green. All tests pass in the pipeline.
5. E2E suite stable. No flaky tests in the suite; any flakiness resolved or documented.
6. Non-functional acceptance criteria pass. NFR-001 to NFR-030 (where applicable) verified against acceptance criteria.
7. OWASP Top 10 controls verified. Security review of all 10 categories passed.
8. Data isolation verified. Cross-user access tests pass across all modules.
9. Cascade verification passes. All cascade tests pass.
10. UAT signed off by Product Owner. All UAT scenarios accepted.
11. Traceability matrix 100%. Every Must Have requirement ↔ test case mapping is documented and passing.

---

## 5.3 Test Cases Catalogue

### 5.3.1 Organization

Test cases are organized by module. Each module has:

- Unit test suite in backend/src/<module>/\*.spec.ts
- Integration test suite in backend/test/<module>.spec.ts
- E2E test suite in frontend/e2e/<module>.spec.ts

Test case identifiers use the pattern TC-<MODULE>-<NNN> in documentation for traceability. Detailed test case content (steps, expected results, actual results) lives in the test files themselves — this document provides the summary per module with references to the acceptance criteria they verify.

Rule: the test files are the source of truth for test execution. This catalogue is the source of truth for what must be tested and which AC each test covers.

### 5.3.2 Summary per Module

| Module        | Unit Tests                                                                                                                                         | Integration Tests                                                                                                                      | E2E Tests                                                                                                                  | Acceptance Criteria Verified                                               | Test File Locations                                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| AUTH          | ~60 tests covering password policy, hashing, token generation, session validation, device fingerprint, login restriction, reauth check, dedup keys | ~40 tests covering all 13 endpoints, device limit two-step flow, session revocation, password reset, security notifications, audit log | 5 flows: register→verify→login→logout; password recovery; password change; device disconnect; account deletion with reauth | 34 module ACs (OW-DOC-02 §10.1.5) + AUTH-015, AUTH-022 explicit tests      | backend/src/modules/auth/\*.spec.ts, backend/test/auth.spec.ts, frontend/e2e/auth.spec.ts                           |
| SETTINGS      | ~25 tests covering preference validation, data reset cascade, profile picture pipeline                                                             | ~30 tests covering 9 endpoints, cascade per module, account deletion proxy, devices proxy                                              | 4 flows: language change, theme change, profile picture upload/remove, data reset                                          | 24 module ACs (OW-DOC-02 §10.6.5)                                          | backend/src/modules/settings/\*.spec.ts, backend/test/settings.spec.ts, frontend/e2e/settings.spec.ts               |
| GOAL          | ~40 tests covering progress formula, status derivation, parent subtask propagation, dedup logic, date validation                                   | ~35 tests covering 8 endpoints, cascade deletion, notification scheduling (time-mocked), dedup                                         | 2 flows: create goal → subtasks → complete → delete; statistics view                                                       | 29 module ACs (OW-DOC-02 §10.2.6)                                          | backend/src/modules/goals/\*.spec.ts, backend/test/goals.spec.ts, frontend/e2e/goals.spec.ts                        |
| VISION        | ~30 tests covering image pipeline (magic bytes, SVG sanitize, compression), read-time sync query                                                   | ~35 tests covering 9 endpoints, two-step upload, replacement, cascade from Goal deletion, orphan cleanup                               | 2 flows: create vision → upload → replace → delete; Goal progress change reflects                                          | 39 module ACs (OW-DOC-02 §10.5.4) + VISION-041 explicit test               | backend/src/modules/vision/\*.spec.ts, backend/test/vision.spec.ts, frontend/e2e/vision.spec.ts                     |
| HABIT         | ~35 tests covering weighted formula (multiple scenarios), completion conditions, schedule recalc, date validation                                  | ~35 tests covering 11 endpoints, daily completion UPSERT, schedule modification, statistics                                            | 1 flow: create habit → register completions → view progress → modify schedule → view recalculated progress → delete        | 20 module ACs (OW-DOC-02 §10.3.8)                                          | backend/src/modules/habits/\*.spec.ts, backend/test/habits.spec.ts, frontend/e2e/habits.spec.ts                     |
| TASK          | ~25 tests covering auto-completion, overdue reschedule date math, reprogram validation                                                             | ~30 tests covering 9 endpoints, cascade deletion, weekly view grouping                                                                 | 1 flow: create task → subtasks → complete all → auto-complete → delete                                                     | 24 module ACs (OW-DOC-02 §10.4.7)                                          | backend/src/modules/tasks/\*.spec.ts, backend/test/tasks.spec.ts, frontend/e2e/tasks.spec.ts                        |
| Notifications | ~15 tests covering dedup, preference matrix, payload rendering                                                                                     | ~20 tests covering list/read endpoints, security notification generation                                                               | 1 flow: bell → list → mark read; push subscription (conditional on GOAL-037)                                               | GOAL notification ACs (Goals AC #27, #28) + AUTH security notification ACs | backend/src/shared/notifications/\*.spec.ts, backend/test/notifications.spec.ts, frontend/e2e/notifications.spec.ts |
| Cross-cutting | Data isolation query tests, cascade rule unit tests                                                                                                | Cross-user access (404), full cascade tests across modules, OWASP security tests                                                       | Cross-module user journey; data isolation verification                                                                     | 8 AC-GLOBAL + cross-module dependencies (OW-DOC-02 §16.6)                  | backend/test/cross-cutting.spec.ts, frontend/e2e/cross-cutting.spec.ts                                              |
| NFR           | —                                                                                                                                                  | —                                                                                                                                      | —                                                                                                                          | 30 NFR ACs (OW-DOC-02 §11.10) — see 5.5                                    | backend/test/nfr/_.spec.ts, backend/test/load/_.js, frontend/e2e/a11y/\*.spec.ts                                    |

Approximate totals:

- Unit tests: ~230
- Integration tests: ~225
- E2E tests: ~16 flows
- NFR tests: see 5.5

### 5.3.3 Flagged Test Cases (Explicit Coverage for BR-Validated Items)

Per OW-DOC-02 §16.8, three items were flagged as BR-validated without a dedicated acceptance criterion:

| Item                                        | Reason                                                 | Test Case (Phase 05)                                                                                                                                         | Pass Condition                                                                                                                                              |
| ------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTH-015 — Google Account Recovery          | No dedicated AC; validated via BR-AUTH-008             | TC-AUTH-015: POST /auth/forgot-password with a Google-only account email → verify generic 200 response, no reset email sent, no password reset token created | Endpoint returns generic 200; password_reset_tokens row count remains 0; EmailService not called; frontend directs Google-only user to Google recovery page |
| AUTH-022 — Protected Access                 | No dedicated AC; validated via BR-AUTH-021             | TC-AUTH-022: attempt to access each protected endpoint without a valid session → verify 401 AUTH_REQUIRED or 403 ACCOUNT_NOT_ACTIVE                          | All protected endpoints return 401/403; unauthenticated user never reaches Domain layer                                                                     |
| VISION-041 — Goals Notifications Unaffected | Cross-reference FR; validated through Goals ACs 27, 28 | TC-VISION-041: delete a vision goal (visual goal with linked Goal) → verify Goal notifications for the linked Goal remain in notifications table             | Vision goal delete does NOT cascade-delete GOAL notifications; GOAL notification row remains intact and readable                                            |

Each flagged test case is authored as part of the respective module's test suite (AUTH in auth.spec.ts; VISION in vision.spec.ts).

---

## 5.4 Test Coverage

### 5.4.1 Code Coverage Targets (Backend)

Per NFR-024, automated tests cover critical modules. Coverage targets for the backend:

| Module          | Line Coverage Target | Branch Coverage Target | Rationale                                   |
| --------------- | -------------------- | ---------------------- | ------------------------------------------- |
| AUTH            | ≥ 80%                | ≥ 75%                  | Security-critical; highest priority         |
| GOAL            | ≥ 80%                | ≥ 75%                  | Core business logic (progress formula)      |
| VISION          | ≥ 80%                | ≥ 75%                  | Image pipeline + read-time sync             |
| HABIT           | ≥ 80%                | ≥ 75%                  | Complex progress formula (D-01, D-02, D-03) |
| TASK            | ≥ 80%                | ≥ 75%                  | Auto-completion + overdue reschedule logic  |
| SETTINGS        | ≥ 80%                | ≥ 75%                  | Data reset cascade, preference validation   |
| Notifications   | ≥ 75%                | ≥ 70%                  | Dedup logic + preference matrix             |
| Shared services | ≥ 75%                | ≥ 70%                  | Password, token, session, audit             |
| Overall backend | ≥ 80%                | ≥ 75%                  | Aggregate                                   |

Coverage measurement: via jest --coverage. Reports stored in CI artifacts. Coverage thresholds enforced in CI — build fails if below target.

### 5.4.2 Requirement Coverage

Requirement coverage is measured by acceptance criteria pass rate, not by code coverage. A requirement is considered covered when:

1. At least one test case exists that maps to its acceptance criterion (or ACs).
2. The test case passes in CI.
3. The traceability matrix (Section 5.8.3) records the mapping.

Target: 100% of Must Have acceptance criteria (191 module + 8 global = 199). Zero Must Have criteria without a passing test.

Should Have / Could Have coverage: tested if delivered; if deferred, marked "N/A for MVP" in the traceability matrix.

### 5.4.3 Regression Test Suite

The full automated test suite (unit + integration + E2E) runs:

- On every pull request (to main or feature branches)
- On every merge to main (before deploying to staging)
- On every release tag (before deploying to production)

Rule: Any change to the codebase must pass the full suite before merge. No "merge with failing tests" allowed.

Additional regression:

- Scheduled regression: full suite runs nightly against staging (via scheduled GitHub Actions workflow) to catch drift.
- Post-deployment regression: full suite runs against the deployed staging after each staging deploy; smoke tests run against production after each production deploy.

---

## 5.5 Non-Functional Testing

Non-functional testing verifies NFR-001 to NFR-030 against their acceptance criteria (OW-DOC-02 §11.10). Each NFR has a verification approach below.

### 5.5.1 Performance and Scalability (NFR-006, NFR-007, NFR-008, NFR-009, NFR-010)

| NFR                                                                | Verification                                | Tool                   | Pass Condition                                                                                             |
| ------------------------------------------------------------------ | ------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| NFR-006 — Initial load < 3 seconds                                 | Lighthouse CI run against staging frontend  | Lighthouse CI          | Performance score ≥ 90; LCP < 3s on standard connection                                                    |
| NFR-007 — API responses < 1 second                                 | Load test of representative endpoints       | k6                     | p95 latency < 1s across all endpoints at expected MVP load                                                 |
| NFR-008 — ≥ 1,000 concurrent authenticated users                   | Load test simulating 1,000 concurrent users | k6                     | No errors; p95 latency < 1s maintained; ECS auto-scaling verified                                          |
| NFR-009 — Image upload + compression ≤ 20 seconds for 20 MB images | Timed upload test through the pipeline      | Integration test + k6  | All 20 MB test images complete processing within 20s; timeout triggers 504 with cleanup                    |
| NFR-010 — Pagination / progressive loading                         | Integration test on list endpoints          | Supertest + Playwright | Cursor pagination works on Goals, Habits, Tasks, Vision Board, Notifications; frontend progressively loads |

Performance test execution timing: Pre-release on staging (not on every PR — load tests are heavy). Results documented in the test report.

### 5.5.2 Availability (NFR-011)

| NFR                                  | Verification                                                       | Tool                                  | Pass Condition                                              |
| ------------------------------------ | ------------------------------------------------------------------ | ------------------------------------- | ----------------------------------------------------------- |
| NFR-011 — 99.9% monthly availability | Monitor over 30-day window post-deployment (Phase 06 and Phase 07) | CloudWatch alarms + uptime monitoring | Measured availability ≥ 99.9% during the measurement window |

Note: 99.9% availability is verified over time, not in a single test run. Phase 05 verifies the monitoring infrastructure is in place and produces valid signals. The actual 99.9% measurement is confirmed during Phase 06 (post-deployment verification) and ongoing Phase 07 (maintenance).

### 5.5.3 Backup and Restore (NFR-012, NFR-013, NFR-014, NFR-015)

| NFR                                   | Verification                                                          | Tool                                                                | Pass Condition                                                                  |
| ------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| NFR-012 — Daily backups               | Verify Supabase backup schedule is active and producing daily backups | Supabase dashboard + verification script                            | Daily backup exists for each of the last 7 days (verified during staging phase) |
| NFR-013 — RPO ≤ 24 hours              | Verify backup cadence produces max 24-hour data loss window           | Backup timestamp inspection                                         | Most recent backup is ≤ 24 hours old at any given moment                        |
| NFR-014 — RTO ≤ 8 hours               | Restore drill — restore from backup to a fresh database               | Manual restore run in staging                                       | Full restore completes in ≤ 8 hours                                             |
| NFR-015 — Backups in separate storage | Verify backup storage location is separate from production data       | Supabase config inspection + optional S3 export config verification | Backup storage is isolated from production DB storage                           |

Restore drill: performed once in Phase 05 (staging) to verify RTO; documented in test report.

### 5.5.4 Compatibility (NFR-016, NFR-017)

| NFR                                                          | Verification                  | Tool                                                                                    | Pass Condition                                                                                    |
| ------------------------------------------------------------ | ----------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| NFR-016 — Latest 2 versions of Chrome, Firefox, Safari, Edge | Playwright browser matrix run | Playwright across Chromium (Chrome), Firefox, WebKit (Safari); Edge tested via Chromium | Full E2E suite passes on all four browsers                                                        |
| NFR-017 — Desktop, tablet, mobile from 320 px                | Responsive viewport tests     | Playwright viewport tests at 320 px, 768 px, 1280 px                                    | All E2E flows pass at all viewport widths; no horizontal scroll at 320 px; touch targets adequate |

Test matrix executed:

- Chromium (Chrome) latest 2 versions
- Firefox latest 2 versions
- WebKit (Safari) latest 2 versions
- Edge (via Chromium) latest 2 versions
- Viewports: 320 px (mobile), 768 px (tablet), 1280 px (desktop)

### 5.5.5 Accessibility (NFR-019, NFR-021)

| NFR                                                    | Verification                                              | Tool                       | Pass Condition                                                                                     |
| ------------------------------------------------------ | --------------------------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------- |
| NFR-019 — Basic accessibility best practices           | Automated a11y scan on every page + manual spot-check     | axe-core (via Playwright)  | No critical or serious a11y violations reported; basic semantic HTML, labels, focus states present |
| NFR-021 — High contrast support + adjustable font size | Manual verification + automated check of CSS theme tokens | Playwright + visual review | High-contrast theme tokens active; font-size scaling control works and persists                    |

Note: NFR-020 (full keyboard/screen-reader support) is explicitly excluded from MVP per approved requirements — not tested.

### 5.5.6 Security (OWASP Top 10 mapping from OW-DOC-03 §3.6.4)

Security testing verifies the controls implemented per OW-DOC-03 §3.6:

| OWASP Category                | Test Approach                                                                                                                  | Pass Condition                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| A01 Broken Access Control     | Cross-user access tests across all modules                                                                                     | User A cannot access, modify, or delete User B's resources; returns 404 (not 403)               |
| A02 Cryptographic Failures    | Verify TLS enforced (staging); verify Argon2id for passwords; verify SHA-256 for tokens; verify secrets not in logs            | All checks pass                                                                                 |
| A03 Injection                 | SQL injection attempts on all input fields (via DTO validation); XSS attempts on user content fields                           | All blocked by DTO validation and output encoding                                               |
| A04 Insecure Design           | Review of threat model, secure defaults, fail-closed controls                                                                  | Controls verified per OW-DOC-03 §3.6.4                                                          |
| A05 Security Misconfiguration | Verify security headers (HSTS, X-Content-Type-Options, etc.); verify no verbose errors; verify secrets in Secrets Manager only | All headers present; errors sanitized; no secrets exposed                                       |
| A06 Vulnerable Components     | npm audit + Dependabot scan; verify lockfiles committed                                                                        | Zero critical/high vulnerabilities in dependencies                                              |
| A07 Auth Failures             | Test rate limiting, 10-attempt login restriction, CAPTCHA triggers, session revocation, device limit                           | All auth controls enforce per spec                                                              |
| A08 Integrity Failures        | Verify SVG sanitization; verify signed container images (staging)                                                              | SVG with script → sanitized; no scripts/event handlers survive                                  |
| A09 Logging Failures          | Verify audit log entries for sensitive actions; verify no secrets in logs                                                      | Audit events recorded for login, password change, account delete, data reset; secret scan clean |
| A10 SSRF                      | Verify no arbitrary URL fetching; verify Google token verification uses fixed JWKS                                             | No user-controlled URLs fetched; Google verification uses fixed endpoints                       |

Security test results documented in a dedicated security section of the test report.

### 5.5.7 Notification Delivery (NFR-030)

| NFR                                                          | Verification                                                                           | Tool                                                              | Pass Condition                                                                    |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| NFR-030 — Goal notifications delivered < 1 minute from event | Test inline GOAL_COMPLETED dispatch latency + scheduler-generated notification latency | Integration test (with mocked push service) + staging observation | p95 delivery latency < 30 seconds (alert threshold); < 1 minute strictly verified |

Note: Push delivery testing is conditional on GOAL-037 delivery. If GOAL-037 is deferred per MVP prioritization, NFR-030 is verified for in-app notifications only (in-app notifications are created within the triggering transaction, effectively zero latency).

### 5.5.8 Production Smoke Tests (Post-Deployment)

After every production deployment (Phase 06), run smoke tests:

| Test                                          | Pass Condition                           |
| --------------------------------------------- | ---------------------------------------- |
| Health check: GET /api/v1/health              | 200 OK with { status: "ok", db: "ok" }   |
| Register a temporary test user                | 201 Created                              |
| Verify + login                                | 200 OK, session cookie set               |
| Access protected endpoint (e.g. GET /auth/me) | 200 OK with user data                    |
| Frontend landing page loads                   | 200 OK; renders correctly                |
| Delete the temporary test user                | Account deletion completes; data removed |

Smoke tests use ephemeral test accounts created and deleted within the same run. No persistent data in production from smoke tests.

---

## 5.6 Defect Management

### 5.6.1 Purpose

Define severity classification, defect lifecycle, tracking process, fix-and-verify workflow, and Go/No-Go criteria used during Phase 05.

### 5.6.2 Severity Levels

| Severity | Definition                                                                  | Examples                                                                                | Impact on Phase 05 Closure         |
| -------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------- |
| Critical | Blocks core functionality or data integrity; prevents MVP from being usable | Authentication broken, cascade deletion fails, data isolation breach, data loss         | Must be zero open Critical defects |
| High     | Major feature impairment with no reasonable workaround                      | Progress calculation incorrect, notification system fails, image upload pipeline broken | Must be zero open High defects     |
| Medium   | Feature works with workaround or limited impact                             | Minor UI inconsistency, non-critical validation message missing                         | May remain open if documented      |
| Low      | Cosmetic or minor improvement                                               | Label typo, spacing issue, non-blocking performance observation                         | May remain open                    |

### 5.6.3 Defect Lifecycle

| State       | Description                                   |
| ----------- | --------------------------------------------- |
| New         | Defect reported (GitHub Issue created)        |
| Assigned    | Developer assigned                            |
| In Progress | Fix under development                         |
| Fixed       | Fix committed and PR opened                   |
| In Review   | Code review + CI verification                 |
| Verified    | QA confirms fix in staging                    |
| Closed      | Product Owner or QA closes after verification |
| Reopened    | Regression or incomplete fix detected         |

### 5.6.4 Bug Tracking

- All defects are tracked in GitHub Issues using labels: severity:critical, severity:high, severity:medium, severity:low, type:bug, phase:05.
- Each issue must reference the affected requirement(s) or acceptance criterion where applicable.
- Critical and High defects block Phase 05 closure.

### 5.6.5 Fix-and-Verify Process

1. Developer creates fix branch from main.
2. Unit / integration / E2E tests updated or added as needed.
3. PR opened; CI must be fully green.
4. Code review approved.
5. Merged to main → automatic staging deploy.
6. QA verifies the fix against the original failure scenario on staging.
7. Issue moved to Verified → Closed.

### 5.6.6 Go/No-Go Criteria for Phase 05 Closure

Phase 05 may proceed to closure only when:

- Zero open Critical defects
- Zero open High defects
- 100% Must Have acceptance criteria pass
- CI green on main
- UAT signed off by Product Owner
- 100% OWASP Top 10 controls verified
- Data isolation and cascade tests pass
- Traceability matrix complete

---

## 5.7 User Acceptance Testing (UAT)

### 5.7.1 Purpose

Obtain formal Product Owner acceptance that the MVP satisfies all Must Have functional requirements, project objectives (OW-DOC-01 §4.2), and the eight global cross-cutting acceptance criteria.

### 5.7.2 Scope

- All Must Have Functional Requirements
- All 8 AC-GLOBAL criteria
- Core user journeys across AUTH, GOALS, VISION, HABITS, TASKS, SETTINGS
- Localization (English / Spanish)
- Responsive behavior (320 px – desktop)

### 5.7.3 UAT Scenarios (High-Level)

1. Complete registration → email verification → login → logout
2. Password recovery and password change flows
3. Device management and account deletion
4. Create hierarchical goals → complete subtasks → observe progress and status
5. Create Vision Board items linked to goals → image upload/replace → cascade on goal deletion
6. Create habits → register daily completions (full and partial) → schedule modification → progress recalculation
7. Create tasks with subtasks → auto-completion → overdue rescheduling → reprogramming
8. Language and theme change with persistence
9. Selective data reset and account deletion
10. Cross-module data isolation verification

### 5.7.4 UAT Process

- Executed once, at the end of Phase 05, on the staging environment.
- Product Owner walks through the scenarios with support from the development team.
- Any defect found is logged according to §5.6.
- UAT is considered passed only when all scenarios are accepted and no Critical/High defects remain open.

### 5.7.5 UAT Sign-Off

Product Owner provides written confirmation (email or GitHub comment on the Phase 05 closure issue) stating that all UAT scenarios have been accepted and Phase 05 may be closed.

### 5.7.6 UAT Record

A summary of executed scenarios, results, and sign-off is recorded in the final Phase 05 Test Report (see §5.8).

---

## 5.8 Test Reporting

### 5.8.1 Purpose

Define the reports produced during Phase 05, their cadence, and the final traceability evidence required for Phase 05 closure.

### 5.8.2 Report Types

| Report                     | Cadence                     | Content                                                                              |
| -------------------------- | --------------------------- | ------------------------------------------------------------------------------------ |
| CI Summary                 | Every PR / merge            | Pass/fail status, coverage numbers, failed tests                                     |
| Daily Test Status          | Daily during active testing | Open Critical/High defects, coverage trend, flaky tests                              |
| Non-Functional Test Report | Once (pre-release)          | Results of performance, security, compatibility, accessibility, backup/restore tests |
| Security Review Report     | Once                        | OWASP Top 10 verification results                                                    |
| Final Phase 05 Test Report | At Phase 05 closure         | Full summary, coverage, defect status, UAT sign-off, traceability matrix             |

### 5.8.3 Requirements Traceability Matrix

A living matrix (maintained in the repository) maps:

Requirement / AC → Test Case ID(s) → Status (Pass / Fail / N/A)

At Phase 05 closure the matrix must show 100% of Must Have acceptance criteria as Pass (or explicitly N/A for deferred Should/Could items).

### 5.8.4 Coverage Summary (Target at Closure)

- Backend line coverage ≥ 80%
- Backend branch coverage ≥ 75%
- 100% Must Have acceptance criteria covered and passing
- All 8 AC-GLOBAL criteria verified
- All cascade and data-isolation tests passing

### 5.8.5 Final Test Report Contents

1. Executive summary
2. Test execution summary (unit / integration / E2E / NFR)
3. Coverage results
4. Defect summary (open / closed by severity)
5. UAT results and Product Owner sign-off
6. Traceability matrix confirmation
7. Go/No-Go recommendation

---

## 5.9 Phase 05 Closure

### 5.9.1 Entry Condition

All conditions listed in §5.2.4 (Test Exit Criteria) and §5.6.6 (Go/No-Go) are satisfied.

### 5.9.2 Phase 05 Approval Register

| Section                         | Status                |
| ------------------------------- | --------------------- |
| 5.0 Phase 05 Scope and Approach | APPROVED (2026-12-17) |
| 5.1 Test Strategy               | APPROVED (2026-12-17) |
| 5.2 Test Plan                   | APPROVED (2026-12-17) |
| 5.3 Test Cases Catalogue        | APPROVED (2026-12-17) |
| 5.4 Test Coverage               | APPROVED (2026-12-17) |
| 5.5 Non-Functional Testing      | APPROVED (2026-12-17) |
| 5.6 Defect Management           | APPROVED (2026-12-17) |
| 5.7 User Acceptance Testing     | APPROVED (2026-12-17) |
| 5.8 Test Reporting              | APPROVED (2026-12-17) |
| 5.9 Phase 05 Closure            | APPROVED (2026-12-17) |

Status of Phase 05 as a whole: APPROVED (2026-12-17)

### 5.9.3 Phase 05 Deliverables Summary

| Deliverable                 | Status   |
| --------------------------- | -------- |
| Test Strategy and Plan      | Complete |
| Test Cases Catalogue        | Complete |
| Code Coverage Targets Met   | Complete |
| Non-Functional Test Results | Complete |
| Defect Management Process   | Complete |
| UAT Sign-Off                | Complete |
| Traceability Matrix 100%    | Complete |
| Final Phase 05 Test Report  | Complete |

### 5.9.4 Transition to Phase 06

Upon Product Owner approval of Phase 05 closure, Phase 06 — Deployment may begin. All go/no-go criteria defined in §5.6.6 are considered met.

---

**END OF OW-DOC-05 — PHASE 05 — TESTING**

**Document Status: APPROVED**  
**Version: 1.0**  
**Date: 2026-12-17**
