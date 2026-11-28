import { sql } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { SpeechError } from '../../../domain/speech-policy';

export async function speechTransactionTime(
    tx: Pick<PostgresJsDatabase, 'execute'>,
): Promise<Date> {
    const rows = await tx.execute(sql`select clock_timestamp() as now`);
    const value = rows[0]?.now;
    const now = value instanceof Date ? value : new Date(String(value));
    if (!Number.isFinite(now.getTime())) {
        throw new SpeechError('speech_clock_unavailable');
    }

    return now;
}
