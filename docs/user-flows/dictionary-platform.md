---
feature: dictionary-platform
title: Dictionary Platform
status: current
last_verified: 2026-10-04
surfaces:
    - browser
    - api
source_paths:
    - .agent/features/021-dictionary-platform/**
    - .agent/features/031-inline-ai-field-generation/**
    - .agent/features/064-dictionary-card-search/**
    - .agent/improvements/inline-ai-auto-accept.md
    - .agent/improvements/dictionary-word-pair-columns.md
    - apps/backend/drizzle/**
    - apps/backend/src/app.ts
    - apps/backend/src/index.ts
    - apps/backend/src/modules/dictionaries/**
    - apps/backend/tests/integration/modules/dictionaries/**
    - apps/web/src/app/dictionaries/**
    - apps/web/src/app/shared/dictionaries/**
    - apps/web/src/fsd/entities/dictionary/**
    - apps/web/src/fsd/features/dictionary-*/**
    - apps/web/src/fsd/pages/dictionaries/**
    - apps/web/src/fsd/pages/shared-dictionary/**
    - apps/web/src/fsd/widgets/dictionary-editor/**
    - apps/web/src/fsd/widgets/app-shell/**
    - apps/web/tests/e2e/dictionary-platform.journeys.spec.ts
    - apps/web/tests/dictionary-card-search.test.tsx
    - packages/contracts/src/dictionaries/**
    - packages/languages/**
    - packages/prompts/**
e2e_command: web-playwright
e2e_tests:
    - apps/web/tests/e2e/dictionary-platform.journeys.spec.ts
e2e_scenarios:
    - owner-creates-edits-and-restores-dictionary
    - owner-searches-cards-without-losing-focus
    - anonymous-reader-forks-unlisted-dictionary
    - card-ai-proposal-survives-review-and-conflict
    - inline-ai-card-authoring-preserves-field-choices
    - saved-card-inline-ai-authoring-preserves-advanced-rewrite
    - batch-generation-review-commits-selected-cards
    - document-generation-cleans-original-and-commits-final-review
    - quizlet-import-and-export-round-trip
related_features:
    - ai-accounting
    - contextual-language-assistant-and-knowledge
    - flashcard-training-web
    - dictionary-permanent-deletion
    - dictionary-card-search
    - dictionary-pronunciation-audio
    - inline-ai-card-authoring
    - inline-ai-field-generation
    - user-authentication
    - web-i18n-support
    - web-ui-kit
---

# Dictionary Platform

## What this verifies

Optional owner playback of saved source, translation and example fields is covered
by [Dictionary pronunciation audio](./dictionary-pronunciation-audio.md). Its
independent capability gate does not alter card authorship or revisions; shared
reader playback is not included.

This current guide covers the complete Dictionary Platform feature: an
authenticated owner creates and manages a private dictionary, configures
inherited card fields, authors cards, archives and restores content, and deliberately creates an unlisted
capability link. An anonymous reader can use that complete link without seeing
owner data, then sign in and make an independent private fork. An owner can also
create a card from only a source phrase with automatically applied inline AI
values followed by explicit Create. The same assistance is available while
editing a saved card, including Source normalization and automatic full-form
saving without closing the editor. The separate whole-card AI rewrite with a
custom instruction remains available for advanced review and explicit stale-card
recovery. Pasted terms can enter a
persistent batch proposal, where valid rows are reviewed and selected while
failures and duplicate warnings remain visible before one atomic commit.
An owner can also upload an explicit term-list document through private
versioned storage, follow durable scan/extraction/enrichment progress, and edit
one final generated-card review after the original bytes have been deleted. A
Quizlet-compatible pair list can also be previewed, imported atomically, and
exported again with formula-safe CSV cells and preserved Unicode/quoted data.
An owner can save private translation context on a dictionary or one card to
disambiguate sense, domain, situation, or register. Cards inherit dictionary
context unless they define an override. The resolved context guides every
generated card field; dictionaries without context retain the existing flow.
Context is owner-only guidance and is omitted from public shares, forks, and
exports.

## Start the development environment

Use Node.js 24, the repository pnpm version, and loopback-only disposable local
PostgreSQL and Redis. Follow the safe setup in the
[authentication guide](./user-authentication.md), then run from the repository
root:

```sh
pnpm dev:infra
pnpm db:migrate
```

Keep the backend and web app running in separate terminals:

```sh
pnpm dev:backend
```

```sh
pnpm dev:web
```

AI generation additionally requires the local dictionary worker with the
deterministic provider and retained legacy plus context-aware formats:
`card-authoring:v1`, `card-authoring:v2`, `card-authoring:v3`, `single-card:v1`,
`single-card:v2`, `pasted-terms:v1`, and `pasted-terms:v2`. Optional AI pair
enrichment uses `import-pairs:v1` and `import-pairs:v2`. The mapped Playwright configuration supplies
those local-only settings and starts the third process automatically. Its guarded
test startup calibrates a managed model snapshot, reviewed synthetic rates,
operator funding and spending limits; explicit deterministic dispatch never
calls a live model. Fixtures use the same required accounting admission as live
requests.

The document scenario additionally uses the guarded disposable services in
`infra/test/document-services.compose.yaml`. Start its versioned private MinIO
bucket with separate test-only API/worker identities, then run the mapped E2E
with `AUTH_E2E_DOCUMENT_SERVICES=true`. Local E2E uses deterministic scanner,
parser, and OCR adapters and never calls a live OCR/model provider. The real
MinIO and ClamAV adapter conformance suites are separate integration evidence;
production document enqueue remains disabled until the storage and sandbox
activation gates in the operations guide pass.

```sh
DOCUMENT_TEST_COMPOSE_PROJECT=languon-document-e2e \
DOCUMENT_TEST_MINIO_ACCESS_KEY=languon-document-root-test \
DOCUMENT_TEST_MINIO_SECRET_KEY=languon-document-root-test-secret-2026 \
docker compose -f infra/test/document-services.compose.yaml up -d minio minio-init
```

After the mapped journey, remove only that disposable project and its test data:

```sh
DOCUMENT_TEST_COMPOSE_PROJECT=languon-document-e2e \
DOCUMENT_TEST_MINIO_ACCESS_KEY=languon-document-root-test \
DOCUMENT_TEST_MINIO_SECRET_KEY=languon-document-root-test-secret-2026 \
docker compose -f infra/test/document-services.compose.yaml down --volumes
```

Expect the web app at `http://localhost:3333`, backend health at
`http://localhost:4000/livez`, and OpenAPI at
`http://localhost:4000/openapi.json`. Use only unique `@example.test` accounts
and the development verification code `0000`. Never run this guide against a
shared, staging, or production database.

## Browser verification

The editor’s More dictionary actions menu contains icon-labelled Sentences and
My practice history, followed by grouped bulk authoring and export/sharing.
Training is launched separately through Train → Cards or Sentence practice.
These practice entry points and history tabs are verified by the mapped
[sentence practice](sentence-practice-web.md) and
[flashcard training](flashcard-training-web.md) journeys; dictionary lifecycle
and authoring coverage below remains unchanged.

### Owner authoring and lifecycle recovery

1. Sign up with a fresh fake account and use `/dictionaries` as the return path.
   Verify the email with `0000`. Expect **My dictionaries** inside the stable
   authenticated shell. Select **Dictionaries** in the desktop sidebar to
   open the dictionary library. The section lists active dictionaries and
   keeps Create dictionary and the pinned account menu reachable independently
   of the page body.
2. Select **New dictionary**, name it `Studio Spanish`, choose English to
   Spanish, add a description, and create it. Expect a private dictionary editor.
3. Open **Dictionary settings** from the header. Enable **Definition**,
   **Context example**, and **Example translation**, then save and close settings.
   Select the floating **Add card** action and expect a centered desktop dialog or mobile bottom
   sheet. Add source, translation, definition, example, and translated example,
   then select **Create card**. Expect the overlay to close and the card to inherit those settings
   and display each value with the correct language metadata.
   Dictionary settings also expose optional **Translation context**. Save a
   bounded multiline value and expect it to persist after reopening settings.
   In Add card, inherited context appears read-only behind **Update context**.
   Enabling the switch reveals an empty required card-specific field; saving it
   makes that card use the override. Turning the switch off while editing clears
   the override and resumes dictionary inheritance.
   Closing a non-empty or changed draft using **Discard draft**, Escape, or the close control
   asks **Discard this draft?**. **Continue** preserves it; **Discard draft**
   closes it and queues cleanup of outstanding suggestions. Empty drafts close
   without confirmation. Expired proposals retain draft values and loaded choices
   with explicit feedback. Rate limits, connection failures and temporary provider
   unavailability show safe recovery instructions without raw provider details.
4. Open the card's labelled actions menu to edit it, archive it, select archived
   cards, and restore it. Return to active cards and expect its values to be
   unchanged.
5. Return to the library, search for the dictionary, open its labelled actions
   menu, and select **Dictionary settings**. Expect the existing settings dialog
   over **My dictionaries** while the URL remains `/dictionaries`. Close it, then
   archive the dictionary, select **Archived**, and use its menu to restore it.
   Restored dictionaries are private and editable. Library dictionary cards
   auto-fit into columns no narrower than 400 px on desktop; below 640 px they
   use a 250 px minimum and do not overflow a 320 px viewport.
6. Archive remains the reversible lifecycle action. Permanent single, selected,
   and all-archived cleanup follows the separate
   [Dictionary Permanent Deletion](./dictionary-permanent-deletion.md) guide.
7. Collapse the desktop sidebar and expect a 72px icon rail with labelled icon
   actions and an active marker; restore it and expect the preference to persist
   during authenticated navigation. Below 1024px, use the sticky top-bar menu to
   open the modal drawer. Expect the same active dictionary navigation and create
   action, Escape/outside dismissal, background scroll prevention, and focus
   restoration without horizontal overflow.

Settings and sharing open in focused sheets. Batch generation and import/export
remain available under **More dictionary actions**; **Sharing** opens the existing
sharing controls. Whole-dictionary-file import, card reordering and audio speed
controls are hidden in this design; existing data and saved order are preserved.
Word-pair import remains in the workspace menu. Card-specific overrides use an
opt-in switch followed by field switches and language radio groups. Ordinary edits
retain dormant values and existing transcription notation overrides.
Library and card **Active** / **Archived** buttons filter the visible results.

In Add and Edit, Source and Translation are the first adjacent fields. At a
viewport of at least 768 px and form content width of at least 36 rem, they use
equal columns; otherwise Source appears above Translation. The desktop dialog
is capped at 880 px. Context, AI assistance, optional content, and settings follow
the word pair. Context example and Example translation use equal columns at the
same form threshold and stack below it; when only one is enabled, it fills the
row. Definition and Transcription remain full width. Each field keeps its short label, input language/direction metadata and generation
control; Source and Translation labels omit the redundant language names. Field
labels and their fixed-size icon actions stay on one row. Long labels truncate
with an ellipsis; their complete accessible names remain available. Keyboard order
follows Source then Translation.

Active and archived owner cards use equal Source/Translation columns when their
list container is at least 40 rem wide, and stack them in narrower containers.
Example and Example translation use the same list threshold when both have
visible values; one visible example fills the row. Enabled, nonempty Transcription
appears in parentheses beneath Source using smaller text, without a separate
optional-field row. Disabled transcription values stay dormant. Definition
and metadata remain full width below the words, and card actions remain
reachable. Check 1280 px, 768 px, and 320 px viewports, then 200% text: forms and
cards reflow without horizontal page overflow, including 200-character unbroken
draft values. The anonymous shared dictionary presentation remains unchanged.

The source/target pair becomes locked after the first card, including when every
card is archived. Disabled optional fields preserve dormant values. Version
conflicts stay visible and require an explicit reload; the client does not
silently overwrite or replay a stale edit.

### Owner card search

1. Open an owned active dictionary containing a French card with Source
   `Bonjour`, Translation `Hello`, Definition `Salutation courtoise`, Context
   example `Bienvenue au magasin.`, and Example translation
   `Good morning welcome to the shop.` Enable those optional fields in settings.
2. Focus **Search cards** once and type `bon` continuously. Expect the complete
   value and caret to remain in that same focused input. After 300 ms without a
   change to the trimmed term, one bounded server request searches the entire
   dictionary; there are no separate `b` or `bo` requests. The editor header and
   search controls remain visible while the card region loads.
3. Replace the selected input text using the keyboard with `hell`, `court`,
   `mag`, and `welc`. Each case-insensitive word prefix finds the same card
   through Translation, Definition, Context example, or Example translation.
   Multiple words require all word prefixes to match; punctuation is literal
   input, without query operators or an infix/fuzzy-search promise.
4. Enter a term with no matches. Expect an empty result and **Clear search**,
   with the input still focused. Clear the input using the keyboard and expect
   unfiltered cards to return without losing focus. Whitespace-only text shares
   the empty filter; surrounding whitespace does not create a new search variant.
5. Repeat at 1280 px and 390 px widths. Keep input labels, card actions and
   content reachable without horizontal overflow. A new committed filter starts
   at the first page; **Load more cards** retains the existing bounded pagination.
   Active/Archived filters retain lifecycle isolation, and changing raw search
   text clears archived-card selection before new results arrive.

Only the card-results region changes during a search. Its first-page failure
offers **Retry** while preserving the search value and focus; an obsolete
in-flight response cannot overwrite the latest term. Focus/debounce/failure and
pagination details have deterministic component coverage; full-dictionary
matching, authorization and query plans have disposable database coverage.

### Inline AI-assisted card creation and editing

1. In an editable dictionary, select **Add card** and enter a valid Source that
   could be normalized, such as a misspelling, an inflected verb, or a noun that
   conventionally needs an article. Empty fields expose an icon-only **Generate**
   action; populated fields expose an icon-only **Regenerate** action. Each has a
   field-specific accessible label and desktop hover/keyboard tooltip. Bulk
   generation uses the same icon-only pattern. Generate Source alone and expect queued, generating, and
   validating progress for Source only, then an automatically filled editable
   input. For an isolated common noun in a language with grammatical gender,
   expect the normalized value to expose gender through its natural article or
   a compact gender marker when an article is unavailable or ambiguous; for
   example, French `but` becomes `le but`, `parasol` becomes `le parasol`, and
   informal `taf` becomes `le taf`. Include mass nouns when a dictionary-entry
   article is natural, preserving meaning and register.
   Resolve ambiguous spellings using the configured Source language. Already
   canonical Sources report that they are unchanged.
2. Generate Translation and expect one coherent request for Translation plus
   every enabled non-Source field. Generate Context example and expect its
   enabled Example translation to regenerate too. Example translation cannot be
   generated until Example contains text. One bulk action shows **Generate all**
   when enabled non-Source fields are empty, otherwise **Regenerate all fields**.
   Whole-form generation normalizes Source before applying compatible dependent
   results atomically. There are no inline Accept, Reject, Accept all, Reject all,
   Try another, or previous field-option controls.
3. A new card still requires explicit **Create card**. Successful generation
   fills the form without creating a dictionary card. If only Source contained
   text before the first result, it remains local version 1. If any other content
   field had a non-whitespace value, preserve the initial form as version 1 and
   open version 2. Context and field overrides are included in snapshots, but do
   not count toward this first-version rule. Each subsequent successful request
   appends a version, even if it returns identical content; failure and
   cancellation append none.
4. Open **Edit** for a saved card. Its first successful generation preserves the
   complete pre-generation form as version 1 and opens version 2. Automatically
   save the complete visible form, including prior manual edits, context and
   field settings, then show saved feedback while keeping the editor open.
   Subsequent generations use the latest persisted optimistic versions and
   retain local history. While generating or saving, inputs, context/settings,
   version navigation, Save/Create, and other AI actions are disabled.
   **Cancel generation** remains available during generation.
5. Use previous/next footer arrows to preview complete versions without a write.
   Generation is disabled on historical versions. Explicit **Save card** restores
   the displayed saved-card snapshot, and **Create card** creates the displayed
   new-card snapshot with its own AI provenance. History exists only in the
   current editor session and disappears on close/reload; it is not persisted
   revision history. Results saved with selected AI values use server-computed
   **Human + AI** authorship; manual-only creation remains **Human**.
6. Change Source or translation context manually after generation. Visible draft
   values remain, but incompatible AI provenance clears; regenerate against the
   new meaning before using that AI provenance. Manual edits after an automatic
   save require explicit Save or another successful generation. **Close** on an
   existing card never reverses automatic saves, but subsequent unsaved changes
   require confirmation. Closing a new non-empty draft still requires discard
   confirmation. The separate **Rewrite full card with AI** action retains its
   custom instruction, explicit review, reload safety, and stale-card recovery.
7. Failures and cancellation preserve prior content. Invalid generated complete
   forms remain visible and unsaved with correction feedback. Automatic-save
   failure offers retry without generating again. An uncertain acceptance freezes
   the candidate and retries only the same job/payload; if saving succeeded but
   canonical refresh failed, feedback says saved/refresh failed and retry reloads
   rather than submitting again. Conflicts preserve the draft and require explicit
   reload instead of silently overwriting. An unchanged Source-only result without
   selected suggestions uses ordinary saving only when valid manual changes need
   persistence; otherwise it avoids a meaningless write. If AI is unavailable,
   manual editing remains available and no raw provider detail is exposed.

At 320 px and 200% text, field labels truncate on one row beside fixed-size AI
actions, while version controls can stack without horizontal page overflow. Progress, saving, saved, and version status are announced
politely. Controls remain keyboard reachable and generated values retain their
resolved language and writing direction.

### Unlisted reading and independent fork

1. As the owner, open a populated private dictionary and select
   **Create sharing link**. Copy the newly shown link before leaving; the secret
   is after `#` and is shown only for this rotation.
2. Sign out and open the complete link. Expect the dictionary and cards, no owner
   identity, an **Unlisted · no index** status, and **Sign in to fork**.
3. Confirm the fragment secret is absent from document/API request URLs,
   referrers, browser storage, and server-rendered HTML. The public API request
   sends it only in `X-Languon-Share-Key` and uses `no-store` responses.
4. Select **Sign in to fork**, create and verify a second fake account, and expect
   to return to the same fragment link. Select **Fork privately**.
5. Expect a new private dictionary with new dictionary/card IDs and the copied
   active content. Editing or archiving the source does not mutate the fork.
6. Rotate, revoke, or archive the source and retry the old link. Each case uses
   the same non-enumerating **Dictionary unavailable** presentation.

### Persistent single-card proposal and stale recovery

1. As an owner, open an active card's labelled actions menu and select
   **Rewrite full card with AI**. Optionally
   provide a custom instruction of at most 1,000 characters and start generation.
   Expect known queued, generating, and validating stages with a cancel action;
   the source card remains unchanged.
   Review corrects grammar in enabled fields, including missing or wrong noun
   articles in Source and Translation. Article-bearing dictionary conventions
   require isolated common nouns to include their natural article with matching
   gender, number and elision; French `taf` becomes `le taf`, retaining its
   informal meaning. Keep a correct article once. Do not force noun-entry
   articles onto verbs, adjectives, proper names, full sentences or languages
   without that convention. Sentence articles follow normal grammar.
2. Reload or leave and return to the review URL. Expect the same persisted job
   and reviewable proposal from the server, with no prompt or proposal payload in
   browser storage.
   If new generation is rolled back while retained jobs remain readable, the
   card action becomes **Open AI review**: the same proposal can still be opened
   and reviewed, while start and regenerate controls remain disabled.
3. Review the original beside the editable proposal. Field changes, reasons,
   up to three alternatives per field, and warnings remain associated with plain
   text fields. Mixed-language values expose their own `lang` metadata.
4. Edit the proposal, then change the source card from another page before
   accepting. Expect a persistent **Card changed since generation** state. Select
   **Reload and compare** to see the current card without replaying the stale
   proposal or losing the local candidate edit.
5. Regenerate from the current versions, edit the new proposal, and select
   **Accept and update card**. Expect one atomic saved card, server-controlled
   **Human + AI** authorship for the edited candidate, and a redacted accepted
   job outcome. Discard and cancel likewise leave the card unchanged.

At 320 px and 200% text, original, current-conflict, and proposal cards stack in
document order without horizontal page overflow. Buttons and fields remain
keyboard reachable, warnings are not color-only, and live status text announces
completion or cancellation without rereading the multilingual card.

### Pasted-term batch review and atomic commit

1. In an editable dictionary, select **Generate cards from pasted terms**. Expect
   a focused desktop dialog or mobile bottom sheet. Paste one term or phrase per
   line, up to 100 rows, and optionally add shared context. Blank lines are
   ignored; the server owns trimming, row order, and validation.
   Dictionary translation context is sent separately from this transient shared
   context. Both guide the request, but accepted cards keep no card override and
   continue inheriting the dictionary context.
2. Start generation. Expect a persisted URL and bounded queued, generating,
   validating, and review-ready progress. Reload during or after processing and
   expect the same server-owned job without raw pasted formatting or proposal
   data in browser storage.
3. In **Review generated cards**, inspect row-level candidates, failures, and
   duplicate warnings. Exclude or remove a candidate and edit another. Select
   retryable failures and choose **Retry selected failures**; this enqueues a new
   successor from only those rows, preserves the original shared context, and
   leaves the prior review history immutable. Choose **Open retry in a new tab**.
   Your edits and selections stay in the original tab while it remains open.
   Saving in either tab can require a refresh in the other.
4. Select at least one candidate and choose **Add _n_ cards**. Expect the selected
   cards to be created together in source-row order. Untouched candidates display
   **AI generated** authorship; edited candidates display **Human + AI**. Excluded,
   removed, and failed rows create no cards.
5. For conflict recovery, enqueue against an empty dictionary, change its language
   pair before accepting, and retry the commit. Expect a visible dictionary-change
   conflict and zero cards. Reload current data or start a new batch; the client
   never silently replays the stale selection.

At 320 px and 200% text, the input and review sheet reflow without horizontal
page overflow. Candidate selection, editing, retry, discard, and commit remain
keyboard reachable; warnings and failures have textual labels; multilingual
fields preserve their own `lang` and writing direction.

### Document generation and one final review

1. In an editable dictionary, select **Generate cards from a document**. Choose
   a non-empty TXT, Markdown, DOCX, PDF, PNG, JPEG, or WebP file no larger than
   20 MiB. Image upload is disabled when OCR is unavailable. Optionally enter a
   bounded generation instruction.
2. Select **Upload and generate cards**. The browser computes the exact SHA-256,
   receives one short-lived create-only capability, uploads with only the signed
   headers, and completes that exact immutable version. Only the durable job ID
   enters the URL; the signed URL, object key, filename, checksum, bytes, and
   instruction do not enter browser storage/history/log output.
3. Expect durable awaiting-upload, queued, scanning, extracting, optional OCR,
   generating, validating, cleaning, and review-ready progress. Reload during
   processing and expect the same owned dictionary-bound job. A non-clean scan,
   invalid/active file, limit breach, or unavailable required OCR never reaches
   the final review and requires a safe retry or new upload as indicated.
4. Expect exactly one **Review generated cards** step. The original object has
   already been tombstoned and every data version deleted before this review is
   public. Edit, exclude, or remove generated cards; extraction failures remain
   visible with bounded codes/locations and no raw over-limit content. Select
   retryable enrichment failures and choose **Retry selected failures** to open
   a server-owned pasted-term successor containing only those rows. The prior
   document review stays immutable; predecessor lineage is retained, while the
   raw document instruction remains redacted and is not replayed.
5. Select **Add _n_ cards**. Expect one atomic commit in extracted order,
   server-derived AI versus Human + AI authorship, duplicate warnings, and the
   same dictionary/settings/pair conflict recovery as pasted-term generation.

At 320 px and 200% text, the input/progress/review sheet reflows without page
overflow. File, instruction, selection, editing, cancellation, discard, close,
and commit controls remain keyboard reachable, and multilingual fields preserve
their own language and writing direction.

### Quizlet-compatible import and export

1. From **My dictionaries**, create a dictionary with its source and target
   languages. In its workspace, open the secondary actions menu and select
   **Import cards**. Paste tab- or comma-delimited source/translation pairs or
   choose a bounded UTF-8 TXT, CSV, or TSV file. Whole-dictionary-file import is
   hidden in the v001 library design.
2. Explicitly choose the separator, whether the first row is a header, and the
   source/translation columns. Select **Preview import**. Expect a bounded sample,
   total/ready/error counts, duplicate warnings, and remaining-capacity guidance.
   Edit the original text or mapping and preview again; a stale preview cannot be
   committed.
3. Without AI, select **Import _n_ cards**. Every valid row is reparsed on the
   server and committed atomically as Human-authored cards in input order. With
   AI available and optional fields enabled, choose at most 100 previewed pairs,
   optionally add an instruction, and enter the persistent one-final-card-review
   flow; the trusted source and translation cannot be silently replaced.
4. In the dictionary editor, select **Export**. Copy Quizlet-compatible text or
   download Quizlet CSV or full Languon CSV. Expect only active cards in current
   order. Quizlet output discloses that advanced fields are omitted; CSV preserves
   Unicode, quotes, and line breaks while formula-like cells are neutralized.

At 320 px and 200% text, the import and export sheets reflow without horizontal
page overflow. File/paste input, mapping, preview, AI selection, import, copy, and
download controls remain keyboard reachable. Previewed source and translation
carry their own `lang` and writing direction.

## API verification

Use a short-lived local access token obtained through the authentication guide;
do not paste it into shell history or documentation. Owner endpoints require
`Authorization: Bearer <token>`. Create and fork also require a unique
`Idempotency-Key` of 16–128 characters.

1. `GET /languages` returns catalog version `1` and canonical BCP 47 choices.
2. `POST /dictionaries` creates a private dictionary. Repeat the identical
   request with the same idempotency key and expect the same resource; reuse that
   key with different input and expect a conflict.
3. Use `PATCH /dictionaries/{dictionaryId}` and the card create/update/lifecycle/
   reorder routes with the returned dictionary, settings, and card versions.
   Stale expected versions return `version_conflict` without a partial write.
   Dictionary updates and card create/update accept nullable
   `translationContext`; owner reads return the raw stored values. Effective
   context resolves the card value first and then the dictionary value.
4. `POST /dictionaries/{dictionaryId}/share-key/rotate` returns a capability once.
   `GET /shared/dictionaries/{shareId}` succeeds only with that key in
   `X-Languon-Share-Key`; private, archived, rotated, revoked, wrong-owner, and
   invalid capability reads do not disclose which condition occurred.
5. `POST /shared/dictionaries/{shareId}/fork` requires both bearer identity and
   the capability header. The response is a private independent copy.
6. `GET /dictionary-generation-capabilities` independently reports whether
   single-card and pasted-term enqueue are active without revealing provider
   configuration. This does not gate discovery of retained readable jobs.
   `POST /dictionaries/{dictionaryId}/cards/{cardId}/generations` uses expected
   dictionary/settings/card versions plus a unique idempotency key.
7. `GET /dictionaries/{dictionaryId}/cards/{cardId}/generations/latest` restores
   the newest retained job. Read, cancel, discard, accept, and regenerate use
   `/dictionary-generation-jobs/{jobId}` and its named action endpoints.
   Acceptance sends only the edited candidate, never authorship, and returns a
   durable result identity rather than replaying retained proposal content.
8. `POST /dictionaries/{dictionaryId}/batch-generations` accepts bounded raw text,
   optional context, expected dictionary/settings versions, and a unique
   idempotency key. The server persists validated indexed rows and the trusted
   language/settings snapshot. Batch acceptance sends selected row indexes and
   candidates, never authorship, and creates all selected cards or none.
9. `POST /dictionaries/{dictionaryId}/document-uploads` authorizes one exact
   upload and awaiting job using dictionary/settings versions, media type, size,
   SHA-256, instruction, and an idempotency key. The response is `private,
no-store` and its signed capability must never be logged or persisted by the
   browser. `POST /dictionary-document-uploads/{uploadId}/complete` may supply
   the observed immutable version ID as a hint; the server re-lists and verifies
   size, checksum, media/magic, ownership, and sole-current-version identity
   before queueing. This reconciles a committed PUT whose browser response was
   lost without weakening create-only or exact-byte checks.
   `POST /dictionary-generation-jobs/{jobId}/retry-document-terms` creates a
   pasted-term successor from selected retryable persisted failures. Generic job
   read/cancel/discard and document acceptance reuse the durable job endpoints.
10. `POST /dictionary-imports/preview` authorizes the requested new/existing
    target and returns a bounded sample plus advisory capacity. `POST
/dictionary-imports` reparses the original bounded text and uses an owner-
    scoped idempotency key for either one deterministic atomic commit or a
    distinct context-aware import-pairs job. `GET /dictionaries/{dictionaryId}/export`
    streams the selected fixed format with private no-store attachment headers.
11. `GET /dictionaries/{dictionaryId}/cards?search=bon&limit=50` returns bounded
    owner/lifecycle/version-scoped pages with case-insensitive word-prefix matches
    across source, translation, definition, example and translated example,
    including cards outside the currently loaded page. Search is limited to 200
    characters; multiple parsed words must all match. Literal punctuation never
    becomes an SQL or tsquery operator. No `search` parameter represents an empty
    or whitespace-only filter.

Inspect response headers as well as bodies: public and owner dictionary reads
must be `private, no-store`; public responses reveal no owner identity or raw
capability. Use the OpenAPI document for the exact bounded request schemas.

## E2E coverage

- `owner-creates-edits-and-restores-dictionary` proves authenticated creation,
  dictionary-context persistence, inherited preview, card override removal,
  inherited optional fields, card editing, card archive/restore, dictionary
  archive/restore, in-library settings without route navigation, authenticated
  shell navigation and compact responsive access, equal word-pair geometry in
  Add/Edit and active/archived owner cards at wide/tablet widths, narrow and 200%
  text stacking for word and example pairs, full-width single enabled form and
  single populated list example, long draft containment, keyboard field order,
  and preserved language/direction through the real web/API/database stack.
- `anonymous-reader-forks-unlisted-dictionary` proves explicit publication,
  anonymous capability reading, fragment-only secret transport through signup,
  and an authenticated independent private fork.
- `owner-searches-cards-without-losing-focus` proves one debounced `bon` request,
  real API response identities for all five searchable fields, uninterrupted
  keyboard focus through matches/no-match/clear, and rendered wide/narrow states
  without horizontal overflow. It uses one canonical card through the real
  browser/API/PostgreSQL stack; component and repository tests own pagination,
  failed responses and exhaustive matching boundaries.
- `card-ai-proposal-survives-review-and-conflict` proves deterministic worker
  execution through the real API/database stack, reload-safe proposal review,
  editable mixed-language fields, stale acceptance rejection, reload/compare,
  regeneration from current versions, and atomic acceptance with server-owned
  authorship.
- `inline-ai-card-authoring-preserves-field-choices` proves context-aware automatic
  Source application, dependent field generation, no inline review controls,
  explicit Create, both new-draft first-version rules, historical navigation with
  generation disabled, Create from the displayed historical snapshot's proposal,
  responsive layout, and mixed authorship through the real web/API/worker/
  PostgreSQL stack.
- `saved-card-inline-ai-authoring-preserves-advanced-rewrite` proves a populated
  saved card automatically persists the complete form including unrelated manual
  edits and context, remains open across generations using current versions,
  retains the original form and result history, previews history without changing
  persisted values, explicitly restores the displayed version, survives reload
  without session history, and retains the separate advanced whole-card rewrite.
- `batch-generation-review-commits-selected-cards` proves server-owned line
  parsing, deterministic chunked generation, persisted review restoration,
  row-level failure/duplicate handling, candidate editing and selection, and one
  atomic commit with server-derived AI versus mixed authorship.
- `document-generation-cleans-original-and-commits-final-review` proves an exact
  private TXT upload, durable automatic scan/extraction/enrichment, reload after
  cleanup-gated publication, a server-owned failure successor and return to the
  immutable original review, one editable/selectable final review, responsive
  keyboard access, and atomic mixed-authorship commit through the real web/API/
  worker/PostgreSQL/MinIO stack.
- `quizlet-import-and-export-round-trip` proves target-aware preview, malformed
  row and duplicate guidance, atomic ordered Human import, formula-safe quoted
  Unicode CSV export, responsive keyboard access, and authenticated streaming
  through the real web/API/PostgreSQL stack.

Version-conflict matrices, typed persistence constraints, owner isolation,
idempotency reuse, no-current-card-JSON assertions, and malicious text rendering
remain at contract, repository integration, HTTP integration, and component
test layers where their failure conditions are deterministic.

## AI action budgets and billing

New dictionary AI actions pin the learner maximum, customer tariff and provider
cost revision at admission. Mandatory customer/provider/operator limits must be
calibrated; absent configuration fails closed. Disabling
`DICTIONARY_AI_CREDIT_ENFORCEMENT_ENABLED` disables new generation and document
upload authorization while retained jobs remain readable, cancellable and
acceptable. Enabling it without a managed execution snapshot also fails closed;
there is no unaccounted fallback for new API work. Credits are exact to 0.001, with
integer thousandths used only inside accounting storage. Public credit amounts
remain decimal strings; a stored milli-credit is not one displayed credit.

Authoring, rewrite, pasted-term and document panels omit passive budget and
spending summaries. The saved maximum remains in Settings AI preferences;
account balances remain in Settings Credits. A reduced affordable allowance opens
**Review this action’s budget** with compact/exact maximum, approximate output
and expiry. Only **Send** authorizes it. **Keep editing** preserves the draft;
**Top up** opens credits in another tab. Confirmation retries preserve the
original instruction, version and idempotency key; a further reduction requires
another Send. Job execution, errors and results remain visible without passive
billing details. Canonical API job projections retain held, charged, released or
Free billing and exact credit amounts; older jobs need no invented projection.

A whole action permits at most one safe automatic retry and 10,000 total output
tokens across attempts. A failed or ambiguous dispatch cannot bypass that bound.
Only usable validated results are customer-charge eligible. Technical/invalid or
revoked-authority failures release the customer hold while retaining independent
provider expense. An explicit learner cancellation is a stopped outcome and uses
defensible usage capped by the hold; missing defensible usage is absorbed.

A document proposal is not charge-eligible until original-byte cleanup succeeds
and final review publication commits. Cleanup failure or lost authority cannot
leave a customer charge for an unpublished unusable review. Already-admitted
historical work retains its pinned policy. Exact arithmetic and settlement
races are covered by focused real database tests; the existing mapped authoring
and cleanup/publication journeys retain their observable outcomes. See
[AI accounting](./ai-accounting.md) and ADR-0045 for the current shared policy.

## Expected failure and edge cases

- Empty names, equal language pairs, invalid catalog tags, oversized fields, and
  malformed headers return bounded validation errors without writes.
- Empty translation context normalizes to null; context over 1,000 code points is
  rejected. Card context overrides dictionary context completely, and clearing
  it resumes inheritance. Public reads, forks, and exports expose neither value.
- A language pair cannot change after any card has existed, even if archived.
- Duplicate normalized source phrases are allowed with a warning because senses
  and contexts can legitimately differ.
- A stale mutation shows a persistent conflict recovery state. Network failures
  preserve loaded pages and offer retry instead of clearing the library.
- Generation capability, admission, and provider failures expose bounded safe
  messages. Disabling enqueue leaves **Open AI review** available for retained
  server-readable jobs and disables start/regenerate. A transient polling
  failure preserves an already loaded proposal;
  missing, cancelled, discarded, expired, and failed jobs never expose redacted
  original or proposal content.
- Inline Source-only generation fills new drafts without creating them and saves
  complete valid existing forms automatically. Source and dependent values apply
  atomically; Example translation generation remains unavailable without Example.
  Invalid complete forms remain unsaved with correction feedback. Save retries
  preserve the same candidate and job; successful acceptance with failed refresh
  retries readback, not a new write. Historical navigation never persists; explicit
  Save/Create uses the displayed snapshot. Cancellation/failure appends no version.
- A generation accept conflicts if its dictionary, settings, or card snapshot is
  stale. Reload compares current content but never retries acceptance
  automatically. Identical accepted retries return the stored result identity;
  a changed candidate retry conflicts.
- Pasted input rejects more than 100 non-empty rows, rows over 200 Unicode code
  points, and control characters before enqueue. Partial provider failures keep
  valid rows reviewable. Duplicate normalized source terms warn but are not
  rejected. Batch acceptance conflicts on stale dictionary/settings versions or
  a changed trusted language pair and writes no partial cards; exact accepted
  retries return the stored batch outcome while a changed selection conflicts.
- Missing, malformed, rotated, revoked, private, or archived public links share
  one unavailable response and UI; none reveal owner data.
- At 10,000 cards, creation is rejected, while indexed cursor search and loaded-
  window order remains readable; reordering controls are hidden in this design.
- Account storage is bounded at 100 retained dictionaries, 50,000 retained cards,
  and 250,000 immutable revisions. Archived content still counts; reaching a
  ceiling leaves existing content readable/exportable and rejects the new
  create, fork, or edit atomically with a capacity message.
- Import rejects binary/invalid UTF-8, NUL or disallowed controls, more than 1
  MiB, more than 10,000 logical rows, more than 100 columns, invalid mapping, and
  zero valid rows. Preview capacity is advisory; commit rechecks owner,
  dictionary, settings, pair, and capacity under lock. Changed idempotency-key
  reuse conflicts. Export is active-only, bounded, ordered, cancellation-aware,
  and never interpolates user content into attachment headers.

## Related contextual assistant coverage

An authenticated owner or currently authorized shared reader can choose
**Ask about this** for a private source conversation. Explicit Knowledge draft
review/publication and shared-source conversation permissions belong to the
[Contextual Language Assistant and Knowledge guide](contextual-language-assistant-and-knowledge.md).
Owned active dictionary chat additionally supports retained read-only card snippets,
selection and explicit Append, Prepend or archival Replace. The
[`owned-chat-review-and-apply-snippets` scenario](dictionary-chat-snippets.md#e2e-coverage)
owns that journey through the separate contextual-assistant fixture and critical
registration. Knowledge drafts retain their separate publication contract.
Dictionary authoring, sharing, forks and existing generation-job proposals retain
the scenarios declared here.

## Automated regression checks

The dictionary repository regression checks both owner and shared card lists. Cursor sort keys outside the PostgreSQL bigint range and non-string keys must produce the ordinary invalid-request failure.

Run the focused deterministic checks:

```sh
pnpm --filter @languon/languages test
pnpm --filter @languon/contracts test
pnpm --filter @languon/backend test
pnpm --filter @languon/web test
pnpm docs:user-flows:check
pnpm user-flow:e2e -- check dictionary-platform
```

Run the mapped Playwright journey only with the disposable loopback PostgreSQL
and Redis variables required by `apps/web/playwright.config.ts`:

```sh
pnpm --filter @languon/web exec playwright test tests/e2e/dictionary-platform.journeys.spec.ts
```

Database migration/repository evidence uses the guarded disposable database
harness described in the feature `EVIDENCE.md`; it refuses ambiguous or
non-test database names.

## Troubleshooting

- A redirect to login means the refresh cookie is absent or expired. Sign in and
  keep `/dictionaries` as the safe return path.
- A migration failure means the disposable database is stale or the committed
  Drizzle SQL/metadata history is inconsistent; do not edit generated migration
  output by hand.
- A generic unavailable share screen usually means the fragment was omitted or
  the link was rotated, revoked, or archived. Obtain a fresh link from the owner.
- Browser CORS failures usually mean `AUTH_ALLOWED_ORIGINS` does not exactly
  match `http://localhost:3333`.

## Cleanup

Archive test dictionaries through the library and sign out. Stop the app
processes normally. Stop only the task-owned disposable containers you started.
If a full local reset is necessary, confirm the exact database/container names
first; never delete volumes or data belonging to another task, shared stack,
staging, or production.
