import { RedisGenerationBurstLimiter } from './infrastructure/generation-burst-limiter';
import { DrizzleTextAiAdmissionParticipant } from './infrastructure/persistence/drizzle/text-ai-admission-participant';
import type { TextAiAvailabilityPolicy } from './application/availability-policy';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { databaseSchema } from '../../infrastructure/database/schema';
import { TextAiPreferenceService } from './application/text-ai-preference-service';
import { DrizzleTextAiPreferenceStore } from './infrastructure/persistence/drizzle/drizzle-text-ai-preference-store';
import {
    createTextAiRoutes,
    type TextAiRouteDependencies,
} from './interface/http/text-ai.routes';

export function createTextAiModule(
    input: Omit<TextAiRouteDependencies, 'preferences'> & {
        textAiPolicy: TextAiAvailabilityPolicy;
        database: PostgresJsDatabase<typeof databaseSchema>;
    },
) {
    const preferences = new TextAiPreferenceService(
        new DrizzleTextAiPreferenceStore(input.database, input.textAiPolicy),
    );

    return {
        preferences,
        routes: createTextAiRoutes({ ...input, preferences }),
    };
}

export function createGenerationBurstLimiter(
    limiter: ConstructorParameters<typeof RedisGenerationBurstLimiter>[0],
) {
    return new RedisGenerationBurstLimiter(limiter);
}

export function createTextAdmission(policy: TextAiAvailabilityPolicy) {
    return (
        tx: ConstructorParameters<typeof DrizzleTextAiAdmissionParticipant>[0],
    ) => new DrizzleTextAiAdmissionParticipant(tx, policy);
}
