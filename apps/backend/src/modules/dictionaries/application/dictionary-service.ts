import { streamDictionaryExport } from './use-cases/export-dictionary';
import { importDictionaryRows } from './use-cases/import-dictionary';
import { LANGUAGE_CATALOG, LANGUAGE_CATALOG_VERSION } from '@languon/languages';
import { RecentAuthenticationRequiredError } from '../../authentication';
import type {
    CreateDictionaryCardRequest,
    CreateDictionaryRequest,
    DeleteDictionariesRequest,
    DeleteDictionaryCardsRequest,
    DictionaryCardLifecycleMutationRequest,
    DictionaryExportFormat,
    DictionaryLifecycleMutationRequest,
    ForkSharedDictionaryRequest,
    ImportDictionaryRequest,
    ListDictionariesQuery,
    ListDictionaryCardsQuery,
    ListSharedDictionaryQuery,
    ReorderDictionaryCardsRequest,
    PreviewDictionaryImportRequest,
    UpdateDictionaryCardRequest,
    UpdateDictionaryRequest,
} from '@languon/contracts';
import { dictionaryInterchangeLimitsV1 } from '@languon/contracts';

import {
    DictionaryRateLimitError,
    SharedDictionaryNotFoundError,
} from './dictionary-errors';
import type { DictionaryPrincipal } from './dictionary-principal';
import type { DictionaryCryptography } from './ports/dictionary-cryptography';
import type {
    DictionaryRateLimiter,
    DictionaryRateLimitScope,
} from './ports/dictionary-rate-limiter';
import type { DictionaryStore } from './ports/dictionary-store';
import type { DictionaryGenerationStore } from './ports/dictionary-generation-store';
import { parseDictionaryInterchange } from '../domain/interchange';

export interface DictionaryClock {
    now(): Date;
}

export interface DictionaryRequestContext {
    clientAddress: string;
    signal: AbortSignal;
}

export interface DictionaryServiceDependencies {
    requireRecentlyAuthenticatedSession?(
        principal: DictionaryPrincipal,
    ): Promise<unknown>;
    clock: DictionaryClock;
    cryptography: DictionaryCryptography;
    generationStore?: Pick<DictionaryGenerationStore, 'enqueueImportPairs'>;
    rateLimiter: DictionaryRateLimiter;
    store: DictionaryStore;
}

export class DictionaryService {
    private activeImportPreviews = 0;

    public constructor(
        private readonly dependencies: DictionaryServiceDependencies,
    ) {}

    public languages() {
        return {
            catalogVersion: LANGUAGE_CATALOG_VERSION,
            languages: LANGUAGE_CATALOG.map((language) => ({
                direction: language.direction,
                displayNames: { ...language.displayNames },
                tag: language.tag,
            })),
        };
    }

    public async listDictionaries(
        principal: DictionaryPrincipal,
        query: ListDictionariesQuery,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.listDictionaries({
            context: this.context(context),
            ownerId,
            query,
        });
    }

    public async previewDictionaryDeletion(
        principal: DictionaryPrincipal,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.previewDictionaryDeletion({
            context: this.context(context),
            ownerId,
        });
    }

    public async deleteDictionaries(
        principal: DictionaryPrincipal,
        idempotencyKey: string,
        request: DeleteDictionariesRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.recentlyAuthenticatedOwner(
            principal,
            context,
        );

        await this.limit('owner', ownerId, context);

        return this.dependencies.store.deleteDictionaries({
            context: this.context(context),
            fingerprint: this.dependencies.cryptography.fingerprint({
                operation: 'delete-dictionaries',
                request,
            }),
            idempotencyKey,
            ownerId,
            request,
        });
    }

    public async previewDictionaryCardDeletion(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.previewDictionaryCardDeletion({
            context: this.context(context),
            dictionaryId,
            ownerId,
        });
    }

    public async deleteDictionaryCards(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        idempotencyKey: string,
        request: DeleteDictionaryCardsRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.recentlyAuthenticatedOwner(
            principal,
            context,
        );

        await this.limit('card-write', ownerId, context);

        return this.dependencies.store.deleteDictionaryCards({
            context: this.context(context),
            dictionaryId,
            fingerprint: this.dependencies.cryptography.fingerprint({
                dictionaryId,
                operation: 'delete-dictionary-cards',
                request,
            }),
            idempotencyKey,
            ownerId,
            request,
        });
    }

    public async previewDictionaryImport(
        principal: DictionaryPrincipal,
        request: PreviewDictionaryImportRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);
        await this.limit('import-preview-owner', ownerId, context);
        await this.limit('import-preview-global', 'global', context);
        if (this.activeImportPreviews >= 4) {
            throw new DictionaryRateLimitError(1);
        }

        this.activeImportPreviews += 1;
        try {
            await this.dependencies.store.authorizeDictionaryImportTarget({
                context: this.context(context),
                ownerId,
                requireExpectedVersions: true,
                target: request.target,
            });

            const parsed = parseDictionaryInterchange({
                bytes: new TextEncoder().encode(request.content),
                options: request.options,
            });
            const advisory =
                await this.dependencies.store.previewDictionaryImport({
                    context: this.context(context),
                    ownerId,
                    rows: parsed.rows,
                    target: request.target,
                });
            const warnings = advisory.warnings;
            const previewLimit =
                dictionaryInterchangeLimitsV1.maximumPreviewRows;

            return {
                columns: parsed.columns,
                capacity: {
                    remainingRows: advisory.remainingRows,
                    wouldExceed: parsed.rows.length > advisory.remainingRows,
                },
                failures: parsed.failures.slice(0, previewLimit),
                rows: parsed.rows.slice(0, previewLimit),
                summary: {
                    duplicateRows: warnings.length,
                    failureRows: parsed.failures.length,
                    readyRows: parsed.rows.length,
                    totalRows: parsed.totalRows,
                    truncated:
                        parsed.failures.length > previewLimit ||
                        parsed.rows.length > previewLimit ||
                        warnings.length > previewLimit,
                },
                warnings: warnings.slice(0, previewLimit),
            };
        } finally {
            this.activeImportPreviews -= 1;
        }
    }

    public async importDictionary(
        principal: DictionaryPrincipal,
        idempotencyKey: string,
        request: ImportDictionaryRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);
        await this.dependencies.store.authorizeDictionaryImportTarget({
            context: this.context(context),
            ownerId,
            requireExpectedVersions: false,
            target: request.target,
        });

        await this.limit(
            request.enrichment.mode === 'ai'
                ? 'generation-enqueue'
                : 'card-write',
            ownerId,
            context,
        );

        return importDictionaryRows(
            this.dependencies,
            ownerId,
            idempotencyKey,
            request,
            context.signal,
        );
    }

    public async exportDictionary(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        format: DictionaryExportFormat,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return streamDictionaryExport(
            this.dependencies.store,
            this.dependencies.clock,
            ownerId,
            dictionaryId,
            format,
            context.signal,
        );
    }

    public async createDictionary(
        principal: DictionaryPrincipal,
        idempotencyKey: string,
        request: CreateDictionaryRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.createDictionary({
            context: this.context(context),
            fingerprint: this.dependencies.cryptography.fingerprint(request),
            idempotencyKey,
            ownerId,
            request,
        });
    }

    public async readDictionary(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.readDictionary({
            context: this.context(context),
            dictionaryId,
            ownerId,
        });
    }

    public async updateDictionary(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        request: UpdateDictionaryRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.updateDictionary({
            context: this.context(context),
            dictionaryId,
            ownerId,
            request,
        });
    }

    public async archiveDictionary(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        request: DictionaryLifecycleMutationRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.archiveDictionary({
            context: this.context(context),
            dictionaryId,
            ownerId,
            request,
        });
    }

    public async restoreDictionary(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        request: DictionaryLifecycleMutationRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.restoreDictionary({
            context: this.context(context),
            dictionaryId,
            ownerId,
            request,
        });
    }

    public async listCards(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        query: ListDictionaryCardsQuery,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.listCards({
            context: this.context(context),
            dictionaryId,
            ownerId,
            query,
        });
    }

    public async createCard(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        request: CreateDictionaryCardRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);
        await this.limit('card-write', ownerId, context);

        return this.dependencies.store.createCard({
            context: this.context(context),
            dictionaryId,
            ownerId,
            request,
        });
    }

    public async readCard(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        cardId: string,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.readCard({
            context: this.context(context),
            dictionaryId,
            cardId,
            ownerId,
        });
    }

    public async updateCard(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        cardId: string,
        request: UpdateDictionaryCardRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);
        await this.limit('card-write', ownerId, context);

        return this.dependencies.store.updateCard({
            context: this.context(context),
            dictionaryId,
            cardId,
            ownerId,
            request,
        });
    }

    public async archiveCard(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        cardId: string,
        request: DictionaryCardLifecycleMutationRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.archiveCard({
            context: this.context(context),
            dictionaryId,
            cardId,
            ownerId,
            request,
        });
    }

    public async restoreCard(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        cardId: string,
        request: DictionaryCardLifecycleMutationRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.restoreCard({
            context: this.context(context),
            dictionaryId,
            cardId,
            ownerId,
            request,
        });
    }

    public async reorderCards(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        request: ReorderDictionaryCardsRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);

        return this.dependencies.store.reorderCards({
            context: this.context(context),
            dictionaryId,
            ownerId,
            request,
        });
    }

    public async rotateShare(
        principal: DictionaryPrincipal,
        dictionaryId: string,
        expectedDictionaryVersion: number,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);
        const share = this.dependencies.cryptography.issueShare(1);
        const dictionary = await this.dependencies.store.rotateShare({
            context: this.context(context),
            digest: share.digest,
            dictionaryId,
            expectedDictionaryVersion,
            keyVersion: share.version,
            locator: share.locator,
            ownerId,
        });

        return {
            capability: { shareId: share.locator, shareKey: share.key },
            dictionary,
        };
    }

    public async readShared(
        shareId: string,
        shareKey: string,
        query: ListSharedDictionaryQuery,
        context: DictionaryRequestContext,
    ) {
        await this.limit('public', context.clientAddress, context);
        await this.limit(
            'shared-read',
            this.dependencies.cryptography.fingerprint({
                clientAddress: context.clientAddress,
                shareId,
            }),
            context,
        );

        const candidate = await this.dependencies.store.findSharedCandidate({
            context: this.context(context),
            shareId,
        });

        if (
            !this.dependencies.cryptography.verifyShare(
                shareKey,
                candidate?.shareDigest ?? null,
            ) ||
            !candidate
        ) {
            throw new SharedDictionaryNotFoundError();
        }

        return this.dependencies.store.readSharedDictionary({
            context: this.context(context),
            dictionaryId: candidate.dictionaryId,
            query,
            verifiedShareDigest: candidate.shareDigest,
        });
    }

    public async forkShared(
        principal: DictionaryPrincipal,
        shareId: string,
        shareKey: string,
        idempotencyKey: string,
        request: ForkSharedDictionaryRequest,
        context: DictionaryRequestContext,
    ) {
        const ownerId = await this.owner(principal, context);
        await this.limit('public', context.clientAddress, context);
        await this.limit('fork-owner', ownerId, context);
        await this.limit('fork-global', 'all-forks', context);
        const fingerprint = this.dependencies.cryptography.fingerprint({
            request,
            shareId,
        });
        const replay = await this.dependencies.store.replayForkDictionary({
            context: this.context(context),
            fingerprint,
            idempotencyKey,
            ownerId,
        });

        if (replay) {
            return replay;
        }

        const candidate = await this.dependencies.store.findSharedCandidate({
            context: this.context(context),
            shareId,
        });

        if (
            !this.dependencies.cryptography.verifyShare(
                shareKey,
                candidate?.shareDigest ?? null,
            ) ||
            !candidate
        ) {
            throw new SharedDictionaryNotFoundError();
        }

        return this.dependencies.store.forkSharedDictionary({
            context: this.context(context),
            fingerprint,
            idempotencyKey,
            ownerId,
            request,
            sourceDictionaryId: candidate.dictionaryId,
            verifiedShareDigest: candidate.shareDigest,
        });
    }

    private context(context: DictionaryRequestContext) {
        context.signal.throwIfAborted();

        return { now: this.dependencies.clock.now(), signal: context.signal };
    }

    private async owner(
        principal: DictionaryPrincipal,
        context: DictionaryRequestContext,
    ): Promise<string> {
        context.signal.throwIfAborted();

        await this.limit('owner', principal.userId, context);
        context.signal.throwIfAborted();

        return principal.userId;
    }

    private async recentlyAuthenticatedOwner(
        principal: DictionaryPrincipal,
        context: DictionaryRequestContext,
    ): Promise<string> {
        context.signal.throwIfAborted();
        const requireRecent =
            this.dependencies.requireRecentlyAuthenticatedSession;

        if (!requireRecent) {
            throw new RecentAuthenticationRequiredError();
        }

        await requireRecent(principal);
        context.signal.throwIfAborted();

        return principal.userId;
    }

    private async limit(
        scope: DictionaryRateLimitScope,
        key: string,
        context: DictionaryRequestContext,
    ): Promise<void> {
        const result = await this.dependencies.rateLimiter.consume({
            key,
            scope,
            signal: context.signal,
        });

        if (!result.allowed) {
            throw new DictionaryRateLimitError(result.retryAfterSeconds ?? 60);
        }
    }
}
