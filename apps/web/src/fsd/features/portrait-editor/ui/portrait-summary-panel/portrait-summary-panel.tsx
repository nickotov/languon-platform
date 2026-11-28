'use client';
import { useId } from 'react';
import { Inbox } from 'lucide-react';
import type { PortraitItems } from '@languon/contracts';
import type { Locale } from '@/fsd/shared/i18n';
import { labels } from '../../lib/copy';
import { hasMeaningfulPortraitItems } from '../../lib/items';
import { previewPortraitSummary } from '../../lib/summary';
import common from '../styles/common-common.module.css';
import styles from './portrait-summary-panel.module.css';
export function PortraitSummaryPanel({
    items,
    locale,
    summary,
    compact = false,
    title,
}: {
    items: PortraitItems;
    locale: Locale;
    summary?: string;
    compact?: boolean;
    title?: string;
}) {
    const id = useId();
    const text = labels[locale];
    const hasItems = hasMeaningfulPortraitItems(items);
    const content = summary ?? previewPortraitSummary(items, locale);
    const paragraphs = content.split(/\n+/).filter(Boolean);
    const sparse = content.split(/\s+/u).filter(Boolean).length < 60;
    const languageName =
        new Intl.DisplayNames([locale], { type: 'language' }).of(locale) ??
        locale;
    const updates = text.liveSummary;
    const written = text.writtenIn;
    const metadata = `${written} ${languageName} · ${updates}`;
    const emptyHelp = text.emptySummaryHelp;
    const sectionClass = compact ? styles.compact : common.section;

    return (
        <section className={sectionClass} aria-labelledby={id}>
            <header className={common.header}>
                <h2 id={id} className={common.title}>
                    {title ?? text.summary}
                </h2>
                {hasItems && <span className={common.meta}>{metadata}</span>}
            </header>
            {hasItems ? (
                <div
                    className={styles.content}
                    aria-live='polite'
                    lang={locale}
                >
                    {paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                    ))}
                    {sparse && (
                        <p className={common.description}>{text.short}</p>
                    )}
                </div>
            ) : (
                <div className={styles.empty}>
                    <Inbox aria-hidden='true' className={styles.icon} />
                    <div>
                        <p className={styles.emptyTitle}>{text.empty}</p>
                        <p className={common.description}>{emptyHelp}</p>
                    </div>
                </div>
            )}
        </section>
    );
}
