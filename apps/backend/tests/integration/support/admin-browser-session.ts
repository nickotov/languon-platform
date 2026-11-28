import { randomBytes, randomUUID } from 'node:crypto';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { databaseSchema } from '../../../src/infrastructure/database/schema';
import { authSessionsTable } from '../../../src/modules/authentication/infrastructure/persistence/drizzle/schema';

export async function createAdminBrowserSession(
    database: PostgresJsDatabase<typeof databaseSchema>,
    ownerId: string,
) {
    const sessionId = randomUUID();
    const now = new Date();

    await database.insert(authSessionsTable).values({
        userId: ownerId,
        id: sessionId,
        familyId: randomUUID(),
        refreshTokenDigest: randomBytes(32).toString('base64url'),
        authenticationMethod: 'password',
        authenticatedAt: now,
        absoluteExpiresAt: new Date(now.getTime() + 3600_000),
    });

    return { actor: { id: ownerId }, sessionId };
}
