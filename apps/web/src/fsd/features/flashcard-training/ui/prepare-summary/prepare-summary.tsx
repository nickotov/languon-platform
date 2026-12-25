import styles from './prepare-summary.module.css';
import { CheckCircle2, CornerDownRight, MinusCircle } from 'lucide-react';
import { useI18n } from '@/fsd/shared/i18n';
import { InlineAlert, Skeleton } from '@/fsd/shared/ui';
import type { useFlashcardSetup } from '../../hooks/use-flashcard-setup';
import { RetryButton } from '../retry-button/retry-button';

type Prepare = ReturnType<typeof useFlashcardSetup>['prepare'];

export function PrepareSummary({
    prepare,
    onRetry,
    blocked,
}: {
    prepare: Prepare;
    onRetry(): void;
    blocked?: string | undefined;
}) {
    const { t } = useI18n();

    if (blocked) {
        return <p className={styles.blocked}>{blocked}</p>;
    }

    if (prepare.status === 'error') {
        return (
            <InlineAlert
                tone='error'
                title={t('training.error')}
                actions={
                    <RetryButton onRetry={onRetry} error={prepare.error} />
                }
            >
                {t('training.errorHelp')}
            </InlineAlert>
        );
    }

    if (prepare.status !== 'ready' || !prepare.result) {
        return (
            <div
                aria-label={t('training.checkEligible')}
                className={styles.skeletons}
            >
                <Skeleton height={72} variant='rect' />
                <Skeleton height={72} variant='rect' />
                <Skeleton height={72} variant='rect' />
            </div>
        );
    }

    const result = prepare.result;

    const stats = [
        {
            label: t('training.eligible'),
            value: result.eligibleCount,
            icon: CheckCircle2,
        },
        {
            label: t('training.skipped'),
            value: result.skippedCount,
            icon: MinusCircle,
        },
        {
            label: t('training.withFallback'),
            value: result.fallbackCount,
            icon: CornerDownRight,
        },
    ];

    return (
        <div className={styles.summary}>
            {prepare.example && (
                <div>
                    <strong>{t('training.sample')}</strong>
                    <dl className={styles.example}>
                        {(['front', 'back'] as const).map((side) => (
                            <div key={side}>
                                <dt>{t(`training.${side}`)}</dt>
                                <dd>
                                    <bdi>
                                        {prepare.example?.[side]
                                            .map((field) => field.text)
                                            .join(' · ')}
                                    </bdi>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            )}
            <dl aria-live='polite' className={styles.metrics}>
                {stats.map(({ label, value, icon: Icon }) => (
                    <div key={label} className={styles.metric}>
                        <dt className={styles.metricLabel}>
                            <Icon className={styles.icon} aria-hidden />
                            <span>{label}</span>
                        </dt>
                        <dd className={styles.metricValue}>{value}</dd>
                    </div>
                ))}
            </dl>
            {result.eligibleCount === 0 && (
                <InlineAlert tone='warning' title={t('training.noEligible')}>
                    {t('training.noEligibleHelp')}
                </InlineAlert>
            )}
        </div>
    );
}
