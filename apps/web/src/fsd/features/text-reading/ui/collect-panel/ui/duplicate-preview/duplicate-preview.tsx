import { useDuplicatePreview } from '../../../../hooks/use-duplicate-preview';

import type { RequestWithTextSession } from '@/fsd/entities/texts';
import { Button, Skeleton } from '@/fsd/shared/ui';
import { useReadingCopy } from '../../../../hooks/use-reading-copy';

export function DuplicatePreview({
    dictionaryId,
    term,
    requestWithSession,
}: {
    dictionaryId: string;
    term: string;
    requestWithSession?: RequestWithTextSession | undefined;
}) {
    const t = useReadingCopy();
    const { card, loading, retry } = useDuplicatePreview(
        dictionaryId,
        term,
        requestWithSession,
    );

    if (loading) {
        return <Skeleton height={44} />;
    }

    if (card) {
        return (
            <p>
                {t('texts.collect.preview', {
                    term: card.values.source,
                    translation: card.values.translation,
                })}
            </p>
        );
    }

    return (
        <div role='status'>
            <p>{t('texts.collect.previewError')}</p>
            <Button variant='ghost' size='compact' onClick={retry}>
                {t('texts.collect.retry')}
            </Button>
        </div>
    );
}
