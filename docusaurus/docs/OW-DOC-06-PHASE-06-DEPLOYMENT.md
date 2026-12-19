---
id: OW-DOC-06
title: "OW-DOC-06: Phase 06 — Deployment"
sidebar_label: "06 · Deployment"
sidebar_position: 6
---

# ORGANIZED WEEK — OW-DOC-06: PHASE 06 — DEPLOYMENT

## Document Control

| Field | Value |
|---|---|
| Document ID | OW-DOC-06 |
| Version | 1.0 |
| Status | APPROVED |
| Date | 2026-12-17 |
| Language | English |
| Project | Organized Week |
| Scope | Phase 06 — Deployment |
| Source (legacy) | Legacy OW-DOC-03 v1.0 (Testing and Deployment) — Part II, Sections 6.0–6.8 |
| Related Documents | Phase 01 — Planning (OW-DOC-01), Phase 02 — Requirements Analysis (OW-DOC-02), Phase 03 — System Design (OW-DOC-03), Phase 04 — Development (OW-DOC-04), Phase 05 — Testing (OW-DOC-05), Phase 07 — Maintenance (OW-DOC-07); Master Index (OW-INDEX) |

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

> Master index: [OW-INDEX.md](OW-INDEX.md) · Previous: [OW-DOC-05](OW-DOC-05-PHASE-05-TESTING.md) · Next: [OW-DOC-07](OW-DOC-07-PHASE-07-MAINTENANCE.md)

---

---

## 6.0 Phase 06 Scope and Approach

### 6.0.1 Entry Condition

Phase 05 — Testing is CLOSED (satisfied). All Phase 05 approval register sections (OW-DOC-05 §5.9.2) are APPROVED. Go/No-Go criteria (OW-DOC-05 §5.6.6) are met:

- Zero open Critical defects
- Zero open High defects
- 100% Must Have acceptance criteria pass
- CI green on main
- UAT signed off by Product Owner
- 100% OWASP Top 10 controls verified

### 6.0.2 Purpose

Deploy the verified Organized Week MVP to production infrastructure, verify the deployment is operational against production traffic, hand over operations, and formally close Phase 06.

### 6.0.3 Out of Scope

- Code changes (Phase 04)
- Test authoring or execution (Phase 05)
- Ongoing monitoring, incident response, and maintenance (Phase 07 — OW-DOC-07)
- Post-MVP features (AUTH-003, AUTH-008, GOAL-037, VISION-019, HABIT-024, AUTH-016/017) — deferred to future iterations per OW-DOC-02 §17
- Load/performance optimization beyond NFR targets verified in Phase 05

### 6.0.4 Deployment Principles

1. Zero-downtime deployment for additive changes. Prisma migrations are backward-compatible for the MVP; destructive changes require a maintenance window (none planned for MVP cutover).
2. Immutable infrastructure. ECS Fargate tasks pull immutable container images by digest; frontend assets are synced to S3 as versioned deployments.
3. Every deployment is reversible. Previous ECS task definition, previous S3 deployment, and DB rollback strategy are always available.
4. Deployment is automated through the same pipeline that tested the code. The GitHub Actions workflow that ran Phase 05 tests produces the artifacts deployed in Phase 06.
5. Smoke tests gate production traffic. Post-deployment smoke tests must pass before announcing go-live.

---

## 6.1 Production Infrastructure Provisioning

### 6.1.1 Purpose

Provision all production infrastructure required to run Organized Week in production, per the architecture and infrastructure design defined in OW-DOC-03 §3.13. Provisioning is performed once (Phase 06) and reused for all future deployments.

### 6.1.2 AWS Account and Isolation

| Aspect | Requirement | Reference |
|---|---|---|
| Production AWS account | Dedicated account (or isolated VPC + buckets + DBs + secrets + IAM) separate from staging and development | OW-DOC-03 §3.13.1 |
| Production data isolation | No production data in staging or development; no staging/test data in production | OW-DOC-03 §3.13.1 |
| IAM boundary | Production IAM roles separate from staging; least privilege per component | OW-DOC-03 §3.13.10 |

Verification: production AWS account ID, VPC ID, and IAM role ARNs recorded in the deployment runbook.

### 6.1.3 Network Architecture (per OW-DOC-03 §3.13.2)

| Component | Provisioning Requirement |
|---|---|
| VPC | One production VPC; CIDR planned to avoid overlap |
| Availability Zones | Two AZs minimum |
| Public subnets | ALB + NAT Gateway |
| Private subnets | ECS Fargate tasks; RDS access via NAT (Supabase is external) |
| Internet Gateway | Attached to VPC for public subnets |
| NAT Gateway | For outbound internet from private subnets (S3, SES, Turnstile, Google, Web Push) |
| VPC endpoints | S3 Gateway endpoint (reduces NAT cost); Secrets Manager interface endpoint (optional) |
| Security groups | ALB (443 in from CloudFront IP prefix list) → ECS (3000 in) → outbound 443 (AWS services + internet); DB access via Supabase allowlist + TLS |
| Route tables | Public subnets → IGW; private subnets → NAT Gateway |

Verification: all subnets have correct route tables; security groups match the intended traffic matrix; NAT gateway operational; VPC endpoints reachable from ECS tasks.

### 6.1.4 Compute — ECS Fargate (per OW-DOC-03 §3.13.3)

| Component | Provisioning Requirement |
|---|---|
| ECS cluster | Production cluster in the production account/region |
| Task definition | NestJS backend container image pulled from ECR by digest; 1 vCPU / 2 GB per task (default); secrets from Secrets Manager; environment variables for non-secret config |
| Service | Desired count ≥ 2 tasks across AZs; auto scaling on CPU/memory/request count; health check on /api/v1/health |
| ALB | HTTPS listener with ACM certificate; target group pointing to ECS tasks; health check /api/v1/health; security group allowing 443 from CloudFront prefix list |
| ECR repository | Production image repository; image retention policy |
| CloudWatch Logs | Log group for ECS tasks with JSON structured logs; retention policy per NFR-022 |
| Migrations task | One-off ECS task definition for Prisma migrations (run during deployment pipeline per §6.2) |
| Cron jobs | Scheduled jobs run inside the backend service with PostgreSQL advisory lock for single-execution across tasks |

Verification: ECS service healthy with min 2 tasks running across AZs; ALB returns 200 OK on /api/v1/health; logs visible in CloudWatch; task definition references current image digest.

### 6.1.5 Frontend Hosting (per OW-DOC-03 §3.13.4)

| Component | Provisioning Requirement |
|---|---|
| S3 bucket (frontend) | Private bucket; SPA fallback to index.html; static asset caching |
| CloudFront distribution | Origin Access Identity/Control pointing to S3; HTTPS with ACM certificate; custom domain |
| Static assets caching | Long cache for JS/CSS/images; short/no cache for HTML |
| Build-time environment variables | NEXT_PUBLIC_API_BASE_URL pointing to production API; VAPID public key if GOAL-037 delivered |

Verification: CloudFront distribution active with correct origin; HTTPS certificate valid; landing page loads via production domain; assets served from CloudFront.

### 6.1.6 Database — Supabase Production (per OW-DOC-03 §3.13.5)

| Component | Provisioning Requirement |
|---|---|
| Supabase project | Production project (per D-04 — database host only); no Supabase Auth, no Supabase Storage, no Supabase SDK |
| Encryption at rest | Enabled (NFR-002) |
| Backups | Daily automated backups enabled; retention per Supabase plan; separate backup storage (NFR-012, NFR-015) |
| Connection | TLS required (sslmode=require); connection pool configured; allowlist includes production ECS NAT IPs |
| Migrations | Applied via the deployment pipeline (§6.2), not manually |
| Monitoring | Supabase metrics + CloudWatch alarms for connection errors |

Verification: production DB reachable from ECS tasks over TLS; daily backups scheduled; connection pool configured; Supabase metrics visible; allowlist configured.

### 6.1.7 Object Storage — S3 Images (per OW-DOC-03 §3.13.6)

| Component | Provisioning Requirement |
|---|---|
| S3 bucket | organized-week-images-prod; SSE-S3 encryption; Block Public Access all 4 flags; same region as ECS/CloudFront |
| Bucket policy | Private; no public access; only backend IAM role allowed via presigned URLs |
| Lifecycle | No automatic expiry in MVP; orphan cleanup job (per OW-DOC-03 §3.7.5) handles abandoned uploads |
| Access logging | Optional (per OW-DOC-03 §3.13.6) |

Verification: bucket private; encryption enabled; backend IAM role can Put/Get/Delete/List on users/* prefix; presigned URL upload/download works end-to-end.

### 6.1.8 Email — Amazon SES (per OW-DOC-03 §3.13.7)

| Component | Provisioning Requirement |
|---|---|
| Domain verification | Production sending domain verified in SES (SPF, DKIM, DMARC records in Route 53) |
| Production access | SES production access granted (out of sandbox) |
| Bounce/complaint handling | SNS topic for bounce and complaint notifications; forwarded to CloudWatch |
| Template rendering | Server-side templates in backend message bundles (per OW-DOC-03 §3.11) |

Verification: test email sent successfully from production backend to an external address; SES metrics show successful send; bounce/complaint SNS topic configured.

### 6.1.9 CAPTCHA — Cloudflare Turnstile (per OW-DOC-03 §3.13.8)

| Component | Provisioning Requirement |
|---|---|
| Production keys | Site key (frontend) + secret key (backend) obtained from Cloudflare for the production domain |
| Secret storage | Secret key in AWS Secrets Manager (per OW-DOC-03 §3.13.10); site key in frontend build environment |
| Fail-closed behavior | Verified in staging (Phase 05); same behavior in production |

Verification: Turnstile widget renders in production frontend; server-side verification succeeds with valid token; fails closed with invalid token.

### 6.1.10 Push Notifications — Web Push/VAPID (conditional on GOAL-037)

| Component | Provisioning Requirement |
|---|---|
| VAPID key pair | Generated per production environment; private key in Secrets Manager; public key in frontend build |
| Subscription storage | push_subscriptions table migrated (per OW-DOC-03 §3.3) |

Note: if GOAL-037 was deferred in M7 per MVP prioritization, VAPID keys are not provisioned in Phase 06 and push subscription endpoints are not exposed. In-app notifications continue unaffected.

### 6.1.11 Google Authentication (conditional on AUTH-003)

| Component | Provisioning Requirement |
|---|---|
| OAuth client | Production Google OAuth client credentials; redirect URIs include production frontend |
| Secret storage | Client secret in Secrets Manager |

Note: if AUTH-003 was deferred in M1c per MVP prioritization, Google OAuth is not provisioned in Phase 06. Users authenticate with email/password only.

### 6.1.12 Secrets Management (per OW-DOC-03 §3.13.10)

| Secret | Storage | Contents |
|---|---|---|
| Database connection string | AWS Secrets Manager | Production PostgreSQL connection string with credentials |
| Session cookie signing / configuration | AWS Secrets Manager | Session config (cookie name, max age, inactivity) — no plaintext secret unless opaque tokens are self-signed |
| SES credentials | IAM role for ECS task (preferred) or Secrets Manager | SES send permissions |
| Turnstile secret key | AWS Secrets Manager | Cloudflare Turnstile secret |
| VAPID private key | AWS Secrets Manager | Conditional on GOAL-037 |
| Google OAuth client secret | AWS Secrets Manager | Conditional on AUTH-003 |
| Sentry DSN | Environment variable | D-22 — not a secret in the same sense; managed via env config |
| GitHub Actions OIDC role ARN | GitHub repository secret | No long-lived AWS keys (per OW-DOC-03 §3.13.10) |

Verification: all secrets populated; secrets accessible to ECS tasks via IAM role; no secrets in source control or artifacts; rotation procedure documented (per OW-DOC-03 §3.6.6).

### 6.1.13 DNS and TLS (per OW-DOC-03 §3.13.11)

| Component | Provisioning Requirement |
|---|---|
| Route 53 hosted zone | Production zone configured |
| DNS records | app.<domain> → CloudFront; api.<domain> → ALB; MX/SPF/DKIM/DMARC for SES |
| ACM certificates | Issued for app.<domain>, api.<domain>, and any aliases; DNS validation via Route 53 |
| HSTS | Enabled at CloudFront and ALB responses |
| HTTP → HTTPS redirect | Configured at CloudFront/ALB |

Verification: DNS resolves correctly; certificates valid and auto-renewing; HSTS header present; HTTP requests redirect to HTTPS.

### 6.1.14 Monitoring, Logging, Alerting (per OW-DOC-03 §3.13.12)

| Component | Provisioning Requirement |
|---|---|
| CloudWatch Logs | Log groups for ECS tasks, ALB access logs, SQS, DLQ; retention configured |
| CloudWatch Metrics | Custom metrics for cascade operations, S3 delete failures, audit write failures, notification latency p95 |
| CloudWatch Alarms | ALB 5xx, ECS task health, DLQ depth, S3 delete failures, audit write failures, notification latency p95 → SNS topic → email/ops |
| SNS topic | Operations alert topic; subscribers configured |
| Sentry | Production project for frontend and backend error tracking; DSN configured |
| Audit logs | Stored in PostgreSQL; operational access via DB tooling (no user-facing endpoint per OW-DOC-03 §3.6.9) |

Verification: test alert fires and reaches SNS subscriber; Sentry receives test error; CloudWatch dashboard operational; audit logs written for test events.

### 6.1.15 Provisioning Verification Checklist

Phase 06 does not proceed to §6.2 until every item below is verified:

| # | Check | Pass Condition |
|---|---|---|
| 1 | Production AWS account accessible | IAM role with least privilege; OIDC role for GitHub Actions configured |
| 2 | VPC, subnets, security groups | Traffic matrix verified |
| 3 | ECS Fargate service | ≥ 2 tasks running across AZs; ALB health check passing |
| 4 | Frontend S3 + CloudFront | Landing page accessible via production domain |
| 5 | Supabase production DB | Reachable from ECS; backups scheduled; encryption verified |
| 6 | S3 images bucket | Private; encryption enabled; IAM role tested |
| 7 | SES | Domain verified; test email sent; bounce/complaint SNS configured |
| 8 | Turnstile | Site + secret keys provisioned; widget renders; verification works |
| 9 | VAPID (if GOAL-037) | Keys provisioned; subscription endpoint exposed |
| 10 | Google OAuth (if AUTH-003) | Client provisioned; redirect URIs configured |
| 11 | Secrets Manager | All secrets populated; ECS task can read |
| 12 | Route 53 + ACM | DNS resolves; certificates valid |
| 13 | CloudWatch + Sentry | Alarms firing to SNS; Sentry capturing errors |
| 14 | Prisma migrations | Applied successfully in staging run-through (dry run against production clone or staging) |

---

## 6.2 Deployment Pipeline

### 6.2.1 Purpose

Define the automated and manual steps that deploy a tested version of Organized Week to production.

### 6.2.2 Pipeline Overview

Per OW-DOC-03 §3.13.13, production deployment is triggered by release tags (v*), with a manual approval gate. The pipeline structure:

Tag pushed (v1.0.0)

  ↓

[Build & Test stage]

  - Lint

  - Type check

  - Unit tests (backend)

  - Integration tests (backend)

  - Build Docker images (backend, frontend if containerized)

  - Push images to ECR (tagged with release version)

  ↓

[Pre-deploy verification stage]

  - Confirm Phase 05 go/no-go criteria (automated check via CI status of the tagged commit)

  - Confirm changelog entry exists

  - Confirm no open Critical/High defects (via GitHub Issues API check)

  ↓

[Manual approval gate]

  - Product Owner approves production deployment in GitHub Actions UI

  ↓

[Production deployment stage]

  - Run Prisma migrations on production (with backup check per §6.4.3)

  - Update ECS service to new task definition (blue/green or rolling — see §6.2.4)

  - Sync frontend build to S3

  - Invalidate CloudFront cache

  - Run post-deployment smoke tests (§6.6.2)

  ↓

[Post-deployment]

  - Monitor 24-hour observation window (§6.6.4)

  - Announce go-live if smoke tests + monitoring pass

### 6.2.3 Branching and Tagging Strategy

| Action | Branch/Tag | Effect |
|---|---|---|
| Development | Feature branch | PR to main; CI runs; no deploy |
| Staging deploy | Merge to main | Auto-deploy to staging (per OW-DOC-03 §3.13.13); staging tests run |
| Production release | Tag v* on main | Triggers production pipeline with manual approval gate |
| Hotfix | Branch from tag → PR → merge → new tag | Same pipeline; faster path if Critical defect requires immediate fix |

Semantic versioning: vMAJOR.MINOR.PATCH (per §6.3.1). MVP is v1.0.0.

### 6.2.4 Backend Deployment Strategy

For MVP cutover, rolling deployment via ECS is used:

- ECS service minimumHealthyPercent: 100, maximumPercent: 200 — new tasks start before old tasks are terminated.
- ALB deregisters old tasks gradually (connection draining).
- ECS waits for new tasks to pass health check before shifting traffic.
- Migration runs as a one-off ECS task before the ECS service update (per §6.4.3).

Blue/green deployment is documented as a future option if zero-downtime deployment becomes a hard requirement (Phase 07+). Rolling is sufficient for MVP.

### 6.2.5 Frontend Deployment Strategy

- Static build synced to S3 (incremental sync — only changed files uploaded).
- CloudFront invalidation on /* after sync completes.
- Because Next.js static export generates a static site, deployment is atomic per release.
- Rollback = re-sync previous build artifact from CI.

### 6.2.6 Database Migration Execution

Per OW-DOC-03 §3.3.9 and §6.4.3:

- Migrations run as a separate one-off ECS task before the ECS service update.
- The migration task uses the same container image as the backend service.
- Migration failure blocks the entire deployment (pipeline fails; no ECS update happens).
- Migrations are additive for MVP; no destructive changes.
- Rollback is via forward migration or restore from backup (per OW-DOC-03 §3.3.9) — documented in §6.5.

### 6.2.7 Manual Approval Gate

- Triggered in GitHub Actions for tag v*.
- Reviewer: Product Owner (or designated approver).
- Approval criteria: Phase 05 go/no-go criteria met (automated check), changelog entry prepared, no Critical/High defects open.
- Rejection: pipeline pauses; team investigates; no production deployment occurs.

### 6.2.8 Pipeline Verification

| Check | Verification |
|---|---|
| Pipeline runs successfully end-to-end on a pre-release tag (dry run against staging) | Manual verification before v1.0.0 tag |
| Manual approval gate functions | Reviewer sees and approves; audit log records approval |
| Rollback path is functional | Test rollback on staging before production v1.0.0 |
| Migration task executes cleanly | Test migration task on staging clone before production |

---

## 6.3 Release Management

### 6.3.1 Versioning Strategy

- Semantic versioning: vMAJOR.MINOR.PATCH

  - MAJOR: breaking changes (v1 → v2) — not planned for MVP
  - MINOR: new features, backward-compatible
  - PATCH: backward-compatible fixes

- MVP release: v1.0.0
- Post-MVP releases: v1.1.0, v1.2.0, etc., per OW-DOC-07 (Maintenance)

### 6.3.2 Release Tagging

- Tags created on main after final merge and CI green.
- Tag message includes release notes summary.
- Tagged commits immutable; no force-push on tags.

### 6.3.3 Release Notes Format

Each release has a docs/releases/vX.Y.Z.md file with:

| Section | Content |
|---|---|
| Release Date | ISO 8601 date |
| Summary | 2-3 sentence description of the release |
| New Features | User-facing features added (with FR references) |
| Fixes | Defects fixed (with issue IDs) |
| Non-Functional Changes | NFR-relevant changes (performance, security, availability) |
| Breaking Changes | Breaking changes with migration guidance (none for MVP) |
| Known Limitations | Deferred defects / known issues (from Phase 05 defect summary) |
| Deployment Notes | Special instructions for deployment (e.g., post-deploy verification steps) |

For MVP v1.0.0: release notes summarize Phase 04 MVP delivery — all Must Have FRs from OW-DOC-02 §17.4 implemented per OW-DOC-04 §4.2–4.11.

### 6.3.4 Changelog

CHANGELOG.md at repository root follows Conventional Commits format:

- feat: → New Features
- fix: → Fixes
- chore: → Maintenance (dependency updates, etc.)
- docs: → Documentation
- refactor: → Code refactoring (no behavior change)
- test: → Test additions/improvements

Generated or maintained manually per release; MVP v1.0.0 changelog reflects all commits since project start or since last tagged release.

### 6.3.5 Release Candidate Process

For MVP v1.0.0:

- Tag v1.0.0-rc.1 on main after Phase 05 closure
- Deploy to staging via the release pipeline
- Run full smoke test + manual verification
- If successful, tag v1.0.0 (final) and deploy to production
- If issues found, v1.0.0-rc.2 etc.

---

## 6.4 Cutover Plan

### 6.4.1 Cutover Goal

Bring the verified MVP v1.0.0 live in production with zero data loss, zero unplanned downtime (outside the planned window if any), and verified functionality post-deployment.

### 6.4.2 Pre-Cutover Checklist

| # | Item | Owner | Verified |
|---|---|---|---|
| 1 | Phase 05 closed; go/no-go criteria met | QA / Product Owner | ☐ |
| 2 | Production infrastructure provisioned per §6.1; §6.1.15 checklist complete | Dev / Ops | ☐ |
| 3 | Release notes prepared for v1.0.0 | Dev | ☐ |
| 4 | Changelog updated | Dev | ☐ |
| 5 | Tag v1.0.0-rc.1 deployed to staging and verified | Dev / QA | ☐ |
| 6 | Rollback procedure tested on staging | Dev / Ops | ☐ |
| 7 | Database backup of production (initial state) taken | Ops | ☐ |
| 8 | DNS records prepared (TTL lowered to 60 seconds for cutover) | Ops | ☐ |
| 9 | Stakeholders notified of cutover window | Product Owner | ☐ |
| 10 | Support runbook prepared and accessible | Ops | ☐ |
| 11 | On-call rotation configured (Phase 07 readiness) | Ops | ☐ |

### 6.4.3 Cutover Steps

Production cutover for a greenfield MVP (no legacy system to migrate):

| Step | Action | Owner | Expected Duration |
|---|---|---|---|
| 1 | Verify backup of production database (pre-cutover state) | Ops | 5 min |
| 2 | Lower DNS TTL to 60 seconds (if pre-cutover) | Ops | Immediate |
| 3 | Tag v1.0.0 on main; approve manual gate | Product Owner | 5 min |
| 4 | Pipeline runs Prisma migrations against production | Automated | 1–5 min |
| 5 | Pipeline updates ECS service to new task definition | Automated | 3–10 min |
| 6 | Pipeline syncs frontend to S3 + invalidates CloudFront | Automated | 2–5 min |
| 7 | Post-deployment smoke tests run (§6.6.2) | Automated | 5 min |
| 8 | If smoke tests pass, go-live announced | Product Owner | — |
| 9 | Restore DNS TTL to normal (e.g., 300 seconds) | Ops | After 24h observation |

### 6.4.4 Data Verification

After cutover, verify:

- Database schema matches migration state (no pending migrations).
- Production seed / initial data state is correct (empty for a fresh launch — no production user data yet).
- S3 bucket accessible via presigned URLs (test upload/download through the app).
- Backup configuration is active (daily backups scheduled starting from cutover date).

### 6.4.5 Post-Cutover Monitoring Window

Duration: 24 hours from go-live announcement.

Monitored:

- ALB 5xx rate
- ECS task health
- CloudWatch alarms for all configured thresholds (§6.1.14)
- Sentry error rate
- Database connection errors
- Login/register activity (first users)
- Cascade / S3 cleanup errors

On-call: dev team on standby for first 24 hours; escalation path documented in §6.7.

Success criteria for monitoring window: zero Critical alerts; error rate within baseline; no data integrity issues.

### 6.4.6 Go-Live Announcement

Product Owner announces go-live to stakeholders once:

- Smoke tests pass
- Monitoring window shows no Critical issues in the first 1 hour post-deploy (24-hour window continues monitoring)
- Documentation updated: status badges, README, changelog reflect v1.0.0

---

## 6.5 Rollback Plan

### 6.5.1 Rollback Triggers

Rollback is triggered when any of the following occurs post-deployment:

| Trigger | Threshold |
|---|---|
| ALB 5xx error rate | > 5% over 5 minutes |
| Authentication failures | > 10% of login attempts failing (excluding expected invalid credentials) |
| Availability drop | Health check failures > 2 consecutive checks |
| Critical defect discovered | Any Critical defect in the deployed release |
| Data integrity issue | Any cascade failure, data isolation breach, or data loss |
| Security incident | Any confirmed security breach or OWASP control failure |

### 6.5.2 Rollback Authority

- Initiated by: Dev team or Ops on-call
- Confirmed by: Product Owner (or designated approver) within 15 minutes for escalation
- Communication: immediate notice to stakeholders

### 6.5.3 Backend Rollback (ECS)

Procedure:

1. Identify previous ECS task definition revision (last known good).
2. Update ECS service to previous task definition revision via AWS Console or CLI.
3. Wait for ECS to stabilize (new tasks healthy, old tasks drained).
4. Verify health check passes on previous version.
5. Verify smoke tests pass on previous version.

Rollback time: 5–15 minutes.

### 6.5.4 Frontend Rollback (S3 + CloudFront)

Procedure:

1. Identify previous frontend build artifact (stored in CI artifacts or a previous S3 versioned prefix).
2. Sync previous build to S3.
3. Invalidate CloudFront distribution for /*.
4. Verify frontend loads correctly.
5. Verify smoke tests pass against previous frontend.

Rollback time: 5–15 minutes (CloudFront invalidation may take up to 5–10 minutes to propagate globally).

### 6.5.5 Database Rollback

Scenario A — Forward migration: preferred. Migrations in MVP are additive and backward-compatible; if the new backend version is rolled back to previous version, the DB schema remains compatible.

Scenario B — Destructive migration requires rollback: rare in MVP. If a migration introduced a destructive change:

1. Restore from pre-cutover backup (taken in §6.4.2 item 7).
2. RPO ≤ 24 hours (NFR-013) means at most 24 hours of data loss — the pre-cutover backup was taken immediately before cutover, so loss is bounded by cutover window.
3. RTO ≤ 8 hours (NFR-014) — restore completes within this window.

Rollback time (Scenario B): up to 8 hours per NFR-014.

### 6.5.6 Communication Plan

| Audience | Channel | Timing |
|---|---|---|
| Dev / Ops team | Slack / chat channel | Immediate on trigger |
| Product Owner | Direct call + email | Within 15 min |
| Stakeholders (if applicable) | Email / status page | Within 1 hour |
| Users (if user-facing impact) | Status page / announcement | If applicable |

### 6.5.7 Post-Rollback Analysis

- Root cause analysis (RCA) document produced within 24 hours.
- Defect recorded in GitHub Issues (severity per OW-DOC-05 §5.6.2).
- Fix implemented in follow-up PR; re-deployment follows standard pipeline.
- Post-mortem meeting scheduled if Critical defect or user-facing impact.

---

## 6.6 Post-Deployment Verification

### 6.6.1 Purpose

Confirm the production deployment is functional, stable, and meets the requirements verified in Phase 05 against production traffic.

### 6.6.2 Smoke Tests (Automated)

Run immediately after deployment via the pipeline (per §6.2.2):

| Test | Expected Result |
|---|---|
| GET /api/v1/health | 200 OK with { status: "ok", db: "ok", timestamp } |
| POST /api/v1/auth/register (ephemeral test user) | 201 Created; verification email sent (SES) |
| Verify email (using test-only verification mechanism or direct DB lookup) | 200 OK; account ACTIVE |
| POST /api/v1/auth/login | 200 OK; session cookie set |
| GET /api/v1/auth/me | 200 OK with user data |
| POST /api/v1/goals (create goal) | 201 Created; goal visible in list |
| DELETE /api/v1/goals/{id} | 204 No Content; cascade verified |
| Frontend landing page | 200 OK; renders correctly |
| Frontend login page | 200 OK; renders correctly |
| POST /api/v1/auth/account/delete (cleanup ephemeral user) | 200 OK; user removed from DB |

Ephemeral test user created and deleted within smoke tests; no persistent data in production after smoke tests complete.

### 6.6.3 Monitoring Checks

Immediately after smoke tests pass:

- CloudWatch dashboard shows: ALB 5xx = 0, ECS tasks healthy, no alarms triggered.
- Sentry: no error events.
- CloudWatch Logs: structured logs show successful requests.
- Database: connection pool healthy; no migration errors.
- SES: verification email sent successfully.

### 6.6.4 Observation Window (24 hours)

Per §6.4.5, the 24-hour observation window monitors:

- NFR-011 availability (99.9% target): begins accumulation from cutover moment
- All CloudWatch alarms
- Sentry errors
- Cascade / S3 cleanup metrics
- Auth success/failure rates

At 24h: review monitoring data; if clean, monitoring window completes; go-live is finalized.

### 6.6.5 User Acceptance Confirmation

Product Owner confirms the production deployment by:

- Reviewing smoke test results
- Reviewing 24-hour monitoring summary
- Confirming production matches staging behavior
- Signing off on production readiness

### 6.6.6 Go-Live Sign-Off

| Item | Verification |
|---|---|
| Smoke tests passed | Automated (CI artifact) |
| Monitoring 24-hour window clean | CloudWatch + Sentry summary |
| Product Owner confirmation | Written confirmation recorded |
| Runbooks accessible | Ops team verified access |
| On-call rotation active | Documented in Phase 07 (OW-DOC-07) |

---

## 6.7 Operations Handover

### 6.7.1 Purpose

Hand over production operations to the operations team (or Product Owner in solo-founder scenario) so that Phase 07 — Maintenance can begin.

### 6.7.2 Runbooks

The following runbooks are created and stored in docs/runbooks/:

| Runbook | Contents |
|---|---|
| Deployment Runbook | Step-by-step production deployment procedure (references §6.2, §6.4); rollback procedure (§6.5); approval gate process |
| Incident Response Runbook | Classification (Critical/High/Medium/Low); first-responder steps; escalation path; communication templates |
| Backup & Restore Runbook | Supabase backup schedule; verification procedure; restore drill procedure (per OW-DOC-03 §3.13.14); RPO/RTO verification |
| Monitoring & Alerting Runbook | Alert thresholds; what each alert means; resolution steps; escalation contacts |
| Secret Rotation Runbook | Procedure for rotating secrets in AWS Secrets Manager (DB password, SES credentials, Turnstile key, VAPID key, Google OAuth secret) |
| Scaling Runbook | ECS auto-scaling behavior; how to manually scale if needed; how to adjust auto-scaling thresholds |
| Data Recovery Runbook | Restoring lost data from backups; verifying restoration; notifying affected users if applicable |

### 6.7.3 On-Call Setup

| Aspect | Configuration |
|---|---|
| On-call rotation | Product Owner (or designated dev) for MVP; escalation to secondary contact |
| Alert routing | SNS topic → email + Slack/PagerDuty (per team setup) |
| Response SLA | Critical: response within 30 min; High: response within 4 hours; Medium: next business day; Low: weekly review |
| Handoff procedure | Documented in runbook; alerts route to on-call contact |

### 6.7.4 Alerting Thresholds

Per OW-DOC-03 §3.13.12, production alerts configured for:

- ALB 5xx > 5% over 5 min
- ECS task unhealthy (any task)
- DLQ depth > 0
- S3 delete failures exceeding threshold
- Audit write failures exceeding threshold
- Notification latency p95 > 30s for GOAL_COMPLETED
- Availability drop (health check fails)
- Database connection errors

Each alert has a runbook reference; on-call responds per SLA.

### 6.7.5 Escalation Paths

| Severity | First Responder | Escalation |
|---|---|---|
| Critical | On-call dev | Product Owner within 30 min |
| High | On-call dev | Product Owner within 4 hours |
| Medium | On-call dev | Next business day review |
| Low | Backlog | Weekly review |

### 6.7.6 Documentation Handover

- All seven phase documents (OW-DOC-01 through OW-DOC-07) and the master index (OW-INDEX) accessible to operations team.
- Repository README updated with production deployment notes.
- Runbooks accessible.
- Contact list for escalation current.
- Phase 07 (Maintenance) plan referenced (OW-DOC-07).

### 6.7.7 Transition to Phase 07

Phase 07 — Maintenance begins when Phase 06 is closed. Phase 07 covers:

- Continuous monitoring
- Defect resolution
- Security updates
- Post-MVP feature delivery (Should Have / Could Have items from OW-DOC-02 §17)
- Performance optimization
- Capacity planning
- Documentation updates

Detailed in OW-DOC-07 (Phase 07 — Maintenance).

---

## 6.8 Phase 06 Closure

### 6.8.1 Entry Condition

Phase 06 closure is entered when:

- All provisioning checks (§6.1.15) passed
- Deployment pipeline operational (§6.2)
- Release v1.0.0 deployed to production (§6.4)
- Smoke tests passed (§6.6.2)
- 24-hour monitoring window clean (§6.6.4)
- Operations handover complete (§6.7)
- Post-rollback analysis not required (or completed if rollback occurred)

### 6.8.2 Phase 06 Approval Register

| Section | Status |
|---|---|
| 6.0 Phase 06 Scope and Approach | APPROVED (2026-12-17) |
| 6.1 Production Infrastructure Provisioning | APPROVED (2026-12-17) |
| 6.2 Deployment Pipeline | APPROVED (2026-12-17) |
| 6.3 Release Management | APPROVED (2026-12-17) |
| 6.4 Cutover Plan | APPROVED (2026-12-17) |
| 6.5 Rollback Plan | APPROVED (2026-12-17) |
| 6.6 Post-Deployment Verification | APPROVED (2026-12-17) |
| 6.7 Operations Handover | APPROVED (2026-12-17) |
| 6.8 Phase 06 Closure | APPROVED (2026-12-17) |

Status of Phase 06 as a whole: APPROVED (2026-12-17)

### 6.8.3 Phase 06 Deliverables Summary

| Deliverable | Status |
|---|---|
| Production infrastructure provisioned per §6.1 | Complete |
| Deployment pipeline operational per §6.2 | Complete |
| Release management process defined per §6.3 | Complete |
| Cutover plan defined per §6.4 | Complete |
| Rollback plan defined per §6.5 | Complete |
| Post-deployment verification defined per §6.6 | Complete |
| Operations handover completed per §6.7 | Complete |
| Runbooks created and accessible | Complete |

Note: Phase 06 execution artifacts (deployment logs, smoke test results, monitoring dashboards, runbooks, on-call configuration) are produced when Phase 06 is executed — during and after the deployment. This document defines the plan for Phase 06; execution happens when the code is deployed to production.

### 6.8.4 Phase 06 Closure Statement

Phase 06 — Deployment is complete when:

- Production infrastructure is provisioned and verified
- Deployment pipeline is operational and v1.0.0 is deployed
- Smoke tests and 24-hour monitoring window are clean
- Operations handover is complete with runbooks accessible
- Phase 06 approval register (§6.8.2) reflects all sections APPROVED
- Product Owner formally approves Phase 06 closure

Upon Phase 06 closure, Phase 07 — Maintenance begins (OW-DOC-07).

---

END OF PHASE 06 — DEPLOYMENT

---

**END OF OW-DOC-06 — PHASE 06 — DEPLOYMENT**

**Document Status: APPROVED**  
**Version: 1.0**  
**Date: 2026-12-17**
