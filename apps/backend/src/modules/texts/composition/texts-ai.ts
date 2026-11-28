import { createTextsJobRoutes } from '../interface/http/texts-job.routes';
import type { TextAiAdmissionParticipant } from '../../text-ai';
import type { TextAiProviderBudgetPolicy } from '../../text-ai';
import type { TextsAiProvider } from '../application/ports/texts-ai-provider';
import type { GenerationBurstLimiter } from '../../text-ai';
import { TextsJobService } from '../application/texts-job-service';
import {
    TextsWorkerService,
    type TextsWorkerDependencies,
} from '../application/texts-worker-service';
import {
    DrizzleTextsJobStore,
    type TextsJobAdmissionPolicy,
} from '../infrastructure/persistence/drizzle/drizzle-texts-job-store';
import type {
    TextsDatabase,
    TextsTransaction,
} from '../infrastructure/persistence/drizzle/texts-job-support';
export function createTextsAiComposition(input: {
    database: TextsDatabase;
    enabled: boolean;
    knowledgeActionsEnabled?: boolean;
    burstLimiter: GenerationBurstLimiter;
    fingerprintSecret: string;
    clock?: { now(): Date };
    admissionParticipant: (tx: TextsTransaction) => TextAiAdmissionParticipant;
    budget: TextAiProviderBudgetPolicy;
    globalQueueLimit?: number;
    userQueueLimit?: number;
    maxAttempts?: number;
}) {
    const clock = input.clock ?? { now: () => new Date() };
    const policy = {
        fingerprintSecret: input.fingerprintSecret,
        resolveExecution: (tx, userId, format, now) =>
            input.admissionParticipant(tx).resolve({
                userId,
                format,
                now,
                legacyBudget: input.budget,
                requiredWorkerFormat: format,
            }),
        ...(input.globalQueueLimit === undefined
            ? {}
            : { globalQueueLimit: input.globalQueueLimit }),
        ...(input.userQueueLimit === undefined
            ? {}
            : { userQueueLimit: input.userQueueLimit }),
        ...(input.maxAttempts === undefined
            ? {}
            : { maxAttempts: input.maxAttempts }),
    } satisfies TextsJobAdmissionPolicy;
    const store = new DrizzleTextsJobStore(
        input.database,
        policy,
        input.enabled && (input.knowledgeActionsEnabled ?? input.enabled),
    );

    return {
        store,
        service: new TextsJobService({
            store,
            clock,
            enabled: input.enabled,
            burstLimiter: input.burstLimiter,
        }),
    };
}

export function createTextsWorkerComposition(
    input: Omit<TextsWorkerDependencies, 'store' | 'provider'> & {
        database: TextsDatabase;
        provider: TextsAiProvider;
    },
) {
    const store = new DrizzleTextsJobStore(input.database);
    const worker = new TextsWorkerService({ ...input, store });

    return { store, worker };
}

export function createTextsJobApiModule(
    input: Parameters<typeof createTextsAiComposition>[0] &
        Pick<
            Parameters<typeof createTextsJobRoutes>[0],
            'authenticate' | 'policy'
        >,
) {
    const jobs = createTextsAiComposition(input);

    return {
        store: jobs.store,
        routes: createTextsJobRoutes({
            authenticate: input.authenticate,
            policy: input.policy,
            service: jobs.service,
        }),
    };
}

export {
    loadTextTranslationProposal,
    resolveTextTranslationProposal,
} from '../infrastructure/persistence/drizzle/texts-job-support';
