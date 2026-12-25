'use client';

import { useSessionStore } from '@/fsd/entities/session';
import { useAuth } from '@/fsd/features/auth';
import { PortraitEntryCard } from '@/fsd/features/portrait-entry';
import { useI18n } from '@/fsd/shared/i18n';
import { ButtonLink } from '@/fsd/shared/ui';
import styles from './home-page.module.css';

const welcome = {
    en: 'Welcome',
    fr: 'Bienvenue',
    es: 'Te damos la bienvenida',
    ru: 'Добро пожаловать',
};
const greetings = {
    en: 'Welcome back',
    ru: 'С возвращением',
    fr: 'Bon retour',
    es: 'Te damos la bienvenida',
};

export function HomePage({ dateLabel }: { dateLabel?: string }) {
    const { locale, t } = useI18n();
    const user = useSessionStore((state) => state.user);
    const { requestWithSession } = useAuth();
    const greeting = user?.handle
        ? `${greetings[locale]}, @${user.handle}`
        : user
          ? welcome[locale]
          : greetings[locale];

    return (
        <main className={styles.main}>
            <header>
                {dateLabel && <p className={styles.date}>{dateLabel}</p>}
                <h1 className={styles.title}>{greeting}</h1>
            </header>
            {user && (
                <div>
                    <ButtonLink href='/workbook'>
                        {t('shell.workbookGuide')}
                    </ButtonLink>
                </div>
            )}
            <PortraitEntryCard
                variant='dashboard'
                requestWithSession={requestWithSession}
            />
        </main>
    );
}
