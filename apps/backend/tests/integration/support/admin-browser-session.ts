import { randomBytes, randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { databaseSchema } from '../../../src/infrastructure/database/schema';
import { authSessionsTable } from '../../../src/modules/authentication/infrastructure/persistence/drizzle/schema';

export async function createAdminBrowserSession(
    database: PostgresJsDatabase<typeof databaseSchema>,
    ownerId: string,
) {
    const sessionId = randomUUID();

    await database.insert(authSessionsTable).values({
        userId: ownerId,
        id: sessionId,
        familyId: randomUUID(),
        refreshTokenDigest: randomBytes(32).toString('base64url'),
        authenticationMethod: 'password',
        // Use the same clock as the createdAt and updatedAt defaults.
        authenticatedAt: sql`now()`,
        absoluteExpiresAt: sql`now() + interval '1 hour'`,
    });

    return { actor: { id: ownerId }, sessionId };
}
