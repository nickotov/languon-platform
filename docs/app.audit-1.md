---
type: report
title: Application and agentic workflow audit 1
summary: Read-only audit of the Codex agent system (AGENTS.md, .codex/agents, .agents/skills, delivery docs) and of the backend, web and shared-package code structure.
source_paths:
    - AGENTS.md
    - .codex
    - .agents/skills
    - .agent
    - apps/backend/src
    - apps/web/src
    - packages
    - turbo.json
    - eslint.config.mjs
---

# Application and agentic workflow audit 1

**Snapshot.** Reviewed on 2026-11-28 at `77c29c06` on local `main`. The audit was read-only. Counts come from `rg`, `find`, `wc` and one `eslint apps/web/src` run. The key findings below were spot-checked against the source. The [backend quality audit](backend-quality-audit.md) of 2026-11-25 already covers session races, the unused `RefreshSession` entity, the speech store's size and HTTP statuses inside the speech domain; this report does not repeat them.

**Decision.** Fix the dictionary worker HMAC fallback (B1) first. Then make the agent instructions lighter and unambiguous (A1, A2, A5, A6). Then fix the duplicated web transport and auth code (W2, P1), and add boundary lints with baselines so structure stops depending on prose rules.

## 1. Agent system

**Verdict:** the rules are thorough and every path and pnpm script they cite exists. The problems are size, duplication, and compressed wording that is hard for an agent to follow.

### Metrics

| Content | Size | Load |
|---|---|---|
| Root `AGENTS.md` | 340 lines, 2,255 words, about 4.9k tokens | Always loaded |
| 27 skill `description:` lines | about 2.7k tokens | Always loaded (Codex skill list) |
| Nested AGENTS.md files (web 571, backend 549, admin 272, panel 168, mobile 162, packages 160 words) | 1,882 words | Loaded only on the path to the working directory |
| `.agent/DELIVERY.md` | 1,050 words | On demand, effectively every task |
| All SKILL.md files | 15,899 words; largest: ai-provider-model-onboarding 1,187, web-dev-panel 1,180, design-brief 1,086, browser-verification 937, ui-ux-composition 865 | On demand |
| `.codex/agents/*.toml` (7 files) | 1,064 words | Per subagent |
| Flow docs | agentic-development 4,589, critical-workflows 2,704, user-flows/README 1,615, code-readability 943, DESIGN_HANDOFF 790, AI_SMOKE_POLICY 656 words | On demand |
| Finished records | improvements about 102k words, corrections about 37k, features (FEATURE.md + EXEC_PLAN.md) about 163k | Searched and linked |

Instruction load before the agent reads any source:

| Task | Words | Tokens (approx.) |
|---|---|---|
| Correction (visible web fix) | about 9.3k (14.3k with guides and critical flows) | about 12.5k (19k) |
| Improvement | 13–18k | 18–24k |
| Feature | 22–26k | 30–35k |

### Issues

**A1. `AGENTS.md:14-15` can be read as "read every feature spec".** It says "all existing feature `FEATURE.md` files". Read literally, that is 76 specs and about 80k tokens. *Fix:* read only the active feature's FEATURE.md and EXEC_PLAN.md; find related features through `.agent/features/README.md` or frontmatter.

**A2. Most of the always-loaded root file only matters for some tasks.** UI and design (`AGENTS.md:38-63`), user-flow and E2E (`:221-248`), the AI regression matrix (`:259-266`), subagent models (`:279-293`), ADR policy (`:144-164`) and dev-data rules (`:104-123`) load on every turn. *Fix:* cut root to about 800–1,000 words (routing, safety, Git, and a "when X, read file Y" table) and move each section into the skill or doc that owns it.

**A3. Rules are repeated 3–5 times.**

- Classification: `AGENTS.md:166-199`, `docs/agentic-development.md:282-341`, both lightweight skills and the templates.
- "No automatic commit": `AGENTS.md:214`, `correction-development/SKILL.md:34`, `improvement-development/SKILL.md:34`.
- `Escalated`: `AGENTS.md:197`, `.agent/templates/CORRECTION.md:10`, the correction and improvement skills.
- Review finding format: `AGENTS.md:337`, `reviewer.toml:11`, `ui-designer.toml:19`, the code-review skill.
- Browser evidence: `AGENTS.md:275`, `DELIVERY.md:108-114`, `apps/web/AGENTS.md:70`, browser-verification and testing skills.

*Fix:* give each rule one owner file and link to it everywhere else.

**A4. Telegraphic sentences are hard to act on.** Examples: "Required skips are missing evidence" (`AGENTS.md:227-233`), "Required skips are gaps" (`:259-266`), reviews/testers/gates packed into one paragraph (`:295-302`), "host/config/session/command restrictions" (`:271`), `DELIVERY.md:52-65`. "Luna" is never defined in the instructions. *Fix:* rewrite as if/then bullets with the command to run.

**A5. The Codex sandbox conflicts with required verification.** `.codex/config.toml` sets `sandbox_mode = "workspace-write"` and `network_access = false`, but the rules require Docker Postgres/Redis, dev servers, `pnpm install`, Playwright and agent-browser. No instruction mentions escalation. `ui-designer.toml` is read-only yet told to assess rendered evidence and use browser-verification. *Fix:* list the commands that need escalated approval; have ui-designer review screenshots the parent provides and never run a browser.

**A6. Per-app AGENTS.md files are easy to miss.** Codex loads AGENTS.md files only from the root down to the working directory, and `AGENTS.md:81-82` says to run commands from the root. `apps/web/AGENTS.md`, including its Next.js warning (`:74-84`), is often not loaded. *Fix:* add a root table mapping path patterns to the AGENTS.md file to read first (for example, editing `apps/web/**` means reading `apps/web/AGENTS.md`).

**A7. Too much process for small fixes.** Even the fast path (`DELIVERY.md:7-17`) needs a record file, a skill, a template and a rendered observation. There are already 57 correction records. *Fix:* a record-free tier for single-surface typo, copy and config fixes, with evidence in the handoff message.

**A8. Rules that nothing checks.** Only features have a scaffold (`feature:new`). Nothing validates record `Status:`, acceptance IDs or evidence sections. There is no active-work index, and four records are stuck at `Escalated` (backend-quality-audit-followup, learning-content-batching, proposal-document-preview, settings-only-credit-display). `agent-skills:check` (`scripts/check-agent-skills.mjs:16-55`) checks skill frontmatter only. *Fix:* add `pnpm record:new`, `pnpm records:check` and an active-record index; extend `agent-skills:check` to agent tomls, links and model names.

**A9. Model and parameter references are partly unverified.** `gpt-6.2-sol` and `gpt-6.2-astra` (`AGENTS.md:284-288`) match all seven tomls. `fork_turns="none"` (`AGENTS.md:290`) appears nowhere else; confirm the current Codex spawn tool accepts it. `critical-browser-verification/SKILL.md:20` uses `gpt-6-luna`, defined only in product docs. ui-designer runs on sol/medium for visual critique, which is a weak fit.

**A10. The design-approval gate conflicts with "work autonomously".** `AGENTS.md:5` says work autonomously; `AGENTS.md:43-46` and `DESIGN_HANDOFF.md:17,26-27` require approval for "substantive" UI, which is never defined. *Fix:* concrete triggers, such as a new screen, a changed layout region or a new shared component.

Also:

- `DELIVERY.md:121-127` asks for a metrics append after user acceptance, which usually happens in a later session. Drop it or fold it into handoff.
- About 300k words of finished records clutter default `rg` results. *Fix:* an `.ignore` file for `.agent/{features,improvements,corrections}`; search them explicitly when needed.

### Skill changes

- **Merge** `correction-development` and `improvement-development` (224 and 233 words, nearly identical) into one `lightweight-delivery`.
- **Merge** `improve-codebase-architecture` into `codebase-design` as an explicit-only survey mode.
- **Merge** `critical-browser-verification` (307-word wrapper) into `browser-verification`.
- **Merge** `speech-model-configuration` into `ai-provider-model-onboarding` as a reference, or give the two non-overlapping descriptions.
- **Split** `ui-ux-composition` into `ui-composition` and `design-fidelity`.
- **Trim** ai-provider-model-onboarding, web-dev-panel and design-brief to 400 words or less in SKILL.md; move the rest into reference files.
- **Park** `.agent/templates/WORKFLOW_METRICS.md`, referenced only from the evaluation protocol.

## 2. Backend

**Structure.** 16 modules, 936 non-test source files, about 171k lines: infrastructure 68%, application 25.7k lines, interface 18.7k, domain 9.9k. Largest modules: dictionaries 35.9k, conversations 32.9k, knowledge 21.3k lines.

**Good:** domain and application layers import no SDKs or outer layers, enforced by `scripts/eslint-backend-boundaries.mjs`. File naming is predictable (`*.routes.ts`, `drizzle-*-store.ts`, `*-composition.ts`).

### Issues

**B1. Security: the dictionary worker can use the wrong HMAC secret.** `apps/backend/src/infrastructure/worker/dictionary-worker-command.ts:309-312` passes `process.env.DICTIONARY_HMAC_SECRET ?? audioEnvironment.fingerprintSecret ?? 'languon-local-speech-worker-hmac-secret'`. The API reads `environment.DICTIONARY_HMAC_SECRET` (`index.ts:253,276,292`). If the variable is unset in a deployed worker, the worker silently uses the audio fingerprint secret, so digest and share verification disagree with the API and nothing fails at startup. *Fix:* require the secret through the Zod config schema, as line 538 already does for Texts.

**B2. Modules have no public API.** There are no module `index.ts` files or READMEs. There are 1,110 cross-module relative imports, 30 pairs of modules import each other (for example users↔dictionaries, knowledge↔learning, ai-credits↔text-ai), and 226 imports read another module's Drizzle tables. *Fix:* `modules/<m>/index.ts` per module, cross-module imports only through it, enforced with `eslint-plugin-boundaries` (already installed) and a baseline allowlist so only new edges fail.

**B3. The layer lint does not check `interface/`.** `ai-credits/interface/http/model-prices.routes.ts:9-23,132,195` and `capability-policies.routes.ts` take `PostgresJsDatabase` and run transactions. 17 interface files import infrastructure; 11 import `ai-credits/infrastructure/action-allowance-consent.ts`, which mixes Hono middleware, AsyncLocalStorage and Drizzle. *Fix:* split it into interface middleware plus a port and Drizzle adapter; move price transactions into an application service; extend the lint to `interface/**`.

**B4. The composition pattern is inconsistent.** 19 `*-composition.ts` files under `infrastructure/` import `interface/http` routes, while knowledge, workbooks, block fields and admin-mcp are wired inline in `index.ts:394-695` (801 lines, 107 imports). *Fix:* one `modules/<m>/composition.ts` exporting `{ routes, workers }`; `index.ts` only lists modules.

**B5. `process.env` is read outside the Zod config loaders.** `dictionary-worker-command.ts:279-318,430-451,538` and `index.ts:229-240` duplicate rollout checks on raw strings. Persistence reads feature flags per request (`administration-ai-settings.ts:131,289`, `administration-credit-operations.ts:255`, `administration-persistence-support.ts:59`). *Fix:* move these into `config/*-environment.ts` and ban `process.env` outside `config/` and command entry points.

**B6. Accounting logic is duplicated.** 27 `*accounting*.ts` files sit in infrastructure (`conversation-accounting.ts` 900 lines, `interview-accounting.ts` 813). `usesActionAccounting` is defined twice. `usesLegacyAction`-style helpers have 102 references across 34 files, which conflicts with the pre-release "no old paths" rule. *Decision needed:* current behavior or old code to delete. *Fix:* one ai-credits admission/settlement facade that consuming modules call.

**B7. Route boilerplate is copied file to file.** 37 inline `defaultHook` handlers, 60 `correlationId: randomUUID()` error bodies, 201 `instanceof *Error` checks with only 5 shared mappers, 64 inline `assertCookieRequestOrigin` and 54 `parseBearerAuthorization` calls. *Fix:* a shared `interface/http` toolkit: `createModuleApp()`, `bearerAuth` and `originGuard` middleware, typed error-to-status maps.

**B8. Raw bearer tokens go into application services.** 69 token parameters in `application/`. Knowledge routes pass raw `c.req.json()` to services that parse it (`knowledge-sentence-free-routes.ts:368-434`). *Fix:* authenticate in middleware, pass an `Actor`, parse at the route.

**B9. Very large services.** `authentication-service.ts` 1,597 lines and 32 methods, `administration-service.ts` 818, `dictionary-service.ts` 774, `dictionary-generation-worker-service.ts` 1,126 lines with 5 methods. *Fix:* split by use case (`application/use-cases/<verb-noun>.ts`); `max-lines` and `max-lines-per-function` warnings with a baseline.

**B10. Test layout and coverage gaps.** knowledge, conversations and learner-portraits colocate tests; dictionaries, text-ai and authentication use `tests/unit`. administration (5.7k lines), admin-mcp (4.7k) and navigation have no integration tests; knowledge (21.3k lines) has two. *Fix:* one convention in `apps/backend/AGENTS.md`; DB tests for administration persistence and the admin-mcp store.

### Mastra

- Seven files call the private `agent.__registerPrimitives` (for example `learning/infrastructure/ai/sentence-agents.ts:31`). Wrap it in one adapter.
- `mastra/index.ts:21` reads `MASTRA_DEV_HARNESS` outside `config/`.
- `conversations/application/tutor-context-budget.ts:66` estimates the budget from the local prompt, not the prompt resolved at runtime. Worth checking.

## 3. Web

**Structure.** Next 16 app router; `src/app` is thin (49 route files, 673 lines). FSD under `src/fsd`: 17 pages, 9 widgets, 29 features, 8 entities, `shared`. 1,284 TS/TSX files, about 140k lines. 272 CSS Modules, 89 stories, 237 Vitest files in flat `tests/`, 17 Playwright journeys.

**Good:** the FSD layer lint has zero violations; 232 contract `parse`/`safeParse` calls validate responses.

### Issues

**W1. No error boundaries.** There is no `error.tsx`, `global-error.tsx` or `loading.tsx` in `src/app` and no `ErrorBoundary` in `src`. Any render exception falls through to Next's default error page. *Fix:* `app/global-error.tsx`, a root `app/error.tsx` with a localized retry state, and route-group boundaries for knowledge, dictionaries and texts.

**W2. About 53 separate translation tables outside `shared/i18n`.** Column order varies: `features/sentence-library/lib/copy.ts:5` uses `[en, es, fr, ru]`, `pages/learner-portrait/lib/copy.ts` uses `[en, ru, fr, es]`, `sentence-copy.ts:262` and `block-locales.ts:458` use different index maps. Keys are untyped strings and missing keys silently fall back to English. *Fix:* move into typed `MessageKey` catalogs, or one typed helper keyed by `Locale`; a check that bans positional tables.

**W3. The HTTP layer is copied in about 26 `api/` modules.** `resolveApiUrl(` in 27 files, `AbortSignal.timeout` in 18, `X-Languon-Share-Key` in 15, with differing timeouts and error classes (compare `features/workbooks/api/workbook-api.ts:30-47` with `features/sentence-library/api/library-api.ts:55-67`). The shared `createBrowserApiClient` is not used. *Fix:* one `shared/api` client on `createBrowserApiClient`; migrate slice APIs.

**W4. No pattern for server state.** 38 files hand-write mutations with `setBusy`/`try`/`finally` (for example `pages/workbooks/ui/workbook-list/workbook-list.tsx:46-65`). 154 inline `queryKey` arrays, 92 `invalidateQueries` calls and no key factory. `requestWithSession` is called in 75 UI components. *Fix:* per-entity query-key factories, `useMutation` for writes, requests only in `api`/`hooks`.

**W5. Slice entry points are not enforced.** Eight page slices have no `index.ts` (forgot-password, home, login, not-found, reset-password, security, signup, verify-email), and seven `app/*` files deep-import them. *Fix:* `index.ts` per slice plus `boundaries/entry-point` or steiger.

**W6. Very large modules.** `features/sentence-training/model/sentence-session.ts` 1,371 lines, `entities/dictionary/api/dictionary-api.ts` 1,037, `widgets/contextual-assistant/hooks/use-assistant-panel.ts` 793 with 32 state/effect/query hooks. 67 TSX/hook files exceed the skill's 250-line limit. *Fix:* split the hook by concern, the API by resource, and move session transitions into pure reducers.

**W7. Fixed light colors in components.** `portrait-interview-common.module.css:649-655`, `tutor-note-form.module.css:103-105`, `contextual-assistant-knowledge-draft-card-common.module.css:127-130` set hex values with no dark-theme override. Likely wrong in dark mode; not checked in a browser.

**W8. `!important` used to override primitives.** 45 in total, 20 in `sentence-practice-header.module.css` and `sentence-practice-session-common.module.css`, against ADR-0029. *Fix:* add the missing `IconButton` variant.

**W9. Sparse stories outside `shared/ui`.** pages 6 of 122 UI files, widgets 6/95, features 23/267, entities 6/30, despite the `apps/web/AGENTS.md` rule.

**W10. Small issues.** 43 `exhaustive-deps` warnings (for example `widgets/dictionary-editor/hooks/use-generation-job.ts:93`); 85 inline arrow event props despite the skill rule; hardcoded English alt text at `shared/ui/avatar/avatar.tsx:50`; hooks directly in `ui/`; untracked empty `src/app/[locale]/(auth)/*` folders.

## 4. Shared packages

| Package | Purpose | Size | Consumers | Notes |
|---|---|---|---|---|
| `browser-auth` | Browser HTTP client, passkey check, refresh coordinator | 4 files, 540 LOC | admin, web | Refresh coordinator used only by admin |
| `contracts` | Zod schemas, inferred types, pure helpers | 98 files, about 21.7k LOC; `dist/index.d.ts` 2.7 MB | backend, web, admin; mobile declared but unused | Broad; 52 `export *` lines |
| `database` | postgres/drizzle/ioredis factories, migrations | 5 files, 498 LOC | backend | Matches ADR-0002 |
| `languages` | Language catalog | 1 file, 193 LOC | backend, contracts | Web does not use it |
| `prompts` | Local prompt fallbacks | 19 files, 349 LOC | backend | Re-exports `LangfuseClient` |

**Good:** no subpath imports of packages, apps do not import each other.

### Issues

**P1. Web forked the auth refresh coordinator.** `apps/web/src/fsd/features/auth/model/refresh-coordinator.ts` (426 lines) diverged from `packages/browser-auth/src/refresh-coordinator.ts` (268 lines), with hardcoded channel names instead of a `namespace`. Auth drift risk. *Fix:* move leader election into `browser-auth`, use it from web, delete the fork.

**P2. Response and error schemas are written twice.** `workbook.routes.ts:55-56` and `workbook-api.ts:8,113,129,137` define the same shapes; `deleted: z.literal(true)` also appears in `conversation.routes.ts:394,647`. Web keeps local error envelopes (`portrait-api.ts:46`, `learning-api.ts:5` while `LearningErrorResponseSchema` exists, `private-translation-api.ts:11`). `contracts` has 10 near-identical `*ErrorResponseSchema` definitions. *Fix:* export shared result schemas and a `createErrorResponseSchema(codeEnum)` helper.

**P3. Turbo config gaps.**

- No `globalDependencies`, so editing `tsconfig.base.json` or `eslint.config.mjs` does not invalidate the cache.
- The `test` task (`turbo.json:42`) declares no environment variables. Turbo 2's strict env mode probably keeps them out of the cache hash, so env-gated suites may return stale results. Confirm against the turbo docs before changing.
- Root `dev` uses `--parallel`, which skips `^build`; `dist` is missing on a fresh clone.
- Only `prompts` has a watch script, so `contracts` edits go stale during `pnpm dev`.
- The turbo `lint` task is unused.

**P4. `contracts` packaging.** One 2.7 MB `index.d.ts` is loaded by every consumer's typecheck. No `sideEffects: false`. `tests/` is outside `tsconfig.json` and never typechecked (same for `database`). *Fix:* domain subpath exports, one tests location included in tsconfig.

**P5. Smaller issues.**

- Web hardcodes locales (`shared/i18n/config.ts:1`) instead of using `@languon/languages`.
- `packages/prompts/src/index.ts:11` re-exports `LangfuseClient`, exposing the SDK.
- `apps/mobile/package.json` declares contracts, react-query and zustand but uses none.
- Scripts import `../packages/*/dist` by relative path (`scripts/ai-smoke/smoke.test.mjs:15`, `scripts/dev-doctor.mjs:32` and others).
- `README.md:318-320` and `packages/AGENTS.md` list only three of five packages.

**P6. No API change detection.** 275 `createRoute(` calls with `@hono/zod-openapi`, but no OpenAPI document is generated or diffed. *Fix:* a checked-in OpenAPI snapshot plus an `oasdiff` diff in CI.

## 5. Proposed skills, scaffolders and checks

Codex follows scaffolders and lint far more reliably than written rules.

| Add | Type | Purpose |
|---|---|---|
| `backend-module-change` + `pnpm backend:scaffold` | Skill + generator | Use case, port, contract stub, route on the shared HTTP toolkit, tests, composition entry; module variant adds `index.ts`, `composition.ts` and README |
| `web-api-client` | Skill | Shared transport, query-key factory, `useMutation`, parsing at the boundary |
| `web-i18n-copy` | Skill + check script | Typed keys, all four locales required, key comparison across locales |
| `pnpm web:slice` / `pnpm web:component` | Generator | `index.ts`, CSS Module and story always created |
| `shared-package` | Skill | Decision tree for where shared code goes; new-package checklist |
| `mobile-development` | Skill | None exists for Expo today |
| `pnpm record:new`, `pnpm records:check` | Scripts | Replace prose rules about records |

Lint and tooling:

- **Backend:** boundaries element types for module layers and `interface/`; cross-module imports only through `index.ts`; `process.env` ban outside `config/`; `max-lines` with a baseline.
- **Web:** `boundaries/entry-point` or steiger; `eslint-plugin-jsx-a11y`; `react/jsx-no-bind`; `exhaustive-deps` as an error; `@tanstack/eslint-plugin-query`; ban raw `fetch` outside `shared/api`; `styles:check` for hex colors, an `!important` budget and story coverage.
- **Cross-cutting:** `dependency-cruiser` cycle baseline, `knip`, `publint` and `@arethetypeswrong/cli`, `syncpack`, `no-restricted-imports` for `@languon/*/*` and `packages/*/{src,dist}`.

## 6. Suggested order

1. Fix the HMAC secret fallback (B1).
2. Fix `AGENTS.md:14-15`, add the path-to-AGENTS.md table and the sandbox escalation note (A1, A5, A6).
3. Add web `error.tsx` and `global-error.tsx` (W1).
4. Move web onto the shared refresh coordinator and API client (P1, W3).
5. Cut root `AGENTS.md` and merge the skills (A2, A3).
6. Add the boundary lints with baselines.
7. Write the scaffolders and new skills.
