import { useState } from 'react';
import {
    Check,
    Copy,
    Maximize2,
    Minimize2,
    TextCursorInput,
    Trash2,
} from 'lucide-react';
import type { KnowledgeContentProposal } from '@languon/contracts';
import type { LearningBlockPlayback } from '@/fsd/entities/learning-blocks';
import { Button, Dialog, IconButton, InlineAlert } from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import type { useApplyContentProposal } from '../../../hooks/use-apply-content-proposal';
import { localizedBlockLabels } from '../../learning-block-authoring/block-locales';
import { ProposalBlockContent } from '../../proposal-block-content/proposal-block-content';
import { ContentProposalPreview } from '../content-proposal-preview/content-proposal-preview';
import { contentProposalLabels } from '../../../lib/content-proposal-labels';
import styles from './content-proposal-review.module.css';

import type { GeneratedBlockReference } from '../../../lib/generated-block-references';
import { ProposalMentionActions } from '../proposal-mention-actions/proposal-mention-actions';
export function ContentProposalReview({
    proposal,
    summary,
    sources,
    onMention,
    application,
    disabled,
    open,
    onClose,
    onDismiss,
    playback,
    audioUrls,
}: {
    proposal: KnowledgeContentProposal;
    summary: string;
    sources: GeneratedBlockReference[];
    onMention?: ((source: GeneratedBlockReference) => void) | undefined;
    application: ReturnType<typeof useApplyContentProposal>;
    disabled: boolean;
    open: boolean;
    onClose(): void;
    onDismiss(): void;
    playback?: LearningBlockPlayback | undefined;
    audioUrls?: Record<string, string> | undefined;
}) {
    const { locale } = useI18n();
    const labels = contentProposalLabels(locale);
    const blockLabels = localizedBlockLabels(locale).view;
    const [fullHeight, setFullHeight] = useState(false);
    const {
        busy,
        error,
        isApplied,
        isStale,
        canApply,
        canInsertAtCursor,
        apply,
        addAtCursor,
    } = application;
    const panelClass = fullHeight
        ? `${styles.review} ${styles.fullHeight}`
        : styles.review;
    let applyLabel = proposal.target ? labels.update : labels.apply;
    if (error) {
        applyLabel = labels.retry;
    }

    function toggleHeight() {
        setFullHeight((value) => !value);
    }

    function mentionFromReview(source: GeneratedBlockReference) {
        onClose();
        onMention?.(source);
    }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={labels.reviewTitle}
            closeLabel={labels.close}
            description={summary}
            className={panelClass}
            bodyClassName={styles.reviewBody}
            headerClassName={styles.reviewHeader}
            footerClassName={styles.reviewFooter}
            footer={
                <div className={styles.panelActions}>
                    {isApplied && (
                        <span className={styles.receipt} role='status'>
                            <Check size={14} aria-hidden />
                            {labels.appliedShort}
                        </span>
                    )}
                    {canApply && (
                        <Button
                            size='compact'
                            loading={busy}
                            onClick={apply}
                            disabled={disabled}
                        >
                            {applyLabel}
                        </Button>
                    )}
                    {canInsertAtCursor && (
                        <IconButton
                            size='compact'
                            variant='ghost'
                            label={labels.addAtCursor}
                            onClick={addAtCursor}
                            disabled={disabled || busy}
                        >
                            <TextCursorInput size={16} aria-hidden />
                        </IconButton>
                    )}
                    <ProposalMentionActions
                        sources={sources}
                        onMention={onMention && mentionFromReview}
                    />
                    {(application.canCopyVersion ||
                        (isStale && !application.wrongBranch)) && (
                        <IconButton
                            size='compact'
                            variant='ghost'
                            label={labels.copyVersion}
                            onClick={application.addSeparately}
                            disabled={disabled || busy}
                        >
                            <Copy size={16} aria-hidden />
                        </IconButton>
                    )}
                    {!isApplied && (
                        <IconButton
                            size='compact'
                            variant='ghost'
                            label={labels.dismiss}
                            onClick={onDismiss}
                            disabled={disabled || busy}
                        >
                            <Trash2 size={16} aria-hidden />
                        </IconButton>
                    )}
                    <IconButton
                        size='compact'
                        variant='ghost'
                        label={fullHeight ? labels.collapse : labels.expand}
                        className={styles.heightButton}
                        onClick={toggleHeight}
                    >
                        {fullHeight ? (
                            <Minimize2 size={16} aria-hidden />
                        ) : (
                            <Maximize2 size={16} aria-hidden />
                        )}
                    </IconButton>
                </div>
            }
        >
            <ContentProposalPreview
                proposal={proposal}
                variant='review'
                playback={playback}
                audioUrls={audioUrls}
            />
            {(proposal.dependencies?.length ?? 0) > 0 && (
                <section>
                    <h3>{labels.sourceBasis}</h3>
                    <p>{labels.sourceBasisNote}</p>
                    <ProposalBlockContent
                        blocks={proposal.dependencies!}
                        variant='review'
                        scope={`source-${proposal.id}`}
                        labels={blockLabels}
                        audioUrls={audioUrls}
                    />
                </section>
            )}
            {isStale && (
                <InlineAlert tone='warning'>{labels.stale}</InlineAlert>
            )}
            {error && <InlineAlert tone='error'>{labels.error}</InlineAlert>}
        </Dialog>
    );
}
