---
type: adr
id: ADR-0071
title: TypeSpec and audience-specific API clients
status: proposed
date: 2026-12-02
supersedes: 'None'
---

# ADR-0071: TypeSpec and audience-specific API clients

## Context

The web and admin applications repeat route paths and HTTP methods already described by the backend. Expo needs an API client without shipping administrative operations or browser session code. The baseline Hono document describes 329 operations, including administrative routes. Four have explicit operation IDs.

## Decision

Pilot TypeSpec as the authoring language for four existing operations. Define each HTTP operation and its models once. The server entrypoint selects all TypeSpec-owned operations. Hono registers their generated documentation alongside the handlers that enforce runtime validation. Each app's TypeSpec entrypoint explicitly selects its operations. Compile these entrypoints into three OpenAPI 3.1 documents and use a pinned generator to produce separate private workspace packages. An app imports its package and passes the deployment base URL and app-specific transport into the client factory. The generated artifacts contain no deployment configuration.

Keep authentication, administrative authority, validation of untrusted data and cross-field business rules at their existing boundaries. The full Hono API remains available during the pilot. Establish parity and test real caller behavior before moving each additional route. Any change to publicly served documentation or authentication requires a separate compatibility and access review. The feature authorizes this pilot; broader adoption follows the verification and staged rollout in the linked survey.

## Alternatives considered

Generating clients directly from the current Hono description would reduce client duplication immediately. The current snapshot lacks named component schemas and most operation IDs, and this option keeps API authoring in individual handlers.

One generated package with subpath exports would reduce the number of build targets. Separate generation inputs allow inspection of the precise operations and models a learner client distributes.

## Consequences

The repository gains a reproducible TypeSpec/OpenAPI compilation step and three app SDK builds. Shared operations produce code in multiple packages while retaining one source definition. A route migration must compare wire behavior, errors and runtime validation before switching callers. Audience selection limits the code packaged with a client. Server authorization remains mandatory for every request.

## Related

- [Research and rollout](../surveys/typespec-api-migration.md)
- [Feature scope](../../.agent/features/082-typespec-api-clients/FEATURE.md)
- [Session strategy](./0001-user-authentication-and-session-strategy.md)
- [Admin authority](./0010-admin-application-and-authorization.md)
