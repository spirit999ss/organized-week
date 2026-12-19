---
id: OW-DOC-02
title: "OW-DOC-02: Phase 02 — Requirements Analysis"
sidebar_label: "02 · Requirements Analysis"
sidebar_position: 2
---

# ORGANIZED WEEK — OW-DOC-02: PHASE 02 — REQUIREMENTS ANALYSIS

## Document Control

| Field             | Value                                                                                                                                                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Document ID       | OW-DOC-02                                                                                                                                                                                                                                 |
| Version           | 1.0                                                                                                                                                                                                                                       |
| Status            | APPROVED                                                                                                                                                                                                                                  |
| Date              | 2026-12-17                                                                                                                                                                                                                                |
| Language          | English                                                                                                                                                                                                                                   |
| Project           | Organized Week                                                                                                                                                                                                                            |
| Scope             | Phase 02 — Requirements Analysis                                                                                                                                                                                                          |
| Source (legacy)   | Legacy OW-DOC-01 v1.0 (Planning and Requirements Analysis) — Part II, Sections 9–20                                                                                                                                                       |
| Related Documents | Phase 01 — Planning (OW-DOC-01), Phase 03 — System Design (OW-DOC-03), Phase 04 — Development (OW-DOC-04), Phase 05 — Testing (OW-DOC-05), Phase 06 — Deployment (OW-DOC-06), Phase 07 — Maintenance (OW-DOC-07); Master Index (OW-INDEX) |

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

> Master index: [OW-INDEX.md](OW-INDEX.md) · Previous: [OW-DOC-01](OW-DOC-01-PHASE-01-PLANNING.md) · Next: [OW-DOC-03](OW-DOC-03-PHASE-03-DESIGN.md)

---

## 9. REQUIREMENTS ELICITATION

### 9.1 Purpose

Identify and understand the user needs, expectations, and system capabilities required for Organized Week.

### 9.2 Elicitation Sources

- Project Vision.

- Project Objectives.

- Project Scope.

- Initial User Story Map.

- Product Owner decisions.

- Target user needs.

### 9.3 Elicitation Approach

- Stakeholder analysis.

- User story mapping.

- Functional feature analysis.

- Business rule identification.

- Validation of assumptions.

- Requirement clarification.

### 9.4 Functional Areas

1.  Authentication and Account Management.

2.  Goals and Progress Management.

3.  Habit Management.

4.  Task Management.

5.  Vision Board.

6.  User Settings.

### 9.5 Expected Deliverables

- Identified user needs.

- Initial functional requirements.

- Initial non-functional requirements.

- Business rules.

- Documented assumptions.

- Validated requirements.

### 9.6 Validation

All identified requirements must be reviewed and approved by the Product Owner before proceeding to System Design. All requirements in Sections 10–17 of this document have been reviewed and approved by the Product Owner.

## 10. FUNCTIONAL REQUIREMENTS

### 10.1 Authentication and Account Management (AUTH)

#### 10.1.1 Purpose

Define functional requirements for user registration, authentication, account access, session management, account recovery, device management, and account security.

#### 10.1.2 Functional Requirements

A. User Registration and Authentication

- AUTH-001 — User Registration: Allow new users to create individual accounts using an email address and password.

- AUTH-002 — Email and Password Login: Allow registered users to authenticate using registered email and password.

- AUTH-003 — Google Authentication: Allow users to register and authenticate using Google accounts.

- AUTH-004 — Email Verification: Send an email verification link to users who register using email and password.

- AUTH-005 — Email Verification Expiration: Verification links expire after 15 minutes.

- AUTH-006 — Resend Verification Email: Allow unverified accounts to request a new verification link.

- AUTH-007 — Verified Account Access: Require email/password users to verify email before accessing protected features.

- AUTH-008 — Google Email Verification: Accept Google's verified email identity for Google authentication.

B. Password Management

- AUTH-009 — Password Recovery: Allow users to request a password reset link through their registered email.

- AUTH-010 — Password Reset: Allow users to create a new password using a valid reset link.

- AUTH-011 — Password Reset Link Expiration: Reset links expire after 15 minutes.

- AUTH-012 — Password Validation: Require at least eight characters, one uppercase, one lowercase, and one number.

- AUTH-013 — Change Password: Allow authenticated users to change password after providing current password.

- AUTH-014 — Password Change Session Revocation: Terminate all existing sessions after a successful password change, including Remember Me sessions.

- AUTH-015 — Google Account Recovery: Direct Google-only accounts to Google's account recovery process.

C. Account Linking

- AUTH-016 — Account Linking: Allow Google authentication to be linked to an existing email/password account only after required identity verification succeeds.

- AUTH-017 — Duplicate Account Protection: Prevent automatic linking or merging when a Google account is already associated with a different Organized Week account.

D. Session Management

- AUTH-018 — Remember Me: Allow sessions up to 30 days when Remember Me is enabled.

- AUTH-019 — Session Inactivity: Automatically terminate sessions after seven consecutive days of inactivity.

- AUTH-020 — Maximum Active Devices: Allow a maximum of three active authenticated devices simultaneously.

- AUTH-021 — User Logout: Allow terminating current session without terminating sessions on other devices.

- AUTH-022 — Protected Access: Restrict protected features to authenticated users.

E. Account Security

- AUTH-023 — Login Attempt Protection: Temporarily restrict authentication after ten consecutive unsuccessful login attempts.

- AUTH-024 — Temporary Login Restriction Duration: Restriction lasts 15 minutes.

- AUTH-025 — Automated Bot Protection: Implement automated protection and display CAPTCHA when necessary.

- AUTH-026 — Security Notifications: Notify users about successful password changes and logins from previously unknown devices.

F. Account Management and Deletion

- AUTH-027 — Account Status Management: Support Active, Unverified, and Deleted statuses.

- AUTH-028 — Account Deletion Confirmation: Require the exact word DELETE before confirming permanent account deletion.

- AUTH-029 — Permanent Account Deletion: Permanently delete account and associated personal data, except information retained to comply with legal obligations.

- AUTH-030 — User Data Isolation: Users can only access and manage their own personal data.

- AUTH-031 — Account Association: Associate personal goals, vision board items, habits, tasks, and profile information with their respective accounts.

G. Device Management

- AUTH-032 — Active Device Information: Allow users to view currently authenticated devices.

- AUTH-033 — Device Disconnection: Allow terminating sessions on other registered devices without additional confirmation.

- AUTH-034 — Device Reauthentication: Require disconnected devices to authenticate again.

- AUTH-035 — Maximum Device Limit Enforcement: On a fourth device login, display the three active devices and require selecting one to disconnect before establishing the new session.

H. Unverified Account Management

- AUTH-036 — Unverified Account Expiration: Apply a 24-hour expiration to accounts without completed email verification.

- AUTH-037 — Unverified Account Deletion: Automatically and permanently delete unverified accounts after the 24-hour expiration period.

I. Authentication Email Localization

- AUTH-038 — Authentication Email Localization: Send authentication emails using the user's selected application language.

#### 10.1.3 Business Rules

| ID          | Rule                                                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------- |
| BR-AUTH-001 | Individual Accounts: Each user shall have an individual account.                                                                |
| BR-AUTH-002 | Supported Authentication Methods: Email/password and Google Sign-In.                                                            |
| BR-AUTH-003 | Email Verification Requirement: Email/password registrations require verification before protected access.                      |
| BR-AUTH-004 | Google Identity Verification: Google authentication relies on Google's verified email identity.                                 |
| BR-AUTH-005 | Password Policy: At least eight characters, one uppercase, one lowercase, one number.                                           |
| BR-AUTH-006 | Verification Link Validity: 15 minutes.                                                                                         |
| BR-AUTH-007 | Password Reset Link Validity: 15 minutes.                                                                                       |
| BR-AUTH-008 | Google Account Recovery: Google-only accounts recover through Google.                                                           |
| BR-AUTH-009 | Remember Me Session Duration: Maximum 30 days, subject to seven-day inactivity limit.                                           |
| BR-AUTH-010 | Session Inactivity: Expire after seven consecutive days.                                                                        |
| BR-AUTH-011 | Maximum Active Devices: Maximum three active authenticated devices simultaneously.                                              |
| BR-AUTH-012 | Password Change Session Revocation: Invalidate all sessions including Remember Me.                                              |
| BR-AUTH-013 | Individual Logout: Terminate only current session.                                                                              |
| BR-AUTH-014 | Device Disconnection: Other devices can be disconnected without additional confirmation.                                        |
| BR-AUTH-015 | Device Reauthentication: Disconnected devices must authenticate again.                                                          |
| BR-AUTH-016 | Maximum Device Limit Enforcement: Fourth device requires selecting an active device to disconnect.                              |
| BR-AUTH-017 | Login Attempt Restriction: Ten consecutive failed attempts trigger temporary restriction.                                       |
| BR-AUTH-018 | Temporary Login Restriction Duration: 15 minutes.                                                                               |
| BR-AUTH-019 | Conditional CAPTCHA: Presented when automated risk detection requires additional verification.                                  |
| BR-AUTH-020 | Security Notifications: Notify after successful password changes and logins from previously unknown devices.                    |
| BR-AUTH-021 | Account Status: Active, Unverified, Deleted.                                                                                    |
| BR-AUTH-022 | Duplicate Registration Protection: Prevent duplicate registrations and display an appropriate message.                          |
| BR-AUTH-023 | Account Linking Protection: Do not automatically link/merge when duplicate account associations are detected.                   |
| BR-AUTH-024 | Email Change Restriction: Users cannot change registered email addresses during initial release.                                |
| BR-AUTH-025 | Unverified Account Expiration: Expire 24 hours after registration if unverified.                                                |
| BR-AUTH-026 | Unverified Account Deletion: Permanently delete after 24 hours.                                                                 |
| BR-AUTH-027 | Permanent Account Deletion: Permanently remove account and associated personal data, subject to legal retention requirements.   |
| BR-AUTH-028 | Account Deletion Confirmation: Enter exact word DELETE.                                                                         |
| BR-AUTH-029 | Account Deletion Security: Require approved security verification process; no additional password confirmation required.        |
| BR-AUTH-030 | Authentication Email Language: Use selected language; before preference exists, detect browser language and default to English. |
| BR-AUTH-031 | User Data Isolation: Users only access and manage their own data.                                                               |
| BR-AUTH-032 | Account Data Association: Associate goals, vision board items, habits, tasks, and profile with respective accounts.             |

#### 10.1.4 Account Status Definitions

| Status     | Description                                                |
| ---------- | ---------------------------------------------------------- |
| Active     | Registered and authorized to access protected features.    |
| Unverified | Registered but email verification pending.                 |
| Deleted    | Permanently deleted and cannot be used for authentication. |

#### 10.1.5 Acceptance Criteria (34)

The module is acceptable when:

1.  Users can register using email and password.

2.  Users can authenticate using email and password.

3.  Users can register and authenticate using Google.

4.  Email/password registrations require email verification.

5.  Verification links expire after 15 minutes.

6.  Users can request new verification links.

7.  Google authentication accepts verified Google email identities.

8.  Users can recover passwords through email links.

9.  Password reset links expire after 15 minutes.

10. Password requirements are enforced.

11. Users can change passwords after providing current password.

12. Password changes revoke all existing sessions.

13. Remember Me sessions respect the 30-day maximum duration.

14. Sessions expire after seven consecutive days of inactivity.

15. Users cannot maintain more than three active authenticated devices.

16. Users can view active device information.

17. Users can disconnect other devices without additional confirmation.

18. Disconnected devices must authenticate again.

19. A fourth device requires selecting an existing device to disconnect.

20. Logging out terminates only the current session.

21. Ten consecutive unsuccessful login attempts trigger a 15-minute restriction.

22. CAPTCHA challenges appear when required by automated protection.

23. Duplicate email registration attempts display an appropriate message.

24. Account linking does not automatically merge separate existing accounts.

25. Users cannot change registered email addresses during initial release.

26. Unverified accounts expire after 24 hours and are permanently deleted.

27. Authentication emails use selected language or defined fallback.

28. Users receive notifications after successful password changes.

29. Users receive notifications after successful logins from previously unknown devices.

30. Account deletion requires entering DELETE.

31. Account deletion requires the approved security verification process.

32. Account deletion permanently removes associated personal data, subject to legal retention requirements.

33. Deleted accounts cannot authenticate.

34. Users cannot access another user's private information.

#### 10.1.6 Technical Definition Items

The following implementation details are resolved in OW-DOC-03 (Phase 03 — System Design):

1.  Device identification and fingerprinting strategy.

2.  Session token security and refresh mechanisms.

3.  Secure session revocation implementation.

4.  Behavior and UI for device replacement.

5.  Authentication rate-limiting implementation.

6.  CAPTCHA provider and risk detection strategy.

7.  Email delivery provider.

8.  Authentication email templates.

9.  Secure Google OAuth account linking workflow.

10. Legal data retention implementation.

11. Secure account deletion processing.

12. Verification that personal data has been removed.

13. Security notification delivery mechanisms.

14. Handling of concurrent authentication requests.

15. Secure storage and management of authentication credentials.

### 10.2 Goals and Progress Management (GOAL)

#### 10.2.1 Purpose

Define requirements and rules governing creation, organization, tracking, completion, notification, and deletion of personal goals. Users establish personal objectives, organize hierarchical subtasks, automatically calculate progress, and monitor individual and overall performance.

#### 10.2.2 Functional Requirements

A. Goal Creation and Configuration

- GOAL-001 — Goal Creation: Create unlimited personal goals.

- GOAL-002 — Goal Information: Goal name, description, start date, deadline, priority.

- GOAL-003 — Goal Priority: High, Medium, Low.

- GOAL-004 — Goal Categories: Not included in initial release.

- GOAL-005 — Goal Date Configuration: Start date and deadline required at creation.

- GOAL-006 — Goal Date Validation: Deadline shall not be earlier than start date.

B. Subtask Management

- GOAL-007 — Subtask Creation: Unlimited subtasks per goal.

- GOAL-008 — Optional Subtasks: Goals may be created without subtasks.

- GOAL-009 — Subtask Information: Name and completion status.

- GOAL-010 — Nested Subtasks: Support subtasks within subtasks.

- GOAL-011 — Subtask Completion: Mark individual terminal subtasks completed/incomplete.

- GOAL-012 — Parent Subtask Completion: Parent completes only when all direct children and descendants are completed.

- GOAL-013 — Parent Subtask Status Updates: Auto-update parent statuses when descendants change.

- GOAL-014 — Subtask Editing Restriction: No editing of existing subtask names/structures in initial release.

C. Goal Progress Tracking

- GOAL-015 — Automatic Progress Calculation: Based on terminal subtask completion.

- GOAL-016 — Equal Subtask Weight: All terminal subtasks equal weight.

- GOAL-017 — Automatic Progress Updates: Update when terminal subtask status changes.

- GOAL-018 — Manual Progress Restriction: No manual modification of goal completion percentages.

- GOAL-019 — Goal Progress Calculation: Progress (%) = (Completed terminal subtasks / Total terminal subtasks) × 100.

- GOAL-020 — Empty Goal Progress: Goals without subtasks remain 0% and Not Started.

- GOAL-021 — Progress Recalculation: Recalculate progress and parent statuses whenever a completed subtask becomes incomplete.

D. Goal Status Management

- GOAL-022 — Goal Status: Not Started, In Progress, Completed.

- GOAL-023 — Automatic Goal Status Updates: Not Started = 0%; In Progress = \>0% and \<100%; Completed = 100%.

- GOAL-024 — Automatic Goal Completion: Completed when all terminal subtasks are completed and at least one terminal subtask exists.

- GOAL-025 — Completion Restrictions: Cannot manually mark Completed while any terminal subtask incomplete.

E. Goal Organization and Visualization

- GOAL-026 — Goal Sorting: Organize by deadline.

- GOAL-027 — Goal Filtering: Filter by priority.

- GOAL-028 — Goal Statistics: Total goals, total completed, total in progress, overall completion percentage.

- GOAL-029 — Completed Goals Section: Separate section for completed goals.

F. Goal Modification and Deletion

- GOAL-030 — Goal Modification Restriction: No editing of previously created goals in initial release.

- GOAL-031 — Subtask Modification Restriction: No editing of existing subtask names or hierarchy in initial release.

- GOAL-032 — Goal Deletion: Permanently delete goals.

- GOAL-033 — Cascading Subtask and Vision Cascade Deletion: When a goal is deleted, permanently delete all associated subtasks, nested subtasks, and any linked Vision Board visual goal and its image (see VISION-039).

- GOAL-034 — Permanent Deletion: Deleted goals, associated subtasks, linked visual goals, and images are not recoverable.

G. Goal Notifications

- GOAL-035 — Goal Notifications: Notify for upcoming deadlines, goal completion, overdue goals.

- GOAL-036 — In-App Notifications: Display within application.

- GOAL-037 — Push Notifications: Support push for goal events.

- GOAL-038 — Notification Channels: Support both in-app and push channels.

#### 10.2.3 Business Rules

| ID          | Rule                                                                                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-GOAL-001 | Individual Goal Ownership.                                                                                                                            |
| BR-GOAL-002 | Unlimited Goals.                                                                                                                                      |
| BR-GOAL-003 | Goal Information: Name, description, start date, deadline, priority.                                                                                  |
| BR-GOAL-004 | Mandatory Goal Dates.                                                                                                                                 |
| BR-GOAL-005 | Goal Date Validation: Deadline not earlier than start date.                                                                                           |
| BR-GOAL-006 | Goal Priority: High, Medium, Low.                                                                                                                     |
| BR-GOAL-007 | No Goal Categories.                                                                                                                                   |
| BR-GOAL-008 | Optional Subtasks.                                                                                                                                    |
| BR-GOAL-009 | Hierarchical Subtasks: Unlimited subtasks and nested subtasks.                                                                                        |
| BR-GOAL-010 | Subtask Information: Name and completion status.                                                                                                      |
| BR-GOAL-011 | Equal Subtask Weight.                                                                                                                                 |
| BR-GOAL-012 | Automatic Progress Calculation.                                                                                                                       |
| BR-GOAL-013 | No Manual Progress Modification.                                                                                                                      |
| BR-GOAL-014 | Parent Subtask Completion.                                                                                                                            |
| BR-GOAL-015 | Automatic Goal Completion.                                                                                                                            |
| BR-GOAL-016 | Empty Goal Status: 0% and Not Started.                                                                                                                |
| BR-GOAL-017 | Goal Status Management: Not Started, In Progress, Completed.                                                                                          |
| BR-GOAL-018 | Automatic Progress Recalculation.                                                                                                                     |
| BR-GOAL-019 | Goal Editing Restriction.                                                                                                                             |
| BR-GOAL-020 | Subtask Editing Restriction.                                                                                                                          |
| BR-GOAL-021 | Permanent Goal Deletion.                                                                                                                              |
| BR-GOAL-022 | Cascading Deletion: Deleting a goal permanently deletes all associated subtasks, nested subtasks, linked Vision Board visual goals, and their images. |
| BR-GOAL-023 | Goal Sorting: By deadline.                                                                                                                            |
| BR-GOAL-024 | Goal Filtering: By priority.                                                                                                                          |
| BR-GOAL-025 | Goal Statistics: Total, completed, in progress, overall %.                                                                                            |
| BR-GOAL-026 | Completed Goals Organization: Separate section.                                                                                                       |
| BR-GOAL-027 | Goal Notifications: Upcoming deadlines, completed, overdue.                                                                                           |
| BR-GOAL-028 | Notification Channels: In-app and push.                                                                                                               |
| BR-GOAL-029 | Goal Deletion Confirmation: Goal deletion shall require simple confirmation and shall not require a typed confirmation word.                          |

#### 10.2.4 Goal Status Definitions

| Status      | Description                                              |
| ----------- | -------------------------------------------------------- |
| Not Started | 0% completion or no terminal subtasks.                   |
| In Progress | \>0% and \<100% completion.                              |
| Completed   | All terminal subtasks completed and at least one exists. |

#### 10.2.5 Progress Calculation Rules

- Calculated using terminal subtasks (subtasks without children).

- All terminal subtasks equal weight regardless of hierarchy position.

- Example: 4 terminal, 2 completed → 50%.

- Parent subtasks reflect completion when all direct children and descendants complete.

- When a completed terminal subtask becomes incomplete, recalculate progress and update affected parent statuses and goal status.

- Goals without subtasks: 0% and Not Started.

#### 10.2.6 Acceptance Criteria (29)

1.  Users can create unlimited personal goals.

2.  Goals contain name, description, start date, deadline, priority.

3.  Start dates and deadlines mandatory.

4.  Deadlines cannot precede start dates.

5.  Users can assign High/Medium/Low priority.

6.  Goal categories unavailable.

7.  Users can create goals without subtasks.

8.  Users can create unlimited subtasks.

9.  Users can create nested subtasks.

10. Subtasks contain name and completion status.

11. Users can mark terminal subtasks completed/incomplete.

12. Parent subtasks complete only when all descendants complete.

13. Goal progress calculated automatically.

14. All terminal subtasks equal weight.

15. Users cannot modify progress manually.

16. Empty goals remain Not Started with 0%.

17. Goal statuses update automatically.

18. Goals auto-complete when all terminal subtasks complete.

19. Marking a completed subtask incomplete recalculates progress and parent statuses.

20. Users cannot edit existing goals or subtasks.

21. Deleting a goal permanently deletes associated subtasks and linked Vision Board visual goals/images.

22. Deleted goals, subtasks, visual goals, and images cannot be recovered.

23. Goals can be sorted by deadline.

24. Goals can be filtered by priority.

25. General statistics display total, completed, in progress, overall %.

26. Completed goals displayed separately.

27. Notifications generated for upcoming deadlines, completed, overdue.

28. Goal notifications supported via in-app and push channels.

29. Users cannot access or manage goals belonging to other accounts.

#### 10.2.7 Technical Definition Items

1.  Push notification provider and browser permission management.

2.  Notification scheduling rules and lead times.

3.  Overdue condition definition and interaction with completed goals.

4.  Notification persistence, read status, duplicate prevention.

5.  Timezone handling for deadlines.

6.  Database representation and integrity of hierarchical subtasks.

7.  Transactional consistency for parent/goal progress recalculation.

8.  Cascade deletion integration with linked Vision Board visual goals and images.

### 10.3 Habit Management (HABIT)

#### 10.3.1 Purpose

Define requirements and rules for creating, configuring, scheduling, tracking, monitoring, and managing personal habits.

#### 10.3.2 Functional Requirements

A. Habit Creation and Configuration

- HABIT-001 — Habit Creation: Unlimited personal habits.

- HABIT-002 — Habit Information: Name, description, target quantity, measurement unit, target duration, start date, scheduled weekdays.

- HABIT-003 — Habit Subtasks: Multiple subtasks per habit.

- HABIT-004 — Habit Scheduling: Select specific weekdays.

- HABIT-005 — Mandatory Habits: Designate habits as mandatory.

B. Daily Habit Tracking

- HABIT-006 — Daily Completion Registration: Register daily completion.

- HABIT-007 — Daily Completion Status: Not Started, Partially Completed, Completed.

- HABIT-008 — Partial Completion: Register partial completion.

- HABIT-009 — Daily Completion Updates: Update daily status.

- HABIT-010 — Scheduled Day Tracking: Track completion records for scheduled weekdays.

- HABIT-011 — Missed Scheduled Days: Scheduled days without record count as unsuccessful for statistics/progress.

- HABIT-012 — Unscheduled Days: Exclude unscheduled weekdays from statistics/progress.

C. Habit Progress and Statistics

- HABIT-013 — Daily Completion Statistics: Track completed, partially completed, unsuccessful scheduled days.

- HABIT-014 — Total Completion Tracking: Track total fully completed habit days.

- HABIT-015 — Habit Progress Calculation: Combine daily completion performance and percentage of completed scheduled days.

- HABIT-016 — Equal Weight Distribution: Every scheduled day equal weight.

- HABIT-017 — Automatic Progress Updates: Recalculate when daily record created/modified.

D. Habit Status Management

- HABIT-018 — Habit Status: Active, Completed.

- HABIT-019 — Automatic Habit Completion: Update general status when completion conditions satisfied.

E. Habit Modification and Management

- HABIT-020 — Habit Editing: Edit habit information/configuration.

- HABIT-021 — Habit Schedule Modification: Modify scheduled weekdays.

- HABIT-022 — Historical Progress Recalculation: Recalculate historical progress per updated schedule.

- HABIT-023 — Historical Record Preservation: Preserve existing daily records on schedule change.

- HABIT-024 — Habit Archiving: Archive habits.

- HABIT-025 — Habit Deletion: Delete habits and associated records per deletion policy.

#### 10.3.3 Business Rules

| ID           | Rule                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| BR-HABIT-001 | Individual Habit Ownership.                                                                                                    |
| BR-HABIT-002 | Unlimited Habits.                                                                                                              |
| BR-HABIT-003 | Scheduled Weekdays.                                                                                                            |
| BR-HABIT-004 | Daily Completion States: Not Started, Partially Completed, Completed.                                                          |
| BR-HABIT-005 | Missed Scheduled Days: Count as unsuccessful.                                                                                  |
| BR-HABIT-006 | Unscheduled Days Exclusion.                                                                                                    |
| BR-HABIT-007 | Partial Completion: Explicitly distinguishable from full completion.                                                           |
| BR-HABIT-008 | Progress Calculation: Combine daily completion performance and percentage of completed scheduled days.                         |
| BR-HABIT-009 | Equal Weight.                                                                                                                  |
| BR-HABIT-010 | General Habit Status: Active and Completed only.                                                                               |
| BR-HABIT-011 | Schedule Modification: Trigger historical progress recalculation.                                                              |
| BR-HABIT-012 | Historical Record Preservation.                                                                                                |
| BR-HABIT-013 | Habit Deletion Confirmation: Habit deletion shall require simple confirmation and shall not require a typed confirmation word. |

#### 10.3.4 Habit Status Definitions

| Status    | Description                                       |
| --------- | ------------------------------------------------- |
| Active    | Currently tracked; completion conditions not met. |
| Completed | Defined completion conditions satisfied.          |

#### 10.3.5 Daily Completion Status Definitions

| Status              | Description                                 |
| ------------------- | ------------------------------------------- |
| Not Started         | No progress registered for a scheduled day. |
| Partially Completed | Partial progress toward daily target.       |
| Completed           | Daily target fulfilled.                     |

#### 10.3.6 Habit Progress Calculation Rules

Consider: daily completion performance; percentage of fully completed scheduled days; equal weighting per scheduled day; partial completion as distinct state; missed scheduled days as unsuccessful; unscheduled days excluded. The exact mathematical formula and numerical treatment of partial completion are defined in OW-DOC-03 (OW-DOC-03 §3.7).

#### 10.3.7 Schedule Modification Rules

When users modify their habit schedules:

1.  Preserve existing completion records.

2.  Evaluate historical dates using updated schedule.

3.  Exclude unscheduled dates from statistics/progress.

4.  Newly scheduled historical dates without records count as unsuccessful.

5.  Recalculate habit progress automatically.

#### 10.3.8 Acceptance Criteria (20)

1.  Unlimited habits can be created.

2.  Habit names, descriptions, targets, units, durations, start dates configurable.

3.  Habit subtasks can be created.

4.  Specific weekdays can be scheduled.

5.  Mandatory habits can be designated.

6.  Daily completion can be registered.

7.  Partial completion can be registered.

8.  Daily completion supports three approved states.

9.  Missing records on scheduled days count as unsuccessful.

10. Unscheduled days do not affect statistics/progress.

11. System tracks completed and partially completed days.

12. Habit progress calculated automatically.

13. Every scheduled day equal weight.

14. Habits support Active and Completed statuses.

15. Habit configurations editable.

16. Habit schedules modifiable.

17. Historical progress recalculated after schedule changes.

18. Existing completion records preserved.

19. Habits can be archived.

20. Habits and associated records can be deleted.

#### 10.3.9 Technical Definition Items

1.  Exact mathematical formula combining daily completion performance and completed scheduled days.

2.  Numerical representation of partial completion.

3.  Definition of habit completion conditions.

4.  Behavior when target quantity or duration changes.

5.  Historical schedule recalculation strategy.

6.  Habit archiving behavior and data retention.

7.  Habit deletion and associated record handling.

8.  Date and timezone management for daily tracking.

### 10.4 Task Management (TASK)

#### 10.4.1 Purpose

Define requirements and rules for creating, organizing, scheduling, completing, and managing personal tasks.

#### 10.4.2 Functional Requirements

A. Task Creation and Configuration

- TASK-001 — Task Creation: Unlimited personal tasks.

- TASK-002 — Task Information: Title, description, start date, due date, priority.

- TASK-003 — Task Priority: High, Medium, Low.

- TASK-004 — Task Scheduling: Assign to specific weekday.

- TASK-005 — Non-Recurring Tasks: No automatic recurrence.

B. Subtask Management

- TASK-006 — Subtask Creation: Unlimited subtasks per task.

- TASK-007 — Subtask Completion: Mark individual subtasks completed.

- TASK-008 — Automatic Task Completion: Task completes automatically when all subtasks completed.

- TASK-009 — Tasks Without Subtasks: Can be manually marked completed.

C. Task Status Management

- TASK-010 — Task Status: Not Started, Completed.

- TASK-011 — Automatic Status Updates: Update when all subtasks completed.

D. Task Editing and Deletion

- TASK-012 — Task Modification Restriction: No modification after creation, except approved reprogramming.

- TASK-013 — Overdue Task Reprogramming: Reprogram incomplete tasks.

- TASK-014 — Permanent Task Deletion: Permanent deletion, no recovery.

- TASK-015 — Associated Subtask Deletion: Delete associated subtasks when parent task deleted.

E. Task Organization and Visualization

- TASK-016 — Task Ordering: Chronological by scheduled dates.

- TASK-017 — Task Filtering: Completed / Pending.

- TASK-018 — List View: List view for tasks.

- TASK-019 — Weekly View: Weekly view organized by weekday.

- TASK-020 — Completed Tasks Section: Separate from pending.

F. Overdue Task Management

- TASK-021 — Automatic Overdue Task Rescheduling: Incomplete overdue tasks move to following calendar day.

- TASK-022 — Overdue Task Preservation: Preserve original info, priority, subtasks during reschedule.

- TASK-023 — Manual Task Reprogramming: Select new scheduled date for incomplete task.

G. Notifications and Statistics

- TASK-024 — Task Notification Restriction: No task-related reminders or overdue notifications.

- TASK-025 — Task Statistics Restriction: No dedicated task statistics/dashboards.

H. Date and Localization Management

- TASK-026 — Date Display Format: DD/MM/YYYY.

I. Task Ownership and Data Isolation

- TASK-027 — Individual Task Ownership: Associate each task with its user account.

- TASK-028 — Task Data Isolation: Users only access/manage their own tasks/subtasks.

#### 10.4.3 Business Rules

| ID          | Rule                                                                                                                         |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------- |
| BR-TASK-001 | Unlimited Tasks.                                                                                                             |
| BR-TASK-002 | Task Information.                                                                                                            |
| BR-TASK-003 | Priority Levels.                                                                                                             |
| BR-TASK-004 | Weekday Assignment.                                                                                                          |
| BR-TASK-005 | No Recurrence.                                                                                                               |
| BR-TASK-006 | Unlimited Subtasks.                                                                                                          |
| BR-TASK-007 | Automatic Completion.                                                                                                        |
| BR-TASK-008 | Manual Completion.                                                                                                           |
| BR-TASK-009 | Task Statuses: Not Started, Completed.                                                                                       |
| BR-TASK-010 | Task Modification Restriction.                                                                                               |
| BR-TASK-011 | Permanent Deletion.                                                                                                          |
| BR-TASK-012 | Associated Subtask Deletion.                                                                                                 |
| BR-TASK-013 | Chronological Ordering.                                                                                                      |
| BR-TASK-014 | Completion Filtering.                                                                                                        |
| BR-TASK-015 | Separate Completed Tasks.                                                                                                    |
| BR-TASK-016 | Automatic Overdue Rescheduling.                                                                                              |
| BR-TASK-017 | Manual Reprogramming.                                                                                                        |
| BR-TASK-018 | No Task Notifications.                                                                                                       |
| BR-TASK-019 | No Task Statistics.                                                                                                          |
| BR-TASK-020 | Date Format: DD/MM/YYYY.                                                                                                     |
| BR-TASK-021 | Individual Task Ownership.                                                                                                   |
| BR-TASK-022 | Task Deletion Confirmation: Task deletion shall require simple confirmation and shall not require a typed confirmation word. |

#### 10.4.4 Task Status Definitions

| Status      | Description                                             |
| ----------- | ------------------------------------------------------- |
| Not Started | Task not completed.                                     |
| Completed   | Completed manually or automatically after all subtasks. |

#### 10.4.5 Task Priority Definitions

| Priority | Description      |
| -------- | ---------------- |
| High     | High priority.   |
| Medium   | Normal priority. |
| Low      | Low priority.    |

#### 10.4.6 Task Management Rules

- Creation: Provide task info and assign weekday.

- Completion: No subtasks → manual; with subtasks → automatic when all completed; completed separate.

- Reprogramming: Overdue incomplete auto-move to next day; manual reprogramming allowed; does not authorize modifying other info.

- Deletion: Permanent; associated subtasks deleted; no recovery.

#### 10.4.7 Acceptance Criteria (24)

1.  Unlimited tasks created.

2.  Titles and descriptions defined.

3.  Start dates and due dates assigned.

4.  High/Medium/Low priorities assigned.

5.  Tasks assigned to specific weekdays.

6.  No automatic recurrence.

7.  Unlimited subtasks created.

8.  Individual subtasks marked completed.

9.  Tasks with subtasks auto-complete when all subtasks completed.

10. Tasks without subtasks manually completed.

11. Only Not Started and Completed statuses.

12. No task info modification after creation except approved reprogramming.

13. Tasks permanently deleted.

14. Deleting task deletes associated subtasks.

15. Tasks ordered chronologically.

16. Completed and pending tasks filtered.

17. List and weekly views available.

18. Completed tasks separate.

19. Incomplete overdue tasks auto-move to following day.

20. Incomplete tasks manually reprogrammed.

21. No task-related notifications.

22. No dedicated task statistics.

23. Task dates displayed DD/MM/YYYY.

24. Users cannot access other users' tasks/subtasks.

#### 10.4.8 Technical Definition Items

1.  Automatic overdue rescheduling and date transition rules.

2.  Handling start/due dates during rescheduling.

3.  Handling tasks whose weekday changes after auto-rescheduling.

4.  Subtask completion and parent status synchronization.

5.  Date/timezone management.

6.  Task and subtask deletion integrity.

7.  Performance for unlimited tasks/subtasks.

### 10.5 Vision Board (VISION)

#### 10.5.1 Purpose

Define functional requirements and business rules for creating, visualizing, editing, tracking, and deleting personal visual goals within Organized Week. Every visual goal is linked to an existing Goal, and its progress and status synchronize automatically from that Goal.

#### 10.5.2 Functional Requirements

A. Creation and Configuration

- VISION-001 — Visual Goal Creation: Authenticated users can create unlimited visual goals.

- VISION-002 — Visual Goal Information: Each visual goal contains Title, Description, Image, Target Date, Linked Goal.

- VISION-003 — Mandatory Image: Image mandatory for every visual goal.

- VISION-004 — Single Image: Exactly one image per visual goal.

- VISION-005 — Mandatory Goal Association: Every visual goal linked to an existing Goal owned by same user.

- VISION-006 — Goal Ownership Validation: Users may link only their own Goals.

- VISION-007 — No Priority: No priority levels.

- VISION-008 — No Subtasks: No subtasks.

- VISION-009 — Target Date Independence: Target Date independent from linked Goal deadline unless edited by user.

- VISION-010 — Mandatory and Optional Fields: Title, Image, Linked Goal mandatory. Description and Target Date optional.

B. Image Management

- VISION-011 — Supported Formats: JPG, PNG, WebP, GIF, SVG.

- VISION-012 — Maximum Size: 20 MB per image.

- VISION-013 — Automatic Compression: Applied automatically.

- VISION-014 — Image Replacement Only: Users may replace image; cannot remove independently from visual goal.

- VISION-015 — Device Upload Only: Upload only from user's device; URL upload excluded.

- VISION-016 — Image Deletion on Visual Goal Deletion: Deleting visual goal permanently deletes its image.

C. Carousel and Visualization

- VISION-017 — Main Carousel: Carousel for navigating visual goals.

- VISION-018 — Internal Image Viewer: In detail view, the single image is displayed in a carousel-style image viewer component containing the single associated image.

- VISION-019 — Configurable Autoplay: Automatic advancement configurable and may be disabled.

- VISION-020 — Ordering: Visual goals ordered by progress status.

- VISION-021 — No Filters or Search: Not provided in initial release.

- VISION-022 — Views: Carousel view and Grid view.

- VISION-023 — Completed Section: Completed visual goals displayed separately.

- VISION-024 — Date Format: DD/MM/YYYY.

D. Progress and Status

- VISION-025 — Automatic Progress: Obtained automatically from linked Goal.

- VISION-026 — No Manual Progress: Users cannot modify progress manually.

- VISION-027 — Statuses: Not Started, In Progress, Completed.

- VISION-028 — Status Synchronization: Progress and status synchronize with linked Goal.

- VISION-029 — Automatic Updates: Linked Goal progress/status changes automatically update visual goal.

- VISION-030 — Status Definitions: Mirror linked Goal: Not Started = 0%, In Progress = \>0% and \<100%, Completed = 100%.

E. Statistics

- VISION-031 — Statistics: Total visual goals, completed, in progress, overall completion percentage.

- VISION-032 — Overall Percentage: Equal-weight average of all visual goal progress values; 0% if none exist.

F. Editing and Deletion

- VISION-033 — Editing: Users may edit all visual goal fields, including Linked Goal, Title, Description, Image, Target Date.

- VISION-034 — Link Change Recalculation: Changing Linked Goal immediately recalculates progress/status from new Goal.

- VISION-035 — No Archiving: Visual goals not archived.

- VISION-036 — Permanent Deletion: Permanent with simple confirmation; no confirmation word required.

- VISION-037 — No Recovery: Deleted visual goals not recoverable.

- VISION-038 — Goal Preservation: Deleting visual goal does not delete/modify linked Goal.

- VISION-039 — Linked Goal Deletion Cascade: Permanently deleting linked Goal automatically and permanently deletes associated visual goal and image. Cascade also applies when Goals module data is reset through Settings.

G. Notifications and Localization

- VISION-040 — No Vision Board Notifications: No dedicated notifications.

- VISION-041 — Goals Notifications Unaffected: Goal notifications remain governed by Section 10.2.

- VISION-042 — Interface Language: Interface/system messages use language selected in Settings.

- VISION-043 — No Automatic Content Translation: User-created content not auto-translated.

- VISION-044 — Account Isolation: Each visual goal belongs exclusively to one account; no cross-account access.

#### 10.5.3 Business Rules

| ID            | Rule                                                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| BR-VISION-001 | Individual Ownership.                                                                                                               |
| BR-VISION-002 | Unlimited Visual Goals.                                                                                                             |
| BR-VISION-003 | Mandatory Goal Association: Existing Goal owned by same user.                                                                       |
| BR-VISION-004 | Mandatory Fields: Title, Image, Linked Goal mandatory; Description and Target Date optional.                                        |
| BR-VISION-005 | Single Image: Exactly one image per visual goal.                                                                                    |
| BR-VISION-006 | Formats: JPG, PNG, WebP, GIF, SVG.                                                                                                  |
| BR-VISION-007 | Max Size: 20 MB.                                                                                                                    |
| BR-VISION-008 | Compression: Automatic.                                                                                                             |
| BR-VISION-009 | Device Upload Only.                                                                                                                 |
| BR-VISION-010 | Replacement Only.                                                                                                                   |
| BR-VISION-011 | Autoplay Configurable.                                                                                                              |
| BR-VISION-012 | Ordering by Progress Status.                                                                                                        |
| BR-VISION-013 | No Filters/Search.                                                                                                                  |
| BR-VISION-014 | Views: Carousel and Grid.                                                                                                           |
| BR-VISION-015 | Completed Section.                                                                                                                  |
| BR-VISION-016 | Automatic Progress from Linked Goal.                                                                                                |
| BR-VISION-017 | No Manual Progress.                                                                                                                 |
| BR-VISION-018 | Status Sync.                                                                                                                        |
| BR-VISION-019 | Statuses: Not Started, In Progress, Completed.                                                                                      |
| BR-VISION-020 | Overall %: Equal-weight average.                                                                                                    |
| BR-VISION-021 | Empty Board: 0%.                                                                                                                    |
| BR-VISION-022 | Full Editing.                                                                                                                       |
| BR-VISION-023 | Link Change Recalculation.                                                                                                          |
| BR-VISION-024 | No Archiving.                                                                                                                       |
| BR-VISION-025 | Permanent Deletion: Simple confirmation.                                                                                            |
| BR-VISION-026 | No Recovery.                                                                                                                        |
| BR-VISION-027 | Cascade Image Deletion.                                                                                                             |
| BR-VISION-028 | Goal Preservation.                                                                                                                  |
| BR-VISION-029 | Cascade on Goal Deletion: Deleting linked Goal deletes visual goal and image; applies also via Settings data reset of Goals module. |
| BR-VISION-030 | No Vision Notifications.                                                                                                            |
| BR-VISION-031 | Interface Language.                                                                                                                 |
| BR-VISION-032 | No Automatic Translation.                                                                                                           |
| BR-VISION-033 | Data Isolation.                                                                                                                     |
| BR-VISION-034 | Date Format: DD/MM/YYYY.                                                                                                            |

#### 10.5.4 Acceptance Criteria (39)

1.  Unlimited visual goals can be created.

2.  Each contains Title, Description, Image, Target Date, Linked Goal.

3.  Title, Image, Linked Goal mandatory.

4.  Description and Target Date optional.

5.  Exactly one image per visual goal enforced.

6.  Every visual goal links to an existing Goal of same user.

7.  Linking another user's Goal blocked.

8.  No priority levels.

9.  No subtasks.

10. JPG, PNG, WebP, GIF, SVG accepted.

11. Images up to 20 MB accepted.

12. Automatic compression applied.

13. Images can be replaced, not independently removed.

14. Device-only upload enforced.

15. Main visual-goal carousel available.

16. Internal single-image carousel-style viewer available in detail view.

17. Autoplay configurable and disableable.

18. Ordering by progress status.

19. No filters or search.

20. Carousel and Grid views available.

21. Completed visual goals in separate section.

22. Progress obtained automatically from linked Goal.

23. Manual progress modification blocked.

24. Statuses Not Started, In Progress, Completed supported.

25. Progress/status synchronize with linked Goal.

26. Changing Linked Goal recalculates progress/status.

27. Statistics: total, completed, in progress, overall %.

28. Overall % equal-weight average.

29. All fields editable.

30. No archiving.

31. Permanent deletion with simple confirmation.

32. No recovery.

33. Deleting visual goal deletes image.

34. Deleting visual goal preserves linked Goal.

35. Deleting linked Goal cascades deletion of visual goal and image.

36. No Vision Board notifications generated.

37. Interface/messages use selected app language; user content not auto-translated.

38. Cross-account access blocked.

39. Dates displayed DD/MM/YYYY.

#### 10.5.5 Technical Definition Items

1.  SVG sanitization/security.

2.  Compression rules per format.

3.  Storage, replacement, and deletion cleanup.

4.  Transactional cascade deletion Goal → Visual Goal → Image, including Settings data reset of Goals.

5.  Synchronization triggers Goal → Visual Goal on progress/status change.

6.  Overall percentage calculation/performance.

7.  Autoplay preference persistence.

8.  Target Date/timezone handling.

9.  Concurrency handling on Goal change/delete.

10. Database/API-level data isolation.

### 10.6 User Settings (SETTINGS)

#### 10.6.1 Purpose

Define functional requirements for managing user profiles, application preferences, localization, appearance, notifications, personal data, and account-related settings. Provides a centralized interface to manage personal information and customize the application experience.

#### 10.6.2 Functional Requirements

A. Profile Management

- SETTINGS-001 — User Profile Information: View first name, last name, profile picture.

- SETTINGS-002 — Profile Name Restriction: Cannot change registered first or last name after registration.

- SETTINGS-003 — Profile Picture Management: Upload personal profile picture or select predefined avatar.

- SETTINGS-004 — Profile Picture Removal: Remove uploaded picture and select predefined avatar.

B. Language and Localization

- SETTINGS-005 — Application Language Selection: Select English or Spanish.

- SETTINGS-006 — Language Preference Persistence: Save in account and maintain across authenticated devices.

- SETTINGS-007 — Application Language Consistency: Display content in selected language for interface and supported system messages.

C. Regional Preferences

- SETTINGS-008 — Automatic Time Zone Detection: Detect time zone from device regional settings.

- SETTINGS-009 — Application Date Format: Display dates as DD/MM/YYYY.

D. Notification Preferences

- SETTINGS-010 — General Notification Preferences: Enable/disable optional application notifications.

- SETTINGS-011 — Push Notification Preferences: Enable/disable push independently.

- SETTINGS-012 — Mandatory Security Notifications: Deliver regardless of optional preferences.

E. Appearance Preferences

- SETTINGS-013 — Application Theme Selection: Light Mode and Dark Mode.

- SETTINGS-014 — Manual Theme Selection: Manually select preferred theme.

- SETTINGS-015 — Theme Preference Persistence: Save in account and maintain across authenticated devices.

F. Account Information

- SETTINGS-016 — Account Information Display: View registered email and basic account information.

- SETTINGS-017 — Account Settings Organization: Organize options into separate sections.

G. Application Data Management

- SETTINGS-018 — Selective Data Reset: Select individual modules whose personal data to reset.

- SETTINGS-019 — Data Reset Confirmation: Require exact word RESET before confirming.

- SETTINGS-020 — Selective Data Removal: Permanently remove selected module's associated personal data when confirmed. Note: Resetting the Goals module cascades to linked Vision Board visual goals and images per VISION-039.

- SETTINGS-021 — Data Reset Isolation: Does not delete account, profile, auth credentials, or personal configuration preferences.

- SETTINGS-022 — Preference Preservation: No option to reset application preferences to default values.

H. Account Deletion

- SETTINGS-023 — Account Deletion Access: Initiate permanent account deletion through Settings.

- SETTINGS-024 — Complete Account Data Deletion: Delete all associated personal information and application data, except legally retained info. Follows security and confirmation requirements in Authentication and Account Management.

I. Privacy and Device Information

- SETTINGS-025 — Active Device Information: Access currently authenticated devices; follows Authentication and Account Management requirements.

J. Settings Persistence

- SETTINGS-026 — Automatic Settings Persistence: Auto-save supported preference changes without explicit save action.

- SETTINGS-027 — Manual Settings Persistence: Explicit save action for operations requiring manual confirmation.

#### 10.6.3 Business Rules

| ID              | Rule                                                                                                                                                       |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BR-SETTINGS-001 | Immutable Profile Names.                                                                                                                                   |
| BR-SETTINGS-002 | Profile Picture Options: Uploaded image or predefined avatar.                                                                                              |
| BR-SETTINGS-003 | Supported Application Languages: English, Spanish.                                                                                                         |
| BR-SETTINGS-004 | Persistent Language Preference.                                                                                                                            |
| BR-SETTINGS-005 | Automatic Time Zone Detection.                                                                                                                             |
| BR-SETTINGS-006 | Standard Date Format: DD/MM/YYYY.                                                                                                                          |
| BR-SETTINGS-007 | Optional Notification Control.                                                                                                                             |
| BR-SETTINGS-008 | Independent Push Notification Control.                                                                                                                     |
| BR-SETTINGS-009 | Mandatory Security Notifications.                                                                                                                          |
| BR-SETTINGS-010 | Application Themes: Light and Dark with manual selection.                                                                                                  |
| BR-SETTINGS-011 | Persistent Theme Preference.                                                                                                                               |
| BR-SETTINGS-012 | Selective Data Reset: Modules selectable without deleting account.                                                                                         |
| BR-SETTINGS-013 | Data Reset Confirmation: Enter exact word RESET.                                                                                                           |
| BR-SETTINGS-014 | Preference Preservation.                                                                                                                                   |
| BR-SETTINGS-015 | No Data Export.                                                                                                                                            |
| BR-SETTINGS-016 | Account Deletion.                                                                                                                                          |
| BR-SETTINGS-017 | Account Deletion Consistency.                                                                                                                              |
| BR-SETTINGS-018 | Settings Organization.                                                                                                                                     |
| BR-SETTINGS-019 | Settings Persistence.                                                                                                                                      |
| BR-SETTINGS-020 | Vision Board Reset Isolation: Resetting the Vision Board module through Settings shall delete visual goals and their images while preserving linked Goals. |

#### 10.6.4 Settings Sections

The Settings interface is organized into the following sections:

1.  Profile: First name, last name, profile picture, predefined avatars.

2.  Language and Region: Application language, automatic time zone detection, date format.

3.  Notifications: General notification preferences, push notification preferences.

4.  Appearance: Light Mode, Dark Mode.

5.  Account: Registered email address, basic account information, active devices, account deletion.

6.  Data Management: Selective application data reset, reset confirmation.

#### 10.6.5 Acceptance Criteria (24)

1.  Users view first name, last name, profile picture.

2.  Cannot change registered first or last name.

3.  Can upload profile picture.

4.  Can select predefined avatar.

5.  Can change language between English and Spanish.

6.  Language preference persists across authenticated devices.

7.  Time zone detected automatically.

8.  Dates use DD/MM/YYYY.

9.  Can enable/disable optional notifications.

10. Can independently enable/disable push notifications.

11. Mandatory security notifications remain enabled.

12. Can manually select Light or Dark Mode.

13. Theme preference persists across authenticated devices.

14. Can view basic account information.

15. Settings organized into separate sections.

16. Can select individual modules for data reset.

17. Reset requires entering RESET.

18. Resetting module does not delete account info or preferences.

19. Cannot reset application preferences.

20. Cannot export personal data in initial release.

21. Can initiate permanent account deletion through Settings.

22. Account deletion follows approved authentication security requirements.

23. Can access active device information.

24. Supported preference changes saved per defined persistence behavior.

#### 10.6.6 Technical Definition Items

1.  Profile image storage/processing and avatar assets.

2.  Preference storage, sync across devices, and conflict handling.

3.  Automatic time zone detection implementation.

4.  Selective module data reset implementation, including module dependency cascades (e.g., Goals → Vision Board).

5.  Account deletion integration with Authentication and legal retention.

6.  Settings UI section routing and persistence behavior.

## 11. NON-FUNCTIONAL REQUIREMENTS

Identifier Prefix: NFR-  
Scope: Cross-cutting quality attributes for the initial release.

### 11.1 Purpose

Define the non-functional requirements governing security, performance, availability, reliability, compatibility, accessibility, maintainability, monitoring, testing, storage, localization, time zones, and notification delivery for Organized Week.

### 11.2 Security and Privacy

- NFR-001 — Transport Encryption: All client-server and service-to-service connections shall use HTTPS/TLS. Unencrypted transport shall not be permitted.

- NFR-002 — Encryption at Rest: Data stored in the database and image storage shall be encrypted at rest.

- NFR-003 — Security Standard: The application shall use OWASP Top 10 as a mandatory security reference.

- NFR-004 — Audit Logging: The system shall record audit logs for sensitive actions: login events, password changes, account deletion, and application data resets.

- NFR-005 — API Abuse Protection: The system shall apply general rate limiting per user and per IP address on API endpoints.

### 11.3 Performance and Scalability

- NFR-006 — Initial Application Load: The initial application load shall complete in less than 3 seconds under standard connection conditions.

- NFR-007 — API Response Time: Normal API operations shall respond in less than 1 second under expected MVP load.

- NFR-008 — Concurrent Users: The initial release shall support at least 1,000 concurrent authenticated users.

- NFR-009 — Image Upload and Compression: Image upload and automatic compression shall complete within 20 seconds for images up to 20 MB.

- NFR-010 — Pagination and Progressive Loading: Goals, Habits, Tasks, and Vision Board lists shall support pagination or progressive loading for unlimited user data.

### 11.4 Availability and Reliability

- NFR-011 — Availability: The application shall target 99.9% monthly availability.

- NFR-012 — Backup Frequency: Database backups shall be performed daily.

- NFR-013 — Recovery Point Objective: The maximum acceptable data loss shall be up to 24 hours.

- NFR-014 — Recovery Time Objective: The maximum acceptable recovery time shall be up to 8 hours.

- NFR-015 — Disaster Recovery: Backups shall be stored in a separate storage location. Full cross-region disaster recovery is not required for the initial release.

### 11.5 Compatibility and Responsiveness

- NFR-016 — Browser Compatibility: The application shall support the latest two versions of Chrome, Firefox, Safari, and Edge.

- NFR-017 — Device Support: The application shall support desktop, tablet, and mobile devices from 320 px viewport width.

- NFR-018 — Offline Operation: The application shall require an internet connection. Offline operation is not supported in the initial release.

### 11.6 Accessibility and Usability

- NFR-019 — Accessibility Baseline: The initial release shall follow basic accessibility best practices. Full keyboard-only navigation and screen-reader support are not required in the MVP.

- NFR-020 — Keyboard and Screen Reader Support: Full keyboard navigation and screen-reader support are not required in the initial release.

- NFR-021 — High Contrast and Font Size: The application shall provide high-contrast support and adjustable font size in addition to Light Mode and Dark Mode.

### 11.7 Maintainability, Monitoring, and Testing

- NFR-022 — Monitoring and Error Logging: The system shall use a production monitoring tool and centralized logs for error tracking.

- NFR-023 — CI/CD: The project shall use continuous integration and automated deployment.

- NFR-024 — Automated Testing: Automated unit and integration tests shall cover critical modules: Authentication, Goals, Vision Board, Habits, Tasks, and Settings.

- NFR-025 — Modular Architecture: The application shall be modular and maintainable per functional module.

### 11.8 Storage, Localization, and Time Zones

- NFR-026 — Total User Storage Limit: No total storage limit per user shall be enforced in the initial release.

- NFR-027 — Total Vision Board Image Storage: No total image storage limit per user shall be enforced. The per-image limit of 20 MB remains mandatory.

- NFR-028 — Localization: English and Spanish localization shall cover dates, numbers, interface text, and system messages.

- NFR-029 — Time Zone Handling: Data shall be stored in UTC and displayed in the user's detected time zone.

### 11.9 Notifications

- NFR-030 — Goal Notification Delivery: Goal-related push and in-app notifications shall be delivered in less than 1 minute from the triggering event.

### 11.10 Acceptance Criteria (30)

The Non-Functional Requirements module is acceptable when:

1.  All connections use HTTPS/TLS.

2.  Database and image storage are encrypted at rest.

3.  OWASP Top 10 is used as security reference.

4.  Audit logs record login events, password changes, account deletion, and data resets.

5.  API endpoints apply rate limiting per user/IP.

6.  Initial load is under 3 seconds.

7.  Normal API responses are under 1 second.

8.  The system supports at least 1,000 concurrent authenticated users.

9.  Image upload and compression complete within 20 seconds for images up to 20 MB.

10. Goals, Habits, Tasks, and Vision Board support pagination or progressive loading.

11. Monthly availability target is 99.9%.

12. Database backups run daily.

13. RPO is up to 24 hours.

14. RTO is up to 8 hours.

15. Backups are stored separately; full cross-region DR is not required for MVP.

16. Latest two versions of Chrome, Firefox, Safari, and Edge are supported.

17. Desktop, tablet, and mobile from 320 px are supported.

18. Offline operation is not supported and internet connection is required.

19. Basic accessibility best practices are followed.

20. Full keyboard and screen-reader support are not required in MVP.

21. High-contrast support and adjustable font size are available in addition to Light/Dark Mode.

22. Production monitoring and centralized error logs are in use.

23. CI/CD is implemented.

24. Automated unit and integration tests cover critical modules.

25. Architecture is modular per functional module.

26. No total user storage limit is enforced in MVP.

27. No total Vision Board image storage limit is enforced; 20 MB per image remains enforced.

28. English and Spanish localization covers dates, numbers, interface text, and system messages.

29. Data is stored in UTC and displayed in the user's detected time zone.

30. Goal notifications are delivered in less than 1 minute.

### 11.11 Technical Definition Items

The following implementation details are resolved in OW-DOC-03 (Phase 03 — System Design):

1.  TLS termination and certificate management.

2.  Encryption-at-rest implementation for database and image storage.

3.  Audit log schema, retention, and access control.

4.  Rate-limiting thresholds and implementation.

5.  Performance testing targets and load-testing strategy.

6.  Pagination/progressive loading implementation.

7.  Backup storage location and restore procedure.

8.  RPO/RTO verification and restore testing.

9.  Browser/device testing matrix.

10. High-contrast and font-size implementation.

11. Monitoring, logging, and alerting stack.

12. CI/CD pipeline design.

13. Automated test coverage scope and tooling.

14. Modular architecture boundaries.

15. UTC storage and user time-zone conversion strategy.

16. Notification delivery monitoring and latency verification.

## 12. USER STORIES

Identifier Prefix: US-\<MODULE\>-\<NNN\>  
Total User Stories: 130  
Status: APPROVED

### 12.1 Conventions

- Format: _As a \[role\], I want \[goal\], so that \[benefit\]._

- Each story references the Functional Requirements it implements and, where applicable, related Business Rules and Non-Functional Requirements.

- MVP priority (MoSCoW) is assigned in Section 17.

- All stories apply only to authenticated users unless explicitly stated.

### 12.2 Epic 1 — Authentication and Account Management (US-AUTH)

| ID          | User Story                                                                                                                                                           | Requirements                    |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| US-AUTH-001 | As a new user, I want to register with my email and password so that I can create my personal account.                                                               | AUTH-001                        |
| US-AUTH-002 | As a registered user, I want to log in with my email and password so that I can access my personal data.                                                             | AUTH-002                        |
| US-AUTH-003 | As a new or existing user, I want to register or log in with my Google account so that I can access the platform without creating a separate password.               | AUTH-003, AUTH-008              |
| US-AUTH-004 | As a new user registered with email and password, I want to receive a verification email so that I can confirm my address and activate access to protected features. | AUTH-004, AUTH-007              |
| US-AUTH-005 | As a user with an unverified account, I want to request a new verification email so that I can complete verification if the previous link expired.                   | AUTH-006                        |
| US-AUTH-006 | As a user requesting a password reset, I want to receive a reset link on my registered email so that I can regain access to my account.                              | AUTH-009                        |
| US-AUTH-007 | As a user with a valid password reset link, I want to set a new password so that I can recover access to my account.                                                 | AUTH-010                        |
| US-AUTH-008 | As an authenticated user, I want to change my password after confirming my current one so that I can keep my account secure.                                         | AUTH-013                        |
| US-AUTH-009 | As a Google-only user, I want to be directed to Google's account recovery so that I can recover access through the correct channel.                                  | AUTH-015                        |
| US-AUTH-010 | As an existing email/password user, I want to link my Google account after identity verification so that I can log in with either method.                            | AUTH-016, AUTH-017              |
| US-AUTH-011 | As a user, I want the system to prevent automatic merging of accounts so that my data is not mixed with another account's data.                                      | AUTH-017, BR-AUTH-023           |
| US-AUTH-012 | As a user selecting "Remember Me", I want my session to stay active for up to 30 days so that I don't have to log in every time.                                     | AUTH-018                        |
| US-AUTH-013 | As a user who leaves the app unused for seven consecutive days, I want my session to expire so that my account remains secure.                                       | AUTH-019                        |
| US-AUTH-014 | As a user, I want a maximum of three active authenticated devices so that unauthorized extra sessions cannot stay open.                                              | AUTH-020, AUTH-035              |
| US-AUTH-015 | As a user logging out, I want only my current session to terminate so that my other devices stay logged in.                                                          | AUTH-021                        |
| US-AUTH-016 | As a user, I want to view my currently authenticated devices so that I can monitor account activity.                                                                 | AUTH-032                        |
| US-AUTH-017 | As a user, I want to disconnect other devices so that I can remove sessions I no longer trust.                                                                       | AUTH-033, AUTH-034              |
| US-AUTH-018 | As a user logging in on a fourth device, I want to select which existing device to disconnect so that I stay within the device limit.                                | AUTH-035                        |
| US-AUTH-019 | As a user failing login ten consecutive times, I want a temporary restriction so that my account is protected against brute force.                                   | AUTH-023, AUTH-024              |
| US-AUTH-020 | As a user encountering suspicious automated activity, I want to see a CAPTCHA challenge so that malicious automated requests are blocked.                            | AUTH-025                        |
| US-AUTH-021 | As a user, I want security notifications on password changes and logins from unknown devices so that I can react quickly to unauthorized activity.                   | AUTH-026                        |
| US-AUTH-022 | As a user, I want to permanently delete my account by entering DELETE so that my account and data are removed.                                                       | AUTH-028, AUTH-029, BR-AUTH-029 |
| US-AUTH-023 | As a user, I want my unverified account to expire after 24 hours so that unused registrations do not persist.                                                        | AUTH-036, AUTH-037              |
| US-AUTH-024 | As a user, I want authentication emails to be sent in my selected language so that I understand the content in my preferred language.                                | AUTH-038, BR-AUTH-030           |
| US-AUTH-025 | As a user, I want my personal data isolated from other users so that only I can access it.                                                                           | AUTH-030, AUTH-031              |

### 12.3 Epic 2 — Goals and Progress Management (US-GOAL)

| ID          | User Story                                                                                                                                      | Requirements                           |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| US-GOAL-001 | As a user, I want to create unlimited personal goals so that I can track all my personal objectives.                                            | GOAL-001                               |
| US-GOAL-002 | As a user, I want to define name, description, start date, deadline, and priority for each goal so that I can describe and prioritize it.       | GOAL-002, GOAL-003, GOAL-005, GOAL-006 |
| US-GOAL-003 | As a user, I want to create goals without subtasks so that I can still track simple objectives.                                                 | GOAL-008, GOAL-020                     |
| US-GOAL-004 | As a user, I want to add unlimited subtasks and nested subtasks so that I can break down complex goals hierarchically.                          | GOAL-007, GOAL-009, GOAL-010           |
| US-GOAL-005 | As a user, I want to mark individual terminal subtasks as completed or incomplete so that I can track fine-grained progress.                    | GOAL-011                               |
| US-GOAL-006 | As a user, I want parent subtasks to auto-complete only when all their descendants are complete so that my hierarchy stays accurate.            | GOAL-012, GOAL-013                     |
| US-GOAL-007 | As a user, I want goal completion percentages calculated automatically from terminal subtasks so that progress is objective and consistent.     | GOAL-015, GOAL-016, GOAL-017, GOAL-019 |
| US-GOAL-008 | As a user, I want goal statuses to update automatically (Not Started, In Progress, Completed) so that I don't have to track them manually.      | GOAL-022, GOAL-023, GOAL-024, GOAL-025 |
| US-GOAL-009 | As a user, I want goals without subtasks to remain Not Started at 0% so that the empty state is clear.                                          | GOAL-020                               |
| US-GOAL-010 | As a user, I want progress to recalculate when a completed subtask is marked incomplete so that the status reflects my current reality.         | GOAL-021                               |
| US-GOAL-011 | As a user, I want to sort goals by deadline so that I can prioritize based on time.                                                             | GOAL-026                               |
| US-GOAL-012 | As a user, I want to filter goals by priority so that I can focus on the most important ones.                                                   | GOAL-027                               |
| US-GOAL-013 | As a user, I want to view general statistics so that I can see total goals, completed, in progress, and overall completion percentage.          | GOAL-028                               |
| US-GOAL-014 | As a user, I want a separate Completed Goals section so that I can review what I have finished.                                                 | GOAL-029                               |
| US-GOAL-015 | As a user, I want to permanently delete a goal so that I can remove objectives I no longer need.                                                | GOAL-032, GOAL-034, BR-GOAL-022        |
| US-GOAL-016 | As a user, I want associated subtasks and linked Vision Board visual goals to be deleted when a goal is deleted so that no orphan data remains. | GOAL-033, VISION-039                   |
| US-GOAL-017 | As a user, I want to be prevented from editing goals and subtasks after creation so that history remains consistent.                            | GOAL-030, GOAL-031, GOAL-014           |
| US-GOAL-018 | As a user, I want notifications for upcoming deadlines, goal completion, and overdue goals so that I stay informed.                             | GOAL-035                               |
| US-GOAL-019 | As a user, I want goal notifications delivered through in-app and push channels so that I receive them wherever I am.                           | GOAL-036, GOAL-037, GOAL-038           |

### 12.4 Epic 3 — Vision Board (US-VISION)

| ID            | User Story                                                                                                                                                        | Requirements                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| US-VISION-001 | As a user, I want to create unlimited visual goals so that I can visually represent all my aspirations.                                                           | VISION-001                                     |
| US-VISION-002 | As a user, I want to define title, description, image, target date, and linked Goal so that each visual goal is complete.                                         | VISION-002, VISION-010                         |
| US-VISION-003 | As a user, I want to link each visual goal mandatorily to an existing Goal of mine so that the Vision Board stays synchronized with my goals.                     | VISION-005, VISION-006                         |
| US-VISION-004 | As a user, I want to upload one mandatory image per visual goal so that the aspiration is visually represented.                                                   | VISION-003, VISION-004                         |
| US-VISION-005 | As a user, I want images uploaded from my device in JPG, PNG, WebP, GIF, or SVG up to 20 MB so that I have flexibility and can use my own images.                 | VISION-011, VISION-012, VISION-015             |
| US-VISION-006 | As a user, I want automatic image compression so that uploads stay fast and storage is efficient.                                                                 | VISION-013                                     |
| US-VISION-007 | As a user, I want to replace an existing image so that I can update my visual goal without recreating it.                                                         | VISION-014                                     |
| US-VISION-008 | As a user, I want to navigate visual goals in a carousel and grid view so that I can review my aspirations in different layouts.                                  | VISION-017, VISION-022                         |
| US-VISION-009 | As a user, I want carousel autoplay to be configurable and disableable so that I control the viewing experience.                                                  | VISION-019                                     |
| US-VISION-010 | As a user, I want visual goals ordered by progress status so that I see the ones needing attention first.                                                         | VISION-020                                     |
| US-VISION-011 | As a user, I want completed visual goals in a separate section so that I can review my achievements.                                                              | VISION-023                                     |
| US-VISION-012 | As a user, I want visual goal progress and status to synchronize automatically from the linked Goal so that I never maintain duplicate progress.                  | VISION-025, VISION-027, VISION-028, VISION-029 |
| US-VISION-013 | As a user, I want Vision Board statistics to show total, completed, in progress, and overall percentage so that I can see my progress overview.                   | VISION-031, VISION-032                         |
| US-VISION-014 | As a user, I want to edit all visual goal fields, including the linked Goal, so that I can keep the board accurate.                                               | VISION-033, VISION-034                         |
| US-VISION-015 | As a user, I want to permanently delete a visual goal with simple confirmation so that I can remove items I no longer want.                                       | VISION-036, VISION-037                         |
| US-VISION-016 | As a user, I want the linked Goal to remain when I delete its visual goal so that I don't lose goal data unintentionally.                                         | VISION-038                                     |
| US-VISION-017 | As a user, I want my visual goal and image deleted when its linked Goal is deleted so that no orphan visuals remain.                                              | VISION-039                                     |
| US-VISION-018 | As a user, I want Vision Board dates displayed in DD/MM/YYYY and interface messages in my language so that the experience is consistent with the rest of the app. | VISION-024, VISION-042                         |
| US-VISION-019 | As a user, I want my visual goals isolated to my account so that other users cannot see them.                                                                     | VISION-044                                     |

### 12.5 Epic 4 — Habit Management (US-HABIT)

| ID           | User Story                                                                                                                                                           | Requirements                                          |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| US-HABIT-001 | As a user, I want to create unlimited habits so that I can build multiple routines.                                                                                  | HABIT-001                                             |
| US-HABIT-002 | As a user, I want to configure name, description, target quantity, unit, duration, start date, and scheduled weekdays so that habits reflect what I want to achieve. | HABIT-002, HABIT-004                                  |
| US-HABIT-003 | As a user, I want to add subtasks to a habit so that I can track multi-step routines.                                                                                | HABIT-003                                             |
| US-HABIT-004 | As a user, I want to designate habits as mandatory so that I can distinguish critical routines.                                                                      | HABIT-005                                             |
| US-HABIT-005 | As a user, I want to register daily completion or partial completion so that my daily progress is recorded accurately.                                               | HABIT-006, HABIT-007, HABIT-008                       |
| US-HABIT-006 | As a user, I want to update a daily completion status so that corrections are possible.                                                                              | HABIT-009                                             |
| US-HABIT-007 | As a user, I want missed scheduled days to count as unsuccessful so that I have an honest performance record.                                                        | HABIT-011                                             |
| US-HABIT-008 | As a user, I want unscheduled days excluded from statistics so that my performance isn't distorted.                                                                  | HABIT-012                                             |
| US-HABIT-009 | As a user, I want habit progress calculated automatically with equal weight per scheduled day so that progress is fair and consistent.                               | HABIT-013, HABIT-014, HABIT-015, HABIT-016, HABIT-017 |
| US-HABIT-010 | As a user, I want habits to be Active or Completed so that the general status is clear.                                                                              | HABIT-018, HABIT-019                                  |
| US-HABIT-011 | As a user, I want to edit a habit's configuration so that I can adjust it as my routine changes.                                                                     | HABIT-020                                             |
| US-HABIT-012 | As a user, I want to modify scheduled weekdays so that the habit reflects my current schedule.                                                                       | HABIT-021                                             |
| US-HABIT-013 | As a user, I want historical progress recalculated after schedule changes while preserving existing records so that my history is not lost.                          | HABIT-022, HABIT-023                                  |
| US-HABIT-014 | As a user, I want to archive a habit so that I can hide habits I no longer track without deleting their history.                                                     | HABIT-024                                             |
| US-HABIT-015 | As a user, I want to delete a habit and its associated records so that I can remove data I no longer want.                                                           | HABIT-025                                             |

### 12.6 Epic 5 — Task Management (US-TASK)

| ID          | User Story                                                                                                                                | Requirements                 |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| US-TASK-001 | As a user, I want to create unlimited personal tasks so that I can organize my daily activities.                                          | TASK-001                     |
| US-TASK-002 | As a user, I want to define title, description, start date, due date, priority, and scheduled weekday so that each task has full context. | TASK-002, TASK-003, TASK-004 |
| US-TASK-003 | As a user, I want tasks to be non-recurring so that each task is treated as an individual activity.                                       | TASK-005                     |
| US-TASK-004 | As a user, I want to create unlimited subtasks so that I can split tasks into smaller steps.                                              | TASK-006                     |
| US-TASK-005 | As a user, I want to mark individual subtasks as completed so that I can track progress.                                                  | TASK-007                     |
| US-TASK-006 | As a user, I want tasks with subtasks to auto-complete when all subtasks are completed so that I don't have to close them manually.       | TASK-008, TASK-011           |
| US-TASK-007 | As a user, I want to manually complete tasks without subtasks so that simple tasks are easy to close.                                     | TASK-009                     |
| US-TASK-008 | As a user, I want tasks ordered chronologically by scheduled date so that I can see what's next.                                          | TASK-016                     |
| US-TASK-009 | As a user, I want to filter tasks by Completed or Pending so that I can focus on what's open.                                             | TASK-017                     |
| US-TASK-010 | As a user, I want list and weekly views so that I can review my tasks by chronology or by weekday.                                        | TASK-018, TASK-019           |
| US-TASK-011 | As a user, I want completed tasks in a separate section so that I can see my recent completions.                                          | TASK-020                     |
| US-TASK-012 | As a user, I want incomplete overdue tasks auto-moved to the following calendar day so that my schedule stays current.                    | TASK-021, TASK-022           |
| US-TASK-013 | As a user, I want to manually reprogram an incomplete task to a new date so that I can reschedule based on my judgment.                   | TASK-013, TASK-023           |
| US-TASK-014 | As a user, I want to permanently delete a task and its associated subtasks so that I can remove tasks I no longer want.                   | TASK-014, TASK-015           |
| US-TASK-015 | As a user, I want task information to be non-editable after creation (except reprogramming) so that historical data stays consistent.     | TASK-012                     |
| US-TASK-016 | As a user, I want task dates displayed in DD/MM/YYYY so that the format is consistent with the application.                               | TASK-026                     |
| US-TASK-017 | As a user, I want my tasks isolated to my account so that other users cannot access them.                                                 | TASK-027, TASK-028           |

### 12.7 Epic 6 — User Settings (US-SETTINGS)

| ID              | User Story                                                                                                                                    | Requirements               |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| US-SETTINGS-001 | As a user, I want to view my first name, last name, and profile picture so that I can confirm my profile information.                         | SETTINGS-001               |
| US-SETTINGS-002 | As a user, I want my first and last names to be immutable after registration so that my identity remains consistent.                          | SETTINGS-002               |
| US-SETTINGS-003 | As a user, I want to upload a personal profile picture or select a predefined avatar so that I can personalize my profile.                    | SETTINGS-003               |
| US-SETTINGS-004 | As a user, I want to remove my uploaded picture and select a predefined avatar so that I can change my profile picture.                       | SETTINGS-004               |
| US-SETTINGS-005 | As a user, I want to select English or Spanish as my application language so that the interface is in my preferred language.                  | SETTINGS-005, SETTINGS-007 |
| US-SETTINGS-006 | As a user, I want my language preference saved across devices so that I have a consistent experience everywhere.                              | SETTINGS-006               |
| US-SETTINGS-007 | As a user, I want automatic time zone detection so that dates and times align with my regional settings.                                      | SETTINGS-008               |
| US-SETTINGS-008 | As a user, I want dates displayed in DD/MM/YYYY throughout the application so that the format is consistent.                                  | SETTINGS-009               |
| US-SETTINGS-009 | As a user, I want to enable or disable optional notifications so that I receive only what I want.                                             | SETTINGS-010               |
| US-SETTINGS-010 | As a user, I want to independently enable or disable push notifications so that I control my push experience.                                 | SETTINGS-011               |
| US-SETTINGS-011 | As a user, I want mandatory security notifications delivered regardless of my preferences so that critical account events are never missed.   | SETTINGS-012               |
| US-SETTINGS-012 | As a user, I want to manually select Light Mode or Dark Mode so that I can choose my preferred appearance.                                    | SETTINGS-013, SETTINGS-014 |
| US-SETTINGS-013 | As a user, I want my theme preference saved across devices so that my theme follows me everywhere.                                            | SETTINGS-015               |
| US-SETTINGS-014 | As a user, I want to view my registered email and basic account information so that I can confirm account details.                            | SETTINGS-016               |
| US-SETTINGS-015 | As a user, I want settings organized into separate sections so that I can find options easily.                                                | SETTINGS-017               |
| US-SETTINGS-016 | As a user, I want to selectively reset individual module data so that I can clear one module without affecting others.                        | SETTINGS-018, SETTINGS-020 |
| US-SETTINGS-017 | As a user, I want data reset to require typing RESET so that I don't reset by accident.                                                       | SETTINGS-019               |
| US-SETTINGS-018 | As a user, I want data resets not to delete my account, profile, or preferences so that my configuration stays intact.                        | SETTINGS-021, SETTINGS-022 |
| US-SETTINGS-019 | As a user, I want to initiate permanent account deletion from Settings so that I can leave the platform with full control.                    | SETTINGS-023, SETTINGS-024 |
| US-SETTINGS-020 | As a user, I want to view my active devices from Settings so that I can monitor account activity.                                             | SETTINGS-025               |
| US-SETTINGS-021 | As a user, I want preference changes to auto-save where supported, and explicit save where required, so that I have a predictable experience. | SETTINGS-026, SETTINGS-027 |

### 12.8 Epic 7 — Cross-Cutting / Non-Functional Stories (US-NFR)

| ID         | User Story                                                                                                                                     | Requirements                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| US-NFR-001 | As a user, I want all connections encrypted with HTTPS/TLS so that my data is protected in transit.                                            | NFR-001                            |
| US-NFR-002 | As a user, I want my data and images encrypted at rest so that my private information is protected in storage.                                 | NFR-002                            |
| US-NFR-003 | As a user, I want sensitive actions recorded in audit logs so that account activity can be traced.                                             | NFR-004                            |
| US-NFR-004 | As a user, I want the application to load in less than 3 seconds so that I have a responsive experience.                                       | NFR-006                            |
| US-NFR-005 | As a user, I want normal API responses in less than 1 second so that interactions feel immediate.                                              | NFR-007                            |
| US-NFR-006 | As a user, I want pagination or progressive loading on Goals, Habits, Tasks, and Vision Board so that large lists remain fast.                 | NFR-010                            |
| US-NFR-007 | As a user, I want at least 99.9% monthly availability so that I can rely on the platform.                                                      | NFR-011                            |
| US-NFR-008 | As a user, I want daily backups so that my data can be restored if something goes wrong.                                                       | NFR-012, NFR-013, NFR-014, NFR-015 |
| US-NFR-009 | As a user, I want the application to work on recent Chrome, Firefox, Safari, and Edge versions so that I can use my usual browser.             | NFR-016                            |
| US-NFR-010 | As a user, I want support for desktop, tablet, and mobile from 320 px so that I can use the app on any device.                                 | NFR-017                            |
| US-NFR-011 | As a user, I want high-contrast support and adjustable font size in addition to Light/Dark Mode so that I can adapt the interface to my needs. | NFR-019, NFR-021                   |
| US-NFR-012 | As a user, I want my language applied to dates, numbers, interface text, and system messages so that my experience is fully localized.         | NFR-028                            |
| US-NFR-013 | As a user, I want dates stored in UTC and displayed in my time zone so that schedule-related data is consistent across locations.              | NFR-029                            |
| US-NFR-014 | As a user, I want goal notifications delivered in less than 1 minute so that reminders are timely.                                             | NFR-030                            |

### 12.9 Coverage Summary

| Epic        | Stories | FRs Covered                   |
| ----------- | ------- | ----------------------------- |
| US-AUTH     | 25      | AUTH-001 to AUTH-038          |
| US-GOAL     | 19      | GOAL-001 to GOAL-038          |
| US-VISION   | 19      | VISION-001 to VISION-044      |
| US-HABIT    | 15      | HABIT-001 to HABIT-025        |
| US-TASK     | 17      | TASK-001 to TASK-028          |
| US-SETTINGS | 21      | SETTINGS-001 to SETTINGS-027  |
| US-NFR      | 14      | NFR-001 to NFR-030 (selected) |
| Total       | 130     | All approved FRs and key NFRs |

### 12.10 Notes and Gaps

1.  Task notifications and statistics: Not represented as user stories because TASK-024 and TASK-025 explicitly exclude them.

2.  Vision Board notifications: Not represented because VISION-040 explicitly excludes them.

3.  Goal and Subtask editing: Not represented because GOAL-030, GOAL-031, and GOAL-014 exclude it.

4.  Task editing: Only reprogramming is represented (US-TASK-013), per TASK-012.

5.  Goal and subtask modification stories: Represented only as "prevented editing" (US-GOAL-017).

6.  Capacities and numeric thresholds (NFR-008, NFR-009, NFR-026, NFR-027) are implementation-level and tracked in Section 11, not separately storified.

## 13. USE CASES

Identifier Prefix: UC-\<MODULE\>-\<NNN\>  
Total Use Cases: 49  
Status: APPROVED

### 13.1 Conventions

Each use case includes Actor, Description, Preconditions, Main Flow, Alternative Flows, Postconditions, and Related Requirements.

### 13.2 Epic AUTH — Authentication and Account Management

UC-AUTH-001 — Register with Email and Password  
Actor: New User. Main Flow: open registration → enter first name, last name, email, password, confirm → validate password policy → validate email uniqueness → create account (Unverified) → send 15-minute verification link → notify user. Alternative Flows: A1) password policy violation; A2) email already registered. Postconditions: account Unverified, verification email sent. Related: AUTH-001, AUTH-004, AUTH-005, AUTH-012, AUTH-036, BR-AUTH-005, BR-AUTH-022.

UC-AUTH-002 — Verify Email  
Actor: Unverified User. Main Flow: open verification link → validate token and expiry → mark account Active → redirect to app. Alternatives: expired link (offer resend); invalid link. Related: AUTH-004 to AUTH-007.

UC-AUTH-003 — Login with Email and Password  
Actor: Registered User. Main Flow: enter credentials → validate → check active device count → create session (if \<3 devices). Alternatives: invalid credentials (increment counter); 10 failures (restriction); risk detected (CAPTCHA); unknown device (security notification); device limit reached (UC-AUTH-012). Related: AUTH-002, AUTH-023 to AUTH-026, BR-AUTH-017, BR-AUTH-019, BR-AUTH-020.

UC-AUTH-004 — Login or Register with Google  
Actor: New or Registered User. Main Flow: select "Continue with Google" → Google OAuth → receive verified email → create Active account or authenticate. Alternatives: linked to another account (no auto-link); device limit reached. Related: AUTH-003, AUTH-008, AUTH-017, BR-AUTH-004, BR-AUTH-023.

UC-AUTH-005 — Recover Password  
Actor: Registered User. Main Flow: request reset → 15-minute link → open link → new password → validate policy → update password → revoke all sessions. Alternatives: Google-only account (redirect to Google recovery); expired link; policy violation. Related: AUTH-009 to AUTH-015, BR-AUTH-007, BR-AUTH-012.

UC-AUTH-006 — Change Password  
Actor: Authenticated User. Main Flow: enter current and new password twice → validate current → validate policy → update password → revoke all sessions including Remember Me → send security notification. Alternatives: incorrect current password; policy violation. Related: AUTH-013, AUTH-014, AUTH-026, BR-AUTH-012, BR-AUTH-020.

UC-AUTH-007 — Link Google Account  
Actor: Authenticated Email/Password User. Main Flow: initiate linking → identity verification → validate Google account not linked to another account → link. Alternatives: verification fails; duplicate association. Related: AUTH-016, AUTH-017, BR-AUTH-023.

UC-AUTH-008 — Logout  
Actor: Authenticated User. Main Flow: select Logout → terminate current session only → redirect to login. Related: AUTH-021, BR-AUTH-013.

UC-AUTH-009 — View and Disconnect Active Devices  
Actor: Authenticated User. Main Flow: open Active Devices → list active devices → user selects device → confirm disconnection → terminate device's session → device must reauthenticate. Related: AUTH-032 to AUTH-034, BR-AUTH-014, BR-AUTH-015.

UC-AUTH-010 — Login Attempt Restriction  
Actor: System. Main Flow: detect tenth consecutive failure → apply 15-minute restriction → display informative message. Related: AUTH-023, AUTH-024, BR-AUTH-017, BR-AUTH-018.

UC-AUTH-011 — Delete Account  
Actor: Authenticated User. Main Flow: open Account Deletion → approved security verification (no additional password confirmation) → enter exact word DELETE → permanently delete account and associated data (except legal retention) → account Deleted. Alternatives: word not DELETE (blocked); security verification fails (aborted). Related: AUTH-028, AUTH-029, BR-AUTH-027, BR-AUTH-028, BR-AUTH-029.

UC-AUTH-012 — Enforce Device Limit on Fourth Login  
Actor: Registered User. Main Flow: fourth device attempts auth → display three active devices → user selects one to disconnect → terminate selected session → establish new session. Alternative: user cancels (auth aborted). Related: AUTH-020, AUTH-035, BR-AUTH-011, BR-AUTH-016.

UC-AUTH-013 — Expire Unverified Account  
Actor: System. Main Flow: periodic evaluation → 24 hours elapsed → permanently delete account. Related: AUTH-036, AUTH-037, BR-AUTH-025, BR-AUTH-026.

### 13.3 Epic GOAL — Goals and Progress Management

UC-GOAL-001 — Create Goal with Subtasks  
Actor: Authenticated User. Main Flow: enter goal info (name, description, start date, deadline, priority) → validate deadline ≥ start date → add subtasks (including nested) → save → compute initial progress and status. Alternative: deadline earlier than start date (blocked). Related: GOAL-001 to GOAL-007, GOAL-010, GOAL-015, GOAL-019, GOAL-022, GOAL-023.

UC-GOAL-002 — Create Goal without Subtasks  
Actor: Authenticated User. Main Flow: enter goal info → validate dates → submit without subtasks → create → status Not Started, progress 0%. Related: GOAL-008, GOAL-020, BR-GOAL-016.

UC-GOAL-003 — Mark Terminal Subtask Completed  
Actor: Authenticated User. Main Flow: mark terminal subtask completed → update status → evaluate parent subtasks (complete only when all descendants complete) → recalculate goal progress → update goal status. Related: GOAL-011 to GOAL-013, GOAL-015 to GOAL-017, GOAL-019, GOAL-023, GOAL-024.

UC-GOAL-004 — Mark Terminal Subtask Incomplete  
Actor: Authenticated User. Main Flow: mark completed terminal subtask incomplete → update → recalculate parent statuses → recalculate goal progress → recalculate goal status. Related: GOAL-021, BR-GOAL-018.

UC-GOAL-005 — Delete Goal  
Actor: Authenticated User. Main Flow: confirm permanent deletion → delete goal → delete associated subtasks and nested subtasks → delete any linked Vision Board visual goal and its image. Postcondition: no recovery. Related: GOAL-032 to GOAL-034, VISION-039, BR-GOAL-021, BR-GOAL-022, BR-VISION-029.

UC-GOAL-006 — View Goal Statistics  
Actor: Authenticated User. Main Flow: open statistics → display total goals, completed, in progress, overall % → open Completed Goals section. Related: GOAL-028, GOAL-029, BR-GOAL-025, BR-GOAL-026.

UC-GOAL-007 — Sort and Filter Goals  
Actor: Authenticated User. Main Flow: select sort by deadline → select priority filter → display filtered/sorted goals. Related: GOAL-026, GOAL-027, BR-GOAL-023, BR-GOAL-024.

UC-GOAL-008 — Receive Goal Notifications  
Actor: System. Main Flow: goal event (deadline approaching, completion, overdue) → generate in-app notification → generate push notification → deliver within \<1 minute. Related: GOAL-035 to GOAL-038, NFR-030, BR-GOAL-027, BR-GOAL-028.

### 13.4 Epic VISION — Vision Board

UC-VISION-001 — Create Visual Goal  
Actor: Authenticated User. Main Flow: enter title, optional description, optional target date → select existing Goal of their own → upload one image → validate format/size → compress → create visual goal and sync progress/status. Alternatives: unsupported format; image \>20 MB; another user's Goal (not selectable). Related: VISION-001 to VISION-006, VISION-010 to VISION-013, VISION-015, VISION-025, VISION-028.

UC-VISION-002 — Replace Image  
Actor: Authenticated User. Main Flow: open detail → select Replace Image → upload new image → validate/compress → replace previous. Alternative: unsupported/oversize. Related: VISION-014, VISION-015, BR-VISION-010.

UC-VISION-003 — Navigate Vision Board  
Actor: Authenticated User. Main Flow: open Vision Board → display carousel or grid → order by progress status → detail view shows single image in carousel-style viewer → autoplay per setting. Alternative: autoplay disabled (manual only). Related: VISION-017 to VISION-020, VISION-022.

UC-VISION-004 — Edit Visual Goal  
Actor: Authenticated User. Main Flow: open detail → edit fields (including linked Goal) → validate → recalculate progress/status if Goal changed → save. Related: VISION-033, VISION-034, BR-VISION-022, BR-VISION-023.

UC-VISION-005 — Delete Visual Goal  
Actor: Authenticated User. Main Flow: select Delete → simple confirmation dialog → confirm → delete visual goal and image → linked Goal unchanged. Alternative: cancel. Related: VISION-036 to VISION-038, BR-VISION-025 to BR-VISION-028.

UC-VISION-006 — Synchronize Progress from Linked Goal  
Actor: System. Main Flow: linked Goal progress/status changes → update visual goal progress/status → recalculate Vision Board overall %. Related: VISION-025, VISION-027 to VISION-029, VISION-032.

UC-VISION-007 — View Vision Board Statistics  
Actor: Authenticated User. Main Flow: open statistics → display total, completed, in progress, overall % → open Completed Visual Goals section. Related: VISION-023, VISION-031, VISION-032, BR-VISION-015, BR-VISION-020, BR-VISION-021.

### 13.5 Epic HABIT — Habit Management

UC-HABIT-001 — Create Habit with Schedule  
Actor: Authenticated User. Main Flow: enter name, description, target quantity/unit/duration, start date, scheduled weekdays → designate mandatory/optional → optionally add subtasks → save as Active. Related: HABIT-001 to HABIT-005, HABIT-018.

UC-HABIT-002 — Register Daily Completion  
Actor: Authenticated User. Main Flow: mark habit Completed for scheduled day → save record → recalculate daily stats → recalculate progress → update general status if conditions met. Related: HABIT-006, HABIT-007, HABIT-010, HABIT-013 to HABIT-017, HABIT-019.

UC-HABIT-003 — Register Partial Completion  
Actor: Authenticated User. Main Flow: mark Partially Completed → save → recalculate stats and progress with partial as distinct state. Related: HABIT-007 to HABIT-009, HABIT-015, HABIT-017.

UC-HABIT-004 — Modify Habit Schedule  
Actor: Authenticated User. Main Flow: open config → modify scheduled weekdays → preserve completion records → evaluate historical dates with updated schedule → exclude unscheduled historical dates → newly scheduled historical without records count as unsuccessful → recalculate historical progress. Related: HABIT-021 to HABIT-023, BR-HABIT-011, BR-HABIT-012.

UC-HABIT-005 — Archive Habit  
Actor: Authenticated User. Main Flow: select Archive → archive without deleting records. Related: HABIT-024.

UC-HABIT-006 — Delete Habit  
Actor: Authenticated User. Main Flow: select Delete → confirm → delete habit and associated records. Related: HABIT-025.

UC-HABIT-007 — View Habit Statistics  
Actor: Authenticated User. Main Flow: open statistics → display completed/partially completed/unsuccessful scheduled days → total fully completed days → calculated habit progress. Related: HABIT-013 to HABIT-015, BR-HABIT-005, BR-HABIT-006.

### 13.6 Epic TASK — Task Management

UC-TASK-001 — Create Task with Subtasks  
Actor: Authenticated User. Main Flow: enter title, description, start date, due date, priority, scheduled weekday → add subtasks → save as Not Started. Related: TASK-001 to TASK-006, TASK-010.

UC-TASK-002 — Complete Subtask (Auto-Complete Task)  
Actor: Authenticated User. Main Flow: mark subtask completed → update subtask → evaluate all subtasks completed → if all completed, mark task Completed. Related: TASK-007, TASK-008, TASK-011, BR-TASK-007.

UC-TASK-003 — Complete Task without Subtasks  
Actor: Authenticated User. Main Flow: mark task Completed → update status. Related: TASK-009, BR-TASK-008.

UC-TASK-004 — Reprogram Task Manually  
Actor: Authenticated User. Main Flow: select Reprogram → new scheduled date → update scheduled date → other fields unchanged. Related: TASK-013, TASK-023, BR-TASK-017, BR-TASK-010.

UC-TASK-005 — Auto-Reschedule Overdue Task  
Actor: System. Main Flow: detect incomplete overdue task → move to following calendar day → preserve original info, priority, subtasks. Related: TASK-021, TASK-022, BR-TASK-016.

UC-TASK-006 — Delete Task  
Actor: Authenticated User. Main Flow: confirm permanent deletion → delete task and all subtasks. Postcondition: no recovery. Related: TASK-014, TASK-015, BR-TASK-011, BR-TASK-012.

UC-TASK-007 — View Tasks  
Actor: Authenticated User. Main Flow: open Tasks → chronological ordering by scheduled date → select list or weekly view → filter by Completed/Pending → completed tasks in separate section. Related: TASK-016 to TASK-020, BR-TASK-013 to BR-TASK-015.

### 13.7 Epic SETTINGS — User Settings

UC-SETTINGS-001 — Update Profile Picture  
Actor: Authenticated User. Main Flow: open Profile → upload personal image or select predefined avatar → save → optional removal of uploaded image. Related: SETTINGS-001, SETTINGS-003, SETTINGS-004.

UC-SETTINGS-002 — Change Application Language  
Actor: Authenticated User. Main Flow: open Language and Region → select English or Spanish → auto-save → interface, system messages, dates, numbers, future authenticated devices reflect selected language. Related: SETTINGS-005 to SETTINGS-007, NFR-028, BR-SETTINGS-003, BR-SETTINGS-004.

UC-SETTINGS-003 — Change Theme  
Actor: Authenticated User. Main Flow: open Appearance → select Light or Dark → auto-save → apply across authenticated devices. Related: SETTINGS-013 to SETTINGS-015, BR-SETTINGS-010, BR-SETTINGS-011.

UC-SETTINGS-004 — Manage Notification Preferences  
Actor: Authenticated User. Main Flow: open Notifications → toggle general optional notifications → independently toggle push → auto-save → mandatory security notifications remain enabled. Related: SETTINGS-010 to SETTINGS-012, BR-SETTINGS-007 to BR-SETTINGS-009.

UC-SETTINGS-005 — Reset Module Data  
Actor: Authenticated User. Main Flow: open Data Management → select modules → confirm by typing RESET → permanently remove selected module's personal data → if Goals reset, linked Vision Board visual goals and images removed → account/profile/credentials/preferences preserved. Alternative: word not RESET (blocked). Related: SETTINGS-018 to SETTINGS-021, VISION-039, BR-SETTINGS-012 to BR-SETTINGS-014.

UC-SETTINGS-006 — Initiate Account Deletion from Settings  
Actor: Authenticated User. Main Flow: open Account → select Account Deletion → redirect to approved account deletion flow (UC-AUTH-011). Related: SETTINGS-023, SETTINGS-024.

UC-SETTINGS-007 — View Active Devices from Settings  
Actor: Authenticated User. Main Flow: open Account → display active devices → device management per UC-AUTH-009. Related: SETTINGS-025, AUTH-032 to AUTH-034.

### 13.8 Coverage Summary

| Epic        | Use Cases | Main FRs Covered                       |
| ----------- | --------- | -------------------------------------- |
| UC-AUTH     | 13        | AUTH-001 to AUTH-038                   |
| UC-GOAL     | 8         | GOAL-001 to GOAL-038                   |
| UC-VISION   | 7         | VISION-001 to VISION-044               |
| UC-HABIT    | 7         | HABIT-001 to HABIT-025                 |
| UC-TASK     | 7         | TASK-001 to TASK-028                   |
| UC-SETTINGS | 7         | SETTINGS-001 to SETTINGS-027           |
| Total       | 49        | All approved FRs covered at flow level |

### 13.9 Notes

1.  Use cases describe end-to-end flows that complement the individual user stories; each use case maps to one or more user stories and functional requirements.

2.  Cross-module cascades are captured in UC-GOAL-005, UC-VISION-006, and UC-SETTINGS-005.

3.  Section 16 (Traceability Matrix) links Use Cases ↔ User Stories ↔ Functional Requirements ↔ Business Rules ↔ Acceptance Criteria.

## 14. BUSINESS RULES CONSOLIDATION

Status: APPROVED  
Total Business Rules: 150

### 14.1 Purpose

Consolidate all business rules defined in the functional modules, validate consistency across modules, identify cross-module dependencies, and record the validated consolidated rule set.

### 14.2 Rule Inventory

| Module                                | Rule Prefix | Count |
| ------------------------------------- | ----------- | ----- |
| Authentication and Account Management | BR-AUTH     | 32    |
| Goals and Progress Management         | BR-GOAL     | 29    |
| Habit Management                      | BR-HABIT    | 13    |
| Task Management                       | BR-TASK     | 22    |
| Vision Board                          | BR-VISION   | 34    |
| User Settings                         | BR-SETTINGS | 20    |
| Total                                 |             | 150   |

Note: Business rules per module are documented inline in Section 10 (10.1.3, 10.2.3, 10.3.3, 10.4.3, 10.5.3, 10.6.3). This section consolidates and cross-validates them.

### 14.3 Cross-Cutting Business Rules

The following rules apply across all modules and are referenced by multiple functional areas:

| Rule                                   | Applies To                         | Cross-References                                                                  |
| -------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------- |
| User Data Isolation                    | All modules                        | BR-AUTH-031, BR-GOAL-001, BR-HABIT-001, BR-TASK-021, BR-VISION-001, BR-VISION-033 |
| Account Data Association               | All modules                        | BR-AUTH-032                                                                       |
| Account Status Required for Access     | All modules                        | BR-AUTH-021                                                                       |
| Individual Ownership                   | Goals, Habits, Tasks, Vision Board | BR-GOAL-001, BR-HABIT-001, BR-TASK-021, BR-VISION-001                             |
| Date Format DD/MM/YYYY                 | Tasks, Vision Board, Settings      | BR-TASK-020, BR-VISION-034, BR-SETTINGS-006                                       |
| Application Language (English/Spanish) | All modules                        | BR-SETTINGS-003, BR-SETTINGS-004, BR-AUTH-030                                     |
| Mandatory Security Notifications       | Settings, Authentication           | BR-SETTINGS-009, BR-AUTH-020                                                      |
| Maximum Active Devices (3)             | Authentication                     | BR-AUTH-011, BR-AUTH-016                                                          |
| Password Change Session Revocation     | Authentication                     | BR-AUTH-012, BR-AUTH-013, BR-AUTH-014                                             |

### 14.4 Cross-Module Dependencies

| Dependency                                     | Source Rule                      | Target Rule                                                          | Nature                                                  |
| ---------------------------------------------- | -------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------- |
| Goal deletion cascades to Vision Board         | BR-GOAL-022                      | BR-VISION-029                                                        | Cascade deletion of visual goal and image               |
| Vision Board progress sync from Goal           | BR-VISION-016, BR-VISION-018     | BR-GOAL-012, BR-GOAL-017                                             | Progress and status synchronization                     |
| Vision Board link change recalculation         | BR-VISION-023                    | BR-GOAL-012, BR-GOAL-017                                             | Recalculation on linked Goal change                     |
| Goals module reset cascades to Vision Board    | BR-SETTINGS-012, BR-SETTINGS-013 | BR-VISION-029                                                        | Cascade on module data reset                            |
| Vision Board reset isolation                   | BR-SETTINGS-020                  | BR-VISION-029                                                        | Vision reset deletes visual goals only, preserves Goals |
| Language preference affects auth emails        | BR-SETTINGS-003, BR-SETTINGS-004 | BR-AUTH-030                                                          | Authentication email localization                       |
| Security notifications bypass user preferences | BR-SETTINGS-009                  | BR-AUTH-020                                                          | Mandatory delivery                                      |
| Date format consistent across modules          | BR-SETTINGS-006                  | BR-TASK-020, BR-VISION-034                                           | Formatting consistency                                  |
| Data isolation enforced across modules         | BR-AUTH-031                      | BR-GOAL-001, BR-HABIT-001, BR-TASK-021, BR-VISION-001, BR-VISION-033 | Ownership and access control                            |
| Account status controls access                 | BR-AUTH-021                      | All modules                                                          | Active status required                                  |
| Device limit consistent with auth              | BR-AUTH-011                      | BR-AUTH-016                                                          | Same limit, two rules                                   |

### 14.5 Consistency Validation Results

All 150 rules were cross-validated for contradictions, overlaps, and dependencies.

Contradictions Found: None.

Validated Consistent Patterns:

- Progress calculation: Goals use terminal subtasks with equal weight; Vision Board inherits progress from Goal; Habits use scheduled days with equal weight; Tasks auto-complete on subtask completion. No conflict; each module has its own calculation model.

- Editing restrictions: Goals and subtasks are non-editable (BR-GOAL-019, BR-GOAL-020); Tasks are non-editable except reprogramming (BR-TASK-010); Vision Board is fully editable (BR-VISION-022); Habits are editable (BR-HABIT-011, BR-HABIT-012). Each restriction applies to its own module without conflict.

- Deletion cascades: Goal → subtasks + Vision Board (BR-GOAL-022); Task → subtasks (BR-TASK-012); Habit → associated records (HABIT-025); Account → all data (BR-AUTH-027). Consistent hierarchical cascade pattern.

- Notifications: Goals have in-app and push notifications (BR-GOAL-027, BR-GOAL-028); Tasks and Vision Board have none (BR-TASK-018, BR-VISION-030). Consistent with approved scope.

- Statistics: Goals, Habits, and Vision Board have statistics; Tasks have none (BR-TASK-019). Consistent with approved scope.

- Priority: Goals and Tasks have High/Medium/Low (BR-GOAL-006, BR-TASK-003); Vision Board has no priority (BR-VISION-007). Consistent with approved requirements.

- Statuses: Goal and Vision Board share Not Started/In Progress/Completed; Tasks use Not Started/Completed only; Habits use Active/Completed; Accounts use Active/Unverified/Deleted. Each status model is consistent within its module.

- Date format: DD/MM/YYYY consistently applied across Tasks, Vision Board, and Settings (BR-TASK-020, BR-VISION-034, BR-SETTINGS-006).

- Language: English and Spanish consistently applied; auth emails localized (BR-SETTINGS-003, BR-SETTINGS-004, BR-AUTH-030).

- Deletion confirmation: Only Account deletion requires typed DELETE (BR-AUTH-028) and Data Reset requires typed RESET (BR-SETTINGS-013). Goal, Task, Habit, and Vision Board deletions require simple confirmation (BR-GOAL-029, BR-TASK-022, BR-HABIT-013, BR-VISION-025). Consistent pattern.

### 14.6 Validation Summary

| Validation Area                             | Result |
| ------------------------------------------- | ------ |
| Cross-module contradictions                 | None   |
| Cross-module dependency consistency         | Passed |
| Cascade deletion consistency                | Passed |
| Progress/status synchronization consistency | Passed |
| Formatting/localization consistency         | Passed |
| Ownership/isolation consistency             | Passed |
| Deletion confirmation consistency           | Passed |

### 14.7 Open Items for System Design

The following business-rule-level questions were identified during consolidation and are transferred to OW-DOC-03 (Phase 03 — System Design):

1.  Habit subtask completion behavior: BR-HABIT-003 allows subtasks, but the effect of subtask completion on daily completion status, habit progress, or habit completion conditions is not specified at the business-rule level. Resolved in OW-DOC-03.

2.  Habit completion conditions: General habit status becomes Completed when completion conditions are satisfied (HABIT-019), but those conditions are defined numerically in OW-DOC-03.

3.  Habit progress mathematical formula: The combination of daily completion performance and percentage of completed scheduled days is defined precisely in OW-DOC-03.

4.  Goal archiving: Not supported by approved requirements; confirmed as not intended.

5.  Task archiving: Not supported by approved requirements; confirmed as not intended.

## 15. ACCEPTANCE CRITERIA CONSOLIDATION

Status: APPROVED  
Total Acceptance Criteria: 208 (200 module-level + 8 global cross-cutting)

### 15.1 Purpose

Consolidate all acceptance criteria defined in the Functional and Non-Functional Requirements, validate consistency across modules, confirm coverage, and record the global cross-cutting acceptance criteria.

### 15.2 Acceptance Criteria Inventory

| Module                                | Criteria Count | Location       |
| ------------------------------------- | -------------- | -------------- |
| Authentication and Account Management | 34             | Section 10.1.5 |
| Goals and Progress Management         | 29             | Section 10.2.6 |
| Habit Management                      | 20             | Section 10.3.8 |
| Task Management                       | 24             | Section 10.4.7 |
| Vision Board                          | 39             | Section 10.5.4 |
| User Settings                         | 24             | Section 10.6.5 |
| Non-Functional Requirements           | 30             | Section 11.10  |
| Total Module-Level Criteria           | 200            |                |
| Global Cross-Cutting Criteria         | 8              | Section 15.4   |

Note: The module-level acceptance criteria in each section remain the authoritative source. This section provides the consolidated inventory, cross-validation, and global acceptance criteria that apply across modules.

### 15.3 Cross-Module Consistency Validation

All 200 module-level acceptance criteria were cross-validated for:

- Contradictions between modules.

- Overlaps that could cause conflicting test expectations.

- Coverage gaps in cross-module dependencies.

Contradictions Found: None.

Cross-Module Dependencies Validated:

| Dependency                                  | Criteria Involved                                                     | Result     |
| ------------------------------------------- | --------------------------------------------------------------------- | ---------- |
| Goal deletion cascades to Vision Board      | Goals AC \#21, \#22; Vision AC \#35                                   | Consistent |
| Vision Board progress from Goal             | Vision AC \#22, \#25, \#26; Goals AC \#13, \#18                       | Consistent |
| Goals module reset cascades to Vision Board | Settings AC \#16, \#18; Vision AC \#35                                | Consistent |
| Language used in auth emails                | Auth AC \#27; Settings AC \#5, \#6; NFR AC \#28                       | Consistent |
| Security notifications mandatory            | Auth AC \#28, \#29; Settings AC \#11                                  | Consistent |
| Date format DD/MM/YYYY                      | Task AC \#23; Vision AC \#39; Settings AC \#8                         | Consistent |
| Data isolation across modules               | Auth AC \#34; Goals AC \#29; Task AC \#24; Vision AC \#38; NFR AC \#1 | Consistent |
| Account status Active required for access   | Auth AC \#26, \#33; all module access criteria                        | Consistent |
| Device limit enforcement                    | Auth AC \#15, \#19; Settings AC \#23                                  | Consistent |
| Notification delivery                       | Goals AC \#27, \#28; Task AC \#21; Vision AC \#36; NFR AC \#30        | Consistent |

Coverage Gaps: None. Every approved Functional Requirement has at least one acceptance criterion. Every approved Non-Functional Requirement has at least one acceptance criterion.

### 15.4 Global Cross-Cutting Acceptance Criteria

The following acceptance criteria apply globally across all modules and complement the module-level criteria.

AC-GLOBAL-001 — Data Isolation  
Every module shall prevent any user from accessing, modifying, or deleting data belonging to another user account.

AC-GLOBAL-002 — Active Account Required  
No module shall allow access to protected features unless the user's account is in Active status.

AC-GLOBAL-003 — Language Consistency  
Interface text, system messages, dates, numbers, and supported notifications shall use the user's selected language (English or Spanish) consistently across all modules.

AC-GLOBAL-004 — Date Format Consistency  
All user-facing dates across all modules shall be displayed in DD/MM/YYYY format.

AC-GLOBAL-005 — Time Zone Handling  
All date- and time-related operations shall be stored in UTC and displayed in the user's detected time zone.

AC-GLOBAL-006 — Security Notification Delivery  
Mandatory security notifications shall be delivered regardless of optional notification preferences and shall not be disabled by user settings.

AC-GLOBAL-007 — Permanent Deletion Confirmation  
Account deletion shall require the exact word DELETE. Data reset shall require the exact word RESET. No other deletion operation shall require a typed confirmation word.

AC-GLOBAL-008 — Encryption Requirement  
All connections shall use HTTPS/TLS, and all data at rest (database and image storage) shall be encrypted.

### 15.5 Consolidated Acceptance Baseline

| Type                             | Count |
| -------------------------------- | ----- |
| Functional module-level criteria | 170   |
| Non-Functional criteria          | 30    |
| Global cross-cutting criteria    | 8     |
| Total Acceptance Baseline        | 208   |

## 16. REQUIREMENTS TRACEABILITY MATRIX

Status: APPROVED

### 16.1 Purpose

Provide a complete, verifiable traceability matrix that:

- Links each functional requirement to its user story, use case, business rule(s), and acceptance criteria.

- Links each non-functional requirement to its user story and acceptance criteria.

- Links each global cross-cutting acceptance criterion to its source requirements and rules.

- Confirms forward and backward coverage.

- Identifies any requirement without full downstream coverage.

- Confirms alignment between project objectives and delivered functionality.

### 16.2 Traceability Model

Forward chain: Project Objective → Module → Functional / Non-Functional Requirement → User Story → Use Case → Business Rule → Acceptance Criterion → Design Element (OW-DOC-03) → Test Case (OW-DOC-05).

Backward chain: Test Case (OW-DOC-05) → Design Element (OW-DOC-03) → Acceptance Criterion → Business Rule → Use Case → User Story → Requirement → Module → Project Objective.

Total tracked items:

| Type                                     | Count               |
| ---------------------------------------- | ------------------- |
| Project Objectives                       | 10 (OW-DOC-01 §4.2) |
| Functional Requirements                  | 200                 |
| Non-Functional Requirements              | 30                  |
| User Stories                             | 130                 |
| Use Cases                                | 49                  |
| Business Rules                           | 150                 |
| Module-Level Acceptance Criteria         | 200                 |
| Global Cross-Cutting Acceptance Criteria | 8                   |
| Total Acceptance Criteria                | 208                 |

### 16.3 Module-Level Forward Traceability (Summary)

The complete forward traceability matrix (FR ↔ US ↔ UC ↔ BR ↔ AC) is maintained per module and follows the patterns below. Each FR maps to at least one User Story, one or more Business Rules, and one Acceptance Criterion. Full per-FR mappings:

Authentication (AUTH-001 to AUTH-038):

- All 38 FRs map to 25 User Stories (US-AUTH-001 to US-AUTH-025), 13 Use Cases (UC-AUTH-001 to UC-AUTH-013), 32 Business Rules (BR-AUTH-001 to BR-AUTH-032), and 34 Acceptance Criteria.

- AUTH-022 (Protected Access) is a cross-cutting rule validated through BR-AUTH-021 rather than a dedicated AC (tested in OW-DOC-05).

Goals (GOAL-001 to GOAL-038):

- All 38 FRs map to 19 User Stories (US-GOAL-001 to US-GOAL-019), 8 Use Cases (UC-GOAL-001 to UC-GOAL-008), 29 Business Rules (BR-GOAL-001 to BR-GOAL-029), and 29 Acceptance Criteria.

Habits (HABIT-001 to HABIT-025):

- All 25 FRs map to 15 User Stories (US-HABIT-001 to US-HABIT-015), 7 Use Cases (UC-HABIT-001 to UC-HABIT-007), 13 Business Rules (BR-HABIT-001 to BR-HABIT-013), and 20 Acceptance Criteria.

Tasks (TASK-001 to TASK-028):

- All 28 FRs map to 17 User Stories (US-TASK-001 to US-TASK-017), 7 Use Cases (UC-TASK-001 to UC-TASK-007), 22 Business Rules (BR-TASK-001 to BR-TASK-022), and 24 Acceptance Criteria.

Vision Board (VISION-001 to VISION-044):

- All 44 FRs map to 19 User Stories (US-VISION-001 to US-VISION-019), 7 Use Cases (UC-VISION-001 to UC-VISION-007), 34 Business Rules (BR-VISION-001 to BR-VISION-034), and 39 Acceptance Criteria.

- VISION-041 (Goals Notifications Unaffected) is a cross-reference FR validated through Goals ACs 27 and 28.

User Settings (SETTINGS-001 to SETTINGS-027):

- All 27 FRs map to 21 User Stories (US-SETTINGS-001 to US-SETTINGS-021), 7 Use Cases (UC-SETTINGS-001 to UC-SETTINGS-007), 20 Business Rules (BR-SETTINGS-001 to BR-SETTINGS-020), and 24 Acceptance Criteria.

### 16.4 Non-Functional Requirements Traceability (Summary)

All 30 NFRs (NFR-001 to NFR-030) map to 14 User Stories (US-NFR-001 to US-NFR-014) and 30 Acceptance Criteria (Section 11.10). NFRs without a dedicated user story (e.g., NFR-008 concurrency, NFR-026/027 storage limits) are implementation-level capacities traced directly to acceptance criteria.

### 16.5 Global Cross-Cutting Acceptance Criteria Traceability

| Global AC     | Source Requirements                                                                 | Source Business Rules                                                               |
| ------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| AC-GLOBAL-001 | AUTH-030, AUTH-031, GOAL-001, HABIT-001, TASK-027, TASK-028, VISION-001, VISION-044 | BR-AUTH-031, BR-GOAL-001, BR-HABIT-001, BR-TASK-021, BR-VISION-001, BR-VISION-033   |
| AC-GLOBAL-002 | AUTH-022, AUTH-027                                                                  | BR-AUTH-021                                                                         |
| AC-GLOBAL-003 | AUTH-038, SETTINGS-005, SETTINGS-007, NFR-028                                       | BR-AUTH-030, BR-SETTINGS-003, BR-SETTINGS-004                                       |
| AC-GLOBAL-004 | TASK-026, VISION-024, SETTINGS-009                                                  | BR-TASK-020, BR-VISION-034, BR-SETTINGS-006                                         |
| AC-GLOBAL-005 | NFR-029, SETTINGS-008                                                               | BR-SETTINGS-005                                                                     |
| AC-GLOBAL-006 | AUTH-026, SETTINGS-012                                                              | BR-AUTH-020, BR-SETTINGS-009                                                        |
| AC-GLOBAL-007 | AUTH-028, SETTINGS-019, GOAL-032, TASK-014, HABIT-025, VISION-036                   | BR-AUTH-028, BR-SETTINGS-013, BR-GOAL-029, BR-TASK-022, BR-HABIT-013, BR-VISION-025 |
| AC-GLOBAL-008 | NFR-001, NFR-002                                                                    | —                                                                                   |

### 16.6 Cross-Module Dependency Traceability

| Dependency                                | Source Requirement / Rule                                    | Target Requirement / Rule                            |
| ----------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------- |
| Goal deletion → Vision Board cascade      | GOAL-033, BR-GOAL-022                                        | VISION-039, BR-VISION-029                            |
| Goal progress → Vision Board sync         | GOAL-015, GOAL-023, BR-GOAL-012, BR-GOAL-017                 | VISION-025, VISION-028, BR-VISION-016, BR-VISION-018 |
| Vision Board link change → recalc         | VISION-034, BR-VISION-023                                    | GOAL-015, GOAL-023                                   |
| Goals module reset → Vision Board cascade | SETTINGS-020, BR-SETTINGS-012, BR-SETTINGS-020               | VISION-039, BR-VISION-029                            |
| Language preference → Auth emails         | SETTINGS-005, SETTINGS-006, BR-SETTINGS-003, BR-SETTINGS-004 | AUTH-038, BR-AUTH-030                                |
| Security notifications bypass preferences | SETTINGS-012, BR-SETTINGS-009                                | AUTH-026, BR-AUTH-020                                |
| Date format consistency                   | SETTINGS-009, BR-SETTINGS-006                                | TASK-026, BR-TASK-020; VISION-024, BR-VISION-034     |
| Account status controls access            | AUTH-027, BR-AUTH-021                                        | AUTH-022; all module access criteria                 |
| Device limit enforcement                  | AUTH-020, AUTH-035, BR-AUTH-011, BR-AUTH-016                 | SETTINGS-025                                         |
| Data isolation                            | AUTH-030, AUTH-031, BR-AUTH-031                              | All modules                                          |

### 16.7 Coverage Analysis

Functional Coverage:

| Module   | FRs | FRs with Direct AC | FRs with BR-only Validation | FRs with No AC |
| -------- | --- | ------------------ | --------------------------- | -------------- |
| AUTH     | 38  | 36                 | 2 (AUTH-015, AUTH-022)      | 0              |
| GOAL     | 38  | 38                 | 0                           | 0              |
| HABIT    | 25  | 25                 | 0                           | 0              |
| TASK     | 28  | 28                 | 0                           | 0              |
| VISION   | 44  | 43                 | 1 (VISION-041)              | 0              |
| SETTINGS | 27  | 27                 | 0                           | 0              |
| Total    | 200 | 197                | 3                           | 0              |

Non-Functional Coverage: All 30 NFRs have at least one direct acceptance criterion. 19 NFRs have a dedicated user story; the remaining 11 are implementation-level capacities traced to ACs.

User Story Coverage:

| Metric                                        | Value |
| --------------------------------------------- | ----- |
| Total user stories                            | 130   |
| User stories linked to at least one FR or NFR | 130   |
| User stories linked to at least one UC        | 100   |
| User stories linked to at least one BR        | 118   |
| Orphan user stories                           | 0     |

Use Case Coverage: 49 of 49 linked to at least one FR; 0 orphan use cases.

Business Rule Coverage: 150 of 150 rules linked to at least one FR and at least one AC (with BR-AUTH-001 and BR-AUTH-002 counted as covered indirectly through multiple FRs/ACs).

### 16.8 Gap Analysis

Requirements without full downstream chain:

| Item       | Status          | Note                                                                                           |
| ---------- | --------------- | ---------------------------------------------------------------------------------------------- |
| AUTH-015   | No dedicated AC | BR-AUTH-008 provides rule-level validation. Test case to be authored in OW-DOC-05.             |
| AUTH-022   | No dedicated AC | BR-AUTH-021 and AUTH-027 provide rule-level validation. Test case to be authored in OW-DOC-05. |
| VISION-041 | No dedicated AC | Cross-reference requirement; verified through GOAL ACs 27 and 28.                              |

Downstream extension: Design elements are traced in OW-DOC-03; test cases are traced in OW-DOC-05.

### 16.9 Requirements-to-Objectives Alignment

| Project Objective (OW-DOC-01 §4.2)              | Covered By                                 |
| ----------------------------------------------- | ------------------------------------------ |
| 1. Goal creation and progress tracking          | GOAL-001 to GOAL-038                       |
| 2. Visual representations of aspirations        | VISION-001 to VISION-044                   |
| 3. Habit creation, scheduling, and tracking     | HABIT-001 to HABIT-025                     |
| 4. Daily task organization                      | TASK-001 to TASK-028                       |
| 5. Overview of personal activities and progress | GOAL-028, VISION-031, HABIT-013, HABIT-014 |
| 6. Secure individual user accounts              | AUTH-001 to AUTH-038                       |
| 7. English and Spanish interfaces               | SETTINGS-005 to SETTINGS-007, NFR-028      |
| 8. Responsive usability                         | NFR-016, NFR-017                           |
| 9. Modular and maintainable architecture        | NFR-025                                    |
| 10. Preparation for expansion                   | NFR-025; TDI transfer to OW-DOC-03         |

All 10 project objectives have confirmed coverage.

## 17. MVP PRIORITIZATION

Status: APPROVED  
Methodology: MoSCoW (Must Have, Should Have, Could Have, Won't Have)

### 17.1 Purpose

Define the MVP delivery priorities for Organized Week using the MoSCoW method, justify non-Must classifications, establish MVP exit criteria, and provide a clear transition from Phase 02 to Phase 03.

### 17.2 MoSCoW Definitions

| Category             | Definition                                                                                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Must Have            | Required for the MVP to be considered viable and complete. Non-delivery invalidates the MVP.                                                                                                   |
| Should Have          | Important and expected in the MVP if schedule permits; workarounds exist if not delivered.                                                                                                     |
| Could Have           | Desirable; implemented only if there is schedule slack within the MVP.                                                                                                                         |
| Won't Have (for MVP) | Explicitly excluded from the MVP milestone. Remains in the approved initial release scope for delivery after the MVP milestone, or is excluded from the initial release entirely where stated. |

### 17.3 Relationship to Scope

MoSCoW prioritization refines the delivery order within the approved initial release scope (OW-DOC-01 §5.1). It does not remove requirements from the approved scope. Items classified as Won't Have for MVP remain in scope for delivery after the MVP milestone unless otherwise noted.

Out-of-scope items (OW-DOC-01 §5.2) are outside this prioritization and remain excluded from the initial release entirely.

### 17.4 Module-Level Prioritization

Authentication and Account Management (AUTH):

- Must Have: AUTH-001, AUTH-002, AUTH-004, AUTH-005, AUTH-006, AUTH-007, AUTH-009, AUTH-010, AUTH-011, AUTH-012, AUTH-013, AUTH-014, AUTH-015, AUTH-018, AUTH-019, AUTH-020, AUTH-021, AUTH-022, AUTH-023, AUTH-024, AUTH-025, AUTH-026, AUTH-027, AUTH-028, AUTH-029, AUTH-030, AUTH-031, AUTH-032, AUTH-033, AUTH-034, AUTH-035, AUTH-036, AUTH-037, AUTH-038.

- Should Have: AUTH-003, AUTH-008 (Google authentication — email/password is core; Google auth included if schedule permits).

- Won't Have (for MVP): AUTH-016, AUTH-017 (account linking and duplicate account protection — deferred to post-MVP within initial release scope).

Goals and Progress Management (GOAL):

- Must Have: GOAL-001 to GOAL-036, GOAL-038.

- Should Have: GOAL-037 (push notifications — in-app notifications cover the MVP user need).

Habit Management (HABIT):

- Must Have: HABIT-001 to HABIT-023, HABIT-025. (HABIT-003 Habit Subtasks is Must Have per Product Owner decision.)

- Could Have: HABIT-024 (habit archiving — delete provides sufficient user control in MVP).

Task Management (TASK):

- Must Have: TASK-001 to TASK-028. All Task requirements are Must Have.

Vision Board (VISION):

- Must Have: VISION-001 to VISION-018, VISION-020 to VISION-044. (VISION-022 Carousel and Grid Views both in MVP per Product Owner decision.)

- Could Have: VISION-019 (configurable autoplay — manual carousel navigation is sufficient).

User Settings (SETTINGS):

- Must Have: SETTINGS-001 to SETTINGS-027. All Settings requirements are Must Have.

### 17.5 Cross-Cutting Prioritization

Non-Functional Requirements (NFR):

- Must Have: NFR-001 to NFR-017, NFR-019, NFR-021 to NFR-030.

- Won't Have (for MVP): NFR-018 (offline operation — excluded from initial release per approved text); NFR-020 (full keyboard/screen-reader support — excluded from initial release per approved text).

Business Rules (BR): All 150 approved business rules are Must Have for the MVP.

Acceptance Criteria (AC): Must Have for all criteria associated with Must Have requirements, plus all 8 global cross-cutting criteria.

### 17.6 Prioritized Inventory Summary

| Type                                     | Must Have | Should Have | Could Have | Won't Have (for MVP) | Total |
| ---------------------------------------- | --------- | ----------- | ---------- | -------------------- | ----- |
| Functional Requirements                  | 191       | 3           | 2          | 2                    | 200   |
| Non-Functional Requirements              | 28        | 0           | 0          | 2                    | 30    |
| Business Rules                           | 150       | 0           | 0          | 0                    | 150   |
| Module-Level Acceptance Criteria         | ~191      | ~3          | ~2         | ~2                   | 200   |
| Global Cross-Cutting Acceptance Criteria | 8         | 0           | 0          | 0                    | 8     |

### 17.7 Non-Must Items Summary

| ID         | Item                                | Classification       | Reason                                                         |
| ---------- | ----------------------------------- | -------------------- | -------------------------------------------------------------- |
| AUTH-003   | Google Authentication               | Should Have          | Email/password is core; Google auth added if schedule permits. |
| AUTH-008   | Google Email Verification           | Should Have          | Tied to AUTH-003.                                              |
| AUTH-016   | Account Linking                     | Won't Have (for MVP) | Deferred to post-MVP milestone within initial release scope.   |
| AUTH-017   | Duplicate Account Protection        | Won't Have (for MVP) | Tied to AUTH-016 deferral.                                     |
| GOAL-037   | Push Notifications                  | Should Have          | In-app notifications cover the MVP user need.                  |
| VISION-019 | Configurable Autoplay               | Could Have           | Manual carousel navigation is sufficient.                      |
| HABIT-024  | Habit Archiving                     | Could Have           | Delete provides sufficient user control in MVP.                |
| NFR-018    | Offline Operation                   | Won't Have           | Excluded from initial release per approved NFR text.           |
| NFR-020    | Full Keyboard/Screen-Reader Support | Won't Have           | Excluded from initial release per approved NFR text.           |

### 17.8 MVP Exit Criteria

The MVP is considered complete when:

1.  All Must Have Functional Requirements are delivered and accepted against their acceptance criteria.

2.  All Must Have Non-Functional Requirements meet their acceptance criteria, including HTTPS/TLS, encryption at rest, API rate limiting, initial load under 3 seconds, API responses under 1 second, image upload/compression within 20 seconds, 99.9% monthly availability, CI/CD pipeline operating, and monitoring/centralized error logging active.

3.  All 8 global cross-cutting acceptance criteria (AC-GLOBAL-001 to AC-GLOBAL-008) are verified.

4.  All Should Have items are either delivered or explicitly deferred with Product Owner acknowledgment.

5.  All Must Have business rules are enforced by the system.

6.  Data isolation is verified across all modules.

7.  Security and account deletion flows are verified against AUTH acceptance criteria.

8.  Cross-module cascades are verified (Goal → Vision Board, Goals reset → Vision Board cascade).

9.  English and Spanish localization is fully functional for interface text, system messages, dates, and numbers.

10. Responsive behavior from 320 px is verified on desktop, tablet, and mobile.

### 17.9 Technical Definition Items for Phase 03

The following technical items are addressed in OW-DOC-03 (Phase 03 — System Design) as a direct consequence of MVP prioritization:

1.  Google Authentication without Account Linking (MVP-specific): If AUTH-003 is delivered but AUTH-016/AUTH-017 are deferred, System Design defines how Google sign-in behaves when the Google email matches an existing email/password account. Safe default: block Google sign-in with an informative message directing the user to their existing sign-in method, until account linking is enabled post-MVP.

2.  Push Notification Channel (conditional on GOAL-037 delivery): If push notifications are delivered in the MVP, the push provider, browser permission flow, and delivery monitoring are defined in System Design. If deferred, the in-app channel satisfies GOAL-035, GOAL-036, and GOAL-038 (in-app scope).

3.  Autoplay Setting (conditional on VISION-019 delivery): If autoplay is delivered, its persistence and default state are defined in System Design. If deferred, carousel remains manual-only.

4.  Habit Archiving (conditional on HABIT-024 delivery): If archiving is delivered, its data retention and interaction with habit statistics are defined in System Design. If deferred, only habit deletion (HABIT-025) applies.

5.  Post-MVP Account Linking: System Design reserves the data model and identity workflow support so account linking and duplicate account protection can be added after the MVP milestone without redesign.

### 17.10 Relationship to Roadmap and Subsequent Phases

| Phase                            | Entry Condition     | Exit Condition                                                                                                      |
| -------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Phase 02 — Requirements Analysis | Complete            | Approved requirements, rules, criteria, traceability matrix, and MVP prioritization (this document).                |
| Phase 03 — System Design         | Phase 02 closed     | Architecture, database design, APIs, security design, and resolution of all Technical Definition Items (OW-DOC-03). |
| Phase 04 — Development           | Phase 03 closed     | MVP implemented according to Must Have scope and accepted against acceptance criteria (OW-DOC-04).                  |
| Phase 05 — Testing               | Phase 04 closure    | All Must Have acceptance criteria and NFRs verified (OW-DOC-05).                                                    |
| Phase 06 — Deployment            | Testing passed      | Production deployment per NFR-011 availability target (OW-DOC-06).                                                  |
| Phase 07 — Maintenance           | Deployment complete | Continuous monitoring, defect resolution, and post-MVP Should/Could items evaluated for delivery (OW-DOC-07).       |

## 18. DOCUMENTATION GOVERNANCE

### 18.1 Language Policy

All official project documentation, technical identifiers, source code, and repository documentation shall be written in English. Communication and project discussions between Product Owner and development team may be conducted in Spanish. The application shall support English and Spanish through localization.

### 18.2 Requirement Identification

Requirements use consistent identifiers based on functional areas:

- AUTH-001: Authentication.

- GOAL-001: Goals.

- VISION-001: Vision Board.

- HABIT-001: Habits.

- TASK-001: Tasks.

- USER-001: User Management.

- SETTINGS-001: Settings.

### 18.3 Change Management

Any approved requirement change must be documented and evaluated to identify its impact on:

- Existing requirements.

- Business rules.

- Acceptance criteria.

- System architecture.

- Database design.

- Development effort.

- Testing activities.

### 18.4 Approval Process

Each functional module must be reviewed and approved by the Product Owner before being considered finalized. No implementation work shall begin until the relevant planning, requirements analysis, and system design activities have been sufficiently completed and approved.

## 19. APPROVAL REGISTER

### 19.1 Phase 01 — Planning

> Note (CR-SPLIT-001): the Phase 01 sections listed below (1–8) are now contained in OW-DOC-01 (Phase 01 — Planning). This register is retained here unchanged.

| Section                        | Status   |
| ------------------------------ | -------- |
| 1. Project Overview            | APPROVED |
| 2. Product Vision              | APPROVED |
| 3. Problem Statement           | APPROVED |
| 4. Project Objectives          | APPROVED |
| 5. Project Scope               | APPROVED |
| 6. Constraints and Assumptions | APPROVED |
| 7. Stakeholder Register        | APPROVED |
| 8. Project Roadmap             | APPROVED |

### 19.2 Phase 02 — Requirements Analysis

| Section                                    | Status                |
| ------------------------------------------ | --------------------- |
| 9. Requirements Elicitation                | APPROVED              |
| 10.1 Authentication and Account Management | APPROVED              |
| 10.2 Goals and Progress Management         | APPROVED              |
| 10.3 Habit Management                      | APPROVED              |
| 10.4 Task Management                       | APPROVED              |
| 10.5 Vision Board                          | APPROVED (2026-12-16) |
| 10.6 User Settings                         | APPROVED              |
| 11. Non-Functional Requirements            | APPROVED              |
| 12. User Stories                           | APPROVED              |
| 13. Use Cases                              | APPROVED              |
| 14. Business Rules Consolidation           | APPROVED              |
| 15. Acceptance Criteria Consolidation      | APPROVED              |
| 16. Requirements Traceability Matrix       | APPROVED              |
| 17. MVP Prioritization                     | APPROVED              |

### 19.3 Phase 02 Closure

Phase 02 — Requirements Analysis is complete and closed. All Phase 02 requirements have been reviewed and approved by the Product Owner.

Phase 02 Deliverables Summary:

| Deliverable                                                         | Status                                             |
| ------------------------------------------------------------------- | -------------------------------------------------- |
| Functional Requirements (AUTH, GOAL, HABIT, TASK, VISION, SETTINGS) | 200 requirements                                   |
| Non-Functional Requirements                                         | 30 requirements                                    |
| User Stories                                                        | 130 stories                                        |
| Use Cases                                                           | 49 use cases                                       |
| Business Rules                                                      | 150 rules                                          |
| Acceptance Criteria                                                 | 200 module-level + 8 global = 208                  |
| Traceability Matrix                                                 | Complete; 3 items flagged for Phase 05 test design |
| MVP Prioritization                                                  | Complete; 10 Product Owner decisions recorded      |
| Technical Definition Items                                          | 80+ items transferred to OW-DOC-03 (Phase 03)      |

## 20. CHANGE RECORDS

### 20.1 CR-VISION-001 — Vision Board Requirements Approved

- Date: 2026-12-16.

- Approved decisions: O-1=C, O-2=A, O-3=A; Vision Board = 2.2.5; User Settings = 2.2.6 in the Phase 02 numbering prior to document consolidation.

- Scope baseline superseded: OW-DOC-01 §5.1.2 updated from JPG/PNG/WebP/GIF and 10 MB to JPG/PNG/WebP/GIF/SVG and 20 MB; mandatory Goal association; single image; automatic compression; carousel/grid views; progress/status synchronization.

- Cross-module impact: Goals deletion cascades to linked visual goals and images (GOAL-033, GOAL-034, BR-GOAL-022, VISION-039, BR-VISION-029). Goals module reset via Settings also cascades.

Impacted sections: OW-DOC-01 §5.1.1, OW-DOC-05 §5.1.2, OW-DOC-05 §5.1.4, OW-DOC-05 §5.1.5, OW-DOC-06 §6.3; OW-DOC-02 §9.4, §10.2, §10.5, §10.6, §18.3.

### 20.2 CR-CONSOLIDATION-001 — Document 1 Consolidation

- Date: 2026-12-17.

- Change: Project documentation reorganized into four independent documents:
  - Document 1 (OW-DOC-01): Planning and Requirements Analysis (Phase 01 + Phase 02).

  - Document 2 (OW-DOC-02): System Design and Development (Phase 03 + Phase 04).

  - Document 3 (OW-DOC-03): Testing and Deployment (Phase 05 + Phase 06).

  - Document 4 (OW-DOC-04): Maintenance (Phase 07).

- Reason: Each document is self-contained, independently reviewable, and reflects the actual state of the project.

- Impact: No requirement content changed. Section numbering was renumbered for clean, non-nested presentation. Cross-references to Document 2, 3, and 4 are explicitly marked.

- Confirmed official business rules previously marked as inferred:
  - BR-GOAL-029: Goal Deletion Confirmation (simple confirmation, no typed word).

  - BR-TASK-022: Task Deletion Confirmation (simple confirmation, no typed word).

  - BR-HABIT-013: Habit Deletion Confirmation (simple confirmation, no typed word).

  - BR-SETTINGS-020: Vision Board Reset Isolation (reset deletes visual goals and images; preserves linked Goals).

- Note (CR-SPLIT-001, 2026-12-17): this change record is historical. The four documents it lists were later split into seven phase documents (OW-DOC-01 to OW-DOC-07) plus a master index (OW-INDEX); see the global Change Record in OW-INDEX.md. References to "Document 1" to "Document 4" in this record refer to the legacy four-document structure.

---

**END OF OW-DOC-02 — PHASE 02 — REQUIREMENTS ANALYSIS**

**Document Status: APPROVED**  
**Version: 1.0**  
**Date: 2026-12-17**
