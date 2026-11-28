---
type: operations
title: AI accounting calibration and development cutover
source_paths:
    - apps/backend/src/modules/ai-credits
    - apps/backend/drizzle
    - infra/deploy/sql/dictionary-worker-role.sql
    - infra/deploy/sql/account-purge-worker-role.sql
---

# AI accounting calibration and development cutover

This release changes ledger storage from whole credits to milli-credits and
changes technical-failure charging. It is a development-only cutover under
[ADR-0045](../adr/0045-action-accounting-and-provider-expenses.md). It must not be
rolled onto a populated production ledger with old processes still running.

## Fresh development database

Stop the API, generation workers, purge worker and fixture processes using the
old development database. Preserve that database. Create a separately named,
empty local development database and update the ignored local database setting
to that name; never print credentials into evidence or shell output.

Run the canonical migration command against the new database, then apply the
reviewed worker-role grants. Migrations retain their historical sequence and
include an empty-ledger/drained-work guard. A populated ledger is an intentional
failure requiring a separate migration strategy, not an invitation to bypass the
guard, alter migration hashes or delete migration history.

After starting the new application, verify empty balance/history, administrative
calibration, a synthetic credited account, and one completed/failed action.
Existing local accounts/content remain in the preserved old database. Moving
back requires stopping all new processes first and restoring the prior database
setting and compatible code together. Do not run old code against the new
milli-credit database or copy old wallet rows into it.

The migration deployment classification must remain `contract` for the reviewed
cutover. The normal blue/green release gate rejects this classification. That is
intentional; this development authorization is not production rollout approval.

## Migration 0188 and existing wallets

Migration 0188 retires per-attempt billing for dictionary generation, text selection, Texts generation, sentence practice, conversation turns and portrait interviews. The original 0089 fresh-ledger cutover above applies at its historical boundary. An existing 0187 database can upgrade with settled grants, reservations, job receipts and history intact.

1. Pause new admissions and stop incompatible workers from acquiring fresh work. Let in-flight jobs finish or cancel them through the owning release. Check outstanding wallet reservations by job kind before upgrading.

    ```sql
    SELECT job_kind, count(*) AS active_reservations
    FROM ai_credit_reservations
    WHERE state = 'active' AND job_kind IN
      ('dictionary-generation', 'text-selection-card', 'text-detection', 'text-translation',
       'sentence-generation', 'sentence-check', 'conversation-turn', 'portrait-interview')
    GROUP BY job_kind;
    ```

2. Apply the migration. It takes writer locks before checking the reservations and committed queued/running jobs. It reports the affected table or accounting family and rolls back if it finds an outstanding obligation. Inspect the owning job and its original provider and wallet receipts. Finish or cancel it with the release that admitted it, then retry. Preserve the data and pause the upgrade if the original records disagree.
3. Start compatible binaries after the migration commits. Active Texts, selection and sentence jobs require funded version-1 action snapshots. Dictionary jobs admitted with credit enforcement disabled retain their provider-budget accounting and carry no wallet reservation or job credit revision. The bounded drain of unbilled pre-selection jobs may use their original configuration revision or job format. Remove that worker overlap after the queue and rollout inventory confirm its last consumer has drained. Paid speech retains its independent reservation protocol.

The migration rewrites zero ledger, grant, history or job rows. It rejects new per-attempt reservations for the retired families and validates the four active job tables on writes. Rollback requires binaries compatible with those constraints. The release classification remains `contract` and production blue/green qualification remains blocked pending human review of the full migration set.

## Administrative calibration

In Accounting, set the application credit maximum per action and provider USD
maximums per action, per account/day, and globally/day. New learner preferences
copy the configured application default; changing models cannot raise a learner's
saved maximum. Existing preference values remain explicit.

Publish reviewed provider rates for each enabled model and supported meter,
including cache categories the adapter can use. Record the price source and
effective date. Publish customer credit tariffs independently in AI settings.
Check fractional credit precision against intended credit-pack values and the
cheapest tariff before enabling real paid generation. Test fixture rates are
synthetic and must not become production economic defaults.

For Knowledge transcription, a provider duration counts as measured usage only
when its decimal seconds convert exactly to a nonnegative safe integer number of
milliseconds. A missing duration, fractional millisecond or out-of-range value
leaves provider expense unknown. The worker can still publish a usable
transcript. The learner tariff uses the prepared source duration.
[Transcription accounting decision](../adr/0051-duration-based-transcription-accounting.md)

Interviews initially use the Free capability policy. The removed
`AI_INTERVIEW_CREDITS_BYPASS` environment variable no longer controls charging.
Free work requires provider/operator configuration and obeys execution, rate,
quota and dollar limits. Policy changes apply to new admissions; admitted work
retains its policy. A free action cannot become paid during execution.

Record externally received payments with their purchase lot, USD-converted value,
fees and reference. Granted credits are not sales revenue. Record refunds
separately, including unused-credit revocation when appropriate. Provider deposits
and reported balances are cash/balance observations, not generation expense.
Invoice differences stay unallocated at provider/period level unless evidence
supports finer attribution.

### DeepSeek Flash testing preset

Use these values for local testing. They configure operator spending limits and
provider expense estimates; customer credit tariffs remain separate.

In **Accounting settings**, enter:

| Field                                | Value |
| ------------------------------------ | ----: |
| Default maximum credits per action   |    10 |
| Maximum provider USD per action      |  0.10 |
| Maximum provider USD per account/day |     1 |
| Maximum provider USD globally/day    |     5 |

In **Provider prices**, publish a revision with:

| Field                             | Value                                       |
| --------------------------------- | ------------------------------------------- |
| Provider                          | `deepseek`                                  |
| Model                             | `deepseek-flash`                            |
| Meter                             | `text-tokens`                               |
| Input USD per million tokens      | 0.30                                        |
| Output USD per million tokens     | 1.20                                        |
| Cache-read USD per million tokens | 0.006                                       |
| Cache-write rate                  | Leave empty                                 |
| Effective date                    | Now (the time you publish the revision)     |
| Source reference                  | `deepseek-flash-peak-testing`               |
| Reason                            | Local testing using conservative peak rates |

These are conservative peak-rate testing estimates and can overestimate
off-peak provider expense. Review the current
[DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) before
using the rates for actual cost reporting. This preset is not a production
economic default.

## Operational checks

Use the exact settled amount for transactions and admission. Compact learner
amounts may round for display, but a nonzero amount below display precision is
shown as less than 0.01 credit. Technical failures show No charge; explicit Stop
can charge measured or defensibly estimated eligible partial usage.

Monitor failed admission reasons, held-credit age, active actions, unknown
provider expenses, daily reserved/consumed operator limits, background cleanup,
report freshness, lock waits and admission latency. A missing mandatory control
must reject new dispatch rather than bypass accounting. Already admitted work
retains its bounded authorization and must settle once.

Reports distinguish calculated/measured/estimated/unknown expense. A derived
provider remaining balance is an estimate because other tools may spend against
the same account. Reporting is refreshed in the background, separate from the
generation connection pool; inspect the shown generation timestamp.

A learner leaving the page does not cancel generation. Reconnection retrieves
persisted results. Explicit Stop requests cancellation. Support should not repeat
submission to recover a lost response or issue a second debit.

## Verification boundary

Current check results and missing evidence belong to
[Feature052 evidence](../../.agent/features/052-ai-accounting/EVIDENCE.md).
The deterministic load harness does not call paid providers and cannot establish
provider latency or production deployment capacity. Its recorded hardware,
fixture sizes, query plans, source hashes and exclusions qualify every result.
