'use client';

import type { Locale } from '@/fsd/shared/i18n/config';
import { routeRecoveryMessages } from '@/fsd/shared/i18n/messages/route-recovery';
import { Button } from '@/fsd/shared/ui/button';
import { ErrorState } from '@/fsd/shared/ui/empty-state';
import styles from './route-recovery.module.css';

export function RouteRecovery({
    locale,
    retry,
}: {
    locale: Locale;
    retry(): void;
}) {
    const copy = routeRecoveryMessages[locale];

    return (
        <main className={styles.main} lang={locale}>
            <ErrorState
                title={copy.title}
                action={<Button onClick={retry}>{copy.retry}</Button>}
            />
        </main>
    );
}
