'use client';
import { useSharedKnowledge } from '../../hooks/use-shared-knowledge';

import { Copy } from 'lucide-react';

import { useI18n } from '@/fsd/shared/i18n';
import { Button, ButtonLink, InlineAlert, LoadingState } from '@/fsd/shared/ui';
import { SharedNoteLearning } from './ui/shared-note-learning/shared-note-learning';
import type { WorkbookLearningShareAccess } from '@languon/contracts';
import styles from './shared-knowledge-page.module.css';

export function SharedKnowledgePage({ locator }: { locator: string }) {
    const { t, href } = useI18n();
    const { signedIn, key, shared, copying, copyError, copy } =
        useSharedKnowledge(locator);

    const learningAccess: WorkbookLearningShareAccess = {
        kind: 'note',
        locator,
        key: key ?? '',
    };
    const signInQuery = new URLSearchParams({
        returnTo: `/shared/knowledge/${locator}`,
    });
    const signInHref = href(`/login?${signInQuery}`);
    const copyAction = signedIn ? (
        <Button
            leadingIcon={<Copy aria-hidden size={18} />}
            loading={copying}
            onClick={copy}
        >
            {t('knowledge.copyShared')}
        </Button>
    ) : (
        <ButtonLink
            href={signInHref}
            leadingIcon={<Copy aria-hidden size={18} />}
        >
            {t('knowledge.signInToCopy')}
        </ButtonLink>
    );

    if (key === null || (key && shared.isPending)) {
        return (
            <main className={styles.page}>
                <LoadingState>{t('knowledge.loading')}</LoadingState>
            </main>
        );
    }

    if (!key || !shared.data) {
        return (
            <main className={styles.page}>
                <InlineAlert tone='error'>
                    {t('knowledge.sharedUnavailable')}
                </InlineAlert>
            </main>
        );
    }

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <div>
                    <p className={styles.eyebrow}>
                        {t('knowledge.sharedNote')}
                    </p>
                    <h1 dir='auto'>{shared.data.title}</h1>
                    <p>{t('knowledge.sharedReadOnly')}</p>
                </div>
                {copyAction}
            </header>
            {copyError && (
                <InlineAlert tone='error'>
                    {t('knowledge.copySharedError')}
                </InlineAlert>
            )}
            <article className={styles.article}>
                <SharedNoteLearning
                    note={shared.data}
                    access={learningAccess}
                />
            </article>
        </main>
    );
}
