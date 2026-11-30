---
feature: interactive-workbooks
title: Interactive workbooks
status: current
last_verified: 2026-11-15
surfaces:
    - browser
    - api
source_paths:
    - .agent/features/071-reliable-lesson-runs/**
    - .agent/features/078-exercise-history-reset/**
    - packages/contracts/src/generation-run-preview.ts
      - .agent/features/070-composable-lesson-generation/**
      - packages/contracts/src/knowledge-content-proposals.ts
      - packages/contracts/src/generation-runs.ts
      - .agent/improvements/contextual-picker-polish.md
      - apps/web/src/fsd/shared/ui/command-menu/command-menu.tsx
      - .agent/features/069-contextual-exercise-discovery/**
      - packages/contracts/src/conversation-prompt-mentions.ts
      - .agent/features/059-interactive-workbooks/**
      - .agent/features/060-intent-aware-learning-content/**
      - .agent/features/061-reliable-learning-content-pipeline/**
      - .agent/features/067-named-text-exercises/**
      - apps/web/src/app/workbooks/**
      - apps/web/src/app/shared/workbooks/**
      - apps/web/src/fsd/features/workbooks/**
      - apps/web/src/fsd/features/workbook-learning/**
      - apps/web/src/fsd/features/knowledge-notes/**
      - apps/web/src/fsd/entities/learning-blocks/**
      - apps/web/src/fsd/entities/knowledge/api/knowledge-media-api.ts
      - apps/web/src/fsd/widgets/knowledge-speech/**
      - apps/web/src/fsd/widgets/knowledge-transcription/**
      - apps/web/src/fsd/widgets/knowledge-private-translation/**
      - apps/web/src/fsd/widgets/knowledge-vocabulary/**
      - apps/web/src/fsd/pages/workbooks/**
      - apps/web/src/fsd/pages/knowledge/**
      - apps/backend/src/modules/knowledge/**
      - apps/backend/src/modules/conversations/**
      - apps/backend/src/modules/speech/infrastructure/knowledge-*.ts
      - apps/backend/src/modules/speech/infrastructure/knowledge-*.sql
      - apps/backend/src/modules/texts/infrastructure/persistence/drizzle/texts-job-claim.ts
      - apps/backend/src/modules/texts/infrastructure/persistence/drizzle/texts-job-support.ts
      - apps/backend/drizzle/**
      - packages/contracts/src/contextual-assistant.ts
      - packages/contracts/src/knowledge*.ts
      - packages/contracts/src/learning-blocks.ts
      - packages/contracts/src/named-exercises.ts
      - packages/contracts/src/exercise-activity*.ts
      - packages/contracts/src/exercise-generation.ts
      - packages/contracts/src/workbook-learning.ts
      - packages/contracts/src/workbooks.ts
      - packages/contracts/src/learning/sentences.ts
      - packages/contracts/src/speech/**
      - apps/backend/tests/support/contextual-assistant-fixture.ts
      - apps/backend/tests/support/knowledge-private-translation-fixture.ts
      - apps/backend/src/modules/texts/application/texts-worker-service.ts
      - apps/backend/src/modules/texts/infrastructure/ai/texts-ai-provider.ts
      - scripts/critical-flows/registry.mjs
e2e_command: contextual-assistant
e2e_tests:
    - apps/web/tests/e2e/interactive-workbooks.journeys.spec.ts
e2e_scenarios:
    - manual-exercise-set-authoring
    - contextual-exercise-discovery
    - author-blocks-publish-practice
    - workbook-share-private-copy-revoke
    - block-review-atomic-edit-inline-feedback
    - named-exercise-picker-authoring
    - named-exercise-ai-feedback
    - erase-private-exercise-history
related_features:
    - exercise-history-reset
    - reliable-lesson-runs
      - composable-lesson-generation
      - reliable-learning-content-pipeline
      - intent-aware-learning-content
      - knowledge-workspace
      - contextual-language-assistant-and-knowledge
---

# Interactive workbooks

## What this verifies

Authors compose reusable learning blocks in Knowledge notes, explicitly publish
saved content, and arrange notes into private ordered workbooks. Learners read
shared saved material and keep their answers and completion private. Copies are
independent. Workbook links are revocable and do not expose working drafts.

The two initial mapped journeys passed in a real browser on 2026-10-28. This
guide remains draft while the rest of the feature is implemented. The v16 migration
updates the three mapped scenarios below; their current revision still requires
execution before updating `last_verified`. The journeys cover
manual grammar, vocabulary, free-text exercises, uploaded audio, private practice,
ordering, sharing, copying, revocation and hostile text rendering. The retained historical results are not proof of the new side-editor, atomic AI,
inline evaluation or proposal-update behavior. Speech generation/transcription and
remaining feature-wide journeys still need final evidence before completion. Course generation,
group-wide AI context, grading and teacher visibility are explicitly deferred.

## Start the development environment

Use Node 24, pnpm, Docker and the installed project Playwright Chromium browser.
The existing critical runner owns disposable PostgreSQL and Redis containers,
checks free ports, builds shared packages, migrates the database and starts the
real backend and Next.js application. Its assistant profile uses loopback
PostgreSQL 55488, Redis 56488 database 1, backend 4006 and web 3336, with database
`languon_auth_assistant_web_test`. No paid providers are invoked. Only the external
model boundary is deterministic; authentication, storage and HTTP are real.
The paid vocabulary-generation scenario explicitly configures its synthetic
author’s existing per-action preference to 100 credits; its wallet is seeded
by the guarded fixture. This does not change application defaults.

Run the registered focused journey from the repository root:

```sh
pnpm test:e2e:critical -- --flow interactive-workbooks
```

The runner owns cleanup; do not attach these tests to an existing development or
shared database. For ordinary manual development use the root README setup and
synthetic accounts. API health must succeed before browser interaction.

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

Choose **Exercises → Custom exercise set** to write several questions. The first
question opens for editing. Select another prompt to work on that question, or
use **Add question** to start a new one. Switching questions preserves unfinished
answers. For multiple choice, select the correct answer beside its text. Open the
hint and source controls to link relevant passages. Each selected passage stays
associated with its question. Audio blocks use the same question editor.

A named activity displays its protected question and answer key. To rewrite the
question, choose **Convert to custom exercise** and confirm the conversion in
the editor. **Add to sheet** inserts a new exercise or set at the captured
position. **Apply to sheet** updates existing exercises in the working draft.
Document **Save** publishes the result.

**Close** dismisses an untouched exercise editor immediately, including a new
blank exercise. Restoring the opening values also allows immediate dismissal.
Closing with unapplied changes offers **Keep editing** and **Discard changes**.
Keeping the draft retains incomplete question text.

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

1. Sign up with a synthetic account and create a Knowledge note. Add grammar,
   vocabulary and an exercise through the **Add block** menu below the document.
   Standard learning types are under **Learning blocks**; exercises and manual
   sets are under **Exercises**.
   A chat-generated vocabulary proposal appears beside its originating tutor reply
   as one compact bordered preview with a type/count header and action footer,
   without nested oversized cards. **Review** opens the full prepared material
   in a right-side panel on desktop or bottom sheet on mobile. It completes its
   follow-up response and changes the draft only after
   **Insert**. Its acknowledgement is not offered as a separate
   plain-text document edit. The owned Knowledge chat distinguishes learning
   material generation from conversation and explanations. Requests for several
   new components produce one complete ordered proposal after material gaps are
   clarified; a Markdown list does not count as an interactive exercise result.
   Exact follow-ups may use an unapplied proposal in that same chat. The
   [Knowledge workspace guide](./knowledge-workspace.md#intent-aware-content-generation)
   owns that routing/clarification journey and its evidence, including continuing
   with a new request after applying a large vocabulary block. Generators share
   one validated publication operation: mixed requested content appears only
   after every component is ready. The compact acknowledgement refers to the
   exact stored proposal; it is not a replacement for its full Review content.
   An empty note keeps audio prerequisites and unavailable copying out of the
   writing area. Library insertion stays a compact secondary action. Existing
   blocks have a drag handle for whole-block selection/reordering and a heading-right
   **Block settings** menu for Edit, Copy, Duplicate, Move up/down and Delete.
   Drag handles sit in the left gutter, outside custom content. Hover an ordinary
   paragraph, heading, list, quotation or table to reveal its handle. Drag it as
   a whole block; lists and tables preserve their nested contents. Enter/Space
   selects that block and Alt+Up/Down moves it with the keyboard.
   Focus prose and use Shift+Tab to reach its handle directly; Alt+Up/Down also
   works from the current prose selection without hovering. Read-only notes
   expose no author drag controls. A document edit during dragging cancels a stale
   ordinary-block drop rather than inserting older content.
   A **Write here…** line before a first custom block lets the author insert prose
   above it. It returns when the leading paragraph is removed and is not saved as
   synthetic content. Existing writable lines after logical blocks remain usable.
   Selecting a block does not show prose-selection actions; these appear only
   for selected text. The menu is keyboard accessible and usable on narrow screens.
   Reload preserves the dragged order after explicit Save. **Edit** opens the
   type-specific side dialog (440px desktop) or expandable mobile bottom sheet.
   Existing vocabulary/text editors keep language fields under a collapsed
   **Languages** settings disclosure; new blocks open that disclosure initially.
   Open it only when changing the language pair.
   Its local changes need **Apply** before entering the working draft;
   explicit document **Save** publishes them. Dirty dismissal offers Continue
   or Discard. Audio preparation is inside the relevant block editor. An audio
   shell may exist without a recording; it must not show a fake playable asset. A pending
   request, confirmation or generated preview remains reachable if its last
   eligible source block is removed; changing a draft does not cancel or
   discard the operation. Supply the exercise question,
   reference answer and short explanation. Upload a synthetic WAV audio file.
2. The topbar uses icon-only **Save** and **Practice saved note** controls with
   localized accessible names and tooltips. In **Document actions**, select
   **Learner preview** to read the current draft using the shared-note presentation.
   The title, prose and custom blocks are read-only; author editing/drag controls
   and the formatting toolbar are hidden. Prepared exercises can be expanded,
   answered and revealed locally without writing practice history or requesting
   AI feedback. Shared links still show only the last saved version. The checked
   menu option toggles back, and **Back to editing** restores the mounted editor
   with its unsaved content and history intact. Verify this on desktop and mobile.
   Save retains its disabled/loading
   states and explanatory tooltip. Select **Save**, reload, and open
   **Practice saved note**. The published blocks
   and playable uploaded audio persist. With transcription deliberately unavailable,
   **Prepare transcription** shows an honest provider/pricing/credit-configuration
   warning. Manual speech source and transcript fields remain usable without
   applying or publishing them; this fixture invokes no transcription provider.
   Exercise sets and individual tasks are
   folded initially. Select a question to show its answer controls directly below
   the prompt. Keep the first question open while answering another. Each row
   keeps its own choices, hints and results. Set **Language being studied** in the
   document properties to choose the built-in practice language. If the
   document language has no interface translation, practice uses the current
   app language. Authored questions and answers keep their original wording.
   For multiple-choice and fill-in-the-blank questions, **Check** compares the
   response with the prepared answer. Open **More exercise actions** for
   optional AI checking and answer reveal. For free text, use **Check with AI**
   to request evaluation. The saved response stays unevaluated until a result
   is available. Feedback, Hint and
   Show answer results stay below that question. Reveal its explanation and mark
   the note complete. Signed-in hint, transcript, answer-reveal and
   retry actions wait until private progress loads, so an early interaction
   cannot appear successful without being recorded. Anonymous prepared reading
   remains available. Reload preserves private progress. A saved
   free-text attempt remains unevaluated until a real completed AI result; valid
   alternative wording can be recognized without changing the author material.
   In the vocabulary block, open its heading settings menu and choose **Cards**, start a round and mark
   the entry Known. This practices the saved block directly; saving a dictionary
   is optional and independent. The signed-in learner’s rating persists privately.
   Choose **Sentence practice** in that same menu for a prepared bilingual example. Reveal
   its reference answer for free; the manual review is saved only for that learner.
   Edit the bilingual reading block: choose **Prepared translation → Add translation**
   to add another prepared language, then select existing languages to edit them.
   Applying preserves other prepared translations and their order.
   On the authored bilingual reading block, switch between **Original** and
   **Bilingual** and see the prepared translation without changing its source.
   Use **Save to Texts** in the heading settings menu, preview the prepared aligned text, and explicitly save
   an independent Text copy. This action does not call AI or mutate the block.
3. Open **Workbooks**. The owner list starts with the 50 most recently updated workbooks. Choose **Load more** to append the next page until every workbook is visible. Create a workbook and add a saved note. Share it, then add
   another note: explicit acknowledgement explains that workbook readers gain
   access. Move notes and verify the reader starts with the first saved note and
   can use previous/next navigation.
4. Open the link in a fresh anonymous browser. Reading works; saved practice and
   copying require sign-in. Sign in as a different synthetic learner, answer an
   exercise inline, optionally request AI feedback from that reader’s credits,
   and mark the note complete. The workbook shows one completed note;
   the author’s own count stays zero and does not expose the reader’s attempt.
   On a bilingual block, anonymous readers see no private-translation control.
   A signed-in reader selects a private target in the inline translation-language
   picker and requests its translation, explicitly confirms
   any reduced allowance, and sees only that actor's private overlay. A second
   signed-in reader and the author continue to see the unchanged prepared shared
   translation. The deterministic fixture replaces only external Texts-provider
   HTTP; shared-note authorization, jobs, settlement and overlays are real.
5. Copy the workbook. Revoke the original link as its owner. The original shared
   view becomes unavailable while the independent ordered copy still opens.
6. On a saved video exercise, keep the transcript hidden, reveal **Hint** and use
   **Replay passage**. Only the selected passage appears; replay opens its safe
   timestamped YouTube embed. Independently reveal the source video's transcript
   and replay its timed passage. Hint use is recorded privately without creating
   an answer attempt. A bilingual reading exercise similarly reveals only its
   selected original passage, with no media replay action. The deterministic
   browser fixture replaces only the remote
   video hosting response, and makes no claim of automatic video understanding.
   Direct video uses the browser player; after playback failure, **Open video
   source** offers the validated HTTPS link in a separate tab.
7. Open a vocabulary block editor and check one translation with AI. Pending,
   Looks correct, suggested replacement, stale and retry states belong to that
   field. Review the current/proposed text; **Accept** changes only that field in
   the editor draft. Other entries stay intact. The source note is unchanged until
   Apply and explicit Save. In a bilingual-text editor, generate a missing
   translation for one segment without overwriting its original wording or other
   languages. Discarding accepted local suggestions leaves the document unchanged.
8. Ask the tutor to update an existing vocabulary block. The update proposal
   supports current-note references: type `/`, choose the note's custom blocks,
   or choose **Add block to chat** from a custom block's settings. Both entrypoints
   add removable reference chips to the same composer. Mention up to eight unique
   blocks; adding more reports the limit without silently dropping an earlier
   choice. Grammar, vocabulary, bilingual text, exercises, audio and video use
   their own type/title descriptors. The server resolves IDs from the authorized
   frozen source; chips do not grant access to another note or private draft.
   Ask for an explanation to receive ordinary chat, or request updates to several
   referenced blocks to receive individual review proposals. Each update requires
   explicit **Update**, can be dismissed without modifying the draft (and
   reopened through **Show proposal**), or inserted with **Add at cursor** at
   the cursor as an independent copy. Other unchanged targets remain applicable
   after applying one proposal. Shared readers can explain referenced saved
   material but cannot update the author's note.
   Grammar rule/pattern and other explanatory narrative fields support safe
   Markdown paragraphs, emphasis, lists and tables in chat previews and the sheet.
   Source passages, examples, answers, translations and transcripts remain literal.
   HTML and executable links do not run. Existing plain-text content remains valid;
   formatting guidance applies to newly generated material without rewriting old
   saved content automatically.
   During initial workspace hydration the page stays loading; normal request
   cancellation during development remounts must not flash an unavailable error.
   Genuine failed or inaccessible workspaces still show the existing error state.
   The update proposal
   captures that block’s content. An unrelated title/prose edit does not invalidate
   it; a changed/deleted target or existing source passage does. **Show in sheet**
   reveals applied material; retrying Insert cannot duplicate it. A stale proposal
   can be regenerated or explicitly **Add separately**, with independently copied
   captured source blocks and remapped question references when needed. A proposal
   never publishes shared material until document Save.
9. Display literal hostile HTML in a grammar rule. It remains text and creates
   no executable element. Inspect desktop and narrow practice layouts, labels,
   console errors and unexpected server failures.

## Composable lesson generation

Owned Knowledge requests can prepare one ordered proposal containing prose and several learning blocks. One authorization covers the lesson. The worker saves validated parts and advances through internal stages automatically. A fresh authorization is needed if the original allowance expires or runs out. Paused plans can be revised with reuse; changed sources require an explicit captured/current choice. Stop preserves eligible usage charges, technical failure is free for the current stage, and earlier charges remain. Review, Insert into the working draft and Save are separate actions. Dictionary/text/shared-source authoring permissions remain unchanged. The [Knowledge workspace journey](knowledge-workspace.md#composable-lessons-and-continuation) owns the full continuation, revision, source choice and mixed insertion recipe.

## API verification

1. With the owner bearer token, inspect `GET /knowledge/workbooks/:id`: note IDs
   follow the explicitly saved order. Membership updates use `expectedVersion`.
2. Inspect `GET /knowledge/workbooks/:id/progress` and
   `GET /knowledge/:noteId/learning` separately as each signed-in actor. The
   workbook aggregate includes only current saved members and that actor’s
   explicit completions, with changed completed notes counted separately.
   Attempts, reveal events and completion belong only to that actor. Shared
   requests supply the share kind, locator and key in headers; never put a key
   in a media URL or logs.
3. Revoke sharing and repeat the shared read. It fails closed. Independent copies
   continue to resolve. Media reads require live note access and expose only
   media in the saved version to a shared reader.

### Reset private exercise history

Open a question's **More exercise actions** menu, select **Reset exercise** and
confirm with **Erase attempts**. Its saved attempts, feedback, hint use and
answer-reveal history are erased for your account. Other questions keep their
saved answers. In the editor's **Document actions** menu, select **Reset all
exercises** to erase your exercise history across the document. Choose **Cancel**
to keep your practice. After confirming, reload and open the questions to check
that they start fresh. Authored exercises and explicit note completion are
preserved. Run only this scenario with
`pnpm test:e2e:critical -- --flow exercise-history-reset`.

## E2E coverage

- `contextual-exercise-discovery`: slash discovery, isolated local preview,
  matching-format Custom authoring, immediate dismissal of an untouched draft,
  protection and recovery of incomplete set questions, mixed inline activity/source tokens, explicit
  generation, proposal insertion and published reload with historical chips.

- `manual-exercise-set-authoring`: creates a two-question exercise set, preserves
  both drafts while switching questions, explicitly publishes the set, reopens
  it, and closes a fully reverted edit without a discard prompt.
- `author-blocks-publish-practice`: real chat-generated vocabulary preview/follow-up/explicit Insert and
  UI authoring, whole-block selection, drag reordering, inline settings
  and current-draft learner preview with desktop/mobile entry and return,
  local prepared-answer reveal and preserved editor content/identity,
  and keyboard dismissal, mobile menus, upload, explicit publication,
  reload, bilingual original/translation rendering, explicit independent Text-library
  preview/commit, standalone practice, answer/reveal/completion persistence, direct vocabulary
  flashcard and prepared-example sentence practice without library publication, usable audio,
  selected bilingual-text hints, timestamped YouTube exercise hints and source-transcript replay, desktop and mobile screenshots, and console/server error assertions.
- `block-review-atomic-edit-inline-feedback`: real field-level AI checking and
  translation generation through admitted Texts jobs, desktop side-dialog and
  mobile bottom-sheet editing, local Accept versus Apply versus publication, dirty
  discard, independent library saving from the working draft before publication,
  real tone-provider snippet playback and generated-audio preview/accept
  through authorized storage/import, tool-backed read/current-block update proposal
  and full review, prepared-audio proposal bytes and compact/full playback, stable
  update identities despite unrelated edits, grouped inline prepared checking and
  AI recognition of a private valid alternative, and rendered screenshots with
  console/server-error checks. Only external provider responses are deterministic.
- `named-exercise-picker-authoring`: selects a frozen vocabulary source and a
  named activity in the real picker, sends the structured request through the
  deterministic tutor boundary, reviews/inserts/saves/reloads its named block,
  then explicitly converts it to Custom before editing its author-owned fields.
- `erase-private-exercise-history`: checks a previously used hint starts
  closed, then verifies a confirmed single reset across reload, cancellation of
  a document reset, and confirmed document reset with saved content, note
  completion and a second learner’s history preserved.
- `named-exercise-ai-feedback`: a named V07 response is explicitly checked
  through the admitted AI route; structured partial and unable-to-assess
  feedback stays private and survives reload.
- `workbook-share-private-copy-revoke`: ordered membership and shared-add consent,
  anonymous saved reading, private attempts, paid actor-private translation and
  completed-note counts, independent full copy, live revocation and inert hostile
  text through the actual browser/backend/database boundary.

Contract and repository tests retain exhaustive schema limits, exercise revision
semantics, ownership, idempotency, concurrency, media grants, source cleanup and
copy identity rules. These matrices are not duplicated in the browser.

## Expected failure and edge cases

Insert uses the current working-branch version. Unrelated edits do not invalidate
independent append proposals; target changes and changed captured dependencies do.
Stale replacement requests reject rather than overwrite newer material. A revoked
share cannot read source-dependent history or submit new attempts. Free-text
answers stay unchecked until actual evaluation; failed AI calls retain the answer
and offer retry or prepared content. Field suggestions never mutate a document
without explicit acceptance/application; prepared answer reveals are free.
Unsupported embeds and unsafe URL schemes are rejected. Uploaded audio must meet
type and size restrictions. Share secrets are capability headers. Retrying a
failed save reuses its operation identity; retrying practice creates a new attempt.
Deleting a workbook dissolves its grouping and preserves notes by default.

## Automated regression checks

```sh
pnpm user-flow:e2e -- check interactive-workbooks
pnpm docs:user-flows:check
pnpm test:e2e:critical -- --flow interactive-workbooks
```

Traceability checks prove mapping, not runtime success. The full critical gate
remains required for the feature's AI/accounting changes; this focused stage is
not a substitute.

## Troubleshooting

Occupied ports fail before infrastructure startup. Stop only task-owned processes
or select the established reviewed profile; never point a reset at a shared DB.
If browser startup fails, inspect the retained runner log and backend health.
If upload playback fails, inspect authorized media response status and MIME type.
If practice disappears, check current share access and the saved source version.

## Cleanup

The critical runner removes its own disposable containers and stops its app
processes in cleanup. Reports and screenshots remain in ignored test output for
inspection. Do not delete unrelated containers or reset ordinary development data.

Prepared Knowledge lessons expose a private read-only **View prepared content** preview and individual exercise progress. Internal stages continue automatically within the original approved credit/provider ceilings; Stop revokes the whole authorization. After a measured validation failure, the worker can try a targeted repair and a final fallback. If those attempts are exhausted, the learner can preview completed material and adjust the affected part. The AI panel lets the owner insert one complete lesson part or all missing parts at the cursor or document end. Removing a part makes it available again. See the [Knowledge lesson flow](knowledge-workspace.md#composable-lessons-and-continuation).
