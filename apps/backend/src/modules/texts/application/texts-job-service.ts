import type { TextActor } from './text-actor';
import type {
    EnqueueTextDetectionRequest,
    EnqueueTextTranslationRequest,
} from '@languon/contracts';
import type { TextsJobStore } from './ports/texts-job-store';
import { TextsAiError } from './ports/texts-ai-provider';
import {
    GenerationBurstUnavailableError,
    type GenerationBurstLimiter,
    type GenerationBurstCapability,
} from '../../text-ai/application/generation-burst-limiter';
export interface TextsJobServiceDependencies {
    store: TextsJobStore;
    clock: { now(): Date };
    enabled: boolean;
    burstLimiter: GenerationBurstLimiter;
}
export class TextsJobService {
    constructor(private readonly d: TextsJobServiceDependencies) {}
    assertAvailable() {
        if (!this.d.enabled) {
            throw new TextsAiError('generation_not_available');
        }
    }

    private async admissionOwner(
        actor: TextActor,
        capability: GenerationBurstCapability,
        signal: AbortSignal,
    ) {
        const actorId = actor.userId;
        try {
            const decision = await this.d.burstLimiter.consume({
                actorId,
                capability,
                signal,
            });

            if (!decision.allowed) {
                throw new TextsAiError('rate_limited');
            }
        } catch (error) {
            if (error instanceof GenerationBurstUnavailableError) {
                throw new TextsAiError('service_unavailable');
            }

            throw error;
        }

        return actorId;
    }

    async detect(
        actor: TextActor,
        input: EnqueueTextDetectionRequest,
        signal: AbortSignal,
    ) {
        return this.d.store.enqueue(
            await this.admissionOwner(actor, 'text-detection', signal),
            'text-detection',
            input,
            { now: this.d.clock.now(), signal },
        );
    }

    async translate(
        actor: TextActor,
        input: EnqueueTextTranslationRequest,
        signal: AbortSignal,
    ) {
        return this.d.store.enqueue(
            await this.admissionOwner(actor, 'text-translation', signal),
            'text-translation',
            input,
            { now: this.d.clock.now(), signal },
        );
    }

    async get(actor: TextActor, id: string, signal: AbortSignal) {
        return this.d.store.get(actor.userId, id, {
            now: this.d.clock.now(),
            signal,
        });
    }

    async cancel(actor: TextActor, id: string, signal: AbortSignal) {
        return this.d.store.cancel(actor.userId, id, {
            now: this.d.clock.now(),
            signal,
        });
    }
}
