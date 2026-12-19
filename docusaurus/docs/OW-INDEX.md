---
id: OW-INDEX
title: "OW-INDEX: Master Index"
sidebar_label: "Master Index"
sidebar_position: 0
slug: /
---

# ORGANIZED WEEK — OW-INDEX: MASTER INDEX

## Document Control

| Field             | Value                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------- |
| Document ID       | OW-INDEX                                                                                 |
| Version           | 1.0                                                                                      |
| Status            | APPROVED                                                                                 |
| Date              | 2026-12-17                                                                               |
| Language          | English                                                                                  |
| Project           | Organized Week                                                                           |
| Scope             | Master index of the seven phase documents OW-DOC-01 to OW-DOC-07                         |
| Source (legacy)   | Legacy four-document set: OW-DOC-01 v1.0, OW-DOC-02 v1.2, OW-DOC-03 v1.0, OW-DOC-04 v1.0 |
| Related Documents | OW-DOC-01, OW-DOC-02, OW-DOC-03, OW-DOC-04, OW-DOC-05, OW-DOC-06, OW-DOC-07              |

## 1. Document Set

| ID        | Phase                            | File                                                                     | Version | Status   | Date       | Legacy source                                                                       |
| --------- | -------------------------------- | ------------------------------------------------------------------------ | ------- | -------- | ---------- | ----------------------------------------------------------------------------------- |
| OW-DOC-01 | Phase 01 — Planning              | [OW-DOC-01-PHASE-01-PLANNING.md](OW-DOC-01-PHASE-01-PLANNING.md)         | 1.0     | APPROVED | 2026-12-17 | Legacy OW-DOC-01 v1.0 (Planning and Requirements Analysis) — Part I, Sections 1–8   |
| OW-DOC-02 | Phase 02 — Requirements Analysis | [OW-DOC-02-PHASE-02-REQUIREMENTS.md](OW-DOC-02-PHASE-02-REQUIREMENTS.md) | 1.0     | APPROVED | 2026-12-17 | Legacy OW-DOC-01 v1.0 (Planning and Requirements Analysis) — Part II, Sections 9–20 |
| OW-DOC-03 | Phase 03 — System Design         | [OW-DOC-03-PHASE-03-DESIGN.md](OW-DOC-03-PHASE-03-DESIGN.md)             | 1.0     | APPROVED | 2026-12-17 | Legacy OW-DOC-02 v1.2 (System Design and Development) — Part I, Sections 3.0–3.15   |
| OW-DOC-04 | Phase 04 — Development           | [OW-DOC-04-PHASE-04-DEVELOPMENT.md](OW-DOC-04-PHASE-04-DEVELOPMENT.md)   | 1.0     | APPROVED | 2026-12-17 | Legacy OW-DOC-02 v1.2 (System Design and Development) — Part II, Sections 4.0–4.13  |
| OW-DOC-05 | Phase 05 — Testing               | [OW-DOC-05-PHASE-05-TESTING.md](OW-DOC-05-PHASE-05-TESTING.md)           | 1.0     | APPROVED | 2026-12-17 | Legacy OW-DOC-03 v1.0 (Testing and Deployment) — Part I, Sections 5.0–5.9           |
| OW-DOC-06 | Phase 06 — Deployment            | [OW-DOC-06-PHASE-06-DEPLOYMENT.md](OW-DOC-06-PHASE-06-DEPLOYMENT.md)     | 1.0     | APPROVED | 2026-12-17 | Legacy OW-DOC-03 v1.0 (Testing and Deployment) — Part II, Sections 6.0–6.8          |
| OW-DOC-07 | Phase 07 — Maintenance           | [OW-DOC-07-PHASE-07-MAINTENANCE.md](OW-DOC-07-PHASE-07-MAINTENANCE.md)   | 1.0     | APPROVED | 2026-12-17 | Legacy OW-DOC-04 v1.0 (Maintenance) — Sections 7.0–7.9                              |

## 2. Phase Mapping

| Phase                            | Document  | Section range | Entry condition                | Exit / deliverables                                                                                                                                                 |
| -------------------------------- | --------- | ------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phase 01 — Planning              | OW-DOC-01 | §1–§8         | Project start                  | Vision, objectives, scope, constraints, stakeholders and roadmap approved (§1–§8).                                                                                  |
| Phase 02 — Requirements Analysis | OW-DOC-02 | §9–§20        | Phase 01 closed                | Requirements (200 FR, 30 NFR), user stories, use cases, business rules, acceptance criteria, traceability and MVP prioritization approved; Phase 02 closed (§19.3). |
| Phase 03 — System Design         | OW-DOC-03 | §3.0–§3.15    | Phase 02 closed                | Architecture, database, APIs, security design and Decisions D-01 to D-26 approved (§3.15).                                                                          |
| Phase 04 — Development           | OW-DOC-04 | §4.0–§4.13    | Phase 03 closed                | Milestones M0–M8 implemented and approved; Phase 04 closed (approval register §4.12; change records §4.13).                                                         |
| Phase 05 — Testing               | OW-DOC-05 | §5.0–§5.9     | Phase 04 closed                | All Must Have acceptance criteria and NFRs verified; Phase 05 closure approved (§5.9).                                                                              |
| Phase 06 — Deployment            | OW-DOC-06 | §6.0–§6.8     | Phase 05 closed (go/no-go met) | Production deployment, rollback plan, verification and handover; Phase 06 closed (§6.8).                                                                            |
| Phase 07 — Maintenance           | OW-DOC-07 | §7.0–§7.9     | Phase 06 closed                | Monitoring, incident, defect, security, capacity and post-MVP processes established (§7.9).                                                                         |

Section numbers are preserved from the legacy documents. A bare section number is only unambiguous together with its document ID (for example, §3.1 exists both in OW-DOC-01 as "Background" and in OW-DOC-03 as "Architecture Overview"). Always cite cross-document references as `OW-DOC-NN §X.Y`.

## 3. Table of Contents

### OW-DOC-01 — Phase 01 — Planning

File: [OW-DOC-01-PHASE-01-PLANNING.md](OW-DOC-01-PHASE-01-PLANNING.md)

- 1. PROJECT OVERVIEW
- 2. PRODUCT VISION
- 3. PROBLEM STATEMENT
- 4. PROJECT OBJECTIVES
- 5. PROJECT SCOPE
- 6. CONSTRAINTS AND ASSUMPTIONS
- 7. STAKEHOLDER REGISTER
- 8. PROJECT ROADMAP

### OW-DOC-02 — Phase 02 — Requirements Analysis

File: [OW-DOC-02-PHASE-02-REQUIREMENTS.md](OW-DOC-02-PHASE-02-REQUIREMENTS.md)

- 9. REQUIREMENTS ELICITATION
- 10. FUNCTIONAL REQUIREMENTS
- 11. NON-FUNCTIONAL REQUIREMENTS
- 12. USER STORIES
- 13. USE CASES
- 14. BUSINESS RULES CONSOLIDATION
- 15. ACCEPTANCE CRITERIA CONSOLIDATION
- 16. REQUIREMENTS TRACEABILITY MATRIX
- 17. MVP PRIORITIZATION
- 18. DOCUMENTATION GOVERNANCE
- 19. APPROVAL REGISTER
- 20. CHANGE RECORDS

### OW-DOC-03 — Phase 03 — System Design

File: [OW-DOC-03-PHASE-03-DESIGN.md](OW-DOC-03-PHASE-03-DESIGN.md)

- 3.0 Phase 03 Scope and Approach
- 3.1 Architecture Overview
- 3.2 Technology Stack and Integration Strategy
- 3.3 Data Model and Database Design
- 3.4 API Design
- 3.5 Authentication, Authorization and Session Design
- 3.6 Security Design
- 3.7 Module Business Logic Design
- 3.8 Cross-Module Cascades and Synchronization
- 3.9 Image Storage and Processing Pipeline
- 3.10 Notification Architecture
- 3.11 Localization and Time Zone Architecture
- 3.12 Non-Functional Implementation Design
- 3.13 Infrastructure and Deployment Design
- 3.14 Technical Definition Items Resolution Matrix
- 3.15 Phase 03 Closure

### OW-DOC-04 — Phase 04 — Development

File: [OW-DOC-04-PHASE-04-DEVELOPMENT.md](OW-DOC-04-PHASE-04-DEVELOPMENT.md)

- 4.0 Phase 04 Kickoff
- 4.1 M0 — Base Project Skeleton
- 4.2 M1a — AUTH Module Core
- 4.3 M1b — AUTH Extended
- 4.4 M1c — AUTH Completion
- 4.5 M2 — SETTINGS Module
- 4.6 M3 — GOAL Module
- 4.7 M4 — VISION Module
- 4.8 M5 — HABIT Module
- 4.9 M6 — TASK Module
- 4.10 M7 — Notifications (In-App + Push Conditional)
- 4.11 M8 — Cross-Cutting Closure
- 4.12 Approval Register — Phase 04
- 4.13 Change Records — Phase 04

### OW-DOC-05 — Phase 05 — Testing

File: [OW-DOC-05-PHASE-05-TESTING.md](OW-DOC-05-PHASE-05-TESTING.md)

- 5.0 Phase 05 Scope and Approach
- 5.1 Test Strategy
- 5.2 Test Plan
- 5.3 Test Cases Catalogue
- 5.4 Test Coverage
- 5.5 Non-Functional Testing
- 5.6 Defect Management
- 5.7 User Acceptance Testing (UAT)
- 5.8 Test Reporting
- 5.9 Phase 05 Closure

### OW-DOC-06 — Phase 06 — Deployment

File: [OW-DOC-06-PHASE-06-DEPLOYMENT.md](OW-DOC-06-PHASE-06-DEPLOYMENT.md)

- 6.0 Phase 06 Scope and Approach
- 6.1 Production Infrastructure Provisioning
- 6.2 Deployment Pipeline
- 6.3 Release Management
- 6.4 Cutover Plan
- 6.5 Rollback Plan
- 6.6 Post-Deployment Verification
- 6.7 Operations Handover
- 6.8 Phase 06 Closure

### OW-DOC-07 — Phase 07 — Maintenance

File: [OW-DOC-07-PHASE-07-MAINTENANCE.md](OW-DOC-07-PHASE-07-MAINTENANCE.md)

- 7.0 Phase 07 Scope and Approach
- 7.1 Monitoring and Observability
- 7.2 Incident Management
- 7.3 Defect Resolution
- 7.4 Security Updates
- 7.5 Performance Optimization
- 7.6 Capacity Planning
- 7.7 Post-MVP Feature Delivery
- 7.8 Documentation Maintenance
- 7.9 Phase 07 Nature and Project Closure

## 4. Cross-Reference Map

### 4.1 Reference Rules

| Reference target | Document  | Section range |
| ---------------- | --------- | ------------- |
| Phase 01 content | OW-DOC-01 | §1–§8         |
| Phase 02 content | OW-DOC-02 | §9–§20        |
| Phase 03 content | OW-DOC-03 | §3.0–§3.15    |
| Phase 04 content | OW-DOC-04 | §4.0–§4.13    |
| Phase 05 content | OW-DOC-05 | §5.0–§5.9     |
| Phase 06 content | OW-DOC-06 | §6.0–§6.8     |
| Phase 07 content | OW-DOC-07 | §7.0–§7.9     |

### 4.2 Outbound Reference Matrix (qualified section references)

Number of qualified `OW-DOC-NN §X` references found in each document (rows) that point to another document (columns).

| From \ To | OW-DOC-01 | OW-DOC-02 | OW-DOC-03 | OW-DOC-04 | OW-DOC-05 | OW-DOC-06 | OW-DOC-07 |
| --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- |
| OW-DOC-01 | —         | 2         | ·         | ·         | ·         | ·         | ·         |
| OW-DOC-02 | 6         | —         | 1         | ·         | 3         | 1         | ·         |
| OW-DOC-03 | 5         | 2         | —         | ·         | ·         | ·         | ·         |
| OW-DOC-04 | ·         | 4         | 19        | —         | ·         | ·         | ·         |
| OW-DOC-05 | 3         | 14        | 6         | 1         | —         | ·         | ·         |
| OW-DOC-06 | ·         | 3         | 28        | 1         | 3         | —         | ·         |
| OW-DOC-07 | 2         | 4         | 16        | ·         | 6         | 12        | —         |

### 4.3 Typical Dependency Flow

- OW-DOC-02 (Requirements) → OW-DOC-01 (scope, objectives).
- OW-DOC-03 (Design) → OW-DOC-02 (requirements, MVP prioritization §17, Technical Definition Items).
- OW-DOC-04 (Development) → OW-DOC-03 (design sections §3.x) and OW-DOC-02 (acceptance criteria, MVP acceptance §17.8).
- OW-DOC-05 (Testing) → OW-DOC-02 (acceptance criteria, traceability §16), OW-DOC-03 (design/test strategy §3.12) and OW-DOC-04 (implementation).
- OW-DOC-06 (Deployment) → OW-DOC-05 (go/no-go §5.6.6, approval register §5.9.2) and OW-DOC-03 (infrastructure, security, CI/CD §3.x).
- OW-DOC-07 (Maintenance) → OW-DOC-03 (design), OW-DOC-05 (test process) and OW-DOC-06 (escalation, rollback, release process).

## 5. Change Record (Global)

### 5.1 CR-SPLIT-001 — Split into Seven Phase Documents and Master Index

- Date: 2026-12-17.
- Change: The four project documents were split into seven phase documents plus this master index (OW-INDEX), one document per project phase.
- Mapping (legacy → current):

| Legacy document                                     | Legacy part                     | Current document                             |
| --------------------------------------------------- | ------------------------------- | -------------------------------------------- |
| OW-DOC-01 v1.0 — Planning and Requirements Analysis | Part I — Phase 01 (§1–§8)       | OW-DOC-01 — Phase 01 — Planning              |
| OW-DOC-01 v1.0 — Planning and Requirements Analysis | Part II — Phase 02 (§9–§20)     | OW-DOC-02 — Phase 02 — Requirements Analysis |
| OW-DOC-02 v1.2 — System Design and Development      | Part I — Phase 03 (§3.0–§3.15)  | OW-DOC-03 — Phase 03 — System Design         |
| OW-DOC-02 v1.2 — System Design and Development      | Part II — Phase 04 (§4.0–§4.13) | OW-DOC-04 — Phase 04 — Development           |
| OW-DOC-03 v1.0 — Testing and Deployment             | Part I — Phase 05 (§5.0–§5.9)   | OW-DOC-05 — Phase 05 — Testing               |
| OW-DOC-03 v1.0 — Testing and Deployment             | Part II — Phase 06 (§6.0–§6.8)  | OW-DOC-06 — Phase 06 — Deployment            |
| OW-DOC-04 v1.0 — Maintenance                        | Phase 07 (§7.0–§7.9)            | OW-DOC-07 — Phase 07 — Maintenance           |

- Document IDs: the IDs OW-DOC-02, OW-DOC-03 and OW-DOC-04 were reassigned. Legacy OW-DOC-02 (Design and Development) is now OW-DOC-03 and OW-DOC-04; legacy OW-DOC-03 (Testing and Deployment) is now OW-DOC-05 and OW-DOC-06; legacy OW-DOC-04 (Maintenance) is now OW-DOC-07. New OW-DOC-02 is the Requirements Analysis part of legacy OW-DOC-01.
- Document Control: every document now has its own Document Control (ID OW-DOC-01 to OW-DOC-07, Version 1.0, Status APPROVED, Date 2026-12-17), a Document Series Overview with the seven documents and the index, and a closing status block. The legacy Last Update entries of OW-DOC-02 (M1c through M8 approved) and OW-DOC-04 (Phase 07 approved) were carried into OW-DOC-04 and OW-DOC-07. Legacy version numbers (OW-DOC-02 v1.2) are recorded in the "Source (legacy)" row.
- Content: no requirement, design, test, deployment or maintenance content was removed, summarized or reworded. Section numbering is unchanged. Legacy "PART I / PART II" banners and the legacy document headers and footers were replaced by the new headers and footers. The blanket bold formatting of the source files was normalized into Markdown headings, tables and lists.
- Cross-references updated:
  - Qualified references `OW-DOC-NN §X` were re-pointed by section: legacy OW-DOC-01 §1–§8 → OW-DOC-01; §9–§20 → OW-DOC-02; legacy OW-DOC-02 §3 → OW-DOC-03; §4 → OW-DOC-04; legacy OW-DOC-03 §5 → OW-DOC-05; §6 → OW-DOC-06; legacy OW-DOC-04 §7 → OW-DOC-07.
  - References written as "Document N", "Document N Section X" or "Section X" that used to point inside the same legacy document and now cross a document boundary were qualified with the new document ID (for example "per 3.7.2" in the Development document became "per OW-DOC-03 §3.7.2"; "§6.4.3" in the Testing document stays unqualified only where the target is in the same document).
  - Generic references to "all four documents" or "OW-DOC-01 through OW-DOC-04" were updated to the seven-document set; the lifecycle reference "OW-DOC-01 through OW-DOC-03" in Maintenance now reads "OW-DOC-01 through OW-DOC-06".
  - The document-review cadence table in OW-DOC-07 §7.8.5 now lists the seven documents, keeping the legacy cadence of the legacy document each one came from.
  - Added navigation notes in OW-DOC-02 §19.1 and at the end of §20.2 explaining that those records are historical and refer to the legacy structure.
- Items kept as written (historical): the text of CR-CONSOLIDATION-001 in OW-DOC-02 §20.2 (it describes the legacy four-document structure); the pre-consolidation numbering mentioned in CR-VISION-001 ("Vision Board = 2.2.5; User Settings = 2.2.6").
- Open item for review: OW-DOC-03 contains the legacy reference "account linking is post-MVP per 2.9" (in the AUTH Google sign-in flow). It uses a pre-consolidation numbering that does not match any current section and was left unchanged; the Product Owner should confirm the intended target (candidates: the account-linking requirement AUTH-016 in OW-DOC-02 §10.1, or the MVP prioritization in OW-DOC-02 §17).
- Impact: no requirement, scope or acceptance criterion changed. Version of every document reset to 1.0 in the new series.

**END OF OW-INDEX — MASTER INDEX**

**Document Status: APPROVED**  
**Version: 1.0**  
**Date: 2026-12-17**
