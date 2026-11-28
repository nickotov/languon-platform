'use client';
import { useId, type ReactNode } from 'react';
import type { Locale } from '@/fsd/shared/i18n';
import { labels } from '../../../lib/copy';
import styles from '../../styles/common-common.module.css';

export function EditorSection({
    title,
    description,
    count,
    optional,
    locale,
    children,
}: {
    title: string;
    description?: string;
    count?: number;
    optional?: boolean;
    locale: Locale;
    children: ReactNode;
}) {
    const id = useId();
    const text = labels[locale];
    const countLabel =
        count === undefined || count === 0
            ? text.nothingAdded
            : text.itemCount(count);

    return (
        <section className={styles.section} aria-labelledby={id}>
            <header className={styles.header}>
                <div>
                    <h3 className={styles.title} id={id}>
                        {title}{' '}
                        {optional && (
                            <span className={styles.meta}>{text.optional}</span>
                        )}
                    </h3>
                    {description && (
                        <p className={styles.description}>{description}</p>
                    )}
                </div>
                {count !== undefined && (
                    <span className={styles.meta}>{countLabel}</span>
                )}
            </header>
            <div className={styles.fields}>{children}</div>
        </section>
    );
}
