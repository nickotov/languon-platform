import { sql, type SQLWrapper } from 'drizzle-orm';
import type { TextAiExecutionSnapshot } from '../../../../text-ai';
import { isJobActionSnapshot } from './job-action-accounting';

interface JobAccountingFields<Snapshot, Accounted, Reservation> {
    selectedExecutionSnapshot: Snapshot;
    aiCreditAccounted: Accounted;
    aiCreditReservationId: Reservation;
}

/** The same PostgreSQL authority protects direct writers and filters before the claim limit. */
export function jobActionCondition(
    job: JobAccountingFields<SQLWrapper, SQLWrapper, SQLWrapper>,
) {
    return sql`public.languon_job_accounting_supported(
        ${job.selectedExecutionSnapshot}, ${job.aiCreditAccounted}, ${job.aiCreditReservationId}, null, false)`;
}

export function requireJobActionSnapshot(
    job: JobAccountingFields<
        TextAiExecutionSnapshot | null,
        boolean,
        string | null
    >,
) {
    if (
        job.aiCreditAccounted ||
        job.aiCreditReservationId !== null ||
        !isJobActionSnapshot(job.selectedExecutionSnapshot)
    ) {
        throw new Error(
            'This job requires a versioned action accounting snapshot.',
        );
    }

    return job.selectedExecutionSnapshot;
}
