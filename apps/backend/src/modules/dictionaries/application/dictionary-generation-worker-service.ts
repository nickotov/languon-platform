import { hasGenerationFormat } from './use-cases/generation-format';
import {
    generateClaimedProposal,
    type DictionaryGenerationProviders,
} from './use-cases/generate-claimed-proposal';
import {
    sumTextAiProviderUsage,
    type TextAiProviderUsage,
} from '../../text-ai';
import { hasConclusiveTextAiFailure } from '../../text-ai/application/text-ai-routing-execution';
import { CardProposalGeneratorError } from './ports/card-proposal-generator';
import { CardAuthoringProposalGeneratorError } from './ports/card-authoring-proposal-generator';
import type { DictionaryGenerationStore } from './ports/dictionary-generation-store';
import type { DictionaryClock } from './dictionary-service';
import {
    dictionaryPastedTermsGenerationFormats,
    dictionaryImportPairsGenerationFormats,
    dictionaryGenerationReviewLifetimeMs,
} from '../domain/generation';
import { InvalidDictionarySettingsError } from '../domain/settings';
import { dictionaryDocumentGenerationFormats } from '../domain/document-ingestion';
import { DictionaryGenerationCompletionConflictError } from './dictionary-errors';
import { DictionaryDocumentGenerationError } from './dictionary-document-generation-processor';
import type { DictionaryDocumentCleanupProcessor } from './dictionary-document-cleanup-processor';
import type { DictionaryDocumentStore } from './ports/dictionary-document-store';

class ProviderDeadlineError extends Error {}
class WorkerLeaseLostError extends Error {}

const isFormat = (formats: readonly string[], format: string) =>
    formats.includes(format);

export interface DictionaryGenerationWorkerServiceOptions {
    documentProviderTimeoutMs?: number;
    globalConcurrency?: number;
    heartbeatIntervalMs?: number;
    leaseDurationMs?: number;
    ownerConcurrency?: number;
    pastedTermsProviderTimeoutMs?: number;
    providerTimeoutMs?: number;
    retryDelayMs?: number;
}

export class DictionaryGenerationWorkerService {
    private readonly settings: Required<DictionaryGenerationWorkerServiceOptions>;

    public constructor(
        private readonly dependencies: DictionaryGenerationProviders & {
            clock: DictionaryClock;
            documentCleanup?: DictionaryDocumentCleanupProcessor;
            documentStore?: DictionaryDocumentStore;
            providerReadiness?: (signal: AbortSignal) => Promise<void>;
            store: DictionaryGenerationStore;
        },
        options: DictionaryGenerationWorkerServiceOptions = {},
    ) {
        this.settings = {
            documentProviderTimeoutMs:
                options.documentProviderTimeoutMs ?? 290_000,
            globalConcurrency: options.globalConcurrency ?? 10,
            heartbeatIntervalMs: options.heartbeatIntervalMs ?? 10_000,
            leaseDurationMs: options.leaseDurationMs ?? 30_000,
            ownerConcurrency: options.ownerConcurrency ?? 1,
            pastedTermsProviderTimeoutMs:
                options.pastedTermsProviderTimeoutMs ?? 120_000,
            providerTimeoutMs: options.providerTimeoutMs ?? 20_000,
            retryDelayMs: options.retryDelayMs ?? 5_000,
        };

        if (
            this.settings.heartbeatIntervalMs < 10 ||
            this.settings.leaseDurationMs <=
                this.settings.heartbeatIntervalMs * 2 ||
            this.settings.providerTimeoutMs < 10 ||
            this.settings.providerTimeoutMs >= this.settings.leaseDurationMs ||
            this.settings.pastedTermsProviderTimeoutMs <
                this.settings.providerTimeoutMs ||
            this.settings.pastedTermsProviderTimeoutMs > 295_000 ||
            this.settings.documentProviderTimeoutMs <
                this.settings.pastedTermsProviderTimeoutMs ||
            this.settings.documentProviderTimeoutMs > 295_000 ||
            this.settings.globalConcurrency < 1 ||
            this.settings.ownerConcurrency < 1
        ) {
            throw new Error('Invalid dictionary generation worker settings.');
        }
    }

    public async readiness(
        signal: AbortSignal,
        options: { includeProvider?: boolean } = {},
    ): Promise<void> {
        await this.dependencies.store.readiness(signal);
        if (!options.includeProvider) {
            return;
        }

        const readiness =
            this.dependencies.providerReadiness ??
            this.dependencies.provider.readiness?.bind(
                this.dependencies.provider,
            );

        if (!readiness) {
            throw new CardProposalGeneratorError('provider_unavailable');
        }

        const controller = new AbortController();
        const onAbort = () => controller.abort(signal.reason);
        signal.addEventListener('abort', onAbort, { once: true });
        let timeout: ReturnType<typeof setTimeout> | undefined;
        try {
            const deadline = new Promise<never>((_resolve, reject) => {
                timeout = setTimeout(() => {
                    const error = new ProviderDeadlineError();
                    controller.abort(error);
                    reject(error);
                }, this.settings.providerTimeoutMs);
            });

            await Promise.race([readiness(controller.signal), deadline]);
            signal.throwIfAborted();
        } catch (error) {
            signal.throwIfAborted();
            if (error instanceof CardProposalGeneratorError) {
                throw error;
            }

            throw new CardProposalGeneratorError(
                error instanceof ProviderDeadlineError
                    ? 'provider_timeout'
                    : 'provider_unavailable',
            );
        } finally {
            if (timeout) {
                clearTimeout(timeout);
            }

            signal.removeEventListener('abort', onAbort);
        }
    }

    public async observeOperationalState(input: {
        signal: AbortSignal;
        windowMs: number;
    }) {
        const now = this.dependencies.clock.now();

        return this.dependencies.store.observeOperationalState({
            context: { now, signal: input.signal },
            windowStartedAt: new Date(now.getTime() - input.windowMs),
        });
    }

    public async processNext(input: {
        signal: AbortSignal;
        supportedFormats: readonly string[];
        workerId: string;
    }): Promise<boolean> {
        input.signal.throwIfAborted();
        if (
            this.dependencies.documentCleanup &&
            (await this.dependencies.documentCleanup.processNext({
                signal: input.signal,
                workerId: `${input.workerId}/document-cleanup`,
            }))
        ) {
            return true;
        }

        const now = this.dependencies.clock.now();
        await this.dependencies.store.expireReviewPayloads({
            context: { now, signal: input.signal },
            limit: 100,
        });

        const claim = await this.dependencies.store.claim({
            creditSettlementRevision: 1,
            context: { now, signal: input.signal },
            globalConcurrency: this.settings.globalConcurrency,
            leaseDurationMs: this.settings.leaseDurationMs,
            managedRoutingRevision: 1,
            textAiSelectionRevision: 1,
            ownerConcurrency: this.settings.ownerConcurrency,
            supportedFormats: input.supportedFormats,
            workerId: input.workerId,
        });

        if (!claim) {
            return false;
        }

        if (input.signal.aborted) {
            return true;
        }

        const providerAbort = new AbortController();
        const internalSignal = new AbortController().signal;
        let leaseDeadline = claim.leaseDeadline;
        let stopped = false;
        let shutdownRequested = false;
        let timeout: ReturnType<typeof setTimeout> | undefined;
        let heartbeatTimer: ReturnType<typeof setTimeout> | undefined;
        let resolveHeartbeatWait: (() => void) | undefined;
        let returnedProviderUsage: TextAiProviderUsage | undefined;
        let currentProgress: {
            percent: number;
            stage:
                | 'cleaning'
                | 'extracting'
                | 'generating'
                | 'ocr'
                | 'scanning'
                | 'validating';
        } = { percent: 25, stage: 'generating' };
        let rejectLeaseLost!: (reason: unknown) => void;
        const leaseLost = new Promise<never>((_resolve, reject) => {
            rejectLeaseLost = reject;
        });
        const onShutdown = () => {
            shutdownRequested = true;
            providerAbort.abort(input.signal.reason);
        };

        input.signal.addEventListener('abort', onShutdown, { once: true });

        const heartbeatLoop = async () => {
            while (!stopped) {
                await new Promise<void>((resolve) => {
                    resolveHeartbeatWait = resolve;
                    heartbeatTimer = setTimeout(
                        resolve,
                        this.settings.heartbeatIntervalMs,
                    );
                });

                if (stopped) {
                    return;
                }

                try {
                    const heartbeatNow = this.dependencies.clock.now();
                    const nextLeaseDeadline = new Date(
                        heartbeatNow.getTime() + this.settings.leaseDurationMs,
                    );
                    const retained = await this.dependencies.store.heartbeat({
                        context: { now: heartbeatNow, signal: internalSignal },
                        fencingToken: claim.fencingToken,
                        jobId: claim.id,
                        leaseDeadline,
                        nextLeaseDeadline,
                        progress: currentProgress,
                        workerId: claim.workerId,
                    });

                    if (!retained) {
                        throw new WorkerLeaseLostError();
                    }

                    leaseDeadline = nextLeaseDeadline;
                } catch (error) {
                    providerAbort.abort(error);
                    rejectLeaseLost(
                        error instanceof WorkerLeaseLostError
                            ? error
                            : new WorkerLeaseLostError(),
                    );

                    return;
                }
            }
        };
        const heartbeat = heartbeatLoop();

        try {
            const deadline = new Promise<never>((_resolve, reject) => {
                timeout = setTimeout(
                    () => {
                        const error = new ProviderDeadlineError();
                        providerAbort.abort(error);
                        reject(error);
                    },
                    isFormat(
                        dictionaryDocumentGenerationFormats,
                        claim.input.format,
                    )
                        ? this.settings.documentProviderTimeoutMs
                        : isFormat(
                                dictionaryPastedTermsGenerationFormats,
                                claim.input.format,
                            ) ||
                            isFormat(
                                dictionaryImportPairsGenerationFormats,
                                claim.input.format,
                            )
                          ? this.settings.pastedTermsProviderTimeoutMs
                          : this.settings.providerTimeoutMs,
                );
            });
            const markProviderDispatch = async () => {
                const retained =
                    await this.dependencies.store.markProviderDispatch({
                        context: {
                            now: this.dependencies.clock.now(),
                            signal: internalSignal,
                        },
                        fencingToken: claim.fencingToken,
                        jobId: claim.id,
                        leaseDeadline,
                        workerId: claim.workerId,
                    });

                if (!retained) {
                    throw new WorkerLeaseLostError();
                }
            };
            const generation = generateClaimedProposal(
                this.dependencies,
                claim,
                providerAbort.signal,
                markProviderDispatch,
                (usage) => {
                    returnedProviderUsage = usage;
                },
                (stage, percent) => {
                    currentProgress = { stage, percent };

                    return Promise.resolve();
                },
            );
            const generated = await Promise.race([
                generation,
                deadline,
                leaseLost,
            ]);

            if ('usage' in generated && generated.usage) {
                returnedProviderUsage = generated.usage;
            }

            if (shutdownRequested) {
                return true;
            }

            stopped = true;
            if (heartbeatTimer) {
                clearTimeout(heartbeatTimer);
            }

            resolveHeartbeatWait?.();
            await heartbeat;

            const validatingNow = this.dependencies.clock.now();
            const validatingLeaseDeadline = new Date(
                validatingNow.getTime() + this.settings.leaseDurationMs,
            );
            const retained = await this.dependencies.store.heartbeat({
                context: { now: validatingNow, signal: internalSignal },
                fencingToken: claim.fencingToken,
                jobId: claim.id,
                leaseDeadline,
                nextLeaseDeadline: validatingLeaseDeadline,
                progress: { percent: 90, stage: 'validating' },
                workerId: claim.workerId,
            });

            if (!retained) {
                throw new WorkerLeaseLostError();
            }

            leaseDeadline = validatingLeaseDeadline;

            const completeNow = this.dependencies.clock.now();
            if (
                hasGenerationFormat(
                    claim.input,
                    dictionaryDocumentGenerationFormats,
                )
            ) {
                if (
                    !this.dependencies.documentStore ||
                    !('extraction' in generated)
                ) {
                    throw new CardProposalGeneratorError(
                        'provider_unavailable',
                    );
                }

                const staged =
                    await this.dependencies.documentStore.stageDocumentProposal(
                        {
                            context: {
                                now: completeNow,
                                signal: internalSignal,
                            },
                            extractionFingerprint:
                                generated.extraction.fingerprint,
                            failureUnitCount:
                                generated.extraction.failureUnitCount,
                            fencingToken: claim.fencingToken,
                            jobId: claim.id,
                            observedUnitCount:
                                generated.extraction.observedUnitCount,
                            proposal: generated.proposal,
                            providerUsage: generated.providerUsage,
                            scanAttestation: generated.scanAttestation,
                            reviewExpiresAt: new Date(
                                completeNow.getTime() +
                                    dictionaryGenerationReviewLifetimeMs,
                            ),
                            validUnitCount: generated.extraction.validUnitCount,
                            workerId: claim.workerId,
                        },
                    );

                if (!staged) {
                    throw new WorkerLeaseLostError();
                }

                return true;
            }

            const completed = await this.dependencies.store.complete({
                context: { now: completeNow, signal: internalSignal },
                fencingToken: claim.fencingToken,
                jobId: claim.id,
                leaseDeadline,
                proposal: generated.proposal,
                ...('usage' in generated && generated.usage
                    ? { providerUsage: generated.usage }
                    : {}),
                reviewExpiresAt: new Date(
                    completeNow.getTime() +
                        dictionaryGenerationReviewLifetimeMs,
                ),
                workerId: claim.workerId,
            });

            if (!completed) {
                throw new WorkerLeaseLostError();
            }
        } catch (error) {
            if (shutdownRequested) {
                return true;
            }

            if (error instanceof WorkerLeaseLostError) {
                return true;
            }

            const failureNow = this.dependencies.clock.now();
            if (
                isFormat(
                    dictionaryDocumentGenerationFormats,
                    claim.input.format,
                ) &&
                error instanceof DictionaryDocumentGenerationError &&
                (error.category === 'no_terms_found' ||
                    error.category === 'too_many_terms') &&
                error.extraction &&
                error.scanAttestation &&
                this.dependencies.documentStore
            ) {
                const retained =
                    await this.dependencies.documentStore.terminalizeExtraction(
                        {
                            context: {
                                now: failureNow,
                                signal: internalSignal,
                            },
                            extractionFingerprint: error.extraction.fingerprint,
                            fencingToken: claim.fencingToken,
                            jobId: claim.id,
                            outcome: error.category,
                            scanAttestation: error.scanAttestation,
                            workerId: claim.workerId,
                        },
                    );

                if (!retained) {
                    throw new WorkerLeaseLostError();
                }

                return true;
            }

            if (
                isFormat(
                    dictionaryDocumentGenerationFormats,
                    claim.input.format,
                ) &&
                error instanceof DictionaryDocumentGenerationError &&
                (error.category === 'extraction_failed' ||
                    error.category === 'invalid_document' ||
                    error.category === 'ocr_failed') &&
                error.scanAttestation &&
                this.dependencies.documentStore
            ) {
                const retained =
                    await this.dependencies.documentStore.recordDocumentProcessingFailure(
                        {
                            category: error.category,
                            context: {
                                now: failureNow,
                                signal: internalSignal,
                            },
                            fencingToken: claim.fencingToken,
                            jobId: claim.id,
                            retryAt: error.retryable
                                ? new Date(
                                      failureNow.getTime() +
                                          this.settings.retryDelayMs,
                                  )
                                : null,
                            scanAttestation: error.scanAttestation,
                            workerId: claim.workerId,
                        },
                    );

                if (!retained) {
                    throw new WorkerLeaseLostError();
                }

                return true;
            }

            const completionConflict =
                error instanceof DictionaryGenerationCompletionConflictError;

            if (
                (error instanceof CardProposalGeneratorError ||
                    error instanceof CardAuthoringProposalGeneratorError ||
                    error instanceof DictionaryDocumentGenerationError) &&
                error.usage
            ) {
                returnedProviderUsage = hasGenerationFormat(claim.input, [
                    ...dictionaryPastedTermsGenerationFormats,
                    ...dictionaryImportPairsGenerationFormats,
                ])
                    ? sumTextAiProviderUsage(returnedProviderUsage, error.usage)
                    : error.usage;
            }

            const category = completionConflict
                ? 'generation_conflict'
                : error instanceof CardProposalGeneratorError
                  ? error.category
                  : error instanceof CardAuthoringProposalGeneratorError
                    ? error.category
                    : error instanceof DictionaryDocumentGenerationError
                      ? error.category
                      : error instanceof ProviderDeadlineError
                        ? 'provider_timeout'
                        : error instanceof InvalidDictionarySettingsError ||
                            (error instanceof Error &&
                                error.name === 'ZodError')
                          ? 'invalid_model_output'
                          : 'provider_unavailable';

            await this.dependencies.store.fail({
                context: { now: failureNow, signal: internalSignal },
                failureCategory: category,
                ...(hasConclusiveTextAiFailure(error) &&
                !providerAbort.signal.aborted
                    ? {
                          retryDisposition:
                              'conclusive-provider-failure' as const,
                      }
                    : {}),
                fencingToken: claim.fencingToken,
                jobId: claim.id,
                leaseDeadline,
                ...(completionConflict ? { countProviderFailure: false } : {}),
                ...(returnedProviderUsage
                    ? { providerUsage: returnedProviderUsage }
                    : {}),
                retryAt: claim.providerExecution?.routingAuthority
                    ? hasConclusiveTextAiFailure(error) &&
                      !(error instanceof InvalidDictionarySettingsError) &&
                      claim.attempt === 1
                        ? new Date(
                              failureNow.getTime() + this.settings.retryDelayMs,
                          )
                        : null
                    : category === 'generation_conflict' ||
                        category === 'invalid_model_output' ||
                        (error instanceof DictionaryDocumentGenerationError &&
                            !error.retryable)
                      ? null
                      : new Date(
                            failureNow.getTime() + this.settings.retryDelayMs,
                        ),
                workerId: claim.workerId,
            });
        } finally {
            stopped = true;
            if (timeout) {
                clearTimeout(timeout);
            }

            if (heartbeatTimer) {
                clearTimeout(heartbeatTimer);
            }

            resolveHeartbeatWait?.();
            input.signal.removeEventListener('abort', onShutdown);
            await heartbeat;
        }

        return true;
    }

    public async releaseWorkerLeases(input: {
        now?: Date;
        workerId: string;
    }): Promise<void> {
        await this.dependencies.store.releaseWorkerLeases({
            context: {
                now: input.now ?? this.dependencies.clock.now(),
                signal: new AbortController().signal,
            },
            workerId: input.workerId,
        });
    }
}
