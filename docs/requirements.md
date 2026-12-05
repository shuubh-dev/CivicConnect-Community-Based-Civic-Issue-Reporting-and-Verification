# civicConnect requirements

Status: agreed workflow recorded; implementation and runtime verification remain separate.

## Scope and organisation

civicConnect is a SaaS complaint-management platform for colleges, universities,
apartments, societies, and similar organisations. Keep source in code/, reference
documents in docs/, datasets in data/, and generated deliverables in outputs/.
Use independent configuration, credentials, database, and development environment.
Do not import material from Capstone 1 or older similarly named projects.

Preserve the existing black, white, and green visual design. Start with backend
work; no replacement frontend is planned.

## Roles and onboarding

- Platform admin reviews organisation subscriptions. Acceptance simulates payment
  success; rejection simulates payment decline.
- Applications include organisation details, proposed head details, and an OSM boundary.
- Approval emails provide citizen, staff/authority, and head codes plus organisation
  identification. Existing code labels the staff code as a worker registration code
  and uses the organisation database ID; terminology needs alignment.
- Head creates departments (authorities), invites supervisors, and monitors the organisation.
- Supervisor leads a department, invites workers, assigns tasks, and reviews proof.
- Citizens join using organisation identification and citizen code.
- Citizens and workers log in through email OTP for registered email addresses.
- Membership, records, and voting are scoped to the organisation.

## Complaint lifecycle

1. Citizen submits image, details, location, and suggested department.
2. Validate relevance and assess whether the image is AI-generated. AI service,
   confidence thresholds, and uncertain-result handling are not yet selected.
   No detector should be represented as guaranteeing image authenticity.
3. AI suggests a department. If suggestions disagree, show an explanation and let
   the citizen choose again once. Accept the final choice, retain both suggestions,
   and flag remaining disagreement for the receiving supervisor to confirm or transfer.
4. Publish eligible non-urgent complaints in Media for organisation citizen voting.
5. Forward at the priority's upvote threshold. Remove from Media and show in Verify
   as locked/in progress. Initial voting stops after forwarding.
6. Urgent complaints bypass initial voting after AI validation.
7. Supervisor assigns workers. Workers submit completion proof; supervisor reviews
   and uploads/publishes evidence for AI validation.
8. After proof passes validation, unlock completion voting: 5 upvotes resolve;
   10 downvotes reopen for supervisor inspection.
9. Supervisor acceptance returns the proof for citizen verification. Rejection
   records a complaint against the worker and leads to replacement-worker assignment.

## Priority thresholds and timelines

- Urgent: no initial votes required; supervisor action 15 minutes; completion 1 hour.
- High: forward at 2 upvotes; remove at 6 downvotes; action 30 minutes; completion 2 hours.
- Medium: forward at 4 upvotes; remove at 12 downvotes; action 1 hour; completion 4 days.
- Low: forward at 5 upvotes; remove at 15 downvotes; action 2 hours; completion 6 days.

Priority uses hardcoded issue-category rules in
`code/backend/src/common/config/complaintPolicy.js`. User delegated the initial mapping:
exposed live wire/fire/gas leak are urgent; overflowing sewage/major water leak/power
outage are high; contained water leak/broken streetlight are medium; litter/cosmetic
damage are low. Unknown issue types default to medium. This policy is not yet wired
into complaint submission.
Thresholds are fixed counts, not ratios of current upvotes to downvotes.
Completion timeliness is based on proof submission before the deadline, not voting time.

## Accountability

- A missed worker deadline records a worker complaint.
- Three worker complaints trigger a report to the supervisor.
- Failure to act within the priority-based response window records a supervisor complaint.
- Three supervisor complaints escalate to the head.
- Each deadline breach must be recorded once, not repeatedly by background checks.

## Points

Award points when the complaint is resolved:

- Citizen upvote: 1 point.
- Supervisor: 5 points; timely completion bonus 2 points.
- Participating worker: 10 points; timely completion bonus 4 points.
- Authority leaderboard total: supervisor points plus its workers' points.

## Decisions still needed before affected features

- Whether citizen points apply to initial votes, completion votes, or both.
- Exact timer start events for initial supervisor action, escalated reports, and worker
  completion. Proposed worker timer starts at assignment; escalated-report timer at delivery.
- Which concrete supervisor actions satisfy a response deadline.
- Whether three-strike counts reset after escalation or use a defined time window.
- Attribution when several workers share a task or replacement workers take over.
- Verification vote reset/versioning after reopening, and handling of AI-rejected proof.
- AI provider, image storage, email delivery, and project-only database setup.

## Existing code versus verified work

Source review found subscription/admin flows, head and supervisor invitation flows,
authority management, dashboard queries, and complaint/task data models. Public
registration is a placeholder; complaint write/vote and worker task-action routes
were not found during the initial review. No end-to-end runtime verification has
been performed. Existing screens or schemas alone do not establish feature completion.

## Implementation sequence

1. Record requirements (this document).
2. Implement and test pure priority/threshold/deadline configuration.
3. Implement citizen/worker onboarding and email OTP authentication.
4. Implement complaint submission, validation integration, voting, and forwarding.
5. Implement task assignment, proof submission, and completion verification.
6. Implement accountability and escalation.
7. Implement points and leaderboard.
8. Verify complete workflows and organisation isolation; integrate necessary UI using
   the existing design once frontend scope is confirmed.

Use small reviewable changes with relevant tests. Do not mark planned features complete
until their behaviour is implemented and checked.

## Completed implementation steps

- Added shared priority rules, initial voting thresholds, verification thresholds,
  and explicit-start deadline calculations.
- Replaced the backend placeholder test command with Node's built-in test runner.
- `npm test` passed all four policy tests, covering vote thresholds, deadlines across
  month/year boundaries, category fallback, and invalid inputs.
- These are standalone policy utilities. They do not yet forward complaints, start
  timers, or run background escalation. No database or external service was accessed.
