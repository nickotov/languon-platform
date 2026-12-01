'use client';

import { useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import type { KnowledgeContentProposal } from '@languon/contracts';
import {
    generatedBlockReferences,
    type GeneratedBlockReference,
} from '../../../lib/generated-block-references';
import { useApplyContentProposal } from '../../../hooks/use-apply-content-proposal';
import { ProposalMentionActions } from '../proposal-mention-actions/proposal-mention-actions';
import { Button, InlineAlert } from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import { useProposalAudio } from '../../../hooks/use-proposal-audio';
import { useInsertLessonCopy } from '../../../hooks/use-insert-lesson-copy';
import { contentProposalExcerpt } from '../../../lib/content-proposal-excerpt';
import { contentProposalLabels } from '../../../lib/content-proposal-labels';
import type { ProposalListContext } from '../knowledge-content-proposals/proposal-list-context';
import { LessonInsertNotice } from '../lesson-insert-notice/lesson-insert-notice';
import { LessonProposalReview } from '../lesson-proposal-review/lesson-proposal-review';
import styles from '../../styles/content-proposal-card-common.module.css';
import entryStyles from './lesson-proposal-entry.module.css';

export function LessonProposalEntry({
    proposal,
    value,
    onClose,
    grouped = false,
}: {
    proposal: KnowledgeContentProposal;
    value: ProposalListContext;
    onClose?: () => void;
    grouped?: boolean;
}) {
    const { locale } = useI18n();
    const labels = contentProposalLabels(locale);
    const [open, setOpen] = useState(false);
    const application = useInsertLessonCopy({
        proposal,
        context: value.context,
        disabled: value.applying || Boolean(value.context.disabled),
        onApplied: value.refresh,
    });
    const media = useProposalAudio(
        proposal,
        value.context.requestWithSession,
        Boolean(onClose) || open,
    );
    const playback = value.context.getPlayback?.(proposal);
    const allPresent = (proposal.lessonParts ?? []).every((part) =>
        application.isPartPresent(part.taskId),
    );
    const references = value.generatedBlocks?.filter(
        (item) => item.proposalId === proposal.id,
    );
    // Exact lookup in an older run may precede the current list page.
    const sources = references?.length
        ? references
        : generatedBlockReferences([proposal], value.context.branchId, locale);
    const mention = value.context.onMentionGeneratedBlock;
    const version = sources.find((item) => item.hasVersions)?.versionLabel;
    const apply = useApplyContentProposal({
        proposal,
        context: value.context,
        disabled: value.applying || Boolean(value.context.disabled),
        onApplied: value.refresh,
    });
    const copyable = proposal.body.document.content?.every(
        (node) => node.type === 'learningBlock',
    );
    const materialActions = (
        <>
            {proposal.target && apply.canApply && (
                <Button
                    size='compact'
                    onClick={apply.apply}
                    disabled={value.applying || value.context.disabled}
                >
                    {labels.update}
                </Button>
            )}
            {copyable &&
                !apply.wrongBranch &&
                (allPresent || apply.canCopyVersion || apply.isStale) && (
                    <Button
                        size='compact'
                        variant='secondary'
                        onClick={apply.addSeparately}
                        disabled={value.applying || value.context.disabled}
                    >
                        {labels.copyVersion}
                    </Button>
                )}
            {apply.isStale && (
                <InlineAlert tone='warning'>{labels.stale}</InlineAlert>
            )}
            {apply.error && (
                <InlineAlert tone='error'>{labels.error}</InlineAlert>
            )}
        </>
    );

    function mentionFromReview(source: GeneratedBlockReference) {
        (onClose ?? closeReview)();
        mention?.(source);
    }

    const excerpt = contentProposalExcerpt(proposal);
    function openReview() {
        setOpen(true);
    }

    function closeReview() {
        setOpen(false);
    }

    function insertAll() {
        void application.insertLesson(undefined, 'end');
    }

    if (onClose) {
        return (
            <LessonProposalReview
                proposal={proposal}
                sources={sources}
                onMention={mention && mentionFromReview}
                materialActions={materialActions}
                application={application}
                audioUrls={media.urls}
                playback={playback}
                onClose={onClose}
            />
        );
    }

    const controls = (
        <>
            {version && (
                <p className={styles.caption}>
                    {labels.version} {version}
                </p>
            )}
            <div className={entryStyles.cardActions}>
                {materialActions}
                <ProposalMentionActions sources={sources} onMention={mention} />
                {!proposal.target && (
                    <Button
                        size='compact'
                        onClick={insertAll}
                        disabled={
                            !application.canInsertLesson ||
                            application.busy ||
                            allPresent
                        }
                        leadingIcon={<Plus size={14} aria-hidden />}
                    >
                        {allPresent ? labels.inDocument : labels.remainingEnd}
                    </Button>
                )}
                <Button size='compact' variant='secondary' onClick={openReview}>
                    {labels.review}
                </Button>
            </div>
            {!open && <LessonInsertNotice application={application} />}
            {open && (
                <LessonProposalReview
                    proposal={proposal}
                    sources={sources}
                    onMention={mention && mentionFromReview}
                    materialActions={materialActions}
                    application={application}
                    audioUrls={media.urls}
                    playback={playback}
                    onClose={closeReview}
                />
            )}
        </>
    );

    if (grouped) {
        return (
            <div role='group' aria-label={labels.title}>
                {controls}
            </div>
        );
    }

    return (
        <article className={styles.preview} aria-label={labels.title}>
            <header className={styles.header}>
                <BookOpen size={16} aria-hidden />
                <p className={styles.summary}>{labels.title}</p>
            </header>
            <div className={styles.content}>
                {excerpt && <p className={styles.excerpt}>{excerpt}</p>}
                {controls}
            </div>
        </article>
    );
}
