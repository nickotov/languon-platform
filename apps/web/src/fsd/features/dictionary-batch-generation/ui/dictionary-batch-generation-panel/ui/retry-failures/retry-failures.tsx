import { useState } from 'react';
import { useI18n } from '@/fsd/shared/i18n';
import { Button, ButtonLink } from '@/fsd/shared/ui';
import type { BatchReviewFailure } from '../../../../lib/candidate-review';

export function RetryFailures({
    available,
    pending,
    failures,
    onRetry,
}: {
    available: boolean;
    pending: boolean;
    failures: readonly BatchReviewFailure[];
    onRetry(failures: readonly BatchReviewFailure[]): Promise<string>;
}) {
    const { t } = useI18n();
    const [jobs, setJobs] = useState<Record<string, string>>({});
    const selection = failures.map((row) => row.rowIndex).join(',');
    const jobId = jobs[selection];

    async function retry() {
        try {
            const id = await onRetry(failures);
            setJobs((previous) => ({ ...previous, [selection]: id }));
        } catch {
            // The editor displays mutation and consent errors.
        }
    }

    if (jobId) {
        return (
            <ButtonLink
                href={`?batchGenerationJob=${encodeURIComponent(jobId)}`}
                target='_blank'
                rel='noopener noreferrer'
                variant='secondary'
            >
                {t('dictionary.batch.openRetry')}
            </ButtonLink>
        );
    }

    return (
        <Button
            disabled={!available || !failures.length}
            loading={pending}
            onClick={retry}
            type='button'
            variant='secondary'
        >
            {t('dictionary.batch.retrySelected')}
        </Button>
    );
}
