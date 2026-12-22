---
type: report
title: Web architecture, build and code quality audit
date: 2026-12-22
summary: Reproduced packaging, proxy and verification failures, measured Knowledge route coupling and prioritized changes.
source_paths:
    - apps/web
    - infra/docker/prod.web.Dockerfile
    - compose.yaml
    - turbo.json
    - .github/workflows/reusable-verify-build.yml
    - scripts/check-web-data-boundaries.mjs
---

# Web architecture, build and code quality audit

Reviewed clean local `main` at `618c80e4` on 2026-12-22. This continues the [engineering audit](app.audit-2.md). The findings and line numbers below describe that baseline. The experiments ran in temporary copies.

## Remediation on 2026-12-22

[Feature 084](../.agent/features/084-web-quality-remediation/FEATURE.md) addressed W1–W7. See [verification](../.agent/features/084-web-quality-remediation/EVIDENCE.md) and [independent review](../.agent/features/084-web-quality-remediation/REVIEW.md) before resuming.

- W2 and W1 — Transport, contrast and lint gates pass. Each production image build now verifies the preview and audio files and framing headers under the runtime user.
- W3 — Both root development commands reached an isolated Compose API fixture through the expected rewrite.
- W4 and W5 — The production library references 24 scripts totaling 417,652 gzip bytes, down 62.5%. Failed pagination retains usable notes. Access denial clears rows and offsets even when the next retry fails. Language recovery has a separate action.
- W6 — The web typecheck generates route types and checks the test project separately. All 1,727 Vitest tests passed.
- W7 — Both dictionary panels use the same review transitions and field rules. Their combined length fell from 1,199 to 1,010 lines.

No production rollout was performed. The profiling topics under **What to preserve and defer** remain optional. Repeat the script measurement before extending route splitting to another slice.

## Original recommendation

**First restore the release checks and package the public files.** The current build succeeds while two shipped URLs fail. For architecture work, start with the Knowledge library. One public export reduced its initial script footprint by 63% in a production build experiment. Retain the existing FSD layers, Next.js App Router, query cache and workspace packages.

## High priority

### W1 · The runtime image omits two required assets

[Dockerfile lines 25–33](../infra/docker/prod.web.Dockerfile#L25) copy standalone and static chunks but omit `apps/web/public`. The [preview frame](../apps/web/src/fsd/entities/knowledge/ui/knowledge-embed/knowledge-embed.tsx#L42) and [listening example](../apps/web/src/fsd/entities/learning-blocks/lib/activity-examples/activity-examples.ts#L420) both depend on that directory. The [existing policy test](../apps/web/tests/api-proxy-config.test.mjs#L81) reads the source file. Storybook serves public files separately.

I launched the generated standalone server on loopback with the Dockerfile's asset layout. Health returned 200 while both assets returned a 404 HTML document. After adding only the public folder to the temporary runtime and restarting, the wrapper returned 200 with 1,961 bytes of HTML and the example returned 200 with 46,726 bytes of MPEG audio. This demonstrates the packaging failure locally. No deployed environment was queried.

**Change** — Add the following after the static copy, keeping the runtime user and [preview isolation policy](adr/0067-knowledge-document-external-previews.md) intact.

```dockerfile
COPY --from=builder --chown=node:node /workspace/apps/web/public ./public
```

**Close when** a built-image smoke test fetches both paths and checks status, media type and content against the source. Verify the wrapper's special framing headers and the normal page's framing restrictions. Keep health checks cheap. Run this smoke test once per image.

### W2 · Three independent verification failures block delivery

The [CI sequence](../.github/workflows/reusable-verify-build.yml#L62) stops at the first failing step. Running the steps independently revealed all three.

| Check                 | Evidence                                                                                                                                                                                                                                                                                                                                                                                            | Recommended repair and acceptance                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm web:data:check` | Six checker tests passed, then seven source violations. [Dictionary sharing](../apps/web/src/fsd/entities/dictionary/api/dictionary-sharing.ts#L71) sets the share key twice and [text sharing](../apps/web/src/fsd/entities/texts/api/sharing.ts#L80) four times. [Dictionary export](../apps/web/src/fsd/entities/dictionary/api/dictionary-collection.ts#L104) wraps global fetch in the entity. | Reuse [shareKeyHeaders](../apps/web/src/fsd/shared/api/transport.ts#L90) with the generated client's required header shape and casing. Move the export response adapter to the existing shared transport. Preserve readable JSON errors, omitted non-JSON error bodies, cancellation, streaming and authorization. Test HTTP requests for exactly one share header on shared operations and none on owner-only calls. Avoid new checker exemptions. |
| Web lint              | Three statement-spacing errors in [learning-blocks](../apps/web/tests/learning-blocks.test.tsx#L491) and [texts-library-query](../apps/web/tests/texts-library-query.test.tsx#L158) at lines 158 and 207.                                                                                                                                                                                           | Scope ESLint autofix to those two tests and rerun package lint.                                                                                                                                                                                                                                                                                                                                                                                     |
| Web tests             | [Contrast test](../apps/web/tests/theme-text-contrast.test.ts#L21) reads only literal hex values. [Assistant background](../apps/web/src/app/globals.css#L90) references canvas via CSS `var()`. The missing numeric value produces `NaN`.                                                                                                                                                          | Resolve local aliases with explicit missing and cycle errors, or test computed colors in an existing browser journey. Keep 4.5 as the minimum. The resolved canvas ratio is 5.05 and the lowest of the five surfaces is 4.78. Add a deliberately failing low-contrast fixture.                                                                                                                                                                      |

The header violations show duplicated policy ownership. No credential disclosure was established. Run all three gates after repairs, then the normal CI sequence.

### W3 · Docker development silently proxies to the wrong host

[Compose](../compose.yaml#L126) sets `WEB_API_PROXY_TARGET=http://backend:4000` and runs `pnpm dev:web:docker`. [Turbo](../turbo.json#L7) declares that variable only for tests. In strict mode the [Next rewrite](../apps/web/next.config.mjs#L19) falls back to localhost inside the web container. API-backed screens can fail while the UI server responds.

**Evidence** — In a temporary workspace I kept the root script and Turbo configuration, replacing the leaf dev server with a script that evaluates the real development rewrite. The variable arrived as undefined and the destination was `http://localhost:4000/:path*`. Adding `WEB_API_PROXY_TARGET` to the development task's `passThroughEnv` produced `http://backend:4000/:path*`. [Playwright](../apps/web/playwright.config.ts#L276) invokes Next directly and bypasses this path. Turbo's dry run did infer `NEXT_PUBLIC_API_URL` for the web build.

**Change** — Pass through only the proxy variable on web `dev` and `dev:docker`, retaining dependency ordering, strict mode and the existing target allowlist. Verify both root commands with a fixture and test a harmless API GET through the Compose web port. Leave the production same-origin proxy unchanged.

## Architecture and user experience

### W4 · High leverage · Split the Knowledge route entry point

The [library route](../apps/web/src/app/knowledge/page.tsx#L1) imports a [page barrel](../apps/web/src/fsd/pages/knowledge/index.ts#L1) that also exposes note editing, practice and shared reading. The library itself renders search, filters and a list. A production comparison isolated this dependency.

| Route and import                               | Initial external JS files | Sum of gzip bytes |
| ---------------------------------------------- | ------------------------: | ----------------: |
| Knowledge library, existing barrel             |                        37 |         1,112,831 |
| Knowledge library, direct component experiment |                        24 |           416,694 |
| Knowledge library, dedicated public export     |                        24 |           416,694 |
| Login control, baseline → dedicated export     |                   23 → 23 | 408,995 → 408,821 |

**Change** — Add `src/fsd/pages/knowledge/library.ts` re-exporting only `KnowledgeLibraryPage` from its component file. Import `@/fsd/pages/knowledge/library` in the route. The experiment kept the old index for other consumers. Check references before removing any obsolete export. This keeps the [public slice boundary](adr/0005-frontend-component-and-fsd-standards.md). No dynamic loader or new runtime dependency was required.

**Close when** a clean production build retains the reduction, the signed-in library and detail editor still render, and navigation, back, practice and shared reading work. Measure those routes separately before applying this pattern to [Texts](../apps/web/src/fsd/pages/texts/index.ts) or [Dictionaries](../apps/web/src/fsd/pages/dictionaries/index.ts). Avoid a blanket ban on barrels.

### W5 · Medium · Preserve the list when loading more fails

[LibraryResults](../apps/web/src/fsd/pages/knowledge/ui/knowledge-library-page/knowledge-library-page.tsx#L147) replaces the entire list whenever `isError` is true. The [load-more button](../apps/web/src/fsd/pages/knowledge/ui/knowledge-library-page/knowledge-library-page.tsx#L133) is outside the results branch and the error action calls `refetch`. With the [hook's pagination rules](../apps/web/src/fsd/pages/knowledge/hooks/use-knowledge-library.ts#L24), an installed TanStack Query observer given 20 of 22 notes followed by a failed second page retained 20 rows and reported `isError`, `isFetchNextPageError` and `hasNextPage` together. The component therefore hides usable notes and offers competing recovery actions. This was an observer experiment plus source trace.

**Change** — Use the blocking error only when no page is available. Keep cached notes visible for recoverable transport failures and use one inline next-page retry. Respect account changes and access-loss handling. Also distinguish failed language loading from an empty language list at [line 49](../apps/web/src/fsd/pages/knowledge/ui/knowledge-library-page/knowledge-library-page.tsx#L49). Add the missing partial-failure [story](../apps/web/src/fsd/pages/knowledge/ui/knowledge-library-page/knowledge-library-page.stories.tsx), then verify the same 20 notes remain usable, retry uses offset 20, and exactly 22 unique rows appear after recovery.

### W6 · Medium · Typecheck test consumers separately

[Web tsconfig](../apps/web/tsconfig.json#L10) includes 175 stories but zero files under `apps/web/tests`. The package typecheck passed. A temporary config extending it, adding tests and Playwright config with Node and Vitest globals and ES2024/DOM libraries, produced **271 diagnostics across 79 test files**. Examples include an unsupported role-query option in [action-consent](../apps/web/tests/action-consent.test.tsx#L128), missing account handles in [auth fixtures](../apps/web/tests/auth-forms.test.tsx#L59), and missing translation context in [dictionary fixtures](../apps/web/tests/dictionaries-page.test.tsx#L50). This measures static drift. It does not imply 271 runtime failures.

**Change** — Add a separate no-emit test project. Align globals and libraries with the test runtime. Fix repeated role options first, then use small typed fixture builders for account and dictionary data. Use `satisfies` at fixture construction. Avoid mass casts and weakened compiler settings. Require the test project in CI once clean, keeping tests out of production compilation.

**Build hygiene** — The then-tracked `apps/web/next-env.d.ts` references dev-generated types. The isolated production build rewrote both imports to production paths. Generate route types before standalone typechecking on a fresh checkout, stop tracking the generated declaration and update [file preservation](../scripts/run-critical-flows.mjs#L330) where necessary. Verify dev, production and isolated E2E output directories leave Git clean. This is separate from the test diagnostics.

### W7 · Medium · Consolidate the dictionary candidate review rules

The [pasted batch panel](../apps/web/src/fsd/features/dictionary-batch-generation/ui/dictionary-batch-generation-panel/dictionary-batch-generation-panel.tsx#L86) and [document panel](../apps/web/src/fsd/features/dictionary-document-generation/ui/dictionary-document-generation-panel/dictionary-document-generation-panel.tsx#L98) independently initialize drafts once per job, select retryable failures, edit optional fields, remove rows and compute selections. The 625- and 574-line components differ in how they recognize a review and obtain the input label. Identical edits can diverge over time.

**Change** — Move only pure candidate editing and selection transitions into the dictionary entity. Leave job eligibility, input conversion, cancellation, upload and mutation ownership in each feature. Test both panels against the same cases for empty required versus optional fields, row removal, failed-row selection, repeated job updates and a new job ID. Retire duplicated branches. Avoid a configurable universal dialog.

## What to preserve and defer

- The [auth provider](../apps/web/src/fsd/features/auth/model/auth-provider.tsx#L96) scopes query clients by session generation and rechecks account identity around requests and retries. Preserve those boundaries when changing cache behavior.
- Keep request-based locale selection and the [global shell](adr/0030-global-web-shell-and-preference-placement.md). The login response includes 217 distinct Knowledge-prefixed strings in the serialized HTML scan. [ADR-0007](adr/0007-web-request-locale-strategy.md) deliberately supplies the selected catalog at the root. Profile that cost separately after W4. No evidence currently warrants a new localization framework.
- The [sentence session](../apps/web/src/fsd/features/sentence-training/model/sentence-session.ts#L45) has 1,221 lines but already separates retry and round transitions. Preserve its epoch and polling guards. Require a concrete defect or repeat-edit pattern before splitting asynchronous ownership.
- The style gate passed with 62 size baseline entries and 196 story baseline entries. These are inventories, not counts of broken screens. Remove exceptions as their owners change. Keep the working Webpack production build until a measured comparison warrants changing bundlers.

## Original audit evidence

Node 24.8.0, pnpm 10.13.1, Next 16.3.0, Turbo 2.10.9. The original checkout was clean. The independent TypeScript AST scan covered 1,340 tracked production TS/TSX modules and 4,205 local import, re-export and literal dynamic import edges. No unresolved local TS edges, upward or cross-slice same-layer imports, or cycles in the static value graph were found. Shared was treated as one layer. The two extra subpath references both use the intentional [server example entry](../apps/web/src/fsd/entities/learning-blocks/examples.ts). This scan excludes CSS, stories, tests, computed imports and runtime behavior.

Run from the root with workspace dependencies built. Run each check independently.

```sh
pnpm web:data:check
pnpm styles:check
pnpm --filter @languon/web lint
pnpm --filter @languon/web typecheck
pnpm --filter @languon/web test
pnpm --filter @languon/web build
```

Three Node tests passed. Vitest passed 1,721 of 1,722 tests in 242 files. The style gate, source typecheck and production builds passed. See W2 for failures. The builds used an isolated archive of tracked web sources and root configuration with the installed workspace dependencies linked in. For W4, fetch the same signed-out HTML from standalone after each build, deduplicate script URLs from script tags and gzip each referenced JS file separately. Counts exclude inline data, CSS, prefetch, navigation and hydration. They measure referenced bytes, not browser timings. The baseline login HTML was 127,732 bytes before compression.

During the initial audit no image was built or deployed. No browser, Storybook, live account, real backend or full monorepo CI run was performed. Recheck the relevant finding against current HEAD before implementation. Suggested order is W2 and W1 first, W3 for local development, W4 and W5 as separate changes, then incremental W6 and W7 work.
