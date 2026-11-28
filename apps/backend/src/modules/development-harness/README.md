# development-harness

The development harness registers synthetic principal verification, tutor workflows and learning-content tools in Mastra Studio. It uses the isolated playground database.

[Public exports](index.ts) identify the supported cross-module contracts. The host supplies the dependencies at its existing application or route entry point.

For changes to tutor tools, authoring payloads or accounting, run the colocated tutor playground model suite and `tests/unit/mastra/tutor-playground-registration.test.ts`. Each catalog activity must produce a valid proposal through the production tool factory with a matching authorized source.

Run `node scripts/run-mastra-playground-e2e.mjs` from the repository root for workflow, persistence or accounting changes. This journey uses disposable PostgreSQL and deterministic model transport. It checks prior-proposal grounding, isolated synthetic writes, fail-closed live admission, provider expenses and the direct tool's accepted financial validation receipt.
