# Texts, Conversations, and persistence verification

Texts HTTP routes resolve the signed, active session before passing a typed owner to application operations. Content routes consume the client-address limit before session verification and then consume the authenticated owner's limit. Public shares retain anonymous admission. Texts AI routes check feature availability, validate the bearer, and verify the session before burst admission or job lookup. Conversations resolve an active session for the initial request and each stream poll. Only initial admission charges the request limit. Existing share keys remain scoped to the current request and its revalidation.

Six focused Vitest suites passed 49 checks covering Texts and Conversations. New regression cases cover disabled Texts AI, malformed credentials, and client/session/owner limiter order. Existing stream tests cover loss of authority on the next poll and cleanup of leases. The real database and browser journeys for these capabilities are recorded in [critical tests](CRITICAL-TESTS.md).

The portrait persistence layer now calls a dedicated live-operation authority check from accounting. That check reads the transaction's current account, portrait, interview, and operation, without importing the interview store facade. The final dependency-cruiser scans found zero runtime cycles across all three graphs. The backend, mobile, panel, and packages scan covered 1,137 modules and 3,804 dependencies. ESLint measured 1,987 effective lines in the speech facade and enforces that ceiling until further extraction.

PostgreSQL 17.12 ran the actual migration chain through 0188 in an isolated UTF-8 database. The portrait suite passed all 32 cases, including paid outcome settlement and expiration under the deployment purge role. The sentence deletion and Texts account purge suites passed all six cases. Their active jobs now pin a published managed route, reserve actual funded actions, and settle them in the owned feature transaction. The fixtures preserve terminal historical receipts, failure and cancellation behavior, private-content erasure, provider accounting, and least-privilege role assertions.

The suites used deterministic application providers with no paid calls. The database was dedicated to this verification and removed from service after use.

## Conversation authoring regression checks

On the archived audit-base checkout, four assertions failed across the registry, named tools, and exercise allocation suites. The tutor request execution suite passed on both revisions. The registry test now checks all six supported output kinds, including audio. Named tool definitions must match the exact IDs registered by the catalog. Allocation checks cover forward and backward declarations, rejection of cyclic plans, exact question order and source offsets, the per-call output estimate, and durable per-question planning when the whole run exceeds one action's budget.

Seven targeted suites passed all 134 cases, covering the provider transport, tutor request execution, registry, named tools, exercise allocation, batch planning, and output capacity. Focused ESLint and the whitespace check passed.
