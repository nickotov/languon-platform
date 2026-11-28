# Audit remediation execution plan

Updated: 2026-11-29

Base 77c29c06. Authorized full feature lifecycle on the local feature/application-audit-remediation branch. Use the stable criteria in [FEATURE.md](FEATURE.md).

| Milestone                          | Coverage   | Verification                                                                                                                       |
| ---------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Workflow and records               | AC-1, AC-7 | Record CLI and role/skill fixtures, repository validation, safe scaffolding and isolated decision probes.                          |
| Worker and model integration       | AC-2       | Baseline/final capability doctor, invalid configuration and production-composition tests, affected critical regression selections. |
| Backend architecture               | AC-3       | Boundary fixtures, DB-backed transaction/authorization tests, accounting and worker journeys.                                      |
| Web data and UI                    | AC-4, AC-5 | Transport contracts and cross-tab tests, query/session regressions, Storybook and real browser checks.                             |
| Packages and builds                | AC-6       | Clean workspace builds, typechecks and watch behavior, API snapshot and package-consumer fixtures.                                 |
| Integration and independent review | All        | Focused author preflight, security and independent reviews, tested final gates and squash only after verified completion.          |

## Initial decisions and discoveries

- The API enforces a dictionary secret while shared speech in the worker accepts a fingerprint or literal fallback. Enforce at process configuration before creating database resources.
- Seven current admission paths call the accounting helper named legacy. Preserve charge, settlement and provider expense behavior when restructuring.
- Four historical Escalated records link to successor features. Validate the successor rather than overwriting history.
- Review shared-resource suites serially when they write the same DB or build outputs. Static/fixture checks should take seconds, workspace builds and DB/browser verification can take minutes. A dedicated tester must assess consequential cross-app and concurrency evidence. Security and independent reviews follow stabilized changes.

## Progress

The worker/configuration, agent workflow, package, backend actor migration, web data and UI workstreams have landed in the shared feature checkout. Independent security and completion review led to additional session-isolation, database authorization, active-index and command catalog changes.

The dedicated tester completed the 94-case production composition run, registered browser and speech flows, the 0187→0188 upgrade and the focused PostgreSQL/Redis and Chromium checks. Independent source review approved the tested accounting and browser fixes; security review approved the combined security-sensitive changes. Broad verification exposed older deterministic tutor fixtures, a one-shot lesson repair budget and test harness scheduling issues. The fixes passed all 14 workspace typecheck tasks, 15 test tasks and nine production builds in the complete `pnpm check`. The final results are recorded in [EVIDENCE.md](EVIDENCE.md) and [REVIEW.md](REVIEW.md).

The final security and completion reviews approved integration on 2026-11-29. Delivery uses a single local squash commit on `main`. The original audit and the named operating limits are retained with the feature evidence.
