import { createTextSelectionRoutes } from '../interface/http/text-selection.routes';
import { BoundedDictionaryRateLimiter } from '../infrastructure/rate-limit/bounded-dictionary-rate-limiter';
import { randomUUID } from 'node:crypto';
import { TextSelectionService } from '../application/text-selection-service';
import { TextSelectionWorker } from '../application/text-selection-worker';
import {
    DrizzleTextSelectionStore,
    type TextSelectionStoreOptions,
} from '../infrastructure/persistence/drizzle/drizzle-text-selection-store';
import type { SelectionDatabase } from '../infrastructure/persistence/drizzle/text-selection-target';
import type { CardAuthoringProposalGenerator } from '../application/ports/card-authoring-proposal-generator';
export function createTextSelectionModule(
    input: {
        database: SelectionDatabase;
        generator: CardAuthoringProposalGenerator;
        workerId?: string;
        apiKeys?: Record<string, string | undefined>;
    } & TextSelectionStoreOptions,
) {
    const store = new DrizzleTextSelectionStore(input.database, input);
    const generator = input.generator;

    return {
        service: new TextSelectionService(store),
        store,
        worker: new TextSelectionWorker(
            store,
            generator,
            input.workerId ?? `text-selection:${randomUUID()}`,
            Math.max(100, Math.floor(input.leaseMs / 3)),
        ),
    };
}

export function createTextSelectionApiModule(
    input: {
        database: SelectionDatabase;
        authenticate: Parameters<
            typeof createTextSelectionRoutes
        >[0]['authenticate'];
        policy: Parameters<typeof createTextSelectionRoutes>[0]['policy'];
        rateLimiter: ConstructorParameters<
            typeof BoundedDictionaryRateLimiter
        >[0];
    } & TextSelectionStoreOptions,
) {
    const { database, authenticate, policy, rateLimiter, ...options } = input;
    const store = new DrizzleTextSelectionStore(database, options);

    return createTextSelectionRoutes({
        service: new TextSelectionService(store),
        authenticate,
        policy,
        rateLimiter: new BoundedDictionaryRateLimiter(rateLimiter),
    });
}

export function createTextSelectionWorkerComposition(
    input: {
        database: SelectionDatabase;
        generator: CardAuthoringProposalGenerator;
        workerId: string;
    } & TextSelectionStoreOptions,
) {
    const store = new DrizzleTextSelectionStore(input.database, input);

    return {
        store,
        worker: new TextSelectionWorker(
            store,
            input.generator,
            input.workerId,
            Math.max(100, Math.floor(input.leaseMs / 3)),
        ),
    };
}
