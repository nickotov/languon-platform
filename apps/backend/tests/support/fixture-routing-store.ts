import { randomUUID } from 'node:crypto';
import type {
    TextAiRoutingPublishRequest,
    TextAiRoutingDisableRequest,
} from '@languon/contracts';
import { DrizzleTextAiRoutingStore } from '../../src/modules/text-ai/infrastructure/persistence/drizzle/drizzle-text-ai-routing-store';

/** Disposable fixtures publish directly in their own transaction with a synthetic owner. */
export class FixtureRoutingStore extends DrizzleTextAiRoutingStore {
    constructor(
        private readonly fixtureDatabase: ConstructorParameters<
            typeof DrizzleTextAiRoutingStore
        >[0],
        configured: (providerId: string) => boolean,
    ) {
        super(fixtureDatabase, configured);
    }

    publish(request: TextAiRoutingPublishRequest, actorId: string, at: Date) {
        return this.fixtureDatabase.transaction((tx) =>
            this.publishInTransaction(tx, request, actorId, at, randomUUID()),
        );
    }

    disable(request: TextAiRoutingDisableRequest, actorId: string, at: Date) {
        return this.fixtureDatabase.transaction((tx) =>
            this.disableInTransaction(tx, request, actorId, at, randomUUID()),
        );
    }
}
