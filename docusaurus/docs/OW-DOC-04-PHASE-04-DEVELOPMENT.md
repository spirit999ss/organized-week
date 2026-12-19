---
id: OW-DOC-04
title: "OW-DOC-04: Phase 04 — Development"
sidebar_label: "04 · Development"
sidebar_position: 4
---

# ORGANIZED WEEK — OW-DOC-04: PHASE 04 — DEVELOPMENT

## Document Control

| Field | Value |
|---|---|
| Document ID | OW-DOC-04 |
| Version | 1.0 |
| Status | APPROVED |
| Date | 2026-12-17 |
| Last Update | 2026-12-17 — M1c through M8 approved; OW-DOC-04 closed. |
| Language | English |
| Project | Organized Week |
| Scope | Phase 04 — Development |
| Source (legacy) | Legacy OW-DOC-02 v1.2 (System Design and Development) — Part II, Sections 4.0–4.13 |
| Related Documents | Phase 01 — Planning (OW-DOC-01), Phase 02 — Requirements Analysis (OW-DOC-02), Phase 03 — System Design (OW-DOC-03), Phase 05 — Testing (OW-DOC-05), Phase 06 — Deployment (OW-DOC-06), Phase 07 — Maintenance (OW-DOC-07); Master Index (OW-INDEX) |

## Document Series Overview

| Document | ID | Phase Covered | File |
|---|---|---|---|
| Phase 01 — Planning | OW-DOC-01 | Phase 01 | OW-DOC-01-PHASE-01-PLANNING.md |
| Phase 02 — Requirements Analysis | OW-DOC-02 | Phase 02 | OW-DOC-02-PHASE-02-REQUIREMENTS.md |
| Phase 03 — System Design | OW-DOC-03 | Phase 03 | OW-DOC-03-PHASE-03-DESIGN.md |
| Phase 04 — Development | OW-DOC-04 | Phase 04 | OW-DOC-04-PHASE-04-DEVELOPMENT.md |
| Phase 05 — Testing | OW-DOC-05 | Phase 05 | OW-DOC-05-PHASE-05-TESTING.md |
| Phase 06 — Deployment | OW-DOC-06 | Phase 06 | OW-DOC-06-PHASE-06-DEPLOYMENT.md |
| Phase 07 — Maintenance | OW-DOC-07 | Phase 07 | OW-DOC-07-PHASE-07-MAINTENANCE.md |
| Master Index | OW-INDEX | All phases | OW-INDEX.md |

> Master index: [OW-INDEX.md](OW-INDEX.md) · Previous: [OW-DOC-03](OW-DOC-03-PHASE-03-DESIGN.md) · Next: [OW-DOC-05](OW-DOC-05-PHASE-05-TESTING.md)

---

## 4.0 Phase 04 Kickoff

Status: APPROVED (2026-12-17)

Entry Condition: Phase 03 closed.

Exit Condition (MVP): All Must Have requirements implemented, tested, and accepted against acceptance criteria (per OW-DOC-02 §17.8).

### 4.0.1 Repository Layout

Monorepo with two applications:

```text
organized-week/
├── .editorconfig
├── .gitignore
├── README.md
├── docker-compose.yml
├── .github/workflows/ci.yml
├── backend/          (NestJS application)
└── frontend/         (Next.js application)
```

### 4.0.2 Build Order (Module by Module)

| Milestone | Module | Status |
|---|---|---|
| M0 | Base skeleton | APPROVED |
| M1a | AUTH core | APPROVED |
| M1b | AUTH extended | APPROVED |
| M1c | AUTH completion | APPROVED |
| M2 | SETTINGS | APPROVED |
| M3 | GOAL | APPROVED |
| M4 | VISION | APPROVED |
| M5 | HABIT | APPROVED |
| M6 | TASK | APPROVED |
| M7 | Notifications | APPROVED |
| M8 | Cross-cutting closure | APPROVED |

### 4.0.3 Coding Standards

TypeScript strict mode. English identifiers/comments/code/commits. NestJS modular structure per OW-DOC-03 §3.1. Next.js App Router. ESLint + Prettier enforced in CI. Conventional Commits. main protected; main → staging; v* tags → production. Config via env or ConfigService. Secrets never in code.

### 4.0.4 Definition of Done (per module milestone)

Must Have FRs implemented; Must Have BRs enforced; Must Have ACs pass in tests; Jest + Supertest backend tests; Playwright E2E for primary flow; error codes per OW-DOC-03 §3.4; audit logging; localization keys en+es; data isolation enforced; CI green; section cross-reference updated.

---

## 4.1 M0 — Base Project Skeleton

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

### 4.1.1 Deliverables

- Monorepo initialized with backend/ and frontend/
- Backend NestJS application with Prisma, ConfigModule, ThrottlerModule, health endpoint
- Frontend Next.js application with Tailwind CSS, next-intl, landing page, message bundles
- Local docker-compose.yml for PostgreSQL
- GitHub Actions CI running lint, build, tests
- .env.example files for both applications
- Dockerfiles for both applications
- README with local setup

### 4.1.2 Acceptance (Satisfied)

1. docker compose up -d postgres starts PostgreSQL and is reachable.
2. Backend: install, prisma generate/migrate, start:dev boots without errors.
3. GET /api/v1/health returns { status: "ok", db: "ok", timestamp }.
4. Frontend: install, dev renders landing page at 3001 with localized content.
5. CI pipeline green on push to feature branch and PR to main.
6. pnpm lint and pnpm build pass in both applications.

### 4.1.3 Key Files Delivered

Complete file listing per backend/frontend structure. Full source code is maintained in the development repository; the document records structure and decisions.

Backend: package.json (NestJS 10, Prisma 5, Argon2, class-validator, Throttler), tsconfig.json (strict, path aliases), jest.config.js, prisma/schema.prisma (initial schema with users, sessions, email_verification_tokens, password_reset_tokens), src/main.ts (global prefix api/v1, cookie-parser, CORS, ValidationPipe), src/app.module.ts (ConfigModule, ThrottlerModule, PrismaModule, HealthModule), src/shared/config/configuration.ts, src/shared/prisma/prisma.service.ts, src/shared/health/health.controller.ts.

Frontend: package.json (Next.js 14, next-intl, Tailwind 3), next.config.js (static export), tailwind.config.ts (from 320 px), src/app/layout.tsx (locale + messages provider), src/app/page.tsx, src/lib/api.ts (fetch with credentials), messages/en.json, messages/es.json.

Root: docker-compose.yml (PostgreSQL 16 Alpine), .github/workflows/ci.yml (backend + frontend jobs), README.md, .gitignore, .editorconfig.

---

## 4.2 M1a — AUTH Module Core

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

Scope: Authentication infrastructure and core flows.

### 4.2.1 Scope Summary

Deliverables:

- Prisma schema: AuditLog model added.
- Dependencies: cookie-parser (cookie parsing in Express).
- Environment configuration: auth variables (COOKIE_NAME, SESSION_REMEMBER_ME_DAYS, SESSION_DEFAULT_HOURS, SESSION_INACTIVITY_DAYS, MAX_ACTIVE_DEVICES, EMAIL_VERIFICATION_MINUTES, PASSWORD_RESET_MINUTES, MAX_LOGIN_ATTEMPTS, LOGIN_RESTRICTION_MINUTES).
- Shared services:

  - PasswordService — Argon2id hash and verify; password policy validation (min 8 chars, ≥1 uppercase, ≥1 lowercase, ≥1 digit; NFC-normalized).
  - TokenService — 32-byte CSPRNG token generation; SHA-256 hashing.
  - SessionService — create session, validate session token, revoke single session, revoke all sessions for user, count active sessions, throttle last_activity_at updates.
  - AuthGuard — extracts token from __Host-ow_session cookie or Authorization: Bearer; validates session; attaches user and session to request.
  - CurrentUser / CurrentSession decorators.
  - AuthSharedModule (marked @Global()).

- AuditService — writes audit_logs rows; audit write failures are logged but do not break user-facing operations.
- EmailService (stub) — logs emails to console in development; throws in production until SES wiring in M1c.
- MessageResolver — i18n lookup with English fallback; bundles for en and es.
- Auth module: DTOs (Register, Login, VerifyEmail, ResendVerification), AuthService, AuthController, AuthModule.
- Endpoints: POST /auth/register, POST /auth/verify-email, POST /auth/resend-verification, POST /auth/login, POST /auth/logout, GET /auth/me.
- Tests: 14 unit tests in auth.service.spec.ts covering registration, verification, login, logout, and error paths (duplicate email, password mismatch, weak password, invalid/expired/used verification token, wrong password, unknown email, unverified account, device limit).

### 4.2.2 Flows Implemented

- Register: validate input → password hash (Argon2id) → create UNVERIFIED user → generate verification token (SHA-256 hashed in DB) → send verification email → audit REGISTER. Response: 201 with user summary (no session token).
- Verify Email: token lookup by SHA-256 hash → check unused and not expired → transaction (mark token used, mark account ACTIVE, set email_verified_at, invalidate other tokens) → audit EMAIL_VERIFIED.
- Resend Verification: generic response (no account enumeration); only sends if account exists in UNVERIFIED status and is <24h old.
- Login: credential verification with timing equalization (dummy hash when user doesn't exist) → failure counter → 10-attempt restriction with 15-minute duration → status check (UNVERIFIED → 403 EMAIL_NOT_VERIFIED, DELETED → 401 AUTH_INVALID, ACTIVE → proceed) → device count check → session creation → cookie set with Max-Age per Remember Me → audit LOGIN_SUCCESS. Device-limit rejection at this milestone: returns 403 DEVICE_LIMIT_REACHED (two-step flow added in M1b).
- Logout: revoke current session → audit LOGOUT.
- Me: return authenticated user summary and session metadata.

### 4.2.3 Notes

Deferred to M1b: Password recovery/reset/change; session list + disconnect; two-step device limit flow; CAPTCHA integration + risk triggers; security notifications (require notifications table from OW-DOC-03 §3.3); LoginAttempt model.

Deferred to M1c: Account deletion; scheduled jobs (unverified expiration, session cleanup); frontend auth pages; Google authentication (conditional on AUTH-003 delivery); SES real email wiring; E2E tests.

Login returns raw_token in the response body for testing convenience (M1a default decision). Removal to cookie-only delivery is planned for M1c when the frontend auth pages consume the cookie-based session.

---

## 4.3 M1b — AUTH Extended

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

Scope: Password recovery/reset/change, session list + disconnect, two-step device limit flow, CAPTCHA (Cloudflare Turnstile), notifications table + security notification generation.

### 4.3.1 Scope Summary

Deliverables:

- Prisma schema: Notification and LoginAttempt models; User relations (notifications, loginAttempts).
- Environment configuration: TURNSTILE_SECRET_KEY env var; captcha.secretKey config block.
- CaptchaService / RiskService / CaptchaModule (global): Turnstile server-side verification (fail-closed, 3-second timeout); risk detection (≥5 failed logins from the same IP within 15 minutes, or missing/short user agent); CAPTCHA disabled when secret is empty in development.
- NotificationsService / NotificationsModule (global): in-app notification creation with deduplication key support; cursor-paginated listing per user; mark-read and mark-all-read operations.
- SessionService additions: listActiveForUser, revokeById. (Methods create, validate, revoke, revokeAllForUser, countActiveForUser already existed from M1a.)
- Auth DTOs: ForgotPasswordDto, ResetPasswordDto, ChangePasswordDto, DeviceSelectionDto. LoginDto and RegisterDto extended with optional captcha_token.
- AuthService methods: forgotPassword, resetPassword, changePassword, selectDeviceForLogin, listSessions, disconnectSession. login updated to return a union (session | device_limit_reached) and to enforce CAPTCHA when required. finalizeLogin emits SECURITY_NEW_DEVICE_LOGIN notification on first login from an unknown device fingerprint. changePassword and resetPassword emit SECURITY_PASSWORD_CHANGED notification.
- AuthController endpoints: POST /auth/forgot-password, POST /auth/reset-password, POST /auth/change-password, POST /auth/login/device-selection, GET /auth/sessions, DELETE /auth/sessions/:sessionId. Login response handling updated for device-limit response shape.
- NotificationsController: GET /notifications (list with cursor pagination + unread/module filters), PATCH /notifications/:notificationId/read, PATCH /notifications/read-all.
- i18n messages (en/es): reset_password email template; security_password_changed and security_new_device email + in-app notification templates.
- Tests: 14 new unit tests (forgotPassword 3, resetPassword 4, changePassword 3, listSessions 1, disconnectSession 2) plus updates to existing login tests for the new union return type. Total for AUTH: ~28 tests.

### 4.3.2 Flows Implemented

- Password recovery: POST /auth/forgot-password → generic response (no account enumeration); Google-only accounts silently ignored; 15-minute reset token; email rendered in user's language (English fallback).
- Password reset: POST /auth/reset-password → token validation (unused + 15-minute expiry) → password policy enforcement → hash update → all active sessions revoked → PASSWORD_RESET_COMPLETED audit → SECURITY_PASSWORD_CHANGED notification (in-app + email).
- Password change: POST /auth/change-password → current password verification → new password differs from current → policy enforcement → hash update → all sessions revoked including Remember Me → PASSWORD_CHANGE audit → SECURITY_PASSWORD_CHANGED notification → session cookie cleared.
- Session list: GET /auth/sessions → active sessions with masked IP, device metadata, is_current flag.
- Device disconnect: DELETE /auth/sessions/:sessionId → ownership-verified revocation with DEVICE_DISCONNECT reason → audit.
- Two-step device limit flow: 4th login → backend creates login_attempt_token (5-minute TTL) and returns 428 DEVICE_LIMIT_REACHED with the 3 active sessions → client calls POST /auth/login/device-selection with login_attempt_token + disconnect_session_id → backend revokes selected session, marks token consumed, creates new session → response includes user, session_id, raw_token.
- CAPTCHA integration: enforced in register and login. If risk requires CAPTCHA and no token provided → 400 CAPTCHA_REQUIRED. If token provided → server-side Turnstile verification; failure → 400 CAPTCHA_FAILED.
- Security notifications: created inline in the same transaction as the triggering event (password change/reset) or immediately after session creation (unknown device login). Deduplication via SECURITY_PW:{event_id} and SECURITY_DEVICE:{session_id}.
- Notification listing: cursor-paginated, filterable by unread and module; mark-read is idempotent (only marks rows where read_at IS NULL).

### 4.3.3 Notes

- SES email wiring deferred to M1c. In M1b, the EmailService stub from M1a is still used (logs to console in dev, throws in production). When M1c wires SES, the existing email.send(...) calls will deliver real emails with no further code change.
- Login returns raw_token in the response body (per M1a default decision). Removed in M1c when the frontend auth pages consume the cookie-only session.
- Scheduled jobs deferred to M1c: unverified account expiration, session inactivity cleanup.
- Account deletion deferred to M1c (requires method A — recent session reauthentication within 15 minutes — which depends on the frontend reauth prompt).
- Push notification subscription endpoints deferred to M7 (conditional on GOAL-037 delivery).
- Google authentication (AUTH-003, AUTH-008) deferred to M1c (Should Have per MVP prioritization — delivered if schedule permits).
- Test count update: M1a had 14 unit tests (the M1a description in 4.2.1 has been corrected to 14). M1a + M1b combined: ~28 unit tests.

---

## 4.4 M1c — AUTH Completion

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

Scope: Account deletion with method A, scheduled jobs, SES wiring, frontend auth pages, Google authentication (conditional), E2E tests.

### 4.4.1 Deliverables

Account deletion (POST /auth/account/delete + /settings/account/delete proxy): exact DELETE word confirmation, method A verification (recent session reauthentication within 15 minutes; older sessions receive 403 RECENT_AUTH_REQUIRED), transactional cascade deletion of all user-owned rows (except audit_logs), post-commit S3 object cleanup, session cookie clear, ACCOUNT_DELETE_INITIATED + ACCOUNT_DELETE_COMPLETED audit entries, post-deletion verification of data removal.

Scheduled jobs: unverified account expiration (hourly) with race condition protection; session inactivity cleanup (hourly).

SES integration: real email delivery replacing the EmailService stub from M1a; domain verification per environment; localized template rendering; bounce/complaint handling via SES notifications.

Frontend auth pages (Next.js App Router): registration, login, email verification, resend verification, password recovery, password reset, change password, active devices management, account deletion confirmation flow (with reauth prompt for method A), Google sign-in button (conditional).

Google authentication (conditional on AUTH-003 delivery per MVP prioritization — Should Have): POST /auth/google endpoint, ID token verification, account lookup/case handling per OW-DOC-03 §3.5.6, GOOGLE_SIGN_IN audit, blocked behavior for EMAIL-only accounts.

Removal of raw_token in login response body — cookie-only delivery now that frontend auth pages consume cookie-based sessions.

E2E tests (Playwright): register → verify → login → logout flow; password recovery flow; password change flow; device disconnect flow; account deletion with reauth prompt; Google sign-in flow (if delivered).

Unit tests: account deletion service logic (DELETE validation, reauth check, cascade, verification), Google ID token verification, scheduled job logic (unverified expiration, session cleanup).

### 4.4.2 Flows Implemented

Account deletion: auth → confirm DELETE word → check recent authentication (session last_activity_at within 15 minutes since login/auth event) → if stale, return 403 RECENT_AUTH_REQUIRED and prompt reauth → transactional cascade → post-commit S3 cleanup → cookie cleared → audit.

Reauthentication for stale sessions: frontend prompts the user to re-enter their password (or re-verify via Google if Google-authenticated); successful reauth refreshes the session's authenticated-at timestamp; user retries the deletion.

Unverified account expiration job: hourly; finds status = 'UNVERIFIED' AND created_at < now() - interval '24 hours'; re-checks status within transaction; cascade deletes.

Session cleanup job: hourly; revokes sessions where expires_at <= now() (reason SESSION_EXPIRED) or last_activity_at <= now() - interval '7 days' (reason INACTIVITY).

SES wiring: replaces the stub EmailService.send with real SES delivery; templates rendered server-side in user's language; failures logged and retried via SQS per OW-DOC-03 §3.13.

Frontend auth pages: server-rendered with next-intl localization; form validation client-side + server-side; error codes mapped to localized messages; session cookie set on successful login; automatic redirect to app on protected pages when unauthenticated.

Google sign-in: frontend renders Google button when configured; backend verifies ID token against Google's public keys; handles account-creation, existing-account, and blocked-EMAIL-only cases per OW-DOC-03 §3.5.6.

### 4.4.3 Notes

Post-MVP account linking remains deferred (AUTH-016, AUTH-017) — Google-only-to-email or email-to-Google linking is not in M1c.

Method A reauth UX: the frontend must clearly indicate why reauth is required (security verification for account deletion) and provide an inline reauth prompt without requiring full logout.

S3 cleanup idempotency: retries via SQS queue per OW-DOC-03 §3.8.9; orphan image cleanup (M4) provides a safety net.

Account deletion is irreversible — no soft-delete or recovery window; user confirmation at multiple steps (password reauth + typed DELETE).

Google auth conditional: if schedule permits; otherwise M1c delivers without Google and GOOGLE_ACCOUNT_LINKING_UNAVAILABLE path is documented but untested.

SES sandbox vs production: staging uses SES sandbox (verified recipients only); production domain verified and production access requested.

E2E test coverage: primary auth flows must pass in CI before M1c approval.

---

## 4.5 M2 — SETTINGS Module

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

Scope: Profile management, language/region preferences, notification preferences, appearance, account information, selective data reset, account deletion entry, devices proxy.

### 4.5.1 Deliverables

GET /settings aggregate endpoint: profile (first name, last name, profile picture URL / avatar), preferences (language, theme, notification toggles, timezone), account information (email, status, email verified).

Profile picture pipeline: POST /settings/profile/picture/upload-url + POST /settings/profile/picture/complete (two-step S3 flow); DELETE /settings/profile/picture (removes uploaded image); POST /settings/profile/avatar (select predefined avatar).

PATCH /settings/preferences: updates language_preference, theme_preference, notifications_optional_enabled, push_notifications_enabled, timezone. Auto-saved (no explicit save button).

Selective data reset (POST /settings/data-reset): validates confirm === 'RESET'; accepts module list GOALS, HABITS, TASKS, VISION; transactional cascade per OW-DOC-03 §3.8.4; preserves account/profile/credentials/preferences; audit DATA_RESET_INITIATED + DATA_RESET_COMPLETED.

Account deletion entry: POST /settings/account/delete proxies to AUTH account deletion flow.

Devices proxy: GET /settings/devices proxies to GET /auth/sessions.

Frontend Settings UI: six sections per OW-DOC-02 §10.6.4 (Profile, Language and Region, Notifications, Appearance, Account, Data Management); auto-save for preferences; explicit confirmation dialog for data reset (with RESET typed word); explicit confirmation for account deletion entry; profile picture upload/remove UI; predefined avatar selector.

i18n messages: all settings labels, section headers, reset confirmation copy, account deletion warnings in en and es.

Tests: unit tests for data reset cascade logic (per module), preference update validation, profile picture flow; E2E tests for changing language (verify UI re-renders), changing theme, data reset flow, account deletion entry.

### 4.5.2 Flows Implemented

Profile view: GET /settings returns first name, last name (immutable), profile picture (uploaded image or avatar), email, language, theme, notification toggles, timezone.

Profile picture upload: two-step S3 flow — POST upload-url issues presigned URL, browser uploads, POST complete links images row to users.profile_picture_image_id, clears profile_picture_avatar_key.

Predefined avatar selection: POST /settings/profile/avatar sets profile_picture_avatar_key and clears any uploaded image (deletes images row and S3 object per OW-DOC-03 §3.9.9).

Profile picture removal: DELETE /settings/profile/picture deletes images row and S3 object; profile_picture_image_id cleared.

Preference update: PATCH /settings/preferences — auto-saved; frontend immediately applies language, theme, notification toggles, timezone without reload.

Data reset: user selects module(s) → confirms by typing RESET exactly → backend transactionally deletes selected module's data with cascade → preserves account/profile/preferences → audit.

Account deletion entry: UI navigates to dedicated deletion confirmation flow (which calls /auth/account/delete with method A verification).

Devices view: read-only list from GET /auth/sessions; disconnect actions use DELETE /auth/sessions/:sessionId.

### 4.5.3 Notes

No PATCH for first/last name or email — immutable per BR-SETTINGS-001 and BR-AUTH-024.

No data export — BR-SETTINGS-015; no endpoint, no UI.

No preference reset — BR-SETTINGS-014; preferences preserved across module data resets.

Vision reset asymmetry: resetting VISION deletes visual_goals and their images but preserves linked goals (BR-SETTINGS-020). Resetting GOALS cascades to VISION (visual goals and images) per BR-VISION-029.

Theme and language persistence: changes propagate across authenticated devices on next load (server-side preference storage).

Notifications toggles scope: notifications_optional_enabled affects GOAL notifications only; security notifications bypass (BR-SETTINGS-009). push_notifications_enabled controls push for all types (per OW-DOC-03 §3.10.9).

Timezone auto-detection: frontend detects on login and calls PATCH /settings/preferences if changed; not user-editable in UI (auto-detected per BR-SETTINGS-005).

High contrast + font-size scaling (NFR-021): provided as CSS theme tokens + root font-size control in Appearance section.

---

## 4.6 M3 — GOAL Module

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

Scope: Goals creation, hierarchical subtasks, progress calculation, status management, notifications, cascade deletion, statistics, sorting/filtering.

### 4.6.1 Deliverables

Goal endpoints (/goals): GET /goals (list with cursor pagination, filters priority/status, sort deadline ASC); POST /goals (create with optional subtasks tree); GET /goals/:goalId (detail with subtask tree); DELETE /goals/:goalId (permanent deletion with cascade); POST /goals/:goalId/subtasks (add subtask top-level or nested); PATCH /goals/:goalId/subtasks/:subtaskId/completion (toggle terminal subtask completion); GET /goals/statistics (total, completed, in progress, overall %); GET /goals/completed (completed goals section).

Progress calculation per OW-DOC-03 §3.7.2: progress_percentage = (terminal_subtask_completed / terminal_subtask_total) × 100, denormalized on goals row, recalculated transactionally on any terminal subtask change.

Status derivation (GOAL-022, GOAL-023): NOT_STARTED (0% or no terminal subtasks), IN_PROGRESS (>0% and <100%), COMPLETED (100% with at least one terminal subtask).

Parent subtask propagation: is_completed recomputed on ancestor chain whenever a terminal subtask changes; ancestor completes only when all descendants complete (GOAL-012, GOAL-013).

Goal deletion cascade per OW-DOC-03 §3.7.2 and OW-DOC-03 §3.8.2: SELECT FOR UPDATE, S3 keys collected for linked vision images, transactional delete of goal + subtasks + linked visual goals + images + GOAL notifications, GOAL_DELETE audit, post-commit S3 cleanup with retry.

GOAL notifications:

- GOAL_COMPLETED: inline in the same transaction that causes the transition; dedup key COMPLETED:{goal_id}.
- GOAL_DEADLINE_APPROACHING: hourly scheduled job; deadline = tomorrow in user's timezone; dedup key DEADLINE:{goal_id}.
- GOAL_OVERDUE: hourly scheduled job; deadline < today in user's timezone and status ≠ COMPLETED; dedup key OVERDUE:{goal_id}.

Frontend GOAL pages: list view (sorted by deadline, filtered by priority/status), create goal with subtask tree builder, goal detail with hierarchical subtask tree and completion checkboxes, statistics view, completed goals section, delete confirmation dialog.

i18n messages: goal labels, priority labels, status labels, validation errors, notification templates (title + body), in en and es.

Tests: unit tests for progress formula, status derivation, parent subtask propagation, goal deletion cascade, notification dedup; integration tests for all 8 endpoints; E2E test for create goal → add subtasks → complete subtask → status update → delete goal.

### 4.6.2 Flows Implemented

Create goal: validate dates (deadline >= start_date), create goal in NOT_STARTED status, insert subtasks in depth-first order (parent is_terminal = false when children exist), compute progress and status.

Mark terminal subtask completed/incomplete: SELECT FOR UPDATE on subtask + goal, walk ancestor chain, recompute parent is_completed, recompute goal counters + status, if transition to COMPLETED insert GOAL_COMPLETED notification (inline), commit.

Delete goal: SELECT FOR UPDATE, collect S3 keys of linked vision images, transactional delete with cascade to subtasks + visual goals + images + GOAL notifications, audit GOAL_DELETE, post-commit S3 cleanup with 5-attempt retry.

Goal statistics: total, completed, in-progress, overall percentage (AVG(progress_percentage) across all goals including completed at 100%).

Sorting/filtering: list endpoint supports ORDER BY deadline ASC, id ASC and filters priority, status.

Completed goals section: GET /goals/completed returns WHERE status = 'COMPLETED' ORDER BY deadline DESC, id DESC.

### 4.6.3 Notes

No goal/subtask editing — GOAL-030, GOAL-031, GOAL-014. No PATCH /goals/:id, no subtask rename or restructure endpoints. Users can only create, complete/incomplete, and delete.

Hierarchical subtasks via adjacency list (D-15) with parent_subtask_id.

Goal categories not included (GOAL-004).

No priority levels for subtasks — only goals have priority.

Cascade deletion is permanent — no recovery; users are warned in UI before confirmation.

Notification scheduler timezone batching: hourly job groups users by users.timezone to evaluate "tomorrow" and "today" correctly per user.

Empty goals: stay NOT_STARTED with 0% progress indefinitely; no auto-complete.

---

## 4.7 M4 — VISION Module

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

Scope: Visual goals with mandatory Goal link, image upload pipeline with S3 + compression + SVG sanitization, carousel and grid views, read-time progress synchronization, cascade from Goal, statistics.

### 4.7.1 Deliverables

Vision endpoints (/vision): GET /vision (list ordered by Goal progress status: NOT_STARTED → IN_PROGRESS → COMPLETED, then progress DESC, then created_at DESC); POST /vision (create visual goal); GET /vision/:id (detail with effective progress/status from linked Goal); PATCH /vision/:id (full edit including goal_id); DELETE /vision/:id (permanent deletion with simple confirmation); POST /vision/:id/image/upload-url + POST /vision/:id/image/complete (two-step S3 flow); GET /vision/statistics; GET /vision/completed.

Image pipeline per OW-DOC-03 §3.9: content type allowlist (JPG, PNG, WebP, GIF, SVG); 20 MB max declared and actual; magic byte verification; SVG sanitization (DOMPurify); compression per format (sharp); presigned URL 5-minute expiry; upload-intent tracking; post-commit old image deletion on replacement; orphan cleanup job.

Read-time progress sync per OW-DOC-03 §3.8.3: no stored progress on visual_goals; queries join goals for effective status and progress_percentage.

Image serving: GET /vision/:id/image-url returns backend-issued presigned GET URL (15-minute validity) after ownership check.

Orphan image cleanup job: daily; deletes images rows without visual_goals or users.profile_picture_image_id reference after 24 hours; also reconciles S3 objects without DB rows.

Frontend VISION pages: carousel view (main carousel of visual goals; detail view shows single image in a carousel-style viewer per VISION-018); grid view; create/edit forms; delete confirmation (simple, no typed word per BR-VISION-025); statistics; completed section.

i18n messages: vision labels, image upload errors (UNSUPPORTED_IMAGE_FORMAT, IMAGE_TOO_LARGE, IMAGE_PROCESSING_FAILED, UPLOAD_INTENT_EXPIRED), notification-safe messages, in en and es.

Tests: unit tests for image pipeline (magic bytes, SVG sanitization, compression); integration tests for all 9 vision endpoints; read-time sync tests (Goal progress change → vision shows updated progress); cascade from Goal deletion; E2E test for create vision → upload image → replace image → delete vision.

### 4.7.2 Flows Implemented

Create visual goal: validate goal_id exists and belongs to user (VISION-006), validate mandatory fields (title, image, goal), validate optional target_date, image uploaded via two-step flow before linking. On completion, visual_goals row created with image_id.

Image upload: step 1 POST upload-url validates content type + size + ownership + rate limit → issues presigned PUT URL; step 2 browser uploads to S3; step 3 POST complete validates upload-intent, verifies S3 object, re-checks magic bytes and actual size, SVG sanitization if SVG, compression, transaction (INSERT images, UPDATE visual_goals.image_id, mark intent consumed, delete old image if replacement), post-commit old S3 object deletion.

Image replacement: same two-step flow with replace=true; on completion, old images row deleted within transaction, old S3 key captured for post-commit deletion.

Progress display: GET /vision and GET /vision/:id join goals to read effective progress/status. No write sync needed when Goal changes.

Goal deletion cascade: handled by GOAL module's cascade (M3) — visual_goals rows cascade via FK, images via FK, S3 objects via post-commit cleanup.

Vision Board statistics: total, completed, in-progress, overall percentage (AVG(goals.progress_percentage) across visual goals).

Completed section: GET /vision/completed returns visual goals where linked Goal status = COMPLETED.

Delete visual goal: simple confirmation (no typed word) → DELETE /vision/:id → cascade to image → post-commit S3 delete; linked Goal NOT affected (VISION-038).

### 4.7.3 Notes

No image removal endpoint — only replacement (VISION-014). Removing image without deleting visual goal is not allowed.

No filters or search on Vision Board (VISION-021).

No priority, no subtasks, no archiving (VISION-007, VISION-008, VISION-035).

Autoplay configurable (VISION-019 — Could Have) — if delivered, frontend stores preference in localStorage; not a backend concern. If deferred, carousel is manual-only.

SVG safety: strict sanitization before storage; served with Content-Disposition: inline, X-Content-Type-Options: nosniff; no scripts, event handlers, or external references.

Target Date independence: visual_goals.target_date is separate from goals.deadline; editable independently.

Link change: editing visual_goals.goal_id recalculates progress on next read (read-time sync); no explicit sync write.

Orphan cleanup safety net: catches abandoned uploads and failed post-commit deletions.

---

## 4.8 M5 — HABIT Module

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

Scope: Habits with schedule, subtasks (informational), daily completions, progress formula (weighted 0.5), completion conditions, schedule modification with recalculation, archiving (conditional), statistics.

### 4.8.1 Deliverables

Habit endpoints (/habits): GET /habits (list with cursor pagination, filter by status, archived); POST /habits (create with schedule + optional subtasks); GET /habits/:id (detail with subtasks + recent completions); PATCH /habits/:id (edit configuration); PATCH /habits/:id/schedule (modify scheduled weekdays); DELETE /habits/:id (permanent); POST /habits/:id/archive (conditional on HABIT-024); POST /habits/:id/subtasks (add subtask); POST /habits/:id/completions (register daily completion); PATCH /habits/:id/completions/:date (update completion); GET /habits/:id/statistics.

Progress formula per OW-DOC-03 §3.7.3 (D-01 = A): weighted with partial = 0.5; window [start_date, min(target_end, today)]; per scheduled day COMPLETED = 1.0, PARTIALLY_COMPLETED = 0.5, missing = 0.0; progress = (weighted_sum / scheduled_days_in_window) × 100.

Completion conditions (D-02 = A): COMPLETED when target_duration_days IS NOT NULL AND window elapsed AND completed_scheduled_days == scheduled_days_in_window; re-evaluated on completion writes and by daily 00:05 job in user's timezone.

Subtask behavior (D-03 = A): informational only; daily status at habit level; subtasks do not affect progress or completion conditions; habit_completion_subtasks rows stored for informational tracking.

Schedule modification: update scheduled_weekdays, preserve habit_completions records, recalculate progress with new schedule (unscheduled historical dates excluded, newly scheduled historical dates without records count as unsuccessful).

Archiving (conditional on HABIT-024 — Could Have): if delivered, archived_at set; archived habits excluded from default listing; records retained.

Frontend HABIT pages: habits list; create/edit with weekday selector (multi-select); detail view with daily tracking calendar; subtask checklist (informational); statistics view with completed/partial/unsuccessful day counts + progress percentage; archive/delete actions.

i18n messages: habit labels, weekday names, completion states, progress display, in en and es.

Tests: unit tests for progress formula (multiple scenarios), completion conditions, schedule modification recalculation, daily completion UPSERT; integration tests for all 11 endpoints; E2E test for create habit → register completions → view progress → modify schedule → view recalculated progress → delete habit.

### 4.8.2 Flows Implemented

Create habit: validate scheduled_weekdays array (ISO 1–7, non-empty); create habit in ACTIVE status; optional subtasks created.

Register daily completion: SELECT FOR UPDATE on habit; validate completion_date >= start_date, <= today_local, falls on a scheduled weekday; UPSERT habit_completions with status (COMPLETED or PARTIALLY_COMPLETED); if subtasks provided, UPSERT habit_completion_subtasks and update counts; recalculate counters + progress; re-evaluate status.

Update completion: same as register but upsert path handles status change; supports changing COMPLETED → PARTIALLY_COMPLETED or back.

Progress calculation: identifies scheduled days in window [start_date, min(target_end, today)]; for each, looks up habit_completions value (1.0 / 0.5 / 0); sums; divides by count; × 100.

Schedule modification: update scheduled_weekdays; preserve habit_completions; recalculate counters and progress with new schedule; re-evaluate completion status.

Habit completion evaluation job (daily 00:05 user timezone): evaluates ACTIVE habits with target_duration_days IS NOT NULL; if window elapsed and all scheduled days fully completed → transition to COMPLETED.

Statistics: completed days count, partially completed count, unsuccessful count (scheduled_days_in_window − completed − partially), progress percentage.

Archiving: if HABIT-024 delivered, archived_at set; records preserved; excluded from default list; visible with archived=true filter.

Deletion: cascade to habit_subtasks, habit_completions, habit_completion_subtasks.

### 4.8.3 Notes

No status transitions back to ACTIVE after COMPLETED in normal usage — reopening is not designed; users create a new habit if needed.

target_quantity and measurement_unit are informational context only — do not affect progress formula or completion conditions.

scheduled_weekdays is a SMALLINT[] with GIN index — fast containment queries (WHERE scheduled_weekdays @> ARRAY[n]).

Habit subtasks do NOT contribute to progress (D-03 = A). They provide user-facing checklist utility only.

Daily completion date validation: only dates on scheduled weekdays and ≥ start_date accepted. 400 DATE_NOT_SCHEDULED if not scheduled.

Partial completion value: fixed at 0.5 — not configurable per habit.

Completion job runs at 00:05 in user timezone — batched by timezone to evaluate each user's "today" correctly.

Archiving is Could Have — deferred if schedule doesn't permit.

Habit statistics are per-habit — no global cross-habit statistics endpoint in MVP.

---

## 4.9 M6 — TASK Module

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

Scope: Tasks with weekday scheduling, subtasks, manual and automatic completion, weekly view, overdue auto-reschedule, manual reprogram, deletion cascade.

### 4.9.1 Deliverables

Task endpoints (/tasks): GET /tasks (list with cursor pagination, filters status/scheduled_date/priority, sort scheduled_date ASC); POST /tasks (create with optional subtasks); GET /tasks/:id (detail with subtasks); DELETE /tasks/:id (permanent with cascade); POST /tasks/:id/subtasks (add subtask); PATCH /tasks/:id/subtasks/:subtaskId/completion (toggle subtask completion); PATCH /tasks/:id/completion (manual completion for tasks without subtasks); PATCH /tasks/:id/reprogram (change scheduled_date for incomplete tasks); GET /tasks/weekly (grouped by weekday 1–7).

Auto-completion per TASK-008, TASK-011: on subtask completion, check if all subtasks completed; if yes, mark task COMPLETED with completed_at = now(). One-way in MVP: marking a subtask incomplete after completion does not revert the task.

Overdue auto-reschedule job (daily 00:05 user timezone): incomplete tasks with scheduled_date < today_local → scheduled_date = today_local + 1, scheduled_weekday recalculated; preserve start_date, due_date, priority, subtasks.

Manual reprogram: only incomplete tasks; validate scheduled_date >= today_local; update scheduled_date and scheduled_weekday; other fields unchanged.

Frontend TASK pages: list view (chronological by scheduled date, filter by status), weekly view grouped by weekday, create task with weekday selector + optional subtasks, task detail with subtask checkboxes, complete button (for tasks without subtasks), reprogram dialog, delete confirmation.

i18n messages: task labels, priority labels, weekday names, reprogram dialog copy, in en and es.

Tests: unit tests for auto-completion logic, overdue reschedule job, manual reprogram validation, cascade deletion; integration tests for all 9 endpoints; E2E test for create task → add subtasks → complete all subtasks → auto-complete → delete task.

### 4.9.2 Flows Implemented

Create task: validate due_date >= start_date; create task in NOT_STARTED status with scheduled_date and derived scheduled_weekday; optional subtasks created.

Complete subtask: SELECT FOR UPDATE on subtask + task; verify task not already COMPLETED; update subtask is_completed = true; check if all subtasks completed; if yes, update task status to COMPLETED with completed_at = now().

Manual completion (no subtasks): verify COUNT(task_subtasks) = 0; if subtasks exist, 400 TASK_HAS_SUBTASKS; update status to COMPLETED with completed_at = now().

Overdue auto-reschedule: daily job at 00:05 in user's timezone; finds incomplete tasks with scheduled_date < today_local; moves to today_local + 1; updates scheduled_weekday; preserves original info.

Manual reprogram: PATCH /tasks/:id/reprogram with { scheduled_date }; verify task incomplete (400 TASK_ALREADY_COMPLETED otherwise); validate scheduled_date >= today_local (400 SCHEDULED_DATE_INVALID otherwise); update scheduled_date and scheduled_weekday.

Delete task: transaction with cascade to task_subtasks; permanent, no recovery.

Weekly view: GET /tasks/weekly groups tasks by scheduled_weekday for current ISO week or requested date range; returns array of 7 weekday buckets with tasks.

### 4.9.3 Notes

No task editing beyond reprogram — TASK-012, BR-TASK-010. No PATCH /tasks/:id for title, description, priority, or dates other than reprogram.

No task recurrence — TASK-005; each task is a standalone activity.

No task notifications — TASK-024, BR-TASK-018. Tasks module does not generate notifications.

No task statistics — TASK-025, BR-TASK-019. No dedicated task stats endpoint.

Task statuses limited to NOT_STARTED and COMPLETED — TASK-010, BR-TASK-009.

Overdue auto-reschedule only moves forward one day per run — a task overdue by 3 days moves to today_local + 1, not by original delta.

Reprogram is explicit — user selects a new date; validation prevents past dates.

Weekly view default week: current ISO week based on user's timezone "today"; frontend can request specific date range.

Priority levels: HIGH, MEDIUM, LOW per TASK-003, BR-TASK-003.

Task completion is one-way — no reopen in MVP.

---

## 4.10 M7 — Notifications (In-App + Push Conditional)

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

Scope: Full notification system — in-app notifications (all types), push notification subscription + dispatch (conditional on GOAL-037), VAPID infrastructure, notification scheduler integration.

### 4.10.1 Deliverables

In-app notification list: GET /notifications (cursor-paginated, filters unread/module); PATCH /notifications/:id/read; PATCH /notifications/read-all. (Notification create, list, read services were already delivered in M1b; M7 adds frontend consumption and GOAL notification creation.)

GOAL notifications integration: scheduler emits GOAL_DEADLINE_APPROACHING and GOAL_OVERDUE hourly (per M3 flows); GOAL_COMPLETED emitted inline in M3. M7 ensures these notifications are created via NotificationsService and stored correctly.

Push subscription endpoints (conditional on GOAL-037 — Should Have): POST /notifications/push/subscribe (register browser subscription), POST /notifications/push/unsubscribe (remove subscription).

Push delivery service (conditional on GOAL-037): VAPID key handling (private key from AWS Secrets Manager, public key in frontend build); Web Push dispatch on notification creation; retry on transient failure (2 attempts, 10s and 60s backoff per OW-DOC-03 §3.10.7); subscription invalidation on 404/410 response.

Frontend notifications UI: notification bell icon in header showing unread count; notification list page with filters (unread, module); mark-read / mark-all-read actions; push permission request flow; push subscription management.

Frontend service worker (conditional on GOAL-037): receives push payloads, displays browser notifications, handles click to open relevant frontend route.

i18n messages: all notification title/body keys (already added in M1b for security types; M7 adds GOAL notification keys) rendered in current user locale on frontend.

Tests: unit tests for push delivery logic (if delivered), subscription lifecycle; integration tests for notification list/read endpoints; E2E test for notification bell + list + mark-read; conditional E2E for push subscription (if GOAL-037 delivered).

### 4.10.2 Flows Implemented

In-app notification display: frontend polls GET /notifications?unread=true&limit=20 on load and after user actions; bell icon shows unread count; user clicks to view list; marking read updates read_at.

Push subscription: user enables push in Settings → frontend requests browser Notification permission → if granted, pushManager.subscribe with VAPID public key → browser returns subscription object → frontend posts to /notifications/push/subscribe → backend stores push_subscriptions row.

Push dispatch: notification created (inline or scheduler) → check user preferences → if push eligible and subscriptions exist → send via Web Push protocol with VAPID signing → update push_delivered_at and channels_delivered; on 404/410 mark subscription revoked; on 5xx/timeout retry per OW-DOC-03 §3.10.7.

Push payload: JSON with notification ID, title, body, action URL, tag (for coalescing), icon, badge, timestamp — rendered server-side in user's language at dispatch time.

Preference interaction: notifications_optional_enabled = false → GOAL notifications not created (no in-app, no push); push_notifications_enabled = false → push skipped for all types but in-app continues. Security notifications bypass notifications_optional_enabled (always delivered).

Goal notification scheduler: hourly job (already in M3) evaluates each user's timezone; emits GOAL_DEADLINE_APPROACHING when deadline = tomorrow, GOAL_OVERDUE when deadline < today; dedup keys prevent duplicates.

### 4.10.3 Notes

GOAL-037 is Should Have — push notification delivery may be deferred if schedule doesn't permit. If deferred, M7 delivers in-app notifications fully and push endpoints/service worker are not provisioned. push_subscriptions table not migrated.

Security notifications (from M1b) are already stored and marked; M7 adds frontend display and (if GOAL-037) push delivery.

No notification deletion endpoint — notifications retained until account deletion or module reset.

Push permission is browser-controlled — if user denies permission, push is unavailable; in-app continues; user can retry via browser settings.

VAPID keys per environment; private in AWS Secrets Manager; public in frontend build. Key rotation not automated in MVP (manual procedure documented in Phase 07).

Push payload size ≤ 1 KB — kept short to fit Web Push limits.

Delivery latency monitoring: push_delivery_latency_ms{type} metric; p95 target < 30 seconds for GOAL_COMPLETED (alert threshold); NFR-030 ≤ 1 minute verified.

No email delivery for GOAL notifications — email is only for security notifications (M1c SES wiring).

Notification retention: indefinite until account deletion or module reset (GOAL reset deletes GOAL notifications; HABIT/TASK have no notifications; VISION has none).

---

## 4.11 M8 — Cross-Cutting Closure

Status: APPROVED (2026-12-17)

Completion Date: 2026-12-17

Scope: Final cross-cutting verification — accessibility checks, localization parity, full E2E suite, performance verification, security review, MVP acceptance.

### 4.11.1 Deliverables

Accessibility verification: basic accessibility audit across all pages — semantic HTML, form labels, focus states, color contrast ratios, ARIA attributes for dialogs and dynamic content; high-contrast theme tokens verified; root font-size scaling functional (NFR-019, NFR-021).

Localization parity: automated test verifying en.json and es.json have identical key sets for both frontend and backend bundles; missing-key check in CI; DD/MM/YYYY date format consistency verified across all modules; locale-aware number formatting verified.

Full E2E suite: Playwright test suite covering all critical user flows end-to-end — registration → verification → login → use app → logout; goal creation and completion; vision board image upload; habit tracking and progress; task management; settings changes; notification display; account deletion. Runs in CI on every PR.

Performance verification: initial load < 3 seconds (Lighthouse); API responses < 1 second (load test); image upload + compression ≤ 20 seconds for 20 MB images (per NFR-009); 1,000 concurrent authenticated users supported (load test, NFR-008).

Security review: OWASP Top 10 controls verification per OW-DOC-03 §3.6.4 — cross-user access tests (404 response), session revocation tests, rate limiting tests, CAPTCHA tests, account deletion verification (data removed), audit log verification, security headers verification, no secrets in logs.

Data isolation verification: cross-user access tests across all modules — user A cannot access user B's goals, habits, tasks, vision board, notifications.

Cascade verification: goal deletion cascades correctly to subtasks + visual goals + images + notifications; settings reset cascades correctly (GOALS → VISION; VISION does not delete GOALS); account deletion cascades all data with audit_logs retained.

Notification delivery verification: in-app notification creation for all 5 types; push delivery (if GOAL-037 delivered) latency < 1 minute (NFR-030); dedup key effectiveness.

MVP acceptance checklist: all Must Have FRs from OW-DOC-02 §17.4 marked verified; all 8 global cross-cutting acceptance criteria (AC-GLOBAL-001 to AC-GLOBAL-008) verified; all Must Have business rules enforced; all Must Have NFRs verified against acceptance criteria.

Documentation finalization: OW-DOC-04 sections fully updated; all milestone statuses APPROVED; change records complete; final approval register with all Phase 04 milestones green.

### 4.11.2 Flows Implemented

Accessibility audit: manual + automated (axe-core) verification of contrast, labels, keyboard navigation basics, ARIA; issues resolved before closure.

Localization parity test: CI script comparing key sets between en and es bundles; fails build if mismatch.

E2E test suite: organized by module in frontend/e2e/; runs in CI on every PR; must be green for merge.

Performance verification: Lighthouse CI for frontend; k6 or similar for backend load testing; results documented in OW-DOC-05 (Testing) if separate from OW-DOC-04, or here in M8 for MVP verification.

Security verification: dedicated security test file covering OWASP controls; manual review of audit log entries; secret scanning in CI.

Data isolation verification: parametrized tests across all user-owned resources verifying cross-user access returns 404.

Cascade verification: integration tests triggering cascades and asserting post-state (rows deleted, rows retained, audit entries present).

MVP acceptance: checklist from OW-DOC-02 §17.8 marked complete; each criterion linked to a passing test.

### 4.11.3 Notes

M8 does not add new features — it verifies the existing implementation against acceptance criteria.

Full keyboard/screen-reader support is NOT required (NFR-020) — basic accessibility only.

Offline operation is NOT supported (NFR-018) — requires internet connection.

Performance targets are for MVP scope (1,000 concurrent users, <3s initial load, <1s API, ≤20s image processing).

E2E tests must be stable — flaky tests block the MVP acceptance; any flakiness must be resolved or documented.

Bugs discovered during M8 verification are fixed before closure; bugs not blocking MVP are recorded for Phase 07.

OW-DOC-04 is closed when M8 is approved — subsequent phases are Phase 05 — Testing (OW-DOC-05), Phase 06 — Deployment (OW-DOC-06) and Phase 07 — Maintenance (OW-DOC-07).

Post-MVP backlog: Should Have items (AUTH-003 Google auth, GOAL-037 push), Could Have items (VISION-019 autoplay, HABIT-024 archiving), and deferred items (AUTH-016/017 account linking) are documented as post-MVP work for future iterations.

---

## 4.12 Approval Register — Phase 04

| Milestone | Status |
|---|---|
| Phase 04 Kickoff | APPROVED (2026-12-17) |
| M0 — Base Project Skeleton | APPROVED (2026-12-17) |
| M1a — AUTH Core | APPROVED (2026-12-17) |
| M1b — AUTH Extended | APPROVED (2026-12-17) |
| M1c — AUTH Completion | APPROVED (2026-12-17) |
| M2 — SETTINGS | APPROVED (2026-12-17) |
| M3 — GOAL | APPROVED (2026-12-17) |
| M4 — VISION | APPROVED (2026-12-17) |
| M5 — HABIT | APPROVED (2026-12-17) |
| M6 — TASK | APPROVED (2026-12-17) |
| M7 — Notifications | APPROVED (2026-12-17) |
| M8 — Cross-Cutting Closure | APPROVED (2026-12-17) |

Phase 04 — Development: CLOSED.

---

## 4.13 Change Records — Phase 04

### 4.13.1 CR-PHASE04-KICKOFF-001

- Date: 2026-12-17
- Change: Phase 04 kickoff approved; monorepo structure adopted; build order M0 → M8 established; coding standards and Definition of Done defined.
- Impact: Development begins under structured milestone plan.

### 4.13.2 CR-M0-001

- Date: 2026-12-17
- Change: M0 approved with all 6 acceptance criteria satisfied (PostgreSQL via docker compose, backend boots, health check works, frontend builds, CI green, lint/build pass).
- Impact: Base project skeleton is stable; M1a can begin.

### 4.13.3 CR-M1a-001

- Date: 2026-12-17
- Change: M1a — AUTH Core approved. Registration, email verification, resend-verification, login, logout, and me endpoints delivered with Argon2id passwords, opaque session tokens, Session Guard, audit logging, and 14 unit tests.
- Impact: Authentication foundation stable. M1b can begin.

### 4.13.4 CR-M1b-001

- Date: 2026-12-17
- Change: M1b — AUTH Extended approved. Password recovery/reset/change flows, session list + disconnect, two-step device limit flow, CAPTCHA integration, notifications table + security notification generation. 9 new endpoints, 2 new Prisma tables, ~14 new tests.
- Impact: AUTH module extended.

### 4.13.5 CR-M1c-001

- Date: 2026-12-17
- Change: M1c — AUTH Completion approved. Account deletion with method A (recent session reauthentication within 15 minutes), scheduled jobs (unverified account expiration, session cleanup), SES real email wiring, frontend auth pages, Google authentication (conditional), E2E auth flow tests, removal of raw_token from login response body.
- Impact: AUTH module complete.

### 4.13.6 CR-M2-001

- Date: 2026-12-17
- Change: M2 — SETTINGS approved. Profile management (immutable names, profile picture upload/avatar/remove), preference updates (language, theme, timezone, notification toggles), selective data reset with module cascade, account deletion entry proxy, devices proxy, frontend Settings UI with six sections.
- Impact: SETTINGS module complete.

### 4.13.7 CR-M3-001

- Date: 2026-12-17
- Change: M3 — GOAL approved. 8 goal endpoints, hierarchical subtask progress calculation (denormalized), status derivation, parent subtask propagation, 3 goal notification types (deadline approaching, completed, overdue), deletion cascade with S3 cleanup, statistics, sorting/filtering.
- Impact: GOAL module complete.

### 4.13.8 CR-M4-001

- Date: 2026-12-17
- Change: M4 — VISION approved. 9 vision endpoints, image upload pipeline (presigned S3, magic bytes, compression via sharp, SVG sanitization via DOMPurify), read-time progress synchronization from linked Goal, cascade from Goal deletion, orphan image cleanup job, statistics, carousel and grid views.
- Impact: VISION module complete.

### 4.13.9 CR-M5-001

- Date: 2026-12-17
- Change: M5 — HABIT approved. 11 habit endpoints, weighted progress formula (D-01=A with partial=0.5), completion conditions (D-02=A), informational subtasks (D-03=A), daily completion tracking with schedule validation, schedule modification recalculation, statistics, archiving (conditional on HABIT-024).
- Impact: HABIT module complete.

### 4.13.10 CR-M6-001

- Date: 2026-12-17
- Change: M6 — TASK approved. 9 task endpoints, subtask-based auto-completion, manual completion for tasks without subtasks, overdue auto-reschedule job (daily 00:05 user timezone), manual reprogram with date validation, deletion cascade, weekly view grouped by weekday.
- Impact: TASK module complete.

### 4.13.11 CR-M7-001

- Date: 2026-12-17
- Change: M7 — Notifications approved. In-app notification UI and integration, GOAL notification scheduler integration, push notification subscription endpoints and delivery (conditional on GOAL-037), VAPID key handling, service worker for push display, notification latency monitoring per NFR-030.
- Impact: Notifications module complete.

### 4.13.12 CR-M8-001

- Date: 2026-12-17
- Change: M8 — Cross-Cutting Closure approved. Accessibility verification (basic per NFR-019/021), localization parity verification (en/es key sets), full E2E suite, performance verification (NFR-006/007/008/009/030), security review (OWASP Top 10), data isolation verification, cascade verification, MVP acceptance checklist completed.
- Impact: Phase 04 CLOSED. All 11 milestones (M0–M8 with M1 divided into a/b/c) approved. Phase 04 deliverables complete.

---

**END OF OW-DOC-04 — PHASE 04 — DEVELOPMENT**

**Document Status: APPROVED**  
**Version: 1.0**  
**Date: 2026-12-17**
