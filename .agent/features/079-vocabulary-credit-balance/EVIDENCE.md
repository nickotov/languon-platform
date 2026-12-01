# Verification — Vocabulary credit balance

## AC-1 and AC-2 — Spending and publication

Before the change, the guarded workspace browser test returned an offer of 50 for a request for 100. The two actual incident turns were operator-funded, with a 100,000-microdollar limit. Neither caused a wallet debit.

Ran `pnpm test:e2e:contextual-assistant -- --grep "one hundred shopping words"` against the dedicated PostgreSQL/Redis pair on 55595/56595 in both customer and operator mode. The deterministic provider and pinned test tariff were used throughout. The test sets the ordinary action preference to 0.1 credits and provider action limit to USD 0.10. Both runs generated and reviewed one complete list, saved it, reloaded all 100 distinct entries, and then generated a separate 10-entry list in the populated note. Each run also passed all five composed HTTP checks.

Actual PostgreSQL receipts showed four actions for each completed 100-entry run. The learner-funded run settled 700 milli-credits, the operator-funded run zero. The learner balance delta matched the settled charges. The next 10-entry run used one action and cost 280 and zero milli-credits respectively. These amounts are fixture values.

## AC-3 — Existing conversation and intent

The exact reply “the generate 50 words” failed to resolve before the change. The unit tests cover explicit acceptance in English, French, Russian and Spanish and delegation of changes of topic or different offers. A read-only replay of the incident’s two saved half-lists resolved that exact reply to one task for 50, and the original question to one task for 100. No provider call or note write occurred in this replay.

## AC-4 — Scope and regression checks

The PostgreSQL accounting suite checks independent action holds against a shared wallet, cumulative funding and charging, ordinary-action authorization, and operator funding. Runner tests reject a planner's non-vocabulary response under vocabulary-only authority, including exclusion of its receipt from the learner charge. The mapped workspace and accounting guides, browser registry and local tutor readiness passed. Web typecheck, settings/rendering tests, backend typecheck, architecture and scoped lint checks exercised the implementation. Source-linked questions retain their editor snapshot; an unrelated new vocabulary topic after saving a large list fits the planner without resending the full editor text.

The final focused backend run passed 172 tests in seven suites. The guarded PostgreSQL accounting suite passed 17/17, including the empty-wallet case (no action created), concurrent bounded holds, and an ordinary request under a much lower personal limit. The web settings and recovery suites passed 33/33. The built Russian wallet-disclosure story passed its interaction and accessibility checks, along with the six standard catalog regressions. All 38 user-flow mappings and 25 critical registry tests passed.

## Verification limits

The end-to-end runs used a deterministic provider. The request-intent matcher is conservative before model dispatch: ambiguous wording can use the ordinary action policy. The ordinary per-action ceiling and explicit consent for recording continue to apply outside this vocabulary path.
