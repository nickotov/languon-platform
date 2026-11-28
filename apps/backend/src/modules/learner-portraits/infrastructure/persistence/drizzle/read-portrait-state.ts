import { PortraitStateSchema, type PortraitState } from '@languon/contracts';
import { eq } from 'drizzle-orm';
import { emptyPortraitState } from '../../../application/ports/portrait-store';
import type { PortraitTransaction } from './drizzle-portrait-store';
import { learnerPortraitsTable } from './schema';

export async function readPortraitState(
    tx: PortraitTransaction,
    userId: string,
): Promise<PortraitState> {
    const [row] = await tx
        .select({ state: learnerPortraitsTable.state })
        .from(learnerPortraitsTable)
        .where(eq(learnerPortraitsTable.ownerId, userId));

    return row ? PortraitStateSchema.parse(row.state) : emptyPortraitState();
}
