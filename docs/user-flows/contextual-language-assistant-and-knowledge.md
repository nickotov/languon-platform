---
feature: contextual-language-assistant-and-knowledge
title: Contextual Language Assistant and Knowledge
status: current
last_verified: 2026-11-15
surfaces:
    - browser
    - api
source_paths:
    - .agent/features/071-reliable-lesson-runs/**
    - packages/contracts/src/generation-run-preview.ts
      - .agent/features/070-composable-lesson-generation/**
      - packages/contracts/src/knowledge-content-proposals.ts
      - packages/contracts/src/generation-runs.ts
      - .agent/improvements/contextual-picker-polish.md
      - apps/web/src/fsd/shared/ui/command-menu/command-menu.tsx
      - .agent/features/069-contextual-exercise-discovery/**
      - packages/contracts/src/conversation-prompt-mentions.ts
      - .agent/features/051-learner-portrait/**
      - apps/backend/src/modules/learner-portraits/**
      - packages/contracts/src/learner-portrait.ts
      - packages/contracts/src/portrait-interview.ts
      - .agent/features/044-contextual-language-assistant-and-knowledge/**
      - .agent/features/060-intent-aware-learning-content/**
      - .agent/features/061-reliable-learning-content-pipeline/**
      - apps/backend/src/modules/conversations/**
      - apps/backend/src/modules/authentication/application/ports/rate-limiter.ts
      - apps/backend/src/modules/authentication/infrastructure/rate-limit/redis-rate-limiter.ts
      - apps/backend/src/modules/knowledge/**
      - apps/backend/src/modules/dictionaries/**
      - apps/backend/src/modules/texts/**
      - apps/backend/src/modules/users/**
      - apps/backend/src/modules/ai-credits/**
      - apps/backend/src/modules/text-ai/**
      - apps/backend/src/infrastructure/text-ai/**
      - apps/backend/src/infrastructure/worker/**
      - apps/backend/src/app.ts
      - apps/backend/src/index.ts
      - apps/backend/drizzle/**
      - apps/backend/tests/support/contextual-assistant-*.ts
      - apps/backend/tests/integration/modules/conversations/**
      - apps/backend/tests/integration/modules/authentication/infrastructure/redis-concurrent-requests.test.ts
      - apps/backend/tests/integration/modules/authentication/infrastructure/production-redis-tls-acl.test.ts
      - infra/deploy/redis.production.acl.example
      - apps/web/src/app/knowledge/**
      - apps/web/src/fsd/shared/ui/companion-layout/**
      - apps/web/src/fsd/shared/ui/menu/**
      - apps/web/src/fsd/shared/ui/styles/menu-common.module.css
      - apps/web/src/fsd/pages/texts/ui/workspace-page/**
      - apps/web/src/fsd/pages/texts/ui/styles/workspace-page-common.module.css
      - apps/web/src/fsd/pages/shared-dictionary/**
      - apps/web/src/fsd/features/flashcard-training/ui/training-launcher/**
      - apps/web/next.config.mjs
      - apps/web/src/fsd/widgets/contextual-assistant/**
      - apps/web/src/fsd/features/conversation-preferences/**
      - apps/web/src/fsd/features/knowledge-notes/**
      - apps/web/src/fsd/entities/conversation/**
      - apps/web/src/fsd/entities/learner-portrait/**
      - apps/web/src/fsd/entities/knowledge/**
      - apps/web/src/fsd/pages/knowledge/**
      - apps/web/src/fsd/pages/profile/**
      - apps/web/src/fsd/widgets/dictionary-editor/**
      - apps/web/src/fsd/features/text-reading/**
      - apps/web/src/fsd/widgets/app-shell/**
      - packages/contracts/src/contextual-assistant.ts
      - packages/prompts/src/local/contextual-language-tutor.ts
      - scripts/run-contextual-assistant-e2e.mjs
e2e_command: contextual-assistant
e2e_tests:
    - apps/backend/tests/integration/modules/conversations/contextual-assistant.journeys.test.ts
    - apps/web/tests/e2e/contextual-assistant.journeys.spec.ts
e2e_scenarios:
    - source-chat-save-knowledge
    - knowledge-revision-stale-delete
    - private-shared-source-lifecycle
    - durable-close-reopen-stop-retry
    - dictionary-card-copies-preserve-visible-fields
related_features:
    - reliable-lesson-runs
      - composable-lesson-generation
      - reliable-learning-content-pipeline
      - intent-aware-learning-content
      - ai-accounting
      - learner-portrait
      - persistent-tutor-modes
      - knowledge-workspace
      - texts
      - dictionary-platform
      - magic-profile-page
      - user-ai-model-preferences-backend
      - ai-credit-wallet
      - profile-account-controls
---

# Contextual Language Assistant and Knowledge

## What this verifies

Signed-in learners ask about an accessible dictionary, text, or saved Knowledge
note. Each source-associated conversation is private to its learner. The
assistant streams explanations and can propose an editable Knowledge draft.
Only the learner's explicit save publishes the draft to the private library.
Saved notes have independent revisions and no originating-source links.

Execution status and limitations are recorded in feature 044’s EVIDENCE.md.
Provider quality and real paid model calls are outside deterministic regression
coverage.

## Start the development environment

The normal manual environment uses Node 24, pnpm, the documented local
PostgreSQL/Redis infrastructure, current project migrations, and the backend,
web, and durable worker commands from the root README. Configure the selected
Flash model and synthetic credit grants before a manual paid-provider check.
Never use a real learner account for verification.

The deterministic mapped suite starts the real backend and web with a test-only
composition. Success and persistence journeys replace only the external model boundary, retaining real
authentication, PostgreSQL, Redis, Mastra, tools, source authorization,
streaming, accounting, and Knowledge publication. It never resets schemas or
contacts a paid model. Provision exclusive disposable PostgreSQL on loopback
port 55444 with database `languon_auth_assistant_web_test`, and Redis on loopback
port 56444 database 1. The targets must contain no valuable data.

```sh
ALLOW_DISPOSABLE_DATABASE_TESTS=true \
ALLOW_DISPOSABLE_REDIS_TESTS=true \
AUTH_TEST_DATABASE_URL=postgresql://test:test@127.0.0.1:55444/languon_auth_assistant_web_test \
AUTH_TEST_DATABASE_CONFIRM=languon_auth_assistant_web_test \
AUTH_TEST_REDIS_URL=redis://127.0.0.1:56444/1 \
AUTH_TEST_REDIS_CONFIRM=127.0.0.1:56444/1 \
pnpm test:e2e:contextual-assistant
```

The runner rejects missing confirmations, remote hosts, default ports, or other
database names. It runs composed HTTP tests first, then starts the fixture on
4006 and Next.js on 3336. Both ports must be free. Fixture identities are random
`example.test` accounts with synthetic passwords and local code `0000`.
The runner preserves and restores the existing generated `next-env.d.ts` bytes
on success or failure. Use the registered runner; direct dedicated Playwright
configuration startup requires its guard and does not own this cleanup.

## Browser verification

### Contextual exercise discovery

The editor and workspace chat use compact floating command menus. Chat opens above
its composer; neither menu expands the writing area. Icon category rows lead to
Basic/Learning blocks, exercises or references. Use the menu's search field to
filter. `/` leaves focus in the writing area: continuing to type, paste or compose
text dismisses the menu and preserves that input. Clicking back into the writing
area also dismisses it. Arrow Down enters commands; Up/Down navigate, Enter
activates a result, and Escape goes Back from a submenu or closes the root. Small
Back/Close controls remain labelled for keyboard and screen-reader use. Preview
returns to the same query, scroll position and control. Text search/details share
this surface rather than opening a detached second popup.

In an editable space, type `/` in ordinary text or use **Add block**. Browse Basic
blocks, Learning blocks, Exercises and Library. Search exercise names or IDs;
all 22 activities are grouped by category. Preview opens a local interactive
example without selecting it, changing the document or generating AI work.
Closing returns to the picker. On narrow screens the preview uses a sheet.

Choose **Create manually · Custom** to open the matching answer format. This
creates Custom content rather than assigning named-exercise semantics. Choose
**Generate with AI** to prepare an editable chat draft; existing prose is retained.
Sending and later inserting/saving generated material remain explicit.

In workspace chat, `/` or the context button can insert exercise and current-note
block chips at the cursor. For example: “Generate [Choose meaning] for words in
[At the library].” Exercise chips select types; the prompt specifies count, or
one per selected type is used. Multiple types share the referenced source set.
The advanced picker retains its explicit count/settings contract. Missing or
incompatible sources require clarification instead of silent substitution.

Exercise-chip preview is local and does not send the prompt. Copied Text materials
remain attachments outside the input. Inline chips can be navigated/deleted with
the keyboard; Enter sends and Shift+Enter adds a line outside an open picker.
Historical chips retain their displayed text; their IDs never grant cross-note
access. Cancelling insertion/preview leaves the draft editable.

1. Sign in and open an owned dictionary or text. The circular AI tutor launcher is visible
   at the lower right. It does not load conversation history or subscribe to events
   until opened. Select **Open language tutor**.
   Hovering the icon on desktop shows **AI Tutor**. The non-modal **Language
   tutor** widget names its source. On desktop it opens in a dedicated slot to
   the right of the text dialog body or dictionary content, leaving the source
   scrollable, selectable and clickable. **More options** offers **Detached chat**:
   enable it for the floating chat, with corner docking and reading-size options;
   disable it to return beside the source. Switching placement preserves the
   unfinished question and conversation. While attached on desktop, **Half-width
   chat (50%)** splits the available workspace evenly between source and tutor;
   selecting it again restores the default chat width. Detaching leaves the
   floating chat width unchanged, and reattaching restores the selected split.
   Dictionary add-card and practice actions
   use icon buttons with descriptive tooltips on desktop.
   On a shared dictionary, a signed-in reader gets the same right-side tutor
   slot. A signed-out visitor sees **Sign in to ask the language assistant**
   inside the main dictionary content, with no collapsed chat slot hiding it.
2. Ask about meaning or grammar. A visible activity indicator covers admission,
   waiting for the first text, and tool work. The indicator shows **Writing…** as
   small text updates arrive and **Working…** while generation pauses; it remains
   visible even when an assistant placeholder is empty. Completed, failed and
   explicitly stopped turns remove the activity indicator. Streamed Markdown
   remains readable while incomplete and settles to the final explanation.
   Observe the material discussed and final response. Passive credit, budget and
   spending details are available in Settings rather than beside answers; the
   tutor has no billing trigger or usage popover.
   **Minimize tutor** folds the widget into the lower-right pill while preserving
   the question, attachments, scroll, note edits and running response. **Open language
   tutor** returns to the same conversation. **New conversation** starts separate
   history. Scrolling upward during streaming keeps that position; **Jump to latest**
   returns to the newest text.
   For dictionary questions, open **Add context /**, find and select a card. Close
   the picker and expand its attached chip to review all available fields. Repeat
   for a second card. Copies expose labeled source, translation, enabled
   definition/transcription/examples and field languages. Reopen after sending;
   the copied content remains readable with appropriate language direction.
   **Mode** offers **Auto**, **Explain**, **Correct** and **Practice**. The chosen
   mode belongs to this private conversation and survives closing and refreshing.
   Another existing conversation retains its own mode. **Use as my defaults**
   applies the choice to newly created conversations; changing an existing chat
   does not change the others. Modes preserve the language-tutor scope and do
   not enable external search or omit the complete document context.
   If saving a mode or defaults fails, **Retry settings** repeats that settings
   operation with the chosen values. It never submits the previous question
   again. A pending selection retains focus and keeps its popover open.
   **Conversation history** opens the source’s saved chats. Deleting a history row
   opens confirmation; cancelling retains it, confirming removes its conversation.
3. Ask for a Knowledge note. A compact **Knowledge draft** appears. Before saving it,
   the Knowledge library remains unchanged. Select **Review and save** to open
   the dedicated editor. Folding and reopening preserves unsaved editor changes.
   Edit its title, explanation,
   summary, categories, and languages, then select **Save to Knowledge**.
4. Open **Knowledge**. Search by saved wording and filter by category/studied
   language. Open the saved note in its editor-and-tutor workspace, edit it, and
   select **Save** to publish a revision. Inline property chips beneath the document title open optional summary,
   category and language editors; **Document actions** → **Revision history** exposes
   earlier content. Restoring an earlier revision creates a new current version.
   The workspace's separate draft recovery, copied Text references and sharing
   journeys are covered in [Knowledge workspace](./knowledge-workspace.md).
   That guide also owns the intent-aware generation journey: conversational help
   stays in chat; learning explanations may offer document insertion; explicit
   vocabulary/grammar/text/exercise requests produce typed reviewable proposals
   after material requirements are resolved. Exact prior-proposal follow-ups are
   limited to that owned Knowledge chat. This does not enable standalone
   interactive Knowledge-block generation in dictionary/text or shared-source conversations.
   Owned active dictionary chats have a separate typed card-snippet capability:
   see [Dictionary chat snippets](dictionary-chat-snippets.md), including the
   `owned-chat-review-and-apply-snippets` scenario for read-only selection,
   Append/Prepend/Replace, retained history and current-setting writes.
5. Ask about a saved note and request a revision. Change the saved note elsewhere
   before applying the draft. Its update is rejected; the draft remains for
   comparison or **Save as a new note**. No silent overwrite occurs.
6. For text and dictionary contexts on a narrow viewport, the tutor opens as a
   bottom sheet at full available height. The Knowledge document workspace uses
   separate Document/Tutor tabs below 768px and a tablet overlay, as covered in
   the linked Knowledge workspace guide.
   It appears above the dictionary action buttons so they cannot cover the chat.
   Its handle and header controls switch between full and partial heights. Repeat fold/reopen at 390px and 320px and explicitly **Stop** a running
   response. Incomplete output is labeled without a passive billing badge or
   usage disclosure. **Retry response** starts only after
   learner action; it retains the original question without duplication.
7. Confirm **Delete note** and revisit its URL. It is unavailable, together with
   its source-associated conversations. Independently saved other notes remain.

Opening and folding use restrained transitions; reduced-motion preferences suppress
those transitions. Observe focus, labels, keyboard access, narrow-screen overflow, browser console
errors, and unexpected failed requests. Streaming cancellation may abort the
subscription; this is expected and does not cancel durable work.

## Action budgets and response limits

The saved maximum is managed in Settings AI preferences; passive balance,
budget, provider names and model selection stay out of the composer.
Sending still authorizes spending within that maximum and available balance.
A reduced allowance returns an explicit Send/Top up/Keep editing offer before
admission. Reconfirm a newer reduced offer; it cannot silently shrink an already
reviewed authorization. Response limit reached offers explicit Continue as a new
action/budget. Disconnecting only unsubscribes: generation continues until it
finishes or the learner selects Stop. Reconnect replays durable events.
You can select and copy your own messages in either color theme. For a multi-stage Knowledge lesson, internal continuation commands and checkpoint notices stay out of the transcript. The lesson card reports progress and shows the material title and review action when the proposal is ready. Expand a source disclosure beside the reply to read an excerpt used by the tutor.

Normal admission and event delivery update the active chat without reloading an
unchanged document workspace or repeatedly fetching proposal history on every
turn-state change. Reconnect reconciles canonical data without submitting the
question again. First-send automatic note naming remains synchronized.

The tutor prepares compact historical context once for an admitted action.
Completed tool work can be represented by concise outcomes, while exact selected
source material remains available through authorized reads. Current editor text,
copied references and a source read needed by the next model step are not silently
discarded. Compact history is not permission to read a different learner's data.

The dedicated [AI accounting guide](./ai-accounting.md) owns the repeatable
settings, quote, canonical billing and Continue scenarios. This guide retains
source access, publication, modes and durable lifecycle coverage.

## Composable lesson generation

Owned Knowledge requests can prepare one ordered proposal containing prose and several learning blocks. A single approval covers the lesson within its spending limits. Larger lessons retain validated parts across automatic stages and bounded retries. Paused plans can be revised with reuse; changed sources require an explicit captured/current choice. Stop preserves eligible usage charges, technical failure is free for the current stage, and earlier charges remain. Review, Insert into the working draft and Save are separate actions. Dictionary/text/shared-source authoring permissions remain unchanged. The [Knowledge workspace journey](knowledge-workspace.md#composable-lessons-and-continuation) owns the full continuation, revision, source choice and mixed insertion recipe.

## API verification

Use bearer tokens obtained through normal local signup/verification. Requests
with an Origin use the configured local web origin. Shared-source requests also
require `X-Languon-Share-Key`; never put the secret into logs or saved examples.

1. `POST /conversations` with an accessible typed source, then
   `POST /conversations/:id/turns` with a fresh `requestId`. Replaying the same
   request returns the same turn. `GET /conversations/:id` shows canonical
   messages, turns, usage, and private drafts.
2. `GET /conversations/:id/events?after=0` streams durable events. Reconnect with
   the last event cursor; do not admit a second turn to reconnect. Explicit
   `POST /conversations/:id/turns/:turnId/stop` cancels work.
3. Edit a draft through `PATCH /conversations/:id/drafts/:draftId`, then publish
   through its `/publish` route using a fresh operation ID and current version.
   `GET /knowledge` excludes unpublished drafts.
4. Update a note through `PATCH /knowledge/:id` using `expectedVersion`. A stale
   version returns 409. `/revisions` exposes history; `/restore` creates a new
   version. Confirmed versioned `DELETE /knowledge/:id` removes the note/history.
5. Use a second learner on a shared dictionary. The share capability authorizes the
   source, never another learner's private conversation. Revoke sharing and
   verify source conversation reads fail while a previously published private
   Knowledge note remains accessible to its owner.

## E2E coverage

| Scenario                                         | Observable proof                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `source-chat-save-knowledge`                     | Attached text layout with reversible 50% width, circular launcher tooltip, detached/reattached draft and split retention, non-modal source selection, first-text waiting and midstream pause indicators, rendered incremental timing, folded editor retention, explicit publication and note revisions; persisted tutor modes, independent existing chats, saved defaults and inheritance by new chats; failed preference/default writes retry the same operation without creating a turn. |
| `knowledge-revision-stale-delete`                | Composed authenticated HTTP, idempotent turn, real SDK proposal/accounting, stale draft retention/new-note path, restore history, deletion and owner isolation.                                                                                                                                                                                                                                                                                                                            |
| `private-shared-source-lifecycle`                | Real dictionary share capability, private reader conversation, denial to another learner, revocation and independently saved note survival.                                                                                                                                                                                                                                                                                                                                                |
| `durable-close-reopen-stop-retry`                | Narrow bottom-sheet fold/reopen during work, no duplicate admission, explicit Stop, retained incomplete output, deterministic provider failure and explicit retry.                                                                                                                                                                                                                                                                                                                         |
| `dictionary-card-copies-preserve-visible-fields` | Attached dictionary layout, desktop action tooltip and mobile chat stacking, real card APIs, fold-retained copies, field labels/languages, prompt delivery and readable history.                                                                                                                                                                                                                                                                                                           |

The `dictionary-card-copies-preserve-visible-fields` scenario also rotates a real sharing capability,
opens the shared page as a separate authenticated reader and verifies right-side
placement. An isolated signed-out browser context verifies the sign-in link is
visible and clickable inside the main content.

The source-chat browser journey delays only the external deterministic provider,
emits four-character chunks every 140ms with a deliberate 1.1-second pause, and
records actual rendered text mutations. It asserts prefix-preserving small
updates, repeated subsecond delivery, empty-placeholder activity, pause activity,
and completion cleanup. A second authorized subscription through the actual
Next.js SSE proxy records wire delivery before display smoothing. It requires
at least three distinct increasing-content arrivals separated by more than40ms
and less than500ms, excluding coalesced same-packet bursts; a one-second polling
regression cannot pass through animation alone. The existing narrow-screen journey retains real
close/reopen, Stop, failure and explicit retry checks. No internal application
layer or network transport is replaced for this streaming proof.

Exhaustive category/schema validation, concurrency fences, accounting races,
observer/reflector budgets, source-copy markup, and SQL cleanup invariants remain
in focused domain, contract, repository, worker, and lifecycle tests.
The card-copy browser journey also checks model-unavailable guidance using one
explicitly controlled admission response before continuing through real
admission. That observation proves rendered guidance only; backend model and
accounting behavior have separate real composed HTTP/integration coverage.

## Expected failure and edge cases

- A missing/archived/inaccessible primary source hides its private conversations
  and drafts. Permanent primary deletion removes associated conversation data.
- A stale note or draft version returns conflict and preserves learner edits.
  A deleted target cannot be implicitly recreated by publishing an update.
- Administration chooses compatible routes and approved bounded fallbacks.
  Learners never see or choose a model. Exhausted routes show a neutral error
  with explicit Retry; questions remain. Capacity/credit failures never silently charge
  an unissued provider call; incurred dispatched work remains accounted.
- When generation fails, the turn keeps the learner’s message and offers **Retry**.
  If the provider outcome is unknown, the notice explains that completion could
  not be confirmed. Other saved generation failures also display a turn-specific
  notice. For example, a scope change explains that the request could not be
  completed under its allowance. Retry sends the original request again.
- When a plan names several listening activities without quantities, the tutor
  can use one question per uncounted activity. It preserves explicit quantities
  and asks for clarification when those quantities conflict with the total.
- Technical provider failures keep the learner question and incomplete assistant
  output, release the credit hold, and charge the learner nothing. Canonical
  API detail retains released billing and zero charged credits; the tutor shows
  the failure and explicit Retry without a billing badge or usage popover.
  API usage remains reported, estimated, or unknown according to the evidence;
  missing provider usage must not become a measured zero or an unsupported estimate. Provider expense remains an operator accounting
  concern. Reopening reconnects; retrying always requires explicit learner action.
- A learner can keep at most eight active assistant event subscriptions. Rapid
  reconnect attempts are also limited to twelve per minute. A busy/rate-limit
  response preserves durable work; wait briefly and retry the connection.
- A question and its attachments have an aggregate encoded limit of 8,000 UTF-8
  bytes, including private source metadata and a 1,024-byte transport allowance.
  This applies to dictionary/text chat. Knowledge workspace turns have separate
  configurable editor and copied-reference character allowances, plus an
  applicable model-call input budget. Genuinely oversized noncompactable current
  input returns `context_too_large` before a queued turn, credit hold or model
  dispatch. Older history remains eligible for compaction. Guidance identifies
  document/chat context rather than blaming only a short question or its attachments.
- Unsaved source content participates only after **Use current draft**. Saved
  source edits refresh the next admitted turn; earlier wording is preserved.
- Model/source text cannot authorize saving, deleting, or reading another source.
  AI explanations are not marked verified and may contain mistakes.

## Related learner portrait coverage

**Response settings** includes the per-chat portrait switch, independent manual
preferences and **From portrait** / **Manual** origins. Global off disables
portrait use for every conversation; changing a preference applies from the next
message and does not erase earlier personal context in chat history. The
[learner portrait guide](learner-portrait.md) owns its approval, separate
enablement and global-off browser scenario. This guide's existing scenarios
continue to own source access, modes, streaming, Knowledge publication and
recovery; they do not claim complete portrait preference coverage.

## Automated regression checks

Run the mapped `pnpm test:e2e:contextual-assistant` command with the exclusive
environment above. Playwright arguments after `--` filter only its browser
phase; the composed HTTP phase always runs. The real-browser tests check page
errors, unexpected request failures/500s, desktop/narrow rendering, and retain
traces/screenshots for failures.

```sh
node --test scripts/run-contextual-assistant-e2e.test.mjs
pnpm user-flow:e2e -- check contextual-language-assistant-and-knowledge
pnpm docs:user-flows:check
```

## Troubleshooting

A rejected environment is intentional: inspect host, exact target name, port,
database number, and confirmations. A database connection failure requires the
dedicated disposable infrastructure; never substitute the normal development
database. A 503 admission requires the fixture's seeded Flash configuration and
current worker capability observation. A busy local port must be released by
its owning task before rerunning. Model-tool/memory errors belong to SDK or
composition verification and must not be hidden by mocking internal services.

## Cleanup

The runner shuts down owned web/backend child processes. Fixture cleanup removes
only its random Redis namespace; synthetic PostgreSQL rows remain for diagnosis.
Stop the task-owned disposable containers after collecting evidence. Removing
those exclusive containers/data is optional and destructive; never run reset or
cleanup commands against shared, staging, production, or normal developer data.

Prepared Knowledge lessons expose a private read-only **View prepared content** preview and individual exercise progress. Internal stages continue automatically within the original approved credit/provider ceilings; Stop revokes the whole authorization. Recoverable validation failures trigger bounded automatic retries. If those attempts are exhausted, the learner can preview completed work and change the affected part in **Adjust plan**. The AI panel lets the owner insert one complete lesson part or all missing parts at the cursor or document end. Removing a part makes it available again. See the [Knowledge lesson flow](knowledge-workspace.md#composable-lessons-and-continuation).
