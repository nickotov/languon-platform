'use client';
import { useReviewInterview } from '../../../hooks/use-review-interview';

import { ButtonLink, LoadingState } from '@/fsd/shared/ui';
import {
    usePortraitManagement,
    type PortraitManagement,
} from '../../../hooks/use-portrait-management';
import { portraitCopy } from '../../../lib/copy';
import { PortraitPageState } from '../../page-state/page-state';
import { ReviewEditor } from '../review-editor/review-editor';
import styles from '../../styles/common-common.module.css';

export function PortraitReviewPage() {
    const management = usePortraitManagement();

    return (
        <PortraitPageState management={management}>
            <PortraitReview key={management.ownerId} management={management} />
        </PortraitPageState>
    );
}

function PortraitReview({ management }: { management: PortraitManagement }) {
    const { locale, state, interview, session } =
        useReviewInterview(management);

    if (!state.draft && !interview) {
        return (
            <main className={`${styles.page} ${styles.center}`}>
                <h1 className={styles.title}>
                    {portraitCopy(locale, 'noDraft')}
                </h1>
                <p className={styles.small}>
                    {portraitCopy(locale, 'noDraftBody')}
                </p>
                <div className={styles.actions}>
                    <ButtonLink href='/portrait'>
                        {portraitCopy(locale, 'goPortrait')}
                    </ButtonLink>
                    <ButtonLink href='/portrait/intro' variant='secondary'>
                        {portraitCopy(locale, 'start')}
                    </ButtonLink>
                </div>
            </main>
        );
    }

    if (interview && session.isPending) {
        return (
            <main className={styles.page}>
                <LoadingState>{portraitCopy(locale, 'loading')}</LoadingState>
            </main>
        );
    }

    return (
        <ReviewEditor
            management={management}
            proposal={
                session.data?.latestCompletedOperation?.result.proposedItems
            }
            proposalStale={
                session.data?.latestCompletedOperation?.stale ?? false
            }
            sessionError={session.isError}
        />
    );
}
