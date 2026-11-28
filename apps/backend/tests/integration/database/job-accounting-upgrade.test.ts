import { randomUUID } from 'node:crypto';
import {
    createDrizzleDatabase,
    type PostgresClient,
    type PostgresJsDatabase,
} from '@languon/database';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { databaseSchema } from '../../../src/infrastructure/database/schema';
import { lockTextAiCapacity } from '../../../src/infrastructure/text-ai/text-ai-capacity';
import { DrizzleAiCreditTransactionParticipant } from '../../../src/modules/ai-credits/infrastructure/persistence/drizzle/drizzle-ai-credit-participant';
import {
    aiCreditGrantsTable,
    aiCreditReservationsTable,
} from '../../../src/modules/ai-credits/infrastructure/persistence/drizzle/schema';
import { learnerPortraitInterviewOperationsTable as operations } from '../../../src/modules/learner-portraits/infrastructure/persistence/drizzle/schema';
import {
    dictionariesTable,
    dictionaryGenerationJobsTable,
} from '../../../src/modules/dictionaries/infrastructure/persistence/drizzle/schema';
import { usersTable } from '../../../src/modules/users/infrastructure/persistence/drizzle/schema';
import {
    createTestPostgresClient,
    migrateTestDatabaseThrough,
    isDatabaseIntegrationEnabled,
    migrateTestDatabase,
    resetTestDatabase,
} from '../support/test-database';

describe.runIf(isDatabaseIntegrationEnabled())(
    'retirement of per-attempt job accounting',
    () => {
        let client: PostgresClient;
        let database: PostgresJsDatabase<typeof databaseSchema>;
        let ownerId: string;
        beforeAll(async () => {
            client = createTestPostgresClient();
            database = createDrizzleDatabase(client, databaseSchema);
        }, 120_000);

        beforeEach(async () => {
            await resetTestDatabase(client);
            await migrateTestDatabaseThrough(client, 187);

            ownerId = randomUUID();
            await database
                .insert(usersTable)
                .values({ id: ownerId, status: 'active' });
        }, 120_000);

        afterAll(async () => {
            await client.end();
        });

        it('blocks pending historical holds and jobs, then preserves released funds and terminal receipts on upgrade', async () => {
            const id = randomUUID(),
                dictionaryId = randomUUID(),
                reservationId = randomUUID(),
                interviewId = randomUUID(),
                at = new Date();

            await database.insert(dictionariesTable).values({
                id: dictionaryId,
                ownerId,
                name: 'Migration fixture',
                sourceLanguageTag: 'en',
                targetLanguageTag: 'fr',
            });

            await database.insert(dictionaryGenerationJobsTable).values({
                id,
                dictionaryId,
                ownerId,
                aiCreditAccounted: true,
                aiCreditInputCreditsPerMillionTokens: 1_000_000,
                aiCreditOutputCreditsPerMillionTokens: 3_000_000,
                aiCreditMaxCreditsPerAttempt: 100,
                aiCreditPolicyMode: 'limited',
                aiCreditPricingRevision: 1,
                kind: 'card-authoring',
                format: 'card-authoring:v1',
                idempotencyKey: randomUUID(),
                requestFingerprint: 'hmac-sha256:v1:' + 'b'.repeat(43),
                attemptCount: 1,
                expectedDictionaryVersion: 1,
                expectedSettingsVersion: 1,
                sourceLanguageTag: 'en',
                targetLanguageTag: 'fr',
                createdAt: at,
                updatedAt: at,
                nextAttemptAt: at,
            });

            await database.transaction(async (tx) => {
                const credits = new DrizzleAiCreditTransactionParticipant(tx);
                await credits.issueGrant({
                    ownerId,
                    amount: 300n,
                    createdAt: at,
                    expiresAt: null,
                    source: 'admin',
                    sourceReference: randomUUID(),
                });

                await credits.reserveAttempt({
                    ownerId,
                    reservationId,
                    jobId: id,
                    attempt: 1,
                    at,
                    maximumCredits: 100n,
                });
            });

            await expect(migrateTestDatabase(client)).rejects.toMatchObject({
                cause: {
                    message:
                        'Active per-attempt AI reservations require settlement before upgrade',
                },
            });

            const [held] = await database
                .select()
                .from(aiCreditReservationsTable);

            expect(held).toMatchObject({
                state: 'active',
                reservedCredits: 100n,
                id: reservationId,
            });

            await database.transaction((tx) =>
                new DrizzleAiCreditTransactionParticipant(
                    tx,
                ).releaseUndispatchedAttempt({
                    ownerId,
                    reservationId,
                    releasedAt: at,
                }),
            );

            await expect(migrateTestDatabase(client)).rejects.toMatchObject({
                cause: {
                    message:
                        'Unfinished jobs in dictionary_generation_jobs require accounting reconciliation before upgrade',
                },
            });

            await database.transaction(async (tx) => {
                await tx.execute(
                    sql`select set_config('languon.ai_credit_settlement_revision','1',true)`,
                );

                await tx
                    .update(dictionaryGenerationJobsTable)
                    .set({ executionState: 'cancelled', completedAt: at })
                    .where(eq(dictionaryGenerationJobsTable.id, id));

                await lockTextAiCapacity(tx);
                await tx.insert(operations).values({
                    id: interviewId,
                    ownerId,
                    interviewId: randomUUID(),
                    generation: 0,
                    version: 0,
                    state: 'queued',
                    input: { kind: 'skip', topic: 'update' },
                    context: {
                        locale: 'en',
                        approvedItems: null,
                        draftItems: null,
                        messages: [],
                        completedTopics: [],
                    },
                    execution: { funding: 'operator' },
                    idempotencyKey: randomUUID(),
                    fingerprint: 'migration-interview',
                    createdAt: at,
                    updatedAt: at,
                });
            });

            await expect(migrateTestDatabase(client)).rejects.toMatchObject({
                cause: {
                    message:
                        'Unversioned active interviews or conversation turns require accounting reconciliation before upgrade',
                },
            });

            await database.transaction(async (tx) => {
                await lockTextAiCapacity(tx);
                await tx
                    .update(operations)
                    .set({ state: 'cancelled' })
                    .where(eq(operations.id, interviewId));
            });

            const reservations = await database
                .select()
                .from(aiCreditReservationsTable);
            const grants = await database.select().from(aiCreditGrantsTable);
            await migrateTestDatabase(client);
            expect(
                await database.select().from(aiCreditReservationsTable),
            ).toEqual(reservations);

            await expect(
                database.transaction((tx) =>
                    new DrizzleAiCreditTransactionParticipant(
                        tx,
                    ).reserveAttempt({
                        ownerId,
                        jobId: id,
                        reservationId: randomUUID(),
                        attempt: 2,
                        at,
                        maximumCredits: 100n,
                    }),
                ),
            ).rejects.toMatchObject({
                cause: {
                    code: '23514',
                    message: 'This job family requires action accounting',
                },
            });

            expect(await database.select().from(aiCreditGrantsTable)).toEqual(
                grants,
            );

            expect(
                (
                    await database.select().from(dictionaryGenerationJobsTable)
                )[0],
            ).toMatchObject({
                id,
                executionState: 'cancelled',
                aiCreditAccounted: true,
            });
        }, 120_000);
    },
);
