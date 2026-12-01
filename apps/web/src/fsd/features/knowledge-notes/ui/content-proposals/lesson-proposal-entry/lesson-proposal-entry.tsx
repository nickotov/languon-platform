'use client';

import { useState } from 'react';
import { BookOpen, Check, Copy, Plus } from 'lucide-react';
import type { KnowledgeContentProposal } from '@languon/contracts';
import {
    generatedBlockReferences,
    type GeneratedBlockReference,
} from '../../../lib/generated-block-references';
import { useApplyContentProposal } from '../../../hooks/use-apply-content-proposal';
import { ProposalMentionActions } from '../proposal-mention-actions/proposal-mention-actions';
import { Button, IconButton, InlineAlert } from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import { useProposalAudio } from '../../../hooks/use-proposal-audio';
import { useInsertLessonCopy } from '../../../hooks/use-insert-lesson-copy';
import { lessonPartKindLabels } from '../../../lib/lesson-review-sections';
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
    const parts = proposal.lessonParts ?? [];
    const allPresent =
        !application.wrongBranch &&
        parts.length > 0 &&
        parts.every((part) => application.isPartPresent(part.taskId));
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
                    <IconButton
                        size='compact'
                        variant='ghost'
                        label={labels.copyVersion}
                        onClick={apply.addSeparately}
                        disabled={value.applying || value.context.disabled}
                    >
                        <Copy size={16} aria-hidden />
                    </IconButton>
                )}
        </>
    );
    const materialNotice = (
        <>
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
                materialNotice={materialNotice}
                application={application}
                audioUrls={media.urls}
                playback={playback}
                onClose={onClose}
            />
        );
    }

    const firstBlock = proposal.body.document.content?.find(
        (node) => node.attrs?.block,
    )?.attrs?.block;
    const kinds = lessonPartKindLabels(labels);
    const summary = [...new Set(parts.map((part) => kinds[part.kind]))].join(
        ' · ',
    );
    const materialTitle =
        parts.length === 1 ? firstBlock?.title?.trim() : undefined;
    const title = materialTitle || summary || labels.lesson;
    const count =
        firstBlock?.type === 'vocabulary' && parts.length === 1
            ? firstBlock.entries.length
            : null;
    const controls = (
        <>
            {version && (
                <p className={styles.caption}>
                    {labels.version} {version}
                </p>
            )}
            <div className={entryStyles.cardActions}>
                <Button size='compact' onClick={openReview}>
                    {labels.review}
                </Button>
                {allPresent && (
                    <span className={entryStyles.present} role='status'>
                        <Check size={14} aria-hidden />
                        {labels.inDocument}
                    </span>
                )}
                {!proposal.target && !allPresent && (
                    <Button
                        size='compact'
                        variant='secondary'
                        onClick={insertAll}
                        disabled={
                            !application.canInsertLesson || application.busy
                        }
                        leadingIcon={<Plus size={14} aria-hidden />}
                    >
                        {labels.add}
                    </Button>
                )}
                {materialActions}
                <ProposalMentionActions sources={sources} onMention={mention} />
            </div>
            {materialNotice}
            {!open && <LessonInsertNotice application={application} />}
            {open && (
                <LessonProposalReview
                    proposal={proposal}
                    sources={sources}
                    onMention={mention && mentionFromReview}
                    materialActions={materialActions}
                    materialNotice={materialNotice}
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
                <h3 className={entryStyles.materialTitle} dir='auto'>
                    {title}
                </h3>
                {summary && (title !== summary || count !== null) && (
                    <p className={entryStyles.materialKind}>
                        {summary}
                        {count !== null && <> · {count}</>}
                    </p>
                )}
                {controls}
            </div>
        );
    }

    return (
        <article className={styles.preview} aria-label={labels.title}>
            <header className={styles.header}>
                <BookOpen size={16} aria-hidden />
                <p className={styles.summary} dir='auto'>
                    {title}
                </p>
            </header>
            <div className={styles.content}>
                {excerpt && <p className={styles.excerpt}>{excerpt}</p>}
                {controls}
            </div>
        </article>
    );
}
