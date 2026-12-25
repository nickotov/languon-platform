import { ChevronDown } from 'lucide-react';
import type { LearningBlock } from '@languon/contracts';
import { Button } from '@/fsd/shared/ui/button/button';
import { CollapsiblePanel } from '@/fsd/shared/ui/collapsible-panel/collapsible-panel';
import type {
    LearningBlockLabels,
    LearningBlockPlayback,
    LearningBlockVariant,
} from '../../types';
import { useBlockExpansion } from '../../hooks/use-block-expansion';
import { BlockPlayButton } from '../block-play-button/block-play-button';
import styles from './vocabulary-block.module.css';

type Vocabulary = Extract<LearningBlock, { type: 'vocabulary' }>;
interface VocabularyProps {
    block: Vocabulary;
    labels: LearningBlockLabels;
    variant?: LearningBlockVariant | undefined;
    hideHeading?: boolean | undefined;
    scope?: string | undefined;
    playback?: LearningBlockPlayback | undefined;
    expandAll?: { open: boolean; at: number } | undefined;
}

function VocabularyEntry({
    entry,
    block,
    labels,
    variant,
    scope,
    playback,
    expandAll,
}: VocabularyProps & { entry: Vocabulary['entries'][number] }) {
    const disclosure = useBlockExpansion(expandAll);
    const compact = variant === 'compact';
    const review = variant === 'review';
    const canReviewDetails = Boolean(
        entry.definition || entry.pronunciation || entry.example,
    );
    const detailsId = `${scope ?? block.id}-${entry.id}-details`;
    const termRequest = {
        id: `${scope ?? block.id}:${entry.id}`,
        blockId: block.id,
        text: entry.term,
        language: block.language,
    };
    const exampleRequest = {
        id: `${scope ?? block.id}:${entry.id}:example`,
        blockId: block.id,
        text: entry.example ?? '',
        language: block.language,
    };
    const collapseLabel = labels.collapse ?? labels.hideAnswer;
    const expandLabel = labels.expand ?? labels.showAnswer;
    const disclosureLabel = disclosure.open ? collapseLabel : expandLabel;
    const chevronClass = disclosure.open ? styles.chevronOpen : styles.chevron;
    const rowClass = compact ? styles.compactRow : styles.row;

    const term = (
        <span className={styles.term} lang={block.language} dir='auto'>
            {entry.term}
        </span>
    );
    const translation = (
        <span
            className={styles.pairedTranslation}
            lang={block.translationLanguage}
            dir='auto'
        >
            {entry.translation}
        </span>
    );
    const pair = (
        <span className={styles.pair}>
            {term} {translation}
        </span>
    );

    return (
        <li className={rowClass} data-review={review || undefined}>
            <div className={styles.termRow}>
                <BlockPlayButton
                    request={termRequest}
                    playback={playback}
                    labels={labels}
                />
                {!compact && (!review || canReviewDetails) ? (
                    <Button
                        type='button'
                        variant='ghost'
                        className={styles.reveal}
                        aria-label={
                            review
                                ? undefined
                                : `${disclosureLabel}: ${entry.term}`
                        }
                        aria-expanded={disclosure.open}
                        aria-controls={detailsId}
                        onClick={disclosure.toggle}
                        trailingIcon={
                            <ChevronDown
                                size={16}
                                className={chevronClass}
                                aria-hidden
                            />
                        }
                    >
                        {review ? (
                            pair
                        ) : (
                            <span className={styles.termWithPronunciation}>
                                {term}
                                {entry.pronunciation && (
                                    <span className={styles.ipa}>
                                        {entry.pronunciation}
                                    </span>
                                )}
                            </span>
                        )}
                    </Button>
                ) : (
                    pair
                )}
            </div>
            {!compact && (!review || canReviewDetails) ? (
                <CollapsiblePanel id={detailsId} open={disclosure.open} lazy>
                    <div className={styles.details}>
                        {review && entry.pronunciation ? (
                            <span className={styles.ipa}>
                                {entry.pronunciation}
                            </span>
                        ) : null}
                        {!review ? (
                            <p
                                className={styles.translation}
                                lang={block.translationLanguage}
                                dir='auto'
                            >
                                {entry.translation}
                            </p>
                        ) : null}
                        {entry.definition ? (
                            <p className={styles.definition} dir='auto'>
                                {entry.definition}
                            </p>
                        ) : null}
                        {entry.example ? (
                            <div className={styles.exampleRow}>
                                <div className={styles.example}>
                                    <p lang={block.language} dir='auto'>
                                        {entry.example}
                                    </p>
                                    {entry.exampleTranslation ? (
                                        <p
                                            className={styles.secondary}
                                            lang={block.translationLanguage}
                                            dir='auto'
                                        >
                                            {entry.exampleTranslation}
                                        </p>
                                    ) : null}
                                </div>
                                <BlockPlayButton
                                    request={exampleRequest}
                                    playback={playback}
                                    labels={labels}
                                />
                            </div>
                        ) : null}
                    </div>
                </CollapsiblePanel>
            ) : null}
        </li>
    );
}

export function VocabularyBlock(props: VocabularyProps) {
    const compact = props.variant === 'compact';
    const entries = compact
        ? props.block.entries.slice(0, 6)
        : props.block.entries;
    const more = props.block.entries.length - entries.length;
    const review = props.variant === 'review';
    const documentList = !review && !compact;
    const columns = documentList && entries.length >= 11;

    return (
        <div className={styles.container}>
            {review && props.hideHeading ? (
                <div className={styles.meta}>
                    <span>
                        {props.labels.kinds.vocabulary} · {entries.length}
                    </span>
                    <bdi className={styles.languages}>
                        {props.block.language} →{' '}
                        {props.block.translationLanguage}
                    </bdi>
                </div>
            ) : null}
            <ul
                className={styles.list}
                data-document={documentList || undefined}
                data-columns={columns || undefined}
            >
                {entries.map((entry) => (
                    <VocabularyEntry key={entry.id} {...props} entry={entry} />
                ))}
            </ul>
            {more ? <p className={styles.more}>+ {more}</p> : null}
        </div>
    );
}
