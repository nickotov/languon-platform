import { and, eq } from 'drizzle-orm';
import type { InterviewOperation } from '../../../application/ports/interview-store';
import { PortraitDraftUnavailableError } from '../../../application/ports/portrait-store';
import type { PortraitTransaction } from './drizzle-portrait-store';
import { readPortraitState } from './read-portrait-state';
import {
    learnerPortraitInterviewsTable as interviews,
    learnerPortraitInterviewOperationsTable as operations,
} from './schema';

export async function isInvalid(
    tx: PortraitTransaction,
    claim: Pick<
        InterviewOperation,
        'id' | 'interviewId' | 'ownerId' | 'generation' | 'version'
    >,
    now: Date,
) {
    const [row] = await tx
        .select()
        .from(operations)
        .where(eq(operations.id, claim.id));
    const [session] = await tx
        .select()
        .from(interviews)
        .where(eq(interviews.id, claim.interviewId));
    const state = await readPortraitState(tx, claim.ownerId);
    const owner = await tx.query.users.findFirst({
        columns: { status: true },
        where: (user, { eq }) => eq(user.id, claim.ownerId),
    });

    return (
        owner?.status !== 'active' ||
        row?.cancelRequested ||
        !session ||
        session.expiresAt <= now ||
        state.generation !== claim.generation ||
        state.version !== claim.version
    );
}

export async function assertLiveInterviewOperation(
    tx: PortraitTransaction,
    operationId: string,
    ownerId: string,
    now = new Date(),
): Promise<void> {
    const [row] = await tx
        .select()
        .from(operations)
        .where(
            and(
                eq(operations.id, operationId),
                eq(operations.ownerId, ownerId),
            ),
        );

    if (!row || row.state !== 'running' || (await isInvalid(tx, row, now))) {
        throw new PortraitDraftUnavailableError();
    }
}
