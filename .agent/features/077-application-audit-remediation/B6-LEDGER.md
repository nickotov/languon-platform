# B6 accounting authority

Texts, private Knowledge translation, sentence generation/checking and dictionary text selection admit an action with a pinned route, tariff, funding policy, operator price and budget. Their workers claim an attempt against that action before dispatch. Texts and sentence workers recheck the admitted dispatch receipt and the live lease. Sentence preparation children record their own provider attempts and leave settlement of the shared hold to the preparation.

Dictionary generation and document upload also use the action protocol when credit enforcement is enabled. With enforcement disabled, admission persists an execution selection without an accounting version or pinned job credit revision. Those jobs retain their existing provider-capacity limits. Current admissions persist managed selection revision 1. Unbilled rows admitted before selection revision 1 can still drain with their stored configuration revision or job format, subject to the worker’s declared capabilities. Remove that compatibility path once an inventory confirms there are no outstanding pre-selection jobs and the mixed-worker rollout has ended.

Migration 0188 checks four job tables and the wallet reservation table under writer locks, and checks outstanding conversation turns and portrait interviews. It preserves settled expense, grants, allocations, action records and job receipts. An outstanding retired reservation or unversioned active job aborts the migration with a diagnostic and a recovery hint. Pause admissions and drain or cancel those jobs with the release that owns their reservations. Reconcile mismatches against the original reservation and provider receipt before retrying. The migration performs no data rewrite. The post-upgrade constraints enforce the current active job shapes and prevent future reservation inserts for retired job families. Paid speech still uses its own reservation authority.

The populated upgrade regression starts at 0187, creates a grant and a held reservation, and exercises the migration before and after releasing the reservation, cancelling the unfinished job and draining an unversioned interview. Historical wallet fixtures that explicitly test the retired accounting protocol run on the original 0187 schema. The generated migration journal and schema snapshot accompany the SQL.

## Verification

PostgreSQL 17 and Redis 8 passed all 18 Texts job-store cases, including restricted private translation and one safe retry with one hold. The 18 text-selection cases, 35 sentence-store cases, restricted sentence worker test, five Texts HTTP journeys, two sentence HTTP journeys and six sentence safety cases passed.

The populated 0187→0188 test passed against PostgreSQL 17. It verifies that blocked upgrades preserve the hold, prior-release cancellation allows retry, released grants and reservations retain their original contents, and a new retired-family reservation is rejected after upgrade. The historical speech/text contention test passed with the 0187 protocol. The release classification fixture passed both cases.

All 23 dictionary version-overlap tests pass with real managed selection, unbilled queue drain, retry, circuit and concurrency coverage. Four learner wallet balance cases and two historical refund/purge cases passed. The critical registry now requires the populated migration case and the dictionary protocol acceptance/rejection cases. Its 25 tests pass.

The 9-case restricted dictionary-worker accounting suite passed on 0188. The 6 sentence-deletion and Texts-purge lifecycle regressions and 32 portrait-persistence cases also passed after their fixture owners moved active operations to canonical admissions. The accounting protocols retain replay behavior for historical receipts, including terminal Texts jobs that may be read again but cannot be re-claimed.

The final PostgreSQL/Redis settlement rerun passed all 57 cases across five suites, including all 31 historical credit participant cases, both sentence HTTP journeys, all five Texts HTTP journeys, all 18 text-selection cases and the restricted sentence worker.
