---
id: OW-DOC-03
title: "OW-DOC-03: Phase 03 — System Design"
sidebar_label: "03 · System Design"
sidebar_position: 3
---

# ORGANIZED WEEK — OW-DOC-03: PHASE 03 — SYSTEM DESIGN

## Document Control

| Field             | Value                                                                                                                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Document ID       | OW-DOC-03                                                                                                                                                                                                                                         |
| Version           | 1.0                                                                                                                                                                                                                                               |
| Status            | APPROVED                                                                                                                                                                                                                                          |
| Date              | 2026-12-17                                                                                                                                                                                                                                        |
| Language          | English                                                                                                                                                                                                                                           |
| Project           | Organized Week                                                                                                                                                                                                                                    |
| Scope             | Phase 03 — System Design                                                                                                                                                                                                                          |
| Source (legacy)   | Legacy OW-DOC-02 v1.2 (System Design and Development) — Part I, Sections 3.0–3.15                                                                                                                                                                 |
| Related Documents | Phase 01 — Planning (OW-DOC-01), Phase 02 — Requirements Analysis (OW-DOC-02), Phase 04 — Development (OW-DOC-04), Phase 05 — Testing (OW-DOC-05), Phase 06 — Deployment (OW-DOC-06), Phase 07 — Maintenance (OW-DOC-07); Master Index (OW-INDEX) |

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

> Master index: [OW-INDEX.md](OW-INDEX.md) · Previous: [OW-DOC-02](OW-DOC-02-PHASE-02-REQUIREMENTS.md) · Next: [OW-DOC-04](OW-DOC-04-PHASE-04-DEVELOPMENT.md)

---

## 3.0 Phase 03 Scope and Approach

Entry Condition: Satisfied. Phase 02 — Requirements Analysis is closed and approved (OW-DOC-02).

Purpose: Define system architecture, database structure, API contracts, security implementation, module business logic, cross-module cascades, image storage pipeline, notification architecture, localization and time-zone strategy, non-functional implementation, infrastructure/deployment design, and resolution of all Technical Definition Items transferred from Phase 02.

Out of Scope: Detailed code implementation (Phase 04); test case authoring (Phase 05); production provisioning (Phase 06); post-MVP account linking and duplicate account protection (AUTH-016, AUTH-017); full cross-region disaster recovery (NFR-015); offline operation (NFR-018) and full keyboard/screen-reader support (NFR-020), both excluded from the initial release.

Decisions D-01 to D-26: All resolved in Phase 03 (recorded in Section 3.15).

---

## 3.1 Architecture Overview

Status: APPROVED

### 3.1.1 Purpose

Define the architectural foundation, structural boundaries of each module, and record architectural decisions governing subsequent System Design sections.

### 3.1.2 Architectural Style

Modular monolith with decoupled frontend:

| Aspect                | Decision                                                         |
| --------------------- | ---------------------------------------------------------------- |
| Backend model         | Modular monolith (single deployable, strictly separated modules) |
| Frontend model        | Decoupled Next.js application consuming backend API              |
| Communication         | REST over HTTPS/TLS (/api/v1/...)                                |
| Data store            | PostgreSQL, single logical database, multi-tenant by user_id     |
| Object storage        | S3-compatible object storage for user images                     |
| External integrations | Isolated behind adapter interfaces                               |
| Deployment            | Backend on AWS ECS Fargate; frontend on CloudFront + S3          |

Rationale: Aligns with NFR-025 (modular and maintainable). Scales to NFR-008 (1,000 concurrent users).

### 3.1.3 System Context

End User → Frontend (Next.js) → Backend (NestJS) → PostgreSQL + S3 + SES + Turnstile + Web Push + Google OAuth (conditional).

### 3.1.4 Layered Architecture

Four layers applied per module:

| Layer          | Responsibility                                                            |
| -------------- | ------------------------------------------------------------------------- |
| Presentation   | HTTP controllers, DTO validation, response serialization                  |
| Application    | Use-case orchestration, cross-module coordination, transaction boundaries |
| Domain         | Business rules, progress calculation, status transitions, invariants      |
| Infrastructure | Persistence, external service adapters, storage, email, CAPTCHA, push     |

### 3.1.5 Module Boundaries

| Module       | Responsibility                                                                                                                                        |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTH         | Registration, login, email verification, password management, sessions, devices, account deletion, security notifications, Google OAuth (conditional) |
| GOAL         | Goals, subtasks, progress, status, notifications, cascade triggers                                                                                    |
| HABIT        | Habits, scheduling, daily tracking, progress, archiving, deletion                                                                                     |
| TASK         | Tasks, subtasks, scheduling, overdue rescheduling, deletion                                                                                           |
| VISION       | Visual goals, image lifecycle, progress sync, cascade deletion                                                                                        |
| SETTINGS     | Profile, preferences, localization, appearance, data reset, account deletion entry, devices                                                           |
| Cross-Module | Cascade orchestration, progress sync, notification generation, data isolation enforcement                                                             |

Allowed dependencies: GOAL ↔ VISION (cascade + sync); SETTINGS → GOAL, VISION, AUTH; all modules → AUTH; AUTH is foundational.

### 3.1.6 Frontend Architecture

Next.js App Router + Tailwind CSS. Server Components where appropriate; Client Components for interactive modules. Localization via next-intl with en and es bundles. Theming via CSS variables. Date display in DD/MM/YYYY. Time zone detection via browser, conversion from UTC.

### 3.1.7 Backend Architecture

NestJS modular monolith. REST versioned at /api/v1/. Prisma ORM. DTO validation at API boundary. Transactions in Application layer for multi-entity operations. Scheduled jobs for unverified expiration, overdue task rescheduling, and notification triggers. Rate limiting per user and IP.

### 3.1.8 Cross-Cutting Concerns

Authentication (opaque session tokens in PostgreSQL), authorization (route guard + ownership check), data isolation (user_id scoping), transport security (TLS everywhere), encryption at rest (database + S3), rate limiting, CAPTCHA, audit logging, localization, time zone, error handling, notification delivery, scheduled jobs, observability.

### 3.1.9 Request Lifecycle

Edge TLS termination → rate-limit → Session Guard → user context → controller DTO validation → Application orchestration → Domain rules → Repository with user_id scope → response envelope → audit log if applicable.

### 3.1.10 Integration Points

Google OAuth (OAuth 2.0 code flow); Amazon SES (transactional email); Cloudflare Turnstile (CAPTCHA); Web Push/VAPID (conditional on GOAL-037); Amazon S3 (presigned URLs); Supabase (PostgreSQL host only — no SDK, no Supabase Auth/Storage).

### 3.1.11 Decisions Resolved

- D-04: Supabase as Database host only
- D-10: Backend framework = NestJS
- D-12: API style = REST /api/v1/
- D-13: Session token strategy = opaque tokens in PostgreSQL
- D-15: Hierarchical subtask representation = adjacency list

---

## 3.2 Technology Stack and Integration Strategy

Status: APPROVED

### 3.2.1 Approved Stack

| Layer                | Technology                       | Decision Source           |
| -------------------- | -------------------------------- | ------------------------- |
| Frontend framework   | Next.js (App Router, TypeScript) | Phase 01 (OW-DOC-01 §1.3) |
| Frontend styling     | Tailwind CSS                     | Phase 01 (OW-DOC-01 §1.3) |
| Backend framework    | NestJS (Node.js, TypeScript)     | D-10 (3.1)                |
| Database             | PostgreSQL                       | Phase 01 (OW-DOC-01 §1.3) |
| Database host        | Supabase (PostgreSQL host only)  | D-04 (3.1)                |
| ORM                  | Prisma                           | D-11                      |
| Session store        | PostgreSQL, opaque tokens        | D-13 (3.1)                |
| Object storage       | AWS S3                           | D-05                      |
| Email delivery       | Amazon SES                       | D-06                      |
| CAPTCHA              | Cloudflare Turnstile             | D-07                      |
| Push notifications   | Web Push self-managed via VAPID  | D-08                      |
| Containerization     | Docker                           | Phase 01 (OW-DOC-01 §1.3) |
| Cloud infrastructure | AWS                              | Phase 01 (OW-DOC-01 §1.3) |
| Backend hosting      | AWS ECS Fargate                  | D-09                      |
| Frontend hosting     | AWS CloudFront + S3              | D-09                      |
| API style            | REST, versioned /api/v1/...      | D-12 (3.1)                |

### 3.2.2 Technology Responsibilities

- Next.js: routing, layout, SSR/CSR, form handling, client-side validation, API consumption, localization, theme. Never accesses DB directly. Never uploads to S3 without backend authorization.
- Tailwind CSS: styling, responsive breakpoints (from 320 px), Light/Dark Mode, high contrast, font-size scaling.
- NestJS: REST API, DTO validation, authentication, business rule enforcement, module orchestration, cross-module cascades, scheduled jobs, audit logging, rate limiting, CAPTCHA, integration adapters.
- PostgreSQL: primary relational store, all timestamps in UTC.
- Supabase: managed PostgreSQL host only. Supabase Auth, Storage, Realtime, SDK are NOT used in MVP.
- Prisma: ORM, schema migrations, transactional writes, user_id query scoping.
- AWS S3: object storage for user images. Backend-issued presigned URLs; encryption at rest; private bucket.
- Amazon SES: transactional email delivery. Localized templates in en/es.
- Cloudflare Turnstile: CAPTCHA on authentication and abuse-prone endpoints. Fail-closed behavior.
- Web Push/VAPID (conditional on GOAL-037): browser push notifications.
- Google OAuth (conditional on AUTH-003): external identity provider.
- Docker: containerization for backend and frontend workloads.
- AWS: ECS Fargate (backend), CloudFront + S3 (frontend), S3, SES, Route 53, ACM, Secrets Manager, CloudWatch.

### 3.2.3 Integration Flows

Ten flows documented: (1) authenticated API call; (2) registration and email verification; (3) image upload (Vision Board); (4) Goal deletion cascade; (5) Goal progress sync → Vision; (6) Settings reset cascade; (7) Account deletion; (8) Scheduled jobs; (9) Push notification (conditional); (10) Google sign-in (conditional).

### 3.2.4 Environment Strategy

Three environments: Local Development (Docker PostgreSQL + local S3 stub + SES stub), Staging (separate Supabase project, S3 bucket, SES sandbox), Production (production Supabase, S3, SES). No environment shares databases, buckets, or secrets. Secrets in AWS Secrets Manager; no secrets in source control.

### 3.2.5 Technology-Level Constraints

NFR-001 to NFR-030 mapped to design impacts (see 3.12).

### 3.2.6 Decisions Resolved

- D-05: AWS S3; D-06: Amazon SES; D-07: Cloudflare Turnstile; D-08: Web Push / VAPID; D-09: ECS Fargate + CloudFront/S3; D-11: Prisma.

---

## 3.3 Data Model and Database Design

Status: APPROVED

### 3.3.1 Database Overview

PostgreSQL (Supabase host). 17 tables. Primary keys: UUID v4. Timestamps: TIMESTAMPTZ UTC. Date-only fields: DATE. Enumerations: VARCHAR + CHECK. JSON: JSONB. Multi-tenancy by user_id on all user-owned tables.

### 3.3.2 Multi-Tenancy Enforcement

Three layers: Session Guard (validates token, resolves user_id); Prisma repository (user_id filter on every query); Database (user_id NOT NULL + FKs). Client-supplied user_id is never trusted.

### 3.3.3 Time Zone Strategy

TIMESTAMPTZ for event timestamps (UTC). DATE for date-only fields (user's local intent). SMALLINT[] for scheduled weekdays (ISO 1–7, time-zone independent).

### 3.3.4 Table Definitions

users — Identity, profile, preferences. Columns: id, email (unique, lowercased), password_hash (Argon2id, nullable for Google-only), first_name/last_name (immutable), profile_picture_image_id/profile_picture_avatar_key, auth_provider, google_id (reserved for post-MVP linking), email_verified_at, status (ACTIVE/UNVERIFIED/DELETED), language_preference, theme_preference, timezone, notifications_optional_enabled, push_notifications_enabled, failed_login_attempts, login_restricted_until, created_at, updated_at, last_login_at.

sessions — Opaque session tokens. Columns: id, user_id (FK cascade), token_hash (SHA-256, unique), device_fingerprint, device_name, device_type, user_agent, ip_address, remember_me, created_at, last_activity_at, expires_at, revoked_at, revoked_reason. Active session = revoked_at IS NULL AND expires_at > now() AND last_activity_at > now() - interval '7 days'.

email_verification_tokens — id, user_id, token_hash (SHA-256), expires_at (+15 min), used_at, created_at.

password_reset_tokens — Same structure.

images — id, user_id, purpose (VISION_IMAGE/PROFILE_PICTURE), storage_key, original_filename, content_type, size_bytes, width/height, checksum, uploaded_at, deleted_at. Max 20 MB. SVG sanitized before storage.

goals — id, user_id, name, description, start_date, deadline (CHECK deadline >= start_date), priority, status (NOT_STARTED/IN_PROGRESS/COMPLETED), progress_percentage (denormalized), terminal_subtask_total/terminal_subtask_completed (denormalized counters), created_at, updated_at.

goal_subtasks — Adjacency list (parent_subtask_id). id, user_id, goal_id, parent_subtask_id, name, is_completed, is_terminal, created_at, updated_at. Terminal subtask invariant maintained transactionally.

habits — id, user_id, name, description, target_quantity, measurement_unit, target_duration_days, start_date, scheduled_weekdays (SMALLINT[] with GIN index), is_mandatory, status (ACTIVE/COMPLETED), progress_percentage, counters (completed_scheduled_days, partially_completed_scheduled_days, unsuccessful_scheduled_days), created_at, updated_at, archived_at.

habit_subtasks — id, user_id, habit_id, name, created_at.

habit_completions — id, user_id, habit_id, completion_date, status (PARTIALLY_COMPLETED/COMPLETED), subtasks_completed_count/subtasks_total_count. UNIQUE (habit_id, completion_date).

habit_completion_subtasks — Per-day subtask completion records. UNIQUE (habit_completion_id, habit_subtask_id).

tasks — id, user_id, title, description, start_date, due_date, priority, scheduled_date, scheduled_weekday, status (NOT_STARTED/COMPLETED), created_at, updated_at, completed_at. Partial index on overdue tasks.

task_subtasks — id, user_id, task_id, title, is_completed, created_at, updated_at.

visual_goals — id, user_id, goal_id (UNIQUE, FK cascade), title, description, target_date, image_id (FK cascade), created_at, updated_at. Progress/status NOT stored — read from linked Goal at query time.

notifications — id, user_id, type, module, entity_id, title_key, body_key, params, deduplication_key (UNIQUE (user_id, deduplication_key)), channels_delivered, push_delivered_at, read_at, created_at.

push_subscriptions (conditional on GOAL-037) — id, user_id, endpoint (unique), p256dh, auth, user_agent, created_at, revoked_at.

audit_logs — id, user_id (nullable, no FK — retained after user deletion for compliance), action, entity_type, entity_id, metadata (JSONB non-PII), ip_address, user_agent, created_at. Retained indefinitely.

### 3.3.5 Cascade Rules

- User deletion → cascade all owned rows; audit_logs retained
- Goal deletion → cascade goal_subtasks + visual_goals + vision images; application layer deletes notifications (module=GOAL)
- Task deletion → cascade task_subtasks
- Habit deletion → cascade habit_subtasks + habit_completions + habit_completion_subtasks
- Visual goal deletion → cascade images; does NOT delete goals
- Settings reset: Goals → cascade all Goal + Vision; Vision → delete Vision only (preserve Goals)

### 3.3.6 Hierarchical Subtasks

Adjacency list with parent_subtask_id. Terminal subtask = no children. Progress formula: (terminal_subtask_completed / terminal_subtask_total) × 100. Parent completions cascade upward transactionally.

### 3.3.7 Time Zone Handling

"Today" computed server-side using users.timezone. Overdue evaluation, deadline proximity, habit scheduling use this "today".

### 3.3.8 Indexes and Performance

Denormalized progress/counters on goals and habits. Partial indexes for active sessions, overdue tasks, unarchived habits. GIN index on scheduled_weekdays. Composite indexes on (user_id, ...) for scoped queries.

### 3.3.9 Migration Strategy

Prisma Migrate. Migration files under backend/prisma/migrations/. Applied via deployment pipeline. Rollback via restore from backup (RPO 24h) or forward migration.

### 3.3.10 Decisions Resolved

- D-15: Adjacency list confirmed
- D-17: Audit log storage = PostgreSQL table + structured logs
- D-18: Migration tooling = Prisma Migrate

---

## 3.4 API Design

Status: APPROVED

### 3.4.1 API Style

REST over HTTPS/TLS. Versioned: /api/v1/.... JSON (application/json; charset=utf-8). Image uploads via presigned S3 flow. Additive changes within v1; breaking changes require v2.

### 3.4.2 Conventions

Plural lowercase hyphen-separated resource names (/goals, /visual-goals). UUID identifiers in path. Nested resources up to 2 levels. Verb-style final segment for non-CRUD actions (/goals/{goalId}/delete).

### 3.4.3 Authentication

Opaque session token (D-13) delivered as \_\_Host-ow_session cookie (httpOnly, Secure, SameSite=Lax); Authorization: Bearer accepted as alternative. CSRF protection via SameSite + origin check. Public endpoints: register, login, verify-email, resend-verification, forgot-password, reset-password, google (conditional), health. All others protected (require valid Active session).

### 3.4.4 Response Envelopes

Success: { "data": ... }. Collection: { "data": [...], "pagination": { "next_cursor", "has_more" } }. Error: { "error": { "code", "message", "details", "request_id" } }. No stack traces or database errors in production. Message in English; frontend localizes via code.

### 3.4.5 Error Codes

VALIDATION_ERROR, BAD_REQUEST, AUTH_REQUIRED, AUTH_INVALID, AUTH_EXPIRED, ACCOUNT_NOT_ACTIVE, EMAIL_NOT_VERIFIED, FORBIDDEN, NOT_FOUND, CONFLICT, UNPROCESSABLE, CAPTCHA_REQUIRED (428), RATE_LIMITED (429), LOGIN_RESTRICTED (429), INTERNAL_ERROR, SERVICE_UNAVAILABLE.

### 3.4.6 Pagination (D-16)

Cursor-based with opaque cursor + limit (default 20, max 100). Applies to: /goals, /goals/completed, /habits, /tasks, /tasks/weekly, /vision, /notifications, /auth/sessions.

### 3.4.7 Filtering and Sorting

Endpoint-specific filters. Default sorts: Goals by deadline; Tasks by scheduled_date; Habits by created_at DESC; Vision by progress status; Notifications by created_at DESC.

### 3.4.8 File Upload

Two-step S3 presigned URL flow (see Section 3.9).

### 3.4.9 Rate Limiting

Buckets: unauth auth endpoints 20/15min per IP; failed logins 10 consecutive per account → 15-min restriction; authenticated API 300/min per user; image upload 30/hour per user; data reset 5/hour; account deletion 3/hour. Headers: X-RateLimit-Limit/Remaining/Reset, Retry-After.

### 3.4.10 Idempotency

Idempotency-Key header supported on: account/delete, settings/data-reset, POST create endpoints for goals/habits/tasks/vision. 24-hour TTL on stored responses.

### 3.4.11 Security Headers

HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Content-Security-Policy (frontend), Cache-Control: no-store on authenticated endpoints, X-Request-Id.

### 3.4.12 CORS

Explicit allowed origins per environment; wildcard prohibited. Access-Control-Allow-Credentials: true (for session cookie).

### 3.4.13 Endpoint Catalogue (58 endpoints across 8 groups)

- Health (1)
- Auth (13): register, login, google (conditional), verify-email, resend-verification, forgot-password, reset-password, change-password, logout, me, sessions (list/delete), account/delete
- Goals (8): list, create, detail, delete, subtasks create, completion toggle, statistics, completed
- Habits (11): list, create, detail, patch, patch schedule, delete, archive (conditional), subtasks create, completions create/update, statistics
- Tasks (9): list, create, detail, delete, subtasks create, completion, manual completion, reprogram, weekly
- Vision (9): list, create, detail, patch, delete, image upload-url, image complete, statistics, completed
- Settings (9): get, patch preferences, profile picture (upload/complete/delete/avatar), devices (proxied), data-reset, account/delete (proxied)
- Notifications (5): list, mark read, mark all read, push subscribe/unsubscribe (conditional)

### 3.4.14 Status Codes

200, 201, 202, 204, 400, 401, 403, 404, 409, 422, 428, 429, 500, 503.

### 3.4.15 Versioning and Compatibility

Additive changes within v1. Removals/renames require v2. Frontend must ignore unknown response fields.

### 3.4.16 Decisions Resolved

- D-16: Cursor-based pagination

---

## 3.5 Authentication, Authorization and Session Design

Status: APPROVED

### 3.5.1 Authentication Model

| Aspect                    | Decision                                                    |
| ------------------------- | ----------------------------------------------------------- |
| Supported methods         | Email + password; Google Sign-In (conditional)              |
| Session strategy          | Opaque session tokens in PostgreSQL (D-13)                  |
| Token transport           | \_\_Host-ow_session cookie; Authorization: Bearer accepted  |
| Password storage          | Argon2id (D-14)                                             |
| Verification/reset tokens | Random opaque tokens, SHA-256 hashed, 15-minute validity    |
| Session validation        | Session Guard on every protected request                    |
| Authorization scope       | Session-derived user_id on every query                      |
| Active device limit       | Max 3 active sessions (AUTH-020, BR-AUTH-011)               |
| Login restriction         | 10 consecutive failures → 15-minute restriction             |
| CAPTCHA                   | Conditional on risk detection                               |
| Account deletion          | Requires exact DELETE word + approved security verification |

### 3.5.2 Password Storage (D-14)

Argon2id: 64 MiB memory, 3 iterations, 1 parallelism, 16-byte random salt, 32-byte output. PHC string format in users.password_hash. Rehash policy: rehash on successful login if parameters outdated. Password policy (BR-AUTH-005): min 8 chars, ≥1 uppercase, ≥1 lowercase, ≥1 digit. NFC normalized.

### 3.5.3 Registration Flow (AUTH-001)

Validate input; password meets policy; email uniqueness. Create account with status = UNVERIFIED, auth_provider = EMAIL. Generate verification token (SHA-256 hashed in DB), 15-minute expiry. Send verification email in user's language (browser detection fallback, English default). Response 201 with user summary (no session token). Duplicate email → 409 EMAIL_ALREADY_REGISTERED.

### 3.5.4 Email Verification (AUTH-004 to AUTH-007)

Token lookup by SHA-256 hash. Check used_at IS NULL and expires_at > now(). Transaction: mark token used, mark user ACTIVE, set email_verified_at, invalidate other tokens. Audit EMAIL_VERIFIED. Resend (AUTH-006): generic response to prevent enumeration; rate-limited 3/hour per email.

### 3.5.5 Login Flow (AUTH-002)

Rate limit check per IP. Account lookup by lowercased email. Login restriction check (429 LOGIN_RESTRICTED with Retry-After). Credential verification (Argon2id; dummy hash if user doesn't exist for timing equalization). Failure: increment failed_login_attempts; at 10, set login_restricted_until = now() + 15 min; audit LOGIN_FAILED. CAPTCHA check if risk-detected. Status check: UNVERIFIED → 403 EMAIL_NOT_VERIFIED; DELETED → 401 AUTH_INVALID; ACTIVE → proceed. Active device count check: if 3, return 428 DEVICE_LIMIT_REACHED with sessions list and login_attempt_token. Device selection: client calls /auth/login/device-selection with disconnect_session_id. Create session, reset failure counter, update last_login_at. Set cookie with Max-Age per Remember Me. Audit LOGIN_SUCCESS. If unknown device: generate SECURITY_NEW_DEVICE_LOGIN notification.

### 3.5.6 Google Sign-In (AUTH-003, conditional)

POST /auth/google with { id_token }. Verify against Google's public keys; extract verified email + sub. Cases: no account → create ACTIVE account (auth_provider = GOOGLE, google_id = sub, password_hash = NULL); account with matching google_id → authenticate; account with auth_provider = EMAIL and no google_id → blocked (403 GOOGLE_ACCOUNT_LINKING_UNAVAILABLE) — account linking is post-MVP per OW-DOC-02 §17; account with different google_id → 409 ACCOUNT_ASSOCIATION_CONFLICT. users.google_id column reserved for post-MVP account linking (AUTH-016).

### 3.5.7 Password Recovery (AUTH-009 to AUTH-011)

POST /auth/forgot-password — generic 200 response (no enumeration); rate-limited 3/hour per email. Google-only accounts: no reset email (AUTH-015). POST /auth/reset-password — verify token (15-min, unused), validate password policy, update hash, mark token used, invalidate other tokens, revoke all active sessions (BR-AUTH-012), audit PASSWORD_RESET_COMPLETED, send SECURITY_PASSWORD_CHANGED notification.

### 3.5.8 Password Change (AUTH-013, AUTH-014)

POST /auth/change-password — verify current password, validate new password, update hash, revoke all active sessions including Remember Me (BR-AUTH-012), audit PASSWORD_CHANGE, send SECURITY_PASSWORD_CHANGED notification. Google-only accounts: 403 GOOGLE_ACCOUNT_ONLY.

### 3.5.9 Session Token Design

Token: 32 random bytes CSPRNG, base64url. Storage: SHA-256 hash in sessions.token_hash. Plaintext never stored. Cookie: \_\_Host-ow_session (httpOnly, Secure, SameSite=Lax, Path=/). Validation: hash lookup → check revoked_at IS NULL, expires_at > now(), last_activity_at > now() - 7 days, user status = ACTIVE. Update last_activity_at throttled at 60 seconds.

### 3.5.10 Session Lifecycle

Created by successful login/google. Terminated by: logout (LOGOUT), password change (PASSWORD_CHANGE), password reset (PASSWORD_RESET), device disconnect (DEVICE_DISCONNECT), device limit enforcement (DEVICE_DISCONNECT), inactivity >7 days (INACTIVITY), expiry (SESSION_EXPIRED), account deletion (ACCOUNT_DELETE).

### 3.5.11 Remember Me (AUTH-018, BR-AUTH-009)

Off: expires_at = created_at + 24 hours. On: expires_at = created_at + 30 days. Inactivity limit (7 days) applies to both. Cookie Max-Age = 30 days when Remember Me on.

### 3.5.12 Inactivity Timeout (AUTH-019, BR-AUTH-010)

Invalid when last_activity_at <= now() - interval '7 days'. Enforced during validation by Session Guard; cleanup job also revokes.

### 3.5.13 Device Fingerprinting

SHA-256 of normalized User-Agent, Accept-Language primary tag, optional client-supplied persistent device ID. Fingerprint used for display and unknown-device detection, not as security control.

### 3.5.14 Device Limit Enforcement (AUTH-035, BR-AUTH-016)

Two-step flow: on fourth login, create login_attempt_token (5-min TTL), return 428 DEVICE_LIMIT_REACHED with 3 active sessions. Client calls POST /auth/login/device-selection with { login_attempt_token, disconnect_session_id }. Backend validates token, revokes selected session, creates new session, audits DEVICE_DISCONNECT.

### 3.5.15 Device Management (AUTH-032 to AUTH-034)

GET /auth/sessions (list active, IP masked); DELETE /auth/sessions/{sessionId} (no additional confirmation per BR-AUTH-014). Disconnected device must reauthenticate.

### 3.5.16 Login Attempt Restriction (AUTH-023, AUTH-024)

10 consecutive failures → 15-minute restriction (429 LOGIN_RESTRICTED with Retry-After). Counter resets on success or after restriction expires. Non-existent emails: no counter increment, same generic 401 response.

### 3.5.17 CAPTCHA Integration (AUTH-025, BR-AUTH-019)

Turnstile. Risk triggers: >50% rate-limit consumption from IP in 5 min; repeated failed logins from IP; inconsistent automation headers; Turnstile verdict. Flow: 428 CAPTCHA_REQUIRED → client submits captcha_token → server verifies with Turnstile API. Fail-closed: Turnstile unavailable → 503 SERVICE_UNAVAILABLE.

### 3.5.18 Security Notifications (AUTH-026, BR-AUTH-020)

Two types: SECURITY_PASSWORD_CHANGED (on password change/reset), SECURITY_NEW_DEVICE_LOGIN (login from previously unseen device fingerprint). In-app: always; email: always (BR-SETTINGS-009); push: respects push_notifications_enabled. Bypass notifications_optional_enabled.

### 3.5.19 Unverified Account Expiration (AUTH-036, AUTH-037)

Scheduled job hourly: delete UNVERIFIED accounts older than 24 hours (cascade delete). Re-check status within transaction before deleting (race condition protection).

### 3.5.20 Account Deletion (AUTH-028, AUTH-029)

POST /auth/account/delete with { confirm: "DELETE" }: Session Guard; Account status = ACTIVE; Confirm exactly DELETE; Approved security verification = recent session reauthentication within last 15 minutes (method A). If session older, 403 RECENT_AUTH_REQUIRED; frontend prompts reauth; Transaction: delete all user-owned rows (cascade), hard delete users row, audit_logs retained; Post-commit: delete all user's S3 objects; Clear session cookie; Audit ACCOUNT_DELETE_COMPLETED.

Verification of data removal: post-deletion confirms 0 rows across all user-owned tables (except audit_logs), 0 S3 objects under user prefix, ACCOUNT_DELETE_COMPLETED audit row exists.

### 3.5.21 Authorization Model

Route level (Session Guard + Active account status); Use-case level (ownership check before any operation); Repository level (user_id scope on every query); Database level (user_id NOT NULL + FKs). Cross-user access returns 404 (not 403). No admin role in MVP.

### 3.5.22 Audit Logging of Auth Events

Logged: LOGIN_SUCCESS, LOGIN_FAILED, LOGIN_BLOCKED_RESTRICTED, LOGOUT, EMAIL_VERIFIED, PASSWORD_CHANGE, PASSWORD_RESET_REQUESTED, PASSWORD_RESET_COMPLETED, ACCOUNT_DELETE_INITIATED, ACCOUNT_DELETE_COMPLETED, DEVICE_DISCONNECT, GOOGLE_SIGN_IN. No passwords, tokens, or hashes in metadata.

### 3.5.23 Decisions Resolved

- D-14: Argon2id
- Device limit flow: Two-step with login_attempt_token and disconnect_session_id
- Account deletion security verification: Method A — recent session reauthentication within 15 min

---

## 3.6 Security Design

Status: APPROVED

### 3.6.1 Security Principles

Defense in depth; least privilege; fail closed; no trust in client input; secure by default; sensitive data minimization; security observability.

### 3.6.2 Transport Security (NFR-001)

HTTPS/TLS 1.2+ (1.3 preferred) for all client-server and service-to-service connections. HSTS enabled. Database sslmode=require. Certificates via AWS ACM. Deprecated ciphers disabled.

### 3.6.3 Encryption at Rest (NFR-002)

Database: Supabase AES-256 at-rest. Sensitive columns hashed (password Argon2id, tokens SHA-256). S3: SSE-S3 (AES-256); bucket private. Audit logs: covered by DB encryption. Secrets: AWS Secrets Manager with KMS.

### 3.6.4 OWASP Top 10 Mapping (NFR-003)

All 10 categories mapped to controls:

- A01 Broken Access Control: Session Guard, ownership checks, repository scoping, 404 for cross-user
- A02 Cryptographic Failures: TLS, encryption at rest, Argon2id, SHA-256 tokens, opaque tokens
- A03 Injection: Prisma parameterized, DTO validation, framework output encoding
- A04 Insecure Design: threat modeling, secure defaults, fail-closed controls
- A05 Security Misconfiguration: Secrets Manager, env separation, security headers, no verbose errors
- A06 Vulnerable Components: dependency scanning in CI, Node.js LTS, pinned versions
- A07 Auth Failures: Argon2id, 10-attempt restriction, CAPTCHA, inactivity timeout, session revocation, device limit, verification required, generic errors
- A08 Integrity Failures: CI/CD integrity, signed container images, Prisma migrations, SVG sanitization
- A09 Logging Failures: audit logs, centralized logs, monitoring, no secrets in logs
- A10 SSRF: no arbitrary URL fetching, backend-controlled uploads, Google token verification against fixed JWKS

### 3.6.5 Input Validation and Output Encoding

DTO whitelisting (reject unknown fields on sensitive endpoints). Field length/type/format/range validation. Enumerations validated. Date logical constraints. Output: JSON; frontend escapes by default; no dangerouslySetInnerHTML. File upload: content type allowlist, 20 MB limit, magic byte verification, SVG sanitized.

### 3.6.6 Secrets Management

All secrets in AWS Secrets Manager: DB connection, SES, Turnstile, VAPID (conditional), Google OAuth (conditional). Rotation on cadence + incident. IAM role least privilege. Secrets never printed or in source control.

### 3.6.7 Rate Limiting Thresholds (NFR-005)

Per-IP + per-user buckets. See 3.4.9. Sliding windows. X-RateLimit-\* and Retry-After headers. Rate limit hits logged.

### 3.6.8 CAPTCHA Integration

Turnstile. Server-side verification, 3-second timeout, fail-closed. Token single-use, 300-second max age. Risk triggers and CAPTCHA failures count toward rate limits.

### 3.6.9 Audit Logging (NFR-004, D-17)

Schema: audit_logs table. user_id nullable, no FK (retained after deletion). Metadata JSONB, non-PII. Write semantics: transactional where operation is transactional; synchronous before response for non-transactional. Audit write failures don't break operations but alert monitoring. Indefinite retention.

### 3.6.10 Secure Account Deletion and Verification

Single transaction for DB rows. S3 cleanup post-commit (idempotent). Confirmation: exact DELETE. Approved security verification (session reauth within 15 min). Post-deletion verification: 0 rows in user-owned tables (except audit_logs), 0 S3 objects under user prefix, audit entry exists. Legal retention: only audit_logs.

### 3.6.11 Security Monitoring and Alerting

Monitored categories: authentication, rate limiting, CAPTCHA, audit log, data operations, infrastructure. Alerts high-severity for security-relevant events. Logs: structured JSON with request_id, user_id, endpoint, status_code, latency_ms; no secrets.

### 3.6.12 Dependency and Vulnerability Management

CI/CD vulnerability scans on every build. Node.js LTS base image. Lockfiles committed. High-severity blocks deployment. Monthly review in Phase 07; immediate on advisories.

### 3.6.13 Threat Considerations

Account takeover, enumeration, session hijacking, cross-user access, malicious SVG, cascade abuse, IDOR, reset abuse, brute force on tokens, open redirect, CORS, SSRF — all with mitigations documented.

---

## 3.7 Module Business Logic Design

Status: APPROVED

### 3.7.1 AUTH Module

Runtime behavior defined in Section 3.5. Domain invariants: UNVERIFIED cannot authenticate; DELETED cannot authenticate; password change/reset revoke all sessions; device limit enforced at login; security notifications bypass preferences; passwords/tokens never in audit logs.

### 3.7.2 GOAL Module

Progress formula (GOAL-019): progress_percentage = (terminal_subtask_completed / terminal_subtask_total) × 100 if total > 0, else 0.

Status derivation:

- total = 0 OR progress = 0 → NOT_STARTED
- 0 < progress < 100 → IN_PROGRESS
- total > 0 AND progress = 100 → COMPLETED

Terminal subtask change transaction: SELECT FOR UPDATE on terminal subtask, walk ancestor chain, recompute parent is_completed, recompute goal counters and status, if transition to COMPLETED → insert GOAL_COMPLETED notification (dedup key COMPLETED:{goal_id}).

Goal deletion cascade: SELECT FOR UPDATE, collect S3 keys, delete Goal (cascade subtasks, visual goals, images), delete notifications (module=GOAL), audit, post-commit S3 deletion.

Notification scheduling:

- GOAL_DEADLINE_APPROACHING: hourly job, deadline = tomorrow in user's timezone, dedup DEADLINE:{goal_id}
- GOAL_COMPLETED: inline on status transition, dedup COMPLETED:{goal_id}
- GOAL_OVERDUE: hourly job, deadline < today in user's timezone and status ≠ COMPLETED, dedup OVERDUE:{goal_id}

Statistics: total goals, completed, in progress, overall percentage (AVG across all goals including completed at 100%).

### 3.7.3 HABIT Module

Progress formula (D-01 = A): Weighted with partial = 0.5.

- Window: [start_date, min(target_end, today)]
- Per scheduled day: COMPLETED = 1.0, PARTIALLY_COMPLETED = 0.5, missing = 0.0
- weighted_sum = Σ per-day value; progress = (weighted_sum / scheduled_days_in_window) × 100
- Example: 6 scheduled days, values sum 3.5 → 58.33%

Completion conditions (D-02 = A): Habit becomes COMPLETED when target_duration_days IS NOT NULL AND window fully elapsed AND completed_scheduled_days == scheduled_days_in_window.

Habit subtasks (D-03 = A): Informational only. Daily tracking at habit level. Subtasks do not affect progress or completion conditions.

Daily completion registration: SELECT FOR UPDATE on habit; validate completion_date ≥ start_date, ≤ today, scheduled weekday; UPSERT habit_completions; recalculate counters and progress; re-evaluate status.

Schedule modification: Update scheduled_weekdays, preserve habit_completions records, recalculate progress with new schedule (unscheduled historical dates excluded; newly scheduled historical dates without records count as unsuccessful).

### 3.7.4 TASK Module

Manual completion: verify no subtasks; update status = COMPLETED, completed_at = now().

Auto-completion: on subtask completion, check if all subtasks completed; if yes, mark task COMPLETED.

Overdue auto-reschedule: daily job at 00:05 in user's timezone; incomplete tasks with scheduled_date < today_local → scheduled_date = today_local + 1, scheduled_weekday = ISO weekday(new date); preserve start_date, due_date, priority, subtasks.

Manual reprogram: incomplete tasks only; validate scheduled_date ≥ today_local; update scheduled_date and weekday; other fields unchanged.

Deletion: cascade to subtasks.

### 3.7.5 VISION Module

Progress/status: Read from linked goals row at query time (no synchronization writes).

Vision Board ordering: by Goal status (NOT_STARTED → IN_PROGRESS → COMPLETED), then progress DESC, then created_at DESC.

Statistics: total, completed, in progress, overall = AVG(goals.progress_percentage). 0% if no visual goals.

Editing: all fields including goal_id; changing goal_id recalculates on next read.

Image replacement: new image row replaces visual_goals.image_id; old image + S3 object deleted transactionally (S3 post-commit).

Visual goal deletion: cascade to image; does NOT delete linked Goal.

Goal deletion cascade: visual_goals and image deleted via FK cascade.

Orphan image cleanup: daily job deletes images rows without visual_goals or users.profile_picture_image_id reference after 24 hours.

### 3.7.6 SETTINGS Module

Profile picture: two-step S3 flow; avatar selection clears uploaded image; DELETE /settings/profile/picture removes uploaded image.

Preferences auto-save: language, theme, notification toggles, timezone via PATCH /settings/preferences.

Selective data reset: transaction-based; validates confirm === 'RESET'; deletes selected modules' data; if GOALS reset → cascade to VISION; preserves account/profile/credentials/preferences; audit DATA_RESET_INITIATED and DATA_RESET_COMPLETED.

Account deletion entry: proxies to AUTH flow.

Active devices: proxies to /auth/sessions.

### 3.7.7 Cross-Module Transaction Boundaries

Covered in Section 3.8.

### 3.7.8 Scheduled Jobs Summary

6 jobs: unverified account expiration (hourly), session cleanup (hourly), goal deadline/overdue notifications (hourly), overdue task reschedule (daily at 00:05 user timezone), habit completion evaluation (daily at 00:05 user timezone), orphan image cleanup (daily). All idempotent.

### 3.7.9 Decisions Resolved

- D-01: Weighted formula with partial = 0.5
- D-02: Target window elapsed + all scheduled days fully completed
- D-03: Subtasks informational only

---

## 3.8 Cross-Module Cascades and Synchronization

Status: APPROVED

### 3.8.1 Overview

9 cross-module operations: Goal deletion cascade; Goal progress → Vision sync (read-time); Goals module reset cascade; Vision Board module reset; Habit/Task reset; Account deletion cascade; Security notifications; Vision link change; Vision Board statistics.

### 3.8.2 Goal Deletion Cascade

Single DB transaction: SELECT FOR UPDATE, collect S3 keys, DELETE FROM goals (cascades subtasks, visual_goals, images), delete notifications (module=GOAL), audit GOAL_DELETE. Post-commit: delete S3 objects with retry. Concurrency: SELECT FOR UPDATE serializes concurrent modifications.

### 3.8.3 Goal → Vision Synchronization

Read-time, not write-time. visual_goals does not store progress/status. Queries join goals for effective progress and status. Benefits: no drift, no write amplification, simpler cascades. Link change: update visual_goals.goal_id; no write sync needed; next read reflects new Goal. No reverse sync: visual goal changes don't affect Goal.

### 3.8.4 Settings Module Data Reset

- GOALS: delete goals (cascade to subtasks, visual_goals, vision images), delete GOAL notifications
- HABITS: delete habits (cascade)
- TASKS: delete tasks (cascade)
- VISION: delete visual_goals + vision images (does NOT delete goals)
- Preserved: account, profile, sessions, audit logs, AUTH notifications, preferences

### 3.8.5 Account Deletion Cascade

Transaction: delete all user-owned rows (cascade), set status DELETED briefly then hard delete users, retain audit_logs. Post-commit: delete S3 objects. Verification of data removal.

### 3.8.6 Notification Triggers

5 types: GOAL_DEADLINE_APPROACHING, GOAL_COMPLETED, GOAL_OVERDUE, SECURITY_PASSWORD_CHANGED, SECURITY_NEW_DEVICE_LOGIN. Deduplication keys prevent duplicates. Channel preference evaluation matrix (in-app, push, email per user toggles).

### 3.8.7 Transactional Guarantees

Single DB transaction per cascade operation. Row-level FOR UPDATE locks on pivot entities. S3 deletion post-commit with retry. No SERIALIZABLE isolation required.

### 3.8.8 Idempotency

Idempotency-Key header for account/delete and settings/data-reset; DB cascade idempotent for deletions; dedup keys for notifications; scheduler jobs idempotent.

### 3.8.9 Retry Strategy

S3 deletion: 5 attempts (immediate, +1s, +5s, +30s, +5min), then alert + defer to orphan cleanup.

### 3.8.10 Concurrency and Locking

Lock acquisition order: users → goals/habits/tasks/visual_goals → subtasks/completions → notifications. Deterministic order by ID ascending.

### 3.8.11 Cross-User Isolation

Ownership check before cascade. Cross-user ID attempts → 404. FK cascades scoped by user_id. All user-owned tables have user_id NOT NULL.

### 3.8.12 Observability

Structured logs with operation, user_id, entity_id, counts, duration_ms. Metrics: cascade operations total, duration, S3 delete failures, orphan cleanup, audit write failures, notification dedup hits. Alerts on failure thresholds.

---

## 3.9 Image Storage and Processing Pipeline

Status: APPROVED

### 3.9.1 Scope

Two image purposes: VISION_IMAGE (mandatory for visual goal, single image, replaceable only, 20 MB max, JPG/PNG/WebP/GIF/SVG, auto compression) and PROFILE_PICTURE (optional, upload or predefined avatar, removable).

### 3.9.2 S3 Bucket Layout

Single bucket per environment (organized-week-images-<env>). SSE-S3 encryption. Block Public Access all 4 flags. No versioning. No lifecycle. Same region as backend.

### 3.9.3 Object Key Structure

users/{userId}/vision/{imageId}.{ext} and users/{userId}/profile/{imageId}.{ext}. No original filename (prevents path injection and PII exposure).

### 3.9.4 Bucket Policy and IAM

Read/write/list/delete denied publicly. Backend IAM role: PutObject, GetObject, DeleteObject on users/\*; ListBucket with prefix condition. No administrative permissions.

### 3.9.5 Two-Step Upload Flow

1. POST upload-url: validates content type (allowlist), declared size (≤20 MB), ownership, rate limit; generates image_id, storage key, presigned PUT URL (5-minute expiry, content-type + size-range conditions); returns { image_id, storage_key, upload_url, expires_at, max_size_bytes }.
2. Browser uploads to S3 via presigned URL.
3. POST complete: validates upload-intent record, verifies S3 object exists, re-validates actual size + magic bytes, SVG sanitization if SVG, compression per format, transaction (INSERT images, UPDATE visual_goals/users, mark intent consumed, delete old image if replacement), post-commit S3 delete of old object.

### 3.9.6 Upload-Intent Record

upload_intents table (or cache with TTL): id (matches images.id), user_id, purpose, storage_key, content_type, declared_size_bytes, visual_goal_id (nullable), replace, created_at, expires_at, consumed_at. Cleanup after 24 hours.

### 3.9.7 Validation Rules

Content type allowlist: image/jpeg, image/png, image/webp, image/gif, image/svg+xml. Magic byte verification per format. SVG sanitization: remove <script>, event handlers, javascript:/data: URIs, external references, <foreignObject>, <iframe>/<embed>/<object>, external CSS. Preserve path/shape/gradient/text elements. Size: ≤20 MB declared and actual. Dimension extraction for raster; SVG viewBox if available.

### 3.9.8 Compression Pipeline (NFR-009)

- JPEG: quality 82, progressive, strip EXIF (preserve orientation + ICC)
- PNG: palette optimization, lossless
- WebP: quality 82, preserve alpha
- GIF: frame delay + palette optimization, preserve animation
- SVG: sanitize + minify

If compression makes larger → store original sanitized. Timeout: 20 seconds; if exceeded → 504 GATEWAY_TIMEOUT + delete S3 object.

### 3.9.9 Replacement Flow

Vision image: replace=true intent; new image_id; on completion, old image row deleted in same transaction, old S3 key captured for post-commit deletion. No separate removal endpoint (VISION-014).

Profile picture: new upload replaces; selecting avatar deletes uploaded image and clears profile_picture_image_id; DELETE /settings/profile/picture removes uploaded.

### 3.9.10 Serving and Access Control

No public access. Backend-issued presigned GET URLs (15-minute validity) via /vision/{id}/image-url and /settings/profile/picture-url. Ownership verified before issuance. No CloudFront caching in MVP.

### 3.9.11 Deletion and Cleanup

DB deletion synchronous within operation transaction. S3 deletion post-commit with 5-attempt retry. Daily orphan reconciliation: Direction A — DB rows without S3 objects (alert); Direction B — S3 objects without DB rows (delete after 24 hours). Upload-intent cleanup after 24 hours. Verification after account deletion.

### 3.9.12 Performance and Security

Step 1 <200 ms; Step 3 ≤20 s for 20 MB images. Compression in-process. Concurrency sized per 3.13. No total storage limits. Mitigations: magic bytes, SVG sanitization, safe serving headers, presigned URL expiry, rate limit, ownership checks, bucket private, signed URLs for cross-user protection.

### 3.9.13 Error Codes

UNSUPPORTED_IMAGE_FORMAT (422), IMAGE_TOO_LARGE (422), IMAGE_CONTENT_MISMATCH (422), IMAGE_ALREADY_EXISTS (409), UPLOAD_INTENT_EXPIRED (400), UPLOAD_INTENT_NOT_FOUND (400), UPLOAD_ALREADY_COMPLETED (409), IMAGE_PROCESSING_FAILED (422), STORAGE_UNAVAILABLE (503), PROCESSING_TIMEOUT (504).

---

## 3.10 Notification Architecture

Status: APPROVED

### 3.10.1 Notification Model

- In-app (Must Have): persisted in PostgreSQL, source of truth
- Push (conditional on GOAL-037): Web Push/VAPID
- Email (mandatory for security types): SES

### 3.10.2 Notification Categories

Goal: GOAL_DEADLINE_APPROACHING, GOAL_COMPLETED, GOAL_OVERDUE. Security: SECURITY_PASSWORD_CHANGED, SECURITY_NEW_DEVICE_LOGIN.

### 3.10.3 Data Model

notifications table: id, user_id, type, module, entity_id, title_key, body_key, params, deduplication_key (UNIQUE (user_id, deduplication_key)), channels_delivered, push_delivered_at, read_at, created_at. push_subscriptions table (conditional).

### 3.10.4 Deduplication Keys

DEADLINE:{goal_id}, COMPLETED:{goal_id}, OVERDUE:{goal_id}, SECURITY_PW:{event_id}, SECURITY_DEVICE:{session_id}. ON CONFLICT DO NOTHING semantics.

### 3.10.5 Templates and Localization

i18n keys in backend message bundles (en/es). Params interpolated. Date format DD/MM/YYYY. Push payloads rendered server-side. In-app notifications store keys + params; frontend renders.

### 3.10.6 In-App Lifecycle

Created inline (event-driven) or by scheduler (time-driven). Dedup via unique constraint. Read state toggled via /notifications/{id}/read and /notifications/read-all. Cursor pagination. Retained until account deletion or module reset.

### 3.10.7 Push Delivery (conditional on GOAL-037)

Subscription lifecycle: user enables push in Settings → browser permission → pushManager.subscribe with VAPID public key → POST /notifications/push/subscribe. VAPID keys per environment (private in Secrets Manager). Dispatch flow: evaluate channels → load active subscriptions → send via Web Push → update push_delivered_at + channels_delivered → on 404/410 mark subscription revoked; on 5xx/timeout retry up to 2 times (10s, 60s backoff).

### 3.10.8 Delivery Latency (NFR-030)

GOAL_COMPLETED: inline push dispatch post-commit; typically <5 seconds end-to-end. GOAL_DEADLINE_APPROACHING and GOAL_OVERDUE: scheduler hourly; from notification creation to delivery <5 seconds (satisfies 1-minute target). Monitored: push_delivery_latency_ms{type} p95/p99; alert if >30 seconds for GOAL_COMPLETED.

### 3.10.9 Preference Interaction Matrix

notifications_optional_enabled (GOAL only): false → no in-app, no push. push_notifications_enabled: false → no push. Security notifications: in-app + email always; push respects toggle. Preference changes don't retroactively delete notifications; disabling push revokes subscriptions.

### 3.10.10 Scheduler-Driven Notifications

Hourly jobs for deadline/overdue. Timezone-batched processing. Dedup keys guarantee idempotency. Goal deletion cleans up notifications.

### 3.10.11 Security Notification Delivery

In-app inline transactional. Email via SES in user's language. Push respects push_notifications_enabled. Audit logs record event independent of delivery.

### 3.10.12 Observability

Metrics: notifications_created_total{type}, push_dispatch_total{type,outcome}, push_delivery_latency_ms{type}, push_subscriptions_active, push_subscription_revoked_total{reason}, notification_dedup_hits_total. Alerts: latency p95 >30s for GOAL_COMPLETED; failure rate >5%; scheduler miss; revocation spike.

---

## 3.11 Localization and Time Zone Architecture

Status: APPROVED

### 3.11.1 Supported Locales

en (default fallback), es. users.language_preference stores 'en'/'es'/NULL. NULL → browser detection → English fallback (BR-AUTH-030).

### 3.11.2 Localization Architecture

- Frontend UI: next-intl, message bundles en.json/es.json, server-side locale loading per request, no hardcoded strings
- Backend errors: stable error codes + English message; frontend localizes display via errors namespace
- Auth emails: rendered server-side in user's language (resolution: users.language_preference → Accept-Language → en)
- Push notifications: rendered server-side at dispatch
- In-app notifications: keys + params stored; frontend renders with current user locale
- User-created content: never translated (VISION-043)

### 3.11.3 Message Bundle Structure

Frontend: namespaces per module (common, auth, goals, habits, tasks, vision, settings, notifications, errors). Backend: emails.auth, push, validation. {{param}} placeholders. Auto-escape interpolated values.

### 3.11.4 Date, Time, Number Formatting

Date: DD/MM/YYYY everywhere (BR-SETTINGS-006, BR-TASK-020, BR-VISION-034). Time: 24-hour (HH:mm). Date-time: HH:mm DD/MM/YYYY. Numbers: locale-dependent via Intl.NumberFormat. Percentages: integers for Goals/Vision, one decimal for Habits.

### 3.11.5 Time Zone Model

- Storage: TIMESTAMPTZ UTC for event timestamps; DATE for date-only fields; SMALLINT[] for weekdays
- User timezone: IANA string in users.timezone; auto-detected from browser; persisted on login/detection; fallback UTC
- "Today" computation: server-side from current UTC + users.timezone (honors DST via IANA database)
- Conversion rules: event timestamps converted UTC → user's zone for display; DATE fields display as-is; overdue/deadline evaluations use "today_local"

### 3.11.6 Detection and Persistence

Language: Accept-Language pre-registration → user preference post-login → cross-device via server storage. Timezone: detected on registration/verification and login; persisted if changed. Theme: users.theme_preference, cross-device.

### 3.11.7 Auth Email Localization (BR-AUTH-030)

Resolution chain: users.language_preference → Accept-Language from request → en. Applies to: verification, resend, password reset, security password changed, security new device login. Subject and content localized. No passwords or tokens in plain text (except single-use link).

### 3.11.8 User-Created Content

Never auto-translated (VISION-043). Escaped on output in emails and JSON.

### 3.11.9 Server vs Client Rendering

Frontend: Next.js App Router server-loads message bundle per request. Backend: renders email templates and push payloads; returns stable codes for frontend localization.

### 3.11.10 Edge Cases

DST handled by IANA database. Timezone change: historical DATE fields unchanged; historical TIMESTAMPTZ re-rendered; future evaluations use new zone. Unsupported browser language → English. Missing key → English fallback → key string (defensive) + warning logged. Preference null at registration → Accept-Language. Long sessions: "today" computed fresh per operation. Locale change mid-session: re-render UI, no data reload.

### 3.11.11 Observability

Metrics: i18n_missing_key_total, i18n_locale_switches_total, timezone_detection_updates_total. Logs: resolved locale for server-rendered content. Alerts: missing key spikes; locale resolution failures.

---

## 3.12 Non-Functional Implementation Design

Status: APPROVED

### 3.12.1 Decisions Summary

| ID                        | Decision              | Value                                         |
| ------------------------- | --------------------- | --------------------------------------------- |
| D-19                      | AWS WAF               | Not included in MVP                           |
| D-20                      | Rate limiting store   | PostgreSQL                                    |
| D-21                      | Async retry queue     | Amazon SQS                                    |
| D-22                      | Monitoring            | CloudWatch + Sentry                           |
| D-23                      | CI/CD                 | GitHub Actions                                |
| D-24                      | DNS                   | Amazon Route 53                               |
| D-25                      | Backend testing       | Jest + Supertest                              |
| D-26                      | E2E testing           | Playwright                                    |
| Library                   | Frontend i18n         | next-intl                                     |
| Library                   | Image processing      | sharp + DOMPurify (SVG)                       |
| Library                   | HTTP client           | Native fetch                                  |
| Account Deletion Security | Verification method A | Recent session reauthentication within 15 min |

### 3.12.2 NFR Implementation Matrix

All 30 NFRs mapped to concrete implementation, technology, and verification.

### 3.12.3 Performance and Scalability

Database: indexed queries, cursor pagination, denormalized progress/counters, connection pooling. Caching: browser caching for static frontend assets only (no Redis in MVP). Async processing: SQS for S3 post-commit deletion, email retries, push retries (D-21). Frontend: static export on S3/CloudFront, code splitting, Tailwind purge.

### 3.12.4 Availability and Reliability

Multi-AZ ECS Fargate. ALB health checks. Supabase managed availability. S3 durability. CloudWatch alarms. Daily backups. Graceful degradation (S3 unavailable → clear frontend fallback; SES unavailable → queue/retry; Turnstile unavailable → fail closed).

### 3.12.5 Compatibility and Accessibility

Browser targets: latest 2 versions of Chrome, Firefox, Safari, Edge. Playwright matrix. Responsive from 320 px (Tailwind breakpoints). Accessibility: semantic HTML, labels, focus states, contrast, ARIA, high-contrast theme tokens, root font-size scaling (NFR-021). Full keyboard/screen-reader not required (NFR-020), basic keyboard operability preserved.

### 3.12.6 Testing and CI/CD

Jest + Supertest (backend); Playwright (E2E). Coverage targets for critical modules. GitHub Actions pipeline: lint, tests, build Docker images, Prisma migrate, deploy to ECS + S3/CloudFront. Branch strategy: main → staging; tags v\* → production.

### 3.12.7 Storage and Localization

No user storage quota (NFR-026, NFR-027). 20 MB per image enforced. Localization per 3.11: next-intl, backend bundles, DD/MM/YYYY, locale-aware numbers. Timezone per 3.11.

### 3.12.8 Notification Implementation

Inline in-app creation; push post-commit via SQS retries; hourly scheduler for deadline/overdue; inline completion. Metrics + alarms. p95 latency <30s for GOAL_COMPLETED.

### 3.12.9 Account Deletion Security (Method A)

Session must have been authenticated within last 15 minutes. Older → 403 RECENT_AUTH_REQUIRED; frontend prompts reauth. No additional password confirmation inside deletion form. Satisfies BR-AUTH-029.

---

## 3.13 Infrastructure and Deployment Design

Status: APPROVED

### 3.13.1 AWS Account Structure

Separate accounts per environment (or separate VPC + buckets + databases + secrets + IAM). No production data in staging/dev.

### 3.13.2 Network Architecture

One VPC per environment. Two AZs minimum. Public subnets for ALB + NAT Gateway. Private subnets for ECS Fargate + DB via NAT. Internet Gateway for public. NAT for outbound. VPC endpoints for S3 (Gateway), Secrets Manager (Interface optional). Security groups: ALB (443 in) → ECS (3000 in) → DB (5432 in). Database via Supabase allowlist + TLS.

### 3.13.3 Compute — ECS Fargate

Fargate service (NestJS). CPU/memory per task sized for MVP (default 1 vCPU / 2 GB, adjust after load tests). Min 2 tasks across AZs; auto scaling on CPU/memory/request count. ALB HTTPS listener, /health check. ECR image pulled by tag/digest. CloudWatch Logs JSON. Secrets from AWS Secrets Manager. Migrations as one-off ECS task in deployment pipeline. Cron jobs in backend with PostgreSQL advisory lock for single-execution.

### 3.13.4 Frontend Hosting

Next.js static export (output: 'export'). S3 bucket private, CloudFront with OAI/OAC. HTTPS with ACM. SPA fallback to index.html. Static assets long cache; HTML short/no cache. Build-time env: NEXT_PUBLIC_API_BASE_URL, VAPID public key.

### 3.13.5 Database — Supabase

PostgreSQL (D-04 host only). Encryption at rest. Daily backups. RPO 24h, RTO 8h. Optional daily export to separate S3 bucket. Connection via Supabase pooler or Prisma pool. Migrations via pipeline. Monitoring: Supabase metrics + CloudWatch.

### 3.13.6 Object Storage — S3

Bucket per environment. SSE-S3. Public access blocked. Backend IAM role + presigned URLs. No automatic expiry. Access logging optional. Same region as ECS/CloudFront.

### 3.13.7 Email — SES

Domain verification per environment. Staging/dev in sandbox. Production SES access. Bounce/complaint via SNS/CloudWatch. Server-side template rendering.

### 3.13.8 CAPTCHA — Turnstile

Separate site key + secret per environment. Secret in Secrets Manager. Fail-closed behavior.

### 3.13.9 Push — Web Push/VAPID

VAPID keys per environment (private in Secrets Manager, public in frontend build). Conditional on GOAL-037 delivery. If deferred: not provisioned.

### 3.13.10 Secrets Management

AWS Secrets Manager for DB, SES, Turnstile, VAPID, Google OAuth. Sentry DSN via env. GitHub Actions OIDC role per environment (no long-lived AWS keys). Secrets never logged or in artifacts.

### 3.13.11 DNS and TLS

Amazon Route 53. ACM certs. Domains: app.<env>.organized-week... (frontend), api.<env>.organized-week... (API). HSTS at CloudFront and ALB. HTTP → HTTPS redirect.

### 3.13.12 Monitoring, Logging, Alerting

CloudWatch Logs (ECS, ALB, SQS), CloudWatch metrics + alarms → SNS topic → email/ops. Sentry for frontend/backend exceptions. Alerts: ALB 5xx, ECS task health, DLQ depth, S3 delete failures, audit write failures, notification latency p95. Audit logs in PostgreSQL, operational access via DB tooling.

### 3.13.13 CI/CD Pipeline (D-23)

GitHub Actions. PR: lint, type check, unit tests, integration tests, build. Merge to main → staging: build Docker images → ECR, Prisma migrate staging, ECS update, S3 sync + CloudFront invalidation, Playwright E2E, smoke tests. Release tag → production (manual approval): same, Prisma migrate production (with backup check), ECS update, S3 sync. Rollback: ECS previous task definition; S3 previous build; DB forward migration or restore.

### 3.13.14 Backups and DR

Supabase daily automated backups. Backup storage separate. RPO ≤24h, RTO ≤8h. Restore runbook. S3 durability (no separate backup in MVP). Restore drill in Phase 06.

### 3.13.15 Environment Configuration Matrix

Detailed per-environment config: API URL, frontend URL, DB, S3, SES, Turnstile, VAPID, Google OAuth, Sentry, CloudWatch, WAF. No WAF (D-19).

---

## 3.14 Technical Definition Items Resolution Matrix

Status: APPROVED

Total TDIs: 80

All resolved in Phase 03: yes

Every TDI from Phase 02 is mapped to its resolution section:

- AUTH (15 TDIs): all resolved in 3.5 and 3.6
- GOAL (8 TDIs): all resolved in 3.7, 3.8, 3.10, 3.11
- HABIT (8 TDIs): all resolved in 3.7 and 3.11
- TASK (7 TDIs): all resolved in 3.7 and 3.11
- VISION (10 TDIs): all resolved in 3.8, 3.9, 3.11
- SETTINGS (6 TDIs): all resolved in 3.7, 3.11, 3.12
- NFR (16 TDIs): all resolved in 3.6, 3.12, 3.13
- BR Open Items (5 TDIs): all resolved in 3.7
- MVP Prioritization (5 TDIs): all resolved in 3.5, 3.10, 3.7

Conditional items (GOAL-037 push, VISION-019 autoplay, HABIT-024 archiving, AUTH-016/017 linking): design documented, implementation deferred per MVP prioritization (OW-DOC-02 §17).

---

## 3.15 Phase 03 Closure

Status: APPROVED (2026-12-17)

### 3.15.1 Phase 03 Approval Register

All 15 sections approved (3.1 through 3.15).

### 3.15.2 Final Decision Register — D-01 to D-26

| ID   | Decision               | Value                                    | Section |
| ---- | ---------------------- | ---------------------------------------- | ------- |
| D-01 | Habit progress formula | Weighted, partial = 0.5                  | 3.7     |
| D-02 | Habit completion       | Window elapsed + all scheduled days full | 3.7     |
| D-03 | Habit subtasks         | Informational only                       | 3.7     |
| D-04 | Supabase scope         | Database host only                       | 3.1     |
| D-05 | Image storage          | AWS S3                                   | 3.2     |
| D-06 | Email provider         | Amazon SES                               | 3.2     |
| D-07 | CAPTCHA                | Cloudflare Turnstile                     | 3.2     |
| D-08 | Push                   | Web Push/VAPID (conditional)             | 3.2     |
| D-09 | AWS hosting            | ECS Fargate + CloudFront/S3              | 3.2     |
| D-10 | Backend framework      | NestJS                                   | 3.1     |
| D-11 | ORM                    | Prisma                                   | 3.2     |
| D-12 | API style              | REST /api/v1                             | 3.1     |
| D-13 | Session token          | Opaque tokens in PostgreSQL              | 3.1     |
| D-14 | Password hashing       | Argon2id                                 | 3.5     |
| D-15 | Hierarchical subtasks  | Adjacency list (parent_subtask_id)       | 3.3     |
| D-16 | Pagination             | Cursor-based                             | 3.4     |
| D-17 | Audit log storage      | PostgreSQL + structured logs             | 3.3     |
| D-18 | Migration tooling      | Prisma Migrate                           | 3.3     |
| D-19 | AWS WAF                | Not included                             | 3.12    |
| D-20 | Rate limit store       | PostgreSQL                               | 3.12    |
| D-21 | Async queue            | Amazon SQS                               | 3.12    |
| D-22 | Monitoring             | CloudWatch + Sentry                      | 3.12    |
| D-23 | CI/CD                  | GitHub Actions                           | 3.12    |
| D-24 | DNS                    | Route 53                                 | 3.12    |
| D-25 | Backend testing        | Jest + Supertest                         | 3.12    |
| D-26 | E2E testing            | Playwright                               | 3.12    |

Additional resolved items:

- Account deletion verification method: A (recent session reauthentication within 15 min)
- Frontend i18n library: next-intl
- Image processing: sharp + DOMPurify (SVG)
- HTTP client: native fetch
- Device limit flow: two-step with login_attempt_token + disconnect_session_id

### 3.15.3 Phase 03 Deliverables

- Architecture model (modular monolith, layered, module boundaries)
- Technology stack integration strategy
- Relational data model (17 tables, indexes, cascades, multi-tenancy)
- REST API catalogue (58 endpoints) and contracts
- Authentication, session, device, authorization design
- Security design (OWASP mapping, encryption, audit, secrets)
- Module business logic for all 6 modules
- Cross-module cascades and synchronization design
- Image storage and processing pipeline
- Notification architecture (in-app, push, email)
- Localization and time-zone architecture
- NFR implementation design
- Infrastructure and deployment design
- TDI resolution matrix (80/80)
- Decision register (D-01 to D-26 + additional selections)

### 3.15.4 Transition to Phase 04

Entry condition: Phase 03 closed (satisfied).

Development scope: MVP Must Have requirements per OW-DOC-02 §17.

Conditional features: AUTH-003/008, GOAL-037 (Should Have); VISION-019, HABIT-024 (Could Have) — design documented, implementation deferred per MVP prioritization.

Deferred features: AUTH-016, AUTH-017 (post-MVP, structural support reserved).

Verification: Phase 05 will verify all Must Have acceptance criteria and NFRs using strategies in 3.12.

---

**END OF OW-DOC-03 — PHASE 03 — SYSTEM DESIGN**

**Document Status: APPROVED**  
**Version: 1.0**  
**Date: 2026-12-17**
